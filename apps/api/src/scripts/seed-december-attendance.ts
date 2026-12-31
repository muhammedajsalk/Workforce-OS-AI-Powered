import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';
import { calculateAttendanceSummary } from '../modules/attendance/attendance.calculator.js';

function utcDate(day: number, hour = 0, minute = 0): Date {
  return new Date(Date.UTC(2026, 11, day, hour, minute, 0));
}

async function seedDecemberAttendance(): Promise<void> {
  try {
    await connectDatabase();
    const employees = await prisma.employee.findMany({
      where: { status: 'active' },
      orderBy: { employeeCode: 'asc' },
    });

    if (employees.length === 0) {
      console.log('No active employees found.');
      return;
    }

    let createdCount = 0;
    let correctionCount = 0;

    for (let empIdx = 0; empIdx < employees.length; empIdx++) {
      const emp = employees[empIdx];

      for (let day = 1; day <= 31; day++) {
        const attendanceDate = utcDate(day, 0, 0);
        const dow = attendanceDate.getUTCDay();
        if (dow === 0 || dow === 6) continue; // Skip weekends

        // Skip if already seeded for this employee & date
        const existing = await prisma.attendance.findUnique({
          where: {
            employeeId_attendanceDate: {
              employeeId: emp.id,
              attendanceDate,
            },
          },
        });
        if (existing) continue;

        const scenario = (empIdx + day) % 6;

        // Scenario 5: Absent on this day (no record)
        if (scenario === 5 && day < 31) {
          continue;
        }

        let events: { eventType: 'IN' | 'OUT'; occurredAt: Date }[] = [];

        if (day === 31 && empIdx % 3 === 0) {
          // Incomplete session on Dec 31 (currently checked in)
          events = [{ eventType: 'IN', occurredAt: utcDate(day, 9, 5) }];
        } else if (scenario === 0) {
          // Normal full day
          events = [
            { eventType: 'IN', occurredAt: utcDate(day, 8, 55) },
            { eventType: 'OUT', occurredAt: utcDate(day, 18, 5) },
          ];
        } else if (scenario === 1) {
          // Multiple sessions with lunch break
          events = [
            { eventType: 'IN', occurredAt: utcDate(day, 9, 0) },
            { eventType: 'OUT', occurredAt: utcDate(day, 13, 0) },
            { eventType: 'IN', occurredAt: utcDate(day, 13, 45) },
            { eventType: 'OUT', occurredAt: utcDate(day, 18, 15) },
          ];
        } else if (scenario === 2) {
          // Late arrival
          events = [
            { eventType: 'IN', occurredAt: utcDate(day, 9, 35) },
            { eventType: 'OUT', occurredAt: utcDate(day, 18, 10) },
          ];
        } else if (scenario === 3) {
          // Early departure
          events = [
            { eventType: 'IN', occurredAt: utcDate(day, 8, 50) },
            { eventType: 'OUT', occurredAt: utcDate(day, 16, 45) },
          ];
        } else {
          // Overtime session
          events = [
            { eventType: 'IN', occurredAt: utcDate(day, 9, 0) },
            { eventType: 'OUT', occurredAt: utcDate(day, 19, 30) },
          ];
        }

        const summary = calculateAttendanceSummary({
          attendanceDate,
          events,
        });

        const currentState = summary.hasIncompleteSession
          ? 'CHECKED_IN'
          : summary.sessionCount > 0
            ? 'CHECKED_OUT'
            : 'NOT_CHECKED_IN';

        const attendance = await prisma.attendance.create({
          data: {
            employeeId: emp.id,
            attendanceDate,
            currentState,
            firstCheckInAt: summary.firstCheckInAt,
            lastCheckOutAt: summary.lastCheckOutAt,
            totalWorkedMinutes: summary.totalWorkingMinutes,
            events: {
              create: events.map((e) => ({
                employeeId: emp.id,
                eventType: e.eventType,
                occurredAt: e.occurredAt,
              })),
            },
          },
        });
        createdCount++;

        // Add a few pending correction requests for Dec 30
        if (day === 30 && empIdx < 3) {
          await prisma.attendanceCorrectionRequest.create({
            data: {
              attendanceId: attendance.id,
              employeeId: emp.id,
              requestedEventType: 'IN',
              requestedOccurredAt: utcDate(30, 9, 0),
              reason: 'Forgot to punch in on arrival due to morning client call',
              status: 'PENDING',
            },
          });
          correctionCount++;
        }
      }
    }

    console.log(
      `Seeded ${createdCount} December 2026 attendance records across ${employees.length} employees (${correctionCount} pending correction requests).`,
    );
  } finally {
    await disconnectDatabase();
  }
}

void seedDecemberAttendance();
