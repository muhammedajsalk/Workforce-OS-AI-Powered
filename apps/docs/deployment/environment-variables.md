# Environment Variables

Keep real values in local ignored `.env` files or deployment secret stores. Commit only `.env.example` with placeholder values.

## Web application

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api/v1
```

Only expose values prefixed for browser use if they are safe to be public. Never put API secrets here.

## Express API

```env
NODE_ENV=development
PORT=4000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
ACCESS_TOKEN_SECRET=<long-random-secret>
REFRESH_TOKEN_SECRET=<different-long-random-secret>
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_TOKEN=<internal-service-secret>
CORS_ORIGIN=http://localhost:3000
```

## FastAPI AI service

```env
APP_ENV=development
AI_SERVICE_TOKEN=<same-internal-service-secret>
LLM_PROVIDER=gemini
LLM_API_KEY=<provider-api-key>
EMBEDDING_MODEL=<embedding-model-name>
MONGODB_URI=<atlas-connection-string-if-used-for-vector-retrieval>
MONGODB_DATABASE=workforce_os
```

## MCP server

```env
MCP_TRANSPORT=<selected-supported-transport>
API_BASE_URL=http://localhost:4000/api/v1
MCP_SERVICE_TOKEN=<internal-service-secret>
```

## File storage

Configure only the selected provider:
- Cloudinary credentials, or
- S3 bucket/region and IAM credentials.

## Rules

- Generate strong, unique secrets.
- Do not reuse production secrets locally.
- Do not commit real `.env` files.
- Rotate exposed credentials immediately.
- Validate required variables at startup.
- Keep a list of required variables synchronized with actual code.
- Confirm Atlas Vector Search availability and limits for the chosen plan before depending on it.
