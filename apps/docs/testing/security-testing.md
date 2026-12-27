# Security Testing

## Authentication
- Passwords are hashed.
- Invalid login attempts are rate-limited.
- Refresh tokens rotate and can be revoked.
- Inactive accounts cannot use protected APIs.

## Authorization
- Each role is tested against each protected operation.
- Department Managers cannot cross department boundaries.
- Employees cannot read or change another employee's records.
- Direct object reference manipulation is denied.

## AI and MCP
- Prompt injection cannot grant permissions.
- Tool arguments are schema-validated.
- Tool calls are re-authorized by Express.
- Unauthorized documents are not retrieved or cited.
- Sensitive actions cannot execute without approval.

## Data protection
- Secrets are absent from Git and logs.
- Upload size and type are restricted.
- Audit logs do not contain passwords or tokens.
