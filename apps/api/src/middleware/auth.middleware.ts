import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AuthTokenPayload } from '../modules/auth/auth.service.js';
import { User } from '../modules/auth/user.model.js';
import { AppError } from '../utils/app-error.js';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    let decoded: AuthTokenPayload;
    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthTokenPayload;
    } catch {
      throw new AppError('Invalid or expired access token', 401, 'INVALID_TOKEN');
    }

    if (decoded.type !== 'access' || !decoded.sub) {
      throw new AppError('Invalid access token', 401, 'INVALID_TOKEN');
    }

    const user = await User.findById(decoded.sub).select(
      'email role isActive employeeId departmentId',
    );
    if (!user || !user.isActive) {
      throw new AppError('User account is inactive or not found', 401, 'UNAUTHORIZED');
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      employeeId: user.employeeId?.toString(),
      departmentId: user.departmentId?.toString(),
    };

    next();
  } catch (error) {
    next(error);
  }
}
