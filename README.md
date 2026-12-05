# Cross-channel ads dashboard

[![CI](https://github.com/calebjunwoo/cross-channel-ads-dashboard/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/calebjunwoo/cross-channel-ads-dashboard/actions/workflows/verify.yml)

A Next.js and TypeScript app that connects Google Ads and Meta Ads through their official OAuth flows and shows each signed-in user's campaign performance side by side. It only reads data. Nothing in the app can change a campaign, a budget or a bid.

I use a version of this with client ad accounts in my consulting work. This repository contains no client data or credentials, and none are in its history.

## Problem

Small teams that run both Google and Meta usually compare results by exporting two reports into a spreadsheet. The platforms name metrics differently, count conversions differently and report in different time zones, so the spreadsheet is slow to build and easy to get wrong. Many clients also won't hand a third-party tool full access to their ad accounts.

## Solution

- Each user signs in to their own workspace (Better Auth, email and password).
- They connect Google Ads (`adwords` scope) and Meta Ads (`ads_read`) through the platforms' own consent screens. The app lists the ad accounts that person can already see, including accounts under a Google Ads manager (MCC) ID.
- OAuth tokens are encrypted with AES-256-GCM before they reach Postgres. Report routes look up connections by the signed-in user's ID, so one user cannot request another user's account.
- Google and Meta responses are normalized into one schema (spend, impressions, clicks, conversions, revenue). The dashboard shows spend, revenue, ROAS, CPA and CTR for a date range, plus a campaign table.

## What is tested

- 12 Node tests cover token encryption and tamper detection, Google and Meta response normalization, date-range validation, OAuth state (owner, provider, expiry) and Google result pagination.
- A Playwright smoke test checks that the sign-in page renders and that `/dashboard` redirects anonymous visitors.
- CI runs on every push and pull request: unit tests, production build, type check, the smoke test, `npm audit`, a small Semgrep rule set and a gitleaks scan of the full Git history.
- Not tested: live Google or Meta API calls, real OAuth sign-in, or cross-user isolation against a real database. The report logic runs against mocked responses.

Disconnecting an account deletes its stored token. Conversion definitions differ by platform (Meta uses purchases, then leads; Google uses the account's primary conversions), and the dashboard says so below the totals.

## Architecture

```mermaid
flowchart LR
  U[Browser] -->|session cookie| N[Next.js App Router]
  N -->|/api/connect/:provider| G[Google OAuth]
  N -->|/api/connect/:provider| M[Meta OAuth]
  G -->|callback and tokens| N
  M -->|callback and tokens| N
  N -->|encrypted tokens| DB[(Postgres)]
  N -->|/api/reports| GA[Google Ads API]
  N -->|/api/reports| MA[Meta Marketing API]
  GA --> NORM[lib/ads-core: normalize]
  MA --> NORM
  NORM --> UI[Dashboard: totals and campaign table]
```

| Path | What it does |
|---|---|
| `app/api/connect/[provider]` | Starts OAuth and handles the callback with state checks |
| `app/api/reports` | Fetches and normalizes a report for one connected account and date range |
| `lib/ads-core.mjs` | Token encryption, response normalization, date and state validation |
| `lib/connections.ts` | Per-user connection storage |
| `db/schema.sql` | Ad connection table |
| `tests/` | Node unit and regression tests, Playwright smoke test |

## Run it

You need Node.js 20.9 or later, Postgres, and your own Google and Meta developer apps. There is no sample-data mode, so the dashboard stays empty until an account is connected.

```sh
npm ci
cp .env.example .env.local   # fill in DATABASE_URL (keep sslmode=verify-full for hosted databases), OAuth client IDs and secrets
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"   # ADS_TOKEN_ENCRYPTION_KEY
npx auth@latest migrate      # Better Auth tables
npm run db:setup             # ad_connections table
npm run dev
```

Register these callback URLs with each provider:

- Google: `{APP_URL}/api/connect/google/callback`
- Meta: `{APP_URL}/api/connect/meta/callback`

Until Google approves the developer token and Meta grants advanced access to `ads_read`, only test accounts and app-role users can connect.

## Checks

```sh
npm run verify          # unit tests, build, type check
npm run test:e2e        # Playwright smoke test (run npm run build first)
npm run security:check  # gitleaks, static rules, npm audit
```

## License

MIT
