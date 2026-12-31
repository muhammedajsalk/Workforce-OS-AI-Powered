import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/app-error.js';
import { GetMyAttendanceQuery } from './attendance.schema.js';
import {
  AttendanceEventType,
  AttendanceState,
  getBusinessDateUtc,
  transitionAttendanceState,
} from './attendance.state-machine.js';

export interface AttendanceActor {
  userId: string;
  employeeId?: string;
  role: string;
}

export async function recordAttendanceEvent(
  actor: AttendanceActor,
  eventType: AttendanceEventType,
) {
  if (!actor.employeeId) {
    logger.warn(
      {
        event: 'attendance.security_failure',
        reason: 'NO_EMPLOYEE_PROFILE',
        userId: actor.userId,
        role: actor.role,
        eventType,
      },
      'Attendance event rejected: user has no linked employee profile',
    );
    throw new AppError('Employee profile is required to record attendance', 403, 'FORBIDDEN');
  }

  const employeeId = actor.employeeId;
  const now = new Date();
  const attendanceDate = getBusinessDateUtc(now);

  return prisma.$transaction(async (tx) => {
    let attendance = await tx.attendance.findUnique({
      where: {
        employeeId_attendanceDate: {
          employeeId,
          attendanceDate,
        },
      },
    });

    if (!attendance) {
      try {
        attendance = await tx.attendance.create({
          data: {
            employeeId,
            attendanceDate,
            currentState: 'NOT_CHECKED_IN',
          },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          attendance = await tx.attendance.findUnique({
            where: {
              employeeId_attendanceDate: {
                employeeId,
                attendanceDate,
              },
            },
          });
        } else {
          throw error;
        }
      }
    }

    if (!attendance) {
      throw new AppError('Failed to initialize daily attendance record', 500, 'INTERNAL_ERROR');
    }

    let nextState: AttendanceState;
    try {
      const transition = transitionAttendanceState(
        attendance.currentState as AttendanceState,
        eventType,
      );
      nextState = transition.nextState;
    } catch (error) {
      logger.warn(
        {
          event: 'attendance.invalid_transition',
          employeeId,
          attendanceId: attendance.id,
          currentState: attendance.currentState,
          eventType,
        },
        'Attendance event rejected due to invalid state transition',
      );
      throw error;
    }

    let workedMinutesDelta = 0;
    if (eventType === 'OUT') {
      const lastInEvent = await tx.attendanceEvent.findFirst({
        where: {
          attendanceId: attendance.id,
          eventType: 'IN',
        },
        orderBy: { occurredAt: 'desc' },
      });

      if (lastInEvent) {
        workedMinutesDelta = Math.max(
          0,
          Math.floor((now.getTime() - lastInEvent.occurredAt.getTime()) / 60000),
        );
      }
    }

    const updatedCount = await tx.attendance.updateMany({
      where: {
        id: attendance.id,
        currentState: attendance.currentState,
        version: attendance.version,
      },
      data: {
        currentState: nextState,
        version: { increment: 1 },
        firstCheckInAt:
          attendance.firstCheckInAt ?? (eventType === 'IN' ? now : null),
        lastCheckOutAt: eventType === 'OUT' ? now : attendance.lastCheckOutAt,
        totalWorkedMinutes:
          eventType === 'OUT' ? { increment: workedMinutesDelta } : undefined,
      },
    });

    if (updatedCount.count === 0) {
      logger.warn(
        {
          event: 'attendance.concurrency_conflict',
          employeeId,
          attendanceId: attendance.id,
          eventType,
        },
        'Concurrent attendance update detected',
      );
      throw new AppError(
        'Concurrent attendance update detected, please retry',
        409,
        'CONCURRENT_ATTENDANCE_UPDATE',
      );
    }

    const createdEvent = await tx.attendanceEvent.create({
      data: {
        attendanceId: attendance.id,
        employeeId,
        eventType,
        occurredAt: now,
      },
    });

    const updatedAttendance = await tx.attendance.findUnique({
      where: { id: attendance.id },
      include: {
        events: {
          orderBy: { occurredAt: 'asc' },
        },
      },
    });

    logger.info(
      {
        event: 'attendance.event_recorded',
        employeeId,
        attendanceId: attendance.id,
        eventId: createdEvent.id,
        eventType,
        occurredAt: now.toISOString(),
        nextState,
      },
      'Attendance event recorded',
    );

    return {
      attendance: updatedAttendance,
      event: createdEvent,
    };
  });
}

export async function getMyAttendance(
  actor: AttendanceActor,
  query: GetMyAttendanceQuery,
) {
  if (!actor.employeeId) {
    logger.warn(
      {
        event: 'attendance.security_failure',
        reason: 'NO_EMPLOYEE_PROFILE',
        userId: actor.userId,
        role: actor.role,
      },
      'Attendance history rejected: user has no linked employee profile',
    );
    throw new AppError('Employee profile is required', 403, 'FORBIDDEN');
  }

  const dateFilter: Prisma.DateTimeFilter = {};
  if (query.from) {
    dateFilter.gte = new Date(`${query.from}T00:00:00.000Z`);
  }
  if (query.to) {
    dateFilter.lte = new Date(`${query.to}T00:00:00.000Z`);
  }

  return prisma.attendance.findMany({
    where: {
      employeeId: actor.employeeId,
      ...(query.from || query.to ? { attendanceDate: dateFilter } : {}),
    },
    include: {
      events: {
        orderBy: { occurredAt: 'asc' },
      },
    },
    orderBy: { attendanceDate: 'desc' },
  });
}
