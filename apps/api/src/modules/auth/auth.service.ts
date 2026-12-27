import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/app-error.js';
import { LoginInput } from './auth.schema.js';
import { UserRole } from './user.model.js';

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  type: 'access' | 'refresh';
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
    mustChangePassword: boolean;
  };
}

function signToken(payload: AuthTokenPayload, secret: string, expiresIn: string): string {
  return jwt.sign(payload, secret, { expiresIn } as SignOptions);
}

export async function loginUser(input: LoginInput): Promise<LoginResult> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403, 'ACCOUNT_INACTIVE');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const accessToken = signToken(
    { sub: user.id, role: user.role as UserRole, type: 'access' },
    env.JWT_ACCESS_SECRET,
    env.JWT_ACCESS_EXPIRES_IN,
  );

  const refreshToken = signToken(
    { sub: user.id, role: user.role as UserRole, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    env.JWT_REFRESH_EXPIRES_IN,
  );

  const mustChangePassword = user.lastLoginAt === null;

  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      refreshTokenHash,
      ...(mustChangePassword ? {} : { lastLoginAt: new Date() }),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
      mustChangePassword,
    },
  };
}

export async function refreshSession(refreshToken?: string): Promise<{
  accessToken: string;
  user: { id: string; email: string; role: UserRole; mustChangePassword: boolean };
}> {
  if (!refreshToken) {
    throw new AppError('Refresh token missing', 401, 'UNAUTHORIZED');
  }

  let decoded: AuthTokenPayload;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
  } catch {
    throw new AppError('Invalid or expired refresh token', 401, 'INVALID_TOKEN');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new AppError('Invalid refresh token', 401, 'INVALID_TOKEN');
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
  if (!user || !user.isActive || !user.refreshTokenHash) {
    throw new AppError('Session is invalid or expired', 401, 'UNAUTHORIZED');
  }

  const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!isMatch) {
    throw new AppError('Session is invalid or expired', 401, 'UNAUTHORIZED');
  }

  const accessToken = signToken(
    { sub: user.id, role: user.role as UserRole, type: 'access' },
    env.JWT_ACCESS_SECRET,
    env.JWT_ACCESS_EXPIRES_IN,
  );

  return {
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
      mustChangePassword: user.lastLoginAt === null,
    },
  };
}

export async function logoutUser(refreshToken?: string): Promise<void> {
  if (!refreshToken) {
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as AuthTokenPayload;
    if (decoded.sub) {
      await prisma.user.update({
        where: { id: decoded.sub },
        data: { refreshTokenHash: null },
      });
    }
  } catch {
    // Token is already invalid or expired; cookie will still be cleared.
  }
}


export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) {
    throw new AppError('User account not found or inactive', 404, 'USER_NOT_FOUND');
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new AppError('Current password is incorrect', 401, 'INVALID_CREDENTIALS');
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: newHash,
      lastLoginAt: new Date(),
    },
  });
}
