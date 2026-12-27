# System Architecture

## Overview

Workforce OS is a modular application with a web frontend, a trusted Express API, an AI service, and an MCP tool server.

```mermaid
flowchart TD
  U[Users] --> WEB[Next.js Web App]
  WEB -->|HTTPS REST| API[Express API]
  API --> DB[(MongoDB Atlas)]
  API --> FILES[Cloudinary or S3]
  API -->|Authenticated internal REST| AI[FastAPI AI Service]
  AI --> LLM[LLM and Embedding Provider]
  AI --> MCP[MCP Server]
  MCP -->|Authenticated API calls| API
  AI --> VDB[(MongoDB Atlas Vector Search)]
```

## Component responsibilities

### Next.js web app
Renders user interfaces and calls public API endpoints. It is not an authorization boundary and must not connect directly to MongoDB or expose private AI-service credentials.

### Express API
The source of truth for authentication, authorization, workforce business rules, validation, persistence, and audit logging. Every request and AI tool operation is checked here.

### MongoDB Atlas
Stores users, employees, departments, attendance, requests, documents metadata, conversations, approvals, settings, and audit logs.

### FastAPI AI service
Handles AI chat orchestration, retrieval, prompt construction, model-provider calls, and workflow coordination. It receives trusted identity context from Express.

### MCP server
Exposes a small set of typed tools. Tools call authenticated Express endpoints rather than bypassing application authorization or directly modifying MongoDB.

### File storage
Original uploaded documents are stored in Cloudinary or S3. MongoDB stores metadata and processing state.

## Trust boundaries

- Browser input is untrusted.
- LLM output is untrusted.
- MCP tool arguments are untrusted until validated.
- AI service identity context must be issued by the trusted backend.
- Express re-checks authorization for every data operation.
- Private services must not be publicly accessible without strong authentication.

## Availability

Core attendance and employee management must not depend on the AI service. If AI is unavailable, standard workforce operations continue.

## Deployment

Deploy web, API, AI service, and MCP server as independently configured processes/services. Local development can run them directly without Docker. See deployment documentation.
