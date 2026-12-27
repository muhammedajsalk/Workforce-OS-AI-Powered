import { Request } from 'express';
import { buildScopeFilter } from '../../middleware/scope.middleware.js';
import { AppError } from '../../utils/app-error.js';
import { User } from '../auth/user.model.js';
import { Employee, IEmployee } from './employee.model.js';
import {
  CreateEmployeeInput,
  ListEmployeesQuery,
  UpdateEmployeeInput,
  UpdateEmployeeStatusInput,
} from './employee.schema.js';

type AuthUser = NonNullable<Request['user']>;

export async function createEmployee(input: CreateEmployeeInput): Promise<IEmployee> {
  if (input.userId) {
    const user = await User.findById(input.userId);
    if (!user) {
      throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
    }
    if (user.employeeId) {
      throw new AppError('User account is already linked to an employee', 409, 'USER_ALREADY_LINKED');
    }
  }

  const employee = await Employee.create(input);

  if (input.userId) {
    await User.findByIdAndUpdate(input.userId, {
      employeeId: employee._id,
      ...(employee.departmentId ? { departmentId: employee.departmentId } : {}),
    });
  }

  return employee;
}

export async function listEmployees(
  query: ListEmployeesQuery,
  user: AuthUser,
): Promise<{
  items: IEmployee[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const scopeFilter = buildScopeFilter(user);
  const filter: Record<string, unknown> = { ...scopeFilter };

  if (query.departmentId && !scopeFilter.departmentId) {
    filter.departmentId = query.departmentId;
  }
  if (query.status) {
    filter.status = query.status;
  }
  if (query.employmentType) {
    filter.employmentType = query.employmentType;
  }
  if (query.search) {
    const regex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeCode: regex },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Employee.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
    Employee.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function getEmployeeById(id: string, user: AuthUser): Promise<IEmployee> {
  const employee = await Employee.findById(id);
  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  if (
    user.role === 'department_manager' &&
    employee.departmentId?.toString() !== user.departmentId
  ) {
    throw new AppError('Access restricted to your assigned department', 403, 'FORBIDDEN');
  }

  if (user.role === 'employee' && employee.userId?.toString() !== user.id) {
    throw new AppError('Access restricted to your own employee record', 403, 'FORBIDDEN');
  }

  return employee;
}

export async function updateEmployee(
  id: string,
  input: UpdateEmployeeInput,
): Promise<IEmployee> {
  const employee = await Employee.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });

  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  if (input.departmentId && employee.userId) {
    await User.findByIdAndUpdate(employee.userId, { departmentId: input.departmentId });
  }

  return employee;
}

export async function updateEmployeeStatus(
  id: string,
  input: UpdateEmployeeStatusInput,
): Promise<IEmployee> {
  const employee = await Employee.findByIdAndUpdate(
    id,
    { status: input.status },
    { new: true, runValidators: true },
  );

  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  if (employee.userId) {
    await User.findByIdAndUpdate(employee.userId, {
      isActive: input.status !== 'terminated',
    });
  }

  return employee;
}

export async function linkUserAccount(employeeId: string, userId: string): Promise<IEmployee> {
  const [employee, user] = await Promise.all([
    Employee.findById(employeeId),
    User.findById(userId),
  ]);

  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }
  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }
  if (employee.userId && employee.userId.toString() !== userId) {
    throw new AppError('Employee is already linked to another user', 409, 'EMPLOYEE_ALREADY_LINKED');
  }
  if (user.employeeId && user.employeeId.toString() !== employeeId) {
    throw new AppError('User account is already linked to another employee', 409, 'USER_ALREADY_LINKED');
  }

  employee.userId = user._id;
  await employee.save();

  user.employeeId = employee._id;
  if (employee.departmentId) {
    user.departmentId = employee.departmentId;
  }
  await user.save();

  return employee;
}

export async function deleteEmployee(id: string): Promise<void> {
  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  if (employee.userId) {
    await User.findByIdAndUpdate(employee.userId, {
      employeeId: null,
    });
  }
}
