# User Roles

## Roles

```ts
export enum UserRole {
  ADMIN = "ADMIN",
  HR_MANAGER = "HR_MANAGER",
  DEPARTMENT_MANAGER = "DEPARTMENT_MANAGER",
  EMPLOYEE = "EMPLOYEE",
}
```

### Admin
Full application administration: users, employees, departments, settings, permissions, attendance oversight, reports, approvals, AI configuration, and audit-log viewing.

### HR Manager
Manage employee records, attendance, correction requests, leave workflows, HR reports, and approved policy documents, subject to configured permissions.

### Department Manager
View employees and workforce metrics only for assigned departments. Review requests assigned to them. They must not access other departments by changing URL or request parameters.

### Employee
Access own profile, attendance history, check-in/out, assigned policies, and own leave/correction requests.

## Access principles

- Role determines the baseline capability.
- Permission checks determine whether an action is allowed.
- Resource scope determines which records may be accessed.
- Express is authoritative; frontend hiding is only a usability feature.
- AI and MCP tools use the same authorization rules.

## Role does not equal data scope

A Department Manager query must include the departments assigned to the authenticated user. Never trust a department ID supplied by the browser without checking assignment.
