# Backend-run Google login, minimal personal data, and how tests replace login and time

The backend runs the Google OpenID Connect code flow and keeps the session in an encrypted, `HttpOnly`, `Secure`, `SameSite=Lax` cookie, so the frontend never handles tokens and no server memory holds sessions. Users are keyed by Google's `sub`; no email address or picture is stored. The first Admin is recognised by comparing the login's email with the `ADMIN_EMAIL` setting at registration time only; it is never saved.

Tests never disable authentication. In the test profile only, Google is replaced by a fake OIDC provider (`quarkus-test-oidc-server`), and the `Clock` is replaced by an adjustable one exposed through `POST /api/test/clock`. A test verifies that the production build contains neither.

Test layers: domain unit tests (JUnit 6, Mockito), Quarkus integration tests against Testcontainers Postgres, Vitest with `@vue/test-utils` for frontend logic, and Playwright end-to-end tests in TypeScript (`e2e/`) run against the packaged app in the test profile, in CI before every deploy.
