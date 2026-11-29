# Food Nutrition AI — NutriVN

> VNUK course project: image-based food recognition, a nutrition-estimate interface, a daily meal diary, and an experimental AI model service.

## Video Demo & Ảnh chụp sản phẩm (29/11/2026)

- **Video giới thiệu sản phẩm:** [Xem video demo NutriVN (MP4, 16 MB)](NutriVN-demo.mp4)
- **Website triển khai trực tiếp:** https://myproject.tl04082006.workers.dev

| Trang chủ (`/`, Desktop 1440px) | Quét AI & Lộ trình (`/home`, Desktop 1440px) |
| :---: | :---: |
| ![Trang chủ NutriVN](docs/demo/screenshots/landing-desktop-1440.png) | ![Quét món ăn AI và lộ trình](docs/demo/screenshots/home-desktop-1440.png) |

| Nhật ký từ PostgreSQL (`/diary`, Desktop 1440px) | Báo cáo 7 ngày (`/baocao`, Desktop 1440px) |
| :---: | :---: |
| ![Nhật ký bữa ăn từ Neon PostgreSQL](docs/demo/screenshots/diary-desktop-1440.png) | ![Báo cáo xu hướng calo 7 ngày](docs/demo/screenshots/baocao-desktop-1440.png) |

| Giới thiệu (`/about`, Desktop 1440px) | Liên hệ (`/contact`, Mobile 375px) | Đăng ký (`/dangki`, Mobile 375px) |
| :---: | :---: | :---: |
| ![Giới thiệu NutriVN](docs/demo/screenshots/about-desktop-1440.png) | ![Liên hệ trên điện thoại 375px](docs/demo/screenshots/contact-mobile-375.png) | ![Đăng ký trên điện thoại 375px](docs/demo/screenshots/register-mobile-375.png) |

Xem thêm toàn bộ 24 ảnh responsive (`375 / 768 / 1440px`) tại [docs/RESPONSIVE_REPORT.md](docs/RESPONSIVE_REPORT.md), ảnh GA4/Sentry tại [docs/evidence/TASK4_RESULTS.md](docs/evidence/TASK4_RESULTS.md) và ảnh trước/sau góp ý UI/UX tại [docs/PEER_FEEDBACK.md](docs/PEER_FEEDBACK.md).

## Thiết kế giao diện (UI/UX Wireframe)

Dự án NutriVN có tài liệu wireframe phục vụ việc tham khảo và đối chiếu với giao diện đã triển khai.

- **Figma:** [Xem thiết kế Wireframe NutriVN](https://www.figma.com/design/cZsRVbZBavni4SDBq9lzk3/NutriVN-%E2%80%94-Wireframes--Myproject-?node-id=0-1)
- **Tài liệu:** [Wireframe và đối chiếu giao diện](docs/WIREFRAMES.md)
- **Hình ảnh minh chứng:** [Thư mục Wireframes](docs/wireframes/)

Các thiết kế được sử dụng làm tài liệu tham khảo để rà soát cấu trúc giao diện, không mặc nhiên chứng minh việc thiết kế đã hoàn thành trước giai đoạn phát triển.

## Final submission evidence (29 November 2026)

- **Repository:** https://github.com/Tl4826/Myproject
- **Submission / production branch:** [`main`](https://github.com/Tl4826/Myproject/tree/main), confirmed by the project owner on 26 November 2026. GitHub's default branch is now `main`, verified through the repository API. The old `feature/web-vite` branch is preserved.
- **Current deployment:** Cloudflare Workers: https://myproject.tl04082006.workers.dev (production branch `main`). [Dashboard-confirmed Ready build of 915daa0](https://886b8ffd-myproject.tl04082006.workers.dev/). AI: https://nutrivn-food100.onrender.com; auth/diary: https://nutrivn-auth-api.onrender.com. Vercel projects were retired on 29 November. Live email authentication, Neon diary CRUD and isolation, and real-photo inference through the Cloudflare gateway passed on 29 November. See the [production verification and remaining checks](docs/FINAL_ASSESSMENT_EVIDENCE.md#cloudflare-production-verification--29-november-2026).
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
| 2: UI and responsive | [Responsive report](docs/RESPONSIVE_REPORT.md) (18/18 on 26 Nov; re-verified 24/24 including `/login` and `/dangki` on Next.js 16.4.6 local runtime on 29 Nov); [production acceptance workflow](https://github.com/Tl4826/Myproject/actions/runs/46116160281). |
| 3(a–b): PostgreSQL | [Schema/ERD](docs/database-schema.md), seven tables documented after migration, existing production account-scoped diary CRUD; profile/plan/report details are not all persisted by the UI. |
| 3(c): Next.js dynamic data | The runtime handler has HTTP and Chromium checks with two accounts using a local mock API (re-verified on Next.js 16.4.6 on 29 Nov; Cloudflare mode uses a 90s upstream timeout for Render cold starts). [PR #91](https://github.com/Tl4826/Myproject/pull/91) records a passing [CI run against the Neon-backed API](https://github.com/Tl4826/Myproject/actions/runs/46216367869) with Next.js running in the CI runner. That run is historical evidence. Cloudflare now builds the runtime from main; the updated manual Render/Neon acceptance workflow is [here](.github/workflows/next-runtime-neon.yml). Live authenticated Worker acceptance and cleanup are recorded in the [sanitized evidence](docs/evidence/cloudflare-final-verification-2026-11-29.json). |
| 4(a): Lighthouse | [Cloudflare production audits](docs/evidence/TASK4_RESULTS.md#cloudflare-production-verification--29-november-2026) cover landing, home, diary and reports on mobile and desktop. Separate local mock and historical results are preserved. |
| 4(b): tracking/logging | [Final issue evidence](https://github.com/Tl4826/Myproject/issues/66#issuecomment-7246628548): closed issue, live public GA4 coverage, preview Sentry dashboard receipt and deterministic private-route exclusion [CI](https://github.com/Tl4826/Myproject/actions/runs/46182759631). Private routes are excluded by design. Current Cloudflare build configuration and provider receipt remain pending. |
| 5: peer feedback | CaRảnh replied to NutriVN's review. NutriVN posted the review to Remi on 29 Nov ([Issue #76](https://github.com/Kaiser-2504/Project_Remi/issues/76)); [Remi accepted all three suggestions](https://github.com/Kaiser-2504/Project_Remi/issues/76#issuecomment-7253616761). [CaRảnh review and reply](https://github.com/letuanlocc/basic_web/issues/83) · [Remi Issue #76](https://github.com/Kaiser-2504/Project_Remi/issues/76) ([notes](docs/feedback/REMI_OUTGOING_REVIEW.md)) · [Received feedback and fixes](docs/PEER_FEEDBACK.md). |
| AI/deployment | [Model and coverage CI](https://github.com/Tl4826/Myproject/actions/runs/46202841666) and both [production inference smoke jobs](https://github.com/Tl4826/Myproject/actions/runs/46215546248) passed on the assessed release. Merged [PR #94](https://github.com/Tl4826/Myproject/pull/94) (`8bc4d77`) upgraded Next.js to 16.4.6, passed the dependency audit with zero reported vulnerabilities, and added uncertain-scan confirmation. Synthetic PNGs check the inference path. |

**Demo:** use a dedicated test account, scan a permitted food photo, select or confirm the correct dish, save it, refresh the diary and open the report. Show the wireframes and evidence for the commit being demonstrated. Use the [Food100 evaluation report](ml/FOOD100_EVALUATION.md) for the five-class pilot results.

**Final UI follow-up:** [PR #102](https://github.com/Tl4826/Myproject/pull/102) merged; all five CI workflows passed and the new responsive/contrast regression passed 10/10 on `a4a09c7`. [GitHub Actions run 46250903183](https://github.com/Tl4826/Myproject/actions/runs/46250903183) · [Playwright screenshots and report](https://github.com/Tl4826/Myproject/actions/runs/46250903183/artifacts/15306251898). Tests use mocked sessions; live Worker verification is separate. Both Render services were confirmed live on merge commit `d8cd295`. See [remaining production acceptance](docs/FINAL_ASSESSMENT_EVIDENCE.md#follow-up-acceptance-after-pr-102--29-november-2026).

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
| Responsive | [Report and screenshots](docs/RESPONSIVE_REPORT.md) record 18/18 cases at 375/768/1440px (26 Nov) and 24/24 re-verification including `/login` and `/dangki` on Next.js 16.4.6 local runtime (29 Nov) |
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

Bảng dưới đây đối chiếu trực tiếp từ lịch sử commit và Pull Request đã xác minh trên nhánh `main` (tính đến 29/11/2026; xem thêm [Project Plan & Milestones](docs/PROJECT_PLAN.md) và [Final Assessment Evidence](docs/FINAL_ASSESSMENT_EVIDENCE.md)).

| Thành viên (GitHub) | Vai trò & Phần việc thực tế trên repo | Bằng chứng đã xác minh trên GitHub |
|---|---|---|
| **Lê Hoàng Thanh** (`@Tl4826`) | **AI, Backend Neon PostgreSQL, Triển khai & CI/CD:** Huấn luyện và xuất mô hình ONNX Food50/Food100 (100 nhãn dinh dưỡng), đánh giá ảnh thật, dịch vụ FastAPI & khắc phục cold start; xây dựng toàn bộ API xác thực & nhật ký trên Neon PostgreSQL (`api/email-auth.js`, `api/social-auth.js`, `api/diary.js`, `database/schema.sql`), mở rộng schema 7 bảng, Next.js Route Handler `/api/next-diary`; triển khai Cloudflare Workers + Render Free, Lighthouse, GA4/Sentry, hồi quy UI/CI. | [Model & API #1–#14](https://github.com/Tl4826/Myproject/pull/14) · [Task 4 & Observability #33](https://github.com/Tl4826/Myproject/pull/33) · [Tài liệu schema & gộp ERD #46](https://github.com/Tl4826/Myproject/pull/46) · [Đồng bộ nhật ký Neon #54](https://github.com/Tl4826/Myproject/pull/54) · [Mở rộng schema 7 bảng #69](https://github.com/Tl4826/Myproject/pull/69) · [Next runtime #71](https://github.com/Tl4826/Myproject/pull/71) · [Food100 & Next 16.4.6 #86](https://github.com/Tl4826/Myproject/pull/86), [#94](https://github.com/Tl4826/Myproject/pull/94) · [Nghiệm thu Cloudflare & Remi #99](https://github.com/Tl4826/Myproject/pull/99), [#102](https://github.com/Tl4826/Myproject/pull/102), [#103](https://github.com/Tl4826/Myproject/pull/103) · [Khắc phục cold start AI #109](https://github.com/Tl4826/Myproject/pull/109), [#111](https://github.com/Tl4826/Myproject/pull/111) |
| **Võ Quốc Huy** (`@Huysadboy2610`) | **Frontend Next.js, UI/UX, Peer Feedback & Demo:** Xây dựng giao diện React + Tailwind, lộ trình BMI/calo, báo cáo 7 ngày, tách route và tích hợp AI Scan/xác thực phía giao diện; chuyển toàn bộ frontend từ Vite sang Next.js App Router, bổ sung `/about` & `/contact`, bố cục và báo cáo responsive đa màn hình (`375/768/1440px`); xử lý góp ý UI/UX từ CaRảnh (`#38`) và Remi (`#100`), gửi góp ý cho nhóm Remi (`Project_Remi#76`); sửa lỗi lưu trùng `REL-004`, đồng bộ kế hoạch & hạn Milestone, tăng timeout Cloudflare `/api/next-diary`, bổ sung video demo và ảnh chụp sản phẩm live. | [UI, BMI & Vite/React #3–#10](https://github.com/Tl4826/Myproject/pull/7) · [Phân tách dữ liệu & auth UI #20–#29](https://github.com/Tl4826/Myproject/pull/29) · [Chuyển Next.js App Router #30](https://github.com/Tl4826/Myproject/pull/30) · [About/Contact & Responsive #39](https://github.com/Tl4826/Myproject/pull/39), [#40](https://github.com/Tl4826/Myproject/pull/40) · [Sửa góp ý CaRảnh #44](https://github.com/Tl4826/Myproject/pull/44) · [UI & biểu đồ #60](https://github.com/Tl4826/Myproject/pull/60) · [Milestone #78](https://github.com/Tl4826/Myproject/pull/78) · [Sửa REL-004 #81](https://github.com/Tl4826/Myproject/pull/81) · [Timeout & Remi #98](https://github.com/Tl4826/Myproject/pull/98), [#101](https://github.com/Tl4826/Myproject/pull/101) · [Video demo & ảnh live #106](https://github.com/Tl4826/Myproject/pull/106) |
| **Trần Văn Hồng** (`@TranHongLiam`) | **QA / Kiểm thử Playwright & Wireframe Figma:** Xây dựng bộ kiểm thử tự động Playwright v2 (60 ca chức năng + 12 ca bảo mật + 28 ca chất lượng = 100 ca), báo cáo hồi quy 72 ca & 100 ca, phát hiện `REL-004` & đề xuất `DATA-005`, retest `REL-004` đạt (`99/100`) và kiểm thử hồi quy sau merge (`108/109`); thiết kế bộ wireframe trên Figma, xuất ảnh wireframe và cập nhật tài liệu đối chiếu `docs/WIREFRAMES.md`. | [Playwright Suite 2.0 #25](https://github.com/Tl4826/Myproject/pull/25) · [Bộ 60 ca](https://github.com/Tl4826/Myproject/commit/e9859d3) · [Bảo mật](https://github.com/Tl4826/Myproject/commit/e082e39) · [Báo cáo 72 ca](https://github.com/Tl4826/Myproject/commit/f0c44f6) · [Bộ 28 ca chất lượng](https://github.com/Tl4826/Myproject/commit/bb20fbf) · [QA Final 100 ca & 108/109 #105](https://github.com/Tl4826/Myproject/pull/105) · [Figma Wireframes #113](https://github.com/Tl4826/Myproject/pull/113) |
| **Mai Tuấn Anh** (`@maituananh2105`) | **Nguyên mẫu Backend ban đầu, sửa lỗi mật khẩu UI & hình ảnh ERD:** Khởi tạo nguyên mẫu backend Express/MySQL ban đầu (`server.js`, `auth.js`, `meals.js`, `schema.sql` cũ — sau đó đã được thay thế bằng API Neon PostgreSQL hiện hành); sửa lỗi kiểm tra mật khẩu đăng nhập/đăng ký phía frontend (`AuthForm.jsx`, `AppContext.jsx`); vẽ sơ đồ hình ảnh ERD `docs/NutriVN_ERD_v2.png` (file `docs/database-schema.md` được Lê Hoàng Thanh bổ sung nội dung và gộp vào `main` qua `#46`). | [Nguyên mẫu Express/MySQL #18](https://github.com/Tl4826/Myproject/pull/18) ([commit `6f0eacd`](https://github.com/Tl4826/Myproject/commit/6f0eacd)) · [Sửa lỗi mật khẩu UI #28](https://github.com/Tl4826/Myproject/pull/28) ([commit `4bd1832`](https://github.com/Tl4826/Myproject/commit/4bd1832)) · [Ảnh ERD `NutriVN_ERD_v2.png`](https://github.com/Tl4826/Myproject/commit/bd7ea82) *(PR [#82](https://github.com/Tl4826/Myproject/pull/82) đã đóng không merge)* |

## Caveats and academic integrity

Nutrition values are reference approximations per standard serving; a single image cannot provide reliably measured calories, portion weight or protein. The classifier returns an uncalibrated softmax score and always selects from its supported labels, so unsupported/non-food images may be mislabeled. Predictions can be wrong or uncertain. Do not use the prototype for medical advice. Cite all datasets, code and papers in the final report; see Food-101 and EfficientNet references in [ml/TRAIN_100.md](ml/TRAIN_100.md).

No passwords, personal photos, API keys, database URLs or `.env` secrets should be committed to this public repository.
