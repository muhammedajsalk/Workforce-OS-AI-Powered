# AI API

## Public endpoint

### `POST /api/v1/ai/chat`

Example request:
```json
{
  "conversationId": "optional-id",
  "message": "Summarize attendance for my department this week."
}
```

The backend derives user identity and permissions from the authenticated session. Do not accept a trusted role, user ID, or department scope from the request body.

## Internal FastAPI endpoints

- `POST /chat`
- `POST /knowledge/search`
- `POST /reports/generate`
- `POST /workflows/execute`
- `GET /health`

These endpoints must be private or strongly authenticated.

## Response expectations

Return the assistant response, allowed source references, and safe metadata. Clearly distinguish retrieved facts from recommendations. Never claim an action succeeded unless the backend confirms it.

## Limits

Set message length, request rate, model timeout, maximum tool calls, and token budgets. Use safe error handling when the provider is unavailable.
