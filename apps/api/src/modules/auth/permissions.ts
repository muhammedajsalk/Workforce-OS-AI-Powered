import { UserRole } from './user.model.js';

export const ROLES: readonly UserRole[] = [
  'admin',
  'hr_manager',
  'department_manager',
  'employee',
] as const;

export const PERMISSIONS = {
  USERS_MANAGE: 'users:manage',
  SETTINGS_MANAGE: 'settings:manage',
  EMPLOYEES_READ: 'employees:read',
  EMPLOYEES_WRITE: 'employees:write',
  DEPARTMENTS_READ: 'departments:read',
  DEPARTMENTS_WRITE: 'departments:write',
  ATTENDANCE_READ_ALL: 'attendance:read_all',
  ATTENDANCE_READ_DEPARTMENT: 'attendance:read_department',
  ATTENDANCE_READ_OWN: 'attendance:read_own',
  ATTENDANCE_WRITE_OWN: 'attendance:write_own',
  ATTENDANCE_CORRECT: 'attendance:correct',
  ANALYTICS_READ_ORG: 'analytics:read_org',
  ANALYTICS_READ_DEPARTMENT: 'analytics:read_department',
  POLICIES_READ: 'policies:read',
  POLICIES_WRITE: 'policies:write',
  APPROVALS_MANAGE: 'approvals:manage',
  AUDIT_READ: 'audit:read',
  AI_USE: 'ai:use',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: Object.values(PERMISSIONS),
  hr_manager: [
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.EMPLOYEES_WRITE,
    PERMISSIONS.DEPARTMENTS_READ,
    PERMISSIONS.DEPARTMENTS_WRITE,
    PERMISSIONS.ATTENDANCE_READ_ALL,
    PERMISSIONS.ATTENDANCE_READ_OWN,
    PERMISSIONS.ATTENDANCE_WRITE_OWN,
    PERMISSIONS.ATTENDANCE_CORRECT,
    PERMISSIONS.ANALYTICS_READ_ORG,
    PERMISSIONS.POLICIES_READ,
    PERMISSIONS.POLICIES_WRITE,
    PERMISSIONS.APPROVALS_MANAGE,
    PERMISSIONS.AI_USE,
  ],
  department_manager: [
    PERMISSIONS.EMPLOYEES_READ,
    PERMISSIONS.DEPARTMENTS_READ,
    PERMISSIONS.ATTENDANCE_READ_DEPARTMENT,
    PERMISSIONS.ATTENDANCE_READ_OWN,
    PERMISSIONS.ATTENDANCE_WRITE_OWN,
    PERMISSIONS.ANALYTICS_READ_DEPARTMENT,
    PERMISSIONS.POLICIES_READ,
    PERMISSIONS.APPROVALS_MANAGE,
    PERMISSIONS.AI_USE,
  ],
  employee: [
    PERMISSIONS.ATTENDANCE_READ_OWN,
    PERMISSIONS.ATTENDANCE_WRITE_OWN,
    PERMISSIONS.POLICIES_READ,
    PERMISSIONS.AI_USE,
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
