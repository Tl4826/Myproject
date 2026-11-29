# Food100 — kiểm chứng mô hình

## Kết quả đã ghi nhận và giới hạn bằng chứng

README của repository ghi lại kết quả từ lần chạy Colab trước đó:

| Chỉ số | Kết quả được ghi nhận | Trạng thái bằng chứng |
|---|---:|---|
| Held-out test accuracy | khoảng 83,83% | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |
| Held-out macro-F1 | khoảng 0,839 | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |
| Số ảnh test | 22.540 | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |

File [test_metrics.json](models_food100/evaluation/test_metrics.json) đã có trong repository. Đã đọc lại confusion matrix gốc từ Drive: kích thước 100 × 100, tổng 22.540 ảnh, 18.895 dự đoán đúng (83,83%), khớp test accuracy đã ghi nhận. File per-class report gốc cũng có trong Drive. Đây là đối chiếu artifact đã lưu, không phải lần chạy lại toàn bộ held-out test.

## Pilot 124 ảnh ngoài thư mục huấn luyện — 29/11/2026

Đã chạy inference trên ONNX Food100 tải từ Drive, SHA-256 trùng với artifact trong repository: `9f6959570e714c4c5196b5988c66255248f8d40739ede7ff3be9338ee3b48c24`. Môi trường chạy thiếu ONNX Runtime nên dùng OpenCV DNN 4.13.0 CPU với cùng preprocessing: EXIF transpose, RGB, resize cạnh ngắn 256, center crop 224, ImageNet mean/std, NCHW float32, softmax và Top 3. Đầu ra đủ 100 logits.

| Nhãn theo thư mục Drive | Số ảnh | Top-1 đúng | Top-3 đúng |
|---|---:|---:|---:|
| Banh beo | 16 | 15 | 15 |
| Banh khot | 15 | 14 | 15 |
| Bun thit nuong | 17 | 16 | 17 |
| Com tam | 43 | 40 | 41 |
| Pho | 33 | 30 | 33 |
| Tổng | 124 | 115 | 121 |

- Top-1: 92,74%; Top-3: 97,58%.
- Balanced Top-1: 93,03%; balanced Top-3: 97,82%.
- 0 ảnh lỗi; 25 bản sao do quá trình tải cục bộ lặp lại đã bỏ qua theo SHA-256. Không đếm lặp trong 124 ảnh.
- 12 kết quả có điểm Top-1 dưới 0,5 hoặc chênh Top-2 dưới 0,1.
- Tập ảnh chỉ bao phủ 5/100 lớp. Nhãn là tên thư mục; chưa xác minh độc lập nội dung nhãn hoặc sự trùng lặp với dataset huấn luyện. Không suy rộng thành độ chính xác toàn bộ Food100.
- Không tự nhận đã xác nhận khả năng phát hiện ảnh không phải thực phẩm. Runtime khác Production, chưa đối chiếu từng logits với ONNX Runtime.

[Báo cáo JSON tổng hợp](models_food100/evaluation/real_photo_summary_2026-11-29.json). Không commit ảnh gốc hoặc tên file cá nhân. Khi cần nghiệm thu runtime Production, chạy lại bằng `ml/evaluate_real_photos.py` trong Colab với ONNX Runtime và cùng 124 ảnh.

## Đánh giá trên ảnh thực tế

Repository đã có script `ml/evaluate_real_photos.py`, hỗ trợ cả Food50 và Food100. Script dùng đúng preprocessing của model, ghi Top-1, Top-3, accuracy theo từng lớp và các cặp dễ nhầm.

Chuẩn bị thư mục ảnh riêng trên máy cá nhân (không commit ảnh riêng tư):

```text
photos-food100/
  pizza/
    001.jpg
    002.jpg
  Banh beo/
    001.jpg
  Banh bot loc/
    001.jpg
```

Tên thư mục phải trùng chính xác với nhãn trong `ml/models_food100/classes.json`. Mỗi ảnh phải được người đánh giá gán nhãn đúng; không dùng lại ảnh train/validation/test.

Chạy từ thư mục gốc:

```bash
python -m pip install -r requirements.txt
python ml/evaluate_real_photos.py \
  --model-dir ml/models_food100 \
  --photos /path/to/photos-food100 \
  --out evaluation-results/food100-real
```

Kết quả:
- `summary.json`: Top-1, Top-3, số lớp có ảnh, accuracy theo lớp và các cặp dễ nhầm.
- `predictions.csv`: nhãn thật, nhãn dự đoán, confidence và Top 3 cho từng ảnh.

Để đánh giá toàn bộ mô hình, cần có ảnh gắn nhãn cho đủ 100 lớp. Tập ảnh ít hoặc mất cân bằng chỉ là pilot, không đại diện cho độ chính xác chung. Nên đa dạng góc chụp, ánh sáng, dụng cụ đựng và thiết bị chụp; chỉ dùng ảnh được phép sử dụng, không chứa khuôn mặt hay thông tin cá nhân.

## Giới hạn mô hình hiện tại

- Đây là bộ phân loại closed-set 100 lớp: ảnh đầu vào vẫn được xếp hạng trong các lớp đã học. Top-3 không phải cơ chế xác nhận ảnh chắc chắn là thực phẩm.
- Confidence softmax không phải xác suất hiệu chuẩn và không tự chứng minh ảnh ngoài tập dữ liệu là hợp lệ.
- Mô hình nhận diện tên món; không đo khối lượng, khẩu phần, nguyên liệu hay lượng dầu/sốt trong ảnh.
- Kcal và macro ở frontend là ước tính theo khẩu phần tham khảo; không được mô tả là phép đo dinh dưỡng trực tiếp từ ảnh.

## CI

Workflow `.github/workflows/food100-staging.yml` kiểm tra checksum/ONNX, Food100 API, Food50 fallback, xử lý độ mơ hồ, độ phủ dinh dưỡng 100 nhãn và build web. CI này không thay thế đánh giá ảnh thực tế có nhãn.
