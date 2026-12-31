import { describe, expect, it } from 'vitest';
import { AppError } from '../../../utils/app-error.js';
import {
  isValidTimeZone,
  resolveBusinessDateForShift,
  validateShiftTimes,
} from '../shift.utils.js';

describe('Shift Utilities', () => {
  it('validates IANA timezones', () => {
    expect(isValidTimeZone('UTC')).toBe(true);
    expect(isValidTimeZone('Asia/Kolkata')).toBe(true);
    expect(isValidTimeZone('Invalid/Zone')).toBe(false);
  });

  it('validates day and overnight shift times', () => {
    expect(() => validateShiftTimes('09:00', '18:00', false)).not.toThrow();
    expect(() => validateShiftTimes('22:00', '06:00', true)).not.toThrow();

    expect(() => validateShiftTimes('18:00', '09:00', false)).toThrowError(AppError);
    expect(() => validateShiftTimes('06:00', '22:00', true)).toThrowError(AppError);
  });

  it('resolves business date for overnight shift early morning to previous day', () => {
    const overnight = { startTime: '22:00', endTime: '06:00', isOvernight: true };
    // 2026-12-31T02:30:00Z in UTC is <= 06:00, so it belongs to 2026-12-30
    const earlyMorning = new Date('2026-12-31T02:30:00.000Z');
    expect(resolveBusinessDateForShift(earlyMorning, 'UTC', overnight).toISOString()).toBe(
      '2026-12-30T00:00:00.000Z',
    );

    // 2026-12-31T22:15:00Z is > 06:00, so it belongs to 2026-12-31
    const shiftStart = new Date('2026-12-31T22:15:00.000Z');
    expect(resolveBusinessDateForShift(shiftStart, 'UTC', overnight).toISOString()).toBe(
      '2026-12-31T00:00:00.000Z',
    );
  });
});
