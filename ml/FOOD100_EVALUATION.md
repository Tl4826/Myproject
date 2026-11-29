# Food100 — kiểm chứng mô hình

## Kết quả đã ghi nhận và giới hạn bằng chứng

Kết quả từ lần chạy Colab được đối chiếu với confusion matrix gốc trên Drive.

| Chỉ số | Kết quả được ghi nhận | Trạng thái bằng chứng |
|---|---:|---|
| Held-out test accuracy | 83,83% | 18.895 dự đoán đúng trên 22.540 ảnh |
| Held-out macro-F1 | 0,83899 | Trung bình F1 của 100 lớp từ confusion matrix |
| Số ảnh test | 22.540 | Tổng số phần tử của confusion matrix 100 × 100 |

Số liệu tính lại từ ma trận khớp với kết quả Colab đã lưu. Mức xác minh ở đây là đối chiếu artifact của lần chạy trước. [Chỉ số held-out gốc](models_food100/evaluation/test_metrics.json).

## Pilot trên 124 ảnh của nhóm · 29/11/2026

Đã chạy lại 124 ảnh JPEG của nhóm bằng ONNX Runtime 1.32.0 với `CPUExecutionProvider`. Model Food100 ghép từ các shard trong repo có SHA-256 `9f6959570e714c4c5196b5988c66255248f8d40739ede7ff3be9338ee3b48c24`. Kết quả khớp lần chạy OpenCV DNN 4.13.0 về số dự đoán đúng theo lớp và các cặp nhầm Top-1. [Báo cáo ONNX Runtime](models_food100/evaluation/real_photo_summary_onnx_2026-11-29.json) · [Báo cáo OpenCV DNN](models_food100/evaluation/real_photo_summary_2026-11-29.json).

| Nhãn theo thư mục Drive | Số ảnh | Top-1 đúng | Top-3 đúng |
|---|---:|---:|---:|
| Banh beo | 16 | 15 | 15 |
| Banh khot | 15 | 14 | 15 |
| Bun thit nuong | 17 | 16 | 17 |
| Com tam | 43 | 40 | 41 |
| Pho | 33 | 30 | 33 |
| Tổng | 124 | 115 | 121 |

- Top-1 đạt **92,74%**, Top-3 đạt **97,58%**. Trung bình theo lớp lần lượt là **93,03%** và **97,82%**.
- Tất cả 124 ảnh đều xử lý được và có SHA-256 khác nhau trong lần chạy ONNX Runtime. Báo cáo OpenCV ghi nhận 25 bản sao cục bộ đã được bỏ qua trong lần tải trước.
- `POST /api/predict` qua lớp ASGI dùng để deploy Vercel trả HTTP 200 cho 124/124 ảnh khi kiểm thử local. Số dự đoán đúng theo lớp khớp với script. API gắn cờ 12 dự đoán cần xem lại theo ngưỡng mặc định, trong đó 4 dự đoán có chênh Top-2 dưới 0,1.
- Pilot bao phủ **5/100 lớp**. Nhãn lấy theo tên thư mục Drive. Độ chính xác của nhãn và mức trùng lặp với dữ liệu huấn luyện vẫn cần đối chiếu độc lập. Kết quả áp dụng cho tập ảnh này.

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
  --out evaluation-results/food100-aggregate \
  --aggregate-only
```

`summary.json` ở chế độ tổng hợp ghi phiên bản runtime, checksum model, số dự đoán đúng, độ phủ lớp và các cặp dễ nhầm. Chế độ mặc định cũng xuất `predictions.csv` theo từng ảnh cho kiểm tra nội bộ.

Để đánh giá toàn bộ mô hình, cần có ảnh gắn nhãn cho đủ 100 lớp. Tập ảnh ít hoặc mất cân bằng chỉ là pilot, không đại diện cho độ chính xác chung. Nên đa dạng góc chụp, ánh sáng, dụng cụ đựng và thiết bị chụp; chỉ dùng ảnh được phép sử dụng, không chứa khuôn mặt hay thông tin cá nhân.

## Giới hạn mô hình hiện tại

- Đây là bộ phân loại closed-set 100 lớp: ảnh đầu vào vẫn được xếp hạng trong các lớp đã học. Top-3 không phải cơ chế xác nhận ảnh chắc chắn là thực phẩm.
- Confidence softmax không phải xác suất hiệu chuẩn và không tự chứng minh ảnh ngoài tập dữ liệu là hợp lệ.
- Mô hình nhận diện tên món; không đo khối lượng, khẩu phần, nguyên liệu hay lượng dầu/sốt trong ảnh.
- Kcal và macro ở frontend là ước tính theo khẩu phần tham khảo; không được mô tả là phép đo dinh dưỡng trực tiếp từ ảnh.

## CI

Workflow `.github/workflows/food100-staging.yml` kiểm tra checksum/ONNX, Food100 API, Food50 fallback, xử lý độ mơ hồ, độ phủ dinh dưỡng 100 nhãn và build web. CI này không thay thế đánh giá ảnh thực tế có nhãn.
