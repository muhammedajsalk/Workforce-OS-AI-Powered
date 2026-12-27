# Testing Strategy

## Test layers

- Unit tests: business rules, validators, permission helpers.
- Integration tests: Express routes, Mongoose models, database queries.
- End-to-end tests: login, employee creation, check-in/out, approvals.
- AI evaluation: retrieval quality, answer grounding, tool selection.
- Security tests: role bypass, department scope, prompt injection, token handling.

## Test data

Use synthetic employees, departments, attendance records, and policies. Never use production employee data in test environments.

## Quality gates

A pull request should include relevant tests and pass lint/type checks. Critical authorization paths must test both allowed and denied cases.

## Reporting

Document the command executed, environment, test count, and failures. Do not report unexecuted tests as passing.
