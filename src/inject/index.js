// douyin-live-assistant - 注入入口 (v4.0.0)
// 按顺序注入所有模块，串联初始化
// 注意：此文件由 main.js 在注入共享模块和 polyfills 之后注入
// 捆绑脚本 (tampermonkey-bundle.js) 在此文件之后注入

(function() {
  "use strict";
  console.log('[DIAG] inject-entry 开始执行');
  var S = window.__DYLIVE_SHARED__;
  var DEFAULTS = S.DEFAULTS;

  // ── 存储适配：Electron 使用 localStorage ──
  var storage = {
    get: function(key) {
      try {
        var v = localStorage.getItem('gm_' + key);
        return v !== null ? JSON.parse(v) : DEFAULTS[key];
      } catch(e) { return DEFAULTS[key]; }
    },
    set: function(key, value) {
      try { localStorage.setItem('gm_' + key, JSON.stringify(value)); } catch(e) {}
    }
  };

  // ── 初始化浮动按钮 ──
  S.createGearButton();
  S.createCleanButton();
  S.createDownloadButton();

  // ── 初始化消息过滤器 ──
  S.MessageFilter.parseRules(storage.get);

  // ── 初始化 Webpack Hook（消息拦截） ──
  if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
    window.__DYLIVE_SHARED__.WebpackHook.init(S.MessageFilter, storage.get);
  }

  // ── 初始化福袋自动抢夺 ──
  var DomObserver = (function() {
    var instance = null;
    var pending = false;
    var handlers = [];

    function flush() {
      pending = false;
      for (var i = 0; i < handlers.length; i++) {
        try { handlers[i](); } catch(e) {}
      }
    }

    return {
      onMutation: function(fn) {
        handlers.push(fn);
        if (!instance) {
          instance = new MutationObserver(function() {
            if (!pending) {
              pending = true;
              requestAnimationFrame(flush);
            }
          });
          instance.observe(document.documentElement, { childList: true, subtree: true });
        }
      }
    };
  })();

  S.initLuckyBag(storage.get, DomObserver);

  // ── 初始化键盘快捷键 ──
  S.initKeyboardShortcuts(storage.get);

  // ── 实现 __dylive_switchRoom ──
  window.__dylive_switchRoom = function() {
    var selectors = [
      '[class*="switch-room"]',
      '[class*="changeRoom"]',
      '[data-e2e="switch-room"]',
      'button:has(span:contains("换一个"))',
      'button:has(span:contains("切换"))',
      '[class*="switch"] button',
    ];
    for (var i = 0; i < selectors.length; i++) {
      try {
        var btn = document.querySelector(selectors[i]);
        if (btn) {
          btn.click();
          console.log('[dylive] switchRoom 成功:', selectors[i]);
          return true;
        }
      } catch(e) {}
    }
    console.log('[dylive] switchRoom: 未找到切换按钮');
    return false;
  };

  // ── 消息拦截已由 WebpackHook.init() 内部处理 ──

  // ── 路由变化时重新初始化 ──
  S.watchRouteChange(function() {
    console.log("[dylive] 路由切换，重新初始化");
    setTimeout(function() {
      S.MessageFilter.parseRules(storage.get);
      if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
        window.__DYLIVE_SHARED__.WebpackHook.init(S.MessageFilter, storage.get);
      }
    }, 500);
  });

  // ── Electron 菜单桥接：完整设置同步 ──
  if (window.__DYLIVE_API__ && window.__DYLIVE_API__.onMenuToggle) {
    var menuKeys = [
      'enable_lucky_bag', 'lucky_bag_notify',
      'filter_enable', 'filter_block_gift_msg', 'filter_block_lucky_bag', 'filter_block_emoji', 'filter_block_room_message',
      'video_filter_enable', 'video_filter_block_ads', 'video_filter_block_live', 'video_filter_block_follow',
      'video_fullscreen_enable', 'video_fullscreen_dblclick', 'video_fullscreen_hover_ctrl', 'video_disable_autoplay',
      'mobile_mode_enable', 'comment_time_jump',
      'shortcut_enable', 'shortcut_video_enable', 'shortcut_live_enable'
    ];

    var initSettings = {};
    for (var i = 0; i < menuKeys.length; i++) {
      initSettings[menuKeys[i]] = storage.get(menuKeys[i]);
    }
    try {
      window.__DYLIVE_API__.syncSettingsToMenu(initSettings);
    } catch(e) {}

    window.__DYLIVE_API__.onMenuToggle(function(data) {
      if (!data || !data.key) return;
      var key = data.key;
      var value = data.value;
      console.log("[dylive] 菜单切换:", key, value);

      storage.set(key, value);
      S.storageSet(key, value);

      if (window.Panel && Panel.setValue) {
        Panel.setValue(key, value);
      }

      if (key === 'enable_lucky_bag') {
        if (value && S.isLivePage()) {
          S.runLuckyBag();
        }
      }

      if (key === 'filter_enable' || key.startsWith('filter_block_')) {
        S.MessageFilter.parseRules(storage.get);
        if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
          window.__DYLIVE_SHARED__.WebpackHook.init(S.MessageFilter, storage.get);
        }
      }

      if (key === 'video_filter_enable' || key.startsWith('video_filter_block_')) {
        if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.WebpackHook) {
          window.__DYLIVE_SHARED__.WebpackHook.init(S.MessageFilter, storage.get);
        }
      }

      if (key === 'mobile_mode_enable') {
        if (value) {
          document.body.classList.add('dy-mobile-mode');
        } else {
          document.body.classList.remove('dy-mobile-mode');
        }
      }
    });
  }

  console.log('[DIAG] inject-entry 初始化完成');
})();