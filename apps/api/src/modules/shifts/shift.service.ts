import { prisma } from '../../config/database.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/app-error.js';
import {
  AssignShiftInput,
  CreateHolidayInput,
  CreateShiftInput,
  UpdateOrgSettingsInput,
  UpdateShiftInput,
} from './shift.schema.js';
import { validateShiftTimes } from './shift.utils.js';

export async function getOrgSettings() {
  const existing = await prisma.organizationSettings.findUnique({
    where: { id: 'default' },
  });
  if (existing) return existing;
  return {
    id: 'default',
    timezone: 'UTC',
    defaultGraceMinutes: 10,
    defaultEarlyDepartureMinutes: 10,
  };
}

export async function updateOrgSettings(input: UpdateOrgSettingsInput) {
  const settings = await prisma.organizationSettings.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      timezone: input.timezone,
      defaultGraceMinutes: input.defaultGraceMinutes ?? 10,
      defaultEarlyDepartureMinutes: input.defaultEarlyDepartureMinutes ?? 10,
    },
    update: {
      timezone: input.timezone,
      ...(input.defaultGraceMinutes !== undefined
        ? { defaultGraceMinutes: input.defaultGraceMinutes }
        : {}),
      ...(input.defaultEarlyDepartureMinutes !== undefined
        ? { defaultEarlyDepartureMinutes: input.defaultEarlyDepartureMinutes }
        : {}),
    },
  });

  logger.info({ event: 'org_settings.updated', timezone: settings.timezone }, 'Organization settings updated');
  return settings;
}

export async function listShifts() {
  return prisma.workShift.findMany({
    include: {
      department: { select: { id: true, name: true, code: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createShift(input: CreateShiftInput) {
  validateShiftTimes(input.startTime, input.endTime, input.isOvernight);

  if (input.departmentId) {
    const dept = await prisma.department.findUnique({
      where: { id: input.departmentId },
      select: { id: true },
    });
    if (!dept) {
      throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
    }
  }

  const shift = await prisma.workShift.create({
    data: {
      name: input.name,
      code: input.code.toUpperCase(),
      startTime: input.startTime,
      endTime: input.endTime,
      isOvernight: input.isOvernight,
      workingDays: [...new Set(input.workingDays)].sort(),
      allowedBreakMinutes: input.allowedBreakMinutes,
      lateGraceMinutes: input.lateGraceMinutes,
      earlyDepartureMinutes: input.earlyDepartureMinutes,
      departmentId: input.departmentId ?? null,
    },
  });

  logger.info({ event: 'shift.created', shiftId: shift.id, code: shift.code }, 'Work shift created');
  return shift;
}

export async function updateShift(id: string, input: UpdateShiftInput) {
  const existing = await prisma.workShift.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Work shift not found', 404, 'SHIFT_NOT_FOUND');
  }

  const startTime = input.startTime ?? existing.startTime;
  const endTime = input.endTime ?? existing.endTime;
  const isOvernight = input.isOvernight ?? existing.isOvernight;
  validateShiftTimes(startTime, endTime, isOvernight);

  return prisma.workShift.update({
    where: { id },
    data: {
      ...input,
      ...(input.workingDays ? { workingDays: [...new Set(input.workingDays)].sort() } : {}),
    },
  });
}

export async function assignShiftToEmployee(input: AssignShiftInput) {
  const fromDate = new Date(`${input.effectiveFrom}T00:00:00.000Z`);
  const toDate = input.effectiveTo ? new Date(`${input.effectiveTo}T00:00:00.000Z`) : null;

  if (toDate && toDate < fromDate) {
    throw new AppError(
      'effectiveTo must be on or after effectiveFrom',
      400,
      'INVALID_DATE_RANGE',
    );
  }

  const employee = await prisma.employee.findUnique({
    where: { id: input.employeeId },
    select: { id: true, status: true },
  });
  if (!employee) {
    throw new AppError('Employee not found', 404, 'EMPLOYEE_NOT_FOUND');
  }

  const shift = await prisma.workShift.findUnique({
    where: { id: input.shiftId },
    select: { id: true, isActive: true },
  });
  if (!shift || !shift.isActive) {
    throw new AppError('Active work shift not found', 404, 'SHIFT_NOT_FOUND');
  }

  // Check for overlapping assignments for this employee
  const overlapping = await prisma.shiftAssignment.findFirst({
    where: {
      employeeId: input.employeeId,
      AND: [
        toDate ? { effectiveFrom: { lte: toDate } } : {},
        {
          OR: [{ effectiveTo: null }, { effectiveTo: { gte: fromDate } }],
        },
      ],
    },
  });

  if (overlapping) {
    throw new AppError(
      'Employee already has an overlapping shift assignment for this period',
      409,
      'SHIFT_ASSIGNMENT_OVERLAP',
    );
  }

  const assignment = await prisma.shiftAssignment.create({
    data: {
      employeeId: input.employeeId,
      shiftId: input.shiftId,
      effectiveFrom: fromDate,
      effectiveTo: toDate,
    },
    include: {
      shift: true,
    },
  });

  logger.info(
    { event: 'shift.assigned', employeeId: input.employeeId, shiftId: input.shiftId },
    'Shift assigned to employee',
  );
  return assignment;
}

export async function listEmployeeShiftAssignments(employeeId: string) {
  return prisma.shiftAssignment.findMany({
    where: { employeeId },
    include: { shift: true },
    orderBy: { effectiveFrom: 'desc' },
  });
}

export async function listHolidays() {
  return prisma.companyHoliday.findMany({
    orderBy: { holidayDate: 'asc' },
  });
}

export async function createHoliday(input: CreateHolidayInput) {
  const holidayDate = new Date(`${input.holidayDate}T00:00:00.000Z`);
  return prisma.companyHoliday.create({
    data: {
      name: input.name,
      holidayDate,
      isOptional: input.isOptional,
    },
  });
}

export async function deleteHoliday(id: string) {
  const existing = await prisma.companyHoliday.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Holiday not found', 404, 'HOLIDAY_NOT_FOUND');
  }
  await prisma.companyHoliday.delete({ where: { id } });
}
