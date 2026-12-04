# DDD layering enforced by ArchUnit; time-based state derived on request

Code is split into three top-level packages, each subdivided by feature (`signup`, `match`, `user`, ...):

- `domain`: business rules and the repository interfaces (ports). It must not import Quarkus, jOOQ or JAX-RS, nor depend on `app` or `infra`.
- `app`: application services. They may use CDI and `jakarta.transaction` but no other framework API, and must not depend on `infra`.
- `infra`: adapters, with `infra.rest` (JAX-RS resources) and `infra.persistence` (jOOQ implementations of the domain repositories).

ArchUnit tests enforce these rules so that the domain stays testable with plain unit tests.

Because the app scales to zero, there is no process to run scheduled jobs. Time-dependent state (current Match, Pass window / Open window, Match cancelled for too few players) is computed from an injected `Clock` in Europe/Budapest time. The first request after Friday 00:00 creates the next Match, guarded by a unique constraint on its date, and the same step deletes Match data older than five weeks.

Participation changes run in one transaction that first locks the Match row (`SELECT … FOR UPDATE`). Sign-up timestamps come from the database; ties are broken by row ID. A partial unique index guarantees at most one active Sign-up per person per Match.
