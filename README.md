# PDF Downloader

Extension Chrome nhỏ gọn để tải và lưu tài liệu từ **Studocu**, **Scribd** và **Google Drive** thành PDF ngay trong trình duyệt.

[English version](README_en.md)

## Tổng Quan

PDF Downloader tập trung vào việc xử lý tài liệu đang hiển thị trên tab hiện tại. Extension không dùng server trung gian và không upload tài liệu ra ngoài. Toàn bộ logic chạy trực tiếp trong trình duyệt bằng content script hoặc script injection.

Phiên bản hiện tại: **v1.1**

Nền tảng hỗ trợ:

- **Studocu**: dọn giao diện, bypass một số lớp gây nhiễu/watermark, dựng lại viewer sạch để in PDF.
- **Scribd**: chuyển document sang embed viewer, cuộn qua trang, dọn toolbar và mở hộp thoại in.
- **Google Drive / Google Docs Viewer**: lấy các trang PDF đã render dưới dạng ảnh, ghép thành file PDF bằng `jsPDF` và tải xuống trực tiếp.

## Tính Năng

### Studocu

- Ẩn overlay, paywall, watermark và các phần tử gây nhiễu thường gặp.
- Có nút **Bypass watermark** để xóa cookie Studocu và tải lại trang.
- Clone lại các trang đã load, giữ layer ảnh và layer text.
- Mở hộp thoại in để người dùng chọn **Save as PDF**.

> Lưu ý: Với Studocu, hãy cuộn hết trang trước khi tạo PDF để toàn bộ nội dung được load vào DOM.

### Scribd

- Nhận diện link dạng `scribd.com/document/...`.
- Tự chuyển sang link embed tương ứng.
- Tự cuộn qua các trang để kích hoạt lazy loading.
- Dọn toolbar, sidebar, popup, banner và các thành phần không cần thiết.
- Mở hộp thoại in để lưu PDF.

### Google Drive

- Hỗ trợ file PDF đang mở trên `drive.google.com` hoặc `docs.google.com` viewer.
- Inject `jsPDF` trực tiếp vào tab hiện tại.
- Tự cuộn qua tài liệu để Drive render các trang ảnh.
- Thu thập ảnh trang PDF đã load.
- Chuyển ảnh sang JPEG base64 chất lượng cao.
- Ghép các ảnh thành PDF khổ A4 và tải xuống trực tiếp.

> Lưu ý quan trọng: Trước khi bấm tải PDF trên Google Drive, nên **cuộn hết trang trước khi tải PDF** để đảm bảo Drive đã load đủ toàn bộ tài liệu. Logic vẫn có auto-scroll, nhưng việc cuộn thủ công trước giúp giảm lỗi thiếu trang với tài liệu dài hoặc mạng chậm.

## Giao Diện

- Popup dark glassmorphism.
- Tự nhận diện nền tảng đang mở.
- Chỉ hiển thị nút phù hợp với trang hiện tại.
- Hỗ trợ tiếng Việt và tiếng Anh.

## Cài Đặt

Extension chưa phát hành trên Chrome Web Store, cần cài thủ công:

1. Tải hoặc clone source code về máy.
2. Mở Chrome, Edge, Cốc Cốc hoặc trình duyệt Chromium-based khác.
3. Truy cập `chrome://extensions/`.
4. Bật **Developer mode**.
5. Chọn **Load unpacked**.
6. Chọn thư mục `PDF-Downloader`.

Sau khi load xong, icon extension sẽ xuất hiện trên thanh công cụ.

## Cách Sử Dụng

### Studocu

1. Mở trang tài liệu Studocu.
2. Nếu nội dung bị mờ hoặc watermark, mở extension và chọn **Bypass watermark**.
3. Sau khi trang reload, cuộn xuống cuối tài liệu để load đủ các trang.
4. Mở extension và chọn **Tạo file PDF**.
5. Khi hộp thoại in hiện ra, chọn **Save as PDF**.

### Scribd

1. Mở link Scribd dạng `scribd.com/document/...`.
2. Mở extension và chọn **Tải PDF từ Scribd**.
3. Extension sẽ chuyển tab sang trang embed.
4. Khi nút tạo PDF xuất hiện trên trang embed, bấm nút đó.
5. Chờ extension cuộn và dọn trang, sau đó lưu bằng hộp thoại in.

### Google Drive

1. Mở file PDF trên Google Drive hoặc Google Docs Viewer.
2. Cuộn xuống cuối tài liệu để Drive load đủ trang.
3. Mở extension và chọn **Tải PDF từ Google Drive**.
4. Extension sẽ xử lý ảnh các trang và tải file PDF về máy.

## Cấu Trúc Thư Mục

```text
PDF-Downloader/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── drive/
│   └── jspdf.umd.min.js
├── studocu/
│   ├── custom_style.css
│   └── viewer_styles.css
├── scribd/
│   ├── content.js
│   └── scribd_style.css
├── README.md
└── README_en.md
```

## Ghi Chú Kỹ Thuật

- Extension dùng **Manifest V3**.
- Popup dùng `chrome.tabs`, `chrome.scripting`, `chrome.cookies` và `activeTab`.
- Studocu chạy logic qua `chrome.scripting.executeScript` và CSS riêng.
- Scribd dùng content script cho trang embed.
- Google Drive inject `drive/jspdf.umd.min.js`, sau đó inject logic xử lý vào tab hiện tại.
- Studocu và Scribd chủ yếu dùng luồng in của trình duyệt.
- Google Drive tạo file PDF trực tiếp bằng `jsPDF`.

## Giới Hạn Hiện Tại

- Studocu và Google Drive phụ thuộc vào việc người dùng cuộn đủ tài liệu để nội dung được lazy-load.
- Google Drive có thể thiếu trang nếu viewer chưa render hết ảnh hoặc mạng quá chậm.
- Một số tài liệu có thể lỗi nếu nền tảng thay đổi class DOM, viewer hoặc cơ chế bảo vệ.
- File PDF Google Drive được tạo từ ảnh, không giữ text selectable.

## Disclaimer

Dự án này chỉ phục vụ mục đích học tập, nghiên cứu cá nhân và thử nghiệm kỹ thuật. Hãy sử dụng có trách nhiệm, tôn trọng điều khoản dịch vụ của từng nền tảng và bản quyền của tài liệu gốc.

## License

Dự án sử dụng giấy phép [MIT License](LICENSE).
