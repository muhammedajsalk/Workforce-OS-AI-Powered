import { z } from 'zod';

export const createAttendanceEventSchema = {
  body: z
    .object({
      eventType: z.enum(['IN', 'OUT']),
    })
    .strict(),
};

export const emptyAttendanceActionSchema = {
  body: z.object({}).strict().optional().default({}),
};

export const getMyAttendanceSchema = {
  query: z.object({
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD')
      .optional(),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD')
      .optional(),
  }),
};

export type CreateAttendanceEventInput = z.infer<typeof createAttendanceEventSchema.body>;
export type GetMyAttendanceQuery = z.infer<typeof getMyAttendanceSchema.query>;
