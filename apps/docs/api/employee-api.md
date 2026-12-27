# Employee API

## Endpoints

| Method | Path | Permission |
|---|---|---|
| GET | `/api/v1/employees` | All, department, or own read scope |
| POST | `/api/v1/employees` | `EMPLOYEE_CREATE` |
| GET | `/api/v1/employees/:id` | Resource-scoped read |
| PATCH | `/api/v1/employees/:id` | `EMPLOYEE_UPDATE` |
| GET | `/api/v1/departments` | Authorized department read |
| POST | `/api/v1/departments` | `DEPARTMENT_MANAGE` |

## List behaviour

Support bounded pagination, search, department filters, and employment-status filters. The backend must intersect requested filters with the caller's allowed scope.

## Create/update rules

- Validate required fields.
- Enforce unique employee code and applicable email uniqueness.
- Validate department and manager references.
- Prevent unauthorized role assignment.
- Record sensitive changes in audit logs.
- Prefer deactivation over hard deletion when historical records exist.

## Response safety

Return only fields required by the caller. Never return password hashes, session tokens, or internal security metadata.
