# Authentication

## MVP flow

1. User submits email and password over HTTPS.
2. API validates input and applies login rate limits.
3. API verifies the password hash.
4. API checks account status.
5. API issues a short-lived access token and a refresh token.
6. Refresh token is stored securely by the client and hashed server-side.
7. Refresh endpoint rotates the refresh token.
8. Logout revokes the active refresh token/session.

## Passwords

Use Argon2id or bcrypt with an appropriate cost. Never store plaintext passwords or log credentials.

## Tokens

- Keep access tokens short-lived.
- Rotate refresh tokens.
- Detect reuse of revoked refresh tokens where possible.
- Revoke sessions on logout, account deactivation, or credential reset.
- Do not place tokens in URLs.
- Choose cookie or mobile/client storage deliberately and document CSRF/XSS protections.

## Endpoints

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

## Additional controls

Rate-limit authentication endpoints, return generic login errors, validate account state, and use secure cookie flags when using cookies (`HttpOnly`, `Secure`, and appropriate `SameSite`).
