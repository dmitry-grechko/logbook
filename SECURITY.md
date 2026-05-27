# Security Policy

## Supported versions

Security fixes are applied to the latest release on the `main` branch.

| Version | Supported          |
| ------- | ------------------ |
| latest  | :white_check_mark: |
| older   | :x:                |

## Reporting a vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

If you discover a security issue, please report it responsibly:

1. Use [GitHub Security Advisories](https://github.com/dmitry-grechko/logbook/security/advisories/new) on this repository (preferred), or contact **[@dmitry-grechko](https://github.com/dmitry-grechko)** privately via GitHub.
2. Include steps to reproduce, affected components, and potential impact.
3. Allow reasonable time for a fix before public disclosure.

We will acknowledge receipt within 72 hours and work with you on a timeline for resolution and coordinated disclosure.

## Scope

In scope:

- Authentication and session handling
- API authorization bypasses
- SQL injection or data exposure via API routes
- MCP endpoint authorization issues
- OAuth / token handling flaws

Out of scope:

- Denial-of-service attacks
- Social engineering
- Issues in third-party dependencies (report upstream; we will update when fixes are available)
- Self-hosted deployments with misconfigured environment variables

## Security best practices for self-hosters

- Set strong, unique values for `AUTH_SECRET` and `CRON_SECRET`
- Use HTTPS in production
- Keep dependencies updated (`npm audit`)
- Restrict database access to your application only
- Never commit `.env` files or OAuth client secrets
