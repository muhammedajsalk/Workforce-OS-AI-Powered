import { NextFunction, Request, Response } from 'express';
import { hasPermission, Permission } from '../modules/auth/permissions.js';
import { UserRole } from '../modules/auth/user.model.js';
import { AppError } from '../utils/app-error.js';

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Insufficient role permissions', 403, 'FORBIDDEN'));
      return;
    }

    next();
  };
}

export function requirePermissions(...requiredPermissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    const missing = requiredPermissions.filter(
      (permission) => !hasPermission(req.user!.role, permission),
    );

    if (missing.length > 0) {
      next(
        new AppError('Insufficient permissions', 403, 'FORBIDDEN', {
          missingPermissions: missing,
        }),
      );
      return;
    }

    next();
  };
}
