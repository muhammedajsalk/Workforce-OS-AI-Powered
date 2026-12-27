# Workforce OS

### AI-Powered Enterprise Workforce Operations Platform

Workforce OS is an enterprise workforce management platform designed to simplify employee operations through attendance management, workforce analytics, AI-powered assistance and secure business integrations.

## Overview

Organizations often manage employee information, attendance records, workforce reports and internal policies across disconnected systems.

Workforce OS aims to bring these operations into one platform, with AI-assisted workflows that help managers access information and complete routine tasks more efficiently.

## Core Features

- Employee and department management
- Attendance check-in and check-out
- Workforce analytics and reporting
- Role-based access control
- Multi-organization data isolation
- AI-powered workforce assistant
- Retrieval-Augmented Generation (RAG) for company policies
- AI tool calling and workflow automation
- Model Context Protocol (MCP) integrations
- Human approval and audit logs

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB, Mongoose |
| AI service | Python, FastAPI |
| AI orchestration | LangGraph |
| AI models | Cloud LLM APIs |
| RAG | Embeddings, vector search |
| Integration | MCP, REST APIs |
| Authentication | JWT, RBAC |
| CI/CD | GitHub Actions |

## Architecture

Workforce OS uses a monorepo structure with independently deployable frontend, backend and AI services.

See [System Architecture](docs/architecture/system-architecture.md).

## Project Status

Under active development. Features, architecture and documentation may change as the MVP evolves.

## Local Development

Each service can be run independently. Local Docker is not required.

Refer to the individual application setup instructions before starting development.

## Security

Security issues should be reported privately. See [SECURITY.md](SECURITY.md).

## License

License information will be added when the project license is selected.
