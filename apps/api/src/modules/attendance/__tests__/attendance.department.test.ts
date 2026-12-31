import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    employee: { count: vi.fn() },
    attendance: { findMany: vi.fn() },
    attendanceCorrectionRequest: { findUnique: vi.fn(), findMany: vi.fn() },
  },
  isDatabaseConnected: vi.fn().mockResolvedValue(true),
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

import app from '../../../app.js';
import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';
import { UserRole } from '../../auth/user.model.js';

function mockAuth(id: string, role: UserRole, departmentId: string | null) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId,
    employee: null,
  } as never);
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

describe('Department Manager Attendance Authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('blocks employee role from accessing department attendance (403)', async () => {
    const token = mockAuth('emp-1', 'employee', 'dept-1');
    const res = await request(app)
      .get('/api/v1/attendance/department')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('blocks department_manager without assigned departmentId (403)', async () => {
    const token = mockAuth('mgr-1', 'department_manager', null);
    const res = await request(app)
      .get('/api/v1/attendance/department')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('enforces assigned departmentId even if another departmentId is passed in query', async () => {
    const token = mockAuth('mgr-1', 'department_manager', 'dept-eng');
    vi.mocked(prisma.employee.count).mockResolvedValue(5);
    vi.mocked(prisma.attendance.findMany).mockResolvedValue([]);

    const res = await request(app)
      .get('/api/v1/attendance/department?departmentId=dept-hr')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(vi.mocked(prisma.employee.count)).toHaveBeenCalledWith({
      where: { departmentId: 'dept-eng', status: 'active' },
    });
  });

  it('blocks cross-department correction approval attempts (403)', async () => {
    const token = mockAuth('mgr-1', 'department_manager', 'dept-eng');
    vi.mocked(prisma.attendanceCorrectionRequest.findUnique).mockResolvedValue({
      id: 'corr-1',
      employee: { departmentId: 'dept-sales' },
    } as never);

    const res = await request(app)
      .post('/api/v1/attendance/department/correction-requests/corr-1/decision')
      .set('Authorization', `Bearer ${token}`)
      .send({ decision: 'APPROVED' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});
