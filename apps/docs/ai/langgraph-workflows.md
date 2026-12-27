# LangGraph Workflows

## MVP workflow

```mermaid
flowchart TD
  A[User question] --> B[Validate request and identity context]
  B --> C{Needs policy search?}
  C -->|Yes| D[RAG retrieval]
  C -->|No| E{Needs workforce data?}
  D --> F[Compose grounded answer]
  E -->|Yes| G[Call approved tool]
  E -->|No| F
  G --> H[Express authorization check]
  H --> I[Return scoped data]
  I --> F
  F --> J[Return answer and sources]
```

## Suggested graph nodes

- `classify_request`
- `retrieve_policy_context`
- `select_allowed_tool`
- `execute_tool`
- `validate_tool_result`
- `compose_response`
- `record_interaction`

## Guardrails

- Bound recursion and tool-call count.
- Validate every tool argument.
- Re-check authorization in Express.
- Do not allow the model to bypass approval.
- Return a safe response when retrieval or tools fail.
- Keep graph state minimal and avoid storing unnecessary personal data.
