# AI Coding Agent Instructions — Workforce OS

## Project Context

Workforce OS is a professional, AI-powered workforce operations platform for a single organization.

The project is designed to demonstrate production-level full-stack engineering and Forward Deployed Engineer capabilities.

## Mandatory Documentation

Before making any frontend changes, read:

1. `README.md` — project overview and setup.
2. `docs/architecture/system-architecture.md` — system architecture.
3. `docs/security/user-roles.md` — user roles and access rules.
4. `docs/database/mongodb-collections.md` — database structure.
5. `docs/design/frontend-design-playbook.md` — mandatory frontend design system and UI/UX rules.

If any referenced document does not exist, do not assume its contents. Work with the available documentation and report the missing document.

## Frontend Design Rules

- Follow `docs/design/frontend-design-playbook.md` for all frontend implementation.
- Maintain a consistent enterprise design system.
- Avoid generic AI-generated dashboard designs.
- Do not introduce random colours, typography, spacing, or component styles.
- Reuse existing components and design tokens.
- Prioritize usability, accessibility, consistency, and responsive behaviour.

## Architecture Rules

- Frontend: Next.js, React, TypeScript and Tailwind CSS.
- Main backend: Express.js and TypeScript.
- Database: MongoDB and Mongoose.
- AI service: Python and FastAPI.
- The platform supports one organization only.
- Do not introduce multi-tenancy or subscription features.

## Development Rules

1. Inspect the existing code before changing it.
2. Understand the existing architecture and dependencies.
3. Do not rewrite working modules without a valid reason.
4. Do not introduce unnecessary dependencies.
5. Do not duplicate existing functionality.
6. Keep components reusable and maintainable.
7. Respect existing API contracts.
8. Never bypass backend authorization.
9. Do not expose secrets or credentials.
10. Run relevant tests and checks after implementation.

## Agent Workflow

Before implementation:
- Explain what you understand.
- Identify relevant existing files.
- Propose the implementation approach.
- Identify potential risks.

During implementation:
- Follow the project documentation.
- Make focused changes.
- Keep existing functionality working.

After implementation:
- Summarize changed files.
- Explain completed functionality.
- Report tests and their actual results.
- Mention remaining issues.

Do not claim that something works unless it has been implemented and verified.