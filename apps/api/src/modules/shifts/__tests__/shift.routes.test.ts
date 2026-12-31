import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    organizationSettings: { findUnique: vi.fn(), upsert: vi.fn() },
    workShift: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    department: { findUnique: vi.fn() },
    employee: { findUnique: vi.fn() },
    shiftAssignment: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn() },
    companyHoliday: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  },
  isDatabaseConnected: vi.fn().mockResolvedValue(true),
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

import app from '../../../app.js';
import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';
import { UserRole } from '../../auth/user.model.js';

function mockAuth(id: string, role: UserRole) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId: null,
    employee: null,
  } as never);
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

describe('Shift & Policy Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('allows admin to update organization timezone (200) and blocks hr_manager (403)', async () => {
    const adminToken = mockAuth('admin-1', 'admin');
    vi.mocked(prisma.organizationSettings.upsert).mockResolvedValue({
      id: 'default',
      timezone: 'Asia/Kolkata',
      defaultGraceMinutes: 15,
      defaultEarlyDepartureMinutes: 10,
    } as never);

    const okRes = await request(app)
      .put('/api/v1/shifts/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ timezone: 'Asia/Kolkata', defaultGraceMinutes: 15 });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.timezone).toBe('Asia/Kolkata');

    const hrToken = mockAuth('hr-1', 'hr_manager');
    const forbiddenRes = await request(app)
      .put('/api/v1/shifts/settings')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ timezone: 'Asia/Kolkata' });
    expect(forbiddenRes.status).toBe(403);
  });

  it('allows hr_manager to create a work shift (201) and blocks employee (403)', async () => {
    const hrToken = mockAuth('hr-1', 'hr_manager');
    vi.mocked(prisma.workShift.create).mockResolvedValue({
      id: 'shift-1',
      name: 'Night Support',
      code: 'NIGHT',
      startTime: '22:00',
      endTime: '06:00',
      isOvernight: true,
      workingDays: [1, 2, 3, 4, 5],
      allowedBreakMinutes: 45,
      lateGraceMinutes: 10,
      earlyDepartureMinutes: 10,
    } as never);

    const res = await request(app)
      .post('/api/v1/shifts')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        name: 'Night Support',
        code: 'NIGHT',
        startTime: '22:00',
        endTime: '06:00',
        isOvernight: true,
        workingDays: [1, 2, 3, 4, 5],
        allowedBreakMinutes: 45,
      });
    expect(res.status).toBe(201);
    expect(res.body.data.isOvernight).toBe(true);

    const empToken = mockAuth('emp-1', 'employee');
    const empRes = await request(app)
      .post('/api/v1/shifts')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        name: 'Day',
        code: 'DAY',
        startTime: '09:00',
        endTime: '17:00',
        workingDays: [1, 2, 3, 4, 5],
      });
    expect(empRes.status).toBe(403);
  });

  it('rejects overlapping shift assignments (409)', async () => {
    const hrToken = mockAuth('hr-1', 'hr_manager');
    vi.mocked(prisma.employee.findUnique).mockResolvedValue({ id: 'emp-1', status: 'active' } as never);
    vi.mocked(prisma.workShift.findUnique).mockResolvedValue({ id: 'shift-1', isActive: true } as never);
    vi.mocked(prisma.shiftAssignment.findFirst).mockResolvedValue({ id: 'assign-existing' } as never);

    const res = await request(app)
      .post('/api/v1/shifts/assignments')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        employeeId: 'emp-1',
        shiftId: 'shift-1',
        effectiveFrom: '2026-12-01',
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SHIFT_ASSIGNMENT_OVERLAP');
  });

  it('allows hr_manager to create a company holiday (201)', async () => {
    const hrToken = mockAuth('hr-1', 'hr_manager');
    vi.mocked(prisma.companyHoliday.create).mockResolvedValue({
      id: 'hol-1',
      name: 'New Year',
      holidayDate: new Date('2027-01-01T00:00:00.000Z'),
      isOptional: false,
    } as never);

    const res = await request(app)
      .post('/api/v1/shifts/holidays')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ name: 'New Year', holidayDate: '2027-01-01' });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('New Year');
  });
});
