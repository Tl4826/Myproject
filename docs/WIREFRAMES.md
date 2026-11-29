# NutriVN — Wireframe và đối chiếu giao diện

Bộ wireframe được dựng lại sau buổi chấm thử để minh họa cấu trúc trang và luồng sử dụng. Sáu trang chính dựa trên commit được chấm `5aa63d4`. Hai màn hình xác thực bổ sung dựa trên giao diện đăng nhập và đăng ký trong repo.

## Các trang chính

![Wireframe sáu trang chính của NutriVN](wireframes/main-routes.svg)

## Đăng nhập và đăng ký

![Wireframe đăng nhập và đăng ký của NutriVN trên desktop và điện thoại](wireframes/auth-routes.svg)

## Đối chiếu với giao diện đã triển khai

| Route | Bố cục và thao tác có thể đối chiếu | Mã nguồn | Ảnh kiểm thử có trong repo |
|---|---|---|---|
| `/` | Tiêu đề giới thiệu, nút đăng ký và nút đăng nhập. Nội dung và ảnh giới thiệu xếp dọc trên điện thoại. | [Trang chủ](../web/src/app/(guest)/page.jsx) | [375 px](responsive/landing-375.png) · [768 px](responsive/landing-768.png) · [1440 px](responsive/landing-1440.png) |
| `/login` | Thẻ giữa màn hình, trường email và mật khẩu, ghi nhớ, trợ giúp khi quên mật khẩu và nút chuyển sang đăng ký. | [Trang đăng nhập](../web/src/app/(guest)/login/page.jsx) · [Biểu mẫu](../web/src/components/AuthForm.jsx) | [375 px, trợ giúp](feedback/issue38-login-forgot-375.png) · [768 px](responsive/login-768.png) · [1440 px, đã nhập](feedback/issue38-login-filled-1440.png) |
| `/dangki` | Dùng cùng bố cục với đăng nhập, thêm trường họ tên và đổi hành động chính thành tạo tài khoản. | [Trang đăng ký](../web/src/app/(guest)/dangki/page.jsx) · [Biểu mẫu](../web/src/components/AuthForm.jsx) | [375 px, đã nhập](feedback/issue38-register-filled-375.png) · [768 px](responsive/dangki-768.png) · [1440 px](responsive/dangki-1440.png) |
| `/home` | Hướng dẫn, chụp hoặc tải ảnh, kết quả nhận diện và chọn món. Bố cục desktop đặt khu vực quét cạnh phần tổng quan. | [Quét món](../web/src/app/(protected)/home/page.jsx) | [375 px](responsive/home-375.png) · [768 px](responsive/home-768.png) · [1440 px](responsive/home-1440.png) |
| `/diary` | Tổng quan hôm nay và danh sách món có thao tác chỉnh sửa, xóa. Trên điện thoại, hai vùng xếp dọc. | [Nhật ký](../web/src/app/(protected)/diary/page.jsx) | [375 px](responsive/diary-375.png) · [768 px](responsive/diary-768.png) · [1440 px](responsive/diary-1440.png) |
| `/baocao` | Biểu đồ bảy ngày, nút lưu và lịch sử báo cáo. Bố cục desktop và mobile dùng cùng thứ tự thao tác. | [Báo cáo](../web/src/app/(protected)/baocao/page.jsx) | [375 px](responsive/baocao-375.png) · [768 px](responsive/baocao-768.png) · [1440 px](responsive/baocao-1440.png) |
| `/about` | Giới thiệu dự án, giá trị cốt lõi, ba bước sử dụng và các thành viên. | [Giới thiệu](../web/src/app/about/page.jsx) | [375 px](responsive/about-375.png) · [768 px](responsive/about-768.png) · [1440 px](responsive/about-1440.png) |
| `/contact` | Thông tin liên hệ và biểu mẫu soạn bản nháp. Trên điện thoại, phần thông tin đứng trên biểu mẫu. | [Liên hệ](../web/src/app/contact/page.jsx) · [Biểu mẫu](../web/src/components/ContactForm.jsx) | [375 px](responsive/contact-375.png) · [768 px](responsive/contact-768.png) · [1440 px](responsive/contact-1440.png) |

Bảng dùng ảnh kiểm thử đã lưu và ảnh xác thực bổ sung từ Chromium trên bản Next.js runtime cục bộ. Các ảnh xác thực bổ sung hiển thị biểu mẫu trống. Wireframe minh họa vùng nội dung chính. [Báo cáo responsive](RESPONSIVE_REPORT.md) ghi chi tiết cấu hình chạy và các ảnh kiểm thử. [Issue #95](https://github.com/Tl4826/Myproject/issues/95) theo dõi bản Figma và ảnh xuất do nhóm thiết kế.
