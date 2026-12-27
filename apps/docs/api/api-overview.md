# API Overview

## Conventions

- Base path: `/api/v1`
- JSON over HTTPS
- ISO 8601 timestamps
- UTC instants in storage
- Authentication required except explicitly public endpoints
- Validate all request data with Zod
- Use request IDs and consistent error responses

## Initial endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` | Sign in |
| POST | `/auth/refresh` | Rotate session token |
| POST | `/auth/logout` | Revoke session |
| GET | `/auth/me` | Current user |
| GET/POST | `/employees` | List/create employees |
| GET/PATCH | `/employees/:id` | Read/update employee |
| GET/POST | `/departments` | List/create departments |
| POST | `/attendance/check-in` | Mark check-in |
| POST | `/attendance/check-out` | Mark check-out |
| GET | `/attendance/me` | Own attendance |
| GET | `/analytics/dashboard` | Authorized dashboard |
| POST | `/ai/chat` | AI assistant |
| POST | `/documents` | Upload policy document |
| POST | `/approvals/:id/decision` | Decide assigned approval |

## Validation and errors

Use stable error codes such as `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, and `INTERNAL_ERROR`.

## Pagination

Use bounded pagination. Set a maximum page size. Do not allow arbitrary unbounded exports through normal list endpoints.
