# NutriVN — Cloudflare + Render + Neon

Target: Cloudflare Workers (Next.js runtime), Render Free (Food100 and Node auth/diary), existing Neon PostgreSQL. No paid upgrade authorized. Production source: main.

## Current configuration

- PR #94 merged into main at 8bc4d77; Vercel Git integration disconnected. All four NutriVN Vercel projects were deleted by the project owner on 29 November; historical Vercel links are no longer live.
- AI: https://nutrivn-food100.onrender.com (GET /health, POST /predict). Dockerfile: deploy/cloudflare/food100.Dockerfile.
- Auth and diary: https://nutrivn-auth-api.onrender.com (GET /health, /api/email-auth, /api/social-auth, /api/diary). Entry: deploy/render-auth.mjs. DATABASE_URL is a Render runtime secret; never commit or expose it.
- Cloudflare Worker: myproject, repository Tl4826/Myproject, branch main, root web. Configuration: web/wrangler.jsonc, web/open-next.config.ts. Runtime gateway: web/src/app/api/[endpoint]/route.runtime.js.
- Cloudflare build command: `npm install --no-save --package-lock=false @opennextjs/cloudflare@latest wrangler@latest && NUTRIVN_HOSTING=cloudflare NUTRIVN_RUNTIME_READS=1 npx opennextjs-cloudflare build`. Deploy: `npx opennextjs-cloudflare deploy`. This is an interim installation method; pin compatible adapter versions and commit a verified lockfile for reproducible builds.
- Browser API base: /api. Keep NEXT_STATIC_EXPORT unset for Cloudflare. Do not use the local mock in production.
- Free Render services can sleep. Check cold start and timeouts. Do not upgrade automatically.

## Acceptance (not yet verified by this document)

1. Dashboard confirmed Ready for main commit 915daa0, version 886b8ffd. Public version URL: https://886b8ffd-myproject.tl04082006.workers.dev/. Expected production URL: https://myproject.tl04082006.workers.dev/. Public HTTP and authenticated acceptance remain unverified.
2. Run Actions workflow "Production AI smoke and dependency audit" on main. This checks standalone Render inference and dependency audit, not deployed Cloudflare UI.
3. Run Actions workflow "Next runtime real Neon acceptance" manually on main. It starts a local Next server against Render's existing Neon-backed auth API, creates two synthetic accounts, verifies account isolation/no-store and removes the test diary row and sessions. Synthetic account records may remain. Do not run automatically on every PR. This does not prove deployed Workers runtime.
4. Test Cloudflare /home, /api/health, actual image inference, login, save and reload diary/report, logout, and anonymous rejection. Use test accounts only. Record real results and deployment URL/commit.
5. Verify profile, plan and report schema/persistence against rubric. Capture Lighthouse /home and consent-aware GA4/Sentry evidence from the new host without user data.
6. Grading URLs have been updated in README. Vercel was retired before full acceptance at the owner's request; no Vercel fallback remains. Do not delete Neon data. OAuth provider configuration and dependency lockfile must still be verified.

PR #96 draft configuration is superseded by the actual Worker configuration already on main. PR #91 acceptance workflow and #89 smoke test were adapted for the new hosting rather than merging outdated Vercel targets.
