import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { Request } from 'express';
import { prisma } from '../../config/database.js';
import { buildScopeFilter } from '../../middleware/scope.middleware.js';
import { AppError } from '../../utils/app-error.js';
import {
  CreateEmployeeInput,
  ListEmployeesQuery,
  UpdateEmployeeInput,
  UpdateEmployeeStatusInput,
} from './employee.schema.js';

type AuthUser = NonNullable<Request['user']>;

export async function createEmployee(input: CreateEmployeeInput, actor?: AuthUser) {
  if (input.role === 'admin' && actor?.role !== 'admin') {
    throw new AppError('Only admins can assign the admin role', 403, 'FORBIDDEN');
  }
  const { password, role, ...employeeData } = input;
  let linkedUserId = input.userId;

  if (linkedUserId) {
    const user = await prisma.user.findUnique({
      where: { id: linkedUserId },
      include: { employee: { select: { id: true } } },
    });
    if (!user) {
      throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
    }
    if (user.employee) {
      throw new AppError('User account is already linked to an employee', 409, 'USER_ALREADY_LINKED');
    }
  } else {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: { employee: { select: { id: true } } },
    });

    if (existingUser) {
      if (existingUser.employee) {
        throw new AppError('A user with this email is already linked to an employee', 409, 'USER_ALREADY_LINKED');
      }
      linkedUserId = existingUser.id;
    } else {
      const defaultPassword = `${input.firstName.trim()}${input.lastName.trim()}@workforce`;
      const passwordHash = await bcrypt.hash(password || defaultPassword, 10);
      const createdUser = await prisma.user.create({
        data: {
          email: input.email.toLowerCase(),
          passwordHash,
          role: role ?? 'employee',
          departmentId: input.departmentId,
          isActive: input.status !== 'terminated',
        },
      });
      linkedUserId = createdUser.id;
    }
  }

  const employee = await prisma.employee.create({
    data: {
      ...employeeData,
      employeeCode: employeeData.employeeCode.toUpperCase(),
      userId: linkedUserId,
    },
  });

  if (linkedUserId && (employee.departmentId || role)) {
    await prisma.user.update({
      where: { id: linkedUserId },
      data: {
        ...(employee.departmentId ? { departmentId: employee.departmentId } : {}),
        ...(role ? { role } : {}),
      },
    });

    if (role === 'department_manager' && employee.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: employee.departmentId } });
      if (dept?.managerId && dept.managerId !== linkedUserId) {
        await prisma.user.update({
          where: { id: dept.managerId },
          data: { role: 'employee', departmentId: employee.departmentId },
        });
      }
      await prisma.department.update({
        where: { id: employee.departmentId },
        data: { managerId: linkedUserId },
      });
    }
  }

  return employee;
}

export async function listEmployees(query: ListEmployeesQuery, user: AuthUser) {
  const scopeFilter = buildScopeFilter(user);
  const where: Prisma.EmployeeWhereInput = {};

  if (scopeFilter.departmentId) {
    where.departmentId = scopeFilter.departmentId;
  } else if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (scopeFilter.userId) {
    where.userId = scopeFilter.userId;
  }
  if (query.status) {
    where.status = query.status;
  }
  if (query.employmentType) {
    where.employmentType = query.employmentType;
  }
  if (query.search) {
    where.OR = [
      { firstName: { contains: query.search, mode: 'insensitive' } },
      { lastName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { employeeCode: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      include: { user: { select: { id: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.employee.count({ where }),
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

export async function getEmployeeById(id: string, user: AuthUser) {
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: { user: { select: { id: true, role: true } } },
  });
  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  if (user.role === 'department_manager' && employee.departmentId !== user.departmentId) {
    throw new AppError('Access restricted to your assigned department', 403, 'FORBIDDEN');
  }

  if (user.role === 'employee' && employee.userId !== user.id) {
    throw new AppError('Access restricted to your own employee record', 403, 'FORBIDDEN');
  }

  return employee;
}

export async function updateEmployee(id: string, input: UpdateEmployeeInput, actor?: AuthUser) {
  if (input.role === 'admin' && actor?.role !== 'admin') {
    throw new AppError('Only admins can assign the admin role', 403, 'FORBIDDEN');
  }
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  const { role, ...employeeData } = input;

  const employee = await prisma.employee.update({
    where: { id },
    data: {
      ...employeeData,
      ...(employeeData.employeeCode ? { employeeCode: employeeData.employeeCode.toUpperCase() } : {}),
    },
    include: { user: { select: { id: true, role: true } } },
  });

  if ((input.departmentId !== undefined || role !== undefined) && employee.userId) {
    const updatedUser = await prisma.user.update({
      where: { id: employee.userId },
      data: {
        ...(input.departmentId !== undefined ? { departmentId: input.departmentId } : {}),
        ...(role !== undefined ? { role } : {}),
      },
      select: { id: true, role: true },
    });

    if (role === 'department_manager' && employee.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: employee.departmentId } });
      if (dept?.managerId && dept.managerId !== employee.userId) {
        await prisma.user.update({
          where: { id: dept.managerId },
          data: { role: 'employee', departmentId: employee.departmentId },
        });
      }
      await prisma.department.update({
        where: { id: employee.departmentId },
        data: { managerId: employee.userId },
      });
    }

    return { ...employee, user: updatedUser };
  }

  return employee;
}

export async function updateEmployeeStatus(id: string, input: UpdateEmployeeStatusInput) {
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  const employee = await prisma.employee.update({
    where: { id },
    data: { status: input.status },
  });

  if (employee.userId) {
    await prisma.user.update({
      where: { id: employee.userId },
      data: { isActive: input.status !== 'terminated' },
    });
  }

  return employee;
}

export async function linkUserAccount(employeeId: string, userId: string) {
  const [employee, user] = await Promise.all([
    prisma.employee.findUnique({ where: { id: employeeId } }),
    prisma.user.findUnique({
      where: { id: userId },
      include: { employee: { select: { id: true } } },
    }),
  ]);

  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }
  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }
  if (employee.userId && employee.userId !== userId) {
    throw new AppError('Employee is already linked to another user', 409, 'EMPLOYEE_ALREADY_LINKED');
  }
  if (user.employee && user.employee.id !== employeeId) {
    throw new AppError('User account is already linked to another employee', 409, 'USER_ALREADY_LINKED');
  }

  const updated = await prisma.employee.update({
    where: { id: employeeId },
    data: { userId },
  });

  if (employee.departmentId) {
    await prisma.user.update({
      where: { id: userId },
      data: { departmentId: employee.departmentId },
    });
  }

  return updated;
}

export async function deleteEmployee(id: string): Promise<void> {
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  await prisma.employee.delete({ where: { id } });
}
