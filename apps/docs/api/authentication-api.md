# Authentication API

## `POST /api/v1/auth/login`

Request:
```json
{
  "email": "employee@example.com",
  "password": "example-password"
}
```

Success response should include the authenticated user's safe profile and session tokens/cookie according to the chosen token strategy. Never return `passwordHash` or stored refresh-token hashes.

## `POST /api/v1/auth/refresh`

Rotates a valid refresh token and issues a new access token. Reject expired, revoked, or reused tokens.

## `POST /api/v1/auth/logout`

Revokes the current session. Return success even if the session is already revoked, where appropriate.

## `GET /api/v1/auth/me`

Returns current user's safe identity, role, and permitted profile fields.

## Security requirements

- Validate email and password format.
- Rate-limit login and refresh.
- Use generic invalid-credential errors.
- Check account active status.
- Rotate refresh tokens.
- Do not log request bodies for credential endpoints.
