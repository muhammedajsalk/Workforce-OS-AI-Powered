# Authorization

## Request sequence

1. Authenticate the caller.
2. Load trusted user identity and role from the database/session.
3. Check required permission.
4. Apply resource and department scope.
5. Execute the business operation.
6. Record an audit event for sensitive actions.

## Department scope

For a Department Manager, obtain assigned department IDs from trusted database records. Apply the scope in the database query itself. Do not fetch all records and filter only in the frontend.

## AI authorization

- The API passes trusted user identity context to FastAPI.
- The model must not decide a user's permissions.
- MCP tool arguments are validated.
- MCP tools call Express endpoints.
- Express re-authenticates the service caller and re-checks the user's permissions and data scope.
- Do not allow an LLM to construct arbitrary database queries.

## Denial behaviour

Return `403 FORBIDDEN` for authenticated users lacking permission. Avoid leaking whether inaccessible records exist when that information is sensitive.
