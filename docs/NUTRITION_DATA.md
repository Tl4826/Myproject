# Dữ liệu dinh dưỡng cho 100 nhãn Food100

## Phạm vi

`web/src/lib/data.js` chứa 100 nhãn của model và bảng `NUTRITION` theo cấu trúc:

`[tên hiển thị, kcal, protein_g, carbs_g, fat_g]`

Bản cập nhật này bổ sung các nhãn quốc tế còn thiếu để frontend có thể hiển thị dữ liệu tham khảo cho cả 100 nhãn. Bốn khóa cũ không thuộc vocabulary của model (`phobo`, `comtam`, `buncha`, `spring_rolls`) vẫn được giữ để tương thích với dữ liệu demo/legacy.

## Cảnh báo về độ chính xác và nguồn

- Giá trị là **ước tính theo một khẩu phần tham khảo**, không phải dữ liệu đo từ ảnh.
- 62 mục quốc tế mới là ước tính công thức/khẩu phần phổ biến để hoàn thiện prototype; chưa được đối chiếu từng món với một FDC ID cụ thể hoặc kiểm nghiệm trong phòng thí nghiệm.
- Các giá trị món Việt Nam hiện có cũng cần được đối chiếu theo công thức và khẩu phần thực tế của từng vùng/quán.
- Một ảnh món ăn không cho biết đáng tin cậy khối lượng, lượng dầu, đường, nước sốt hoặc thành phần bên trong. Người dùng cần hiểu đây là số tham khảo, không phải phép đo chính xác hay tư vấn y khoa.

Nguồn dữ liệu chính thức nên dùng khi nhóm xác minh và hiệu chỉnh từng món:
- [USDA FoodData Central](https://fdc.nal.usda.gov/): dữ liệu thành phần thực phẩm, có API và các bộ dữ liệu tải xuống. USDA công bố dữ liệu FoodData Central theo giấy phép CC0 1.0; trích dẫn USDA FoodData Central khi tái sử dụng.
- [FAO/INFOODS — Food composition tables for Vietnam](https://www.fao.org/infoods/infoods/tables-and-databases/vietnam/en/): danh mục các bảng thành phần thực phẩm Việt Nam.
- [Vietnamese Food Composition Table (2017), FAO](https://www.fao.org/food-composition/tables-and-databases/detail/%28viet-nam--2017%29-vietnamese-food-composition-table/en).

Các liên kết trên là nguồn tham chiếu để kiểm chứng tiếp, **không có nghĩa toàn bộ 62 giá trị mới đã được trích xuất trực tiếp từ các bảng đó**.

## Kiểm thử độ phủ

Chạy:

```bash
npm --prefix web run test:nutrition
```

Kiểm thử xác nhận:
- Có đúng 100 nhãn duy nhất.
- Mỗi nhãn đều có một mục dinh dưỡng.
- Tên hiển thị không rỗng.
- Kcal, protein, carbs và fat đều là số hữu hạn, không âm.

Workflow Food100 staging chạy kiểm tra này trước bước build frontend.
