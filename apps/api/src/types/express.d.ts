import { UserRole } from '../modules/auth/user.model.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
        employeeId?: string;
        departmentId?: string;
      };
    }
  }
}

export {};
