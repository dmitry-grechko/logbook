# Logbook — Build Plan & Progress

Living tracker for the Logbook implementation. Updated after each work session.

**References:**
- Design prototype: [`designs/Flight Tracker/`](../designs/Flight%20Tracker/)
- Engineering spec: [`designs/Flight Tracker/HANDOFF.md`](../designs/Flight%20Tracker/HANDOFF.md)
- MCP setup: [`MCP.md`](./MCP.md)
- Database setup: [`DATABASE.md`](./DATABASE.md)

---

## Stack decisions

| Decision | Choice |
|---|---|
| Deploy | Vercel (single project) |
| Framework | Next.js 15 App Router + TypeScript |
| Styling | Prototype `styles.css` verbatim (no Tailwind) |
| Database | Vercel Postgres + Drizzle ORM |
| Job queue | pg-boss (Postgres-backed, no Redis) |
| Auth | Auth.js v5 (Google OAuth) |
| MCP | `@modelcontextprotocol/sdk`, Streamable HTTP at `/api/mcp` |
| Backend | Shared `src/lib/services/*` for REST + MCP |

---

## Phase checklist

| Phase | Status | Notes |
|---|---|---|
| 0 — Documentation | done | PLAN, MCP, DATABASE, README, CONTRIBUTING |
| 1 — UI port (R1/R2) | done | All 6 screens + login; manual design review pending |
| 2 — Database + auth | done | Drizzle schema, Auth.js, demo mode, seed CLI |
| 3 — Flights + services (R3) | done | Shared services, React Query, REST APIs |
| 4 — Remote MCP | done | Streamable HTTP, tools, OAuth stubs |
| 5 — Gmail import (R4) | done | OAuth connect/callback, token storage, pg-boss scan, Importer UI |
| 6 — Polish + deploy (R5) | in progress | PWA, CSV export, CI, open source; production deploy pending |

---

## Design review rounds

Manual QA checkpoints against the design prototype. Not automated.

| Round | Status | Scope |
|---|---|---|
| R1 | pending | All screens, editorial theme, desktop |
| R2 | pending | 3 themes, compact density, mobile |
| R3 | pending | Loading, empty, error states |
| R4 | pending | Import flow end-to-end with real Gmail |
| R5 | pending | Pre-deploy sign-off |

---

## Remaining before production launch

- [ ] Run design review rounds R1–R5 against prototype
- [ ] Deploy to Vercel with Postgres + env vars
- [ ] Run `db:push` + `db:seed` on production database
- [ ] Real Gmail API message parsing (scan currently seeds from reference dataset)
- [ ] Encrypt OAuth tokens at rest (stored as plain text in `user_identities` for now)
- [ ] Manual flight entry API (`POST /api/flights` returns 501)

---

## Changelog

### 2026-05-27 (session 2)

- Gmail OAuth callback exchanges code and stores tokens in `user_identities`
- Settings **Export CSV** wired to `/api/export/flights`
- Importer handles `?gmail=connected` return from OAuth callback
- PWA: favicons, manifest, service worker
- Open source: MIT license, CONTRIBUTING, issue/PR templates, CI, Dependabot
- `docs/DATABASE.md`, updated README and `.env.example` (`CRON_SECRET`)
- 100% test coverage maintained

### 2026-05-27 (session 1)

- Scaffolded Next.js 15, ported all screens from prototype
- Demo mode (`npm run dev:demo`), Auth.js Google OAuth, Drizzle schema
- Shared services layer, REST APIs, MCP server, pg-boss jobs
- React Query, CSV export API, cron routes
- Husky pre-commit with 100% coverage gate

---

## Environment variables

See [`.env.example`](../.env.example) for the full list.
