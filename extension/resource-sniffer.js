// === resource-types.js ===
// douyin-live-assistant - 资源类型映射
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.TYPE_MAP = {
  jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',svg:'image',bmp:'image',ico:'image',
  mp4:'video',webm:'video',mov:'video',avi:'video',mkv:'video',flv:'video',wmv:'video',mpg:'video',mpeg:'video',ts:'video',m3u8:'video',
  mp3:'audio',wav:'audio',ogg:'audio',flac:'audio',aac:'audio',wma:'audio',m4a:'audio',
  pdf:'document',doc:'document',docx:'document',xls:'document',xlsx:'document',ppt:'document',pptx:'document',
  zip:'document',rar:'document','7z':'document',txt:'document',csv:'document',json:'document',xml:'document'
};

window.__DYLIVE_SHARED__.MIME_MAP = {
  'image/jpeg':'image','image/png':'image','image/gif':'image','image/webp':'image','image/svg+xml':'image','image/bmp':'image','image/x-icon':'image',
  'video/mp4':'video','video/webm':'video','video/quicktime':'video','video/x-msvideo':'video','video/x-matroska':'video','video/x-flv':'video','video/x-ms-wmv':'video','video/mpeg':'video','video/MP2T':'video','video/mp2t':'video',
  'application/vnd.apple.mpegurl':'video','application/x-mpegURL':'video','application/x-mpegurl':'video',
  'audio/mpeg':'audio','audio/wav':'audio','audio/ogg':'audio','audio/flac':'audio','audio/aac':'audio','audio/x-ms-wma':'audio','audio/mp4':'audio','audio/x-m4a':'audio',
  'application/pdf':'document','application/zip':'document','application/x-rar-compressed':'document','application/x-7z-compressed':'document',
  'application/msword':'document','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'document',
  'application/vnd.ms-excel':'document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'document',
  'application/vnd.ms-powerpoint':'document','application/vnd.openxmlformats-officedocument.presentationml.presentation':'document',
  'text/csv':'document','application/json':'document','text/xml':'document','application/xml':'document'
};

window.__DYLIVE_SHARED__.URL_TYPE_PATTERNS = [
  [/\/video\//i,'video'],[/\/play\//i,'video'],[/\/audio\//i,'audio'],
  [/\.m4s(\?|$)/i,'video'],[/\.ts(\?|$)/i,'video'],[/\.mp4(\?|$)/i,'video'],
  [/\.m3u8(\?|$)/i,'video'],[/\.flv(\?|$)/i,'video'],[/\.mov(\?|$)/i,'video'],
  [/\.mp3(\?|$)/i,'audio'],[/\.wav(\?|$)/i,'audio'],[/\.aac(\?|$)/i,'audio'],[/\.m4a(\?|$)/i,'audio'],
  [/douyinvod\.com/i,'video'],[/douyincdn/i,'video'],[/bytecdn/i,'video'],
];
// === resource-panel-template.js ===
// P2-12: ResourcePanel 内联 HTML 提取为独立文件
// build.js 会将此文件拼接在 resource-sniffer.js 之前
(function() {
  'use strict';
  var RPT = window.__ResourcePanelTemplate = window.__ResourcePanelTemplate || {};

  RPT.panelCSS = 'position:fixed;top:0;right:0;width:380px;height:100vh;background:#1a1a2e;z-index:99999;transform:translateX(100%);transition:transform .3s ease;display:flex;flex-direction:column;font-family:"Microsoft YaHei",sans-serif;font-size:13px;color:#e0e0e0;box-shadow:-2px 0 12px rgba(0,0,0,.5)';
  RPT.maskCSS = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.3);z-index:99998;display:none';
  RPT.headerCSS = 'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #333;background:#16213e;flex-shrink:0';
  RPT.toolbarCSS = 'display:flex;align-items:center;gap:8px;padding:8px 16px;border-bottom:1px solid #2a2a4a;flex-wrap:wrap;flex-shrink:0';
  RPT.listCSS = 'flex:1;overflow-y:auto;padding:0 16px';
  RPT.footerCSS = 'display:flex;flex-direction:column;gap:6px;padding:10px 16px;border-top:1px solid #333;background:#16213e;flex-shrink:0';

  RPT.typeOptions = '<option value="all">全部</option><option value="image">图片</option><option value="video">视频</option><option value="audio">音频</option><option value="document">文档</option>';
  RPT.sortOptions = '<option value="time">时间</option><option value="name">名称</option><option value="size">大小</option><option value="type">类型</option>';

  RPT.footerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between">' +
    '<span id="dylive-rs-count" style="font-size:12px;color:#999">已选 0 项</span>' +
    '<div style="display:flex;align-items:center;gap:8px">' +
    '<label style="font-size:11px;color:#999;cursor:pointer"><input type="checkbox" id="dylive-rs-select-all" style="vertical-align:middle;cursor:pointer"> 全选</label>' +
    '<button id="dylive-rs-batch-dl" style="background:#fe2c55;color:#fff;border:none;border-radius:4px;padding:6px 16px;font-size:13px;cursor:pointer;opacity:.5" disabled>批量下载</button>' +
    '</div></div>' +
    '<div style="display:flex;align-items:center;gap:6px">' +
    '<span style="font-size:11px;color:#888">下载目录:</span>' +
    '<span id="dylive-rs-dldir" style="font-size:11px;color:#ccc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1" title="">加载中...</span>' +
    '<button id="dylive-rs-chdir" style="background:#444;color:#ccc;border:none;border-radius:3px;padding:2px 8px;font-size:11px;cursor:pointer">更改</button>' +
    '</div>';

  RPT.btnStyle = { basic: 'background:#444;color:#ccc;border:none;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer' };
  RPT.selectStyle = 'background:#2a2a4a;color:#e0e0e0;border:1px solid #444;border-radius:4px;padding:4px 8px;font-size:12px;cursor:pointer';
})();

// === resource-sniffer.js ===


  var ResourceSniffer = (function() {
    const map = new Map();
    const MAX = 500;
    var _refreshTimer = null;

    const TYPE_MAP = {
      jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',svg:'image',bmp:'image',ico:'image',
      mp4:'video',webm:'video',mov:'video',avi:'video',mkv:'video',flv:'video',wmv:'video',mpg:'video',mpeg:'video',ts:'video',m3u8:'video',
      mp3:'audio',wav:'audio',ogg:'audio',flac:'audio',aac:'audio',wma:'audio',m4a:'audio',
      pdf:'document',doc:'document',docx:'document',xls:'document',xlsx:'document',ppt:'document',pptx:'document',
      zip:'document',rar:'document','7z':'document',txt:'document',csv:'document',json:'document',xml:'document'
    };

    const MIME_MAP = {
      'image/jpeg':'image','image/png':'image','image/gif':'image','image/webp':'image','image/svg+xml':'image','image/bmp':'image','image/x-icon':'image',
      'video/mp4':'video','video/webm':'video','video/quicktime':'video','video/x-msvideo':'video','video/x-matroska':'video','video/x-flv':'video','video/x-ms-wmv':'video','video/mpeg':'video','video/MP2T':'video','video/mp2t':'video',
      'application/vnd.apple.mpegurl':'video','application/x-mpegURL':'video','application/x-mpegurl':'video',
      'audio/mpeg':'audio','audio/wav':'audio','audio/ogg':'audio','audio/flac':'audio','audio/aac':'audio','audio/x-ms-wma':'audio','audio/mp4':'audio','audio/x-m4a':'audio',
      'application/pdf':'document','application/zip':'document','application/x-rar-compressed':'document','application/x-7z-compressed':'document',
      'application/msword':'document','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'document',
      'application/vnd.ms-excel':'document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'document',
      'application/vnd.ms-powerpoint':'document','application/vnd.openxmlformats-officedocument.presentationml.presentation':'document',
      'text/csv':'document','application/json':'document','text/xml':'document','application/xml':'document'
    };

    // URL 路径关键词 → 类型（MIME/扩展名均不匹配时兜底）
    const URL_TYPE_PATTERNS = [
      [/\/video\//i,'video'],[/\/play\//i,'video'],[/\/audio\//i,'audio'],
      [/\.m4s(\?|$)/i,'video'],[/\.ts(\?|$)/i,'video'],[/\.mp4(\?|$)/i,'video'],
      [/\.m3u8(\?|$)/i,'video'],[/\.flv(\?|$)/i,'video'],[/\.mov(\?|$)/i,'video'],
      [/\.mp3(\?|$)/i,'audio'],[/\.wav(\?|$)/i,'audio'],[/\.aac(\?|$)/i,'audio'],[/\.m4a(\?|$)/i,'audio'],
      [/douyinvod\.com/i,'video'],[/douyincdn/i,'video'],[/bytecdn/i,'video'],
    ];

    function getType(url, mime) {
      if (mime && MIME_MAP[mime]) return MIME_MAP[mime];
      try {
        const ext = new URL(url, location.origin).pathname.split('.').pop().toLowerCase();
        if (TYPE_MAP[ext]) return TYPE_MAP[ext];
        // URL 模式兜底：MIME 未知且无标准扩展名时按路径匹配
        for (var pi = 0; pi < URL_TYPE_PATTERNS.length; pi++) {
          if (URL_TYPE_PATTERNS[pi][0].test(url)) return URL_TYPE_PATTERNS[pi][1];
        }
      } catch(e) {}
      return null;
    }

    // 获取当前活跃的 <video> 元素：播放中 > currentTime 更大
    function getActiveVideo() {
      var videos = document.querySelectorAll('video');
      var best = null;
      for (var i = 0; i < videos.length; i++) {
        var v = videos[i];
        if (!best) { best = v; continue; }
        if (!v.paused && best.paused) { best = v; continue; }
        if (v.paused && !best.paused) continue;
        if (v.currentTime > best.currentTime) best = v;
      }
      if (!best || (best.paused && best.currentTime === 0)) return null;
      return best;
    }

    // 从当前播放的 video 元素的祖先卡片中提取作者名（feed 页多视频场景）
    function getActiveVideoAuthor() {
      var best = getActiveVideo();
      if (!best) return null;
      var card = best.closest('[class*="feed"], [class*="item"], [class*="card"], [class*="player"], div');
      if (!card) return null;
      var nameEls = card.querySelectorAll('[class*="author"],[class*="account"],[class*="user"] a[href*="/user/"],a[href*="/user/"] span,a[href*="/user/"]');
      for (var ni = 0; ni < nameEls.length; ni++) {
        var txt = (nameEls[ni].textContent || '').trim();
        if (txt.length >= 2 && txt.length <= 30 && !/^[a-zA-Z0-9_-]{20,}$/.test(txt)) {
          return txt;
        }
      }
      return null;
    }

    function getPageContext() {
      var title = document.title || '';
      var author = '';
      var videoTitle = '';
      var m, step = '';

      m = title.match(/^(.+?)(?:的直播间|正在直播)/);
      if (m) { step = 'live'; return logCtx({ author: sanitizeFileName(m[1]), title: '[直播]' }, step); }

      m = title.match(/^(.+?)\s*-\s*(?:抖音直播|抖音搜索|抖音)/);
      if (m) {
        videoTitle = sanitizeFileName(m[1]);
      } else {
        var idx = title.indexOf(' - ');
        if (idx > 0) videoTitle = sanitizeFileName(title.substring(0, idx));
        else videoTitle = sanitizeFileName(title);
      }

      // 增强：优先从 meta 标签获取标题
      if (/^抖音/.test(videoTitle) || videoTitle.length <= 14) {
        var ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) {
          var ogTxt = ogTitle.getAttribute('content') || '';
          if (ogTxt.length > 14 && !/^抖音/.test(ogTxt)) {
            videoTitle = sanitizeFileName(ogTxt).substring(0, 60);
            step = 'og-title';
          }
        }
      }

      // 增强：从页面脚本变量提取标题（抖音常用 window.__INITIAL_STATE__）
      if (/^抖音/.test(videoTitle) || videoTitle.length <= 14) {
        try {
          var scripts = document.querySelectorAll('script');
          for (var si = 0; si < scripts.length; si++) {
            var scriptContent = scripts[si].textContent || '';
            var titleMatch = scriptContent.match(/"title"\s*:\s*"([^"]{10,200})"/);
            if (titleMatch && !/^抖音/.test(titleMatch[1])) {
              videoTitle = sanitizeFileName(titleMatch[1]).substring(0, 60);
              step = 'script-title';
              break;
            }
          }
        } catch(e) {}
      }

      // 增强：从页面数据属性提取标题
      if (/^抖音/.test(videoTitle) || videoTitle.length <= 14) {
        var dataTitle = document.querySelector('[data-e2e*="title"], [data-title], [data-video-title], [class*="video-title"], [class*="video-desc"]');
        if (dataTitle) {
          var dtTxt = (dataTitle.textContent || dataTitle.getAttribute('data-title') || '').trim();
          if (dtTxt.length >= 5 && dtTxt.length <= 200 && !/^(抖音|推荐|精选|关注|同城|热点|直播|朋友|商城|我|消息|首页|搜索|Douyin)/.test(dtTxt)) {
            videoTitle = sanitizeFileName(dtTxt).substring(0, 60);
            step = 'data-title';
          }
        }
      }

      if (/^抖音/.test(videoTitle) && videoTitle.length <= 14) {
        var av = getActiveVideo();
        if (av) {
          var vc = av.closest('[class*="feed"], [class*="item"], [class*="card"], [class*="player"], div');
          if (vc) {
            var descEls = vc.querySelectorAll('[class*="desc"],[class*="title"],[class*="content"],[data-e2e="video-desc"],[class*="video-info"] span,[class*="video-text"],p[class*="desc"],span[class*="desc"],[class*="caption"],[class*="info-text"]');
            for (var di = 0; di < descEls.length; di++) {
              var dtxt = (descEls[di].textContent || '').trim();
              if (dtxt.length >= 5 && dtxt.length <= 200 && !/^(抖音|推荐|精选|关注|同城|热点|直播|朋友|商城|我|消息|首页|搜索|Douyin)/.test(dtxt)) {
                videoTitle = sanitizeFileName(dtxt).substring(0, 60);
                step = 'video-card-title';
                break;
              }
            }
          }
        }
      }

      author = getActiveVideoAuthor();
      if (author) { step = 'active-video'; }

      if (!author) {
        var ogAuthor = document.querySelector('meta[property="og:author"], meta[name="author"]');
        if (ogAuthor) {
          var ogAuth = ogAuthor.getAttribute('content') || '';
          if (ogAuth.length >= 2 && ogAuth.length <= 30) {
            author = ogAuth.trim();
            step = 'og-author';
          }
        }
      }

      if (!author) {
        var authorSelectors = [
          '[data-e2e="feed-active-title"]',
          '.account-name', '.author-name', '.user-name',
          '[class*="author-name"]', '[class*="account-name"]',
          '.user-info .name', 'a[href*="/user/"] span',
          '[class*="nickname"]', '[class*="username"]',
          '[data-e2e="user-name"]', '[data-e2e="author-name"]'
        ];
        for (var i = 0; i < authorSelectors.length; i++) {
          try {
            var el = document.querySelector(authorSelectors[i]);
            if (el && el.textContent && el.textContent.trim().length > 0) {
              author = el.textContent.trim();
              step = 'selector';
              break;
            }
          } catch(e) {}
        }
      }

      if (!author) {
        var scripts = document.querySelectorAll('script');
        for (var si = 0; si < scripts.length; si++) {
          var scriptContent = scripts[si].textContent || '';
          var authorMatch = scriptContent.match(/"nickname"\s*:\s*"([^"]{2,30})"/);
          if (authorMatch) {
            author = authorMatch[1];
            step = 'script-author';
            break;
          }
        }
      }

      if (!author) {
        var videos = document.querySelectorAll('video');
        for (var vi = 0; vi < videos.length; vi++) {
          var card = videos[vi].closest('[class*="feed"], [class*="item"], [class*="card"], [class*="player"], div');
          if (!card) continue;
          var nameEls = card.querySelectorAll('[class*="author"],[class*="account"],[class*="user"] a[href*="/user/"],a[href*="/user/"] span,a[href*="/user/"],[class*="nickname"]');
          for (var ni = 0; ni < nameEls.length; ni++) {
            var txt = (nameEls[ni].textContent || '').trim();
            if (txt.length >= 2 && txt.length <= 30 && !/^[a-zA-Z0-9_-]{20,}$/.test(txt)) {
              author = txt;
              step = 'card';
              break;
            }
          }
          if (author) break;
        }
      }

      if (!author) {
        var userLinks = document.querySelectorAll('a[href*="/user/"]');
        for (var j = 0; j < userLinks.length; j++) {
          var txt = (userLinks[j].textContent || '').trim();
          if (txt.length >= 2 && txt.length <= 30 && !/^[a-zA-Z0-9_-]{20,}$/.test(txt)) {
            author = txt;
            step = 'user-link';
            break;
          }
        }
      }

      if (!author) {
        m = title.match(/^(.+?)(?:的主页|的作品|的喜欢)/);
        if (m) { author = sanitizeFileName(m[1]); step = 'profile'; }
      }

      if (!author) { author = 'Douyin'; step = 'fallback'; }
      if (!videoTitle || videoTitle.length < 2) {
        videoTitle = new Date().toISOString().slice(0,10).replace(/-/g,'');
      }

      return logCtx({ author: sanitizeFileName(author), title: videoTitle }, step);
    }

    function logCtx(ctx, step) {
      console.log('[ResourceSniffer] ctx step=' + step + ' → author=' + ctx.author + ' title=' + ctx.title + ' | doc.title=' + (document.title||'').substring(0,40));
      return ctx;
    }

    function sanitizeFileName(s) {
      return s.replace(/[<>:"/\\|?*\n\r\t]/g, '').replace(/\s+/g, '_').substring(0, 40);
    }

    function buildName(url, type, ctx) {
      try {
        if (!ctx || !ctx.author) ctx = getPageContext();
        var ext = '';
        try {
          var u = new URL(url, location.origin);
          var path = u.pathname;
          var extMatch = path.match(/\.(\w+)(\?|$)/);
          if (extMatch) ext = '.' + extMatch[1].toLowerCase();
        } catch(e) {}
        if (!ext) {
          var extMap = {image: '.jpg', video: '.mp4', audio: '.mp3', document: '.bin'};
          ext = extMap[type] || '.bin';
        }
        var safeAuthor = ctx.author ? sanitizeFileName(ctx.author).substring(0, 20) : 'Douyin';
        var safeTitle = ctx.title ? sanitizeFileName(ctx.title).substring(0, 40) : '';
        if (ctx.title === '[直播]') {
          var d = new Date();
          var ts = String(d.getHours()).padStart(2,'0') + String(d.getMinutes()).padStart(2,'0') + String(d.getSeconds()).padStart(2,'0');
          return safeAuthor + '_' + ts + ext;
        } else if (safeTitle) {
          return safeAuthor + '_' + safeTitle + ext;
        } else {
          return safeAuthor + '_' + Date.now() + ext;
        }
      } catch(e) { return type + '_' + Date.now() + '.mp4'; }
    }

    function getName(url, type) {
      try {
        var ctx = getPageContext();
        var finalName = buildName(url, type, ctx);
        console.log('[ResourceSniffer] getName: ' + type + ' | author=' + ctx.author + ' title=' + ctx.title + ' → ' + finalName);
        return finalName;
      } catch(e) { return type + '_' + Date.now(); }
    }

    function add(url, type, size, mime) {
      if (!url||url.startsWith('data:')||url.startsWith('blob:')||url.length<10) return;
      if (!type) type = getType(url, mime)||'document';
      var ctx = getPageContext();
      var isFeed = document.querySelectorAll('video').length > 1;
      if (map.has(url)) {
        var old = map.get(url);
        if (!isFeed && old.ctx && old.ctx.author && old.ctx.author !== 'Douyin') {
          old.filename = buildName(url, type, old.ctx);
        } else {
          old.ctx = ctx;
          old.filename = getName(url, type);
        }
        old.timestamp = Date.now();
        return;
      }
      if (map.size>=MAX) { const first=map.keys().next().value; map.delete(first); }
      var isM3u8 = type === 'video' && /\.m3u8($|\?)/i.test(url);
      var isAudio = type === 'audio';
      map.set(url, { url:url, type:type, filename:getName(url,type), size:size||null, pageUrl:location.href, timestamp:Date.now(), ctx:ctx, isM3u8:isM3u8, isAudio:isAudio });
      if (isM3u8) {
        var m3u8Ctx = ctx;
        var toDel = [];
        map.forEach(function(v, k) {
          if (k === url) return;
          if (v.type === 'video' && !v.isM3u8 && v.pageUrl === location.href &&
              m3u8Ctx && v.ctx && m3u8Ctx.author && v.ctx.author &&
              m3u8Ctx.author === v.ctx.author && m3u8Ctx.title === v.ctx.title) {
            toDel.push(k);
          }
        });
        toDel.forEach(function(k) { map.delete(k); });
      }
    }

    // 捕获当前页已加载 video 标签的 MSE Blob URL（抖音在 video.src 设 blob:... 后会通过 fetch 拉分段）
    function _captureCurrentMSEVideo() {
      var videos = document.querySelectorAll('video');
      for (var i = 0; i < videos.length; i++) {
        var src = videos[i].src || videos[i].currentSrc;
        if (!src || !src.startsWith('blob:')) continue;
        // 缓存此 video 元素的 src，标记为 MSE 模式
        var v = videos[i];
        if (!v.__dylive_mse_tracked) {
          v.__dylive_mse_tracked = true;
          console.log('[MSE-sniff] 检测到 MSE video:', src);
        }
      }
    }

    window.__dylive_mse_segments = { video: [], audio: [], init: '' };

    function _captureMSESegment(url) {
      if (!url) return;
      if (/\/media-video-/.test(url)) {
        if (window.__dylive_mse_segments.video.indexOf(url) === -1) {
          window.__dylive_mse_segments.video.push(url);
        }
      } else if (/\/media-audio-/.test(url)) {
        if (window.__dylive_mse_segments.audio.indexOf(url) === -1) {
          window.__dylive_mse_segments.audio.push(url);
        }
      } else if (/\/media-init-/.test(url)) {
        window.__dylive_mse_segments.init = url;
      }
    }

    function interceptXHR() {
      var _open=XMLHttpRequest.prototype.open, _send=XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open=function(m,u){this._u=u;return _open.apply(this,arguments)};
      XMLHttpRequest.prototype.send=function(){var x=this,u=x._u;if(u){x.addEventListener('load',function(){var ct=x.getResponseHeader('Content-Type')||'',cl=x.getResponseHeader('Content-Length'),sz=cl?parseInt(cl):null,mi=ct.split(';')[0].trim(),t=getType(u,mi);if(t&&MIME_MAP[mi])add(u,t,sz,mi);_captureMSESegment(u)})}return _send.apply(this,arguments)};
    }

    function interceptFetch() {
      var _f=window.fetch;window.fetch=function(i,o){var u=typeof i==='string'?i:(i&&i.url);return _f.apply(this,arguments).then(function(r){if(u&&r&&r.headers){var ct=r.headers.get('Content-Type')||'',cl=r.headers.get('Content-Length'),sz=cl?parseInt(cl):null,mi=ct.split(';')[0].trim(),t=getType(u,mi);if(t&&MIME_MAP[mi])add(u,t,sz,mi);_captureMSESegment(u)}return r})};
    }

    function extractSrcset(ss){if(!ss)return[];return ss.split(',').map(function(p){var m=p.trim().match(/^(\S+)/);return m?m[1]:null}).filter(Boolean)}

    function scanDOM() {
      document.querySelectorAll('img[src],img[data-src],img[data-original],img[data-url]').forEach(function(el){
        var s=el.src||el.getAttribute('data-src')||el.getAttribute('data-original')||el.getAttribute('data-url');
        if(s)add(s,'image');
        var ss=el.getAttribute('srcset')||el.getAttribute('data-srcset');
        if(ss)extractSrcset(ss).forEach(function(u){add(u,'image')});
        var p=el.closest('picture');
        if(p)p.querySelectorAll('source[srcset]').forEach(function(src){extractSrcset(src.getAttribute('srcset')).forEach(function(u){add(u,'image')})});
      });
      document.querySelectorAll('video[src],video[data-src],video source[src],audio[src],audio[data-src],audio source[src]').forEach(function(el){
        var s=el.src||el.getAttribute('data-src'),t=el.tagName.toLowerCase();
        if(s){var tp=t==='audio'?'audio':'video';add(s,tp)}
        if(el.tagName.toLowerCase()==='source'){var pt=(el.parentElement||{}).tagName;tp=(pt||'').toLowerCase()==='audio'?'audio':'video';add(s,tp)}
      });
      // 捕获视频封面图
      document.querySelectorAll('video[poster]').forEach(function(el){
        var p = el.getAttribute('poster');
        if (p && (p.startsWith('http') || p.startsWith('//'))) add(p, 'image');
      });
      // 补充：捕获运行时设 src（无 DOM 属性）的视频，跳过 blob
      document.querySelectorAll('video:not([src]):not([data-src])').forEach(function(v){
        var cs = v.currentSrc;
        if (cs && !cs.startsWith('blob:') && cs !== location.href) add(cs, 'video');
      });
      document.querySelectorAll('a[href]:not([href^="javascript:"]):not([href^="#"]):not([href^="mailto:"])').forEach(function(el){
        var t=getType(el.href,null);if(t)add(el.href,t);
      });
      document.querySelectorAll('[style*="background-image"]').forEach(function(el){
        var m=(el.style.backgroundImage||'').match(/url\(["']?([^"')]+)["']?\)/);
        if(m&&m[1])add(m[1],'image');
      });
      ['data-src','data-original','data-url'].forEach(function(a){document.querySelectorAll('['+a+']').forEach(function(el){
        var v=el.getAttribute(a);if(v&&(v.startsWith('http')||v.startsWith('//'))){var t=getType(v,null);if(t)add(v,t)}
      })});
    }

    function observeMutations() {
      new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){
        if(n.nodeType===1){scanElement(n);if(n.querySelectorAll)n.querySelectorAll('img,video,audio,a[href],source,[style*="background-image"],[data-src],[data-original],[data-url]').forEach(scanElement)}
      })})}).observe(document.documentElement,{childList:true,subtree:true});
    }

    function scanElement(el) {
      var t=el.tagName.toLowerCase();
      if(t==='img'){var s=el.src||el.getAttribute('data-src')||el.getAttribute('data-original');if(s)add(s,'image')}
      if(t==='video'||t==='audio'){var s=el.src||el.getAttribute('data-src');if(s)add(s,t==='audio'?'audio':'video');var p=el.getAttribute('poster');if(p&&(p.startsWith('http')||p.startsWith('//')))add(p,'image')}
      if(t==='a'){var h=el.href;if(h&&!h.startsWith('javascript:')&&!h.startsWith('#')){var tp=getType(h,null);if(tp)add(h,tp)}}
      if(t==='source'){var s=el.src;if(s){var pt=(el.parentElement||{}).tagName,tp=(pt||'').toLowerCase()==='audio'?'audio':'video';add(s,tp)}}
      var bg=(el.style||{}).backgroundImage||'';if(bg){var m=bg.match(/url\(["']?([^"')]+)["']?\)/);if(m)add(m[1],'image')}
    }

    return {
      getAll: function(filter) {
        var nowCtx = getPageContext();
        var hasLingeringFallback = false;
        // 检测是否 feed 多视频页（多个 video 元素意味着可能有多个博主）
        var isFeedPage = document.querySelectorAll('video').length > 1;
        map.forEach(function(r,k){
          // 仅刷新当前页面+兜底命名的资源（打开面板时DOM已就绪，能拿到博主名）
          // feed 页：已分配真实作者的不再全局覆盖（每个视频资源属于各自博主）
          var needsRefresh = r.pageUrl === location.href && (!r.ctx || !r.ctx.author || r.ctx.author === 'Douyin');
          if (!needsRefresh && isFeedPage) {
            // feed 页资源已有作者 → 保持，仅更新 filename
            r.filename = buildName(k, r.type, r.ctx);
            return;
          }
          if (r.pageUrl === location.href && (!r.ctx || !r.ctx.author || r.ctx.author === 'Douyin')) {
            r.ctx = nowCtx;
            if (!nowCtx || !nowCtx.author || nowCtx.author === 'Douyin') hasLingeringFallback = true;
          }
          r.filename = buildName(k, r.type, r.ctx);
        });
        // 仍有兜底命名 → 后台延迟重试（等待 DOM 中博主名异步加载）
        if (hasLingeringFallback && !_refreshTimer) {
          _refreshTimer = setTimeout(function() {
            _refreshTimer = null;
            var retryCtx = getPageContext();
            if (retryCtx && retryCtx.author && retryCtx.author !== 'Douyin') {
              var updated = false;
              map.forEach(function(r,k) {
                if (r.pageUrl === location.href && (!r.ctx || !r.ctx.author || r.ctx.author === 'Douyin')) {
                  r.ctx = retryCtx;
                  r.filename = buildName(k, r.type, r.ctx);
                  updated = true;
                }
              });
              if (updated) window.dispatchEvent(new CustomEvent('dylive-names-updated'));
            }
          }, 3000);
        }
        console.log('[ResourceSniffer] getAll refreshed ' + map.size + ' resources');
        var list=Array.from(map.values());
        if(filter&&filter.type&&filter.type!=='all')list=list.filter(function(r){return r.type===filter.type});
        if(filter&&filter.currentPage)list=list.filter(function(r){return r.pageUrl===location.href});
        var sortBy=(filter&&filter.sortBy)||'time';
        var sortOrder=(filter&&filter.sortOrder)||'desc';
        if(sortBy==='name'){list.sort(function(a,b){return sortOrder==='asc'?a.filename.localeCompare(b.filename):b.filename.localeCompare(a.filename)})}
        else if(sortBy==='size'){list.sort(function(a,b){var sa=a.size||0,sb=b.size||0;return sortOrder==='asc'?sa-sb:sb-sa})}
        else if(sortBy==='type'){var to={image:0,video:1,audio:2,document:3};list.sort(function(a,b){var va=to[a.type]||99,vb=to[b.type]||99;return sortOrder==='asc'?va-vb:vb-va})}
        else{list.sort(function(a,b){return sortOrder==='asc'?a.timestamp-b.timestamp:b.timestamp-a.timestamp})}
        return list;
      },
      clear: function(){map.clear()},
      init: function(){
        try{interceptXHR()}catch(e){console.warn('[ResourceSniffer] interceptXHR failed:', e);}
        try{interceptFetch()}catch(e){console.warn('[ResourceSniffer] interceptFetch failed:', e);}
        if(document.readyState!=='loading'){scanDOM();_captureCurrentMSEVideo();}
        else document.addEventListener('DOMContentLoaded',function(){scanDOM();_captureCurrentMSEVideo();});

        // P1-B6: 在扩展环境下复用统一 DomObserver，避免重复 MutationObserver
        var sharedObserver = (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.DomObserver);
        if (sharedObserver) {
          sharedObserver.onMutation(function() { scanDOM(); _captureCurrentMSEVideo(); });
        } else {
          observeMutations();
        }

        // P1-B7: visibilitychange 暂停/恢复周期性扫描，减少后台资源消耗
        var scanTimer = setInterval(function(){scanDOM();_captureCurrentMSEVideo();},3000);
        document.addEventListener('visibilitychange', function() {
          if (document.hidden) {
            clearInterval(scanTimer);
            scanTimer = null;
          } else if (!scanTimer) {
            scanDOM();
            _captureCurrentMSEVideo();
            scanTimer = setInterval(function(){scanDOM();_captureCurrentMSEVideo();},3000);
          }
        });
      },
      _scanDOM: function(){scanDOM();_captureCurrentMSEVideo();},
      // 返回当前页视频 URL 列表，按捕获时间倒序（最新的≈当前播放）
      _getCurrentVideoUrls: function() {
        var items = [];
        var seen = {};
        map.forEach(function(r) {
          if (r.pageUrl !== location.href || r.type !== 'video' || !r.url) return;
          var u = r.url;
          if (u.startsWith('blob:') || u.startsWith('data:') || seen[u]) return;
          var lower = u.toLowerCase();
          if (lower.endsWith('.ts') && lower.indexOf('.m3u8') === -1) return;
          seen[u] = true;
          items.push({ url: u, ts: r.timestamp || 0, isM3u8: /\.m3u8($|\?)/i.test(u) });
        });
        items.sort(function(a, b) {
          if (a.isM3u8 !== b.isM3u8) return b.isM3u8 - a.isM3u8;
          return b.ts - a.ts;
        });
        return items.map(function(item) { return item.url; });
      },

      // 返回最近 maxAgeMs 毫秒内捕获的视频 URL（带时间戳）
      _getRecentVideoUrls: function(maxAgeMs) {
        var items = [];
        var seen = {};
        var now = Date.now();
        map.forEach(function(r) {
          if (r.pageUrl !== location.href || r.type !== 'video' || !r.url) return;
          var u = r.url;
          if (u.startsWith('blob:') || u.startsWith('data:') || seen[u]) return;
          var lower = u.toLowerCase();
          if (lower.endsWith('.ts') && lower.indexOf('.m3u8') === -1) return;
          if (now - (r.timestamp || 0) > maxAgeMs) return;
          seen[u] = true;
          items.push({ url: u, ts: r.timestamp || 0 });
        });
        items.sort(function(a, b) { return b.ts - a.ts; });
        return items;
      }
    };
  })();

  const ResourcePanel = (function() {
    var API = window.__DYLIVE_API__;
    let visible = false;
    let panel = null;
    let mask = null;
    let selectedUrls = new Set();
    let downloadDir = '';
    /* P2-9: LRU 淘汰机制的 videoCache（容量 5，超出时淘汰最久未访问 + revoke） */
    var videoCache = (function() {
      var _max = 5;
      var _keys = [];  // 访问序列表，最近访问排在末尾
      var _map = new Map();

      function _evict() {
        while (_keys.length > _max) {
          var oldest = _keys.shift();
          var blobUrl = _map.get(oldest);
          if (blobUrl) {
            try { URL.revokeObjectURL(blobUrl); } catch(e) {}
          }
          _map.delete(oldest);
        }
      }

      return {
        get: function(k) {
          var idx = _keys.indexOf(k);
          if (idx !== -1) { _keys.splice(idx, 1); _keys.push(k); }
          return _map.get(k);
        },
        set: function(k, v) {
          var idx = _keys.indexOf(k);
          if (idx !== -1) _keys.splice(idx, 1);
          _keys.push(k);
          _map.set(k, v);
          _evict();
        },
        has: function(k) { return _map.has(k); },
        delete: function(k) {
          var idx = _keys.indexOf(k);
          if (idx !== -1) _keys.splice(idx, 1);
          var blobUrl = _map.get(k);
          if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch(e) {} }
          _map.delete(k);
        }
      };
    })();

    /* --- Toast 通知 --- */
    function showToast(msg, type) {
      type = type || 'info';
      var t = document.getElementById('dylive-toast');
      if (t) { t.remove(); clearTimeout(t.__timer); }
      t = document.createElement('div');
      t.id = 'dylive-toast';
      var colors = { success: '#07c160', error: '#fe2c55', info: '#3a8ee6', warn: '#ff9500' };
      t.style.cssText = 'position:fixed;bottom:40px;left:50%;transform:translateX(-50%);z-index:9999999;'
        + 'background:' + (colors[type] || '#333') + ';color:#fff;padding:10px 24px;border-radius:6px;font-size:13px;'
        + 'font-family:"Microsoft YaHei",sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.3);'
        + 'transition:opacity .3s;pointer-events:none;max-width:90vw;word-break:break-all';
      t.textContent = msg;
      document.body.appendChild(t);
      t.__timer = setTimeout(function() { t.style.opacity = '0'; setTimeout(function() { if (t.parentNode) t.remove(); }, 300); }, 3000);
    }

    function initDownloadDir(cb) {
      API.getDownloadsPath().then(function(r) {
        downloadDir = (r && r.path) || '';
        if (cb) cb();
      });
    }

    function formatSize(bytes) {
      if (!bytes) return '未知';
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / 1048576).toFixed(1) + ' MB';
    }

    var sortBy = 'time', sortOrder = 'desc';

    function create() {
      var RPT = window.__ResourcePanelTemplate || {};
      mask = document.createElement('div');
      mask.id = 'dylive-resource-mask';
      mask.style.cssText = RPT.maskCSS || 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.3);z-index:99998;display:none';
      mask.onclick = hide;

      panel = document.createElement('div');
      panel.id = 'dylive-resource-panel';
      panel.style.cssText = RPT.panelCSS || 'position:fixed;top:0;right:0;width:380px;height:100vh;background:#1a1a2e;z-index:99999;transform:translateX(100%);transition:transform .3s ease;display:flex;flex-direction:column;font-family:"Microsoft YaHei",sans-serif;font-size:13px;color:#e0e0e0;box-shadow:-2px 0 12px rgba(0,0,0,.5)';

      // 头部（基于模板 CSS）
      var header = document.createElement('div');
      header.style.cssText = RPT.headerCSS || 'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #333;background:#16213e;flex-shrink:0';
      header.innerHTML = '<span style="font-size:15px;font-weight:bold;color:#fe2c55">资源下载</span>';

      var closeBtn = document.createElement('button');
      closeBtn.textContent = '\u00d7';
      closeBtn.style.cssText = 'background:none;border:none;color:#999;font-size:20px;cursor:pointer;line-height:1;padding:0 4px';
      closeBtn.onclick = hide;
      header.appendChild(closeBtn);
      panel.appendChild(header);

      // 工具栏
      var toolbar = document.createElement('div');
      toolbar.style.cssText = RPT.toolbarCSS || 'display:flex;align-items:center;gap:8px;padding:8px 16px;border-bottom:1px solid #2a2a4a;flex-wrap:wrap;flex-shrink:0';

      var typeSel = document.createElement('select');
      typeSel.id = 'dylive-rs-filter-type';
      typeSel.style.cssText = RPT.selectStyle || 'background:#2a2a4a;color:#e0e0e0;border:1px solid #444;border-radius:4px;padding:4px 8px;font-size:12px;cursor:pointer';
      typeSel.innerHTML = RPT.typeOptions || '<option value="all">全部</option><option value="image">图片</option><option value="video">视频</option><option value="audio">音频</option><option value="document">文档</option>';
      typeSel.onchange = refresh;

      var currentPageCb = document.createElement('input');
      currentPageCb.type = 'checkbox';
      currentPageCb.id = 'dylive-rs-current-page';
      currentPageCb.checked = true;
      currentPageCb.onchange = refresh;
      currentPageCb.style.cssText = 'cursor:pointer';
      var cpLabel = document.createElement('label');
      cpLabel.htmlFor = 'dylive-rs-current-page';
      cpLabel.textContent = '仅本页';
      cpLabel.style.cssText = 'font-size:12px;color:#999;cursor:pointer';

      var clearBtn = document.createElement('button');
      clearBtn.textContent = '清空';
      clearBtn.style.cssText = 'background:#444;color:#ccc;border:none;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer';
      clearBtn.onclick = function() { ResourceSniffer.clear(); selectedUrls.clear(); refresh(); };

      var refreshBtn = document.createElement('button');
      refreshBtn.textContent = '刷新';
      refreshBtn.title = '重新扫描页面资源并刷新列表';
      refreshBtn.style.cssText = 'background:#2a2a4a;color:#00d4ff;border:1px solid #00d4ff;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer';
      refreshBtn.onclick = function() { ResourceSniffer._scanDOM(); refresh(); };

      toolbar.appendChild(typeSel);

      var sortSel = document.createElement('select');
      sortSel.id = 'dylive-rs-sort-by';
      sortSel.style.cssText = RPT.selectStyle || 'background:#2a2a4a;color:#e0e0e0;border:1px solid #444;border-radius:4px;padding:4px 8px;font-size:12px;cursor:pointer';
      sortSel.innerHTML = RPT.sortOptions || '<option value="time">时间</option><option value="name">名称</option><option value="size">大小</option><option value="type">类型</option>';
      sortSel.onchange = function() { sortBy = this.value; refresh(); };
      var orderBtn = document.createElement('button');
      orderBtn.id = 'dylive-rs-sort-order';
      orderBtn.textContent = '\u2193';
      orderBtn.title = '切换升降序';
      orderBtn.style.cssText = 'background:#2a2a4a;color:#e0e0e0;border:1px solid #444;border-radius:4px;padding:4px 8px;font-size:14px;cursor:pointer;line-height:1';
      orderBtn.onclick = function() { sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'; this.textContent = sortOrder === 'desc' ? '\u2193' : '\u2191'; refresh(); };
      toolbar.appendChild(sortSel);
      toolbar.appendChild(orderBtn);

      toolbar.appendChild(currentPageCb);
      toolbar.appendChild(cpLabel);
      toolbar.appendChild(refreshBtn);
      toolbar.appendChild(clearBtn);
      panel.appendChild(toolbar);

      // 资源列表
      var listContainer = document.createElement('div');
      listContainer.id = 'dylive-rs-list';
      listContainer.style.cssText = RPT.listCSS || 'flex:1;overflow-y:auto;padding:0 16px';
      listContainer.innerHTML = '<div style="text-align:center;color:#666;padding:40px 0">正在嗅探资源...</div>';
      panel.appendChild(listContainer);

      // 底部操作栏
      var footer = document.createElement('div');
      footer.id = 'dylive-rs-footer';
      footer.style.cssText = RPT.footerCSS || 'display:flex;flex-direction:column;gap:6px;padding:10px 16px;border-top:1px solid #333;background:#16213e;flex-shrink:0';
      footer.innerHTML = RPT.footerHTML || ('<div style="display:flex;align-items:center;justify-content:space-between">' +
        '<span id="dylive-rs-count" style="font-size:12px;color:#999">已选 0 项</span>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
        '<label style="font-size:11px;color:#999;cursor:pointer"><input type="checkbox" id="dylive-rs-select-all" style="vertical-align:middle;cursor:pointer"> 全选</label>' +
        '<button id="dylive-rs-batch-dl" style="background:#fe2c55;color:#fff;border:none;border-radius:4px;padding:6px 16px;font-size:13px;cursor:pointer;opacity:.5" disabled>批量下载</button>' +
        '</div></div>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
        '<span style="font-size:11px;color:#888">下载目录:</span>' +
        '<span id="dylive-rs-dldir" style="font-size:11px;color:#ccc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1" title="">加载中...</span>' +
        '<button id="dylive-rs-chdir" style="background:#444;color:#ccc;border:none;border-radius:3px;padding:2px 8px;font-size:11px;cursor:pointer">更改</button>' +
        '</div>');
      panel.appendChild(footer);

      // 初始化下载目录
      initDownloadDir(function() {
        var dirEl = document.getElementById('dylive-rs-dldir');
        if (dirEl) { dirEl.textContent = downloadDir; dirEl.title = downloadDir; }
      });

      // 更改下载目录
      footer.querySelector('#dylive-rs-chdir').onclick = function() {
        API.selectDirectory().then(function(r) {
          if (r.canceled) return;
          downloadDir = r.path;
          var dirEl = document.getElementById('dylive-rs-dldir');
          if (dirEl) { dirEl.textContent = downloadDir; dirEl.title = downloadDir; }
          showToast('下载目录已设为: ' + downloadDir, 'info');
        });
      };

      // 全选事件
      footer.querySelector('#dylive-rs-select-all').addEventListener('dylive-select-all-change', function() {
        var checked = this.checked;
        var cbs = panel.querySelectorAll('#dylive-rs-list input[type="checkbox"][data-url]');
        cbs.forEach(function(cb) {
          cb.checked = checked;
          if (checked) selectedUrls.add(cb.getAttribute('data-url'));
          else selectedUrls.delete(cb.getAttribute('data-url'));
        });
        updateFooter();
      });

      footer.querySelector('#dylive-rs-batch-dl').onclick = batchDownload;

      // 预览弹窗
      var previewMask = document.createElement('div');
      previewMask.id = 'dylive-preview-mask';
      previewMask.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.75);z-index:999999;display:none;justify-content:center;align-items:center';
      previewMask.onclick = function(e) { if (e.target === previewMask) hidePreview(); };

      var previewBox = document.createElement('div');
      previewBox.id = 'dylive-preview-box';
      previewBox.style.cssText = 'position:relative;max-width:90vw;max-height:90vh;min-width:300px;background:#1a1a2e;border-radius:8px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 4px 30px rgba(0,0,0,.6)';

      var previewHeader = document.createElement('div');
      previewHeader.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-bottom:1px solid #333;flex-shrink:0';
      previewHeader.innerHTML = '<span id="dylive-preview-title" style="font-size:13px;color:#e0e0e0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;margin-right:12px"></span>';
      var previewClose = document.createElement('button');
      previewClose.textContent = '\u00d7';
      previewClose.style.cssText = 'background:none;border:none;color:#999;font-size:22px;cursor:pointer;line-height:1;padding:0 4px';
      previewClose.onclick = hidePreview;
      previewHeader.appendChild(previewClose);
      previewBox.appendChild(previewHeader);

      var previewBody = document.createElement('div');
      previewBody.id = 'dylive-preview-body';
      previewBody.style.cssText = 'flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;min-height:100px';
      previewBox.appendChild(previewBody);

      var previewFooter = document.createElement('div');
      previewFooter.id = 'dylive-preview-footer';
      previewFooter.style.cssText = 'padding:8px 16px;border-top:1px solid #333;display:flex;align-items:center;justify-content:space-between;flex-shrink:0';
      previewFooter.innerHTML = '<span id="dylive-preview-info" style="font-size:11px;color:#888"></span>' +
        '<button id="dylive-preview-dl" style="background:#fe2c55;color:#fff;border:none;border-radius:4px;padding:6px 16px;font-size:13px;cursor:pointer">下载</button>';
      previewBox.appendChild(previewFooter);

      previewMask.appendChild(previewBox);
      document.body.appendChild(previewMask);

      document.body.appendChild(mask);
      document.body.appendChild(panel);

      // 监听后台名称刷新事件（DOM 异步加载博主名后自动更新列表）
      window.addEventListener('dylive-names-updated', function() {
        if (visible) refresh();
      });
    }

    function refresh() {
      if (!panel) return;
      var listContainer = panel.querySelector('#dylive-rs-list');
      var typeSel = panel.querySelector('#dylive-rs-filter-type');
      var currentPageCb = panel.querySelector('#dylive-rs-current-page');

      var filter = {
        type: typeSel ? typeSel.value : 'all',
        currentPage: currentPageCb ? currentPageCb.checked : true,
        sortBy: sortBy,
        sortOrder: sortOrder
      };

      var items = ResourceSniffer.getAll(filter);

      if (items.length === 0) {
        listContainer.innerHTML = '<div style="text-align:center;color:#666;padding:40px 0">暂无嗅探到的资源<br><span style="font-size:12px">浏览页面后会自动嗅探</span></div>';
        updateFooter();
        return;
      }

      var typeColors = { image: '#4ecdc4', video: '#ff6b6b', audio: '#ffe66d', document: '#a29bfe' };
      var typeLabels = { image: '图', video: '视', audio: '音', document: '文' };
      // 缩略图占位图标（SVG data URI，避免网络请求）
      var thumbIcons = {
        image: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="#2a2a4a" width="40" height="40" rx="4"/><path d="M8 28l8-10 6 7 4-5 8 10" fill="none" stroke="#4ecdc4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="13" r="2.5" fill="#4ecdc4"/></svg>'),
        video: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="#2a2a4a" width="40" height="40" rx="4"/><polygon points="16,12 16,28 30,20" fill="#ff6b6b"/></svg>'),
        audio: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="#2a2a4a" width="40" height="40" rx="4"/><path d="M20 8v16M16 18v4M20 16v6M24 14v8M28 12v12" stroke="#ffe66d" stroke-width="1.5" stroke-linecap="round"/></svg>'),
        document: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect fill="#2a2a4a" width="40" height="40" rx="4"/><path d="M12 10h10l6 6v16a2 2 0 01-2 2H12a2 2 0 01-2-2V12a2 2 0 012-2z" fill="none" stroke="#a29bfe" stroke-width="1.5"/><path d="M22 10v6h6" fill="none" stroke="#a29bfe" stroke-width="1.5"/></svg>')
      };

      var html = '';
      selectedUrls.clear();
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var tagColor = typeColors[item.type] || '#888';
        var tagLabel = typeLabels[item.type] || '?';
        var sizeStr = formatSize(item.size);
        var displayName = item.filename.length > 30 ? item.filename.substring(0, 27) + '...' : item.filename;
        // 用 data-* 属性存数据，避免 URL 中特殊字符破坏 onclick 属性
        var encUrl = item.url.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        var encName = item.filename.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        html += '<div class="dylive-rs-item" data-url="' + encUrl + '" data-type="' + item.type + '" data-filename="' + encName + '" data-size="' + (item.size||0) + '" style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #2a2a4a;cursor:pointer" onmouseover="this.style.background=\'#252545\'" onmouseout="this.style.background=\'\'">' +
          '<input type="checkbox" data-url="' + encUrl + '" style="cursor:pointer;flex-shrink:0" class="dylive-rs-cb">' +
          // 缩略图：图片类型用真实 URL，其他类型用 SVG 图标
          (item.type === 'image'
            ? '<img src="' + encUrl + '" style="width:40px;height:40px;object-fit:cover;border-radius:4px;flex-shrink:0;background:#2a2a4a" loading="lazy" onerror="this.src=\'' + thumbIcons.image + '\'">'
            : '<img src="' + (thumbIcons[item.type] || thumbIcons.document) + '" style="width:40px;height:40px;border-radius:4px;flex-shrink:0" loading="lazy">') +
          '<span style="min-width:20px;text-align:center;font-size:11px;padding:1px 4px;border-radius:2px;background:' + tagColor + ';color:#1a1a2e;font-weight:bold;flex-shrink:0">' + tagLabel + '</span>' +
          '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px" title="' + encName + '">' + displayName + '</span>' +
          '<span style="font-size:11px;color:#888;white-space:nowrap;flex-shrink:0">' + sizeStr + '</span>' +
          '<button class="dylive-rs-dl-btn" data-url="' + encUrl + '" data-filename="' + encName + '" style="background:#fe2c55;color:#fff;border:none;border-radius:3px;padding:2px 10px;font-size:11px;cursor:pointer;flex-shrink:0">下载</button>' +
          '</div>';
      }

      listContainer.innerHTML = html;

      // 事件委托：预览（点击列表项）
      listContainer.onclick = function(e) {
        var item = e.target.closest('.dylive-rs-item');
        if (!item) return;
        // 点了 checkbox 或下载按钮，不触发预览
        if (e.target.closest('.dylive-rs-cb') || e.target.closest('.dylive-rs-dl-btn')) return;
        var url = item.getAttribute('data-url');
        var type = item.getAttribute('data-type');
        var name = item.getAttribute('data-filename');
        var size = parseInt(item.getAttribute('data-size')) || 0;
        showPreview(url, type, name, size);
      };

      // checkbox change 事件委托
      listContainer.addEventListener('change', function(e) {
        if (!e.target.classList.contains('dylive-rs-cb')) return;
        var url = e.target.getAttribute('data-url');
        if (e.target.checked) selectedUrls.add(url);
        else selectedUrls.delete(url);
        updateFooter();
      });

      // 下载按钮 click 事件委托（stopPropagation 由上面 listContainer.onclick 中检查实现）
      listContainer.addEventListener('click', function(e) {
        var btn = e.target.closest('.dylive-rs-dl-btn');
        if (!btn) return;
        e.stopPropagation();
        var url = btn.getAttribute('data-url');
        var filename = btn.getAttribute('data-filename');
        var item = map.get(url);
        if (item && item.type === 'video' && !/\.m3u8(\?|$)/i.test(url)) {
          var ctx = item.ctx;
          map.forEach(function(v, k) {
            if (v.type === 'video' && v.isM3u8 && v.pageUrl === location.href &&
                ctx && v.ctx && ctx.author && v.ctx.author &&
                ctx.author === v.ctx.author && (!ctx.title || !v.ctx.title || ctx.title === v.ctx.title)) {
              url = k;
              filename = v.filename;
            }
          });
        }
        showToast('正在下载: ' + filename, 'info');
        API.downloadResource(url, filename).then(function(result) {
          if (result.canceled) return;
          if (result.success) showToast('下载成功: ' + filename + '\n保存至 ' + result.filePath, 'success');
          else showToast('下载失败: ' + (result.error || '未知错误'), 'error');
        }).catch(function(e) {
          console.warn('[ResourceSniffer] downloadResource failed:', e);
          showToast('下载异常: ' + e.message, 'error');
        });
      });

      updateFooter();

      // 暴露 selected set 给全选逻辑使用
      panel.__selected = selectedUrls;
    }

    function updateFooter() {
      var countEl = panel ? panel.querySelector('#dylive-rs-count') : null;
      var batchBtn = panel ? panel.querySelector('#dylive-rs-batch-dl') : null;
      var selectAllCb = panel ? panel.querySelector('#dylive-rs-select-all') : null;
      if (countEl) countEl.textContent = '已选 ' + selectedUrls.size + ' 项';
      if (batchBtn) {
        batchBtn.disabled = selectedUrls.size === 0;
        batchBtn.style.opacity = selectedUrls.size === 0 ? '0.5' : '1';
      }
      if (selectAllCb) selectAllCb.checked = false;
    }

    function show() {
      if (!panel) {
        try { create(); } catch(e) {
          console.error('[ResourcePanel] create error:', e);
          return;
        }
      }
      if (!mask || !panel) return;
      mask.style.display = 'block';
      panel.style.transform = 'translateX(0)';
      visible = true;
      refresh();
    }

    function hide() {
      if (!panel) return;
      mask.style.display = 'none';
      panel.style.transform = 'translateX(100%)';
      visible = false;
    }

    function toggle() {
      try {
        visible ? hide() : show();
      } catch(e) {
        console.error('[ResourcePanel] toggle error:', e);
        try { showToast('面板打开失败: ' + e.message, 'error'); } catch(_) {}
      }
    }

    // 无法内联预览时的兜底展示（文件信息 + 大号下载按钮）
    function showPreviewFallback(url, type, filename, size, pb) {
      /* P2-10: SVG 图标替代 Emoji，跨平台渲染一致 */
      var svgIcons = {
        video: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10,8.5 16,12 10,15.5" fill="#e0e0e0" stroke="none"/></svg>',
        audio: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
        image: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5" fill="#e0e0e0"/><path d="M21 15l-5-5L5 21"/></svg>',
        document: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
      };
      var dlSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle;margin-right:6px"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
      pb.innerHTML = '<div style="text-align:center;padding:40px 20px">' +
        '<div style="margin-bottom:16px;opacity:.7">' + (svgIcons[type] || svgIcons.document) + '</div>' +
        '<div style="font-size:14px;color:#e0e0e0;margin-bottom:6px;word-break:break-all">' + filename.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>' +
        '<div style="font-size:12px;color:#888;margin-bottom:16px">' + formatSize(size) + '</div>' +
        '<div style="color:#999;font-size:12px;margin-bottom:8px">该资源无法内联预览，请下载后查看</div>' +
        '<button id="dylive-preview-fallback-dl" style="background:#fe2c55;color:#fff;border:none;border-radius:6px;padding:10px 32px;font-size:14px;cursor:pointer;margin-top:4px">' + dlSvg + '下载文件</button>' +
        '</div>';
      var fbBtn = pb.querySelector('#dylive-preview-fallback-dl');
      if (fbBtn) fbBtn.onclick = function() {
        showToast('正在下载: ' + filename, 'info');
        API.downloadResource(url, filename).then(function(result) {
          if (result.canceled) return;
          if (result.success) showToast('下载成功: ' + filename + '\n保存至 ' + result.filePath, 'success');
          else showToast('下载失败: ' + (result.error || '未知错误'), 'error');
        }).catch(function(e) { showToast('下载异常: ' + e.message, 'error'); });
      };
    }

    // 并发分片下载：HTTP Range 切成 chunkCount 段同时 fetch，最后合并 Blob
    function fetchVideoConcurrently(url, chunkCount, onProgress) {
      chunkCount = chunkCount || 8;
      return fetch(url, { method: 'HEAD' }).then(function(headRes) {
        var totalSize = Number(headRes.headers.get('Content-Length'));
        var contentType = headRes.headers.get('Content-Type') || 'video/mp4';
        var acceptRanges = headRes.headers.get('Accept-Ranges');
        if (!totalSize || totalSize < 524288 || acceptRanges !== 'bytes') {
          // 小文件、不支持 Range、或 HEAD 失败 → 单线程流式 + 进度
          return fetchVideoWithProgress(url, onProgress);
        }
        var chunkSize = Math.ceil(totalSize / chunkCount);
        var fetchPromises = [];
        for (var i = 0; i < chunkCount; i++) {
          var start = i * chunkSize;
          var end = (i === chunkCount - 1) ? (totalSize - 1) : ((i + 1) * chunkSize - 1);
          fetchPromises.push(
            fetch(url, { headers: { Range: 'bytes=' + start + '-' + end } })
              .then(function(res) { return res.arrayBuffer(); })
          );
        }
        // 模拟进度（每完成一个 chunk 更新一次）
        var completed = 0;
        var onChunkDone = function() {
          completed++;
          if (onProgress) onProgress(completed / chunkCount);
        };
        var tracked = fetchPromises.map(function(p) {
          return p.then(function(buf) { onChunkDone(); return buf; });
        });
        return Promise.all(tracked).then(function(buffers) {
          return new Blob(buffers, { type: contentType });
        });
      }).catch(function() {
        // HEAD 失败 → 单线程兜底
        return fetchVideoWithProgress(url, onProgress);
      });
    }

    // 单线程流式下载 + 进度回调
    function fetchVideoWithProgress(url, onProgress) {
      return fetch(url).then(function(response) {
        var total = Number(response.headers.get('Content-Length'));
        var contentType = response.headers.get('Content-Type') || 'video/mp4';
        var reader = response.body.getReader();
        var chunks = [];
        var received = 0;
        function pump() {
          return reader.read().then(function(result) {
            if (result.done) {
              return new Blob(chunks, { type: contentType });
            }
            chunks.push(result.value);
            received += result.value.length;
            if (onProgress && total) onProgress(Math.min(received / total, 0.99));
            return pump();
          });
        }
        return pump();
      });
    }

    function showPreviewDirect(url, filename, pb) {
      if (videoCache.has(url)) {
        var cachedBlobUrl = videoCache.get(url);
        var vid = document.createElement('video');
        vid.src = cachedBlobUrl;
        vid.controls = true; vid.playsInline = true;
        vid.style.cssText = 'max-width:100%;max-height:70vh;border-radius:4px;outline:none';
        vid.oncanplay = function() {
          if (vid.parentNode) return;
          pb.innerHTML = '';
          pb.appendChild(vid);
          vid.play().catch(function(){});
        };
        vid.onerror = function() {
          videoCache.delete(url);
          vid.remove();
          showPreviewDirect(url, filename, pb);
        };
        return;
      }

      pb.innerHTML = '<div style="color:#888;text-align:center;padding:40px">正在加载...</div>';

      function _createVideoPlayer(src, isBlob) {
        var vid = document.createElement('video');
        vid.src = src;
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = 'auto';
        vid.crossOrigin = 'anonymous';
        vid.setAttribute('referrerpolicy', 'no-referrer');
        vid.style.cssText = 'max-width:100%;max-height:70vh;border-radius:4px;outline:none';
        vid.oncanplay = function() {
          if (vid.parentNode) return;
          pb.innerHTML = '';
          pb.appendChild(vid);
          vid.play().catch(function(){});
        };
        vid.onerror = function() {
          vid.remove();
          if (isBlob) {
            URL.revokeObjectURL(src);
            videoCache.delete(url);
          }
          pb.innerHTML = '<div style="color:#e74c3c;text-align:center;padding:40px">视频解码失败</div>';
        };
        return vid;
      }

      function _fallbackFetchDownload() {
        pb.innerHTML = '<div style="color:#888;text-align:center;padding:40px">正在下载 & 缓冲 0%...</div>';
        function _createBlobPlayer(blob) {
          var blobUrl = URL.createObjectURL(blob);
          videoCache.set(url, blobUrl);
          var vid = _createVideoPlayer(blobUrl, true);
        }
        function _doFetch() {
          fetchVideoConcurrently(url, 8, function(pct) {
            var pctStr = Math.round(pct * 100) + '%';
            var el = pb.firstChild;
            if (el && el.nodeType === 1) el.textContent = '正在下载 & 缓冲 ' + pctStr + '...';
          }).then(function(blob) {
            _createBlobPlayer(blob);
          }).catch(function(err) {
            console.log('[preview] download failed:', err.message);
            pb.innerHTML = '<div style="color:#e74c3c;text-align:center;padding:40px">下载失败，请重试</div>';
          });
        }
        if (API.streamVideo) {
          API.streamVideo(url, function(pct) {
            var pctStr = Math.round(pct * 100) + '%';
            var el = pb.firstChild;
            if (el && el.nodeType === 1) el.textContent = '正在下载 & 缓冲 ' + pctStr + '...';
          }).then(function(buffer) {
            var blob = new Blob([buffer], { type: 'video/mp4' });
            _createBlobPlayer(blob);
          }).catch(function(err) {
            console.log('[preview] streamVideo failed, fallback to fetch:', err.message);
            _doFetch();
          });
        } else {
          _doFetch();
        }
      }

      var vid = _createVideoPlayer(url, false);
      var timeout = setTimeout(function() {
        if (!vid.parentNode) {
          vid.remove();
          _fallbackFetchDownload();
        }
      }, 3000);
      vid.oncanplay = function() {
        clearTimeout(timeout);
        if (vid.parentNode) return;
        pb.innerHTML = '';
        pb.appendChild(vid);
        vid.play().catch(function(){});
      };
      vid.onerror = function() {
        clearTimeout(timeout);
        vid.remove();
        _fallbackFetchDownload();
      };
    }

    // m3u8 流式播放：hls.js 自动下载音视频分片、同步播放，解决抖音音视频分离无声问题
    function showPreviewM3u8(url, filename, pb) {
      pb.innerHTML = '<div style="color:#888;text-align:center;padding:40px">正在加载视频流...</div>';

      var vid = document.createElement('video');
      vid.controls = true;
      vid.playsInline = true;
      vid.style.cssText = 'max-width:100%;max-height:70vh;border-radius:4px;outline:none';

      if (typeof Hls !== 'undefined' && Hls.isSupported()) {
        var hls = new Hls({
          maxBufferLength: 30,
          maxMaxBufferLength: 60
        });
        hls.loadSource(url);
        hls.attachMedia(vid);
        hls.on(Hls.Events.MANIFEST_PARSED, function() {
          pb.innerHTML = '';
          pb.appendChild(vid);
          vid.play().catch(function(){});
        });
        hls.on(Hls.Events.ERROR, function(event, data) {
          if (data.fatal) {
            hls.destroy();
            vid.remove();
            showPreviewFallback(url, 'video', filename, 0, pb);
          }
        });
      } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari 原生 HLS 支持
        vid.src = url;
        vid.oncanplay = function() {
          pb.innerHTML = '';
          pb.appendChild(vid);
          vid.play().catch(function(){});
        };
        vid.onerror = function() {
          vid.remove();
          showPreviewFallback(url, 'video', filename, 0, pb);
        };
      } else {
        // 不支持 HLS → 兜底下载
        showPreviewFallback(url, 'video', filename, 0, pb);
      }
    }

    function showPreview(url, type, filename, size) {
      if (!panel) return;
      var pm = document.getElementById('dylive-preview-mask');
      var pb = document.getElementById('dylive-preview-body');
      var pt = document.getElementById('dylive-preview-title');
      var pi = document.getElementById('dylive-preview-info');
      var pd = document.getElementById('dylive-preview-dl');
      if (!pm || !pb) return;

      pt.textContent = filename;
      pi.textContent = formatSize(size);

      var finalUrl = url;
      var finalFilename = filename;
      if (type === 'video') {
        var ctx = null;
        map.forEach(function(v, k) {
          if (k === url) ctx = v.ctx;
        });
        if (!/\.m3u8(\?|$)/i.test(url)) {
          map.forEach(function(v, k) {
            if (v.type === 'video' && v.isM3u8 && v.pageUrl === location.href &&
                ctx && v.ctx && ctx.author && v.ctx.author &&
                ctx.author === v.ctx.author && (!ctx.title || !v.ctx.title || ctx.title === v.ctx.title)) {
              finalUrl = k;
              finalFilename = v.filename;
            }
          });
        }
      }

      pd.onclick = function() {
        showToast('正在下载: ' + finalFilename, 'info');
        API.downloadResource(finalUrl, finalFilename).then(function(result) {
          if (result.canceled) return;
          if (result.success) showToast('下载成功: ' + finalFilename + '\n保存至 ' + result.filePath, 'success');
          else showToast('下载失败: ' + (result.error || '未知错误'), 'error');
        }).catch(function(e) {
          console.warn('[ResourceSniffer] downloadResource failed:', e);
          showToast('下载异常: ' + e.message, 'error');
        });
      };

      pb.innerHTML = '';
      if (type === 'image') {
        pb.innerHTML = '<div style="color:#888;text-align:center;padding:40px">加载中...</div>';
        fetch(url).then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        }).then(function(blob) {
          var blobUrl = URL.createObjectURL(blob);
          var img = document.createElement('img');
          img.src = blobUrl;
          img.style.cssText = 'max-width:100%;max-height:70vh;object-fit:contain;border-radius:4px';
          img.onload = function() { URL.revokeObjectURL(blobUrl); };
          img.onerror = function() { pb.innerHTML = '<div style="color:#999;text-align:center;padding:40px">无法加载此图片</div>'; };
          pb.innerHTML = '';
          pb.appendChild(img);
        }).catch(function() {
          pb.innerHTML = '<div style="color:#999;text-align:center;padding:40px">无法加载此图片（可能已过期）</div>';
        });
      } else if (type === 'video') {
        if (/\.m3u8(\?|$)/i.test(finalUrl)) {
          showPreviewM3u8(finalUrl, finalFilename, pb);
        } else if (/\.ts(\?|$)/i.test(finalUrl) || /[?&]download/i.test(finalUrl)) {
          showPreviewFallback(finalUrl, type, finalFilename, size, pb);
        } else {
          showPreviewDirect(finalUrl, finalFilename, pb);
        }
      } else if (type === 'audio') {
        var aud = document.createElement('audio');
        aud.src = url;
        aud.crossOrigin = 'anonymous';
        aud.setAttribute('referrerpolicy', 'no-referrer');
        aud.controls = true;
        aud.autoplay = true;
        aud.style.cssText = 'width:400px;outline:none';
        aud.onerror = function() { pb.innerHTML = '<div style="color:#999;text-align:center;padding:40px">无法播放此音频</div>'; };
        var wrapper = document.createElement('div');
        wrapper.style.cssText = 'text-align:center;padding:40px 20px';
        wrapper.innerHTML = '<div style="margin-bottom:16px;opacity:.7"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>';
        wrapper.appendChild(aud);
        pb.appendChild(wrapper);
      } else {
        var docDiv = document.createElement('div');
        docDiv.style.cssText = 'text-align:center;padding:40px 20px';
        var svgIcons = {
          document: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
          pdf: '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e0e0e0" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>'
        };
        docDiv.innerHTML = '<div style="margin-bottom:12px;opacity:.7">' + (svgIcons[type] || svgIcons.document) + '</div>' +
          '<div style="font-size:14px;color:#e0e0e0;margin-bottom:4px;word-break:break-all">' + filename.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</div>' +
          '<div style="font-size:12px;color:#888">' + formatSize(size) + '</div>';
        pb.appendChild(docDiv);
      }

      pm.style.display = 'flex';
    }

    function hidePreview() {
      var pm = document.getElementById('dylive-preview-mask');
      var pb = document.getElementById('dylive-preview-body');
      if (pm) pm.style.display = 'none';
      if (pb) { var v = pb.querySelector('video,audio'); if (v) { v.pause(); v.src = ''; } pb.innerHTML = ''; }
    }

    window.__dylive_preview = function(url, type, filename, size) {
      showPreview(url, type, filename, size);
    };
    window.__dylive_hidePreview = hidePreview;

    function batchDownload() {
      if (selectedUrls.size === 0) return;
      var items = ResourceSniffer.getAll({ type: 'all', currentPage: false });
      var batch = [];
      var seenUrls = new Set();
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (!selectedUrls.has(item.url)) continue;
        var finalUrl = item.url;
        var finalFilename = item.filename;
        if (item.type === 'video' && !/\.m3u8(\?|$)/i.test(item.url)) {
          var ctx = item.ctx;
          map.forEach(function(v, k) {
            if (v.type === 'video' && v.isM3u8 && v.pageUrl === location.href && !seenUrls.has(k) &&
                ctx && v.ctx && ctx.author && v.ctx.author &&
                ctx.author === v.ctx.author && (!ctx.title || !v.ctx.title || ctx.title === v.ctx.title)) {
              finalUrl = k;
              finalFilename = v.filename;
            }
          });
        }
        if (seenUrls.has(finalUrl)) continue;
        seenUrls.add(finalUrl);
        batch.push({ url: finalUrl, filename: finalFilename });
      }
      if (batch.length > 0) {
        showToast('正在批量下载 ' + batch.length + ' 个文件...', 'info');
        API.batchDownloadResources(batch, downloadDir).then(function(result) {
          if (result.failed === 0) {
            showToast('全部下载成功! ' + result.completed + '/' + result.total + ' 保存至 ' + result.downloadDir, 'success');
          } else {
            showToast('下载完成: ' + result.completed + ' 成功 / ' + result.failed + ' 失败 (共 ' + result.total + ' 个)', 'warn');
          }
        }).catch(function(e) {
          showToast('批量下载异常: ' + e.message, 'error');
        });
      }
    }

    return { toggle, show, hide, refresh };
  })();

  // Esc 键按优先级关闭：资源面板 → 预览遮罩
  document.addEventListener("keydown", function(e) {
    if (e.code === "Escape" && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
      var rp = document.getElementById('dylive-resource-panel');
      if (rp && rp.style.transform !== 'translateX(100%)') { ResourcePanel.hide(); return; }
      var pm = document.getElementById('dylive-preview-mask');
      if (pm && pm.style.display === 'flex') { window.__dylive_hidePreview(); return; }
    }
  });


