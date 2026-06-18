// Scribd Content Script - Tự động chạy trên trang Scribd embed
(function() {
  'use strict';

  // Chỉ chạy trên trang embed
  const isEmbedPage = window.location.pathname.includes('/embeds/');
  if (!isEmbedPage) return;

  // Check URL parameter để biết có cần auto-run không
  const urlParams = new URLSearchParams(window.location.search);
  const autoPdf = urlParams.get('pdf_downloader') === '1';

  // Tạo floating button
  function createFloatingButton() {
    if (document.getElementById('pdf-downloader-btn')) return;

    const btn = document.createElement('div');
    btn.id = 'pdf-downloader-btn';
    btn.innerHTML = `
      <div style="
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      ">
        <button id="pdf-create-btn" style="
          background: linear-gradient(135deg, #f06a00, #ff8c42);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 50px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(240, 106, 0, 0.4);
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        ">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          Tạo PDF
        </button>
      </div>
    `;
    document.body.appendChild(btn);

    // Hover effect
    const createBtn = document.getElementById('pdf-create-btn');
    createBtn.addEventListener('mouseenter', () => {
      createBtn.style.transform = 'scale(1.05)';
      createBtn.style.boxShadow = '0 6px 24px rgba(240, 106, 0, 0.5)';
    });
    createBtn.addEventListener('mouseleave', () => {
      createBtn.style.transform = 'scale(1)';
      createBtn.style.boxShadow = '0 4px 20px rgba(240, 106, 0, 0.4)';
    });

    createBtn.addEventListener('click', () => {
      runScribdPdfProcess();
    });

    // Nếu có parameter auto_pdf, tự động chạy
    if (autoPdf) {
      setTimeout(() => {
        runScribdPdfProcess();
      }, 2000);
    }
  }

  function runScribdPdfProcess() {
    const btn = document.getElementById('pdf-create-btn');
    if (btn) {
      btn.textContent = 'Đang xử lý...';
      btn.disabled = true;
      btn.style.opacity = '0.7';
    }

    // Step 1: Scroll through all pages to trigger lazy loading
    const pageElements = document.querySelectorAll('[class*="page"]');
    const totalPages = pageElements.length;

    if (totalPages === 0) {
      alert('⚠️ Không tìm thấy trang nào trên Scribd.\nHãy đợi trang load xong rồi thử lại.');
      if (btn) {
        btn.textContent = 'Tạo PDF';
        btn.disabled = false;
        btn.style.opacity = '1';
      }
      return;
    }

    let scrollIndex = 0;

    function scrollNext() {
      if (scrollIndex < totalPages) {
        pageElements[scrollIndex].scrollIntoView({ behavior: 'instant' });
        scrollIndex++;
        if (btn) btn.textContent = `Scrolling... ${scrollIndex}/${totalPages}`;
        setTimeout(scrollNext, 400);
      } else {
        // Scroll back to top
        window.scrollTo(0, 0);
        if (btn) btn.textContent = 'Đang clean & in...';
        setTimeout(cleanupAndPrint, 2000);
      }
    }

    function cleanupAndPrint() {
      // Step 2: Remove toolbars
      const toolbarTop = document.querySelector('.toolbar_top');
      if (toolbarTop) toolbarTop.remove();

      const toolbarBottom = document.querySelector('.toolbar_bottom');
      if (toolbarBottom) toolbarBottom.remove();

      // Step 3: Remove container classes from document_scroller
      const scrollers = document.querySelectorAll('.document_scroller');
      scrollers.forEach(el => el.setAttribute('class', ''));

      // Step 4: Hide floating button
      const floatingBtn = document.getElementById('pdf-downloader-btn');
      if (floatingBtn) floatingBtn.style.display = 'none';

      // Step 5: Remove any other Scribd UI elements
      const selectorsToHide = [
        '.doc-sidebar', '.doc-header', '.doc-footer',
        '.sidebar', '.header', '.footer',
        '[class*="promo"]', '[class*="banner"]',
        '[class*="overlay"]', '[class*="modal"]',
        '[class*="upsell"]', '[class*="upgrade"]',
        '[class*="advertisement"]'
      ];
      selectorsToHide.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
          el.style.display = 'none';
        });
      });

      // Step 6: Clean body
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.background = 'white';

      // Step 7: Print
      setTimeout(() => {
        window.print();
      }, 500);
    }

    // Start scrolling
    scrollNext();
  }

  // Wait for page to be ready then create button
  if (document.readyState === 'complete') {
    setTimeout(createFloatingButton, 1000);
  } else {
    window.addEventListener('load', () => {
      setTimeout(createFloatingButton, 1000);
    });
  }
})();
