# AI Assistant Workflow

## Read-only question

1. User asks a question in the web app.
2. Express authenticates the user.
3. Express sends the question and trusted identity context to FastAPI.
4. LangGraph classifies the request.
5. If workforce data is needed, the assistant selects an allowed MCP tool.
6. MCP calls an authenticated Express endpoint.
7. Express checks permissions and resource scope.
8. FastAPI receives scoped data and composes the answer.
9. The answer and source metadata return to the user.
10. Relevant interaction metadata is recorded safely.

## Policy question

The AI service retrieves only document chunks the user may access, supplies them as context, and returns an answer with source references. If evidence is insufficient, the assistant must say so.

## Sensitive action

The assistant prepares an approval request. An authorized human reviews it. Express validates the decision and executes the action once, then records an audit event.

## Failure cases

If the AI provider, retrieval service, or MCP server is unavailable, return a controlled error. Normal attendance and employee features must continue working.
