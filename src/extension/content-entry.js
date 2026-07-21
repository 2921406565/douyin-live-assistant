// douyin-live-assistant - Extension Content Entry
// 引用共享模块，包含 Extension 特有逻辑
(function () {
  "use strict";
  var S = window.__DYLIVE_SHARED__;
  var DEFAULTS = S.DEFAULTS;
  var CssBlocks = S.CssBlocks;
  var CSS_BLOCK_MAP = S.CSS_BLOCK_MAP;
  var StorageBridge = S.StorageBridge;
  var DomObserver = S.DomObserver;
  var MessageFilter = S.MessageFilter;
  var CONFIG = S.CONFIG;

  const log = (...args) => console.log('[dylive]', ...args);

  // ── 获取配置 ──
  function getConfig(key) {
    return StorageBridge.get(key);
  }

  // ── 创建 style 元素 ──
  function addStyle(id, css) {
    var style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = css || "";
    return style;
  }

  function removeStyle(id) {
    var style = document.getElementById(id);
    if (style) style.remove();
  }

  /* =========================================================
   *  页面级 bytedance:// 拦截
   * ========================================================= */
  (function setupProtocolIntercept() {
    const BLOCKED = 'bytedance://';
    const _open = window.open;
    window.open = function (url, ...args) {
      if (typeof url === 'string' && url.startsWith(BLOCKED)) return null;
      return _open.call(this, url, ...args);
    };
    const _assign = Location.prototype.assign;
    Location.prototype.assign = function (url) {
      if (typeof url === 'string' && url.startsWith(BLOCKED)) return;
      return _assign.call(this, url);
    };
    const _replace = Location.prototype.replace;
    Location.prototype.replace = function (url) {
      if (typeof url === 'string' && url.startsWith(BLOCKED)) return;
      return _replace.call(this, url);
    };
    try {
      var hrefDesc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
      if (hrefDesc && hrefDesc.set) {
        var _setHref = hrefDesc.set;
        Object.defineProperty(Location.prototype, 'href', {
          get: hrefDesc.get,
          set: function (val) {
            if (typeof val === 'string' && val.startsWith(BLOCKED)) return;
            return _setHref.call(this, val);
          },
          configurable: true, enumerable: true
        });
      }
    } catch (e) {}
    document.addEventListener('click', function (e) {
      const a = e.target.closest('a[href^="' + BLOCKED + '"]');
      if (a) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    var _pushState = history.pushState;
    var _replaceState = history.replaceState;
    history.pushState = function (state, title, url) {
      if (typeof url === 'string' && url.startsWith(BLOCKED)) return;
      return _pushState.call(this, state, title, url);
    };
    history.replaceState = function (state, title, url) {
      if (typeof url === 'string' && url.startsWith(BLOCKED)) return;
      return _replaceState.call(this, state, title, url);
    };
    DomObserver.onMutation(function() {
      const links = document.querySelectorAll('a[href^="' + BLOCKED + '"]');
      for (let i = 0; i < links.length; i++) {
        const a = links[i];
        a.href = 'javascript:void(0)';
        a.removeAttribute('target');
      }
    });
  })();

  /* =========================================================
   *  退出按钮劫持
   * ========================================================= */
  (function() {
    const EXIT_KEYWORDS = CONFIG.EXIT_KEYWORDS || ['退出直播间', '退出'];
    document.addEventListener('click', function(e) {
      const el = e.target.closest('button, a, [role="button"], div, span');
      if (!el) return;
      const raw = (el.textContent || '').trim();
      const aria = (el.getAttribute('aria-label') || '').trim();
      const isExit = EXIT_KEYWORDS.some(k => raw.includes(k) || aria.includes(k));
      if (!isExit) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      log('拦截退出按钮点击，执行 history.back()');
      history.back();
    }, true);
  })();

  /* =========================================================
   *  页面屏蔽（登录弹窗 / 搜索框 / 导航栏）
   * ========================================================= */
  var pageBlockStyleId = 'dylive-page-block';

  // 页面屏蔽 CSS 规则映射 — 左侧导航
  var PAGE_BLOCK_SELECTORS = {
    block_search_enable: '#search-bar,[class*="search-bar"],div[class*="search-container"],.search-input-wrapper{display:none!important}',
    block_login_popup: '[class*="login-modal"],[class*="login-popup"],[class*="loginMask"],div[class*="Login"]:not(body),[class*="guide-mask"]{display:none!important}',
    block_left_home: '[class*="left-nav"] [data-e2e*="home"],[class*="sidebar"] [data-e2e*="home"],a[href*="/home"]{display:none!important}',
    block_left_recommend: '[class*="left-nav"] [data-e2e*="recommend"],[class*="sidebar"] [data-e2e*="recommend"]{display:none!important}',
    block_left_follow: '[class*="left-nav"] [data-e2e*="follow"],[class*="sidebar"] [data-e2e*="follow"]{display:none!important}',
    block_left_friend: '[class*="left-nav"] [data-e2e*="friend"],[class*="sidebar"] [data-e2e*="friend"]{display:none!important}',
    block_left_my: '[class*="left-nav"] [data-e2e*="my"],[class*="sidebar"] [data-e2e*="my"],[class*="left-nav"] [data-e2e*="profile"]{display:none!important}',
    block_left_live: '[class*="left-nav"] [data-e2e*="live"],[class*="sidebar"] [data-e2e*="live"]{display:none!important}',
    block_left_vs: '[class*="left-nav"] [data-e2e*="vs"],[class*="sidebar"] [data-e2e*="vs"],[class*="left-nav"] [data-e2e*="放映厅"]{display:none!important}',
    block_left_series: '[class*="left-nav"] [data-e2e*="series"],[class*="sidebar"] [data-e2e*="series"],[class*="left-nav"] [data-e2e*="短剧"]{display:none!important}',
    block_left_microgame: '[class*="left-nav"] [data-e2e*="microgame"],[class*="sidebar"] [data-e2e*="microgame"]{display:none!important}',
    block_left_ai_search: '[class*="left-nav"] [data-e2e*="ai"],[class*="sidebar"] [data-e2e*="ai"]{display:none!important}',
    block_top_client: '[class*="top-nav"] [data-e2e*="client"],[class*="header"] [data-e2e*="client"]{display:none!important}',
    block_top_diamond: '[class*="top-nav"] [data-e2e*="diamond"],[class*="header"] [data-e2e*="diamond"]{display:none!important}',
    block_top_quick: '[class*="top-nav"] [data-e2e*="quick"],[class*="header"] [data-e2e*="quick"]{display:none!important}',
    block_top_notify: '[class*="top-nav"] [data-e2e*="notify"],[class*="header"] [data-e2e*="notify"]{display:none!important}',
    block_top_msg: '[class*="top-nav"] [data-e2e*="msg"],[class*="header"] [data-e2e*="msg"]{display:none!important}',
    block_top_submit: '[class*="top-nav"] [data-e2e*="submit"],[class*="header"] [data-e2e*="submit"]{display:none!important}',
    block_top_wallpaper: '[class*="top-nav"] [data-e2e*="wallpaper"],[class*="header"] [data-e2e*="wallpaper"]{display:none!important}',
  };

  function updatePageBlocking() {
    if (!getConfig('enable_all')) { removeStyle(pageBlockStyleId); return; }
    var css = '';
    Object.keys(PAGE_BLOCK_SELECTORS).forEach(function(key) {
      if (getConfig(key)) css += PAGE_BLOCK_SELECTORS[key] + '\n';
    });
    if (css) addStyle(pageBlockStyleId, css); else removeStyle(pageBlockStyleId);
  }

  /* =========================================================
   *  视频浏览功能（过滤 / 播放控制 / 背景色 / 手机模式）
   * ========================================================= */
  var videoFeatureStyleId = 'dylive-video-features';

  function updateVideoFeatures() {
    if (!getConfig('enable_all')) { removeStyle(videoFeatureStyleId); return; }
    var css = '';

    // 视频过滤
    if (getConfig('video_filter_enable')) {
      if (getConfig('video_filter_block_ads'))
        css += '[data-e2e*="ad"],[class*="ad-card"],[class*="adCard"]{display:none!important}\n';
      if (getConfig('video_filter_block_live'))
        css += '[data-e2e*="live"],[class*="live-card"]{display:none!important}\n';
      if (getConfig('video_filter_block_follow'))
        css += '[class*="follow-card"],[data-e2e*="follow-card"]{display:none!important}\n';
    }

    // 播放控制 — 全屏模式
    if (getConfig('video_fullscreen_enable'))
      css += '.xgplayer video, video[class*="player"]{object-fit:contain!important}\n';

    // 播放控制 — 悬停控件
    if (getConfig('video_fullscreen_hover_ctrl'))
      css += '.xgplayer .xgplayer-controls{opacity:0!important;transition:opacity .3s!important}\n' +
             '.xgplayer:hover .xgplayer-controls{opacity:1!important}\n';

    // 背景色
    var videoBg = getConfig('video_bg_color');
    if (videoBg) css += '#douyin-right-container,[class*="video-container"],.player-container{background-color:' + videoBg + '!important}\n';
    var commentBg = getConfig('comment_bg_color');
    if (commentBg) css += '[class*="comment-container"],[class*="comment-list"]{background-color:' + commentBg + '!important}\n';

    // 手机模式
    if (getConfig('mobile_mode_enable'))
      css += '#douyin-right-container,body{max-width:480px!important;margin:0 auto!important}\n';

    if (css) addStyle(videoFeatureStyleId, css); else removeStyle(videoFeatureStyleId);

    // 播放倍速 — JS 实现
    var speedVal = getConfig('video_speed');
    if (speedVal && speedVal !== '1') {
      var speed = parseFloat(speedVal);
      document.querySelectorAll('video').forEach(function(v) {
        try { v.playbackRate = speed; } catch(e) {}
      });
    }

    // 禁止自动播放 — JS 实现
    if (getConfig('video_disable_autoplay')) {
      document.querySelectorAll('video[autoplay],video:not([paused])').forEach(function(v) {
        try { if (!v.paused) v.pause(); } catch(e) {}
      });
    }
  }

  // 双击全屏 — 事件监听
  (function setupDoubleClickFullscreen() {
    document.addEventListener('dblclick', function(e) {
      if (!getConfig('enable_all') || !getConfig('video_fullscreen_dblclick')) return;
      var video = e.target.closest('video');
      if (!video) return;
      e.preventDefault();
      try {
        if (video.requestFullscreen) video.requestFullscreen();
        else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
      } catch(ex) {}
    }, true);
  })();

  // DOM 变化时重新应用视频功能
  DomObserver.onMutation(function() {
    updateVideoFeatures();
  });

  /* =========================================================
   *  CSS 屏蔽注入
   * ========================================================= */
  var cssStyleId = 'dylive-css-blocks';

  function updateCSS() {
    if (!getConfig('enable_all')) { removeStyle(cssStyleId); return; }
    var css = '';
    Object.keys(CSS_BLOCK_MAP).forEach(function(key) {
      if (getConfig(key)) {
        var blockKey = CSS_BLOCK_MAP[key];
        if (CssBlocks[blockKey]) css += CssBlocks[blockKey] + '\n';
      }
    });
    addStyle(cssStyleId, css);
  }

  DomObserver.onMutation(function() {
    updateCSS();
    updatePageBlocking();
  });

  /* =========================================================
   *  Webpack Hook（消息拦截）
   * ========================================================= */
  if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
    window.__DYLIVE_SHARED__.WebpackHook.init(MessageFilter, getConfig);
  }

  /* =========================================================
   *  福袋自动抢夺
   * ========================================================= */
  S.initLuckyBag(getConfig, DomObserver);

  /* =========================================================
   *  键盘快捷键
   * ========================================================= */
  S.initKeyboardShortcuts(getConfig);

  /* =========================================================
   *  初始化
   * ========================================================= */
  S.onReady(function() {
    StorageBridge.init(function() {
      log('Extension 初始化完成');
      updateCSS();
      updatePageBlocking();
      updateVideoFeatures();
      MessageFilter.parseRules(getConfig);
    });
  });

  // ── 路由变化时重新应用 CSS 和消息拦截 ──
  S.watchRouteChange(function() {
    log('路由切换，重新初始化');
    setTimeout(function() {
      updateCSS();
      updatePageBlocking();
      updateVideoFeatures();
      MessageFilter.parseRules(getConfig);
      if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
        window.__DYLIVE_SHARED__.WebpackHook.init(MessageFilter, getConfig);
      }
    }, 500);
  });

  log('Extension Content Script 已加载');
})();