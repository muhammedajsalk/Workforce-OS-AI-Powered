import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    employee: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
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

const VALID_EMP_ID = 'emp-101';
const VALID_USER_ID = 'user-202';
const VALID_DEPT_ID = 'dept-eng';

function signAccessToken(id: string, role: UserRole) {
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

function mockAuth(id: string, role: UserRole, departmentId?: string) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId: departmentId ?? null,
    employee: null,
  } as never);

  return signAccessToken(id, role);
}

describe('Employee Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an employee as hr_manager (201)', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({
        id: 'hr-1',
        email: 'hr_manager@company.com',
        role: 'hr_manager',
        isActive: true,
        departmentId: null,
        employee: null,
      } as never)
      .mockResolvedValueOnce(null);

    vi.mocked(prisma.user.create).mockResolvedValue({
      id: VALID_USER_ID,
      email: 'aisha@company.com',
      role: 'employee',
    } as never);

    vi.mocked(prisma.employee.create).mockResolvedValue({
      id: VALID_EMP_ID,
      employeeCode: 'EMP-001',
      firstName: 'Aisha',
      lastName: 'Khan',
      email: 'aisha@company.com',
      jobTitle: 'Software Engineer',
      employmentType: 'full_time',
      status: 'active',
      userId: VALID_USER_ID,
    } as never);

    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeCode: 'EMP-001',
        firstName: 'Aisha',
        lastName: 'Khan',
        email: 'aisha@company.com',
        jobTitle: 'Software Engineer',
        hireDate: '2026-01-15',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.employeeCode).toBe('EMP-001');
  });

  it('forbids employee creation by regular employee (403)', async () => {
    const token = mockAuth('emp-1', 'employee');

    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeCode: 'EMP-002',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@company.com',
        jobTitle: 'Analyst',
        hireDate: '2026-01-15',
      });

    expect(res.status).toBe(403);
  });

  it('lists employees with search, status filter, and department scope', async () => {
    const token = mockAuth('dm-1', 'department_manager', VALID_DEPT_ID);

    vi.mocked(prisma.employee.findMany).mockResolvedValue([
      { id: VALID_EMP_ID, firstName: 'Aisha' },
    ] as never);
    vi.mocked(prisma.employee.count).mockResolvedValue(1);

    const res = await request(app)
      .get('/api/employees?search=Aisha&status=active&page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
    expect(prisma.employee.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          departmentId: VALID_DEPT_ID,
          status: 'active',
          OR: expect.any(Array),
        }),
      }),
    );
  });

  it('updates employee status and syncs linked user isActive', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.employee.findUnique).mockResolvedValue({
      id: VALID_EMP_ID,
      userId: VALID_USER_ID,
    } as never);
    vi.mocked(prisma.employee.update).mockResolvedValue({
      id: VALID_EMP_ID,
      status: 'terminated',
      userId: VALID_USER_ID,
    } as never);
    vi.mocked(prisma.user.update).mockResolvedValue({} as never);

    const res = await request(app)
      .patch(`/api/employees/${VALID_EMP_ID}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'terminated' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('terminated');
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: VALID_USER_ID },
      data: { isActive: false },
    });
  });

  it('links an employee record to a user account', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({
        id: 'hr-1',
        email: 'hr_manager@company.com',
        role: 'hr_manager',
        isActive: true,
        departmentId: null,
        employee: null,
      } as never)
      .mockResolvedValueOnce({
        id: VALID_USER_ID,
        employee: null,
      } as never);

    vi.mocked(prisma.employee.findUnique).mockResolvedValue({
      id: VALID_EMP_ID,
      departmentId: VALID_DEPT_ID,
      userId: null,
    } as never);

    vi.mocked(prisma.employee.update).mockResolvedValue({
      id: VALID_EMP_ID,
      userId: VALID_USER_ID,
    } as never);
    vi.mocked(prisma.user.update).mockResolvedValue({} as never);

    const res = await request(app)
      .post(`/api/employees/${VALID_EMP_ID}/link-user`)
      .set('Authorization', `Bearer ${token}`)
      .send({ userId: VALID_USER_ID });

    expect(res.status).toBe(200);
    expect(prisma.employee.update).toHaveBeenCalledWith({
      where: { id: VALID_EMP_ID },
      data: { userId: VALID_USER_ID },
    });
  });
});
