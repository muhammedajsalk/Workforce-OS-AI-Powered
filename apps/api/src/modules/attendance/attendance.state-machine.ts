import { AppError } from '../../utils/app-error.js';

export type AttendanceState = 'NOT_CHECKED_IN' | 'CHECKED_IN' | 'CHECKED_OUT';
export type AttendanceEventType = 'IN' | 'OUT';

export interface StateTransitionResult {
  nextState: AttendanceState;
}

/**
 * Enforces the strict daily attendance state machine:
 * - NOT_CHECKED_IN + IN  -> CHECKED_IN
 * - CHECKED_IN     + OUT -> CHECKED_OUT
 * - CHECKED_OUT    + IN  -> CHECKED_IN (supports multiple sessions per day)
 * All other transitions are rejected.
 */
export function transitionAttendanceState(
  currentState: AttendanceState,
  eventType: AttendanceEventType,
): StateTransitionResult {
  if (eventType === 'IN') {
    if (currentState === 'CHECKED_IN') {
      throw new AppError('Employee is already checked in', 409, 'DUPLICATE_CHECK_IN');
    }
    return { nextState: 'CHECKED_IN' };
  }

  if (eventType === 'OUT') {
    if (currentState === 'NOT_CHECKED_IN') {
      throw new AppError(
        'Cannot check out before checking in',
        409,
        'INVALID_ATTENDANCE_SEQUENCE',
      );
    }
    if (currentState === 'CHECKED_OUT') {
      throw new AppError('Employee is already checked out', 409, 'DUPLICATE_CHECK_OUT');
    }
    return { nextState: 'CHECKED_OUT' };
  }

  throw new AppError('Invalid attendance event type', 400, 'INVALID_EVENT_TYPE');
}

/**
 * Derives the UTC midnight Date representing the business calendar date
 * for the given UTC timestamp in the configured timezone (defaults to UTC).
 */
export function getBusinessDateUtc(now: Date, timeZone = 'UTC'): Date {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dateStr = formatter.format(now); // YYYY-MM-DD
  return new Date(`${dateStr}T00:00:00.000Z`);
}
