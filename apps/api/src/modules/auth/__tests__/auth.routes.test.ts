import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../config/database.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
  isDatabaseConnected: vi.fn().mockResolvedValue(true),
  connectDatabase: vi.fn(),
  disconnectDatabase: vi.fn(),
}));

import app from '../../../app.js';
import { prisma } from '../../../config/database.js';
import { env } from '../../../config/env.js';

describe('Auth Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('returns 200, accessToken, user, and sets httpOnly refreshToken cookie for valid credentials', async () => {
      const passwordHash = await bcrypt.hash('StrongPass123!', 4);

      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'user-1',
        email: 'hr@company.com',
        passwordHash,
        role: 'hr_manager',
        isActive: true,
        refreshTokenHash: null,
      } as never);
      vi.mocked(prisma.user.update).mockResolvedValue({} as never);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'hr@company.com', password: 'StrongPass123!' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toEqual(expect.any(String));
      expect(res.body.data.user).toEqual({
        id: 'user-1',
        email: 'hr@company.com',
        role: 'hr_manager',
        mustChangePassword: false,
      });
      expect(prisma.user.update).toHaveBeenCalledOnce();

      const cookies = res.headers['set-cookie'] as unknown as string[];
      expect(cookies?.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly'))).toBe(true);
    });

    it('returns 401 when password is invalid', async () => {
      const passwordHash = await bcrypt.hash('StrongPass123!', 4);

      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'user-1',
        email: 'hr@company.com',
        passwordHash,
        role: 'hr_manager',
        isActive: true,
      } as never);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'hr@company.com', password: 'WrongPassword' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('returns 403 when account is inactive', async () => {
      const passwordHash = await bcrypt.hash('StrongPass123!', 4);

      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: 'user-1',
        email: 'inactive@company.com',
        passwordHash,
        role: 'employee',
        isActive: false,
      } as never);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'inactive@company.com', password: 'StrongPass123!' });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('ACCOUNT_INACTIVE');
    });

    it('returns 400 when request body fails validation', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: '' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('clears refreshToken cookie and invalidates stored refreshTokenHash', async () => {
      const refreshToken = jwt.sign(
        { sub: 'user-1', role: 'employee', type: 'refresh' },
        env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' },
      );

      vi.mocked(prisma.user.update).mockResolvedValue({} as never);

      const res = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', [`refreshToken=${refreshToken}`]);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { refreshTokenHash: null },
      });
    });
  });
});
