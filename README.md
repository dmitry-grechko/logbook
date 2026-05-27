# Logbook

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/dmitry-grechko/logbook/actions/workflows/ci.yml/badge.svg)](https://github.com/dmitry-grechko/logbook/actions/workflows/ci.yml)

A quiet, beautiful travel logbook. Logbook auto-imports flights from Gmail, visualizes them on a globe and timeline, and ships a year-in-review wrap — plus a remote [MCP connector](docs/MCP.md) for Claude Desktop.

## Features

- **Flight logbook** — map, timeline, overview stats, and year-in-review
- **Gmail import** — OAuth connect, inbox scan, review queue with accept/reject
- **Three themes** — Editorial, Cockpit, and Premium with compact/regular density
- **PWA** — installable on mobile and desktop
- **MCP server** — Claude can read stats, manage imports, and trigger scans
- **Demo mode** — try the full UI with auth and seed data, no database required

## Quick start

```bash
git clone https://github.com/dmitry-grechko/logbook.git
cd logbook
npm install
npm run dev
```

Open [http://localhost:3000/login](http://localhost:3000/login). In open dev mode, sign-in redirects to the app with demo flight data — no database or OAuth setup needed.

### Demo mode (auth + seed data)

```bash
npm run dev:demo
```

- App and API routes require a demo session cookie
- Sign in on `/login` with **Continue with Google** (demo flow)
- A banner indicates demo mode; sign out clears the session in Settings

## Database

See [docs/DATABASE.md](docs/DATABASE.md) for Postgres setup, migrations, and seeding.

```bash
npm run db:push    # apply schema (requires POSTGRES_URL)
npm run db:seed    # seed reference + demo data
```

## Environment

Copy `.env.example` to `.env.local` when connecting real services:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `POSTGRES_URL` | Vercel Postgres connection string |
| `AUTH_SECRET` | Auth.js session encryption |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google sign-in |
| `GOOGLE_GMAIL_CLIENT_*` | Gmail import OAuth (falls back to auth Google vars) |
| `CRON_SECRET` | Bearer token for `/api/cron/*` in production |
| `LOGBOOK_DEMO` | Enable demo auth mode |

## Quality checks

Pre-commit (Husky): lint-staged → typecheck → lint → test:coverage (100% gate).

```bash
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

## Deploy (Vercel)

1. Import the repo in [Vercel](https://vercel.com)
2. Add Vercel Postgres; set `POSTGRES_URL`
3. Set `AUTH_SECRET`, Google OAuth vars, and `CRON_SECRET`
4. Run `npm run db:push && npm run db:seed` against production DB
5. MCP connector URL: `https://YOUR_DOMAIN/api/mcp`

Cron schedules are defined in `vercel.json` (`process-jobs` every 5 min, `gmail-sync` every 6 h).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports and feature requests use GitHub issue templates.

## License

[MIT](LICENSE) © 2026 [Dmitry Grechko](https://github.com/dmitry-grechko)

See [docs/PLAN.md](docs/PLAN.md) for build progress and [docs/MCP.md](docs/MCP.md) for Claude Desktop setup.
