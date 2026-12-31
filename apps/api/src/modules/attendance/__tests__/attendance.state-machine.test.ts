import { describe, expect, it } from 'vitest';
import { AppError } from '../../../utils/app-error.js';
import {
  getBusinessDateUtc,
  transitionAttendanceState,
} from '../attendance.state-machine.js';

describe('Attendance State Machine', () => {
  it('allows NOT_CHECKED_IN -> IN -> CHECKED_IN', () => {
    expect(transitionAttendanceState('NOT_CHECKED_IN', 'IN')).toEqual({
      nextState: 'CHECKED_IN',
    });
  });

  it('allows CHECKED_IN -> OUT -> CHECKED_OUT', () => {
    expect(transitionAttendanceState('CHECKED_IN', 'OUT')).toEqual({
      nextState: 'CHECKED_OUT',
    });
  });

  it('allows CHECKED_OUT -> IN -> CHECKED_IN for multiple sessions per day', () => {
    expect(transitionAttendanceState('CHECKED_OUT', 'IN')).toEqual({
      nextState: 'CHECKED_IN',
    });
  });

  it('rejects duplicate IN when already CHECKED_IN', () => {
    expect(() => transitionAttendanceState('CHECKED_IN', 'IN')).toThrowError(AppError);
    try {
      transitionAttendanceState('CHECKED_IN', 'IN');
    } catch (err) {
      expect((err as AppError).statusCode).toBe(409);
      expect((err as AppError).code).toBe('DUPLICATE_CHECK_IN');
    }
  });

  it('rejects OUT when NOT_CHECKED_IN', () => {
    try {
      transitionAttendanceState('NOT_CHECKED_IN', 'OUT');
      expect.fail('Expected AppError');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(409);
      expect((err as AppError).code).toBe('INVALID_ATTENDANCE_SEQUENCE');
    }
  });

  it('rejects duplicate OUT when already CHECKED_OUT', () => {
    try {
      transitionAttendanceState('CHECKED_OUT', 'OUT');
      expect.fail('Expected AppError');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(409);
      expect((err as AppError).code).toBe('DUPLICATE_CHECK_OUT');
    }
  });

  it('derives UTC midnight business date', () => {
    const date = getBusinessDateUtc(new Date('2026-12-31T18:45:12.123Z'), 'UTC');
    expect(date.toISOString()).toBe('2026-12-31T00:00:00.000Z');
  });
});
