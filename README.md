# PDF Downloader

Extension nhỏ gọn giúp chuẩn bị tài liệu từ **Studocu** và **Scribd** để lưu thành PDF ngay trong trình duyệt.

[English version](README_en.md)

## Tổng quan

PDF Downloader tập trung vào một việc duy nhất: làm cho trang tài liệu dễ in hơn. Extension không tạo file PDF trực tiếp trên server, mà xử lý nội dung đang hiển thị trong trình duyệt, dọn bớt các phần gây nhiễu rồi mở hộp thoại in để bạn chọn **Save as PDF**.

Hiện tại extension hỗ trợ hai nền tảng:

- **Studocu**: hỗ trợ dọn giao diện, bypass một số lớp mờ/watermark và dựng lại trang tài liệu để in.
- **Scribd**: tự chuyển sang trang embed, tải các trang bằng cách cuộn, dọn toolbar rồi mở hộp thoại in.

## Tính năng

### Studocu

- **Dọn lớp hiển thị gây nhiễu:** Ẩn overlay, paywall, watermark và các thành phần chặn nội dung thường gặp.
- **Xóa cookie Studocu:** Có nút riêng để reset cookie Studocu và tải lại trang khi tài liệu bị mờ hoặc bị giới hạn lượt xem.
- **Tạo bản in sạch:** Clone lại từng trang đã được tải, giữ layer ảnh và layer text, sau đó mở hộp thoại in.
- **Giữ bố cục gốc:** Cố gắng giữ font, màu sắc, vị trí chữ và kích thước trang gần giống bản đang hiển thị.

> Lưu ý: Với Studocu, bạn cần cuộn xuống cuối tài liệu trước khi tạo PDF để toàn bộ trang được tải vào DOM.

### Scribd

- **Tự nhận diện link document:** Khi đang ở link `scribd.com/document/...`, extension sẽ chuyển sang link embed tương ứng.
- **Auto-scroll:** Tự cuộn qua các trang để kích hoạt lazy loading.
- **Dọn viewer:** Ẩn toolbar trên/dưới, sidebar, popup và các thành phần không cần thiết khi in.
- **Nút tạo PDF trên trang embed:** Sau khi chuyển sang embed page, nút nổi sẽ xuất hiện để xử lý và in tài liệu.

### Giao diện extension

- Tự nhận diện nền tảng hiện tại: Studocu, Scribd hoặc trang chưa hỗ trợ.
- Giao diện dark glassmorphism.
- Chỉ hiển thị thao tác phù hợp với trang đang mở.

## Cài đặt

Extension chưa được đưa lên Chrome Web Store, vì vậy cần cài thủ công:

1. Tải source code về máy và giải nén.
2. Mở trình duyệt Chromium-based như Chrome, Edge hoặc Cốc Cốc.
3. Truy cập `chrome://extensions/`.
4. Bật **Developer mode**.
5. Chọn **Load unpacked**.
6. Chọn thư mục `PDF-Downloader`.

Sau khi load xong, icon extension sẽ xuất hiện trên thanh công cụ của trình duyệt.

## Cách sử dụng

### Tải từ Studocu

1. Mở trang tài liệu Studocu.
2. Nếu nội dung bị mờ hoặc bị watermark, mở extension và chọn **Bypass watermark**.
3. Sau khi trang reload, cuộn xuống cuối tài liệu để đảm bảo tất cả trang đã load.
4. Mở extension và chọn **Tạo file PDF**.
5. Khi hộp thoại in hiện ra, chọn **Save as PDF**.

### Tải từ Scribd

1. Mở link Scribd dạng `scribd.com/document/...`.
2. Mở extension và chọn **Tải PDF từ Scribd**.
3. Trình duyệt sẽ chuyển sang trang embed của tài liệu.
4. Khi nút **Tạo PDF** xuất hiện ở góc trang, click vào nút đó.
5. Chờ extension cuộn và dọn trang, sau đó lưu bằng hộp thoại in.

## Cấu trúc thư mục

```text
PDF-Downloader/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── studocu/
│   ├── custom_style.css
│   └── viewer_styles.css
├── scribd/
│   ├── content.js
│   └── scribd_style.css
└── README.md
```

## Ghi chú kỹ thuật

- Extension dùng Manifest V3.
- Logic Studocu chạy bằng `chrome.scripting.executeScript` trên tab hiện tại.
- Logic Scribd dùng content script để xử lý trang embed.
- PDF được tạo thông qua chức năng in của trình duyệt, không upload tài liệu lên server.

## Giới hạn hiện tại

- Studocu vẫn cần người dùng tự cuộn hết tài liệu trước khi tạo PDF.
- Kết quả phụ thuộc vào cách từng trang render nội dung tại thời điểm sử dụng.
- Một số tài liệu có thể không tải đủ nếu nền tảng thay đổi cấu trúc DOM hoặc chặn viewer.

## Disclaimer

Dự án này chỉ phục vụ mục đích học tập, nghiên cứu cá nhân và thử nghiệm kỹ thuật. Hãy sử dụng có trách nhiệm, tôn trọng điều khoản dịch vụ của từng nền tảng và bản quyền của tài liệu gốc.

## License

Dự án sử dụng giấy phép [MIT License](LICENSE).

---