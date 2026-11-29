# PR #97 — Post-Merge Regression Test Report

**Ngày kiểm thử:** 29/11/2026
**Repository:** Tl4826/Myproject
**Nhánh:** `feature/hong-qa-final-review`
**Commit được kiểm thử:** `b56189d0908b0c183a8b3b652b8bc8ab8bea269c`
**PR:** https://github.com/Tl4826/Myproject/pull/97

## 1. Mục đích

Kiểm thử hồi quy sau khi đồng bộ nhánh QA với `main` và giải quyết merge conflict, nhằm xác minh các chức năng chính, chất lượng ứng dụng, bảo mật trong phạm vi test và bản sửa lỗi NV2-REL-004.

Đây là đợt chạy các suite sau merge, không phải đợt thực thi ban đầu của bộ 100 Test Case.

## 2. Môi trường kiểm thử

| Thành phần | Thông tin |
|---|---|
| Hệ điều hành | Windows |
| Node.js | v26.13.1 |
| Playwright | 1.65.1 |
| Trình duyệt | Chromium |
| Frontend | Next.js — http://127.0.0.1:5173 |
| Backend kiểm thử | Stateful Mock API — http://127.0.0.1:3001 |
| Khởi động môi trường | `npm.cmd run dev:local -- --hostname 127.0.0.1 --port 5173` |

Các bài dùng Mock API không xác nhận trực tiếp hành vi của Neon hoặc dịch vụ production Cloudflare + Render.

## 3. Kết quả kiểm thử sau merge

| Suite | Tổng lượt test | Passed | Failed |
|---|---:|---:|---:|
| Functional | 64 | 64 | 0 |
| Quality | 33 | 32 | 1 |
| Security | 12 | 12 | 0 |
| **Tổng cộng** | **109** | **108** | **1** |

**Tỷ lệ Passed:** 108/109 = 99,08%.

Đây là số lượt thực thi trong các suite sau merge. Các bài REL-004 chạy riêng không được cộng thêm vào tổng 109 lượt.

## 4. Kiểm thử lỗi NV2-REL-004

**PR sửa lỗi:** https://github.com/Tl4826/Myproject/pull/81
**Trạng thái:** Fixed — Retest Passed.

Các bài kiểm thử xác nhận:

- Double-click khi API phản hồi chậm 250 ms: Passed.
- Double-click khi API phản hồi tức thời: Passed.
- Thử lại sau HTTP 503: Passed.
- Double-click nút `+ Thêm` và thực hiện thao tác lưu hợp lệ tiếp theo: Passed.
- Bài retest độc lập: Passed.
- Bài NV2-REL-004 trong Reliability suite: Passed.

Kết quả ghi nhận một request `POST /api/diary` và một bản ghi nhật ký cho thao tác lưu được kiểm tra.

Phạm vi xác nhận: giao diện frontend và Stateful Mock API; chưa kiểm thử trực tiếp khả năng chống trùng ở backend production.

## 5. Lỗi NV2-DATA-005

**Trạng thái:** Failed — Proposed Out of Scope — Pending Approval.

Bài kiểm thử ghi nhận:

- Mục tiêu năng lượng: 1.600 kcal.
- Giá trị năng lượng đầu vào: -100 kcal.
- Năng lượng còn lại hiển thị: 1.700 kcal.
- Điều kiện mong đợi: không vượt quá 1.600 kcal.

DATA-005 tiếp tục Failed trong lần chạy sau merge. Đề xuất Out of Scope chưa được phê duyệt và không làm thay đổi thống kê chính thức.

## 6. Giải thích lần chạy Quality đầu tiên

Lần chạy Quality đầu tiên có kết quả 28 Passed / 5 Failed.

Bốn bài REL-004a–d thất bại tại bước đăng ký tài khoản kiểm thử do endpoint trả HTTP 404 thay vì 201. Nguyên nhân được xác định là môi trường Next.js ban đầu chưa khởi động cùng Stateful Mock API qua `dev:local`.

Sau khi cấu hình môi trường phù hợp:

- Chạy riêng REL-004a–d: 4 Passed / 0 Failed.
- Chạy lại đầy đủ Quality: 32 Passed / 1 Failed.

Log của cả hai lần chạy được giữ lại để truy vết. DATA-005 vẫn Failed trong lần chạy lại.

## 7. Lệnh kiểm thử

**Functional**

`npx.cmd playwright test --config=playwright.v2.config.cjs --reporter=list`

**Quality**

`npx.cmd playwright test --config=playwright.quality.config.cjs --reporter=list`

**Security**

`npx.cmd playwright test --config=playwright.security.config.cjs --reporter=list`

**REL-004a–d**

`npx.cmd playwright test tests-quality/rel004-duplicate-save.spec.cjs --config=playwright.quality.config.cjs --reporter=list`

## 8. Minh chứng

Các log nằm trong `web/QA_REPORTS/evidence/PR97_POST_MERGE/`:

- `FUNCTIONAL_LOG.txt` — Functional 64 Passed.
- `QUALITY_LOG.txt` — Quality lần đầu, 28 Passed / 5 Failed.
- `QUALITY_RERUN_LOG.txt` — Quality sau khi chỉnh môi trường, 32 Passed / 1 Failed.
- `SECURITY_LOG.txt` — Security 12 Passed.
- `REL004_DUPLICATE_RETEST_LOG.txt` — REL-004a–d, 4 Passed.

Minh chứng retest độc lập trước đó:

- `web/tests-quality/rel004-retest.spec.cjs`
- `web/QA_REPORTS/evidence/REL004_RETEST_PASSED.txt`

**CI:** Chưa xác nhận workflow run trên commit kiểm thử `b56189d`. Cần bổ sung link CI sau khi push và kiểm tra GitHub Actions.

## 9. Phân biệt với lịch sử 100 Test Case

| Mốc kiểm thử | Passed | Failed |
|---|---:|---:|
| Thực thi 100 Test Case ban đầu | 98 | 2 |
| Kết quả tổng hợp sau retest riêng REL-004 | 99 | 1 |
| Regression suite sau merge (109 lượt) | 108 | 1 |

Kết quả 99 Passed / 1 Failed là tổng hợp trạng thái các Test Case sau retest, không phải kết quả một lần chạy lại toàn bộ 100 Test Case.

## 10. Kết luận

Đã hoàn thành việc chạy lại Functional, Quality, Security và các bài REL-004 trên mã nguồn sau merge.

REL-004 Passed trong phạm vi frontend và Mock API. DATA-005 vẫn Failed và chưa được phê duyệt Out of Scope.

Kết quả kiểm thử hiện tại chưa đủ để khẳng định hệ thống không còn lỗi hoặc đã được xác minh toàn diện trên môi trường production.