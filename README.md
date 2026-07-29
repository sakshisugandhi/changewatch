# ChangeWatch

Snapshot-based website & API change monitor. Register a URL, we poll it on a schedule, diff it against the last snapshot, and alert you when it changes.

## What's built so far

- Next.js 15 (App Router) + TypeScript + Tailwind v4
- Design tokens matching the Figma direction (dark sidebar, blue accent, monospace for URLs/technical data) — see `src/app/globals.css`
- Prisma schema modeling the full data model: `users`, `monitors`, `snapshots`, `change_events` (see `prisma/schema.prisma`)
- **Real Postgres wiring**, end to end:
  - `GET/POST /api/monitors` (`src/app/api/monitors/route.ts`)
  - Monitors page (`/monitors`) is now a **server component** that queries Prisma directly — no more mock data
  - The Add Monitor modal actually calls the API, then `router.refresh()`s the list to show the new row
  - `prisma/seed.ts` populates a demo user + 8 example monitors
- **The cron worker — the actual engine of the product** (`src/worker/`):
  - `fetch-url.ts` — fetches a monitor's URL with a 10s timeout
  - `extract.ts` — scopes webpage HTML by CSS selector, strips ignored elements (timestamps, csrf tokens, etc.), or picks/redacts JSON fields for APIs — this noise-filtering is what makes the whole product usable instead of alerting on every page load
  - `hash.ts` — SHA-256 of the extracted content, for cheap change detection
  - `diff.ts` — line-level diff (via the `diff` package) producing an additions/deletions count + a preview of changed lines, stored as `diffSummary` on `ChangeEvent`
  - `notify.ts` — sends a formatted HTML email via Resend's API (logs to console instead if `RESEND_API_KEY` isn't set, so it's safe to run without email configured)
  - `run-check.ts` — orchestrates one full check: fetch → extract → hash → compare → store snapshot → create change event → notify → update monitor status/error state
  - `index.ts` — the scheduler: ticks every minute, finds monitors due for a check based on `frequency`/`lastCheckedAt`, runs them with 5x bounded concurrency

  **Verified working:** the extraction+diff logic was tested in isolation — a real content change (e.g. a price updating) produces a clean diff, while noise-only changes (e.g. a timestamp updating) correctly produce zero diff, thanks to the ignore-pattern stripping. This is the actual differentiator of the whole project, and it works as designed.

## Running the worker

```bash
npm run worker         # runs once per minute, checking for due monitors
npm run worker:watch    # same, but restarts on file changes (dev convenience)
```

Run this in a **separate terminal** from `npm run dev` — it's a standalone Node process, not part of the Next.js server. In production you'd deploy it as a separate service (a small VM, a Railway/Render worker, or a container) running continuously.

## Setup

```bash
npm install
cp .env.example .env
# edit .env with your real Postgres connection string (Supabase/Neon/Railway/local all work)

# generate a real value for AUTH_SECRET and paste it into .env
openssl rand -base64 32

npx prisma generate
npx prisma migrate dev --name init
npm run db:seed

npm run dev
```

Visit http://localhost:3000 — it redirects to `/monitors`. You should see the 8 seeded monitors, and clicking **Add Monitor** now creates a real row in Postgres (refresh the browser or just watch it appear — `router.refresh()` handles that already).

## Useful scripts

```bash
npm run db:migrate   # create/apply a new migration after editing schema.prisma
npm run db:seed       # re-run the seed script
npm run db:studio     # opens Prisma Studio — a GUI to browse/edit your DB directly
```

- **Real authentication** (Auth.js / NextAuth v5, credentials provider):
  - `src/lib/auth.ts` — email/password login, bcrypt password checking, JWT sessions
  - `/login` and `/signup` pages (`src/app/(auth)/`)
  - `POST /api/auth/signup` — creates a real user with a bcrypt-hashed password
  - `src/middleware.ts` — protects every route except `/login`, `/signup`, and `/api/auth/*`, redirecting to `/login` if not authenticated
  - Sidebar now shows the real logged-in user's name/email (via `useSession`) with a working **Sign out** button
  - Every API route and server-component page now scopes data to the real session user id — no more shared demo data across "users"

- **Landing page** (`src/app/(marketing)/`) — public marketing site at `/`:
  - `navbar.tsx`, `hero.tsx` (with a live-looking sample diff card), `use-cases.tsx`, `how-it-works.tsx`, `pricing.tsx`, `final-cta.tsx` + footer
  - All CTAs point to `/signup` (not directly to `/monitors`, which is auth-protected)
  - Already-logged-in visitors hitting `/` are redirected straight to `/monitors` instead of seeing the marketing page again
  - `src/middleware.ts` was switched from a fragile "protect everything except X" regex to an **explicit allow-list** of protected route prefixes (`/monitors`, `/dashboard`, `/settings`, `/billing`) — the old pattern was silently still requiring login on `/`, which would have made the whole landing page unreachable

- **Settings page** (`/settings`) — Profile tab (name, timezone) and Notifications tab (instant vs. daily digest, optional Slack webhook URL), both wired to `PATCH /api/user`
- **Billing page** (`/billing`) — current plan + a real usage bar (monitors used vs. free-plan limit), plus a 3-tier plan comparison. Payments aren't wired to Stripe yet (buttons are inert "coming soon"), but the **free-plan limit is actually enforced**, not just decorative: `POST /api/monitors` now checks `src/lib/plan-limits.ts` and returns a 403 once a user hits 3 monitors, and the Billing page's usage bar reads from the same constant so they can't drift out of sync

## Next steps (in order)

1. **OAuth (Google sign-in)** — add a `Google` provider alongside `Credentials` in `src/lib/auth.ts`; requires a Google Cloud OAuth client and `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` env vars.
2. **Email verification / password reset** — signup currently creates an account immediately with no verification step.
3. **Real Stripe integration** — replace the inert "Upgrade" buttons on `/billing` with actual Stripe Checkout sessions; on webhook success, update the user's plan and raise `FREE_MONITOR_LIMIT`'s effective value per-user (currently a single global constant).
4. **Puppeteer support (stretch)** — some pages render content via JS after load, so a plain `fetch` sees an empty shell. Swap `fetch-url.ts`'s implementation for Puppeteer/Playwright when `monitor.type === "WEBPAGE"` and a flag like `requiresJs` is set.
5. **Deploy** — Vercel for the Next.js app + worker deployed separately (Railway/Render background worker, or a small VM) since the worker needs to run continuously, which Vercel's serverless functions don't support.

## Logging in with seeded data

```bash
npm run db:seed
```

This prints the demo login credentials to your terminal (`demo@changewatch.local` / `changeme123`). Use those at `/login`, or just sign up for a new account at `/signup` — either way you'll land on your own empty (or seeded) `/monitors` page.

Note: the seed script inserts monitors directly via Prisma, bypassing the API's plan-limit check — so the demo account ends up with 8 monitors against a free-plan limit of 3. That's actually a convenient demo: visit `/billing` while logged in as the demo user to see the "limit reached" state rendered for real, rather than needing to manually create monitors until you hit it.

## Project structure

```
src/
  app/
    (app)/                  # authenticated routes, wrapped in sidebar layout
      layout.tsx
      monitors/
        page.tsx             # server component, queries Prisma directly
    api/
      monitors/
        route.ts             # GET (list) + POST (create)
    layout.tsx                # root layout
    page.tsx                   # redirects to /monitors
    globals.css                # design tokens
  components/
    layout/sidebar.tsx
    monitors/
      stat-card.tsx
      status-dot.tsx
      type-badge.tsx
      monitor-row.tsx
      monitors-client.tsx      # client wrapper: modal state, stat cards, table
      add-monitor-modal.tsx    # now submits to /api/monitors for real
  lib/
    prisma.ts                  # Prisma client singleton
    demo-user.ts                # stand-in for real auth
    types.ts
    mock-data.ts                # no longer used by the page, kept for reference/tests
    format-time.ts
  worker/
    index.ts                    # scheduler entry point — `npm run worker`
    run-check.ts                 # orchestrates one full monitor check
    fetch-url.ts                  # HTTP fetch with timeout
    extract.ts                    # noise-filtered content extraction (the core differentiator)
    hash.ts                        # SHA-256 content hashing
    diff.ts                        # line-level diff → structured summary
    notify.ts                      # email alert via Resend
    frequency.ts                    # CheckFrequency → milliseconds
prisma/
  schema.prisma
  seed.ts                      # run via `npm run db:seed`
```

## Note on this build environment

This project was scaffolded in a sandboxed environment without full internet access, so a couple of things couldn't be verified end-to-end here and need you to confirm locally (they should both just work with normal internet access):

- `npx prisma generate` — needs to download Prisma's query engine binary
- Actually connecting to your Postgres instance and running migrations/seed
