# Logbook

Travel logbook that auto-imports flights from Gmail and visualizes them on a globe, timeline, and year-in-review. Exposes a remote MCP connector for Claude Desktop.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000/login](http://localhost:3000/login) — sign in redirects to the app with demo flight data.

### Demo mode (auth + seed data)

Run with route protection and sample data instead of a database:

```bash
npm run dev:demo
```

- App and API routes require a demo session cookie
- Sign in on `/login` with Continue with Google
- A banner indicates demo mode; sign out clears the session in Settings

Regular `npm run dev` skips auth and serves seed data directly (local development default).

## Quality checks

Pre-commit (Husky) runs automatically on every commit:

- **lint-staged** — ESLint with auto-fix on staged files
- **typecheck** — `tsc --noEmit`
- **lint** — full Next.js ESLint pass
- **test:coverage** — Vitest with **100% coverage** thresholds

Manual commands:

```bash
npm run lint
npm run typecheck
npm run test          # unit tests
npm run test:coverage # tests + 100% coverage gate
```

## Project structure

```
src/
├── app/              Next.js App Router (pages + API)
├── components/       UI ported from design prototype
├── lib/              Geo helpers, seed data, services, db schema
└── styles/           logbook.css (from prototype)
designs/              Original click-through prototype (reference)
docs/                 PLAN.md + MCP.md living docs
```

## Environment

Copy `.env.example` to `.env.local` and fill in when connecting real services:

```bash
cp .env.example .env.local
```

## Deploy (Vercel)

1. Push to GitHub and import in Vercel
2. Add Vercel Postgres from the Storage tab
3. Set `POSTGRES_URL`, `AUTH_SECRET`, Google OAuth vars
4. MCP connector URL: `https://YOUR_DOMAIN/api/mcp`

See [docs/PLAN.md](docs/PLAN.md) for build progress and [docs/MCP.md](docs/MCP.md) for Claude Desktop setup.
