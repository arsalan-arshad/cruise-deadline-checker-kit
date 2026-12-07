# Railway hosting

Preference: host this project on **Railway only** (app now; DB/workers later if needed). Do not add Vercel/Netlify/GitHub Pages unless the owner asks.

## What we deploy

The product stays a **static Next.js export** (`output: "export"` in `next.config`). Railway runs the `Dockerfile`: build `out/`, then serve it with `serve` on `$PORT`.

No API routes, no server actions, no database in MVP. Incident dates never leave the browser.

## Files

| File | Role |
|---|---|
| `railway.toml` | Dockerfile builder + health check on `/` |
| `Dockerfile` | Multi-stage build → static `out/` → `serve` (no `-s` SPA rewrite) |
| `.dockerignore` | Keep the image small; exclude reports/secrets |
| `.env.example` | Documents `PORT` only for MVP |

## Before first deploy

1. Finish BUILD_STEPS Step 0 (create Next.js app in this folder so `package.json` exists) and Steps 1–N enough to produce a successful `npm run build` with an `out/` directory.
2. Create a Railway project + service linked to this GitHub repo (or deploy from CLI).
3. Provide a **Railway API token** to the agent/coordinator when asked (see below). Never commit the token.

## Token (owner paste when blocked)

When deploy or E2E is blocked only on credentials, paste a Railway token with access to create/link this project:

- Create at: https://railway.com/account/tokens (or Railway dashboard → Account → Tokens)
- Suggested name: `cruise-deadline-checker-kit-deploy`
- Scope: account/workspace token that can manage this project (full project access is enough for solo)
- Delivery: paste into the chat / secret store the coordinator requests — **do not** put it in the repo, README, or commit

Until that token exists, keep scaffolding only; do not invent or fake a token.

## Local checks (no Railway token)

```bash
# After the Next.js app exists:
npm run build
docker build -t cruise-deadline-checker .
docker run --rm -p 3000:3000 -e PORT=3000 cruise-deadline-checker
# open http://127.0.0.1:3000
```

## Notes

- Health check path is `/` (home/checker page once built).
- Set service variable `NEXT_PUBLIC_SITE_URL` to the public `https://…` origin (no trailing slash) so canonicals, sitemap, and JSON-LD match the live host. Redeploy after changing it.
- The Dockerfile must **not** use `serve -s` (SPA fallback); that rewrote every path to `/` and broke line pages.
- Contract watcher stays on GitHub Actions (weekly); it is not a Railway worker in MVP.
- If a later phase adds alert sign-up or a DB, add Railway services then — still no incident-date storage.
