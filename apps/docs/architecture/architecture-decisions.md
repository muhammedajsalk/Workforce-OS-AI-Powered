# Architecture Decisions

This file records important decisions and their reasons. Add a new decision when a choice materially affects future development.

## ADR-001: One organization per application instance

**Decision:** The MVP supports one organization per deployment.

**Reason:** The project is an employer-focused workforce application, not a multi-tenant SaaS product.

**Consequences:** Do not add tenant registration, tenant switching, subscription billing, or tenant isolation. Department-level access control is still required.

## ADR-002: Express is the trusted business API

**Decision:** Use Node.js, Express, and TypeScript for workforce APIs.

**Reason:** Keeps business logic, authorization, validation, and persistence in one trusted backend.

**Consequences:** AI tools call authorized API operations rather than directly accessing business collections.

## ADR-003: MongoDB Atlas with Mongoose

**Decision:** Use managed MongoDB for application data.

**Reason:** Avoids running a local database on a low-memory development laptop and fits the selected TypeScript stack.

**Consequences:** Configure indexes, backups, access restrictions, and environment-specific credentials.

## ADR-004: Separate Python AI service

**Decision:** Use FastAPI for AI orchestration, RAG, and MCP integration.

**Reason:** Python has a strong ecosystem for AI libraries and model integrations.

**Consequences:** Protect the internal service and keep business authorization in Express.

## ADR-005: No Docker requirement for local development

**Decision:** Run Node.js and Python services directly during local development.

**Reason:** The development machine has limited RAM.

**Consequences:** Document runtime versions and environment setup. Deployment may use a platform's native build/runtime or containers if later needed; Docker is not a local prerequisite.

## ADR-006: Human approval for sensitive AI actions

**Decision:** AI can prepare or recommend sensitive actions, but a human must approve them.

**Reason:** Prevents autonomous high-impact changes and creates accountability.

**Consequences:** Approval records, audit events, and duplicate-execution protection are required.
