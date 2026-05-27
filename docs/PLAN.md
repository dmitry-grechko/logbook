# Logbook — Build Plan & Progress

Living tracker for the Logbook implementation. Updated after each work session.

**References:**
- Design prototype: [`designs/Flight Tracker/`](../designs/Flight%20Tracker/)
- Engineering spec: [`designs/Flight Tracker/HANDOFF.md`](../designs/Flight%20Tracker/HANDOFF.md)
- MCP setup: [`MCP.md`](./MCP.md)

---

## Stack decisions

| Decision | Choice |
|---|---|
| Deploy | Vercel (single project) |
| Framework | Next.js 15 App Router + TypeScript |
| Styling | Prototype `styles.css` verbatim (no Tailwind) |
| Database | Vercel Postgres + Drizzle ORM |
| Job queue | pg-boss (Postgres-backed, no Redis) |
| Auth | Auth.js v5 |
| MCP | `@modelcontextprotocol/sdk`, Streamable HTTP at `/api/mcp` |
| Backend | Shared `src/lib/services/*` for REST + MCP |

---

## Phase checklist

| Phase | Status | Notes |
|---|---|---|
| 0 — Documentation | done | PLAN.md, MCP.md, README |
| 1 — UI port (R1/R2) | in progress | All 6 screens + login ported; design review pending |
| 2 — Database + auth | in progress | Drizzle schema, demo mode auth, API stubs, services layer |
| 3 — Flights + services (R3) | not started | Shared services, React Query |
| 4 — Remote MCP | not started | Claude Desktop connector |
| 5 — Gmail import (R4) | not started | pg-boss, cron, Importer UI |
| 6 — Polish + deploy (R5) | not started | Export, production deploy |

---

## Design review rounds

| Round | Status | Scope |
|---|---|---|
| R1 | pending | All screens, editorial theme, desktop |
| R2 | pending | 3 themes, compact density, mobile |
| R3 | pending | Loading, empty, error states |
| R4 | pending | Import flow |
| R5 | pending | Pre-deploy sign-off |

---

## Changelog

### 2026-05-27

- Created `docs/PLAN.md`, `docs/MCP.md`, `README.md`, `.env.example`
- Scaffolded Next.js 15 at repo root (TypeScript, no Tailwind)
- Ported `styles.css`, SVG maps (`GlobeMap`, `FlatMap`), all 6 app screens + login
- Seed data from prototype (`src/lib/data/seed.ts`)
- Drizzle schema for users, flights, imports, MCP tokens
- Shared services layer + REST API stubs (`/api/flights`, `/api/stats`, `/api/me`, `/api/mcp`)
- Cron route stubs for pg-boss / Gmail sync
- Production build passes
- Husky pre-commit: lint-staged, typecheck, lint, Vitest 100% coverage (144 tests)
- **Demo mode** (`npm run dev:demo`): middleware auth on app/API routes, session cookie, seed data via services layer, demo banner

---

## Environment variables (to document as added)

```
# Demo mode (npm run dev:demo sets these automatically)
LOGBOOK_DEMO=
NEXT_PUBLIC_LOGBOOK_DEMO=

# Database
POSTGRES_URL=

# Auth
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=

# Gmail integration (Phase 5)
GOOGLE_GMAIL_CLIENT_ID=
GOOGLE_GMAIL_CLIENT_SECRET=

# MCP OAuth (Phase 4)
MCP_OAUTH_CLIENT_ID=
MCP_OAUTH_CLIENT_SECRET=

# Optional: LLM parsing fallback
ANTHROPIC_API_KEY=
```
