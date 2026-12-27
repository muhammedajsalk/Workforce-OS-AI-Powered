import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    department: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    employee: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      findMany: vi.fn(),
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

const DEPT_ID = 'dept-eng';
const MANAGER_ID = 'user-mgr-1';
const EMP_ID = 'emp-101';

function mockAuth(id: string, role: UserRole, departmentId?: string) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id,
    email: `${role}@company.com`,
    role,
    isActive: true,
    departmentId: departmentId ?? null,
    employee: null,
  } as never);

  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

describe('Department Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a department as hr_manager (201)', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.department.create).mockResolvedValue({
      id: DEPT_ID,
      name: 'Engineering',
      code: 'ENG',
      isActive: true,
    } as never);

    const res = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Engineering', code: 'eng' });

    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe('ENG');
  });

  it('assigns a department manager and syncs user.departmentId', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.user.findUnique)
      .mockResolvedValueOnce({
        id: 'hr-1',
        email: 'hr@company.com',
        role: 'hr_manager',
        isActive: true,
        departmentId: null,
        employee: null,
      } as never)
      .mockResolvedValueOnce({
        id: MANAGER_ID,
        role: 'department_manager',
      } as never);

    vi.mocked(prisma.department.findUnique).mockResolvedValue({ id: DEPT_ID } as never);
    vi.mocked(prisma.department.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.department.update).mockResolvedValue({
      id: DEPT_ID,
      managerId: MANAGER_ID,
    } as never);
    vi.mocked(prisma.user.update).mockResolvedValue({} as never);

    const res = await request(app)
      .patch(`/api/departments/${DEPT_ID}/manager`)
      .set('Authorization', `Bearer ${token}`)
      .send({ managerId: MANAGER_ID });

    expect(res.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: MANAGER_ID },
      data: { departmentId: DEPT_ID, role: 'department_manager' },
    });
  });

  it('assigns employees to a department', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(prisma.department.findUnique).mockResolvedValue({ id: DEPT_ID } as never);
    vi.mocked(prisma.department.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.employee.updateMany).mockResolvedValue({ count: 1 });
    vi.mocked(prisma.employee.findMany)
      .mockResolvedValueOnce([] as never)
      .mockResolvedValueOnce([{ userId: 'user-emp-1' }] as never);
    vi.mocked(prisma.user.updateMany).mockResolvedValue({ count: 1 });

    const res = await request(app)
      .post(`/api/departments/${DEPT_ID}/employees`)
      .set('Authorization', `Bearer ${token}`)
      .send({ employeeIds: [EMP_ID] });

    expect(res.status).toBe(200);
    expect(res.body.data.assignedCount).toBe(1);
    expect(prisma.employee.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [EMP_ID] } },
      data: { departmentId: DEPT_ID },
    });
  });

  it('enforces department access restrictions for department_manager and employee', async () => {
    const dmToken = mockAuth('dm-1', 'department_manager', DEPT_ID);

    vi.mocked(prisma.department.findUnique).mockResolvedValue({
      id: DEPT_ID,
      name: 'Engineering',
      code: 'ENG',
      employees: [],
    } as never);

    const ownRes = await request(app)
      .get(`/api/departments/${DEPT_ID}`)
      .set('Authorization', `Bearer ${dmToken}`);
    expect(ownRes.status).toBe(200);

    const otherRes = await request(app)
      .get('/api/departments/dept-sales')
      .set('Authorization', `Bearer ${dmToken}`);
    expect(otherRes.status).toBe(403);

    const empToken = mockAuth('emp-1', 'employee', DEPT_ID);
    const empRes = await request(app)
      .get(`/api/departments/${DEPT_ID}`)
      .set('Authorization', `Bearer ${empToken}`);
    expect(empRes.status).toBe(403);
  });
});
