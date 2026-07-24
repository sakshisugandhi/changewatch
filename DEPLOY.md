# Deploying ChangeWatch

Two things need to be deployed separately, because they're fundamentally different workloads:

1. **The Next.js app** (web UI + API routes) — short-lived requests, perfect for Vercel's serverless model.
2. **The worker** (`src/worker/index.ts`) — a long-running process that ticks every minute forever. Vercel's serverless functions have execution time limits and can't do this; it needs somewhere that runs a persistent Node process.

Your database (Neon) is already externally hosted, so both the app and the worker just connect to it over the network — no changes needed there.

---

## 1. Push to GitHub

If you haven't already:

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create changewatch --private --source=. --push
# or create the repo on github.com and `git remote add origin ...` + `git push`
```

Make sure `.env` is in `.gitignore` (it should be by default from `create-next-app`) — never commit real secrets.

---

## 2. Deploy the Next.js app to Vercel

1. Go to [vercel.com](https://vercel.com), sign in with GitHub, click **Add New → Project**, and import your `changewatch` repo.
2. Vercel auto-detects Next.js — leave the build settings as default (`npm run build`).
3. Before deploying, add these **Environment Variables** (Project Settings → Environment Variables):

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | your real Neon connection string (the same one from local `.env`) |
   | `AUTH_SECRET` | generate a **new** one for production: `openssl rand -base64 32` |
   | `RESEND_API_KEY` | your Resend API key, if you've set one up |
   | `ALERTS_FROM_EMAIL` | e.g. `alerts@yourdomain.com` |

   Don't reuse your local `AUTH_SECRET` in production — generate a separate one.

4. Click **Deploy**. Vercel will run `npm install` (which triggers `postinstall` → `prisma generate`), then `npm run build`.
5. Once deployed, you'll get a URL like `https://changewatch-yourname.vercel.app`. Visit it — you should see the landing page.

### If the build fails on Prisma

If you see an error about the Prisma engine or "Environment variable not found: DATABASE_URL" during build, double-check the env var is set for the **Production** environment specifically (Vercel lets you scope vars to Production/Preview/Development separately).

### Migrating your production database

Your Neon database schema needs to match `prisma/schema.prisma`. If you already ran migrations against this same Neon database from local development, you're already set — Vercel deployments don't re-run migrations automatically. If you want a fresh production database instead, create a new Neon project, set that as `DATABASE_URL` in Vercel, and run migrations against it from your local machine once:

```bash
DATABASE_URL="your-production-connection-string" npx prisma migrate deploy
```

(`migrate deploy` — not `migrate dev` — is the production-safe command; it doesn't prompt interactively or generate new migration files.)

---

## 3. Deploy the worker to Railway

Railway supports long-running background processes natively (unlike Vercel), which is exactly what the worker needs.

1. Go to [railway.app](https://railway.app), sign in with GitHub.
2. **New Project → Deploy from GitHub repo** → pick `changewatch`.
3. Railway will try to auto-detect a start command. Override it:
   - **Settings → Deploy → Start Command**: `npm run worker`
   - **Settings → Deploy → Build Command**: `npm install && npx prisma generate` (Railway doesn't run `postinstall` the same way Vercel does by default in all cases — being explicit here avoids surprises)
4. Add the same environment variables as Vercel:
   - `DATABASE_URL`
   - `RESEND_API_KEY`
   - `ALERTS_FROM_EMAIL`

   (The worker never touches `AUTH_SECRET` — that's only for the web app's sessions.)
5. Deploy. Check the **Deployments → Logs** tab — you should see:
   ```
   ChangeWatch worker started — checking for due monitors every minute.
   [tick] N monitor(s) due for a check
   ```

Railway's free tier includes a small monthly credit that's enough to run one small always-on worker like this comfortably.

### Alternative: Render

If you'd rather use Render instead of Railway: create a **Background Worker** service (not a Web Service — background workers don't need a port), point it at your repo, set the same env vars, and use `npm run worker` as the start command. The setup is functionally identical.

---

## 4. Verify everything end to end

1. Visit your Vercel URL → sign up for a real account (or log in with the seeded demo account if you ran `npm run db:seed` against this production DB).
2. Add a monitor pointing at a real, live URL.
3. Check Railway's logs after a minute or two — you should see it get picked up and checked.
4. Change the content at that URL (or just wait for a naturally changing page, like a news site), wait for the next tick, and confirm a change event appears on the Monitor Detail page in your live app.

---

## Notes for your resume/README

Once this is live, this is genuinely worth highlighting: most portfolio projects are a single Vercel deploy. Running a persistent background worker as a **separate deployed service**, coordinating through a shared Postgres database, is a real distributed-systems pattern — the same shape as production job queues/schedulers at real companies. Worth a sentence in your project write-up.
