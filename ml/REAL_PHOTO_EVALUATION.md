# Food50 / Food100 — đánh giá ảnh thực tế

Công cụ ml/evaluate_real_photos.py đánh giá model ONNX bằng ảnh **được gắn nhãn thủ công và độc lập**. Không dùng lại ảnh huấn luyện/validation/test để báo cáo chất lượng ngoài thực tế.

## Chuẩn bị ảnh

Tạo thư mục riêng **ngoài Git** (không commit ảnh cá nhân). Mỗi thư mục con phải trùng chính xác một nhãn trong classes.json của model đang đánh giá:

    photos/
      Banh cuon/
        001.jpg
        002.jpg
      Com tam/
        001.jpg
      Pho/
        001.jpg

- Food100: dùng ml/models_food100/classes.json; thu thập ảnh cho đủ 100 nhãn. Nên bắt đầu với 5–10 ảnh độc lập mỗi nhãn (khoảng 500–1.000 ảnh).
- Food50 fallback: dùng ml/models/classes.json; cần ảnh cho đủ 50 nhãn.
- Dùng ảnh được phép sử dụng, ưu tiên ảnh chụp điện thoại với nhiều góc, ánh sáng và nền khác nhau. Tránh ảnh trùng lặp, ảnh lấy từ tập train/test và ảnh chứa thông tin cá nhân.
- Nếu chỉ có ảnh của một vài món, công cụ vẫn báo cáo theo các lớp đã có ảnh nhưng **không được gọi đó là độ chính xác đầy đủ của model 50/100 lớp**.

## Chạy từ thư mục gốc repository

Đánh giá Food100:

    python -m pip install -r requirements.txt
    python ml/assemble_food100.py
    python ml/evaluate_real_photos.py --photos /path/to/photos --out evaluation-results --model-dir ml/models_food100

Đánh giá Food50 fallback:

    python ml/evaluate_real_photos.py --photos /path/to/photos --out evaluation-results-food50 --model-dir ml/models

Kết quả:
- summary.json: Top-1/Top-3 theo ảnh, balanced Top-1/Top-3 (trung bình theo lớp), số lớp có ảnh, lớp còn thiếu và các cặp dễ nhầm.
- predictions.csv: từng ảnh, nhãn thật, nhãn dự đoán, điểm softmax và Top 3.
- Ảnh lỗi được ghi vào skipped_files; ảnh không được sao chép vào báo cáo.

balanced_top1_accuracy giúp tránh để lớp có nhiều ảnh lấn át lớp ít ảnh. Chỉ báo cáo balanced score trên các lớp thực sự có ảnh, đồng thời luôn ghi rõ class_coverage và missing_classes.

## Chạy trực tiếp từ Google Colab với Google Drive

**Quan trọng:** xác thực Google Colab yêu cầu IPython kernel. Không chạy script bằng !python nếu cần hộp thoại xác thực Drive. Trong ô code Colab, sau khi clone repo và cài dependencies, chạy:

    %cd /content/Myproject
    %run ml/evaluate_drive_photos.py

Runner chỉ đọc Drive và tải ảnh tạm vào Colab; không xóa hoặc sửa file Drive. Danh sách SOURCE_FOLDERS trong ml/evaluate_drive_photos.py hiện chỉ ánh xạ các thư mục đã biết (Com tam, Pho); thư mục buncha đang không được tính vì chưa có nhãn tương ứng đã xác minh trong model. Muốn đánh giá thêm món, cần bổ sung folder ID và **nhãn chính xác có trong classes.json**. Số lớp thực tế được in ra; chỉ đủ 100 lớp mới có thể xem là đánh giá bao phủ Food100.

## Giới hạn khi diễn giải

- Số liệu held-out test từ dataset huấn luyện không thay thế đánh giá ảnh điện thoại mới.
- do_tin_cay là điểm softmax chưa được hiệu chuẩn, không phải xác suất đúng đã được kiểm chứng.
- Model phân loại đóng: luôn chọn một nhãn trong danh sách hỗ trợ và hiện chưa có bộ phát hiện món ngoài danh sách. Ảnh không phải món ăn hoặc món không thuộc 50/100 nhãn có thể bị gán nhầm.
- Một ảnh chỉ cho biết nhãn món ăn; model không đo được khối lượng, khẩu phần, kcal thực tế hoặc protein thực tế.
- Kết quả chỉ đại diện cho ảnh đã cung cấp. Không chia sẻ file report có tên ảnh chứa thông tin cá nhân.
