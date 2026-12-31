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

export const listAllAttendanceSchema = {
  query: z.object({
    from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'from must be YYYY-MM-DD').optional(),
    to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'to must be YYYY-MM-DD').optional(),
    search: z.string().trim().optional(),
    departmentId: z.string().min(1).optional(),
    state: z.enum(['NOT_CHECKED_IN', 'CHECKED_IN', 'CHECKED_OUT']).optional(),
    missingCheckOut: z.enum(['true', 'false']).optional(),
  }),
};

export const createCorrectionRequestSchema = {
  body: z
    .object({
      attendanceId: z.string().min(1),
      requestedEventType: z.enum(['IN', 'OUT']),
      requestedOccurredAt: z.string().datetime({ message: 'Valid ISO UTC datetime required' }),
      reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(500),
    })
    .strict(),
};

export const listCorrectionRequestsSchema = {
  query: z.object({
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  }),
};

export const decideCorrectionRequestSchema = {
  params: z.object({ id: z.string().min(1) }),
  body: z
    .object({
      decision: z.enum(['APPROVED', 'REJECTED']),
      reviewComment: z.string().trim().max(500).optional(),
    })
    .strict(),
};

export type ListAllAttendanceQuery = z.infer<typeof listAllAttendanceSchema.query>;
export type CreateCorrectionRequestInput = z.infer<typeof createCorrectionRequestSchema.body>;
export type ListCorrectionRequestsQuery = z.infer<typeof listCorrectionRequestsSchema.query>;
export type DecideCorrectionRequestInput = z.infer<typeof decideCorrectionRequestSchema.body>;
