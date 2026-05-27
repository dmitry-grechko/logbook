# Database setup

Logbook uses [Drizzle ORM](https://orm.drizzle.team/) with Vercel Postgres (or any Postgres-compatible database).

## Local development

Open dev mode (`npm run dev`) works without a database — it serves seed data from memory.

To use a real database locally:

```bash
cp .env.example .env.local
# Set POSTGRES_URL to your local or hosted Postgres connection string
npm run db:push      # apply schema
npm run db:seed      # seed reference data + demo flights
```

## Schema commands

| Command | Description |
|---|---|
| `npm run db:push` | Push schema to Postgres (dev/prototyping) |
| `npm run db:generate` | Generate SQL migration files in `drizzle/` |
| `npm run db:migrate` | Run pending migrations |
| `npm run db:seed` | Seed airports, airlines, and demo user flights |

## Production (Vercel)

1. Create a **Vercel Postgres** store and attach it to the project.
2. Set `POSTGRES_URL` in project environment variables.
3. Run migrations after deploy:

   ```bash
   POSTGRES_URL=... npm run db:push
   POSTGRES_URL=... npm run db:seed
   ```

4. Set `CRON_SECRET` for scheduled job routes (`/api/cron/*`).

## Tables

| Table | Purpose |
|---|---|
| `users` | Accounts, preferences, Gmail sync cursor |
| `user_identities` | Google sign-in + Gmail OAuth tokens |
| `airports` / `airlines` | Reference data |
| `flights` | User flight log |
| `pending_imports` | Gmail-detected flights awaiting approval |
| `mcp_tokens` | MCP OAuth tokens (future) |

See `src/lib/db/schema.ts` for the full schema.
