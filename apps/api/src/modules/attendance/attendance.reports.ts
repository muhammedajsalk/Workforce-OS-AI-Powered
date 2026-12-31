import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError } from '../../utils/app-error.js';
import { UserRole } from '../auth/user.model.js';

export interface ReportActor {
  userId: string;
  role: UserRole;
  employeeId?: string;
  departmentId?: string;
}

export interface AttendanceReportQuery {
  from?: string;
  to?: string;
  departmentId?: string;
  employeeId?: string;
  page?: number;
  limit?: number;
}

export async function getAttendanceReport(
  actor: ReportActor,
  query: AttendanceReportQuery,
) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const dateFilter: Prisma.DateTimeFilter = {};
  if (query.from) dateFilter.gte = new Date(`${query.from}T00:00:00.000Z`);
  if (query.to) dateFilter.lte = new Date(`${query.to}T00:00:00.000Z`);

  const employeeWhere: Prisma.EmployeeWhereInput = {};

  if (actor.role === 'employee') {
    if (!actor.employeeId) {
      throw new AppError('Employee profile is required', 403, 'FORBIDDEN');
    }
    employeeWhere.id = actor.employeeId;
  } else if (actor.role === 'department_manager') {
    if (!actor.departmentId) {
      throw new AppError('Department assignment is required', 403, 'FORBIDDEN');
    }
    employeeWhere.departmentId = actor.departmentId;
    if (query.employeeId) {
      employeeWhere.id = query.employeeId;
    }
  } else {
    // admin or hr_manager
    if (query.departmentId) employeeWhere.departmentId = query.departmentId;
    if (query.employeeId) employeeWhere.id = query.employeeId;
  }

  const where: Prisma.AttendanceWhereInput = {
    ...(query.from || query.to ? { attendanceDate: dateFilter } : {}),
    ...(Object.keys(employeeWhere).length > 0 ? { employee: employeeWhere } : {}),
  };

  const [total, records, aggregate] = await Promise.all([
    prisma.attendance.count({ where }),
    prisma.attendance.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: { select: { id: true, name: true, code: true } },
          },
        },
        events: { orderBy: { occurredAt: 'asc' } },
      },
      orderBy: [{ attendanceDate: 'desc' }, { updatedAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.attendance.aggregate({
      where,
      _sum: { totalWorkedMinutes: true },
      _count: { id: true },
    }),
  ]);

  const incompleteCount = records.filter((r) => r.currentState === 'CHECKED_IN').length;

  // Department comparison for admin/hr_manager
  const departmentMap = new Map<
    string,
    { departmentName: string; records: number; workedMinutes: number; incomplete: number }
  >();

  for (const r of records) {
    const deptName = r.employee.department?.name ?? 'Unassigned';
    const existing = departmentMap.get(deptName) ?? {
      departmentName: deptName,
      records: 0,
      workedMinutes: 0,
      incomplete: 0,
    };
    existing.records += 1;
    existing.workedMinutes += r.totalWorkedMinutes;
    if (r.currentState === 'CHECKED_IN') existing.incomplete += 1;
    departmentMap.set(deptName, existing);
  }

  return {
    summary: {
      totalRecords: total,
      totalWorkedMinutes: aggregate._sum.totalWorkedMinutes ?? 0,
      incompleteInPage: incompleteCount,
    },
    departmentBreakdown: Array.from(departmentMap.values()),
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
