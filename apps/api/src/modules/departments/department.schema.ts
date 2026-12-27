import { z } from 'zod';

const idSchema = z.string().min(1, 'Invalid ID');

export const departmentIdParamSchema = z.object({
  id: idSchema,
});

export const createDepartmentSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  code: z.string().min(2).max(20).trim(),
  description: z.string().max(500).trim().optional(),
  managerId: idSchema.optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial().extend({
  managerId: idSchema.nullable().optional(),
  isActive: z.boolean().optional(),
});

export const assignManagerSchema = z.object({
  managerId: idSchema,
});

export const assignEmployeesSchema = z.object({
  employeeIds: z.array(idSchema).min(1, 'At least one employeeId is required'),
});

export const listDepartmentsQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
export type AssignManagerInput = z.infer<typeof assignManagerSchema>;
export type AssignEmployeesInput = z.infer<typeof assignEmployeesSchema>;
export type ListDepartmentsQuery = z.infer<typeof listDepartmentsQuerySchema>;
