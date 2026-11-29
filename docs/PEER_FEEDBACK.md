# Ghi Nhận & Xử Lý Góp Ý Từ Nhóm Khác (Task 5b — Peer Feedback)

Tài liệu này tổng hợp các góp ý nhóm NutriVN (Nhóm 1) nhận được từ nhóm khác, quyết định xử lý từng hạng mục, minh chứng **Trước / Sau** và kết quả kiểm thử hồi quy sau khi sửa.

---

## 1. Góp ý từ nhóm CaRảnh — Issue `#38`

- **Nguồn góp ý:** [Issue #38 — Góp ý UI/UX từ nhóm CaRảnh về luồng đăng ký và đăng nhập](https://github.com/Tl4826/Myproject/issues/38) (người gửi: `@hadess-95`, kiểm thử trên bản triển khai ngày `26/11/2026` ở `1440×900` và `375×812`).
- **Nhánh / Phạm vi xử lý:** `fix/huy-auth-ux-feedback` — chỉ chỉnh sửa Frontend (`web/src/components/AuthForm.jsx`, `web/src/app/providers.jsx`, `web/src/app/(protected)/diary/page.jsx`), giữ nguyên 100% logic Backend, Database và AI.

### Bảng tổng hợp quyết định & thay đổi (Trước / Sau)

| # | Vấn đề nhóm CaRảnh nêu | Trước khi sửa | Quyết định & Thay đổi sau khi sửa | Minh chứng Trước / Sau |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Nút Google và Facebook hiển thị khi chưa cấu hình OAuth** | Cả hai nút *Tiếp tục với Google* và *Tiếp tục với Facebook* vẫn hiển thị dù môi trường chưa cấu hình `NEXT_PUBLIC_GOOGLE_CLIENT_ID` / `NEXT_PUBLIC_FACEBOOK_APP_ID`, bấm vào báo thông báo kỹ thuật *"Chưa điền GOOGLE_CLIENT_ID"*. | **Chấp nhận & đã sửa** trong `web/src/components/AuthForm.jsx`: chỉ hiển thị từng phương thức OAuth khi biến môi trường tương ứng đã cấu hình. Khi chưa cấu hình, ẩn nút không khả dụng và hiển thị ghi chú ngắn thân thiện hướng người dùng đăng nhập/đăng ký qua Email. Đồng thời bổ sung thông báo fallback gọn nếu Google SDK tạm không tải được. | Trước: [Ảnh Google (Issue #38)](https://github.com/letuanlocc/basic_web/blob/00e0fd25f2da4fde4cc6ef9626f5893553495809/docs/feedback/nutrivn/mobile-google.png), [Ảnh Facebook (Issue #38)](https://github.com/letuanlocc/basic_web/blob/00e0fd25f2da4fde4cc6ef9626f5893553495809/docs/feedback/nutrivn/mobile-facebook.png)<br>Sau: [Ảnh Đăng ký 375px](./feedback/issue38-register-filled-375.png), [Ảnh Đăng nhập 1440px](./feedback/issue38-login-filled-1440.png) |
| **2** | **Liên kết "Quên mật khẩu?" bấm vào không phản hồi** | Thẻ `<a href="#">` chỉ gọi `e.preventDefault()`, không mở form hay hướng dẫn nào. | **Chấp nhận & đã sửa** trong `web/src/components/AuthForm.jsx`: chuyển thành `<button type="button">` có `aria-expanded` / `aria-controls`; khi bấm sẽ mở khung hướng dẫn khôi phục mật khẩu ngay trong giao diện, nêu rõ trạng thái tính năng đặt lại tự động đang phát triển kèm nút dẫn thẳng sang trang `/contact` để gửi yêu cầu hỗ trợ và nút Đóng. | Trước: [Ảnh sau khi bấm (Issue #38)](https://github.com/letuanlocc/basic_web/blob/00e0fd25f2da4fde4cc6ef9626f5893553495809/docs/feedback/nutrivn/mobile-forgot-password.png)<br>Sau: [Ảnh Quên mật khẩu 375px](./feedback/issue38-login-forgot-375.png) |
| **3** | **Nhãn trường nhập chỉ nằm trong placeholder, biến mất sau khi gõ** | Các ô Họ và tên, Email, Mật khẩu không có thẻ `<label>` cố định nên sau khi gõ xong không còn nhãn đối chiếu và giảm khả năng truy cập (Accessibility). | **Chấp nhận & đã sửa** trong `web/src/components/AuthForm.jsx`: bổ sung thẻ `<label htmlFor="...">` hiển thị cố định phía trên từng ô (`auth-name`, `auth-email`, `auth-password`), bổ sung gợi ý *"Tối thiểu 6 ký tự"* (`aria-describedby`) khi đăng ký, `aria-pressed` cho nút hiện/ẩn mật khẩu, `autoComplete` chuẩn và `overflow-x-hidden` trên container di động; vẫn giữ nguyên `placeholder` để tương thích 100% bộ test Playwright. | Trước: [Ảnh form đã điền (Issue #38)](https://github.com/letuanlocc/basic_web/blob/00e0fd25f2da4fde4cc6ef9626f5893553495809/docs/feedback/nutrivn/desktop-form-field-labels.png)<br>Sau: [Ảnh Đăng nhập 1440px](./feedback/issue38-login-filled-1440.png), [Ảnh Đăng ký 375px](./feedback/issue38-register-filled-375.png) |

---

## 2. Ảnh chụp minh chứng Sau khi sửa

| Đăng nhập 1440px (có `<label>` cố định, ẩn nút OAuth chưa bật) | Quên mật khẩu 375px (hiện hướng dẫn + nút sang `/contact`) | Đăng ký 375px (có `<label>`, gợi ý 6 ký tự, không nút lỗi) |
| :---: | :---: | :---: |
| ![Login Desktop After](./feedback/issue38-login-filled-1440.png) | ![Forgot Password Mobile After](./feedback/issue38-login-forgot-375.png) | ![Register Mobile After](./feedback/issue38-register-filled-375.png) |

---

## 3. Kết quả kiểm thử hồi quy sau khi sửa

Chạy kiểm thử trực tiếp trên bản build production Next.js (`next build` + `next start`):

- **Build Next.js production (`npm --prefix web run build`):** ✅ PASS (`11/11` trang tĩnh).
- **Build Vercel static export (`VERCEL=1 npm --prefix web run build`):** ✅ PASS (`11/11` trang tĩnh trong `web/out/`).
- **Playwright v2 (`web/tests-v2`, 60 ca kiểm thử — auth, session, routes, diary, nutrition, reports, api-ui, ai-food100):** ✅ **60/60 PASS**.
  - Ghi nhận và xử lý thêm 2 điểm tương thích khi chạy hồi quy:
    1. Đồng bộ listener phím `Escape` trên `/login` & `/dangki` trong `web/src/app/providers.jsx` (`NV2-AUTH-012` PASS).
    2. Chỉnh nhãn đơn vị `(kcal)` ở thẻ tổng quan Desktop trong `web/src/app/(protected)/diary/page.jsx` để tránh trùng strict-mode locator `540 kcal` (`NV2-DIARY-004`, `NV2-DIARY-007` PASS).
- **Security Tests (`web/tests-security/auth-security.spec.cjs`, 12 ca kiểm thử):** **11/12 PASS**.
  - Lưu ý ca `NV2-SEC-011` fail do file test hiện có gọi `login` trực tiếp trong `beforeEach` rỗng mà chưa gọi `register(page)` trước (mock `/api/email-auth` của chính file test trả về `401`); hành vi "không ghi nhớ chỉ dùng `sessionStorage`" đã được xác minh **PASS** ở `NV2-SESSION-002` trong `tests-v2` (không sửa file test của QA để giữ nguyên phạm vi công việc).

---

## 4. Góp ý từ nhóm 2 (Remi) — Issue `#100`

- **Nguồn góp ý:** [Issue #100 — Góp ý UI/UX từ nhóm 2 – Remi](https://github.com/Tl4826/Myproject/issues/100) (người gửi: `@quangthong3005-ai`, kiểm thử ngày `29/11/2026` ở `375×812` trên `https://myproject.tl04082006.workers.dev`).
- **Nhánh / Phạm vi xử lý:** `fix/issue-100-remi-mobile-ux` — chỉ chỉnh sửa Frontend (`PublicHeader.jsx`, `AuthForm.jsx`, `data.js`, `contact/page.jsx`) và cập nhật link repo.

| # | Vấn đề nhóm Remi nêu | Quyết định & Thay đổi |
| :-: | :--- | :--- |
| **1** | Link Vercel cũ `404` còn trên mục About của GitHub repo | **Chấp nhận:** cập nhật Website URL của repo sang `https://myproject.tl04082006.workers.dev`. |
| **2** | Header trang `/contact` trên `375px` làm nút "Đăng nhập" rớt dòng 2 | **Chấp nhận & đã sửa** trong `PublicHeader.jsx`: bỏ `flex-wrap`, ẩn dòng phụ logo trên mobile (`hidden sm:block`), gọn padding và `whitespace-nowrap` để toàn bộ header nằm trên 1 hàng ở `375px`. |
| **3** | Biểu tượng dùng emoji (`👤`, `👁️`, `📞`, `📘`, `💻`, `📧`) không đồng nhất giữa HĐH | **Chấp nhận & đã sửa:** thay các emoji trên `PublicHeader.jsx`, `AuthForm.jsx` và `contact/page.jsx` bằng inline SVG đồng nhất (`aria-hidden="true"`). |
| **4** | Form đăng ký: chữ gợi ý màu xám nhạt trên nền kính mờ khó đọc | **Chấp nhận & đã sửa** trong `web/src/lib/data.js`: đổi `glassInput` sang nền tối mờ hơn (`bg-slate-950/35`) và `placeholder-white/85` để tăng độ tương phản. |
| **5** | Lộ dòng chữ tiến độ nội bộ về cấu hình OAuth trên giao diện người dùng | **Chấp nhận & đã sửa** trong `AuthForm.jsx`: xóa câu thông báo tiến độ cấu hình OAuth khỏi màn hình đăng nhập/đăng ký. |
| **6** | Trang Liên hệ chưa có form gửi mail trực tiếp và hiện Zalo/Facebook cá nhân | **Chấp nhận một phần:** gỡ SĐT Zalo và Facebook cá nhân khỏi `contact/page.jsx`, thay email chưa xác minh bằng email thật (`huyvodtrai12345@gmail.com`) kèm kênh GitHub Repository & GitHub liên hệ (`Huysadboy2610`). Phần form gửi email qua SMTP nằm ngoài phạm vi bản nộp cuối kỳ nên giữ nguyên cơ chế soạn & sao chép bản nháp. |

### Kiểm tra bổ sung sau PR #101

- Nhánh `fix/remi-responsive-followup`: chuyển điều hướng công khai sang menu thu gọn dưới 768px, giữ nút Đăng nhập/Vào ứng dụng riêng trên hàng đầu; điều hướng desktop giữ đủ ba liên kết. Menu dùng `details/summary` hỗ trợ bàn phím và đóng khi chọn trang.
- Gỡ liên kết Facebook/Zalo cá nhân còn sót tại cả footer công khai và footer sau đăng nhập; giữ liên kết repository và trang Liên hệ. Form liên hệ tiếp tục chỉ soạn/sao chép bản nháp, không gửi email tự động.
- Đổi nền input auth thành màu slate-900 đục và placeholder slate-300 để tránh phụ thuộc màu gradient phía sau.
- Thêm 10 ca Playwright vào `web/tests-v2/remi-responsive.spec.cjs`: 8 ca header (320, 375, 390, 768px × 2 trạng thái phiên giả lập), 2 ca contrast (login/đăng ký, tối thiểu 4.5:1). Các ca kiểm tra bounding boxes, không tràn ngang, menu bằng bàn phím, liên kết footer và tạo ảnh thực tế tại thư mục test-results-v2.
- Chạy tại thư mục `web`: `npm ci`, `npx playwright install chromium`, `npx playwright test --config=playwright.v2.config.cjs remi-responsive.spec.cjs`.
- **Kết quả thực tế (29/11/2026, commit `a4a09c7`): 10/10 PASS** (16.8 giây). Cả 8 ca header và 2 ca contrast đạt ngưỡng 4.5:1 đều pass, với API/phiên giả lập. Lần chạy trước 8/10 do lỗi regex đọc màu CSS; đã sửa và chạy lại. [GitHub Actions run 46250903183](https://github.com/Tl4826/Myproject/actions/runs/46250903183) · [Playwright screenshots and report](https://github.com/Tl4826/Myproject/actions/runs/46250903183/artifacts/15306251898). Cả 5 workflow PR #102 đều success; PR đã merge vào main tại `d8cd295`. Đây là kiểm thử Chromium trên Next.js trong CI, không phải xác nhận giao diện production sau deploy.

---

## 5. Góp ý nhóm NutriVN gửi sang nhóm khác (Task 5a)

| Nhóm được góp ý | Repo & Liên kết Issue | Trạng thái |
| :--- | :--- | :--- |
| **Nhóm CaRảnh** | [letuanlocc/basic_web — Issue #83](https://github.com/letuanlocc/basic_web/issues/83) | ✅ Đã gửi và nhận phản hồi kèm sửa lỗi từ nhóm CaRảnh |
| **Nhóm 2 — Remi** | [Kaiser-2504/Project_Remi — Issue #76](https://github.com/Kaiser-2504/Project_Remi/issues/76) · [Nội dung & ghi chú](./feedback/REMI_OUTGOING_REVIEW.md) | ✅ Đã gửi ngày 29/11/2026 và nhận phản hồi chấp nhận cả 3 mục (PR `#77` bên Remi) |
