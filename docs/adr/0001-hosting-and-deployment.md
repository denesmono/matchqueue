# Cloud Run and Neon Postgres, deployed as one artifact

The app must cost under 10,000 HUF/year and sees a burst of 20–25 users on Mondays and Tuesdays, almost nothing otherwise. We run it on Google Cloud Run (scale to zero, free `*.run.app` URL, JVM mode with startup CPU boost) with a free-tier Neon PostgreSQL database, rather than an always-free VM, so that no server has to be administered. The Vue frontend is built and served by the backend (Quinoa), so there is one deployable, one origin, one session cookie and no CORS.

## Considered Options

- **Always-free VM (e.g. Oracle Cloud) with Docker Compose**: makes scheduled jobs trivial, but means OS patching, TLS, backups, and the risk of the provider reclaiming an idle instance.
- **Cheapest paid VPS**: exceeds the budget.
- **Frontend hosted separately (e.g. Cloudflare Pages)**: needs CORS and cross-origin cookies for no benefit at this scale.

## Consequences

- Nothing runs between requests, so time-based behaviour is derived on request (see ADR-0003).
- Only production and local development exist; no staging. Backups rely on Neon's built-in restore window.
- GitHub Actions deploys on every push to `main`: `mvn verify`, E2E tests, a Jib-built image pushed to Artifact Registry, then Cloud Run. It authenticates through Workload Identity Federation (no stored keys); runtime secrets live in Google Secret Manager.
- A €2/month budget alert on the billing account guards the cost constraint.
- Native image is not used unless measured cold starts prove too slow.
