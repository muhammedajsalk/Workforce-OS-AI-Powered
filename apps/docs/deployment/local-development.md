# Local Development

## Requirements

Install supported versions of:
- Node.js LTS
- pnpm
- Python 3.11+ (or the version pinned by the AI service)
- Git

Use MongoDB Atlas rather than running MongoDB locally. Docker is not required.

## Setup

1. Clone the repository.
2. Install JavaScript dependencies with the repository's package manager.
3. Create local environment files from the examples.
4. Create a Python virtual environment for the AI service.
5. Install Python dependencies.
6. Configure a development MongoDB Atlas database.
7. Start each service in its own terminal.

Use the exact scripts defined in each package's `package.json` and the AI service's project configuration. Do not assume scripts exist before checking them.

## Suggested terminal layout

- Terminal 1: Next.js web
- Terminal 2: Express API
- Terminal 3: FastAPI AI service
- Terminal 4: MCP server (when implemented)

## Low-memory development tips

- Run only the services needed for the current task.
- Avoid local databases, local LLMs, Redis, and Docker unless required.
- Close unused browser tabs and development servers.
- Use cloud-hosted development dependencies carefully and protect credentials.
- Keep test datasets small.

## Troubleshooting

Check service logs, ports, environment variables, Atlas network access, and runtime versions. Never paste secrets into issue reports.
