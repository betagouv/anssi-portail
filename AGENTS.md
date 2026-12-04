# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Project Overview

**anssi-portail** is a monorepo containing the ANSSI web portal: a SvelteKit application served by Node.js, backed by PostgreSQL.

**Tech stack:**

- Backend: Node.js 26, TypeScript, PostgreSQL
- Frontend: SvelteKit
- Package manager: pnpm
- Deployment: Clever Cloud

## Workspace Modules

- [msc/](msc/AGENTS.md) - SvelteKit routes, Svelte components, public assets, Node HTTP server and database
- [mise-a-jour-financements/](mise-a-jour-financements/AGENTS.md) - Data sync utility for financing information
- [webc-externes/demande-diag/](webc-externes/demande-diag/AGENTS.md) - Web Component for diagnostic questionnaire
- [comparaison-grist/](comparaison-grist/AGENTS.md) - Utility for comparing content with Grist spreadsheets

## Agent Tooling

For coding tasks, use the Serena MCP server: read its initial instructions first, then prefer semantic tools when useful.

When writing or reviewing Svelte components and modules, use [svelte-code-writer](.agents/skills/svelte-code-writer/SKILL.md) and [svelte-core-bestpractices](.agents/skills/svelte-core-bestpractices/SKILL.md).
Run the Svelte autofixer with `pnpm dlx @sveltejs/mcp svelte-autofixer <path>`.

## Essential Commands

```bash
# Setup
pnpm install --frozen-lockfile
docker compose up db                  # PostgreSQL
pnpm migre-bdd                        # Database migrations
pnpm admin:dev                        # Initialize hashing secrets

# Development
pnpm dev                              # Backend with Vite HMR, public styles and database
pnpm build && pnpm start              # Production mode

# Quality
pnpm test                             # Run all tests
pnpm lint && pnpm format              # Check and fix code style
```

## Configuration

Copy `.env.template` to `.env` and fill in:

- Database credentials (auto-configured for Docker dev setup)
- Authentication secrets (JWT, OIDC)
- External service APIs (Brevo email, S3, Sentry)
- Portal config (Matomo, Google Search Console)

## Code Style

- Prettier: printWidth 120, singleQuote, trailingComma es5
- ESLint + TypeScript in backend
- Prek pre-commit hooks run `pnpm format`
- **Always use `pnpm`, not `npm`** (enforced in preinstall script)
- Use french diacritics in code (but not in filenames and URI)

## Deployment

`pnpm build` produces the SvelteKit application and the compiled backend. The Clever Cloud workflow deploys these artifacts together.

## Common Pitfalls

- Database must be running: `docker compose up db` before `pnpm dev`
- Use `--frozen-lockfile` in CI
- Copy `.env.template` before first run
- Initialize hashing secrets with `pnpm admin:dev` on fresh database
