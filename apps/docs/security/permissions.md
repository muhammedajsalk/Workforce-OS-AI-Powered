# Permission Model

Use explicit permission constants. Keep the list small and extend it only when a real feature requires it.

```ts
export enum Permission {
  USER_MANAGE = "USER_MANAGE",
  EMPLOYEE_READ_ALL = "EMPLOYEE_READ_ALL",
  EMPLOYEE_READ_DEPARTMENT = "EMPLOYEE_READ_DEPARTMENT",
  EMPLOYEE_READ_OWN = "EMPLOYEE_READ_OWN",
  EMPLOYEE_CREATE = "EMPLOYEE_CREATE",
  EMPLOYEE_UPDATE = "EMPLOYEE_UPDATE",
  DEPARTMENT_MANAGE = "DEPARTMENT_MANAGE",
  ATTENDANCE_READ_ALL = "ATTENDANCE_READ_ALL",
  ATTENDANCE_READ_DEPARTMENT = "ATTENDANCE_READ_DEPARTMENT",
  ATTENDANCE_READ_OWN = "ATTENDANCE_READ_OWN",
  ATTENDANCE_MARK_OWN = "ATTENDANCE_MARK_OWN",
  ATTENDANCE_CORRECT = "ATTENDANCE_CORRECT",
  LEAVE_REQUEST_OWN = "LEAVE_REQUEST_OWN",
  LEAVE_REVIEW_ASSIGNED = "LEAVE_REVIEW_ASSIGNED",
  REPORT_READ_ALL = "REPORT_READ_ALL",
  REPORT_READ_DEPARTMENT = "REPORT_READ_DEPARTMENT",
  POLICY_MANAGE = "POLICY_MANAGE",
  POLICY_READ_ALLOWED = "POLICY_READ_ALLOWED",
  APPROVAL_DECIDE_ASSIGNED = "APPROVAL_DECIDE_ASSIGNED",
  AUDIT_READ = "AUDIT_READ",
  SETTINGS_MANAGE = "SETTINGS_MANAGE",
  AI_USE = "AI_USE",
}
```

## Baseline mapping

| Capability | Admin | HR | Dept. Manager | Employee |
|---|---:|---:|---:|---:|
| Manage users/settings | Yes | No | No | No |
| Manage employees | Yes | Yes | No | No |
| Read all employees | Yes | Yes | No | No |
| Read assigned department | Yes | Yes | Yes | No |
| Read own profile | Yes | Yes | Yes | Yes |
| Read all attendance | Yes | Yes | No | No |
| Read department attendance | Yes | Yes | Yes | No |
| Mark own attendance | Yes* | Yes* | Yes* | Yes |
| Correct attendance | Yes | Yes | No** | No |
| Submit own leave request | Yes* | Yes* | Yes* | Yes |
| Review assigned requests | Yes | Yes | Yes | No |
| Read audit logs | Yes | Limited/configured | No | No |
| Use AI assistant | Yes | Yes | Yes | Yes |

`*` Administrative test accounts may be excluded from employee attendance flows. `**` A manager may request a correction or approve a request only if policy explicitly grants it; they should not silently alter records.

## Enforcement

Implement reusable middleware for authentication and permission checks, plus service-level resource-scope checks. Every list, detail, export, report, and AI tool endpoint must apply scope.

## Tests

For each protected endpoint, test:
- Allowed role and resource
- Denied role
- Same role but wrong department
- Own-resource versus another employee's resource
- Missing or inactive account
- Forged department/resource identifier
