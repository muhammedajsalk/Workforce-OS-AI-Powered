import { Prisma } from '@prisma/client';
import { Request } from 'express';
import { prisma } from '../../config/database.js';
import { buildScopeFilter } from '../../middleware/scope.middleware.js';
import { AppError } from '../../utils/app-error.js';
import {
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from './department.schema.js';

type AuthUser = NonNullable<Request['user']>;

export async function createDepartment(input: CreateDepartmentInput) {
  if (input.managerId) {
    const manager = await prisma.user.findUnique({ where: { id: input.managerId } });
    if (!manager) {
      throw new AppError('Manager user not found', 404, 'USER_NOT_FOUND');
    }
  }

  const department = await prisma.department.create({
    data: {
      name: input.name,
      code: input.code.toUpperCase(),
      description: input.description,
      managerId: input.managerId,
    },
  });

  if (input.managerId) {
    await prisma.user.update({
      where: { id: input.managerId },
      data: { departmentId: department.id, role: 'department_manager' },
    });
  }

  return department;
}

export async function listDepartments(query: ListDepartmentsQuery, user: AuthUser) {
  const scopeFilter = buildScopeFilter(user);
  const where: Prisma.DepartmentWhereInput = {};

  if (scopeFilter.departmentId) {
    where.id = scopeFilter.departmentId;
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { code: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.department.findMany({
      where,
      include: {
        manager: { select: { id: true, email: true, role: true } },
        _count: { select: { employees: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.department.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getDepartmentById(id: string, user: AuthUser) {
  if (user.role === 'department_manager' && user.departmentId !== id) {
    throw new AppError('Access restricted to your assigned department', 403, 'FORBIDDEN');
  }

  const department = await prisma.department.findUnique({
    where: { id },
    include: {
      manager: { select: { id: true, email: true, role: true } },
      employees: {
        select: {
          id: true,
          employeeCode: true,
          firstName: true,
          lastName: true,
          email: true,
          jobTitle: true,
          status: true,
        },
      },
    },
  });

  if (!department) {
    throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  }

  return department;
}

export async function updateDepartment(id: string, input: UpdateDepartmentInput) {
  const existing = await prisma.department.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  }

  const department = await prisma.department.update({
    where: { id },
    data: {
      ...input,
      ...(input.code ? { code: input.code.toUpperCase() } : {}),
    },
  });

  if (input.managerId === null && existing.managerId) {
    await prisma.user.update({
      where: { id: existing.managerId },
      data: { departmentId: null, role: 'employee' },
    });
  } else if (input.managerId) {
    if (existing.managerId && existing.managerId !== input.managerId) {
      await prisma.user.update({
        where: { id: existing.managerId },
        data: { departmentId: null, role: 'employee' },
      });
    }
    await prisma.user.update({
      where: { id: input.managerId },
      data: { departmentId: department.id, role: 'department_manager' },
    });
  }

  return department;
}

export async function assignDepartmentManager(departmentId: string, managerId: string) {
  const [department, manager, managerEmployee] = await Promise.all([
    prisma.department.findUnique({ where: { id: departmentId } }),
    prisma.user.findUnique({ where: { id: managerId } }),
    prisma.employee.findUnique({ where: { userId: managerId } }),
  ]);

  if (!department) {
    throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  }
  if (!manager) {
    throw new AppError('Manager user not found', 404, 'USER_NOT_FOUND');
  }
  if (managerEmployee?.departmentId && managerEmployee.departmentId !== departmentId) {
    throw new AppError(
      'Employee is currently assigned to a different department. Remove them from that department first before assigning as manager.',
      409,
      'EMPLOYEE_IN_DEPARTMENT',
    );
  }

  const otherManagedDept = await prisma.department.findFirst({
    where: { managerId, id: { not: departmentId } },
  });
  if (otherManagedDept) {
    throw new AppError(
      'Employee is already managing another department. Remove them as manager from that department first.',
      409,
      'ALREADY_DEPARTMENT_MANAGER',
    );
  }

  const updated = await prisma.department.update({
    where: { id: departmentId },
    data: { managerId },
  });

  if (department.managerId && department.managerId !== managerId) {
    await prisma.user.update({
      where: { id: department.managerId },
      data: { departmentId: null, role: 'employee' },
    });
  }

  await prisma.user.update({
    where: { id: managerId },
    data: { departmentId, role: 'department_manager' },
  });

  if (managerEmployee && managerEmployee.departmentId !== departmentId) {
    await prisma.employee.update({
      where: { id: managerEmployee.id },
      data: { departmentId },
    });
  }

  return updated;
}

export async function assignEmployeesToDepartment(
  departmentId: string,
  employeeIds: string[],
) {
  const department = await prisma.department.findUnique({ where: { id: departmentId } });
  if (!department) {
    throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  }

  const conflictingEmployees = await prisma.employee.findMany({
    where: {
      id: { in: employeeIds },
      OR: [
        {
          departmentId: { not: null },
          NOT: { departmentId },
        },
        {
          user: {
            managedDepartments: {
              some: { id: { not: departmentId } },
            },
          },
        },
      ],
    },
    select: { id: true, firstName: true, lastName: true },
  });

  if (conflictingEmployees.length > 0) {
    throw new AppError(
      'One or more selected employees are already assigned to or managing another department.',
      409,
      'EMPLOYEE_IN_DEPARTMENT',
    );
  }

  await prisma.employee.updateMany({
    where: { id: { in: employeeIds } },
    data: { departmentId },
  });

  const linkedEmployees = await prisma.employee.findMany({
    where: { id: { in: employeeIds }, userId: { not: null } },
    select: { userId: true },
  });

  const userIds = linkedEmployees
    .map((e) => e.userId)
    .filter((id): id is string => Boolean(id));

  if (userIds.length > 0) {
    await prisma.user.updateMany({
      where: { id: { in: userIds } },
      data: { departmentId },
    });
  }

  return { departmentId, assignedCount: employeeIds.length };
}

export async function deleteDepartment(id: string): Promise<void> {
  const existing = await prisma.department.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
  }

  await prisma.department.delete({ where: { id } });
}
