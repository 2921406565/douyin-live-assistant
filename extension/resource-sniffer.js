/**
 * 抖音直播助手 - 资源嗅探下载模块 (v3.0.0)
 * 在所有网页中运行，嗅探图片/视频/音频/文档链接
 */
(function() {
  'use strict';

  const sniffedResources = new Map();
  const MAX_RESOURCES = 500;

  // ── 资源类型判断 ──
  const TYPE_MAP = {
    // 图片
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image',
    webp: 'image', svg: 'image', bmp: 'image', ico: 'image',
    // 视频
    mp4: 'video', webm: 'video', mov: 'video', avi: 'video',
    mkv: 'video', flv: 'video', wmv: 'video', mpg: 'video',
    mpeg: 'video', ts: 'video', m3u8: 'video',
    // 音频
    mp3: 'audio', wav: 'audio', ogg: 'audio', flac: 'audio',
    aac: 'audio', wma: 'audio', m4a: 'audio',
    // 文档
    pdf: 'document', doc: 'document', docx: 'document',
    xls: 'document', xlsx: 'document', ppt: 'document',
    pptx: 'document', zip: 'document', rar: 'document',
    '7z': 'document', txt: 'document', csv: 'document',
    json: 'document', xml: 'document'
  };

  const MIME_TYPE_MAP = {
    'image/jpeg': 'image', 'image/png': 'image', 'image/gif': 'image',
    'image/webp': 'image', 'image/svg+xml': 'image', 'image/bmp': 'image',
    'image/x-icon': 'image', 'image/vnd.microsoft.icon': 'image',
    'video/mp4': 'video', 'video/webm': 'video', 'video/quicktime': 'video',
    'video/x-msvideo': 'video', 'video/x-matroska': 'video',
    'video/x-flv': 'video', 'video/x-ms-wmv': 'video',
    'video/mpeg': 'video', 'video/MP2T': 'video',
    'audio/mpeg': 'audio', 'audio/wav': 'audio', 'audio/ogg': 'audio',
    'audio/flac': 'audio', 'audio/aac': 'audio', 'audio/x-ms-wma': 'audio',
    'audio/mp4': 'audio', 'audio/x-m4a': 'audio',
    'application/pdf': 'document',
    'application/zip': 'document', 'application/x-rar-compressed': 'document',
    'application/x-7z-compressed': 'document',
    'application/msword': 'document',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
    'application/vnd.ms-excel': 'document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'document',
    'application/vnd.ms-powerpoint': 'document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'document',
    'text/csv': 'document', 'application/json': 'document',
    'text/xml': 'document', 'application/xml': 'document'
  };

  function getResourceType(url, mime) {
    if (mime && MIME_TYPE_MAP[mime]) return MIME_TYPE_MAP[mime];
    try {
      const pathname = new URL(url, location.origin).pathname;
      const ext = pathname.split('.').pop().toLowerCase();
      if (TYPE_MAP[ext]) return TYPE_MAP[ext];
    } catch (e) {}
    return null;
  }

  function getFilename(url, type) {
    try {
      const u = new URL(url, location.origin);
      const pathname = u.pathname;
      let name = pathname.split('/').pop();
      if (!name || name.length === 0) {
        name = type + '_' + Date.now();
      }
      // 去掉查询参数
      const qIdx = name.indexOf('?');
      if (qIdx > 0) name = name.substring(0, qIdx);
      // 确保有扩展名
      if (!name.includes('.')) {
        const extMap = { image: '.jpg', video: '.mp4', audio: '.mp3', document: '.bin' };
        name += extMap[type] || '.bin';
      }
      return decodeURIComponent(name);
    } catch (e) {
      return type + '_' + Date.now();
    }
  }

  function addResource(url, type, size, mime) {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return;
    // 过滤太短的 URL
    if (url.length < 10) return;
    // 去重
    if (sniffedResources.has(url)) return;
    // 限制总量
    if (sniffedResources.size >= MAX_RESOURCES) {
      const firstKey = sniffedResources.keys().next().value;
      sniffedResources.delete(firstKey);
    }
    // 确定类型
    if (!type) {
      type = getResourceType(url, mime) || 'document';
    }
    sniffedResources.set(url, {
      url: url,
      type: type,
      filename: getFilename(url, type),
      size: size || null,
      pageUrl: location.href,
      timestamp: Date.now()
    });
  }

  // ── 网络拦截：XMLHttpRequest ──
  function interceptXHR() {
    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url) {
      this._dylive_url = url;
      return origOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function() {
      const xhr = this;
      const url = xhr._dylive_url;
      if (url) {
        xhr.addEventListener('load', function() {
          const contentType = xhr.getResponseHeader('Content-Type') || '';
          const contentLength = xhr.getResponseHeader('Content-Length');
          const size = contentLength ? parseInt(contentLength, 10) : null;
          const mime = contentType.split(';')[0].trim();
          const type = getResourceType(url, mime);
          if (type && MIME_TYPE_MAP[mime]) {
            addResource(url, type, size, mime);
          }
        });
      }
      return origSend.apply(this, arguments);
    };
  }

  // ── 网络拦截：fetch ──
  function interceptFetch() {
    const origFetch = window.fetch;
    window.fetch = function(input, init) {
      const url = typeof input === 'string' ? input : (input && input.url);
      return origFetch.apply(this, arguments).then(response => {
        if (url && response && response.headers) {
          const contentType = response.headers.get('Content-Type') || '';
          const contentLength = response.headers.get('Content-Length');
          const size = contentLength ? parseInt(contentLength, 10) : null;
          const mime = contentType.split(';')[0].trim();
          const type = getResourceType(url, mime);
          if (type && MIME_TYPE_MAP[mime]) {
            addResource(url, type, size, mime);
          }
        }
        return response;
      });
    };
  }

  // ── DOM 扫描 ──
  function extractUrlFromSrcset(srcset) {
    if (!srcset) return [];
    const urls = [];
    const parts = srcset.split(',');
    parts.forEach(part => {
      const trimmed = part.trim();
      const urlMatch = trimmed.match(/^(\S+)/);
      if (urlMatch) urls.push(urlMatch[1]);
    });
    return urls;
  }

  function scanElement(el) {
    const tag = el.tagName.toLowerCase();

    if (tag === 'img') {
      const src = el.src || el.getAttribute('data-src') || el.getAttribute('data-original') || el.getAttribute('data-url');
      if (src) addResource(src, 'image');
      const srcset = el.getAttribute('srcset') || el.getAttribute('data-srcset');
      if (srcset) {
        extractUrlFromSrcset(srcset).forEach(u => addResource(u, 'image'));
      }
      // picture > source
      const sources = el.parentElement ? el.parentElement.querySelectorAll('source[srcset]') : [];
      sources.forEach(s => {
        extractUrlFromSrcset(s.getAttribute('srcset')).forEach(u => addResource(u, 'image'));
      });
    }

    if (tag === 'video') {
      const src = el.src || el.getAttribute('data-src');
      if (src) addResource(src, 'video');
      el.querySelectorAll('source[src]').forEach(s => addResource(s.src, 'video'));
    }

    if (tag === 'audio') {
      const src = el.src || el.getAttribute('data-src');
      if (src) addResource(src, 'audio');
      el.querySelectorAll('source[src]').forEach(s => addResource(s.src, 'audio'));
    }

    if (tag === 'a') {
      const href = el.href;
      if (href && !href.startsWith('javascript:') && !href.startsWith('#') && !href.startsWith('mailto:')) {
        const type = getResourceType(href, null);
        if (type) addResource(href, type);
      }
    }

    if (tag === 'source') {
      const src = el.src || el.getAttribute('srcset');
      if (src) {
        if (src.includes(',')) {
          extractUrlFromSrcset(src).forEach(u => {
            const t = getResourceType(u, null);
            if (t) addResource(u, t);
          });
        } else {
          const parentTag = el.parentElement ? el.parentElement.tagName.toLowerCase() : '';
          const type = parentTag === 'video' ? 'video' : parentTag === 'audio' ? 'audio' : getResourceType(src, null);
          if (type) addResource(src, type);
        }
      }
    }

    // background-image
    const style = el.style || {};
    const bgImage = style.backgroundImage || '';
    if (bgImage && bgImage.includes('url(')) {
      const match = bgImage.match(/url\(["']?([^"')]+)["']?\)/);
      if (match && match[1]) {
        addResource(match[1], 'image');
      }
    }

    // 通用懒加载属性
    ['data-src', 'data-original', 'data-url'].forEach(attr => {
      const val = el.getAttribute(attr);
      if (val && (val.startsWith('http') || val.startsWith('//'))) {
        const type = getResourceType(val, null);
        if (type) addResource(val, type);
      }
    });
  }

  function scanDOM() {
    // 图片
    document.querySelectorAll('img').forEach(scanElement);
    // 视频
    document.querySelectorAll('video').forEach(scanElement);
    // 音频
    document.querySelectorAll('audio').forEach(scanElement);
    // 链接
    document.querySelectorAll('a[href]').forEach(scanElement);
    // source 标签
    document.querySelectorAll('source[src], source[srcset]').forEach(scanElement);
    // 带 background-image 的元素
    document.querySelectorAll('[style*="background-image"]').forEach(scanElement);
    // 带懒加载属性的元素
    document.querySelectorAll('[data-src], [data-original], [data-url]').forEach(scanElement);
    // picture 标签
    document.querySelectorAll('picture source[srcset]').forEach(scanElement);
  }

  // ── MutationObserver 增量扫描 ──
  function observeNewElements() {
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            scanElement(node);
            // 扫描子树
            if (node.querySelectorAll) {
              node.querySelectorAll('img, video, audio, a[href], source, [style*="background-image"], [data-src], [data-original], [data-url]').forEach(scanElement);
            }
          }
        });
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  // ── 通信：与 popup 交互 ──
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'getResources') {
      const filter = msg.filter || {};
      let list = Array.from(sniffedResources.values());

      if (filter.type && filter.type !== 'all') {
        list = list.filter(r => r.type === filter.type);
      }
      if (filter.currentPage) {
        list = list.filter(r => r.pageUrl === location.href);
      }
      list.sort((a, b) => b.timestamp - a.timestamp);
      sendResponse({ resources: list.slice(0, 200) });
    }

    if (msg.type === 'clearResources') {
      sniffedResources.clear();
      sendResponse({ success: true });
    }

    return true;
  });

  // ── 初始化 ──
  try { interceptXHR(); } catch (e) {}
  try { interceptFetch(); } catch (e) {}

  if (document.readyState !== 'loading') {
    scanDOM();
  } else {
    document.addEventListener('DOMContentLoaded', scanDOM);
  }

  observeNewElements();
  setInterval(scanDOM, 3000);
})();
