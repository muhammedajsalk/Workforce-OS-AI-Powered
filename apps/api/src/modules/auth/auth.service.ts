import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/app-error.js';
import { LoginInput } from './auth.schema.js';
import { User, UserRole } from './user.model.js';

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
  };
}

function signToken(payload: AuthTokenPayload, secret: string, expiresIn: string): string {
  return jwt.sign(payload, secret, { expiresIn } as SignOptions);
}

export async function loginUser(input: LoginInput): Promise<LoginResult> {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select(
    '+passwordHash +refreshTokenHash',
  );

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

  const userId = user._id.toString();

  const accessToken = signToken(
    { sub: userId, role: user.role, type: 'access' },
    env.JWT_ACCESS_SECRET,
    env.JWT_ACCESS_EXPIRES_IN,
  );

  const refreshToken = signToken(
    { sub: userId, role: user.role, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    env.JWT_REFRESH_EXPIRES_IN,
  );

  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  user.lastLoginAt = new Date();
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: userId,
      email: user.email,
      role: user.role,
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
      await User.findByIdAndUpdate(decoded.sub, { refreshTokenHash: null });
    }
  } catch {
    // Token is already invalid or expired; cookie will still be cleared.
  }
}
