# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Project Overview

**anssi-portail** is a monorepo containing the ANSSI web portal: a backend API server (Node.js/Express/TypeScript) with PostgreSQL, and a frontend with Svelte SSR with Vite.

**Tech stack:**

- Backend: Node.js (>=24), TypeScript, Express, PostgreSQL
- Frontend: Svelte + Vite
- Package manager: pnpm
- Deployment: Docker (multi-stage), CleverCloud

## Workspace Modules

- [back/](back/AGENTS.md) - Express API server, database, business logic
- [front/](front/AGENTS.md) - Svelte pages, shared components and Vite builds
- [mise-a-jour-financements/](mise-a-jour-financements/AGENTS.md) - Data sync utility for financing information
- [webc-externes/demande-diag/](webc-externes/demande-diag/AGENTS.md) - Web Component for diagnostic questionnaire
- [comparaison-grist/](comparaison-grist/AGENTS.md) - Utility for comparing content with Grist spreadsheets

## Agent Tooling

For coding tasks, use the Serena MCP server: read its initial instructions first, then prefer semantic tools when useful.

## Essential Commands

```bash
# Setup
pnpm install --frozen-lockfile
docker compose up db                  # PostgreSQL
pnpm migre-bdd                        # Database migrations
pnpm admin:dev                        # Initialize hashing secrets

# Development
pnpm dev                              # All servers (backend, Vite, DB)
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
- Ne jamais ajouter de trailer `Co-Authored-By` ni de mention "Generated with X" dans les messages de commit ou de PR.

## Deployment

Clever Cloud receives the client and SSR bundles in front/dist and the compiled backend in back/dist. Express only serves the client bundle publicly.

## Common Pitfalls

- Database must be running: `docker compose up db` before `pnpm dev`
- Use `--frozen-lockfile` in CI
- Copy `.env.template` before first run
- Initialize hashing secrets with `pnpm admin:dev` on fresh database
