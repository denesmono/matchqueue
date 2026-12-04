# Quarkus, PostgreSQL, jOOQ and Flyway on Java 25

The author's last six years were Jakarta EE, Guice and JAX-RS, and the main goal of the project is practising AI-assisted development, which needs the generated backend code to be easy to review. We chose Quarkus (JAX-RS + CDI, about one-second JVM startup on scale-to-zero hosting, built-in OIDC, Flyway and Quinoa), PostgreSQL, jOOQ for data access and Flyway with plain SQL migrations, on Java 25 LTS with Maven.

## Considered Options

- **Spring Boot**: familiar and well documented, but 3–5 s cold starts on Cloud Run without extra tuning.
- **Jersey + Guice + a small HTTP server**: most familiar, but login, sessions and SPA serving would be hand-written security-sensitive code.
- **SQL Server**: jOOQ's open-source edition doesn't support it.
- **Liquibase**: the author's daily tool, but plain SQL migrations are easier to review and fit jOOQ code generation directly.
- **Java 27**: non-LTS, support ends when Java 28 ships.

## Consequences

- jOOQ classes are generated during the build from a Testcontainers Postgres with the Flyway migrations applied; generated code is not committed. Docker is therefore required for building, including in Claude Code cloud sessions, where a `SessionStart` hook starts the daemon.
- Frontend TypeScript types are generated from the backend's OpenAPI description.
