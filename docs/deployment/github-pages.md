# GitHub Pages Deployment Guide

This project can be hosted as a static GitHub Pages frontend, but GitHub Pages cannot run the Express API server. Use this split deployment:

1. GitHub Pages serves the Vite React app from `dist/`.
2. A separate backend host serves `server/index.js` and the `/api/*` routes.
3. The frontend points to the backend through `VITE_API_BASE_URL`.

## Repository Upload Scope

Commit the webapp source, server code, documentation, selected publication figures, and reproducibility scripts. Do not commit:

- `APIKEY`
- `.env` or `.env.*`
- `server/data/`
- `outputs/`
- `output/`
- `dist/`
- `node_modules/`
- mobile keystores or signing files
- raw private manuscript drafts, private reviewer notes, or paid API credentials

The `.gitignore` file already blocks these paths.

## GitHub Pages Setup

There are two deployment modes:

- **Direct `gh-pages` branch deployment**: commit only the built `dist/` output to a separate `gh-pages` branch. This works without a GitHub Actions workflow token scope.
- **GitHub Actions deployment**: use `.github/workflows/pages.yml` after the GitHub CLI token has the `workflow` scope.

The current low-friction deployment path is the direct `gh-pages` branch.

## Direct `gh-pages` Branch Deployment

Build with a project-page base path:

```bash
VITE_BASE_PATH=/climate-command-center/ npm run build
```

Then publish `dist/` to the `gh-pages` branch and enable Pages from that branch:

```bash
git subtree push --prefix dist origin gh-pages
```

If `dist/` is ignored in the main branch, use a temporary worktree or a deployment command that commits the folder only to `gh-pages`.

## GitHub Actions Setup

The workflow is defined in `.github/workflows/pages.yml`.

In GitHub:

1. Open the repository settings.
2. Go to **Pages**.
3. Select **GitHub Actions** as the build source.
4. Add a repository variable:

```text
VITE_API_BASE_URL=https://your-api-host.example.com
```

If this variable is empty, the deployed static frontend will try same-origin `/api/*`, which will not work on GitHub Pages unless a separate proxy is configured.

## Backend Hosting Options

Use one of these for the Express API:

- Render Web Service
- Fly.io
- Railway
- DigitalOcean App Platform
- AWS Lightsail / EC2
- a university or lab VPS

Minimum production command:

```bash
npm ci
npm run build
npm start
```

The backend needs environment variables for any private model providers:

```text
OPENROUTER_API_KEY=...
OPENROUTER_MODELS=openrouter/owl-alpha,nvidia/nemotron-3-ultra-550b-a55b:free,qwen/qwen3-coder:free
```

## Monetization Readiness

The current Free/Pro/Plus interface is a prototype gate stored in local browser storage. It is useful for product design and investor demos, but it does not protect paid features.

Before charging users:

- add server-backed authentication;
- add Stripe, Paddle or Lemon Squeezy checkout;
- verify payment webhooks on the backend;
- store entitlements in a database;
- enforce access on `/api/agents/run`, `/api/predictions`, `/api/region-analytics/:iso3`, exports and premium map layers;
- add terms of service, privacy policy, refund policy and official-warning disclaimers.

## Copyright Notice

The repository is proprietary:

```text
Copyright (c) 2026 Somyajit Chakraborty and Climate Sentinel OPS Ltd.
All rights reserved.
```

Do not publish this repository under an open-source license unless the copyright holder explicitly decides to do so.
