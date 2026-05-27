# Logbook — Engineering Handoff

> A travel logbook that auto-imports flights from Gmail and visualizes them on a globe / flat map, in a timeline, and as a year-in-review.

This handoff describes the **product**, **frontend behaviour as designed**, and the **backend systems an engineer (or coding agent) needs to implement** to make it real. The current repo is a fully-styled, click-through React prototype — no real auth, no real Gmail integration, all flight data is synthetic.

---

## 1. What's in the repo

| File | Purpose |
|---|---|
| `Login.html` | Sign-in / sign-up page. Static; submitting redirects to the app. |
| `Flight Tracker.html` | Main app shell. Loads React, Babel-in-the-browser, and the JSX modules below. |
| `styles.css` | All styling. Three themes via `[data-theme="editorial" \| "cockpit" \| "premium"]`, density via `[data-density]`. |
| `data.js` | Synthetic dataset — airports, airlines, ~42 flights, pending-import queue. Wrapped in an IIFE; exposes `window.FT_DATA`. |
| `mapview.jsx` | Pure-SVG `<GlobeMap>` (orthographic, drag-to-rotate, auto-spin) and `<FlatMap>` (equirectangular). Great-circle arcs. |
| `screens.jsx` | `Overview`, `MapScreen`, `Timeline`, `Wrap`, `Importer`, `Settings`. |
| `app.jsx` | Root shell — nav, theme, screen routing, Tweaks panel. |
| `tweaks-panel.jsx` | Floating designer-tweak panel (not part of the shipped product — strip before launch). |

**Run locally:** open `Login.html` (or `Flight Tracker.html`) in any browser. No build step.

---

## 2. Product spec

### 2.1 Core promise
Connect Gmail once. Logbook detects every airline itinerary in your inbox, asks you to approve each one, then visualizes your travel as a globe, a timeline, and a yearly wrap. You never type a flight number.

### 2.2 Screens

1. **Overview** — Hero "X miles flown" + globe inset + by-the-numbers stats (hours aloft, countries, airports, airlines) + monthly miles sparkline + recent flights.
2. **Map** — Full-bleed globe or flat world map; side rail lists flights, tap-to-focus. Filter by year.
3. **Timeline** — Chronological flight cards grouped by month. Newest first. Tap → focus on map.
4. **Year in Review** — Big-type year hero + top airline, longest flight, most-visited airports, countries, full-year map.
5. **Import** — Gmail connect → scan progress → review queue. One detected flight at a time, with email preview + parsed flight + Add/Reject. "Approve all" shortcut.
6. **Settings** — Profile, appearance (theme + density), map default, units (mi/km), connected accounts, export/sign-out.

### 2.3 Personal-use only (per user request)
No sharing, no public profiles, no friend graph. Each user only sees their own data.

---

## 3. Backend implementation — what to build

### 3.1 Stack recommendation
- **API:** Node + Fastify (or FastAPI / Go — anything stable).
- **DB:** Postgres. Time-series-ish workload but small per user; no need for ClickHouse.
- **Auth:** Email/password + Google OAuth + Apple OAuth. Sessions via httpOnly cookie or short-lived JWT + refresh.
- **Job queue:** Redis + BullMQ (or equivalent). The Gmail scan is async.
- **Hosting:** any container PaaS. No special infra requirements.

### 3.2 Data model

```sql
-- Users
users (
  id uuid PK,
  email text unique not null,
  password_hash text,            -- null if oauth-only
  display_name text,
  created_at timestamptz default now(),
  units text default 'mi',       -- 'mi' | 'km'
  theme text default 'editorial',
  map_default text default 'globe',
  density text default 'regular'
)

-- OAuth providers
user_identities (
  id uuid PK,
  user_id uuid FK users,
  provider text,                 -- 'google' | 'apple'
  provider_user_id text,
  access_token_enc bytea,        -- encrypted at rest, rotated on refresh
  refresh_token_enc bytea,
  scope text,
  expires_at timestamptz
)

-- Reference data (seeded; not per-user)
airports (
  iata text PK,                  -- 'SFO'
  name text, city text, country text, region text,
  lat double precision, lng double precision
)
airlines (
  iata text PK,                  -- 'UA'
  name text, brand_color text
)

-- Flights (per user, after approval)
flights (
  id uuid PK,
  user_id uuid FK users,
  date date not null,
  depart_iata text FK airports,
  arrive_iata text FK airports,
  airline_iata text FK airlines,
  flight_number text,            -- 'UA512'
  cabin text,                    -- 'Economy' | 'Premium' | 'Business' | 'First'
  miles integer,                 -- computed haversine
  minutes integer,               -- estimated unless known
  source_message_id text,        -- gmail message id we parsed
  imported_at timestamptz default now(),
  unique (user_id, date, depart_iata, arrive_iata, flight_number)
)

-- Pending-import queue (detected, awaiting user review)
pending_imports (
  id uuid PK,
  user_id uuid FK users,
  message_id text,
  subject text,
  from_addr text,
  snippet text,
  detected jsonb,                -- {date, from, to, airline, flight, cabin}
  confidence numeric,            -- 0..1
  created_at timestamptz default now(),
  status text default 'pending'  -- 'pending' | 'accepted' | 'rejected'
)

-- Background jobs (logical; BullMQ owns the actual rows)
-- gmail.scan(user_id, since)   – walk history.list since last cursor
-- gmail.parse(message_id)       – fetch message, run extractors
-- daily.sync                    – cron: per user, watch + reconcile
```

### 3.3 API surface

REST (or RPC — your choice). All endpoints require an authenticated session.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/auth/signup` | email + password + name |
| `POST` | `/auth/signin` | email + password |
| `GET`  | `/auth/oauth/google/start` | redirect to Google |
| `GET`  | `/auth/oauth/google/callback` | finish OAuth, create/link user |
| `POST` | `/auth/signout` | revoke session |
| `GET`  | `/me` | profile + settings |
| `PATCH`| `/me/settings` | persist theme / map / units / density |
| `GET`  | `/flights?year=YYYY` | user's accepted flights |
| `POST` | `/flights` | manual create (out of scope for v1 but easy) |
| `DELETE` | `/flights/:id` | remove |
| `GET`  | `/stats?year=...` | precomputed totals (server can also compute on the fly — dataset is small) |
| `POST` | `/integrations/gmail/connect` | begin OAuth handshake for Gmail scope |
| `DELETE` | `/integrations/gmail` | disconnect |
| `POST` | `/integrations/gmail/scan` | trigger a fresh scan (returns job id) |
| `GET`  | `/imports/pending` | review queue |
| `POST` | `/imports/:id/accept` | promote to `flights` |
| `POST` | `/imports/:id/reject` | mark rejected |
| `POST` | `/imports/accept-all` | bulk accept |
| `GET`  | `/export/flights.csv` | full export |

### 3.4 Gmail integration

**Scope:** `https://www.googleapis.com/auth/gmail.readonly` — read-only.

**Initial scan flow:**
1. After Gmail OAuth, enqueue `gmail.scan` for the user with `since = now() - 2 years`.
2. The worker uses `users.messages.list` with a search query that filters likely itineraries:
   ```
   (from:(noreply OR booking OR confirmation OR itinerary OR reservation)
    OR subject:(itinerary OR confirmation OR "e-ticket" OR boarding))
   newer_than:2y
   ```
3. For each message, enqueue `gmail.parse`.
4. `gmail.parse` fetches the full message (`format=full`), strips HTML to text, then runs **two extractors in order**:
   - **Per-carrier templates** (deterministic regex/DOM scraping per airline domain) — fastest and most accurate. Cover the top ~20 airlines (United, AA, Delta, BA, Lufthansa, Air France, KLM, Emirates, Cathay, Singapore, JAL, ANA, Qantas, Turkish, Aer Lingus, Iberia, IAG group, Alaska, JetBlue, Southwest, Korean Air).
   - **LLM fallback** (Claude Haiku or 4-mini) with structured-output JSON schema:
     ```json
     { "flights": [{"date":"YYYY-MM-DD","from":"IATA","to":"IATA","airline":"IATA","flight":"XX123","cabin":"..."}], "confidence": 0.0 }
     ```
     Cheap, ~$0.001/email, only invoked when templates don't match.
5. Result rows land in `pending_imports`. Skip duplicates (same `message_id`).

**Incremental sync:**
- Store `users.gmail_history_id` per user.
- Use `users.history.list` (push notifications via Pub/Sub if you can; polling every 6h is fine to start).
- New messages → same parse pipeline.

**Disconnect:** revoke the OAuth grant via `oauth2.revoke`, delete `user_identities` row, leave already-imported flights intact.

**Privacy posture (worth documenting publicly):**
- Read-only scope.
- Only message metadata + parsed flight data is persisted; the raw email body is **not** stored beyond the parse step.
- All OAuth tokens encrypted at rest (libsodium / KMS).
- User can disconnect + nuke imports at any time from Settings → Connected accounts.

### 3.5 Computed values
Server should compute these on demand from `flights`:
- `miles` per flight: haversine of `(depart, arrive)` airport coords (formula in `data.js`).
- `minutes` per flight: `(miles / 540) * 60 + 30` (rough cruise speed + taxi).
- Totals (overview / wrap): sums + distinct counts.

Frontend already computes these client-side from the raw flight list — keeping that pattern is fine for small N (<10k flights/user). Move to server-precomputed materialized views only if you outgrow it.

---

## 4. Frontend — what changes when wiring real data

The current React app reads everything from `window.FT_DATA` (synthetic). To real-ify:

1. **Replace `data.js`** with a small fetch client:
   ```js
   window.FT_DATA = {
     AIRPORTS: await fetch("/airports").then(r => r.json()),    // cached
     AIRLINES: await fetch("/airlines").then(r => r.json()),    // cached
     FLIGHTS:  await fetch("/flights").then(r => r.json()),
     PENDING_IMPORTS: await fetch("/imports/pending").then(r => r.json()),
     totals, haversine, estimateMinutes,                        // keep these helpers
   };
   ```
   Render after the data resolves; show a skeleton state while waiting.

2. **Wire `Importer` accept/reject** to `POST /imports/:id/accept|reject`.

3. **Wire Settings** to `PATCH /me/settings`. The Tweaks panel can be **deleted** — Settings is the production surface for the same toggles.

4. **Wire `Login.html`** form submit + Google button to the real auth endpoints. The form currently just redirects.

5. **Gmail "connect" button** (Importer screen) should open `/integrations/gmail/connect` in a popup, then poll `/imports/pending` until the first batch lands.

6. **Sign-out** (Settings) currently does `window.location.href = "Login.html"` — swap for `POST /auth/signout` first.

### 4.1 Code shape to preserve
- All styling is variable-driven (`--bg`, `--fg`, `--accent`, `--font-display`, `--radius`) and themed via `[data-theme]`. Don't hardcode colors; add new themes by adding rules to `styles.css`.
- The map components (`GlobeMap`, `FlatMap`) accept `flights` + `airports` + `accent/fg/bg`. They don't depend on app state — reusable as-is.
- The Babel-in-browser setup is for prototyping; **for production** convert JSX modules with a build step (Vite/Next) and drop the Babel CDN script.

### 4.2 Things deliberately NOT built
- Per-flight detail drawer (longest, layover info, seat).
- Carbon estimate.
- Loyalty / status tracking.
- Manual flight entry form.
- Mobile push notifications.
- Multi-account email (only Gmail in scope for v1).

Ask the product owner before adding any of these.

---

## 5. Auth & session details

- Password storage: argon2id, default params.
- Session: httpOnly + Secure + SameSite=Lax cookie; rotate on privilege change.
- Rate-limit signin (5/min/IP) and password-reset.
- OAuth state: signed nonce in cookie, verified at callback.
- Email verification: send magic link on signup; gate Gmail-connect until verified.
- CSRF: double-submit token on state-changing routes if you keep cookies; not needed with bearer tokens.

---

## 6. Suggested build order

1. **Auth + Settings persistence** (1–2 days). Login.html → real session → load `/me` → settings round-trip works.
2. **Reference data** (half day). Seed `airports` + `airlines` from `data.js` constants.
3. **Flights CRUD** (half day). Empty for new users — proves the read path end-to-end.
4. **Gmail OAuth + initial scan** (3–4 days). Templates for top 5 carriers + LLM fallback. Confidence threshold for pending vs auto-accept (suggest >0.97 = auto-accept; lower = queue).
5. **Review queue UI wired up** (half day).
6. **Incremental sync + cron** (1–2 days).
7. **Export CSV + delete-my-data** (half day). Required for trust.
8. **Polish + observability** (Sentry, request logs, scan metrics).

Total realistic v1: **2–3 weeks of focused work** for one full-stack engineer.

---

## 7. Open questions for the product owner

- Auto-accept threshold? (Right now everything goes to the review queue.)
- How far back to scan on first connect? (Default 2y feels right.)
- Should arrival/departure **times** (not just dates) be parsed when present? Adds complexity but unlocks better hour-totals.
- Are codeshare flights (e.g. AC ticketed, operated by LH) tracked once or twice?
- Cancelled / rebooked itineraries — leave as-is or detect superseded confirmations?

---

*Hand-off prepared for the engineering implementer. Treat the prototype as the spec — when in doubt, the visual + interactive behavior in the existing screens is the source of truth.*
