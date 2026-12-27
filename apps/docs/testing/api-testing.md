# API Testing

## Coverage

Test:
- Request validation and malformed input
- Authentication and expired sessions
- Permission checks
- Department-level data scoping
- Pagination and filtering
- Duplicate attendance actions
- Invalid attendance state transitions
- Approval ownership and duplicate decisions
- Rate limits and consistent errors

## Required negative cases

- Employee requests another employee's profile.
- Department Manager requests another department.
- User changes a department ID in query parameters.
- Inactive user reuses a token.
- Unauthenticated user calls a protected endpoint.
- AI tool invokes a resource outside caller scope.

## Test isolation

Use a dedicated test database and clean test records between runs. Never point destructive test scripts at production.
