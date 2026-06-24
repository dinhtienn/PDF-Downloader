# PDF Downloader

A lightweight Chrome extension for downloading and saving documents from **Studocu**, **Scribd**, and **Google Drive** as PDF directly in the browser.

[Đọc bản Tiếng Việt](README.md)

## Overview

PDF Downloader works with the document currently opened in the active browser tab. It does not use a remote backend and does not upload documents anywhere. All processing runs locally in the browser through content scripts or script injection.

Current version: **v1.1**

Supported platforms:

- **Studocu**: cleans the viewer, bypasses some visual blockers/watermarks, and rebuilds a cleaner printable view.
- **Scribd**: converts document URLs to embed viewers, scrolls through pages, cleans viewer controls, and opens the print dialog.
- **Google Drive / Google Docs Viewer**: collects rendered PDF pages as images, combines them into a PDF using `jsPDF`, and downloads the file directly.

## Features

### Studocu

- Hides common overlays, paywalls, watermarks, and distracting UI elements.
- Provides a **Bypass watermark** button to clear Studocu cookies and reload the page.
- Rebuilds loaded pages while preserving image and text layers where possible.
- Opens the browser print dialog so you can choose **Save as PDF**.

> Note: For Studocu, scroll to the bottom before creating the PDF so all pages are loaded into the DOM.

### Scribd

- Detects `scribd.com/document/...` URLs.
- Redirects to the matching embed viewer.
- Automatically scrolls through pages to trigger lazy loading.
- Removes toolbars, sidebars, popups, banners, and unnecessary viewer elements.
- Opens the browser print dialog to save the PDF.

### Google Drive

- Supports PDF files opened on `drive.google.com` or the `docs.google.com` viewer.
- Injects `jsPDF` into the active tab.
- Scrolls through the document so Drive renders page images.
- Collects rendered page images.
- Converts pages to high-quality JPEG base64 data.
- Combines images into an A4 PDF and downloads it directly.

> Important: Before downloading from Google Drive, you should **scroll to the bottom before downloading the PDF** so Drive has loaded the full document. The extension still includes auto-scroll logic, but manual scrolling first reduces missing-page issues on long documents or slow connections.

## UI

- Dark glassmorphism popup.
- Automatically detects the current platform.
- Shows only actions relevant to the active page.
- Supports Vietnamese and English.

## Installation

This extension is not published on the Chrome Web Store. Install it manually:

1. Download or clone this repository.
2. Open Chrome, Edge, Coc Coc, or another Chromium-based browser.
3. Go to `chrome://extensions/`.
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select the `PDF-Downloader` folder.

The extension icon should appear in your browser toolbar after loading.

## Usage

### Studocu

1. Open a Studocu document page.
2. If the document is blurred or watermarked, open the extension and click **Bypass watermark**.
3. After the page reloads, scroll to the bottom so all pages are loaded.
4. Open the extension and click **Tạo file PDF**.
5. When the print dialog appears, choose **Save as PDF**.

### Scribd

1. Open a Scribd document URL such as `scribd.com/document/...`.
2. Open the extension and click **Tải PDF từ Scribd**.
3. The extension redirects the tab to the embed viewer.
4. Click the PDF button that appears on the embed page.
5. Wait for the extension to scroll and clean the page, then save through the print dialog.

### Google Drive

1. Open a PDF file in Google Drive or Google Docs Viewer.
2. Scroll to the bottom so Drive loads all pages.
3. Open the extension and click **Tải PDF từ Google Drive**.
4. The extension processes the rendered page images and downloads the PDF file.

## Folder Structure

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

## Technical Notes

- Built with **Manifest V3**.
- The popup uses `chrome.tabs`, `chrome.scripting`, `chrome.cookies`, and `activeTab`.
- Studocu actions are injected with `chrome.scripting.executeScript` and custom CSS.
- Scribd embed handling is managed by a content script.
- Google Drive injects `drive/jspdf.umd.min.js`, then injects the page-processing logic into the active tab.
- Studocu and Scribd primarily rely on the browser print flow.
- Google Drive generates the PDF directly with `jsPDF`.
- No backend is used and documents are not uploaded to any server.

## Current Limitations

- Studocu and Google Drive depend on fully loading lazy-rendered pages before export.
- Google Drive output may miss pages if the viewer has not rendered all images or the connection is too slow.
- Some documents may fail if a platform changes its DOM classes, viewer structure, or protection logic.
- Google Drive PDFs are generated from images, so text is not selectable.

## Disclaimer

This project is intended for personal study, research, and technical experimentation. Use it responsibly, respect each platform's terms of service, and do not redistribute copyrighted documents without permission.

## License

This project is licensed under the [MIT License](LICENSE).
