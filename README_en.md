# PDF Downloader

A compact browser extension for preparing documents from **Studocu** and **Scribd** so they can be saved as clean PDFs through the browser print dialog.

[Đọc bản Tiếng Việt](README.md)

## Overview

PDF Downloader is designed around a simple workflow: open a supported document page, let the extension clean and prepare the viewer, then save the result using **Save as PDF**.

The extension does not rely on a remote backend. It works directly inside your browser tab by manipulating the visible document viewer and then calling the browser print flow.

Currently supported platforms:

- **Studocu**: cleans common visual blockers, helps reset access state, and rebuilds loaded pages into a printable view.
- **Scribd**: converts document pages to embed pages, scrolls through content, removes viewer chrome, and opens print mode.

## Features

### Studocu

- **Cleaner reading view:** Hides common overlays, paywall blocks, watermarks, and distracting UI elements.
- **Cookie reset:** Provides a quick action to remove Studocu cookies and reload the current tab.
- **Printable document view:** Rebuilds already-loaded pages with image and text layers preserved.
- **Layout preservation:** Attempts to keep page size, text position, fonts, colors, and document structure close to the original viewer.

> Note: For Studocu, scroll to the bottom of the document before exporting so all pages are loaded into the DOM.

### Scribd

- **Document URL detection:** Converts `scribd.com/document/...` links to the matching embed viewer.
- **Automatic scrolling:** Walks through pages to trigger lazy loading.
- **Viewer cleanup:** Removes toolbars, sidebars, popups, banners, and other non-document elements.
- **Floating export action:** Adds a simple button on the embed page to process and print the document.

### Extension UI

- Detects the current platform automatically.
- Shows only the actions relevant to the current page.
- Uses a dark glassmorphism popup interface.

## Installation

This extension is not published on the Chrome Web Store. Install it manually:

1. Download or clone this repository.
2. Open a Chromium-based browser such as Chrome, Edge, or Coc Coc.
3. Go to `chrome://extensions/`.
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select the `PDF-Downloader` folder.

The extension icon should appear in your browser toolbar after loading.

## Usage

### Studocu

1. Open a Studocu document page.
2. If the document is blurred or watermarked, open the extension and click **Bypass watermark**.
3. After the page reloads, scroll to the bottom so every page is loaded.
4. Open the extension and click **Tạo file PDF**.
5. When the print dialog appears, choose **Save as PDF**.

### Scribd

1. Open a Scribd document URL such as `scribd.com/document/...`.
2. Open the extension and click **Tải PDF từ Scribd**.
3. The tab will redirect to the document embed viewer.
4. Click the floating **Tạo PDF** button once it appears.
5. Wait for the extension to scroll and clean the page, then save using the print dialog.

## Folder Structure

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

## Technical Notes

- Built with Manifest V3.
- Studocu actions are injected into the active tab through `chrome.scripting.executeScript`.
- Scribd embed handling is managed by a content script.
- PDF output is handled through the browser print dialog; documents are not uploaded to any server.

## Current Limitations

- Studocu export requires manual scrolling before clicking export.
- Results depend on how the supported websites render their viewers at runtime.
- Some documents may fail if the platform changes its DOM structure or blocks the viewer.

## Disclaimer

This project is intended for personal study, research, and technical experimentation. Use it responsibly, respect each platform's terms of service, and do not redistribute copyrighted documents without permission.

## License

This project is licensed under the [MIT License](LICENSE).

---
