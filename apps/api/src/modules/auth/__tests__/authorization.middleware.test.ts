import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { requirePermissions, requireRoles } from '../../../middleware/authorize.middleware.js';
import { errorHandler } from '../../../middleware/error.middleware.js';
import {
  buildScopeFilter,
  requireDepartmentScope,
  requireSelfOrRoles,
} from '../../../middleware/scope.middleware.js';
import { PERMISSIONS } from '../permissions.js';
import { UserRole } from '../user.model.js';

function createTestApp() {
  const app = express();
  app.use(express.json());

  app.get('/protected', authenticate, (req: Request, res: Response) => {
    res.status(200).json({ user: req.user });
  });

  app.get(
    '/admin-only',
    authenticate,
    requireRoles('admin'),
    (_req: Request, res: Response) => {
      res.status(200).json({ ok: true });
    },
  );

  app.post(
    '/policies',
    authenticate,
    requirePermissions(PERMISSIONS.POLICIES_WRITE),
    (_req: Request, res: Response) => {
      res.status(200).json({ ok: true });
    },
  );

  app.get(
    '/departments/:departmentId/attendance',
    authenticate,
    requireDepartmentScope((req) => req.params.departmentId as string),
    (_req: Request, res: Response) => {
      res.status(200).json({ ok: true });
    },
  );

  app.get(
    '/users/:userId/profile',
    authenticate,
    requireSelfOrRoles((req) => req.params.userId as string, 'admin', 'hr_manager'),
    (_req: Request, res: Response) => {
      res.status(200).json({ ok: true });
    },
  );

  app.use(errorHandler);
  return app;
}

function mockAuthUser(user: {
  id: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  departmentId?: string;
  employeeId?: string;
}) {
  vi.mocked(prisma.user.findUnique).mockResolvedValue({
    id: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive ?? true,
    departmentId: user.departmentId ?? null,
    employee: user.employeeId ? { id: user.employeeId } : null,
  } as never);

  return jwt.sign(
    { sub: user.id, role: user.role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' },
  );
}

describe('Authorization & Scope Middleware', () => {
  const app = createTestApp();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects requests without Bearer token with 401', async () => {
    const res = await request(app).get('/protected');
    expect(res.status).toBe(401);
  });

  it('rejects invalid access token with 401', async () => {
    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });

  it('enforces requireRoles (admin allowed, employee forbidden)', async () => {
    const employeeToken = mockAuthUser({
      id: 'emp-1',
      email: 'emp@company.com',
      role: 'employee',
    });
    const empRes = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(empRes.status).toBe(403);

    const adminToken = mockAuthUser({
      id: 'admin-1',
      email: 'admin@company.com',
      role: 'admin',
    });
    const adminRes = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
  });

  it('enforces requirePermissions (hr_manager allowed, department_manager forbidden)', async () => {
    const dmToken = mockAuthUser({
      id: 'dm-1',
      email: 'dm@company.com',
      role: 'department_manager',
    });
    const dmRes = await request(app)
      .post('/policies')
      .set('Authorization', `Bearer ${dmToken}`);
    expect(dmRes.status).toBe(403);

    const hrToken = mockAuthUser({
      id: 'hr-1',
      email: 'hr@company.com',
      role: 'hr_manager',
    });
    const hrRes = await request(app)
      .post('/policies')
      .set('Authorization', `Bearer ${hrToken}`);
    expect(hrRes.status).toBe(200);
  });

  it('enforces requireDepartmentScope for department_manager and allows hr_manager org-wide', async () => {
    const dmToken = mockAuthUser({
      id: 'dm-1',
      email: 'dm@company.com',
      role: 'department_manager',
      departmentId: 'dept-eng',
    });

    const ownDeptRes = await request(app)
      .get('/departments/dept-eng/attendance')
      .set('Authorization', `Bearer ${dmToken}`);
    expect(ownDeptRes.status).toBe(200);

    const otherDeptRes = await request(app)
      .get('/departments/dept-sales/attendance')
      .set('Authorization', `Bearer ${dmToken}`);
    expect(otherDeptRes.status).toBe(403);

    const hrToken = mockAuthUser({
      id: 'hr-1',
      email: 'hr@company.com',
      role: 'hr_manager',
    });
    const hrRes = await request(app)
      .get('/departments/dept-sales/attendance')
      .set('Authorization', `Bearer ${hrToken}`);
    expect(hrRes.status).toBe(200);
  });

  it('enforces requireSelfOrRoles', async () => {
    const empToken = mockAuthUser({
      id: 'emp-1',
      email: 'emp@company.com',
      role: 'employee',
    });

    const selfRes = await request(app)
      .get('/users/emp-1/profile')
      .set('Authorization', `Bearer ${empToken}`);
    expect(selfRes.status).toBe(200);

    const otherRes = await request(app)
      .get('/users/emp-2/profile')
      .set('Authorization', `Bearer ${empToken}`);
    expect(otherRes.status).toBe(403);
  });

  it('builds correct scope filters per role', () => {
    expect(
      buildScopeFilter({ id: 'a1', email: 'a@c.com', role: 'admin' }),
    ).toEqual({});
    expect(
      buildScopeFilter({
        id: 'dm1',
        email: 'dm@c.com',
        role: 'department_manager',
        departmentId: 'dept-1',
      }),
    ).toEqual({ departmentId: 'dept-1' });
    expect(
      buildScopeFilter({ id: 'e1', email: 'e@c.com', role: 'employee' }),
    ).toEqual({ userId: 'e1' });
  });
});
