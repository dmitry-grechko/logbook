# Contributing to Logbook

Thank you for your interest in contributing! Logbook is an open-source travel logbook built with Next.js. We welcome bug reports, feature ideas, documentation improvements, and pull requests.

## Before you start

- Search [existing issues](https://github.com/dmitry-grechko/logbook/issues) to avoid duplicate work.
- For large changes, open an issue first to discuss the approach.
- Read the [README](README.md) and [docs/PLAN.md](docs/PLAN.md) for project context.

## Development setup

```bash
git clone https://github.com/dmitry-grechko/logbook.git
cd logbook
npm install
cp .env.example .env.local   # optional for local dev
npm run dev                  # open dev mode with seed data
```

Other useful commands:

```bash
npm run dev:demo       # auth + seed data (demo mode)
npm run lint
npm run typecheck
npm run test
npm run test:coverage  # must pass at 100% coverage
npm run build
```

## Pull request process

1. Fork the repository and create a branch from `main`.
2. Make focused changes — one logical change per PR when possible.
3. Add or update tests. **All PRs must maintain 100% test coverage** (statements, branches, functions, lines).
4. Run the full quality gate locally before pushing:

   ```bash
   npm run typecheck
   npm run lint
   npm run test:coverage
   npm run build
   ```

5. Fill out the PR template completely.
6. Wait for CI to pass and address review feedback.

Pre-commit hooks (Husky) run lint-staged, typecheck, lint, and coverage automatically on commit.

## Coding guidelines

- **Match existing style** — read surrounding code before adding new patterns.
- **Keep diffs small** — prefer extending existing services and components over rewrites.
- **TypeScript strictness** — no `any` unless unavoidable; fix type errors rather than suppressing them.
- **Tests** — colocate as `*.test.ts` / `*.test.tsx` next to the code under test.
- **No secrets** — never commit `.env`, API keys, or credentials.
- **Comments** — only for non-obvious business logic; code should be self-explanatory.

## Project structure

```
src/
├── app/           Next.js App Router (pages + API routes)
├── components/    UI components
├── hooks/         React hooks
├── lib/           Services, DB, auth, geo helpers, seed data
└── styles/        Global CSS (from design prototype)
docs/              Living documentation (PLAN.md, MCP.md)
designs/           Original click-through prototype (reference)
public/            Static assets, PWA icons, service worker
```

Shared business logic lives in `src/lib/services/*` and is used by both REST APIs and the MCP server.

## Reporting bugs

Use the [bug report template](https://github.com/dmitry-grechko/logbook/issues/new?template=bug_report.yml). Include:

- Steps to reproduce
- Expected vs actual behavior
- Environment (OS, Node version, browser)
- Relevant logs or screenshots

## Suggesting features

Use the [feature request template](https://github.com/dmitry-grechko/logbook/issues/new?template=feature_request.yml). Explain the problem you're solving and why it fits Logbook's scope.

## Security issues

Please **do not** open public issues for security vulnerabilities. See [SECURITY.md](SECURITY.md) for responsible disclosure instructions.

## Code of conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
