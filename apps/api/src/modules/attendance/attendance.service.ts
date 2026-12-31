import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/app-error.js';
import { calculateAttendanceSummary } from './attendance.calculator.js';
import {
  calculateDistanceMeters,
  generateQrToken,
  verifyQrToken,
} from './attendance.verification.js';
import {
  CreateCorrectionRequestInput,
  DecideCorrectionRequestInput,
  GetMyAttendanceQuery,
  ListAllAttendanceQuery,
  ListCorrectionRequestsQuery,
} from './attendance.schema.js';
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

export async function listAllAttendance(query: ListAllAttendanceQuery) {
  const dateFilter: Prisma.DateTimeFilter = {};
  if (query.from) dateFilter.gte = new Date(`${query.from}T00:00:00.000Z`);
  if (query.to) dateFilter.lte = new Date(`${query.to}T00:00:00.000Z`);

  const where: Prisma.AttendanceWhereInput = {
    ...(query.from || query.to ? { attendanceDate: dateFilter } : {}),
    ...(query.state ? { currentState: query.state } : {}),
    ...(query.missingCheckOut === 'true' ? { currentState: 'CHECKED_IN' } : {}),
    ...(query.departmentId || query.search
      ? {
          employee: {
            ...(query.departmentId ? { departmentId: query.departmentId } : {}),
            ...(query.search
              ? {
                  OR: [
                    { firstName: { contains: query.search, mode: 'insensitive' } },
                    { lastName: { contains: query.search, mode: 'insensitive' } },
                    { employeeCode: { contains: query.search, mode: 'insensitive' } },
                    { email: { contains: query.search, mode: 'insensitive' } },
                  ],
                }
              : {}),
          },
        }
      : {}),
  };

  return prisma.attendance.findMany({
    where,
    include: {
      employee: {
        select: {
          id: true,
          employeeCode: true,
          firstName: true,
          lastName: true,
          email: true,
          department: { select: { id: true, name: true, code: true } },
        },
      },
      events: { orderBy: { occurredAt: 'asc' } },
    },
    orderBy: [{ attendanceDate: 'desc' }, { updatedAt: 'desc' }],
    take: 200,
  });
}

export async function createCorrectionRequest(
  actor: AttendanceActor,
  input: CreateCorrectionRequestInput,
) {
  if (!actor.employeeId) {
    throw new AppError('Employee profile is required', 403, 'FORBIDDEN');
  }

  const attendance = await prisma.attendance.findUnique({
    where: { id: input.attendanceId },
  });
  if (!attendance || attendance.employeeId !== actor.employeeId) {
    throw new AppError('Attendance record not found', 404, 'ATTENDANCE_NOT_FOUND');
  }

  const originalValue = {
    currentState: attendance.currentState,
    firstCheckInAt: attendance.firstCheckInAt,
    lastCheckOutAt: attendance.lastCheckOutAt,
    totalWorkedMinutes: attendance.totalWorkedMinutes,
  };

  return prisma.$transaction(async (tx) => {
    const request = await tx.attendanceCorrectionRequest.create({
      data: {
        attendanceId: attendance.id,
        employeeId: actor.employeeId!,
        requestedEventType: input.requestedEventType,
        requestedOccurredAt: new Date(input.requestedOccurredAt),
        reason: input.reason,
        originalValue,
      },
    });

    await tx.attendanceAuditLog.create({
      data: {
        attendanceId: attendance.id,
        actorUserId: actor.userId,
        action: 'CORRECTION_REQUESTED',
        reason: input.reason,
        originalValue,
      },
    });

    return request;
  });
}

export async function listCorrectionRequests(query: ListCorrectionRequestsQuery) {
  return prisma.attendanceCorrectionRequest.findMany({
    where: query.status ? { status: query.status } : undefined,
    include: {
      employee: {
        select: { id: true, employeeCode: true, firstName: true, lastName: true },
      },
      attendance: {
        select: { id: true, attendanceDate: true, currentState: true },
      },
      reviewedBy: {
        select: { id: true, email: true, role: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function decideCorrectionRequest(
  actor: AttendanceActor,
  id: string,
  input: DecideCorrectionRequestInput,
) {
  return prisma.$transaction(async (tx) => {
    const reqRecord = await tx.attendanceCorrectionRequest.findUnique({
      where: { id },
      include: { attendance: { include: { events: { orderBy: { occurredAt: 'asc' } } } } },
    });

    if (!reqRecord) {
      throw new AppError('Correction request not found', 404, 'CORRECTION_NOT_FOUND');
    }
    if (reqRecord.status !== 'PENDING') {
      throw new AppError('Correction request has already been reviewed', 409, 'ALREADY_REVIEWED');
    }

    const originalValue = {
      currentState: reqRecord.attendance.currentState,
      firstCheckInAt: reqRecord.attendance.firstCheckInAt,
      lastCheckOutAt: reqRecord.attendance.lastCheckOutAt,
      totalWorkedMinutes: reqRecord.attendance.totalWorkedMinutes,
    };

    let correctedValue: Prisma.InputJsonValue | undefined;

    if (input.decision === 'APPROVED') {
      // Preserve original events: append new immutable AttendanceEvent
      const newEvent = await tx.attendanceEvent.create({
        data: {
          attendanceId: reqRecord.attendanceId,
          employeeId: reqRecord.employeeId,
          eventType: reqRecord.requestedEventType,
          occurredAt: reqRecord.requestedOccurredAt,
        },
      });

      const allEvents = [...reqRecord.attendance.events, newEvent].map((e) => ({
        eventType: e.eventType as AttendanceEventType,
        occurredAt: e.occurredAt,
      }));

      const summary = calculateAttendanceSummary({
        attendanceDate: reqRecord.attendance.attendanceDate,
        events: allEvents,
      });

      const nextState: AttendanceState = summary.hasIncompleteSession
        ? 'CHECKED_IN'
        : summary.sessionCount > 0
          ? 'CHECKED_OUT'
          : 'NOT_CHECKED_IN';

      const updatedAttendance = await tx.attendance.update({
        where: { id: reqRecord.attendanceId },
        data: {
          currentState: nextState,
          firstCheckInAt: summary.firstCheckInAt,
          lastCheckOutAt: summary.lastCheckOutAt,
          totalWorkedMinutes: summary.totalWorkingMinutes,
          version: { increment: 1 },
        },
      });

      correctedValue = {
        currentState: updatedAttendance.currentState,
        firstCheckInAt: updatedAttendance.firstCheckInAt,
        lastCheckOutAt: updatedAttendance.lastCheckOutAt,
        totalWorkedMinutes: updatedAttendance.totalWorkedMinutes,
      };
    }

    const updatedRequest = await tx.attendanceCorrectionRequest.update({
      where: { id },
      data: {
        status: input.decision,
        reviewedByUserId: actor.userId,
        reviewComment: input.reviewComment ?? null,
        reviewedAt: new Date(),
        originalValue,
        ...(correctedValue ? { correctedValue } : {}),
      },
    });

    await tx.attendanceAuditLog.create({
      data: {
        attendanceId: reqRecord.attendanceId,
        actorUserId: actor.userId,
        action: input.decision === 'APPROVED' ? 'CORRECTION_APPROVED' : 'CORRECTION_REJECTED',
        reason: input.reviewComment || reqRecord.reason,
        originalValue,
        ...(correctedValue ? { correctedValue } : {}),
      },
    });

    return updatedRequest;
  });
}

export async function listAttendanceAuditLogs() {
  return prisma.attendanceAuditLog.findMany({
    include: {
      actor: { select: { id: true, email: true, role: true } },
      attendance: {
        select: {
          id: true,
          attendanceDate: true,
          employee: { select: { employeeCode: true, firstName: true, lastName: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function listDepartmentAttendance(
  departmentId: string | undefined,
  query: ListAllAttendanceQuery,
) {
  if (!departmentId) {
    throw new AppError('Department assignment is required', 403, 'FORBIDDEN');
  }

  const dateFilter: Prisma.DateTimeFilter = {};
  if (query.from) dateFilter.gte = new Date(`${query.from}T00:00:00.000Z`);
  if (query.to) dateFilter.lte = new Date(`${query.to}T00:00:00.000Z`);

  const [teamSize, records] = await Promise.all([
    prisma.employee.count({
      where: { departmentId, status: 'active' },
    }),
    prisma.attendance.findMany({
      where: {
        ...(query.from || query.to ? { attendanceDate: dateFilter } : {}),
        ...(query.state ? { currentState: query.state } : {}),
        ...(query.missingCheckOut === 'true' ? { currentState: 'CHECKED_IN' } : {}),
        employee: {
          departmentId,
          ...(query.search
            ? {
                OR: [
                  { firstName: { contains: query.search, mode: 'insensitive' } },
                  { lastName: { contains: query.search, mode: 'insensitive' } },
                  { employeeCode: { contains: query.search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        events: { orderBy: { occurredAt: 'asc' } },
      },
      orderBy: [{ attendanceDate: 'desc' }, { updatedAt: 'desc' }],
      take: 200,
    }),
  ]);

  const presentCount = records.filter(
    (r) => r.currentState === 'CHECKED_IN' || r.currentState === 'CHECKED_OUT',
  ).length;
  const incompleteCount = records.filter((r) => r.currentState === 'CHECKED_IN').length;
  const absentCount = Math.max(0, teamSize - presentCount);

  return {
    summary: {
      teamSize,
      presentCount,
      absentCount,
      incompleteCount,
    },
    records,
  };
}

export async function listDepartmentCorrectionRequests(
  departmentId: string | undefined,
  query: ListCorrectionRequestsQuery,
) {
  if (!departmentId) {
    throw new AppError('Department assignment is required', 403, 'FORBIDDEN');
  }

  return prisma.attendanceCorrectionRequest.findMany({
    where: {
      ...(query.status ? { status: query.status } : {}),
      employee: { departmentId },
    },
    include: {
      employee: {
        select: { id: true, employeeCode: true, firstName: true, lastName: true },
      },
      attendance: {
        select: { id: true, attendanceDate: true, currentState: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function decideDepartmentCorrectionRequest(
  actor: AttendanceActor & { departmentId?: string },
  id: string,
  input: DecideCorrectionRequestInput,
) {
  if (!actor.departmentId) {
    throw new AppError('Department assignment is required', 403, 'FORBIDDEN');
  }

  const reqRecord = await prisma.attendanceCorrectionRequest.findUnique({
    where: { id },
    include: { employee: { select: { departmentId: true } } },
  });

  if (!reqRecord) {
    throw new AppError('Correction request not found', 404, 'CORRECTION_NOT_FOUND');
  }

  if (reqRecord.employee.departmentId !== actor.departmentId) {
    logger.warn(
      {
        event: 'attendance.security_failure',
        reason: 'CROSS_DEPARTMENT_CORRECTION_ATTEMPT',
        userId: actor.userId,
        actorDepartmentId: actor.departmentId,
        targetDepartmentId: reqRecord.employee.departmentId,
      },
      'Blocked cross-department correction approval attempt',
    );
    throw new AppError(
      'You are not authorized to review correction requests outside your department',
      403,
      'FORBIDDEN',
    );
  }

  return decideCorrectionRequest(actor, id, input);
}

export async function verifyQrScanAndRecord(
  actor: AttendanceActor,
  input: {
    qrToken: string;
    eventType: AttendanceEventType;
    latitude?: number;
    longitude?: number;
    deviceFingerprint?: string;
    deviceName?: string;
  },
) {
  if (!actor.employeeId) {
    throw new AppError('Employee profile is required', 403, 'FORBIDDEN');
  }

  const payload = verifyQrToken(input.qrToken);

  // Replay prevention
  try {
    await prisma.usedQrToken.create({
      data: {
        jti: payload.jti,
        employeeId: actor.employeeId,
        expiresAt: new Date(payload.exp * 1000),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      await prisma.attendanceSecurityFlag.create({
        data: {
          employeeId: actor.employeeId,
          flagType: 'QR_REPLAY_ATTEMPT',
          severity: 'HIGH',
          details: { jti: payload.jti, officeId: payload.officeId },
        },
      });
      throw new AppError('QR token has already been used', 409, 'QR_TOKEN_REPLAY');
    }
    throw err;
  }

  // Geofence check (enforced when an active office geofence is configured)
  const geofence = await prisma.officeGeofence.findFirst({
    where: { isActive: true },
  });
  if (geofence) {
    if (input.latitude === undefined || input.longitude === undefined) {
      await prisma.attendanceSecurityFlag.create({
        data: {
          employeeId: actor.employeeId,
          flagType: 'LOCATION_MISSING',
          severity: 'MEDIUM',
          details: { geofenceName: geofence.name },
        },
      });
      throw new AppError(
        'Location access is required to check in or check out at this office.',
        403,
        'LOCATION_REQUIRED',
      );
    }

    const distance = calculateDistanceMeters(
      input.latitude,
      input.longitude,
      geofence.latitude,
      geofence.longitude,
    );
    if (distance > geofence.radiusMeters) {
      await prisma.attendanceSecurityFlag.create({
        data: {
          employeeId: actor.employeeId,
          flagType: 'OUT_OF_GEOFENCE',
          severity: 'HIGH',
          details: {
            geofenceName: geofence.name,
            distanceMeters: Math.round(distance),
            radiusMeters: geofence.radiusMeters,
          },
        },
      });
      throw new AppError(
        `You are outside the ${geofence.name} geofence (${Math.round(distance)}m away, max ${geofence.radiusMeters}m).`,
        403,
        'OUT_OF_GEOFENCE',
      );
    }
  }

  // Risk indicator 2: Device fingerprint check
  if (input.deviceFingerprint) {
    const device = await prisma.employeeDevice.upsert({
      where: {
        employeeId_deviceFingerprint: {
          employeeId: actor.employeeId,
          deviceFingerprint: input.deviceFingerprint,
        },
      },
      create: {
        employeeId: actor.employeeId,
        deviceFingerprint: input.deviceFingerprint,
        deviceName: input.deviceName ?? 'Web Browser',
        isApproved: false,
      },
      update: { lastSeenAt: new Date() },
    });

    if (!device.isApproved) {
      await prisma.attendanceSecurityFlag.create({
        data: {
          employeeId: actor.employeeId,
          flagType: 'UNREGISTERED_DEVICE',
          severity: 'MEDIUM',
          details: { deviceId: device.id, deviceName: device.deviceName },
        },
      });
    }
  }

  return recordAttendanceEvent(actor, input.eventType);
}

export function issueOfficeQrToken(officeId = 'HQ') {
  return generateQrToken(officeId, 60);
}

export async function listGeofences() {
  return prisma.officeGeofence.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createGeofence(input: {
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}) {
  return prisma.officeGeofence.create({ data: input });
}

export async function listEmployeeDevices() {
  return prisma.employeeDevice.findMany({
    include: {
      employee: { select: { employeeCode: true, firstName: true, lastName: true } },
    },
    orderBy: { lastSeenAt: 'desc' },
  });
}

export async function updateDeviceApproval(id: string, isApproved: boolean) {
  return prisma.employeeDevice.update({
    where: { id },
    data: { isApproved },
  });
}

export async function listSecurityFlags() {
  return prisma.attendanceSecurityFlag.findMany({
    include: {
      employee: { select: { employeeCode: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function reviewSecurityFlag(
  actorUserId: string,
  id: string,
  status: 'REVIEWED' | 'DISMISSED',
) {
  return prisma.attendanceSecurityFlag.update({
    where: { id },
    data: { status, reviewedByUserId: actorUserId, reviewedAt: new Date() },
  });
}
