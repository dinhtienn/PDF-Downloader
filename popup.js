// ===== Translations =====
const translations = {
  vi: {
    detecting: 'Đang phát hiện...',
    studocu_detected: 'Đã nhận diện Studocu',
    scribd_detected: 'Đã nhận diện Scribd',
    no_platform: 'Không có nền tảng hỗ trợ',
    studocu_create: 'Tạo file PDF',
    studocu_bypass: 'Bypass watermark',
    studocu_hint: 'Cuộn hết trang trước khi tạo PDF',
    scribd_create: 'Tải PDF từ Scribd',
    unsupported_title: 'Chưa hỗ trợ trang này',
    unsupported_desc: 'Mở Studocu hoặc Scribd để sử dụng',
    ready: 'Sẵn sàng',
    clearing_cookies: 'Đang xóa cookie...',
    cookies_cleared: 'Đã xóa {count} cookies! Đang tải lại...',
    creating_pdf: 'Đang tạo PDF...',
    pdf_sent: 'Đã gửi lệnh tạo PDF!',
    switching_embed: 'Đang chuyển sang trang embed...',
    embed_ready: 'Nút "Tạo PDF" sẽ xuất hiện trên trang.',
    processing_scribd: 'Đang xử lý Scribd...',
    invalid_scribd: 'URL Scribd không hợp lệ!'
  },
  en: {
    detecting: 'Detecting...',
    studocu_detected: 'Studocu detected',
    scribd_detected: 'Scribd detected',
    no_platform: 'No supported platform',
    studocu_create: 'Create PDF',
    studocu_bypass: 'Bypass watermark',
    studocu_hint: 'Scroll to bottom before creating PDF',
    scribd_create: 'Download PDF from Scribd',
    unsupported_title: 'This site is not supported',
    unsupported_desc: 'Open Studocu or Scribd to use',
    ready: 'Ready',
    clearing_cookies: 'Clearing cookies...',
    cookies_cleared: 'Cleared {count} cookies! Reloading...',
    creating_pdf: 'Creating PDF...',
    pdf_sent: 'PDF creation started!',
    switching_embed: 'Switching to embed page...',
    embed_ready: '"Create PDF" button will appear on page.',
    processing_scribd: 'Processing Scribd...',
    invalid_scribd: 'Invalid Scribd URL!'
  }
};

let currentLang = localStorage.getItem('pdf_downloader_lang') || 'vi';

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('pdf_downloader_lang', lang);

  // Update lang buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Update all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
}

function t(key, params = {}) {
  let text = translations[currentLang] && translations[currentLang][key]
    ? translations[currentLang][key]
    : key;
  // Replace {param} placeholders
  Object.keys(params).forEach(param => {
    text = text.replace(`{${param}}`, params[param]);
  });
  return text;
}

// ===== Status Helper =====
function updateStatus(msg, isProcessing = false) {
  const statusText = document.getElementById('status-text');
  const statusBar = document.getElementById('status');
  if (statusText && statusBar) {
    statusText.innerText = msg;
    if (isProcessing) {
      statusBar.classList.add('processing');
    } else {
      statusBar.classList.remove('processing');
    }
  }
}

// ===== Detect Platform =====
function detectPlatform(url) {
  if (!url) return 'none';
  if (url.includes('studocu.com') || url.includes('studocu.vn')) return 'studocu';
  if (url.includes('scribd.com')) return 'scribd';
  return 'none';
}

// ===== Init: Detect current tab and show appropriate UI =====
document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const platform = detectPlatform(tab?.url);

  const badgeDot = document.querySelector('.badge-dot');
  const platformText = document.getElementById('platformText');

  // Apply saved language
  applyLanguage(currentLang);

  // Language switcher event
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang);
      // Re-apply platform text after language change
      const p = detectPlatform(tab?.url);
      platformText.setAttribute('data-i18n', p === 'studocu' ? 'studocu_detected' : p === 'scribd' ? 'scribd_detected' : 'no_platform');
      platformText.textContent = t(platformText.getAttribute('data-i18n'));
    });
  });

  // Hide all sections first
  document.getElementById('studocuSection').style.display = 'none';
  document.getElementById('scribdSection').style.display = 'none';
  document.getElementById('unsupportedSection').style.display = 'none';

  if (platform === 'studocu') {
    badgeDot.className = 'badge-dot studocu';
    platformText.setAttribute('data-i18n', 'studocu_detected');
    platformText.textContent = t('studocu_detected');
    document.getElementById('studocuSection').style.display = 'flex';
  } else if (platform === 'scribd') {
    badgeDot.className = 'badge-dot scribd';
    platformText.setAttribute('data-i18n', 'scribd_detected');
    platformText.textContent = t('scribd_detected');
    document.getElementById('scribdSection').style.display = 'flex';
  } else {
    badgeDot.className = 'badge-dot none';
    platformText.setAttribute('data-i18n', 'no_platform');
    platformText.textContent = t('no_platform');
    document.getElementById('unsupportedSection').style.display = 'flex';
  }
});

// =============================================
// ========== STUDOCU LOGIC ====================
// =============================================

// Studocu: Clear cookies & reload
document.getElementById('studocuClearBtn').addEventListener('click', async () => {
  updateStatus(t('clearing_cookies'), true);
  try {
    const allCookies = await chrome.cookies.getAll({});
    let count = 0;
    for (const cookie of allCookies) {
      if (cookie.domain.includes('studocu')) {
        let cleanDomain = cookie.domain.startsWith('.') ? cookie.domain.substring(1) : cookie.domain;
        const protocol = cookie.secure ? 'https:' : 'http:';
        const url = `${protocol}//${cleanDomain}${cookie.path}`;
        await chrome.cookies.remove({ url: url, name: cookie.name, storeId: cookie.storeId });
        count++;
      }
    }
    updateStatus(t('cookies_cleared', { count }), false);
    setTimeout(() => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) chrome.tabs.reload(tabs[0].id);
      });
    }, 1000);
  } catch (e) {
    updateStatus('Error: ' + e.message, false);
  }
});

// Studocu: Create PDF
document.getElementById('studocuPdfBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  updateStatus(t('creating_pdf'), true);

  // Inject viewer styles
  chrome.scripting.insertCSS({
    target: { tabId: tab.id },
    files: ['studocu/viewer_styles.css']
  });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: runStudocuCleanViewer
  });

  setTimeout(() => updateStatus(t('pdf_sent'), false), 2000);
});

function runStudocuCleanViewer() {
  const pages = document.querySelectorAll('div[data-page-index]');
  if (pages.length === 0) {
    alert('⚠️ Không tìm thấy trang nào.\n(Hãy cuộn chuột xuống cuối tài liệu để web tải hết nội dung trước!)');
    return;
  }

  if (!confirm(`Tìm thấy ${pages.length} trang.\nBấm OK để xử lý và tạo PDF...`)) return;

  const SCALE_FACTOR = 4;
  const HEIGHT_SCALE_DIVISOR = 4;

  function copyComputedStyle(source, target, scaleFactor, shouldScaleHeight = false, shouldScaleWidth = false, heightScaleDivisor = 4, widthScaleDivisor = 4, shouldScaleMargin = false, marginScaleDivisor = 4) {
    const computedStyle = window.getComputedStyle(source);
    const normalProps = [
      'position', 'left', 'top', 'bottom', 'right',
      'font-family', 'font-weight', 'font-style',
      'color', 'background-color',
      'text-align', 'white-space',
      'display', 'visibility', 'opacity', 'z-index',
      'text-shadow', 'unicode-bidi', 'font-feature-settings', 'padding'
    ];
    const scaleProps = ['font-size', 'line-height'];
    let styleString = '';

    normalProps.forEach(prop => {
      const value = computedStyle.getPropertyValue(prop);
      if (value && value !== 'none' && value !== 'auto' && value !== 'normal') {
        styleString += `${prop}: ${value} !important; `;
      }
    });

    const widthValue = computedStyle.getPropertyValue('width');
    if (widthValue && widthValue !== 'none' && widthValue !== 'auto') {
      if (shouldScaleWidth) {
        const numValue = parseFloat(widthValue);
        if (!isNaN(numValue) && numValue > 0) {
          const unit = widthValue.replace(numValue.toString(), '');
          styleString += `width: ${numValue / widthScaleDivisor}${unit} !important; `;
        } else {
          styleString += `width: ${widthValue} !important; `;
        }
      } else {
        styleString += `width: ${widthValue} !important; `;
      }
    }

    const heightValue = computedStyle.getPropertyValue('height');
    if (heightValue && heightValue !== 'none' && heightValue !== 'auto') {
      if (shouldScaleHeight) {
        const numValue = parseFloat(heightValue);
        if (!isNaN(numValue) && numValue > 0) {
          const unit = heightValue.replace(numValue.toString(), '');
          styleString += `height: ${numValue / heightScaleDivisor}${unit} !important; `;
        } else {
          styleString += `height: ${heightValue} !important; `;
        }
      } else {
        styleString += `height: ${heightValue} !important; `;
      }
    }

    ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'].forEach(prop => {
      const value = computedStyle.getPropertyValue(prop);
      if (value && value !== 'auto') {
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
          if (shouldScaleMargin && numValue !== 0) {
            const unit = value.replace(numValue.toString(), '');
            styleString += `${prop}: ${numValue / marginScaleDivisor}${unit} !important; `;
          } else {
            styleString += `${prop}: ${value} !important; `;
          }
        }
      }
    });

    scaleProps.forEach(prop => {
      const value = computedStyle.getPropertyValue(prop);
      if (value && value !== 'none' && value !== 'auto' && value !== 'normal') {
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue !== 0) {
          const unit = value.replace(numValue.toString(), '');
          styleString += `${prop}: ${numValue / scaleFactor}${unit} !important; `;
        } else {
          styleString += `${prop}: ${value} !important; `;
        }
      }
    });

    let transformOrigin = computedStyle.getPropertyValue('transform-origin');
    if (transformOrigin) {
      styleString += `transform-origin: ${transformOrigin} !important; -webkit-transform-origin: ${transformOrigin} !important; `;
    }

    styleString += 'overflow: visible !important; max-width: none !important; max-height: none !important; clip: auto !important; clip-path: none !important; ';
    target.style.cssText += styleString;
  }

  function deepCloneWithStyles(element, scaleFactor, heightScaleDivisor, depth = 0) {
    const clone = element.cloneNode(false);
    const hasTextClass = element.classList && element.classList.contains('t');
    const hasUnderscoreClass = element.classList && element.classList.contains('_');
    const shouldScaleMargin = element.tagName === 'SPAN' &&
      element.classList &&
      element.classList.contains('_') &&
      Array.from(element.classList).some(cls => /^_(?:\d+[a-z]*|[a-z]+\d*)$/i.test(cls));

    copyComputedStyle(element, clone, scaleFactor, hasTextClass, hasUnderscoreClass, heightScaleDivisor, 4, shouldScaleMargin, scaleFactor);

    if (element.classList && element.classList.contains('pc')) {
      clone.style.setProperty('transform', 'none', 'important');
      clone.style.setProperty('-webkit-transform', 'none', 'important');
      clone.style.setProperty('overflow', 'visible', 'important');
      clone.style.setProperty('max-width', 'none', 'important');
      clone.style.setProperty('max-height', 'none', 'important');
    }

    if (element.childNodes.length === 1 && element.childNodes[0].nodeType === 3) {
      clone.textContent = element.textContent;
    } else {
      element.childNodes.forEach(child => {
        if (child.nodeType === 1) {
          clone.appendChild(deepCloneWithStyles(child, scaleFactor, heightScaleDivisor, depth + 1));
        } else if (child.nodeType === 3) {
          clone.appendChild(child.cloneNode(true));
        }
      });
    }
    return clone;
  }

  // Build
  const viewerContainer = document.createElement('div');
  viewerContainer.id = 'clean-viewer-container';
  let successCount = 0;

  pages.forEach((page, index) => {
    const pc = page.querySelector('.pc');
    let width = 595.3; // Fallback A4
    let height = 841.9;

    if (pc) {
      const pcStyle = window.getComputedStyle(pc);
      const pcWidth = parseFloat(pcStyle.width);
      const pcHeight = parseFloat(pcStyle.height);
      if (!isNaN(pcWidth) && pcWidth > 0 && !isNaN(pcHeight) && pcHeight > 0) {
        width = pcWidth;
        height = pcHeight;
      } else {
        const rect = pc.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
          width = rect.width;
          height = rect.height;
        }
      }
    }

    const newPage = document.createElement('div');
    newPage.className = 'std-page';
    newPage.id = `page-${index + 1}`;
    newPage.setAttribute('data-page-number', index + 1);
    newPage.style.width = width + 'px';
    newPage.style.height = height + 'px';

    // Layer ảnh
    const originalImg = page.querySelector('img.bi') || page.querySelector('img');
    if (originalImg) {
      const bgLayer = document.createElement('div');
      bgLayer.className = 'layer-bg';
      const imgClone = originalImg.cloneNode(true);
      imgClone.style.cssText = 'width: 100%; height: 100%; object-fit: cover; object-position: top center';
      bgLayer.appendChild(imgClone);
      newPage.appendChild(bgLayer);
    }

    // Layer Text
    const originalPc = page.querySelector('.pc');
    if (originalPc) {
      const textLayer = document.createElement('div');
      textLayer.className = 'layer-text';
      const pcClone = deepCloneWithStyles(originalPc, SCALE_FACTOR, HEIGHT_SCALE_DIVISOR);
      pcClone.querySelectorAll('img').forEach(img => img.style.display = 'none');
      textLayer.appendChild(pcClone);
      newPage.appendChild(textLayer);
    }

    viewerContainer.appendChild(newPage);
    successCount++;
  });

  document.body.appendChild(viewerContainer);
  setTimeout(() => { window.print(); }, 1000);
}


// =============================================
// ========== SCRIBD LOGIC =====================
// =============================================

// Scribd: Convert URL to embed URL
function convertScribdUrl(url) {
  const match = url.match(/https:\/\/www\.scribd\.com\/document\/(\d+)\//);
  if (match) {
    const docId = match[1];
    return `https://www.scribd.com/embeds/${docId}/content?pdf_downloader=1`;
  }
  return null;
}

// Scribd: Create PDF
document.getElementById('scribdPdfBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const currentUrl = tab.url;

  // Check if already on embed page
  const isEmbedPage = currentUrl.includes('/embeds/');
  const embedUrl = convertScribdUrl(currentUrl);

  if (!isEmbedPage && embedUrl) {
    // Navigate to embed URL - content script will auto-run via ?pdf_downloader=1
    updateStatus(t('switching_embed'), true);
    chrome.tabs.update(tab.id, { url: embedUrl });
    setTimeout(() => updateStatus(t('embed_ready'), false), 1500);
  } else if (isEmbedPage) {
    // Already on embed page, inject script directly
    updateStatus(t('processing_scribd'), true);
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: runScribdDirect
    });
  } else {
    updateStatus(t('invalid_scribd'), false);
  }
});

// Scribd: Direct injection (when already on embed page)
function runScribdDirect() {
  const pageElements = document.querySelectorAll('[class*="page"]');
  const totalPages = pageElements.length;

  if (totalPages === 0) {
    alert('⚠️ Không tìm thấy trang nào.\nHãy đợi trang load xong rồi thử lại.');
    return;
  }

  if (!confirm(`Tìm thấy ${totalPages} trang.\nBấm OK để scroll và tạo PDF...`)) return;

  let scrollIndex = 0;

  function scrollNext() {
    if (scrollIndex < totalPages) {
      pageElements[scrollIndex].scrollIntoView({ behavior: 'instant' });
      scrollIndex++;
      setTimeout(scrollNext, 400);
    } else {
      window.scrollTo(0, 0);
      setTimeout(cleanupAndPrint, 2000);
    }
  }

  function cleanupAndPrint() {
    // Remove toolbars
    const toolbarTop = document.querySelector('.toolbar_top');
    if (toolbarTop) toolbarTop.remove();

    const toolbarBottom = document.querySelector('.toolbar_bottom');
    if (toolbarBottom) toolbarBottom.remove();

    // Remove container classes
    document.querySelectorAll('.document_scroller').forEach(el => {
      el.setAttribute('class', '');
    });

    // Hide UI elements
    const selectorsToHide = [
      '.doc-sidebar', '.doc-header', '.doc-footer',
      '.sidebar', '.header', '.footer',
      '[class*="promo"]', '[class*="banner"]',
      '[class*="overlay"]', '[class*="modal"]',
      '[class*="upsell"]', '[class*="upgrade"]'
    ];
    selectorsToHide.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        el.style.display = 'none';
      });
    });

    // Clean body
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.background = 'white';

    // Print
    setTimeout(() => window.print(), 500);
  }

  scrollNext();
}
