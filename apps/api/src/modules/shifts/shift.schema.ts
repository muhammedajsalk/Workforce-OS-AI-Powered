import { z } from 'zod';
import { isValidTimeZone } from './shift.utils.js';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const updateOrgSettingsSchema = {
  body: z
    .object({
      timezone: z
        .string()
        .min(1)
        .refine((tz) => isValidTimeZone(tz), 'Invalid IANA timezone'),
      defaultGraceMinutes: z.number().int().min(0).max(180).optional(),
      defaultEarlyDepartureMinutes: z.number().int().min(0).max(180).optional(),
    })
    .strict(),
};

export const createShiftSchema = {
  body: z
    .object({
      name: z.string().min(2).max(100),
      code: z.string().min(2).max(30),
      startTime: z.string().regex(timeRegex, 'startTime must be HH:mm (24h)'),
      endTime: z.string().regex(timeRegex, 'endTime must be HH:mm (24h)'),
      isOvernight: z.boolean().default(false),
      workingDays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
      allowedBreakMinutes: z.number().int().min(0).max(480).default(60),
      lateGraceMinutes: z.number().int().min(0).max(180).default(10),
      earlyDepartureMinutes: z.number().int().min(0).max(180).default(10),
      departmentId: z.string().min(1).nullable().optional(),
    })
    .strict(),
};

export const updateShiftSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: z
    .object({
      name: z.string().min(2).max(100).optional(),
      startTime: z.string().regex(timeRegex, 'startTime must be HH:mm (24h)').optional(),
      endTime: z.string().regex(timeRegex, 'endTime must be HH:mm (24h)').optional(),
      isOvernight: z.boolean().optional(),
      workingDays: z.array(z.number().int().min(0).max(6)).min(1).max(7).optional(),
      allowedBreakMinutes: z.number().int().min(0).max(480).optional(),
      lateGraceMinutes: z.number().int().min(0).max(180).optional(),
      earlyDepartureMinutes: z.number().int().min(0).max(180).optional(),
      departmentId: z.string().min(1).nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .strict(),
};

export const assignShiftSchema = {
  body: z
    .object({
      employeeId: z.string().min(1),
      shiftId: z.string().min(1),
      effectiveFrom: z.string().regex(dateRegex, 'effectiveFrom must be YYYY-MM-DD'),
      effectiveTo: z
        .string()
        .regex(dateRegex, 'effectiveTo must be YYYY-MM-DD')
        .nullable()
        .optional(),
    })
    .strict(),
};

export const createHolidaySchema = {
  body: z
    .object({
      name: z.string().min(2).max(120),
      holidayDate: z.string().regex(dateRegex, 'holidayDate must be YYYY-MM-DD'),
      isOptional: z.boolean().default(false),
    })
    .strict(),
};

export type UpdateOrgSettingsInput = z.infer<typeof updateOrgSettingsSchema.body>;
export type CreateShiftInput = z.infer<typeof createShiftSchema.body>;
export type UpdateShiftInput = z.infer<typeof updateShiftSchema.body>;
export type AssignShiftInput = z.infer<typeof assignShiftSchema.body>;
export type CreateHolidayInput = z.infer<typeof createHolidaySchema.body>;
