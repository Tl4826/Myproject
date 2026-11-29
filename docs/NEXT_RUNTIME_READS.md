# Next.js server-side reads for the diary and reports

The opt-in Next.js Route Handler at `/api/next-diary` reads the account diary from the existing PostgreSQL-backed API. The shared app context uses those meals for `/diary` and `/baocao`. The handler forwards the session cookie, rejects redirects and returns `Cache-Control: private, no-store` and `Vary: Cookie`. The existing root Vercel projects serve the static export backed by the Node and FastAPI functions.

## Local verification

From `web/`, install dependencies with `npm ci` and install the Chromium browser with `npx playwright install chromium`.

```sh
node --test scripts/test-runtime-config.mjs
NEXT_STATIC_EXPORT=1 npm run build
rm -rf .next out
export NUTRIVN_RUNTIME_READS=1
export LOCAL_API_PROXY=http://127.0.0.1:3001
export NEXT_PUBLIC_API_URL=/api
npm run build
```

Start `node scripts/dev-mock-api.mjs` in a separate terminal. Start `npm run start -- --hostname 127.0.0.1 --port 3000` with the same environment used at build time. With both servers running, execute the following checks.

```sh
node scripts/test-runtime-read.mjs
node scripts/test-runtime-browser.mjs
```

The HTTP check verifies anonymous and invalid session rejection and account isolation. The Chromium check uses two synthetic accounts in separate browser contexts to verify sign-in, sign-out, image upload, diary writes and reloads of `/diary` and `/baocao` through `/api/next-diary`. The mock checks the browser origin against `x-forwarded-host` or `Host` on auth and diary requests, matching the host check used by the existing backend. It holds test data in memory. [Local CI workflow](../.github/workflows/next-runtime-reads.yml).

The earlier Neon check exercised the handler in the CI runner against the production API with synthetic accounts. The separate deployed runtime on issue #70 is pending. [PR #91](https://github.com/Tl4826/Myproject/pull/91) · [Neon check](https://github.com/Tl4826/Myproject/actions/runs/46216367869).

## Prepare a separate Vercel preview

1. Use a separate Vercel project with `web` as its Root Directory and the Next.js framework preset. The Next.js build provides its own output. Leave the root project's `web/out` setting on the static projects.
2. Use a team-controlled HTTPS backend with an isolated Neon database for preview accounts and diary entries. Its endpoints are `/api/email-auth`, `/api/social-auth`, `/api/diary`, `/api/health` and `/api/predict`. The backend must be reachable from the preview without an interactive sign-in redirect. The production API domains are reserved for earlier read-only handler checks through `NUTRIVN_BACKEND_ORIGIN`.
3. Set `NUTRIVN_RUNTIME_READS=1`, `NUTRIVN_STAGING_API_ORIGIN` to the exact HTTPS origin of that backend, and `NEXT_PUBLIC_API_URL=/api` in the Preview build environment. Leave `NEXT_STATIC_EXPORT` and `LOCAL_API_PROXY` unset. `NUTRIVN_STAGING_API_ORIGIN` selects the same backend for reads and for the known auth, diary and inference paths.
4. On the preview for the exact commit under review, verify anonymous rejection, then register two synthetic accounts in separate browser contexts. Scan a test image and save a meal in the first account. The hosted rewrites must pass the existing backend's origin checks for browser auth and diary writes. Refresh the diary and report in each context and check that `/api/next-diary` returns `private, no-store` and exposes only each account's data. Check that the preview owns the session cookie with `Secure`, `HttpOnly` and `SameSite=Lax`. Remove the meal and sign out of both accounts. Record the preview URL, commit and result with tokens and personal data omitted.

This design reads through the existing account-scoped API. A rubric that requires direct SQL calls from a Next.js server module needs separate confirmation. [Issue #70](https://github.com/Tl4826/Myproject/issues/70).
