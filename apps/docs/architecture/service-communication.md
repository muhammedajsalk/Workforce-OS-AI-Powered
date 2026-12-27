# Service Communication

## Communication matrix

| Source | Destination | Protocol | Purpose |
|---|---|---|---|
| Next.js | Express | HTTPS REST | User-facing API |
| Express | MongoDB Atlas | MongoDB driver / Mongoose | Workforce persistence |
| Express | FastAPI | Authenticated internal HTTP | AI requests |
| FastAPI | LLM provider | HTTPS API | Model inference |
| FastAPI | MCP server | MCP transport | Tool discovery and invocation |
| MCP server | Express | Authenticated internal HTTP | Authorized workforce data/actions |
| AI service | Atlas Vector Search | MongoDB driver/API | Policy retrieval |
| Express | Cloudinary/S3 | HTTPS SDK/API | File storage |

## API conventions

- Public API prefix: `/api/v1`
- JSON request and response bodies.
- Use ISO 8601 timestamps in API payloads.
- Store timestamps in UTC.
- Use stable error codes and request IDs.
- Validate all external input.
- Set explicit timeouts for service-to-service requests.
- Retry only safe, transient operations; use idempotency controls for writes.

## Example success response

```json
{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "req_example"
  }
}
```

## Example error response

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to perform this action."
  },
  "meta": {
    "requestId": "req_example"
  }
}
```

## Internal service protection

Use private networking where available, otherwise service credentials or signed short-lived internal tokens. Do not expose internal credentials to the browser. Validate the caller and user context on every request.

## Failure handling

- Return a controlled error when the AI service is unavailable.
- Do not retry non-idempotent writes blindly.
- Log correlation/request IDs across service boundaries.
- Avoid including secrets or sensitive employee details in logs.
