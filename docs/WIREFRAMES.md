# NutriVN – Tài liệu Wireframe và đối chiếu tiêu chí đánh giá

**Ngày cập nhật:** 29/11/2026
**Dự án:** NutriVN – Ứng dụng nhận diện món ăn và theo dõi dinh dưỡng
**Phiên bản mã nguồn tham chiếu:** `main` tại commit `5aa63d4`

## 1. Giới thiệu

Tài liệu này tổng hợp các bản thiết kế wireframe của dự án NutriVN và đối chiếu chúng với các trang giao diện đã triển khai.

Mục đích của tài liệu:

- Cung cấp cái nhìn tổng quan về cấu trúc giao diện người dùng.
- Minh họa cách bố trí các thành phần chính trên từng trang.
- Hỗ trợ đánh giá tính nhất quán giữa wireframe và giao diện thực tế.
- Đối chiếu thiết kế với mã nguồn Next.js.
- Cung cấp đường dẫn đến các hình ảnh minh chứng giao diện responsive.

**Lưu ý về thời điểm thực hiện:** Các wireframe có độ chi tiết thấp được bổ sung sau đợt đánh giá thử, không phải bằng chứng cho thấy hoạt động thiết kế đã hoàn thành trước giai đoạn lập trình. Nhóm cần bổ sung các bản thiết kế gốc trước thời điểm triển khai nếu có.

## 2. Tổng quan Wireframe

Dưới đây là sơ đồ wireframe tổng hợp của sáu trang chính trong ứng dụng NutriVN:

![Sơ đồ Wireframe của sáu trang chính](wireframes/main-routes.svg)

Các wireframe tập trung thể hiện:

- Cấu trúc tổng thể của từng trang.
- Vị trí các thành phần giao diện chính.
- Khu vực hiển thị nội dung.
- Các thành phần điều hướng.
- Cách tổ chức và phân nhóm thông tin.

Wireframe thể hiện bố cục ở mức khái quát, không mô tả chính xác toàn bộ màu sắc, kiểu chữ, thứ tự chi tiết hoặc kích thước giao diện tại từng điểm ngắt responsive.

## 3. Thiết kế Wireframe trên Figma

### 3.1. Đường dẫn thiết kế

**Figma:** [Xem bản thiết kế Wireframe NutriVN trên Figma](https://www.figma.com/design/cZsRVbZBavni4SDBq9lzk3/NutriVN-%E2%80%94-Wireframes--Myproject-?node-id=0-1&t=1ADWbXYmnqqZvB6m-1)

File Figma được sử dụng làm tài liệu tham khảo trực quan để xem xét cấu trúc giao diện và hỗ trợ quá trình đánh giá thiết kế của dự án.

### 3.2. Các giao diện cần đối chiếu

Những giao diện chính của ứng dụng NutriVN bao gồm:

1. **Trang giới thiệu (Landing Page):** Giới thiệu ứng dụng và các chức năng nổi bật.
2. **Trang đăng nhập và đăng ký (Login / Register):** Cung cấp giao diện xác thực người dùng.
3. **Trang chủ và nhận diện món ăn (Home / AI Food Recognition):** Cho phép người dùng sử dụng chức năng nhận diện món ăn bằng hình ảnh.
4. **Trang nhật ký dinh dưỡng (Food Diary):** Hiển thị và quản lý thông tin các bữa ăn.
5. **Trang báo cáo dinh dưỡng (Nutrition Reports):** Tổng hợp thông tin và hỗ trợ theo dõi chế độ dinh dưỡng.
6. **Các trang bổ trợ (Supporting Pages):** Bao gồm giới thiệu, liên hệ và các giao diện khác của ứng dụng.

Danh sách trên mô tả các giao diện cần đối chiếu của dự án. Phạm vi màn hình thực tế trong file Figma cần được kiểm tra trực tiếp trước khi xác nhận thiết kế đã bao phủ đầy đủ.

### 3.3. Mục đích sử dụng Figma

File Figma được bổ sung nhằm:

- Hỗ trợ xem xét và trao đổi về thiết kế giao diện.
- Minh họa cách sắp xếp các thành phần trong ứng dụng.
- Hỗ trợ đánh giá trải nghiệm người dùng (UX).
- Đối chiếu cấu trúc giao diện với phần frontend đã triển khai.
- Hỗ trợ xem xét bố cục trên thiết bị máy tính và điện thoại, nếu có đầy đủ các phiên bản thiết kế tương ứng.

### 3.4. Ghi chú về nguồn gốc thiết kế

File Figma được đính kèm như một tài liệu thiết kế tham khảo.

Ngày tạo, người thực hiện và lịch sử đóng góp cần được ghi nhận chính xác. Việc đưa file Figma vào repository không chứng minh rằng toàn bộ thiết kế đã được hoàn thành trước khi phát triển ứng dụng hoặc do một cá nhân trực tiếp thực hiện.

### 3.5. Hình ảnh Wireframe xuất từ Figma

Các hình ảnh dưới đây được xuất trực tiếp từ file Figma
của dự án NutriVN, phục vụ việc tham khảo và đối chiếu
với giao diện đã triển khai.

Bộ ảnh bao gồm các thiết kế Desktop và Mobile tương ứng
với những Frame thực tế có trong file Figma.

**Nguồn thiết kế:**
[Xem Figma NutriVN](https://www.figma.com/design/cZsRVbZBavni4SDBq9lzk3/NutriVN-%E2%80%94-Wireframes--Myproject-?node-id=0-1)

**Thư mục hình ảnh:**
[docs/wireframes](wireframes/)

#### Hình ảnh Wireframe

#### Trang đăng ký

![Wireframe trang đăng ký](wireframes/dangki.png)

#### Mobile · M01 · Landing Page

![Wireframe Mobile · M01 · Landing Page](wireframes/Mobile%20%C2%B7%20M01%20%C2%B7%20Landing%20Page.png)

#### Mobile · M02 · Đăng nhập

![Wireframe Mobile · M02 · Đăng nhập](wireframes/Mobile%20%C2%B7%20M02%20%C2%B7%20%C4%90%C4%83ng%20nh%E1%BA%ADp.png)

#### Mobile · M03 · Home AI Scan

![Wireframe Mobile · M03 · Home AI Scan](wireframes/Mobile%20%C2%B7%20M03%20%C2%B7%20Home%20AI%20Scan.png)

#### Mobile · M04 · Nhật ký bữa ăn

![Wireframe Mobile · M04 · Nhật ký bữa ăn](wireframes/Mobile%20%C2%B7%20M04%20%C2%B7%20Nh%E1%BA%ADt%20k%C3%BD%20b%E1%BB%AFa%20%C4%83n.png)

#### Mobile · M05 · Báo cáo 7 ngày

![Wireframe Mobile · M05 · Báo cáo 7 ngày](wireframes/Mobile%20%C2%B7%20M05%20%C2%B7%20B%C3%A1o%20c%C3%A1o%207%20ng%C3%A0y.png)

#### Mobile Wireframes Header

![Wireframe Mobile Wireframes Header](wireframes/Mobile%20Wireframes%20Header.png)

#### NutriVN · Sitemap & Wireframe Overview

![Wireframe NutriVN · Sitemap & Wireframe Overview](wireframes/NutriVN%20%C2%B7%20Sitemap%20%26%20Wireframe%20Overview.png)

#### Screen · 01 · Landing Page

![Wireframe Screen · 01 · Landing Page](wireframes/Screen%20%C2%B7%2001%20%C2%B7%20Landing%20Page.png)

#### Screen · 03 · About Page (Giới thiệu)

![Wireframe Screen · 03 · About Page (Giới thiệu)](wireframes/Screen%20%C2%B7%2003%20%C2%B7%20About%20Page%20(Gi%E1%BB%9Bi%20thi%E1%BB%87u).png)

#### Screen · 04 · Contact Page (Liên hệ)

![Wireframe Screen · 04 · Contact Page (Liên hệ)](wireframes/Screen%20%C2%B7%2004%20%C2%B7%20Contact%20Page%20(Li%C3%AAn%20h%E1%BB%87).png)

#### Screen · 05 · Home — AI Food Scan & Daily Plan

![Wireframe Screen · 05 · Home — AI Food Scan & Daily Plan](wireframes/Screen%20%C2%B7%2005%20%C2%B7%20Home%20%E2%80%94%20AI%20Food%20Scan%20%26%20Daily%20Plan.png)

#### Screen · 06 · Diary — Nhật ký bữa ăn

![Wireframe Screen · 06 · Diary — Nhật ký bữa ăn](wireframes/Screen%20%C2%B7%2006%20%C2%B7%20Diary%20%E2%80%94%20Nh%E1%BA%ADt%20k%C3%BD%20b%E1%BB%AFa%20%C4%83n.png)

#### Screen · 07 · Reports — Báo cáo 7 ngày

![Wireframe Screen · 07 · Reports — Báo cáo 7 ngày](wireframes/Screen%20%C2%B7%2007%20%C2%B7%20Reports%20%E2%80%94%20B%C3%A1o%20c%C3%A1o%207%20ng%C3%A0y.png)

#### Screen · 08 · Modals (OnboardModal BMI & CameraCapture)

![Wireframe Screen · 08 · Modals (OnboardModal BMI & CameraCapture)](wireframes/Screen%20%C2%B7%2008%20%C2%B7%20Modals%20(OnboardModal%20BMI%20%26%20CameraCapture).png)


## 4. Đối chiếu Wireframe với giao diện đã triển khai

Bảng dưới đây liên kết các trang chính của NutriVN với mã nguồn Next.js và hình ảnh minh chứng responsive đã có trong repository.

| Trang | Mã nguồn giao diện | Minh chứng responsive |
|---|---|---|
| Trang giới thiệu `/` | [Landing Page](../web/src/app/(guest)/page.jsx) | [375px](responsive/landing-375.png) · [1440px](responsive/landing-1440.png) |
| Trang chủ `/home` | [AI Food Recognition](../web/src/app/(protected)/home/page.jsx) | [375px](responsive/home-375.png) · [1440px](responsive/home-1440.png) |
| Nhật ký `/diary` | [Food Diary](../web/src/app/(protected)/diary/page.jsx) | [375px](responsive/diary-375.png) · [1440px](responsive/diary-1440.png) |
| Báo cáo `/baocao` | [Nutrition Reports](../web/src/app/(protected)/baocao/page.jsx) | [375px](responsive/baocao-375.png) · [1440px](responsive/baocao-1440.png) |
| Giới thiệu `/about` | [About Page](../web/src/app/about/page.jsx) | [375px](responsive/about-375.png) · [1440px](responsive/about-1440.png) |
| Liên hệ `/contact` | [Contact Page](../web/src/app/contact/page.jsx) | [375px](responsive/contact-375.png) · [1440px](responsive/contact-1440.png) |

### 4.1. Mục đích đối chiếu

Việc đối chiếu được thực hiện nhằm:

- Xác định các khu vực chức năng chính của từng trang.
- Kiểm tra sự tương đồng giữa bố cục wireframe và giao diện thực tế.
- Xem xét cách tổ chức nội dung và điều hướng.
- Phát hiện những điểm khác biệt giữa tài liệu thiết kế và phần triển khai.
- Ghi nhận các vấn đề cần điều chỉnh hoặc giải thích.

### 4.2. Giới hạn của tài liệu

Các wireframe chỉ mô tả cấu trúc giao diện ở mức tổng quan.

Sự tương đồng giữa wireframe và phần mềm thực tế cần được xác minh bằng cách xem xét từng màn hình. Không nên kết luận giao diện đã tuân thủ đầy đủ thiết kế khi chưa thực hiện đối chiếu thực tế.

## 5. Minh chứng giao diện Responsive

Dự án NutriVN có các hình ảnh minh chứng giao diện responsive được lưu trong repository.

Các kích thước màn hình được đề cập trong báo cáo gồm:

| Kích thước | Loại thiết bị |
|---|---|
| 375px | Điện thoại |
| 768px | Máy tính bảng |
| 1440px | Máy tính để bàn |

**Tài liệu tham khảo:** [Báo cáo kiểm tra Responsive](RESPONSIVE_REPORT.md)

Các ảnh chụp màn hình được dẫn chiếu trong tài liệu là minh chứng đã có trong repository, không phải kết quả của các bài kiểm thử mới được thực hiện khi cập nhật tài liệu này.

## 6. Công việc còn lại

### 6.1. Rà soát và bổ sung tài liệu thiết kế

- Kiểm tra nội dung wireframe với các thành viên trong nhóm.
- Xác nhận phạm vi các màn hình thực tế trong file Figma.
- Bổ sung các bản thiết kế gốc nếu có.
- Ghi nhận chính xác ngày thực hiện và người đóng góp.
- Đối chiếu wireframe với giao diện NutriVN hiện tại.

### 6.2. Kiểm tra Lighthouse

- Chạy quy trình kiểm thử Lighthouse đã được cập nhật.
- Xác minh kết quả HTML và JSON cho trang `/home`.
- Kiểm tra đường dẫn, điểm đánh giá và các file minh chứng.
- Phân biệt kết quả sử dụng Mock API với kết quả trên môi trường production.

### 6.3. Cập nhật kế hoạch dự án

- Rà soát các mốc thời gian của dự án.
- Cập nhật deadline theo tiến độ thực tế.
- Đối chiếu lịch sử Issue và Commit trên GitHub.
- Không thay đổi ngày thực hiện hoặc tạo ra những cuộc họp không có thật trong lịch sử dự án.

### 6.4. Đánh giá chéo giữa các nhóm

- Thực hiện đánh giá có nội dung cụ thể đối với dự án thực tế của một nhóm khác.
- Ghi nhận nhận xét và phản hồi thực tế.
- Lưu lại minh chứng của quá trình đánh giá chéo.

### 6.5. Rà soát các thay đổi kỹ thuật

Những thay đổi liên quan đến các thành phần sau cần được xem xét riêng biệt:

- Cơ sở dữ liệu.
- Quá trình chuyển đổi hoặc cập nhật môi trường thực thi Next.js.
- Hệ thống giám sát và quan sát hoạt động (Observability).

Các thay đổi này cần được kiểm tra độc lập nhằm hạn chế nguy cơ ảnh hưởng đến môi trường triển khai hiện tại.

## 7. Kết luận

Tài liệu Wireframe NutriVN cung cấp thông tin tổng quan về cấu trúc giao diện và các đường dẫn đối chiếu với hệ thống đã triển khai.

Việc bổ sung Figma giúp nhóm có thêm tài liệu thiết kế trực quan để phục vụ quá trình xem xét, đánh giá và hoàn thiện giao diện.

Để đảm bảo tính chính xác của hồ sơ dự án, nhóm cần tiếp tục kiểm tra nội dung Figma, xác nhận nguồn gốc thiết kế và ghi nhận những khác biệt giữa wireframe với giao diện thực tế.

**Tài liệu liên quan:**

- [Figma Wireframe NutriVN](https://www.figma.com/design/cZsRVbZBavni4SDBq9lzk3/NutriVN-%E2%80%94-Wireframes--Myproject-?node-id=0-1&t=1ADWbXYmnqqZvB6m-1)
- [Báo cáo Responsive](RESPONSIVE_REPORT.md)
- [Sơ đồ Wireframe tổng hợp](wireframes/main-routes.svg)