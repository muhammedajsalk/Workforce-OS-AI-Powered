# CI/CD

## Goals

- Run checks on pull requests.
- Avoid deploying unrelated services for every change.
- Keep workflows understandable in a monorepo.
- Never expose secrets in logs.

## Suggested workflows

- `web.yml`: web lint, typecheck, tests, build.
- `api.yml`: API lint, typecheck, tests, build.
- `ai-service.yml`: Python lint, type checks, tests.
- `mcp-server.yml`: MCP lint and tests.

## Path filters

Trigger service workflows when their own directories change. Also trigger dependent workflows when shared packages or relevant configuration change.

Example paths for API:
- `apps/api/**`
- `packages/shared-types/**`
- `.github/workflows/api.yml`

## Pull request checks

Require relevant checks to pass before merging to `main`. Add branch protection when repository settings allow it.

## Deployment

Use protected environments and repository secrets. Deploy only from trusted branches/tags. Start with manual deployment approval for production.
