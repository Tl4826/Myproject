# Deploy NutriVN on Vercel

Use `Tl4826/Myproject` and the repository root as the Vercel Root Directory. The two existing production projects build `main`. Push a review branch for a preview deployment.

- `vercel.json` installs the frontend dependencies, builds the Next.js static export and publishes `web/out`.
- `api/index.py` serves the Food100 FastAPI classifier. The Vercel bundle includes the Food100 shards, and the Python runtime checks the reconstructed model against its recorded checksum. The Food50 rollback model is available locally or in the Docker build.
- Separate Node functions serve email authentication, social authentication and the account diary. These functions use `DATABASE_URL` from the target Vercel environment. The PostgreSQL schema is in `database/schema.sql`.
- The frontend uses `NEXT_PUBLIC_API_URL=/api` for same-origin inference. Use the same value for a preview of the combined deployment.

## Check a preview

1. Check that the Vercel deployment matches the branch and commit under review.
2. Confirm `GET /api/health` returns 100 classes and `POST /api/predict` accepts a small image under multipart field `file`.
3. Test email login, diary save, reload, edit and delete with a synthetic account in the configured preview database. Confirm the report reads the same diary data.
4. Check `/`, `/about`, `/contact`, `/login`, `/home`, `/diary` and `/baocao` on a narrow and wide viewport.

The opt-in Next.js server route requires a runtime build of `web/` with an explicitly configured backend. The root Vercel setup serves a static export. See [Next.js runtime reads](NEXT_RUNTIME_READS.md).

## Prepare and verify a release

Run `npm ci` and `npm audit --audit-level=moderate` in both the repository root and `web/`. The [production AI smoke and dependency audit workflow](../.github/workflows/production-smoke-security.yml) saves the audit JSON for each committed lockfile. Its manual run also checks both public domains for Food100 health, invalid-image handling and multipart inference with a synthetic image.

Record the active production deployment ID for each project before a release. For a preview, verify the candidate commit, public routes and authenticated flows above. After promotion, run the manual smoke workflow against both public domains. Use a labeled food photo for the recognition demo and the evaluation report for accuracy figures.
