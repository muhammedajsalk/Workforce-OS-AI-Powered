import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const employeeIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid employee ID'),
});

export const createEmployeeSchema = z.object({
  employeeCode: z.string().min(2).max(32).trim(),
  firstName: z.string().min(1).max(100).trim(),
  lastName: z.string().min(1).max(100).trim(),
  email: z.string().email().trim().toLowerCase(),
  phone: z.string().max(30).trim().optional(),
  departmentId: z.string().regex(objectIdRegex, 'Invalid departmentId').optional(),
  jobTitle: z.string().min(1).max(120).trim(),
  employmentType: z.enum(['full_time', 'part_time', 'contract', 'intern']).default('full_time'),
  status: z.enum(['active', 'on_leave', 'suspended', 'terminated']).default('active'),
  hireDate: z.coerce.date(),
  userId: z.string().regex(objectIdRegex, 'Invalid userId').optional(),
});

export const updateEmployeeSchema = createEmployeeSchema.partial().omit({ userId: true });

export const updateEmployeeStatusSchema = z.object({
  status: z.enum(['active', 'on_leave', 'suspended', 'terminated']),
});

export const linkUserAccountSchema = z.object({
  userId: z.string().regex(objectIdRegex, 'Invalid userId'),
});

export const listEmployeesQuerySchema = z.object({
  search: z.string().trim().optional(),
  departmentId: z.string().regex(objectIdRegex, 'Invalid departmentId').optional(),
  status: z.enum(['active', 'on_leave', 'suspended', 'terminated']).optional(),
  employmentType: z.enum(['full_time', 'part_time', 'contract', 'intern']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type UpdateEmployeeStatusInput = z.infer<typeof updateEmployeeStatusSchema>;
export type LinkUserAccountInput = z.infer<typeof linkUserAccountSchema>;
export type ListEmployeesQuery = z.infer<typeof listEmployeesQuerySchema>;
