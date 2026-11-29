# NutriVN — Cloudflare migration (draft, not deployed)

The staging branch starts from PR #94 (commit f17d85bfaeb565437506ee593860804ad37a5925). Keep existing Vercel production intact until acceptance. This change prepares only the Worker configuration; no Cloudflare resources have been provisioned and no build has been verified.

## 1. Next.js runtime preview (criterion 3(c))

Use Workers rather than Pages static export. The OpenNext adapter preserves Next.js and its Route Handler, but its compatibility with this repository's Next.js version must be checked before installing it. See https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/ .

From web/ on this branch, with a supported Node version:
- Run npm ci.
- Install compatible versions of @opennextjs/cloudflare and wrangler (npm install @opennextjs/cloudflare; npm install -D wrangler). Commit package.json and package-lock.json together after verifying dependency resolution; do not force incompatible peer dependencies.
- Set NUTRIVN_RUNTIME_READS=1 and NEXT_PUBLIC_API_URL=/api for build. Unset NEXT_STATIC_EXPORT, VERCEL and LOCAL_API_PROXY.
- Set NUTRIVN_STAGING_API_ORIGIN at build and runtime to a team-controlled HTTPS staging backend with isolated Neon data, not a Vercel production origin. It must serve the existing five API routes. Set secrets through the dashboard or secret tooling, never commit them.
- Run npx opennextjs-cloudflare build and npx opennextjs-cloudflare preview. Validate with synthetic accounts; only then use npx opennextjs-cloudflare deploy from an authorized Cloudflare session. The checked-in Worker name is a proposed staging name, not a verified URL.
- Existing Next.js rewrites and environment access need to be tested in workerd; a successful build alone is insufficient. Check forwarded origin, cookie ownership, redirects, authenticated reads and uploads. Use the steps in NEXT_RUNTIME_READS.md; do not weaken origin checks or session isolation.

## 2. Backend migration (required before retiring Vercel)

The root vercel.json currently routes auth and diary requests to Node functions and inference to api/index.py. A Workers frontend alone does not migrate these services.

- Port the Node handlers for email-auth, social-auth and diary to a compatible HTTP service (Workers with validated Node compatibility or a container). Review session cookies, CSRF/origin validation, database connections and Google OAuth callback URLs. Keep existing Neon PostgreSQL and migrations; use isolated staging data first.
- FastAPI imports onnxruntime, Pillow and NumPy. Do not assume native ONNX Runtime works in Python Workers. A candidate is a Linux container with the existing Python service and Food100 model (verify model artifacts, licensing, size and checksums; preserve /api/health and /api/predict). Cloudflare Containers requires Workers Paid; do not enable billing without approval. Alternatively use a separately authorized Python host.
- Provide one staging HTTPS API origin routing the five existing endpoints, then test the Next.js proxy. Do not use a public proxy that bypasses auth, and never commit DB credentials, OAuth secrets, cookies or API tokens.
- Keep production database untouched until staged end-to-end tests and rollback plan are accepted.

## 3. Acceptance checklist

- [ ] OpenNext build and workerd preview pass with pinned lockfile.
- [ ] /home, /api/health (100 labels) and /api/predict work on staging.
- [ ] Two synthetic users can sign in, scan, save, reload /diary and /baocao; /api/next-diary reads account-scoped Neon data, returns private/no-store and rejects anonymous requests.
- [ ] Verify profile, nutrition plan and report persistence and schema changes against the grading rubric.
- [ ] Lighthouse report for deployed /home (mobile and desktop), record deployment commit and URL.
- [ ] Verify consent-aware GA4, Sentry diagnostic event and sanitized logs; enable Worker observability only after reviewing redaction and retention. Never log photos, tokens, cookies or health data.
- [ ] Verify GitHub Actions, rollback and actual deployment; update project documentation and grading links.
- [ ] Retire Vercel only after explicit cutover and successful smoke tests.

Related: PR #94 and #91, issue #70. This is not evidence of a completed deployment or recovered marks.
