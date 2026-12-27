import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../modules/auth/user.model.js';
import { AppError } from '../utils/app-error.js';

type IdExtractor = (req: Request) => string | undefined | Promise<string | undefined>;

const ORG_WIDE_ROLES: readonly UserRole[] = ['admin', 'hr_manager'];

export function requireDepartmentScope(getDepartmentId: IdExtractor) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
      }

      if (ORG_WIDE_ROLES.includes(req.user.role)) {
        next();
        return;
      }

      const targetDepartmentId = await getDepartmentId(req);
      if (!req.user.departmentId || !targetDepartmentId || req.user.departmentId !== targetDepartmentId) {
        throw new AppError('Access restricted to your assigned department', 403, 'FORBIDDEN');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireSelfOrRoles(
  getOwnerUserId: IdExtractor,
  ...privilegedRoles: UserRole[]
) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
      }

      if (privilegedRoles.includes(req.user.role)) {
        next();
        return;
      }

      const ownerUserId = await getOwnerUserId(req);
      if (!ownerUserId || req.user.id !== ownerUserId) {
        throw new AppError('Access restricted to resource owner', 403, 'FORBIDDEN');
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export function buildScopeFilter(user: NonNullable<Request['user']>): Record<string, string> {
  if (ORG_WIDE_ROLES.includes(user.role)) {
    return {};
  }

  if (user.role === 'department_manager') {
    if (!user.departmentId) {
      throw new AppError('Department assignment required', 403, 'FORBIDDEN');
    }
    return { departmentId: user.departmentId };
  }

  return { userId: user.id };
}
