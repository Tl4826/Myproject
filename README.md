# Food Nutrition AI — NutriVN

> VNUK course project: image-based food recognition, a nutrition-estimate interface, a daily meal diary, and an experimental AI model service.

## Final submission evidence (29 November 2026)

- **Repository:** https://github.com/Tl4826/Myproject
- **Submission / production branch:** [`main`](https://github.com/Tl4826/Myproject/tree/main), confirmed by the project owner on 26 November 2026. GitHub's default branch is now `main`, verified through the repository API. The old `feature/web-vite` branch is preserved.
- **Current deployment:** Cloudflare Workers: https://myproject.tl04082006.workers.dev (production branch `main`). [Dashboard-confirmed Ready build of 915daa0](https://886b8ffd-myproject.tl04082006.workers.dev/). AI: https://nutrivn-food100.onrender.com; auth/diary: https://nutrivn-auth-api.onrender.com. Vercel projects were retired on 29 November. End-to-end acceptance on the new host remains pending.
- **AI:** 100-class ONNX classifier (30 Vietnamese + 70 Food-101 classes), served by FastAPI, with a 50-class fallback.
- **Web:** Next.js App Router, React and Tailwind CSS support camera/upload, top-3 prediction review, diary, reports, About and Contact. Production metrics in this section describe the assessed release.
- **Backend:** Render Node endpoints for email/social authentication and account-scoped diary; Neon PostgreSQL schema in `database/schema.sql`. Email credentials are checked server-side. New diary entries for verified email and social accounts use the server API; legacy email meals and some profile/report data remain device-local.
- **Limitations:** Merged [PR #86](https://github.com/Tl4826/Myproject/pull/86) adds reference nutrition estimates for all 100 labels. These are recipe/serving estimates, not measurements from an image or laboratory data.

## Grading evidence index — 29 November 2026

**QA handoff:** Hồng's original [100-case report](web/QA_REPORTS/FINAL_QA_TEST_REPORT_100_CASES.md), [REL-004](web/QA_REPORTS/BUG_NV2_REL_004.md) and [DATA-005](web/QA_REPORTS/BUG_NV2_DATA_005.md) have been preserved from [PR #61](https://github.com/Tl4826/Myproject/pull/61). Original execution: 98 passed, 2 failed; one frontend reliability fix was retested against mock API, one OOS proposal remains pending. These are historical test results, not Cloudflare acceptance.

**New host checks:** [read-only acceptance workflow](https://github.com/Tl4826/Myproject/actions/workflows/cloudflare-readonly-acceptance.yml) and [manual Neon acceptance](https://github.com/Tl4826/Myproject/actions/workflows/next-runtime-neon.yml). Check their actual run results before describing them as passed.

Evidence addresses the trial assessment of commit 5aa63d4. This is not a claim of an awarded grade.

| Rubric | Evidence and remaining limits |
|---|---|
| 1(b), 2(a): wireframes | [Six route wireframes and screenshot crosswalk](docs/WIREFRAMES.md); retrospective, not original planning evidence. |
| 1(c): plan and milestones | [Project plan and milestone record](docs/PROJECT_PLAN.md); original deadlines/meeting evidence must not be invented. |
| 1(d–e): Git workflow | [Issues](https://github.com/Tl4826/Myproject/issues), [PR history](https://github.com/Tl4826/Myproject/pulls?q=is%3Apr+is%3Amerged); historical contribution gaps cannot be retroactively erased. |
| 2: UI and responsive | [Responsive report](docs/RESPONSIVE_REPORT.md); [production acceptance workflow](https://github.com/Tl4826/Myproject/actions/runs/46116160281). |
| 3(a–b): PostgreSQL | [Schema/ERD](docs/database-schema.md), seven tables documented after migration, existing production account-scoped diary CRUD; profile/plan/report details are not all persisted by the UI. |
| 3(c): Next.js dynamic data | The opt-in handler has HTTP and Chromium checks with two accounts using a local mock API. [PR #91](https://github.com/Tl4826/Myproject/pull/91) records a passing [CI run against the Neon-backed API](https://github.com/Tl4826/Myproject/actions/runs/46216367869) with Next.js running in the CI runner. That run is historical evidence. Cloudflare now builds the runtime from main; the updated manual Render/Neon acceptance workflow is [here](.github/workflows/next-runtime-neon.yml). Live authenticated Worker acceptance remains tracked in [#70](https://github.com/Tl4826/Myproject/issues/70). |
| 4(a): Lighthouse | [Production acceptance results](docs/evidence/TASK4_RESULTS.md#production-acceptance-recheck-and-sentry-dashboard--28-november-2026): authenticated /home mobile 90/100/96/100, desktop 100/100/100/100, in Performance/Accessibility/Best Practices/SEO order. |
| 4(b): tracking/logging | [Final issue evidence](https://github.com/Tl4826/Myproject/issues/66#issuecomment-7246628548): closed issue, live public GA4 coverage, preview Sentry dashboard receipt and deterministic private-route exclusion [CI](https://github.com/Tl4826/Myproject/actions/runs/46182759631). Private routes are deliberately not tracked. |
| 5: peer feedback | CaRảnh replied to NutriVN's review. The team has a draft to submit to Remi. [CaRảnh review and reply](https://github.com/letuanlocc/basic_web/issues/83) · [Remi draft](docs/feedback/REMI_OUTGOING_REVIEW.md) · [Received feedback and fixes](docs/PEER_FEEDBACK.md). |
| AI/deployment | [Model and coverage CI](https://github.com/Tl4826/Myproject/actions/runs/46202841666) and both [production inference smoke jobs](https://github.com/Tl4826/Myproject/actions/runs/46215546248) passed on the assessed release. The latter workflow found dependency advisories in that release. The [review branch](https://github.com/Tl4826/Myproject/pull/94) upgrades Next.js to 16.4.6 and passes the audit with zero reported vulnerabilities. Synthetic PNGs check the inference path. |

**Demo:** use a dedicated test account, scan a permitted food photo, select or confirm the correct dish, save it, refresh the diary and open the report. Show the wireframes and evidence for the commit being demonstrated. Use the [Food100 evaluation report](ml/FOOD100_EVALUATION.md) for the five-class pilot results.

## Run the project locally

Use Python 3.11 and Node.js 22 or newer. Run commands from the repository root unless stated otherwise.

To try login, scanning, diary and reports with synthetic data, run `npm --prefix web ci` and `npm --prefix web run dev:local`, then register a test account on `http://localhost:3000`. The mock keeps accounts and meals in memory for the duration of the process.

### 1. AI inference API

```bash
python -m venv .venv
# Activate the environment: Windows: .venv\Scripts\activate | macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python ml/assemble_food100.py
python -m uvicorn ml.service.app:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000/health for the list of model classes, or http://127.0.0.1:8000/docs for the FastAPI interactive documentation. The photo classifier is `POST /predict` with multipart field `file`. It returns the predicted dish, confidence, top three possibilities and uncertainty flags. A classification does **not** measure the photo's portion size.

On first startup the API can reconstruct the 100-class model from checksum-verified shards under `ml/models_food100/parts/`. The original 50-class model remains in `ml/models/`. To use that fallback, set `FOOD_MODEL_VARIANT=50` **before** starting the API.

### 2. Next.js frontend

```bash
cd web
npm ci
# Configure only the image inference URL in .env.development.local.
printf 'NEXT_PUBLIC_API_URL=http://localhost:8000\n' > .env.development.local
npm run dev:local
```

Open the URL printed by Next.js (normally http://localhost:3000). The browser sends images to the separately running FastAPI service and uses the mock for accounts and diary. Use the team's Cloudflare/Render deployment with its configured database for server integration; see the cutover checklist.

For a full backend deployment, configure the team-owned Neon database and authentication settings in Render, apply the schema through the team's database process, and keep secrets out of Git. Do not use real personal data for grading tests.

### 3. Tests / grading checks

```bash
python ml/assemble_food100.py
python ml/check_model_100.py
python -m unittest discover -s ml/service -p 'test_food100_api.py' -v
npm --prefix web ci
npm --prefix web run lint
npm --prefix web run test:nutrition
NEXT_STATIC_EXPORT=1 npm --prefix web run build
```

The API tests check the ONNX artifact and inference response format. Use a labeled food photo to demonstrate recognition end to end.

## Project architecture

```text
Browser (Next.js / React)
  | photo upload -> /api/predict -> FastAPI -> ONNX Runtime
  | email/social auth -> Node API -> Neon PostgreSQL
  | email/social diary -> /api/diary -> account-scoped PostgreSQL
  | legacy email diary and some profile/report data -> browser storage
  + nutrition lookup, diary and reports
```

- `web/` — Next.js App Router frontend.
- `ml/service/` and `deploy/cloudflare/food100.Dockerfile` — FastAPI inference on Render; `api/index.py` is the historical Vercel entry point.
- `api/email-auth.js`, `api/social-auth.js`, `api/diary.js`, `database/` — Node endpoints, auth and PostgreSQL schema.
- `ml/models_food100/`, `ml/models/` — Food100 model shards and Food50 fallback.
- `docs/` — [project plan and milestones](docs/PROJECT_PLAN.md), verification reports and grading evidence, including [retrospective wireframes and route comparison](docs/WIREFRAMES.md).

## Deployment

Cloudflare Workers builds the Next.js runtime with OpenNext (`web/wrangler.jsonc`, `web/open-next.config.ts`); same-origin `/api` routes proxy to two Render Free services. Keep `DATABASE_URL` and authentication secrets in Render runtime settings, never in public commits. See [deployment and acceptance checklist](docs/RENDER_CLOUDFLARE_CUTOVER.md). Historical Vercel evidence below refers to the previous release, not the new host.

## What is and is not integrated yet

The test results in this table were recorded on earlier releases unless explicitly noted. They must not be presented as new Cloudflare acceptance results.

| Component | State on main |
|---|---|
| Food100 ONNX model | Model files and FastAPI inference integrated; production health returned HTTP 200 with 100 classes on 26 November 2026 |
| Camera and photo upload | Production pizza upload, Top 1 pizza, selection and diary rendering passed ([real-photo test](https://github.com/Tl4826/Myproject/actions/runs/45799739417)); one photo is not an accuracy evaluation |
| Nutrition estimates | All 100 labels have reference estimates on main after PR #86. Values remain serving-level estimates, not measured portions. |
| Email authentication | Node API with password hashing and server-side session; registration, session validation and wrong/unregistered credentials tested on production ([AUTH evidence](https://github.com/Tl4826/Myproject/actions/runs/45799243828), [unregistered login](https://github.com/Tl4826/Myproject/actions/runs/45798437764)) |
| Google/Facebook authentication | Server API present; provider configuration and live sign-in must be verified |
| PostgreSQL | Neon PostgreSQL [schema and ERD](docs/database-schema.md); the documented 28 Nov migration expanded the schema to seven tables; production authenticated diary CRUD passed in workflow 45799243828 |
| Diary and reports | New diary entries use account-scoped API for email/social accounts; [two-browser mock regression](https://github.com/Tl4826/Myproject/actions/runs/45816701285) and [production sync, edit/delete and report regression](https://github.com/Tl4826/Myproject/actions/runs/45823545267) passed. Legacy meals and saved profile/report state remain device-local |
| About/Contact | Public routes present. Contact can copy a draft for the visitor to send through a listed channel. |
| Responsive | [Report and screenshots](docs/RESPONSIVE_REPORT.md) record 18/18 cases at 375/768/1440px (team test) |
| Lighthouse | [CI artifacts after fixes](https://github.com/Tl4826/Myproject/actions/runs/45816700702) and [production evidence](docs/evidence/TASK4_RESULTS.md) for landing, scan, diary and reports |
| GA4 / Sentry | Historical Vercel configuration; consent regression, GA4/Sentry dashboard screenshots and server diagnostic ingestion evidence retained in [Task 4 results](docs/evidence/TASK4_RESULTS.md) |

Production GET checks on 26 November returned HTTP 200 and route-specific titles for `/`, `/about`, `/contact`, `/home`, `/diary`, `/baocao`. Both production deployments at 4b46f73 also returned healthy Food100 status. Authenticated tests are recorded separately. See [Task 4 verification guidance](docs/TASK4_OBSERVABILITY.md) and [Issue #42](https://github.com/Tl4826/Myproject/issues/42) for review follow-up.

## AI training and evaluation

- Food100 training instructions and dataset sources: [ml/TRAIN_100.md](ml/TRAIN_100.md).
- Exported model information and exact checksum: [ml/models_food100/README.md](ml/models_food100/README.md).
- Real-world photo evaluation procedure: [ml/REAL_PHOTO_EVALUATION.md](ml/REAL_PHOTO_EVALUATION.md).
- Colab runner notebook: [ml/colab_real_photo_evaluation.ipynb](ml/colab_real_photo_evaluation.ipynb).
- Food100 evaluation limits and independent photo-test procedure: [ml/FOOD100_EVALUATION.md](ml/FOOD100_EVALUATION.md).
- Nutrition estimates and source limitations for all 100 labels: [docs/NUTRITION_DATA.md](docs/NUTRITION_DATA.md).
- Recomputing the saved Colab confusion matrix gives held-out accuracy **83.8287%** (18,895/22,540) and macro-F1 **0.83899** across 100 classes. [Recorded metrics](ml/models_food100/evaluation/test_metrics.json) · [Evaluation notes](ml/FOOD100_EVALUATION.md).
- The pilot ONNX Runtime run used 124 unique photos from five classes. Top-1 was **115/124 (92.74%)**, and Top-3 was **121/124 (97.58%)**. The local ASGI inference route returned HTTP 200 for all 124 photos. [Aggregate report](ml/models_food100/evaluation/real_photo_summary_onnx_2026-11-29.json).
- API softmax scores are not calibrated probabilities, and the closed-set model has no unknown-food detector; users should confirm the dish, especially for low scores or unsupported foods.

## Đóng góp của thành viên

Bảng dẫn đến commit, PR và kết quả kiểm thử để đối chiếu phần việc của từng thành viên.

| Thành viên | Phần việc đã thực hiện | Bằng chứng trên GitHub |
|---|---|---|
| Lê Hoàng Thanh | Mô hình Food100, dịch vụ nhận diện, số liệu đánh giá và kiểm tra triển khai. | [Food100 và dữ liệu dinh dưỡng #86](https://github.com/Tl4826/Myproject/pull/86) · [Kiểm tra Sentry #85](https://github.com/Tl4826/Myproject/pull/85) · [Đánh giá ảnh thật và hoàn thiện luồng quét #94 (merged)](https://github.com/Tl4826/Myproject/pull/94) |
| Võ Quốc Huy | Chuyển giao diện sang Next.js, xử lý phản hồi UI/UX và chặn lưu trùng món. | [Chuyển route sang Next.js](https://github.com/Tl4826/Myproject/commit/e0fe039) · [Sửa luồng xác thực theo góp ý #44](https://github.com/Tl4826/Myproject/pull/44) · [Sửa lỗi lưu trùng và kiểm thử lại #81](https://github.com/Tl4826/Myproject/pull/81) |
| Mai Tuấn Anh | Backend và xác thực, sơ đồ ERD, cập nhật tài liệu lược đồ PostgreSQL. | [Backend #18](https://github.com/Tl4826/Myproject/pull/18) · [Commit ERD và lược đồ](https://github.com/Tl4826/Myproject/commit/bd7ea82) · [Cập nhật ERD hồ sơ và lộ trình #82 (đang review)](https://github.com/Tl4826/Myproject/pull/82) |
| Trần Văn Hồng | Bộ Playwright, tổng hợp kết quả QA và phát hiện lỗi lưu trùng REL-004. | [Bộ 60 ca kiểm thử](https://github.com/Tl4826/Myproject/commit/e9859d3) · [Bộ 28 ca kiểm thử chất lượng](https://github.com/Tl4826/Myproject/commit/bb20fbf) · [Báo cáo 100 ca và REL-004 #61 (đang review)](https://github.com/Tl4826/Myproject/pull/61) |

## Caveats and academic integrity

Nutrition values are reference approximations per standard serving; a single image cannot provide reliably measured calories, portion weight or protein. The classifier returns an uncalibrated softmax score and always selects from its supported labels, so unsupported/non-food images may be mislabeled. Predictions can be wrong or uncertain. Do not use the prototype for medical advice. Cite all datasets, code and papers in the final report; see Food-101 and EfficientNet references in [ml/TRAIN_100.md](ml/TRAIN_100.md).

No passwords, personal photos, API keys, database URLs or `.env` secrets should be committed to this public repository.
