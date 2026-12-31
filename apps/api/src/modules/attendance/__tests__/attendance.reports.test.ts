import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    attendance: {
      count: vi.fn(),
      findMany: vi.fn(),
      aggregate: vi.fn(),
    },
  },
  isDatabaseConnected: vi.fn().mockResolvedValue(true),
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

import app from '../../../app.js';
import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';
import { UserRole } from '../../auth/user.model.js';

function mockAuth(
  id: string,
  role: UserRole,
  employeeId: string | null = 'emp-1',
  departmentId: string | null = 'dept-eng',
) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId,
    employee: employeeId ? { id: employeeId } : null,
  } as never);
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

describe('Attendance Reports & Analytics Authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.attendance.count).mockResolvedValue(1);
    vi.mocked(prisma.attendance.aggregate).mockResolvedValue({
      _sum: { totalWorkedMinutes: 480 },
      _count: { id: 1 },
    } as never);
    vi.mocked(prisma.attendance.findMany).mockResolvedValue([
      {
        id: 'att-1',
        attendanceDate: new Date('2026-12-30T00:00:00.000Z'),
        currentState: 'CHECKED_OUT',
        totalWorkedMinutes: 480,
        employee: {
          id: 'emp-1',
          employeeCode: 'EMP-001',
          firstName: 'Arjun',
          lastName: 'Nair',
          department: { id: 'dept-eng', name: 'Engineering', code: 'ENG' },
        },
        events: [],
      },
    ] as never);
  });

  it('locks employee report to own employeeId even if another is requested', async () => {
    const token = mockAuth('u-1', 'employee', 'emp-1', 'dept-eng');
    const res = await request(app)
      .get('/api/v1/attendance/reports?employeeId=emp-other&departmentId=dept-hr')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(vi.mocked(prisma.attendance.count)).toHaveBeenCalledWith({
      where: { employee: { id: 'emp-1' } },
    });
  });

  it('locks department_manager report to assigned departmentId', async () => {
    const token = mockAuth('mgr-1', 'department_manager', 'emp-mgr', 'dept-eng');
    const res = await request(app)
      .get('/api/v1/attendance/reports?departmentId=dept-sales')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(vi.mocked(prisma.attendance.count)).toHaveBeenCalledWith({
      where: { employee: { departmentId: 'dept-eng' } },
    });
  });

  it('allows admin to filter by any departmentId and returns breakdown', async () => {
    const token = mockAuth('admin-1', 'admin', null, null);
    const res = await request(app)
      .get('/api/v1/attendance/reports?departmentId=dept-eng&page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.summary.totalWorkedMinutes).toBe(480);
    expect(res.body.data.departmentBreakdown).toHaveLength(1);
    expect(res.body.data.pagination.total).toBe(1);
  });
});
