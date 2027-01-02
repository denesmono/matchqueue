# Project Overview

MatchQueue is a small private web application for organizing recurring weekly football matches among friends.

The application allows users to:
- sign in with Google
- sign up for a weekly match
- see remaining places
- join a waitlist when the match is full
- cancel their participation

Important constraints:
- Keep infrastructure costs at or near zero.
- Prefer simple solutions over infrastructure-heavy ones.
- This is a small private application, not a general-purpose SaaS product.
- Keep personal data secure and never log them.

# Technology

- Backend: Java 25 (LTS)
- Backend framework: Quarkus (JAX-RS + CDI), serving the frontend through Quinoa
- Frontend: Vue 3 (`<script setup>`) + TypeScript + Vite + Vue Router; plain CSS, no Pinia, no component library
- Database: PostgreSQL, accessed with jOOQ (generated classes, not committed), migrated with Flyway (plain SQL)
- Build tool: Maven (backend, and frontend via Quinoa), npm (frontend, e2e)
- Hosting: Google Cloud Run (scale to zero) + Neon PostgreSQL free tier; deployed by GitHub Actions
- Authentication: Google OpenID Connect, run by the backend; session in an encrypted cookie
- Testing: Vitest + @vue/test-utils + JUnit 6 + Mockito + ArchUnit + Testcontainers + Playwright (TypeScript)

The reasons for these choices are recorded in `docs/adr/`.

Do not introduce another framework or major dependency unless explicitly requested.

# About the Author

- He has almost two decades of experience in Java app development. Keep explanations of Java code brief.
- He has no JavaScript/TypeScript experience, but knows the basics of HTML and CSS. Explain the frontend code you generate with a bit more details.

# Architecture

Single deployable: the backend serves the built Vue app and the REST API under `/api`.

Backend packages under `hu.matchqueue`, each subdivided by feature (e.g. `signup`, `match`, `user`):
- `domain`: business rules and repository interfaces (ports). No Quarkus, jOOQ or JAX-RS imports; must not depend on `app` or `infra`.
- `app`: application services; transaction boundaries. May use CDI and `jakarta.transaction` only; must not depend on `infra`.
- `infra.rest`: JAX-RS resources. `infra.persistence`: jOOQ implementations of the domain repositories.

ArchUnit tests enforce these rules (`backend/src/test/java/hu/matchqueue/architecture/`); never weaken them to make code compile. Each rule has fixture tests proving it detects violations; keep them in sync when changing a rule.

There is no scheduler (the app scales to zero). Time-dependent state is derived on request from an injected `Clock` in the Europe/Budapest time zone; see `docs/adr/0003-layering-and-time.md`.

Personal data is limited to Google `sub`, Nickname, Role, status message, pass flag and approval state, plus two exceptions: an Applicant's Google name, deleted when the Admin decides, and a Block record (Google `sub`, last Nickname, date), deleted when the Block is lifted. Do not store email addresses.

# Repository Structure

- `backend/` — Java backend
- `frontend/` — Vue application
- `backend/src/main/resources/db/migration/` — Flyway migrations
- `e2e/` — Playwright end-to-end tests
- `docs/` — project documentation
- `.github/` — CI configuration

When looking for functionality, start with the directory corresponding to that layer rather than searching the entire repository indiscriminately.

# Development Workflow

Before making substantial changes:
1. Inspect the relevant existing code.
2. Identify the existing pattern used by the project.
3. Prefer modifying the existing pattern over introducing a new one.
4. Make the smallest coherent change.
5. Run the relevant tests.
6. Run the full test suite when practical.
7. Report what was changed and what was tested.

Do not rewrite unrelated code merely to improve its style.

# Commands

## Backend

Docker must be running (Testcontainers is used for jOOQ code generation and tests). In Claude Code cloud sessions a `SessionStart` hook starts it. Node.js and npm are also required: Quinoa builds the frontend during the backend build and tests.

Run from `backend/`:
- Run all tests (ArchUnit, unit and Quarkus tests): `mvn verify`
- Run in dev mode (backend + Vite with live reload): `mvn quarkus:dev`

## End-to-end tests

Run from `e2e/`: `npm ci`, then `npm test`.

## Frontend

Run from `frontend/`:
- Install dependencies: `npm ci` (npm 10 fails on `npm install` in this project with "Cannot read properties of null (reading 'edgesOut')"; use `npx npm@11 install` when adding or upgrading packages)
- Run development server: `npm run dev`
- Run tests: `npm test`

# Coding Conventions

## Java

...

## TypeScript / Vue

- Use TypeScript rather than JavaScript.
- Follow the existing component structure.
- Keep API access separate from UI components.

# Architecture & Design Rules

- Waitlist ordering is determined by server-side timestamps.
- All state transitions affecting participation must be atomic.

# Testing

Every behavioral change should include appropriate tests.

At minimum:
- business rules must have backend unit tests
- API behavior should have integration tests where appropriate
- frontend behavior should be tested when it contains non-trivial logic

Before considering a task complete:
- run the relevant tests
- do not knowingly leave failing tests
- do not weaken or remove a test merely to make it pass

# Database

- Schema changes must be implemented through migrations.
- Never modify production schema manually.
- Do not delete historical participation records unless the retention policy explicitly requires it.
- Foreign-key relationships should be enforced by the database where practical.

# Git

- Keep existing commits unchanged.
- Do not reset, checkout, or delete user changes without confirmation.
- Preserve unrelated uncommitted changes.
- Keep changes focused on the requested task.

# Security

- Never commit secrets, API keys, OAuth credentials, or `.env` files.
- Never print secrets in logs or test output.
- Do not disable authentication or authorization checks to make tests pass.
- Do not use production credentials during local development.
- Treat all user-provided input as untrusted.

# Definition of Done

A task is complete when:

1. The requested behavior is implemented.
2. Existing behavior has not been unnecessarily changed.
3. Relevant tests pass.
4. New behavior has complete test coverage.
5. No new compiler/linter warnings have been introduced.
6. Documentation is updated when behavior or developer workflow changes.
7. The working tree contains only changes related to the task.

# References

...

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `denesmono/matchqueue`, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
