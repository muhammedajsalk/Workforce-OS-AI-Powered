# AI Architecture

## Responsibility split

- Express owns user identity, authorization, and workforce business operations.
- FastAPI owns AI orchestration and provider integration.
- LangGraph manages explicit multi-step assistant workflows.
- MCP exposes narrowly scoped tools.
- MongoDB Atlas Vector Search can support policy retrieval if the selected Atlas tier and configuration support it.

## Request flow

1. Authenticated user sends a message to Express.
2. Express verifies permissions and forwards trusted identity context to FastAPI.
3. FastAPI classifies the request and decides whether retrieval or an approved tool is needed.
4. Tool calls go through MCP.
5. MCP calls authenticated Express endpoints.
6. Express re-checks permissions and returns minimum necessary data.
7. FastAPI composes a grounded answer.
8. Express returns the response and records relevant audit metadata.

## Design principles

- Keep tools deterministic and narrow.
- Do not give the model direct database credentials.
- Separate read tools from action tools.
- Require approval for sensitive writes.
- Include citations for policy/document answers.
- Keep normal application functions available when AI is down.
