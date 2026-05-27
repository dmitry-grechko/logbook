# Logbook MCP Connector

Add Logbook to Claude Desktop (or claude.ai) as a custom connector so Claude can read your flight history and help manage imports.

## Connector URL

```
https://YOUR_DOMAIN/api/mcp
```

Replace `YOUR_DOMAIN` with your deployed Logbook URL (e.g. `logbook.vercel.app`).

## Setup in Claude Desktop

1. Open **Customize → Connectors**
2. Click **Add custom connector**
3. Paste your Logbook MCP URL
4. Complete the OAuth sign-in when prompted (same account as the web app)
5. Enable the connector in a conversation via **+ → Connectors**

Connections originate from Anthropic's servers. Your Logbook deployment must be publicly reachable over HTTPS.

## Available tools

### Read (safe)

| Tool | Description |
|---|---|
| `list_flights` | Your flights; optional `year` filter |
| `get_travel_stats` | Miles, countries, airports, hours, longest/shortest routes |
| `get_year_review` | Year-in-review summary |
| `list_pending_imports` | Gmail-detected flights awaiting your approval |
| `get_profile` | Profile and settings summary |

### Write (requires approval in Claude)

| Tool | Description |
|---|---|
| `accept_import` | Add a detected flight to your logbook |
| `reject_import` | Dismiss a detected flight |
| `accept_all_imports` | Approve all pending imports |
| `trigger_gmail_scan` | Start or resume a Gmail inbox scan |
| `delete_flight` | Remove a flight from your logbook |

Write tools modify your data. Review Claude's tool approval prompts carefully.

## Revoke access

In Logbook **Settings → Claude Desktop**, click **Revoke access**, or disconnect the connector in Claude's connector settings.

---

*Tool list will be updated as implementation progresses. See [PLAN.md](./PLAN.md) for status.*
