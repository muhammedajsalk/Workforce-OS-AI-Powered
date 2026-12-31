import { AppError } from '../../utils/app-error.js';

export function isValidTimeZone(timeZone: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function validateShiftTimes(
  startTime: string,
  endTime: string,
  isOvernight: boolean,
): void {
  if (!isOvernight && endTime <= startTime) {
    throw new AppError(
      'End time must be after start time for non-overnight shifts',
      400,
      'INVALID_SHIFT_TIMES',
    );
  }
  if (isOvernight && endTime >= startTime) {
    throw new AppError(
      'Overnight shift end time must be earlier than start time',
      400,
      'INVALID_SHIFT_TIMES',
    );
  }
}

export interface ShiftBoundaryConfig {
  startTime: string;
  endTime: string;
  isOvernight: boolean;
}

/**
 * Resolves the business calendar date (UTC midnight Date) for a given UTC timestamp
 * in the organization's timezone, accounting for overnight shift boundaries.
 * If an overnight shift is active and local time is <= shift.endTime, the event
 * belongs to the previous calendar day's shift.
 */
export function resolveBusinessDateForShift(
  nowUtc: Date,
  timeZone = 'UTC',
  shift?: ShiftBoundaryConfig,
): Date {
  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const localDateStr = dateFormatter.format(nowUtc); // YYYY-MM-DD
  const localTimeStr = timeFormatter.format(nowUtc); // HH:mm
  const businessDate = new Date(`${localDateStr}T00:00:00.000Z`);

  if (shift?.isOvernight && localTimeStr <= shift.endTime) {
    businessDate.setUTCDate(businessDate.getUTCDate() - 1);
  }

  return businessDate;
}
