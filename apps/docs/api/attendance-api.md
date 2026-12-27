# Attendance API

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/attendance/check-in` | Check in current employee |
| POST | `/api/v1/attendance/check-out` | Check out current employee |
| GET | `/api/v1/attendance/me` | Own history |
| GET | `/api/v1/attendance` | Authorized HR/department query |
| POST | `/api/v1/attendance/correction-requests` | Submit correction request |
| POST | `/api/v1/attendance/correction-requests/:id/decision` | Review request |

## Rules

- Derive employee identity from the authenticated session, not request body.
- Generate timestamps on the server.
- Store UTC timestamps.
- Derive `attendanceDate` using the configured organization timezone.
- Enforce one attendance record per employee per business date for the MVP.
- Reject duplicate check-in and invalid check-out.
- Calculate late status on the server.
- Preserve old values and record an audit event when corrections are applied.
- Apply department scope to all manager queries and exports.

## Response

Return the record status and server timestamps. Do not trust a browser clock as authoritative.
