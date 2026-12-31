import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockTx = {
  attendance: {
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
  attendanceEvent: {
    findFirst: vi.fn(),
    create: vi.fn(),
  },
};

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    attendance: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
  },
  isDatabaseConnected: vi.fn().mockResolvedValue(true),
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

import app from '../../../app.js';
import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';
import { UserRole } from '../../auth/user.model.js';

function signAccessToken(id: string, role: UserRole) {
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

function mockAuth(id: string, role: UserRole, employeeId: string | null = 'emp-1') {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId: 'dept-1',
    employee: employeeId ? { id: employeeId } : null,
  } as never);

  return signAccessToken(id, role);
}

describe('Attendance Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests (401)', async () => {
    const res = await request(app).post('/api/v1/attendance/events').send({ eventType: 'IN' });
    expect(res.status).toBe(401);
  });

  it('rejects users without a linked employee profile (403)', async () => {
    const token = mockAuth('user-no-emp', 'employee', null);
    const res = await request(app)
      .post('/api/v1/attendance/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'IN' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects spoofed employeeId or occurredAt in request body (400)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');
    const res = await request(app)
      .post('/api/v1/attendance/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'IN', employeeId: 'emp-other' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('records IN event from NOT_CHECKED_IN (201)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');
    const now = new Date();

    mockTx.attendance.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'att-1',
        employeeId: 'emp-1',
        currentState: 'CHECKED_IN',
        version: 1,
        events: [{ id: 'evt-1', eventType: 'IN', occurredAt: now }],
      });
    mockTx.attendance.create.mockResolvedValue({
      id: 'att-1',
      employeeId: 'emp-1',
      currentState: 'NOT_CHECKED_IN',
      firstCheckInAt: null,
      lastCheckOutAt: null,
      version: 0,
    });
    mockTx.attendance.updateMany.mockResolvedValue({ count: 1 });
    mockTx.attendanceEvent.create.mockResolvedValue({
      id: 'evt-1',
      attendanceId: 'att-1',
      employeeId: 'emp-1',
      eventType: 'IN',
      occurredAt: now,
    });

    const res = await request(app)
      .post('/api/v1/attendance/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'IN' });

    expect(res.status).toBe(201);
    expect(res.body.event.eventType).toBe('IN');
    expect(res.body.attendance.currentState).toBe('CHECKED_IN');
  });

  it('records OUT event from CHECKED_IN (201)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');
    const checkInTime = new Date(Date.now() - 60 * 60 * 1000);

    mockTx.attendance.findUnique
      .mockResolvedValueOnce({
        id: 'att-1',
        employeeId: 'emp-1',
        currentState: 'CHECKED_IN',
        firstCheckInAt: checkInTime,
        lastCheckOutAt: null,
        version: 1,
      })
      .mockResolvedValueOnce({
        id: 'att-1',
        employeeId: 'emp-1',
        currentState: 'CHECKED_OUT',
        totalWorkedMinutes: 60,
        version: 2,
        events: [],
      });
    mockTx.attendanceEvent.findFirst.mockResolvedValue({
      id: 'evt-1',
      eventType: 'IN',
      occurredAt: checkInTime,
    });
    mockTx.attendance.updateMany.mockResolvedValue({ count: 1 });
    mockTx.attendanceEvent.create.mockResolvedValue({
      id: 'evt-2',
      attendanceId: 'att-1',
      employeeId: 'emp-1',
      eventType: 'OUT',
      occurredAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/attendance/check-out')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.event.eventType).toBe('OUT');
    expect(res.body.attendance.currentState).toBe('CHECKED_OUT');
  });

  it('rejects duplicate IN when already CHECKED_IN (409)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');

    mockTx.attendance.findUnique.mockResolvedValueOnce({
      id: 'att-1',
      employeeId: 'emp-1',
      currentState: 'CHECKED_IN',
      version: 1,
    });

    const res = await request(app)
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_CHECK_IN');
  });

  it('rejects concurrent update conflict (409)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');

    mockTx.attendance.findUnique.mockResolvedValueOnce({
      id: 'att-1',
      employeeId: 'emp-1',
      currentState: 'NOT_CHECKED_IN',
      version: 0,
    });
    mockTx.attendance.updateMany.mockResolvedValue({ count: 0 });

    const res = await request(app)
      .post('/api/v1/attendance/events')
      .set('Authorization', `Bearer ${token}`)
      .send({ eventType: 'IN' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONCURRENT_ATTENDANCE_UPDATE');
  });

  it('returns own attendance history on GET /api/v1/attendance/me (200)', async () => {
    const token = mockAuth('user-1', 'employee', 'emp-1');
    vi.mocked(prisma.attendance.findMany).mockResolvedValue([
      {
        id: 'att-1',
        employeeId: 'emp-1',
        currentState: 'CHECKED_OUT',
        events: [],
      },
    ] as never);

    const res = await request(app)
      .get('/api/v1/attendance/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe('att-1');
  });
});
