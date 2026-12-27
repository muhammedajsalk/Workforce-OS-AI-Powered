# MCP Tools

## Purpose

Expose controlled workforce capabilities to the AI service. MCP is an integration interface, not an authorization system.

## Initial read tools

| Tool | Purpose |
|---|---|
| `get_employee_details` | Retrieve permitted employee profile fields |
| `get_attendance_summary` | Retrieve authorized attendance totals |
| `get_department_employees` | List employees in permitted departments |
| `generate_attendance_report` | Prepare a report for permitted scope |
| `search_company_policies` | Search documents the user may access |

## Tool requirements

- Use strict input schemas.
- Validate IDs, dates, filters, and limits.
- Derive user identity from trusted request context.
- Call authenticated Express endpoints.
- Enforce department scope in Express.
- Return minimum necessary fields.
- Include structured errors.
- Log tool name, actor, request ID, and outcome without logging secrets.

## Write operations

Do not add autonomous high-impact write tools to the first MVP. Where a workflow proposes a sensitive action, create an approval request and execute only after an authorized human decision.
