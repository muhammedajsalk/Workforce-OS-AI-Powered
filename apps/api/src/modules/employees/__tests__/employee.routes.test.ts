import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../auth/user.model.js', () => ({
  User: {
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
  },
}));

vi.mock('../employee.model.js', () => ({
  Employee: {
    create: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

import app from '../../../app.js';
import { env } from '../../../config/env.js';
import { User, UserRole } from '../../auth/user.model.js';
import { Employee } from '../employee.model.js';

const VALID_EMP_ID = '507f1f77bcf86cd799439011';
const VALID_USER_ID = '507f1f77bcf86cd799439022';
const VALID_DEPT_ID = '507f1f77bcf86cd799439033';

function signAccessToken(id: string, role: UserRole) {
  return jwt.sign({ sub: id, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

function mockAuth(id: string, role: UserRole, departmentId?: string) {
  vi.mocked(User.findById).mockReturnValue({
    select: vi.fn().mockResolvedValue({
      _id: id,
      email: `${role}@company.com`,
      role,
      isActive: true,
      departmentId,
    }),
  } as never);

  return signAccessToken(id, role);
}

describe('Employee Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an employee as hr_manager (201)', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(Employee.create).mockResolvedValue({
      _id: VALID_EMP_ID,
      employeeCode: 'EMP-001',
      firstName: 'Aisha',
      lastName: 'Khan',
      email: 'aisha@company.com',
      jobTitle: 'Software Engineer',
      employmentType: 'full_time',
      status: 'active',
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

    const limitMock = vi.fn().mockResolvedValue([{ _id: VALID_EMP_ID, firstName: 'Aisha' }]);
    const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
    const sortMock = vi.fn().mockReturnValue({ skip: skipMock });
    vi.mocked(Employee.find).mockReturnValue({ sort: sortMock } as never);
    vi.mocked(Employee.countDocuments).mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/employees?search=Aisha&status=active&page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
    expect(Employee.find).toHaveBeenCalledWith(
      expect.objectContaining({
        departmentId: VALID_DEPT_ID,
        status: 'active',
        $or: expect.any(Array),
      }),
    );
  });

  it('updates employee status and syncs linked user isActive', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    vi.mocked(Employee.findByIdAndUpdate).mockResolvedValue({
      _id: VALID_EMP_ID,
      status: 'terminated',
      userId: VALID_USER_ID,
    } as never);
    vi.mocked(User.findByIdAndUpdate).mockResolvedValue(null as never);

    const res = await request(app)
      .patch(`/api/employees/${VALID_EMP_ID}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'terminated' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('terminated');
    expect(User.findByIdAndUpdate).toHaveBeenCalledWith(VALID_USER_ID, {
      isActive: false,
    });
  });

  it('links an employee record to a user account', async () => {
    const token = mockAuth('hr-1', 'hr_manager');

    const employeeSave = vi.fn().mockResolvedValue(undefined);
    const userSave = vi.fn().mockResolvedValue(undefined);

    vi.mocked(User.findById)
      .mockReturnValueOnce({
        select: vi.fn().mockResolvedValue({
          _id: 'hr-1',
          email: 'hr_manager@company.com',
          role: 'hr_manager',
          isActive: true,
        }),
      } as never)
      .mockResolvedValueOnce({
        _id: VALID_USER_ID,
        employeeId: undefined,
        departmentId: undefined,
        save: userSave,
      } as never);

    vi.mocked(Employee.findById).mockResolvedValue({
      _id: VALID_EMP_ID,
      departmentId: VALID_DEPT_ID,
      userId: undefined,
      save: employeeSave,
    } as never);

    const res = await request(app)
      .post(`/api/employees/${VALID_EMP_ID}/link-user`)
      .set('Authorization', `Bearer ${token}`)
      .send({ userId: VALID_USER_ID });

    expect(res.status).toBe(200);
    expect(employeeSave).toHaveBeenCalledOnce();
    expect(userSave).toHaveBeenCalledOnce();
  });
});
