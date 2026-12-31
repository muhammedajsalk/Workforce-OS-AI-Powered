import { describe, expect, it } from 'vitest';
import {
  calculateAttendanceSummary,
  CalculatorShift,
  zonedDateTimeToUtc,
} from '../attendance.calculator.js';

const DAY_SHIFT: CalculatorShift = {
  startTime: '09:00',
  endTime: '18:00',
  isOvernight: false,
  workingDays: [1, 2, 3, 4, 5],
  allowedBreakMinutes: 60,
  lateGraceMinutes: 10,
  earlyDepartureMinutes: 10,
};

const NIGHT_SHIFT: CalculatorShift = {
  startTime: '22:00',
  endTime: '06:00',
  isOvernight: true,
  workingDays: [1, 2, 3, 4, 5],
  allowedBreakMinutes: 30,
  lateGraceMinutes: 10,
  earlyDepartureMinutes: 10,
};

describe('Attendance Calculation Engine', () => {
  it('calculates presence, breaks, and required duration for multiple sessions', () => {
    // Wednesday 2026-12-30
    const attendanceDate = new Date('2026-12-30T00:00:00.000Z');
    const result = calculateAttendanceSummary({
      attendanceDate,
      shift: DAY_SHIFT,
      timeZone: 'UTC',
      events: [
        { eventType: 'IN', occurredAt: new Date('2026-12-30T09:05:00.000Z') },
        { eventType: 'OUT', occurredAt: new Date('2026-12-30T13:05:00.000Z') }, // 4h = 240m
        { eventType: 'IN', occurredAt: new Date('2026-12-30T13:50:00.000Z') }, // 45m break
        { eventType: 'OUT', occurredAt: new Date('2026-12-30T18:05:00.000Z') }, // 4h 15m = 255m
      ],
    });

    expect(result.sessionCount).toBe(2);
    expect(result.totalOfficePresenceMinutes).toBe(495);
    expect(result.totalBreakMinutes).toBe(45);
    expect(result.totalOutsideOfficeMinutes).toBe(45);
    expect(result.requiredWorkingMinutes).toBe(480); // 9h - 1h break
    expect(result.potentialOvertimeMinutes).toBe(15);
    expect(result.isLate).toBe(false); // 5m <= 10m grace
    expect(result.isEarlyDeparture).toBe(false);
    expect(result.hasIncompleteSession).toBe(false);
  });

  it('detects late arrival and early departure', () => {
    const attendanceDate = new Date('2026-12-30T00:00:00.000Z');
    const result = calculateAttendanceSummary({
      attendanceDate,
      shift: DAY_SHIFT,
      timeZone: 'UTC',
      events: [
        { eventType: 'IN', occurredAt: new Date('2026-12-30T09:25:00.000Z') }, // 25m late
        { eventType: 'OUT', occurredAt: new Date('2026-12-30T17:30:00.000Z') }, // 30m early
      ],
    });

    expect(result.isLate).toBe(true);
    expect(result.lateMinutes).toBe(25);
    expect(result.isEarlyDeparture).toBe(true);
    expect(result.earlyDepartureMinutes).toBe(30);
  });

  it('detects incomplete session without inventing check-out time', () => {
    const attendanceDate = new Date('2026-12-30T00:00:00.000Z');
    const result = calculateAttendanceSummary({
      attendanceDate,
      shift: DAY_SHIFT,
      timeZone: 'UTC',
      events: [{ eventType: 'IN', occurredAt: new Date('2026-12-30T09:00:00.000Z') }],
    });

    expect(result.hasIncompleteSession).toBe(true);
    expect(result.missingCheckOut).toBe(true);
    expect(result.lastCheckOutAt).toBeNull();
    expect(result.totalOfficePresenceMinutes).toBe(0);
    expect(result.isEarlyDeparture).toBe(false);
  });

  it('handles overnight shifts across midnight', () => {
    const attendanceDate = new Date('2026-12-30T00:00:00.000Z');
    const result = calculateAttendanceSummary({
      attendanceDate,
      shift: NIGHT_SHIFT,
      timeZone: 'UTC',
      events: [
        { eventType: 'IN', occurredAt: new Date('2026-12-30T22:00:00.000Z') },
        { eventType: 'OUT', occurredAt: new Date('2026-12-31T06:00:00.000Z') },
      ],
    });

    expect(result.totalOfficePresenceMinutes).toBe(480);
    expect(result.requiredWorkingMinutes).toBe(450); // 8h - 30m break
    expect(result.potentialOvertimeMinutes).toBe(30);
    expect(result.isLate).toBe(false);
    expect(result.isEarlyDeparture).toBe(false);
  });

  it('handles timezone and DST transitions accurately', () => {
    // America/New_York is EDT (-04:00) in July, EST (-05:00) in December
    const summerUtc = zonedDateTimeToUtc('2026-07-15', '09:00', 'America/New_York');
    expect(summerUtc.toISOString()).toBe('2026-07-15T13:00:00.000Z');

    const winterUtc = zonedDateTimeToUtc('2026-12-15', '09:00', 'America/New_York');
    expect(winterUtc.toISOString()).toBe('2026-12-15T14:00:00.000Z');
  });
});
