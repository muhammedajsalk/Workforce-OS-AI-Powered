import { AttendanceEventType } from './attendance.state-machine.js';

export interface CalculatorEvent {
  eventType: AttendanceEventType;
  occurredAt: Date;
}

export interface CalculatorShift {
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isOvernight: boolean;
  workingDays: number[]; // 0=Sun..6=Sat
  allowedBreakMinutes: number;
  lateGraceMinutes: number;
  earlyDepartureMinutes: number;
}

export interface AttendanceCalculationInput {
  attendanceDate: Date; // UTC midnight representing business date
  events: CalculatorEvent[];
  shift?: CalculatorShift | null;
  timeZone?: string;
  isHoliday?: boolean;
}

export interface AttendanceCalculationResult {
  firstCheckInAt: Date | null;
  lastCheckOutAt: Date | null;
  totalOfficePresenceMinutes: number;
  totalOutsideOfficeMinutes: number;
  totalBreakMinutes: number;
  totalWorkingMinutes: number;
  requiredWorkingMinutes: number;
  potentialOvertimeMinutes: number;
  isLate: boolean;
  lateMinutes: number;
  isEarlyDeparture: boolean;
  earlyDepartureMinutes: number;
  hasIncompleteSession: boolean;
  missingCheckOut: boolean;
  sessionCount: number;
}

/**
 * Converts a wall-clock date (YYYY-MM-DD) and time (HH:mm) in an IANA timezone
 * to an exact UTC Date, accounting for timezone offsets and DST.
 */
export function zonedDateTimeToUtc(dateStr: string, timeStr: string, timeZone: string): Date {
  const approxUtc = new Date(`${dateStr}T${timeStr}:00.000Z`);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(approxUtc);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  const wallAsUtc = new Date(
    `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}:${get('second')}.000Z`,
  );

  const offsetMs = approxUtc.getTime() - wallAsUtc.getTime();
  return new Date(approxUtc.getTime() + offsetMs);
}

/**
 * Pure, deterministic attendance calculation engine.
 * Never invents missing check-out times and never uses browser timestamps.
 */
export function calculateAttendanceSummary(
  input: AttendanceCalculationInput,
): AttendanceCalculationResult {
  const timeZone = input.timeZone ?? 'UTC';
  const sortedEvents = [...input.events].sort(
    (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
  );

  let firstCheckInAt: Date | null = null;
  let lastCheckOutAt: Date | null = null;
  let openInAt: Date | null = null;
  let lastOutAt: Date | null = null;
  let presenceMs = 0;
  let outsideMs = 0;
  let sessionCount = 0;

  for (const evt of sortedEvents) {
    if (evt.eventType === 'IN') {
      if (!firstCheckInAt) {
        firstCheckInAt = evt.occurredAt;
      }
      if (lastOutAt) {
        const gap = evt.occurredAt.getTime() - lastOutAt.getTime();
        if (gap > 0) outsideMs += gap;
        lastOutAt = null;
      }
      if (!openInAt) {
        openInAt = evt.occurredAt;
        sessionCount += 1;
      }
    } else if (evt.eventType === 'OUT') {
      if (openInAt) {
        const duration = evt.occurredAt.getTime() - openInAt.getTime();
        if (duration > 0) presenceMs += duration;
        openInAt = null;
        lastCheckOutAt = evt.occurredAt;
        lastOutAt = evt.occurredAt;
      }
    }
  }

  const hasIncompleteSession = openInAt !== null;
  const missingCheckOut = hasIncompleteSession;

  const totalOfficePresenceMinutes = Math.floor(presenceMs / 60000);
  const totalOutsideOfficeMinutes = Math.floor(outsideMs / 60000);
  const totalBreakMinutes = totalOutsideOfficeMinutes;
  const totalWorkingMinutes = totalOfficePresenceMinutes;

  let requiredWorkingMinutes = 0;
  let isLate = false;
  let lateMinutes = 0;
  let isEarlyDeparture = false;
  let earlyDepartureMinutes = 0;

  if (input.shift) {
    const dateStr = input.attendanceDate.toISOString().slice(0, 10);
    const dayOfWeek = input.attendanceDate.getUTCDay();
    const isWorkingDay = !input.isHoliday && input.shift.workingDays.includes(dayOfWeek);

    const shiftStartUtc = zonedDateTimeToUtc(dateStr, input.shift.startTime, timeZone);
    let endDateStr = dateStr;
    if (input.shift.isOvernight) {
      const nextDay = new Date(input.attendanceDate.getTime());
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);
      endDateStr = nextDay.toISOString().slice(0, 10);
    }
    const shiftEndUtc = zonedDateTimeToUtc(endDateStr, input.shift.endTime, timeZone);

    if (isWorkingDay) {
      const shiftSpanMinutes = Math.max(
        0,
        Math.floor((shiftEndUtc.getTime() - shiftStartUtc.getTime()) / 60000),
      );
      requiredWorkingMinutes = Math.max(
        0,
        shiftSpanMinutes - input.shift.allowedBreakMinutes,
      );

      if (firstCheckInAt) {
        const lateDiffMinutes = Math.floor(
          (firstCheckInAt.getTime() - shiftStartUtc.getTime()) / 60000,
        );
        if (lateDiffMinutes > input.shift.lateGraceMinutes) {
          isLate = true;
          lateMinutes = lateDiffMinutes;
        }
      }

      if (!hasIncompleteSession && lastCheckOutAt) {
        const earlyDiffMinutes = Math.floor(
          (shiftEndUtc.getTime() - lastCheckOutAt.getTime()) / 60000,
        );
        if (earlyDiffMinutes > input.shift.earlyDepartureMinutes) {
          isEarlyDeparture = true;
          earlyDepartureMinutes = earlyDiffMinutes;
        }
      }
    }
  }

  const potentialOvertimeMinutes = Math.max(
    0,
    totalWorkingMinutes - requiredWorkingMinutes,
  );

  return {
    firstCheckInAt,
    lastCheckOutAt,
    totalOfficePresenceMinutes,
    totalOutsideOfficeMinutes,
    totalBreakMinutes,
    totalWorkingMinutes,
    requiredWorkingMinutes,
    potentialOvertimeMinutes,
    isLate,
    lateMinutes,
    isEarlyDeparture,
    earlyDepartureMinutes,
    hasIncompleteSession,
    missingCheckOut,
    sessionCount,
  };
}
