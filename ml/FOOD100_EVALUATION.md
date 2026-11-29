# Food100 — kiểm chứng mô hình

## Kết quả đã ghi nhận và giới hạn bằng chứng

README của repository ghi lại kết quả từ lần chạy Colab trước đó:

| Chỉ số | Kết quả được ghi nhận | Trạng thái bằng chứng |
|---|---:|---|
| Held-out test accuracy | khoảng 83,83% | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |
| Held-out macro-F1 | khoảng 0,839 | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |
| Số ảnh test | 22.540 | Ghi nhận từ lần chạy Colab; chưa tái xác minh trong PR này |

Các file gốc `test_metrics.json`, `per_class_report.json` và confusion matrix từ lần chạy đó hiện chưa nằm trong thư mục model đã commit. Không trình bày các con số trên như kết quả CI mới chạy.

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
