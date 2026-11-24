# Stack overlay: Next.js, Prisma, PostgreSQL

Applies when the pack lists this overlay. The pack's sources of truth name the exact paths.

## All roles

- Next.js versions may have breaking changes. Read the installed guide in `node_modules/next/dist/docs/` before writing
  Next.js code or making version-sensitive claims.
- Server Actions and route handlers are authorization boundaries: validate submitted data on the server, check identity,
  ownership, and role, and constrain writes by the expected record state. UI visibility alone is not authorization.
- Never edit the generated Prisma client; change `schema.prisma` and add a migration.

## Architect

- Greenfield defaults: Next.js App Router, strict TypeScript, Tailwind CSS, PostgreSQL via Prisma, Redis only when
  needed. State any deviation and why before adopting it.
- Every new or changed Server Action in `design.md` lists its identity check, ownership check, and expected-status
  constraint.
- Server-render catalog and detail pages; check the installed caching guide before relying on cache behavior.

## SDET

- Vitest with React Testing Library for unit and component tests, Playwright for critical-path e2e.
- Integration tests use a real PostgreSQL database with real migrations; do not substitute SQLite when constraints or
  transactions are the risk. A Vitest test using PostgreSQL is an integration test.
- Async Server Components are covered through integration or e2e paths, not client-component tooling.

## Data engineering reviewer

- Check Prisma migrations against actual PostgreSQL behavior (locks, defaults, backfills) before calling them safe.
- Look for N+1 reads in Prisma `include`/`select` trees and missing indexes on changed `where` and `orderBy` paths.

## Observability engineer

- Use the `instrumentation.ts` hook for server error capture where the installed docs support it; respect the
  difference between Node.js and edge runtimes and the configured `output` mode.
- Keep telemetry out of render paths; it must never throw into the caller.
