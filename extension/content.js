// === defaults-layout.js ===
// douyin-live-assistant - 布局屏蔽默认配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.LAYOUT_DEFAULTS = {
  // ── 聊天室屏蔽 ──
  block_message_broadcast: true,
  block_bottom_area: true,
  block_vip_seats: false,
  block_user_level_icon: false,
  block_user_vip_icon: false,
  block_user_fans_icon: false,
  block_chatroom: false,

  // ── 视频区屏蔽 ──
  block_gift_effects: true,
  block_yellow_car: true,
  block_exhibition_tooltip: true,
  block_danmaku: true,
  block_gifts_container: true,
};

// === defaults-filter.js ===
// douyin-live-assistant - 消息过滤默认配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.FILTER_DEFAULTS = {
  filter_enable: true,
  filter_block_gift_msg: false,
  filter_block_lucky_bag: false,
  filter_block_emoji: false,
  filter_block_room_message: true,
  filter_custom_rules: "",
};

// === defaults-shortcut.js ===
// douyin-live-assistant - 快捷键默认配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.SHORTCUT_DEFAULTS = {
  shortcut_enable: true,
  shortcut_video_enable: true,
  shortcut_live_enable: true,

  // ── 快捷键明细（视频页） ──
  sk_like: true,
  sk_comment: true,
  sk_collect: true,
  sk_copy_link: true,
  sk_clear_screen: true,
  sk_continuous_play: true,
  sk_video_info: true,
  sk_not_interested: true,
  sk_enter_profile: true,
  sk_follow: true,
  sk_search: true,
  sk_page_up_down: true,
  sk_fast_forward_back: true,
  sk_pause: true,
  sk_fullscreen_page: true,
  sk_fullscreen: true,
};

// === defaults-video.js ===
// douyin-live-assistant - 视频浏览默认配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.VIDEO_DEFAULTS = {
  video_filter_enable: false,
  video_filter_rules: "",
  video_filter_block_ads: true,
  video_filter_block_live: false,
  video_filter_block_follow: true,
  video_fullscreen_enable: true,
  video_fullscreen_dblclick: true,
  video_fullscreen_hover_ctrl: true,
  video_disable_autoplay: false,
  video_speed: "1",
  mobile_mode_enable: false,
  comment_time_jump: false,
  video_bg_color: "",
  comment_bg_color: "",

  // ── 页面屏蔽 ──
  block_search_enable: false,
  block_login_popup: true,
  block_left_home: false,
  block_left_recommend: false,
  block_left_follow: false,
  block_left_friend: false,
  block_left_my: false,
  block_left_live: false,
  block_left_vs: false,
  block_left_series: false,
  block_left_microgame: false,
  block_left_ai_search: false,
  block_top_client: true,
  block_top_diamond: true,
  block_top_quick: false,
  block_top_notify: false,
  block_top_msg: false,
  block_top_submit: false,
  block_top_wallpaper: false,
};

// === defaults.js ===
// douyin-live-assistant - 共享默认配置（聚合入口）
// 单一 DEFAULTS 来源，Electron 和 Extension 共用
// 配置按功能域拆分：defaults-layout / defaults-filter / defaults-shortcut / defaults-video
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

var S = window.__DYLIVE_SHARED__;

// 聚合所有子模块默认值
S.DEFAULTS = Object.assign(
  {},
  S.LAYOUT_DEFAULTS || {},
  S.FILTER_DEFAULTS || {},
  S.SHORTCUT_DEFAULTS || {},
  S.VIDEO_DEFAULTS || {},
  {
    enable_all: true,
    clarity: "",
    enable_lucky_bag: true,
    lucky_bag_notify: false,
  }
);
// === config.js ===
// douyin-live-assistant - 集中常量配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.CONFIG = {
  // 视频 MIME 类型映射
  VIDEO_MIME_MAP: {
    mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
    flv: 'video/x-flv', mkv: 'video/x-matroska'
  },

  // 视频扩展名正则
  VIDEO_EXT_REGEX: /\.(mp4|webm|mov|flv|mkv)(\?|$)/,

  // 退出直播间关键词
  EXIT_KEYWORDS: ['退出直播间', '退出'],

  // 直播页面判断
  LIVE_PAGE_PATTERNS: {
    hostnames: ['live.douyin.com'],
    pathnames: ['/follow/live/', '/root/live/']
  },

  // 净字按钮 CSS 选择器列表
  CLEAN_MODE_SELECTORS: [
    '.left-navigator a[href="/"]',
    '.left-navigator a[href*="recommend"]',
    '.left-navigator a[href*="follow"]:not([href*="live"])',
    '.left-navigator a[href*="friend"]',
    '.left-navigator a[href*="user"]',
    '.left-navigator a[href*="live"]',
    '.left-navigator a[href*="vs"]',
    '.left-navigator a[href*="series"]',
    '.left-navigator a[href*="microgame"]',
    '.left-navigator a[href*="ai"]',
    '.left-navigator li:has(>a[href="/"])',
    '.left-navigator li:has(>a[href*="recommend"])',
    '.left-navigator li:has(>a[href*="follow"]:not([href*="live"]))',
    '.left-navigator li:has(>a[href*="friend"])',
    '.left-navigator li:has(>a[href*="user"])',
    '.left-navigator li:has(>a[href*="live"])',
    '.left-navigator li:has(>a[href*="vs"])',
    '.left-navigator li:has(>a[href*="series"])',
    '.left-navigator li:has(>a[href*="microgame"])',
    '.left-navigator li:has(>a[href*="ai"])',
    '#douyin-header span[title*="客户端"]',
    '#douyin-header span[title*="钻石"]',
    '#douyin-header span[title*="快捷"]',
    '#douyin-header .notify-icon',
    '#douyin-header .message-icon',
    '#douyin-header span[title*="投稿"]',
    '#douyin-header span[title*="壁纸"]',
    '#douyin-header pace-island[id^="island"] > div[class]:not([data-click]):has(div[data-e2e="something-button"])',
    '.search-bar,.search-container,#search-input,[class*="searchSuggest"],.searchSuggestContainer,.search-hotspot,#search-content-area .search-header',
    '[class*="login-modal"],[class*="loginModal"],[class*="login-mask"],.login-mask,.login-modal-wrap',
    '#douyin-right-container pace-island[id^="island"] > div[class]:has(div[data-e2e="something-button"])',
  ],
};
// === css-blocks.js ===
// douyin-live-assistant - CSS Block Definitions
// Auto-generated from clean-mode.css by build.js
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.CssBlocks = {
  message_broadcast: '#chatroom .webcast-chatroom___bottom-message,#chatroom>div>div>pace-island:has(div[style*="new_grade_enter"]),#chatroom>div>div>div:has(div[style*="new_grade_enter"]){display:none!important}',
  bottom_area: '.webcast-chatroom___list{clip-path:none!important}',
  vip_seats: '#chatroom>div>div:has(#audiencePanelScrollId),#chatroom>div>div:has([data-e2e="live-room-audience"]),#chatroom>pace-island>div>div:has([data-e2e="live-room-audience"]){display:none!important}',
  user_level_icon: '#chatroom .webcast-chatroom___item img[src*="level"],#chatroom .webcast-chatroom___item img[src*="aweme_grade_buff"],#chatroom .webcast-chatroom___item img[src*="league"]{display:none!important}',
  user_vip_icon: '#chatroom .webcast-chatroom___item img[src*="subscribe"],#chatroom .webcast-chatroom___item div[style*="vip"]{display:none!important}',
  user_fans_icon: '#chatroom .webcast-chatroom___item span:has(>div[style*="fansclub"]),#chatroom .webcast-chatroom___item div[style*="fansclub"]{display:none!important}',
  chatroom_all: '#chatroom,#douyin-live-app div[class*="room-chat"]{display:none!important}',
  gift_effects: '.webcast-chatroom___gift-message,.gift-effect-layer,[class*="giftEffect-canvas"],div[class*="gift-animation"],div[style*="gift"]:not(:has(video)),canvas:not(:has(+video)){display:none!important}',
  yellow_car: '[class*="shop-icon"],[class*="yellowDuck"],[data-e2e="feed-live-barrage-shop"],div[data-e2e*="shop"],div:has(>[data-e2e*="shop"]){display:none!important}',
  exhibition_tooltip: '[class*="exhibition-tip"],[class*="exhibitionTip"],div[style*="exhibition"]{display:none!important}',
  danmaku: '.webcast-chatroom___barrage,[class*="barrage"],div:has(>[class*="barrage"]){display:none!important}',
  gifts_container: '.gift-panel,.webcast-chatroom___gift-panel,[class*="gift-panel"],div:has(+.gift-panel){display:none!important}',
};

window.__DYLIVE_SHARED__.CSS_BLOCK_MAP = {
  block_message_broadcast: "message_broadcast",
  block_bottom_area: "bottom_area",
  block_vip_seats: "vip_seats",
  block_user_level_icon: "user_level_icon",
  block_user_vip_icon: "user_vip_icon",
  block_user_fans_icon: "user_fans_icon",
  block_chatroom: "chatroom_all",
  block_gift_effects: "gift_effects",
  block_yellow_car: "yellow_car",
  block_exhibition_tooltip: "exhibition_tooltip",
  block_danmaku: "danmaku",
  block_gifts_container: "gifts_container",
};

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
// === utils.js ===
// douyin-live-assistant - 共享工具函数
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  // ── 样式操作 ──
  S.addStyle = function(id, css) {
    var style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = css || "";
    return style;
  };

  S.removeStyle = function(id) {
    var style = document.getElementById(id);
    if (style) style.remove();
  };

  // ── 工具函数 ──
  S.debounce = function(fn, wait) {
    var timer = null;
    return function() {
      var ctx = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function() { fn.apply(ctx, args); }, wait);
    };
  };

  S.LockFunction = function(fn, interval) {
    interval = interval || 50;
    var lock = false;
    var timer = null;
    this.run = function() {
      if (lock) return;
      lock = true;
      fn();
      if (timer) clearTimeout(timer);
      timer = setTimeout(function() { lock = false; timer = null; }, interval);
    };
    this.runNow = function() {
      lock = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function() { lock = false; timer = null; }, interval);
      fn();
    };
    this.cancel = function() {
      if (timer) clearTimeout(timer);
      lock = false;
    };
  };

  S.onReady = function(cb) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", cb, { once: true });
    } else {
      cb();
    }
  };

  // ── 页面判断 ──
  S.isLivePage = function() {
    try {
      var hostname = location.hostname;
      var pathname = location.pathname;
      if (hostname === "live.douyin.com") return true;
      if ((hostname === "www.douyin.com" || hostname === "douyin.com") &&
          (pathname.startsWith("/follow/live/") || pathname.startsWith("/root/live/"))) return true;
    } catch (e) {}
    return false;
  };

  S.isDouyinPage = function() {
    try {
      var hostname = location.hostname;
      return hostname === "www.douyin.com" || hostname === "douyin.com" ||
             hostname === "live.douyin.com" || hostname.endsWith(".iesdouyin.com");
    } catch (e) {}
    return false;
  };

  S.isVideoFeedPage = function() {
    try {
      var hostname = location.hostname;
      var pathname = location.pathname;
      if (hostname === "www.douyin.com" || hostname === "douyin.com") {
        return pathname === "/" || pathname === "" || pathname.startsWith("/?");
      }
    } catch (e) {}
    return false;
  };

  S.watchRouteChange = function(callback) {
    var lastHref = location.href;
    var check = function() {
      if (location.href !== lastHref) { lastHref = location.href; callback(); }
    };
    ["pushState", "replaceState"].forEach(function(method) {
      var origin = history[method];
      history[method] = function() {
        var ret = origin.apply(this, arguments);
        setTimeout(check, 0);
        return ret;
      };
    });
    window.addEventListener("popstate", function() { setTimeout(check, 0); });
    setInterval(check, 1000);
  };

  // ── 存储辅助 ──
  S.storageGet = function(key, defaults) {
    try {
      var v = localStorage.getItem('gm_' + key);
      if (v !== null) return JSON.parse(v);
    } catch (e) {}
    return defaults ? defaults[key] : undefined;
  };

  S.storageSet = function(key, value) {
    try { localStorage.setItem('gm_' + key, JSON.stringify(value)); } catch (e) {}
  };

})(window.__DYLIVE_SHARED__);
// === message-filter.js ===
// douyin-live-assistant - 消息过滤器模块
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  var DEFAULTS = S.DEFAULTS;

  S.MessageFilter = {
    customRegexList: [],

    parseRules: function(getConfig) {
      var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
      var rules = get("filter_custom_rules") || "";
      this.customRegexList = rules.split("\n").map(function(r) { return r.trim(); }).filter(function(r) { return r; }).map(function(r) {
        try { return new RegExp(r, "i"); } catch (e) { return null; }
      }).filter(function(r) { return r !== null; });
    },

    check: function(item, getConfig) {
      var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
      if (!get("filter_enable")) return false;
      var dict = item || {};
      var msgType = dict.chat_by || "";
      var content = dict.content || "";
      var displayType = dict.display_type || "";
      if (get("filter_block_gift_msg") && (msgType === "gift" || displayType === "gift")) return true;
      if (get("filter_block_lucky_bag") && (content.indexOf("福袋") > -1 || msgType === "lucky_bag" || content.indexOf("口令") > -1)) return true;
      if (get("filter_block_emoji") && (displayType === "emoji" || /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(content))) return true;
      if (get("filter_block_room_message") && (displayType === "room_message" || displayType === "sys_msg")) return true;
      for (var i = 0; i < this.customRegexList.length; i++) {
        if (this.customRegexList[i].test(content)) return true;
      }
      return false;
    },
  };

})(window.__DYLIVE_SHARED__);
// === lucky-bag.js ===
// douyin-live-assistant - 福袋自动抢夺模块
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  var DEFAULTS = S.DEFAULTS;
  var luckyBagLockFn = null;
  var luckyBagGetConfig = null;

  S.runLuckyBag = function() {
    if (luckyBagLockFn && S.isLivePage()) {
      luckyBagLockFn.run();
    }
  };

  S.initLuckyBag = function(getConfig, domObserver) {
    luckyBagGetConfig = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
    var get = luckyBagGetConfig;
    var luckyBagRegistered = false;

    function init() {
      if (!luckyBagLockFn) {
        luckyBagLockFn = new S.LockFunction(function() {
          var btns = document.querySelectorAll('[class*="lucky-draw-btn"],div[class*="lucky"] button');
          btns.forEach(function(btn) {
            var text = (btn.textContent || "").trim();
            if (text.indexOf("参与") > -1 || text.indexOf("抢") > -1) {
              btn.click();
              console.log("[dylive] 自动抢福袋: " + text);
              if (get("lucky_bag_notify")) {
                try { new Notification("抖音助手", { body: "已参与福袋: " + text }); } catch (e) {}
              }
            }
          });
        }, 500);
      }

      if (!luckyBagRegistered && domObserver) {
        luckyBagRegistered = true;
        domObserver.onMutation(function() {
          if (S.isLivePage() && get("enable_lucky_bag")) luckyBagLockFn.run();
        });
      }

      if (S.isLivePage() && get("enable_lucky_bag")) luckyBagLockFn.run();
    }

    init();

    // ── Electron 菜单桥接：同步抢福袋开关状态 ──
    if (window.__DYLIVE_API__ && window.__DYLIVE_API__.onMenuToggle) {
      try {
        var initLuckyBag = get("enable_lucky_bag");
        window.__DYLIVE_API__.syncSettingsToMenu({ enable_lucky_bag: initLuckyBag });
      } catch(e) {}

      window.__DYLIVE_API__.onMenuToggle(function(data) {
        if (data && data.key === 'enable_lucky_bag') {
          var value = !!data.value;
          S.storageSet("enable_lucky_bag", value);
          console.log("[dylive] 菜单切换 抢福袋:", value ? "开启" : "关闭");
          if (value) {
            if (S.isLivePage()) luckyBagLockFn.run();
          }
        }
      });
    }
  };

})(window.__DYLIVE_SHARED__);
// === keyboard-shortcuts.js ===
// douyin-live-assistant - 键盘快捷键系统
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  var DEFAULTS = S.DEFAULTS;
  var keyboardHandlerBound = false;

  S.initKeyboardShortcuts = function(getConfig) {
    var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
    if (keyboardHandlerBound) return;
    keyboardHandlerBound = true;

    var isIgnore = function() {
      var el = document.activeElement;
      if (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
      if (!el) return true;
      if (["input", "textarea"].indexOf((el.tagName || "").toLowerCase()) > -1) return true;
      if (el.closest && (el.closest(".DraftEditor-editorContainer") ||
          el.closest(".im-richtext-container") ||
          el.closest(".comment-input-container") ||
          el.closest(".danmakuInputContainer") ||
          el.closest('[contenteditable="true"]'))) return true;
      return false;
    };

    document.addEventListener("keydown", function(e) {
      if (!get("shortcut_enable")) return;
      if (isIgnore()) return;
      var code = e.code;
      var ctrl = e.ctrlKey, shift = e.shiftKey, alt = e.altKey, meta = e.metaKey;
      var hasMod = ctrl || alt || meta;

      // === 视频页快捷键 ===
      if (!S.isLivePage() && !hasMod && get("shortcut_video_enable")) {
        if (code === "Space" && get("sk_pause")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video) {
            if (video.paused) video.play().catch(function() {});
            else video.pause();
          }
          return;
        }
        if (code === "KeyF" && get("sk_fullscreen")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video && video.requestFullscreen) video.requestFullscreen();
          return;
        }
        if (code === "KeyL" && get("sk_like")) {
          e.preventDefault();
          var likeBtn = document.querySelector('[data-e2e="feed-like-icon"],.dy-like-dislike span,div[class*="like-icon"]');
          if (likeBtn) likeBtn.click();
          return;
        }
        if (code === "KeyC" && get("sk_comment")) {
          e.preventDefault();
          var commentBtn = document.querySelector('[data-e2e="feed-comment-icon"],.comment-icon,div[class*="comment-icon"]');
          if (commentBtn) commentBtn.click();
          return;
        }
        if (code === "KeyS" && get("sk_collect")) {
          e.preventDefault();
          var collectBtn = document.querySelector('[data-e2e="feed-collect-icon"],.collect-icon,div[class*="collect"]');
          if (collectBtn) collectBtn.click();
          return;
        }
        if (code === "KeyV" && get("sk_copy_link")) {
          e.preventDefault();
          var shareBtn = document.querySelector('[data-e2e="feed-share-icon"],.share-icon,div[class*="share"]');
          if (shareBtn) shareBtn.click();
          return;
        }
        if (code === "KeyJ" && get("sk_clear_screen")) {
          e.preventDefault();
          var clearBtn = document.querySelector('[class*="clear-screen"],div:has(>svg path[d*="clear"])');
          if (clearBtn) clearBtn.click();
          return;
        }
        if (code === "KeyK" && get("sk_continuous_play")) {
          e.preventDefault();
          var autoPlayBtn = document.querySelector('[class*="auto-play"],[class*="continuous"]');
          if (autoPlayBtn) autoPlayBtn.click();
          return;
        }
        if (code === "KeyI" && get("sk_video_info")) {
          e.preventDefault();
          var infoBtn = document.querySelector('[class*="video-info"],div[class*="info-icon"]');
          if (infoBtn) infoBtn.click();
          return;
        }
        if (code === "KeyR" && get("sk_not_interested")) {
          e.preventDefault();
          var disinterestBtn = document.querySelector('[class*="not-interested"],div[class*="dislike"]');
          if (disinterestBtn) disinterestBtn.click();
          return;
        }
        if (code === "KeyG" && get("sk_follow")) {
          e.preventDefault();
          var followBtn = document.querySelector('[data-e2e="feed-follow-btn"],.follow-btn button,button:has(span:text("关注"))');
          if (followBtn) followBtn.click();
          return;
        }
        if (get("sk_page_up_down") && (code === "ArrowUp" || code === "ArrowDown")) {
          e.preventDefault();
          window.scrollBy({ top: code === "ArrowUp" ? -window.innerHeight : window.innerHeight, behavior: "smooth" });
          return;
        }
        if (get("sk_fast_forward_back") && (code === "ArrowLeft" || code === "ArrowRight")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video) video.currentTime += code === "ArrowLeft" ? -5 : 5;
          return;
        }
        if (code === "KeyY" && get("sk_fullscreen_page")) {
          e.preventDefault();
          var player = document.querySelector(".basePlayerContainer,.playerContainer");
          if (player) {
            if (player.classList.contains("dylive-page-fs")) {
              player.classList.remove("dylive-page-fs");
              S.removeStyle("dylive-page-fs");
            } else {
              player.classList.add("dylive-page-fs");
              S.addStyle("dylive-page-fs",
                '.dylive-page-fs{position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:9999!important;background:#000!important}' +
                '.dylive-page-fs video{object-fit:contain!important;height:100%!important;width:100%!important}'
              );
            }
          }
          return;
        }
      }

      // 视频页+Shift: 搜索
      if (!S.isLivePage() && shift && code === "Slash" && !hasMod && get("sk_search")) {
        e.preventDefault();
        var searchInput = document.querySelector('input[placeholder*="搜索"],.search-input input,#search-input');
        if (searchInput) searchInput.focus();
        return;
      }
    });
  };

})(window.__DYLIVE_SHARED__);
// === webpack-hook.js ===
// douyin-live-assistant - Webpack Hook Utility
// Shared module for intercepting webpack messages across Electron and Extension

window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.WebpackHook = {
  messageHookActive: false,

  init: function(messageFilter, getConfig) {
    if (this.messageHookActive) return;
    this.messageFilter = messageFilter;
    this.getConfig = getConfig;
    this.tryWebpackHook();
    this.tryDecoderHook();
  },

  tryWebpackHook: function() {
    var self = this;
    if (self.messageHookActive) return;
    try {
      var chunkKey = Object.keys(window).find(function(k) { return k.startsWith("webpackChunkdouyin_live"); });
      if (!chunkKey || !Array.isArray(window[chunkKey])) return;
      var origPush = window[chunkKey].push;
      window[chunkKey].push = function(chunk) {
        var ret = origPush.apply(this, arguments);
        try {
          if (chunk && chunk[1]) {
            var modules = chunk[1];
            for (var modId in modules) {
              var factory = modules[modId];
              var origFactory = factory;
              modules[modId] = function(module, exports, require) {
                origFactory.call(this, module, exports, require);
                try {
                  if (exports && typeof exports === "object" &&
                      (typeof exports.start === "function" || typeof exports.stop === "function") &&
                      (exports.registerPublisher || exports.decode)) {
                    self.wrapMessageDecoder(exports);
                    self.messageHookActive = true;
                    console.log("[dylive] Webpack Hook 已激活");
                  }
                } catch(e) {}
              };
            }
          }
        } catch(e) {}
        return ret;
      };
    } catch(e) { console.log("[dylive] Webpack Hook 失败:", e.message); }
  },

  wrapMessageDecoder: function(decoder) {
    var self = this;
    if (decoder.__dylive_wrapped) return;
    decoder.__dylive_wrapped = true;
    var methods = ["decode", "handleMessage", "onMessage", "receiveMessage"];
    methods.forEach(function(m) {
      if (typeof decoder[m] === "function") {
        var orig = decoder[m];
        decoder[m] = function() {
          try {
            var data = arguments[0];
            if (data && typeof data === "object") {
              if (self.messageFilter && typeof self.messageFilter.check === "function") {
                if (self.messageFilter.check(data, self.getConfig)) {
                  console.log("[dylive] 消息已过滤:", (data.content || "").slice(0, 30));
                  return;
                }
              }
            }
          } catch(e) {}
          return orig.apply(this, arguments);
        };
      }
    });
  },

  tryDecoderHook: function() {
    var self = this;
    if (self.messageHookActive) return;
    try {
      var checkAndWrap = function() {
        var allFns = [];
        var visited = new WeakSet();
        var traverse = function(obj, path, depth) {
          if (!obj || typeof obj !== "object" || depth > 4) return;
          if (visited.has(obj)) return;
          visited.add(obj);
          if (typeof obj.decode === "function" && typeof obj.encode === "function") {
            allFns.push({ obj: obj, path: path });
          }
          if (Array.isArray(obj)) {
            obj.forEach(function(item, i) { traverse(item, path + "[" + i + "]", depth + 1); });
          } else {
            Object.keys(obj).forEach(function(k) { traverse(obj[k], path + "." + k, depth + 1); });
          }
        };
        traverse(window, "window", 0);
        allFns.forEach(function(item) {
          self.wrapMessageDecoder(item.obj);
          console.log("[dylive] Hooked decoder:", item.path);
        });
        if (allFns.length > 0) {
          self.messageHookActive = true;
        }
      };
      checkAndWrap();
      setTimeout(checkAndWrap, 2000);
      setTimeout(checkAndWrap, 5000);
    } catch(e) { console.log("[dylive] Decoder Hook 失败:", e.message); }
  },
};

// === download-api.js ===
// douyin-live-assistant - Extension Download API Polyfill
// 为 Chrome 扩展 content script 提供 download API，替代 Electron 主进程功能
window.__DYLIVE_API__ = window.__DYLIVE_API__ || {};

(function() {
  "use strict";
  var API = window.__DYLIVE_API__;

  // streamVideo: Chrome 扩展没有主进程流式下载能力，直接返回拒绝让调用方走 fetch fallback
  API.streamVideo = function(url, onProgress) {
    return Promise.reject(new Error("streamVideo 仅 Electron 支持，已自动降级到 fetch"));
  };

  // downloadResource: 通过 chrome.runtime.sendMessage 委托 background 下载
  API.downloadResource = function(url, filename, dir) {
    return new Promise(function(resolve, reject) {
      try {
        if (chrome && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage(
            { type: "download", url: url, filename: filename, saveAs: false },
            function(response) {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else if (response && response.success) {
                resolve(response);
              } else {
                reject(new Error(response ? response.error : "下载失败"));
              }
            }
          );
        } else {
          // 无 chrome API 时使用 fetch + Blob + anchor 降级
          fetch(url)
            .then(function(res) { return res.blob(); })
            .then(function(blob) {
              var blobUrl = URL.createObjectURL(blob);
              var a = document.createElement("a");
              a.href = blobUrl;
              a.download = filename || "";
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function() { URL.revokeObjectURL(blobUrl); }, 60000);
              resolve({ success: true, filename: filename });
            })
            .catch(reject);
        }
      } catch(e) {
        reject(e);
      }
    });
  };

  // batchDownloadResources: 逐个调用 downloadResource
  API.batchDownloadResources = function(batch, dir) {
    var total = batch.length;
    var completed = 0;
    var failed = 0;
    var results = [];

    return new Promise(function(resolveAll) {
      if (total === 0) {
        resolveAll({ total: 0, completed: 0, failed: 0, results: [] });
        return;
      }
      var processNext = function(index) {
        if (index >= total) {
          resolveAll({ total: total, completed: completed, failed: failed, results: results });
          return;
        }
        var item = batch[index];
        API.downloadResource(item.url, item.filename, "")
          .then(function(r) {
            completed++;
            results.push({ url: item.url, success: true });
            setTimeout(function() { processNext(index + 1); }, 200);
          })
          .catch(function(e) {
            failed++;
            results.push({ url: item.url, success: false, error: e.message });
            setTimeout(function() { processNext(index + 1); }, 200);
          });
      };
      processNext(0);
    });
  };

  // getDownloadsPath: Chrome 扩展中返回空字符串（使用浏览器默认下载目录）
  API.getDownloadsPath = function() {
    return Promise.resolve({ path: "" });
  };

  // selectDirectory: Chrome 扩展不支持目录选择，返回取消
  API.selectDirectory = function() {
    return Promise.resolve({ canceled: true });
  };

  // showPreview: 使用 ResourcePanel 内建预览（fetch fallback 已覆盖）
  API.showPreview = function(url, filename) {
    return Promise.resolve({ url: url, filename: filename });
  };

  console.log("[dylive-ext] Download API polyfill 已注入");
})();

// === storage-bridge.js ===
// douyin-live-assistant - Extension Storage Bridge
// chrome.storage.local 桥接层，引用共享 DEFAULTS
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function() {
  "use strict";
  var DEFAULTS = window.__DYLIVE_SHARED__.DEFAULTS;

  var StorageBridge = (function() {
    var cache = {};
    var ready = false;
    var pendingTasks = [];

    function init(callback) {
      chrome.storage.local.get(null, function(items) {
        cache = items || {};
        ready = true;
        callback();
        pendingTasks.forEach(function(fn) { fn(); });
        pendingTasks.length = 0;
      });
    }

    function get(key) {
      return cache[key] !== undefined ? cache[key] : DEFAULTS[key];
    }

    function set(key, value) {
      cache[key] = value;
      var obj = {};
      obj[key] = value;
      chrome.storage.local.set(obj);
    }

    function ensureReady(fn) {
      if (ready) fn(); else pendingTasks.push(fn);
    }

    return { init: init, get: get, set: set, ensureReady: ensureReady, isReady: function() { return ready; } };
  })();

  window.__DYLIVE_SHARED__.StorageBridge = StorageBridge;
})();
// === dom-observer.js ===
// douyin-live-assistant - Extension DOM Observer
// 统一 MutationObserver + rAF 批处理
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function() {
  "use strict";
  var DomObserver = (function() {
    var instance = null;
    var pending = false;
    var handlers = [];

    function flush() {
      pending = false;
      for (var i = 0; i < handlers.length; i++) {
        try { handlers[i](); } catch (e) {}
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

  window.__DYLIVE_SHARED__.DomObserver = DomObserver;
})();
// === content-entry.js ===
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
