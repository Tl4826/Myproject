# NutriVN free-hosting migration

Target: Cloudflare Workers (Next.js runtime), Render Free (Food100), existing Neon PostgreSQL. No paid service is authorized. All final code must be in main.

## Step 1 — Render AI
Import this repository as a Blueprint in Render, select main, and confirm Free before creating the service. render.yaml points at deploy/cloudflare/food100.Dockerfile and uses /health for health checks. Verify the returned HTTPS URL with GET /health (class_count=100) and POST /predict (multipart field file, synthetic image). Record commit, URL, latency, cold-start and peak memory. Free service may sleep; do not claim it is ready until tests pass.

## Step 2 — remaining API and frontend
This Blueprint deploys only inference, not auth or diary. The existing Node auth and diary handlers require DATABASE_URL and compatible Node crypto. Port them to a separately tested runtime or a shared Render container, with a trusted same-origin proxy and cookie/CSRF validation. Do not expose Neon credentials or service tokens in client variables or source control.
PR #94 has the upgraded Next.js dependencies and runtime work; it must be reviewed, conflicts resolved and merged into main before selecting a compatible OpenNext adapter and committing its package and lockfile changes. PR #96 contains migration configuration. Use Cloudflare Worker myproject, root web, main, and the OpenNext build and deploy commands only after dependency verification. Configure NUTRIVN_RUNTIME_READS=1 and NEXT_PUBLIC_API_URL=/api at build time. A complete gateway must provide the existing auth, diary and prediction API paths and runtime read access without Vercel.

## Step 3 — acceptance / rollback
Test isolated Neon data, two synthetic users, login, scan, save, diary/report refresh, account isolation, signout, /home Lighthouse and consent-aware GA4/Sentry. Validate hosted runtime, not only mocks. Keep the existing Vercel deployments as rollback until the replacement has passed. Then update grading URLs and remove Vercel configuration/projects with owner authorization. Do not delete production data.
