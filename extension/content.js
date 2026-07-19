/**
 * 抖音直播助手 - 核心注入脚本 (v3.0.0 - Chrome Extension)
 * 基于原 inject.js 改造，使用 chrome.storage.local 替代 __DYLIVE_API__
 */
(function () {
  "use strict";

  // ── 存储桥接层：chrome.storage.local ──
  const StorageBridge = (function() {
    let cache = {};
    let ready = false;
    const pendingTasks = [];

    function init(callback) {
      chrome.storage.local.get(null, (items) => {
        cache = items || {};
        ready = true;
        callback();
        pendingTasks.forEach(fn => fn());
        pendingTasks.length = 0;
      });
    }

    function get(key) {
      return cache[key] !== undefined ? cache[key] : DEFAULTS[key];
    }

    function set(key, value) {
      cache[key] = value;
      chrome.storage.local.set({ [key]: value });
    }

    function ensureReady(fn) {
      if (ready) fn(); else pendingTasks.push(fn);
    }

    return { init, get, set, ensureReady, isReady: () => ready };
  })();

  // ── 统一 DOM 观察器：单 MutationObserver + rAF 批处理 ──
  const DomObserver = (function() {
    let instance = null;
    let pending = false;
    const handlers = [];

    function flush() {
      pending = false;
      for (let i = 0; i < handlers.length; i++) {
        try { handlers[i](); } catch (e) {}
      }
    }

    return {
      onMutation(fn) {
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

  /* =========================================================
   *  页面级 bytedance:// 拦截（从源头掐断，避免系统弹窗）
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
   *  退出按钮劫持：点击"退出直播间" → history.back()
   * ========================================================= */
  (function() {
    const EXIT_KEYWORDS = ['退出直播间', '退出'];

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
      console.log('[dylive] 拦截退出按钮点击，执行 history.back()');
      history.back();
    }, true);

    function patchExitButtons() {
      const all = document.querySelectorAll('button, a, [role="button"], div, span');
      for (let i = 0; i < all.length; i++) {
        const el = all[i];
        const raw = (el.textContent || '').trim();
        const aria = (el.getAttribute('aria-label') || '').trim();
        if (EXIT_KEYWORDS.some(k => raw.includes(k) || aria.includes(k))) {
          el.onclick = function(e) {
            if (e) { e.preventDefault(); e.stopPropagation(); }
            console.log('[dylive] onclick 覆写：退出直播间');
            history.back();
            return false;
          };
          el.setAttribute('data-dylive-patched', '1');
        }
      }
    }

    setTimeout(patchExitButtons, 2000);
    if (window.MutationObserver) {
      const obs = new MutationObserver(function() { patchExitButtons(); });
      obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
    }
  })();

  /* =========================================================
   *  基础工具与配置
   * ========================================================= */

  const log = (...args) => console.log('[dylive]', ...args);

  const DEFAULTS = {
    enable_all: true,

    // ── 布局屏蔽 - 聊天室 ──
    block_message_broadcast: true,
    block_bottom_area: true,
    block_vip_seats: false,
    block_user_level_icon: false,
    block_user_vip_icon: false,
    block_user_fans_icon: false,
    block_chatroom: false,

    // ── 布局屏蔽 - 视频区域 ──
    block_gift_effects: true,
    block_yellow_car: true,
    block_exhibition_tooltip: true,
    block_danmaku: true,
    block_gifts_container: true,

    // ── 功能 ──
    clarity: "",
    enable_lucky_bag: true,
    lucky_bag_notify: false,

    // ── 消息过滤器 ──
    filter_enable: true,
    filter_block_gift_msg: false,
    filter_block_lucky_bag: false,
    filter_block_emoji: false,
    filter_block_room_message: true,
    filter_custom_rules: "",

    // ── 快捷键 ──
    shortcut_enable: true,
    shortcut_video_enable: true,
    shortcut_live_enable: true,

    // ── 视频浏览 ──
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

  const GM = {
    get(key) {
      return StorageBridge.get(key);
    },
    set(key, value) {
      StorageBridge.set(key, value);
    },
  };

  function addStyle(id, css) {
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = css || "";
    return style;
  }

  function removeStyle(id) {
    const style = document.getElementById(id);
    if (style) style.remove();
  }

  function debounce(fn, wait) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function LockFunction(fn, interval) {
    interval = interval || 50;
    let lock = false;
    let timer = null;
    this.run = function () {
      if (lock) return;
      lock = true;
      fn();
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { lock = false; timer = null; }, interval);
    };
    this.runNow = function () {
      lock = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { lock = false; timer = null; }, interval);
      fn();
    };
    this.cancel = function () {
      if (timer) clearTimeout(timer);
      lock = false;
    };
  }

  function onReady(cb) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", cb, { once: true });
    } else {
      cb();
    }
  }

  /* =========================================================
   *  页面判断
   * ========================================================= */

  function isLivePage() {
    try {
      const { hostname, pathname } = location;
      if (hostname === "live.douyin.com") return true;
      if ((hostname === "www.douyin.com" || hostname === "douyin.com") &&
          (pathname.startsWith("/follow/live/") || pathname.startsWith("/root/live/"))) return true;
    } catch (e) {}
    return false;
  }

  function isDouyinPage() {
    try {
      const hostname = location.hostname;
      return hostname === "www.douyin.com" || hostname === "douyin.com" ||
             hostname === "live.douyin.com" || hostname.endsWith(".iesdouyin.com");
    } catch (e) {}
    return false;
  }

  function isVideoFeedPage() {
    try {
      const { hostname, pathname } = location;
      if (hostname === "www.douyin.com" || hostname === "douyin.com") {
        return pathname === "/" || pathname === "" || pathname.startsWith("/?");
      }
    } catch (e) {}
    return false;
  }

  function watchRouteChange(callback) {
    let lastHref = location.href;
    const check = () => {
      if (location.href !== lastHref) { lastHref = location.href; callback(); }
    };
    ["pushState", "replaceState"].forEach((method) => {
      const origin = history[method];
      history[method] = function (...args) { const ret = origin.apply(this, args); setTimeout(check, 0); return ret; };
    });
    window.addEventListener("popstate", () => setTimeout(check, 0));
    setInterval(check, 1000);
  }

  /* =========================================================
   *  CSS 布局屏蔽
   * ========================================================= */

  const CssBlocks = {
    message_broadcast: `#chatroom .webcast-chatroom___bottom-message,#chatroom>div>div>pace-island:has(div[style*="new_grade_enter"]),#chatroom>div>div>div:has(div[style*="new_grade_enter"]){display:none!important}`,
    bottom_area: `.webcast-chatroom___list{clip-path:none!important}`,
    vip_seats: `#chatroom>div>div:has(#audiencePanelScrollId),#chatroom>div>div:has([data-e2e="live-room-audience"]),#chatroom>pace-island>div>div:has([data-e2e="live-room-audience"]){display:none!important}`,
    user_level_icon: `#chatroom .webcast-chatroom___item img[src*="level"],#chatroom .webcast-chatroom___item img[src*="aweme_grade_buff"],#chatroom .webcast-chatroom___item img[src*="league"]{display:none!important}`,
    user_vip_icon: `#chatroom .webcast-chatroom___item img[src*="subscribe"],#chatroom .webcast-chatroom___item div[style*="vip"]{display:none!important}`,
    user_fans_icon: `#chatroom .webcast-chatroom___item span:has(>div[style*="fansclub"]),#chatroom .webcast-chatroom___item div[style*="fansclub"]{display:none!important}`,
    chatroom_all: `#chatroom,#douyin-live-app div[class*="room-chat"]{display:none!important}`,
    gift_effects: `.webcast-chatroom___gift-message,.gift-effect-layer,[class*="giftEffect-canvas"],div[class*="gift-animation"],div[style*="gift"]:not(:has(video)),canvas:not(:has(+video)){display:none!important}`,
    yellow_car: `[class*="shop-icon"],[class*="yellowDuck"],[data-e2e="feed-live-barrage-shop"],div[data-e2e*="shop"],div:has(>[data-e2e*="shop"]){display:none!important}`,
    exhibition_tooltip: `[class*="exhibition-tip"],[class*="exhibitionTip"],div[style*="exhibition"]{display:none!important}`,
    danmaku: `.webcast-chatroom___barrage,[class*="barrage"],div:has(>[class*="barrage"]){display:none!important}`,
    gifts_container: `.gift-panel,.webcast-chatroom___gift-panel,[class*="gift-panel"],div:has(+.gift-panel){display:none!important}`,
  };

  const CSS_BLOCK_MAP = {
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

  let activeCssBlocks = {};

  function applyCssBlock(key, enable) {
    const blockName = CSS_BLOCK_MAP[key];
    if (!blockName) return;
    if (enable) {
      if (!activeCssBlocks[key]) {
        addStyle("dylive-" + key, CssBlocks[blockName]);
        activeCssBlocks[key] = true;
      }
    } else {
      removeStyle("dylive-" + key);
      activeCssBlocks[key] = false;
    }
  }

  function applyAllCssBlocks() {
    Object.keys(CSS_BLOCK_MAP).forEach(key => {
      applyCssBlock(key, GM.get(key));
    });
  }

  /* =========================================================
   *  清晰度选择
   * ========================================================= */

  const QualityMap = { bluray: 4, super: 3, high: 2, standard: 1, auto: 0 };

  function setQuality(quality) {
    if (!quality || !QualityMap[quality]) return;
    const qv = QualityMap[quality];
    log("设置清晰度: " + quality + " (值: " + qv + ")");
    try {
      const fiberRoot = document.querySelector("#douyin-live-app")?._reactRootContainer?._internalRoot;
      if (fiberRoot) {
        let node = fiberRoot.current;
        function walk(n) {
          if (!n) return;
          if (n.memoizedProps && n.memoizedProps.qualityOptions) {
            const props = n.memoizedProps;
            if (typeof props.onQualityChange === "function") {
              props.onQualityChange(qv);
              return true;
            }
          }
          return walk(n.child) || walk(n.sibling);
        }
        walk(node);
      }
    } catch (e) { log("React Props 设置清晰度失败: " + e.message); }
    try {
      const qualityBtn = document.querySelector('[data-e2e="live-quality"]') ||
        document.querySelector('div[class*="quality"]');
      if (qualityBtn) {
        qualityBtn.click();
        setTimeout(() => {
          const opts = document.querySelectorAll('[class*="qualityOption"],[class*="option"]');
          if (opts.length >= qv) opts[qv - 1]?.click();
        }, 300);
      }
    } catch (e2) { log("DOM 设置清晰度失败: " + e2.message); }
  }

  /* =========================================================
   *  消息过滤器
   * ========================================================= */

  const MessageFilter = {
    customRegexList: [],
    parseRules() {
      const rules = GM.get("filter_custom_rules") || "";
      this.customRegexList = rules.split("\n").map(r => r.trim()).filter(r => r).map(r => {
        try { return new RegExp(r, "i"); } catch (e) { return null; }
      }).filter(r => r !== null);
    },
    check(item) {
      if (!GM.get("filter_enable")) return false;
      const dict = item || {};
      const msgType = dict.chat_by || "";
      const content = dict.content || "";
      const displayType = dict.display_type || "";
      if (GM.get("filter_block_gift_msg") && (msgType === "gift" || displayType === "gift")) return true;
      if (GM.get("filter_block_lucky_bag") && (content.includes("福袋") || msgType === "lucky_bag" || content.includes("口令"))) return true;
      if (GM.get("filter_block_emoji") && (displayType === "emoji" || /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(content))) return true;
      if (GM.get("filter_block_room_message") && (displayType === "room_message" || displayType === "sys_msg")) return true;
      for (const re of this.customRegexList) {
        if (re.test(content)) return true;
      }
      return false;
    },
  };

  /* =========================================================
   *  Webpack Hook 消息拦截 (三策略)
   * ========================================================= */

  let messageHookActive = false;

  function tryWebpackHook() {
    if (messageHookActive) return;
    try {
      const chunkKey = Object.keys(window).find(k => k.startsWith("webpackChunkdouyin_live"));
      if (!chunkKey || !Array.isArray(window[chunkKey])) return;
      const origPush = window[chunkKey].push;
      window[chunkKey].push = function (chunk) {
        const ret = origPush.apply(this, arguments);
        try {
          if (chunk && chunk[1]) {
            const modules = chunk[1];
            for (const modId in modules) {
              const factory = modules[modId];
              const origFactory = factory;
              modules[modId] = function (module, exports, require) {
                origFactory.call(this, module, exports, require);
                try {
                  if (exports && typeof exports === "object" &&
                      (typeof exports.start === "function" || typeof exports.stop === "function") &&
                      (exports.registerPublisher || exports.decode)) {
                    wrapMessageDecoder(exports);
                    messageHookActive = true;
                    log("Webpack Hook 已激活");
                  }
                } catch (e) {}
              };
            }
          }
        } catch (e) {}
        return ret;
      };
    } catch (e) { log("Webpack Hook 失败: " + e.message); }
  }

  function wrapMessageDecoder(decoder) {
    if (decoder.__dylive_wrapped) return;
    decoder.__dylive_wrapped = true;
    const methods = ["decode", "handleMessage", "onMessage", "receiveMessage"];
    methods.forEach(m => {
      if (typeof decoder[m] === "function") {
        const orig = decoder[m];
        decoder[m] = function (...args) {
          try {
            const data = args[0];
            if (data && typeof data === "object") {
              if (MessageFilter.check(data)) {
                log("消息已过滤: " + (data.content || "").slice(0, 30));
                return;
              }
            }
          } catch (e) {}
          return orig.apply(this, args);
        };
      }
    });
  }

  function tryDecoderHook() {
    if (messageHookActive) return;
    try {
      const checkAndWrap = () => {
        const allFns = [];
        const visited = new WeakSet();
        const traverse = (obj, path, depth) => {
          if (!obj || typeof obj !== "object" || depth > 4) return;
          if (visited.has(obj)) return;
          visited.add(obj);
          if (typeof obj.decode === "function" && typeof obj.encode === "function") {
            allFns.push({ obj, path });
          }
          if (Array.isArray(obj)) {
            obj.forEach((item, i) => traverse(item, path + "[" + i + "]", depth + 1));
          } else {
            Object.keys(obj).forEach(k => traverse(obj[k], path + "." + k, depth + 1));
          }
        };
        traverse(window, "window", 0);
        for (const { obj } of allFns) {
          wrapMessageDecoder(obj);
          messageHookActive = true;
          log("Decoder Hook 已激活");
          return;
        }
      };
      checkAndWrap();
      if (!messageHookActive) {
        setTimeout(checkAndWrap, 2000);
        setTimeout(checkAndWrap, 5000);
      }
    } catch (e) { log("Decoder Hook 失败: " + e.message); }
  }

  /* =========================================================
   *  福袋自动抢夺
   * ========================================================= */

  let luckyBagLockFn = null, luckyBagRegistered = false;

  function initLuckyBag() {
    if (!luckyBagLockFn) {
      luckyBagLockFn = new LockFunction(() => {
        const btns = document.querySelectorAll('[class*="lucky-draw-btn"],div[class*="lucky"] button');
        btns.forEach(btn => {
          const text = (btn.textContent || "").trim();
          if (text.includes("参与") || text.includes("抢")) {
            btn.click();
            log("自动抢福袋: " + text);
            if (GM.get("lucky_bag_notify")) {
              try { new Notification("抖音助手", { body: "已参与福袋: " + text }); } catch (e) {}
            }
          }
        });
      }, 500);
    }
    if (!luckyBagRegistered) {
      luckyBagRegistered = true;
      DomObserver.onMutation(() => {
        if (isLivePage() && GM.get("enable_lucky_bag")) luckyBagLockFn.run();
      });
    }
    if (isLivePage() && GM.get("enable_lucky_bag")) luckyBagLockFn.run();
  }

  /* =========================================================
   *  评论区时间跳转
   * ========================================================= */

  let commentTimeJumpLockFn = null, commentTimeJumpRegistered = false;

  function initCommentTimeJump() {
    if (!commentTimeJumpLockFn) {
      const transformTime = (time) => {
        const parts = time.split(":");
        if (parts.length < 2 || parts.length > 3) return null;
        const s = parseInt(parts[parts.length - 1]);
        const m = parseInt(parts[parts.length - 2]);
        const h = parts.length === 3 ? parseInt(parts[0]) : 0;
        return h * 3600 + m * 60 + s;
      };

      const patterns = [/(\d{1,2}:[0-5][0-9]:[0-5][0-9])/g, /([0-5]?[0-9]:[0-5][0-9])/g];

      function seekVideo(seconds) {
        const video = document.querySelector(".basePlayerContainer video") ||
                      document.querySelector("#douyin-live-app video") ||
                      document.querySelector("video");
        if (video) {
          video.currentTime = seconds;
          if (video.paused) video.play().catch(() => {});
          log("评论区时间跳转: " + seconds + "s");
        }
      }

      commentTimeJumpLockFn = new LockFunction(() => {
        const comments = document.querySelectorAll('[data-e2e="comment-item"],.comment-item,.comment-content,.commentInfo,div[class*="comment"]');
        comments.forEach(el => {
          if (el.hasAttribute("data-dy-time-processed")) return;
          el.setAttribute("data-dy-time-processed", "true");

          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => patterns.some(p => p.test(node.textContent || "")) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
          });
          const textNodes = [];
          let n;
          while ((n = walker.nextNode())) textNodes.push(n);

          textNodes.forEach(textNode => {
            let text = textNode.textContent || "";
            let hasMatch = false;
            patterns.forEach(pattern => {
              text = text.replace(pattern, (match) => {
                hasMatch = true;
                const seconds = transformTime(match);
                if (seconds === null) return match;
                const span = document.createElement("span");
                span.textContent = match;
                span.style.cssText = "color:#fe2c55;cursor:pointer;text-decoration:underline;";
                span.title = "点击跳转到 " + match;
                span.onclick = (e) => { e.stopPropagation(); seekVideo(seconds); };
                return span.outerHTML;
              });
            });
            if (hasMatch) {
              const wrapper = document.createElement("span");
              wrapper.innerHTML = text;
              textNode.parentNode.replaceChild(wrapper, textNode);
            }
          });
        });
      }, 300);
    }
    if (!commentTimeJumpRegistered) {
      commentTimeJumpRegistered = true;
      DomObserver.onMutation(() => {
        if (GM.get("comment_time_jump")) commentTimeJumpLockFn.run();
      });
    }
    if (GM.get("comment_time_jump")) commentTimeJumpLockFn.run();
  }

  /* =========================================================
   *  自定义背景色
   * ========================================================= */

  function applyBackgroundColors() {
    const videoBg = GM.get("video_bg_color");
    const commentBg = GM.get("comment_bg_color");

    if (videoBg) {
      addStyle("dylive-video-bg", `
        .basePlayerContainer,.playerContainer,.xgplayer,[class*="player"][class*="container"]{background-color:${videoBg}!important}
      `);
    } else {
      removeStyle("dylive-video-bg");
    }

    if (commentBg) {
      addStyle("dylive-comment-bg", `
        [class*="comment"] [class*="list"],[class*="comment"] [class*="container"],
        .comment-container,.comment-list,[data-e2e="comment-list"]{background-color:${commentBg}!important}
      `);
    } else {
      removeStyle("dylive-comment-bg");
    }
  }

  /* =========================================================
   *  扩展键盘快捷键系统
   *  保留视频页快捷键和 Shift+/ 搜索，去掉 Ctrl+Shift 直播页和 Esc
   * ========================================================= */

  let keyboardHandlerBound = false;

  function initExtendedKeyboard() {
    if (keyboardHandlerBound) return;
    keyboardHandlerBound = true;

    const isIgnore = () => {
      const el = document.activeElement?.shadowRoot?.activeElement ?? document.activeElement;
      if (!el) return true;
      if (["input", "textarea"].includes(el.tagName?.toLowerCase())) return true;
      if (el.closest(".DraftEditor-editorContainer") ||
          el.closest(".im-richtext-container") ||
          el.closest(".comment-input-container") ||
          el.closest(".danmakuInputContainer") ||
          el.closest('[contenteditable="true"]')) return true;
      return false;
    };

    document.addEventListener("keydown", (e) => {
      if (!GM.get("shortcut_enable")) return;
      if (isIgnore()) return;
      const code = e.code;
      const ctrl = e.ctrlKey, shift = e.shiftKey, alt = e.altKey, meta = e.metaKey;
      const hasMod = ctrl || alt || meta;

      // === 视频页快捷键 ===
      if (!isLivePage() && !hasMod && GM.get("shortcut_video_enable")) {
        // Space: 暂停/播放
        if (code === "Space" && GM.get("sk_pause")) {
          e.preventDefault();
          const video = document.querySelector("video");
          if (video) {
            if (video.paused) video.play().catch(() => {});
            else video.pause();
          }
          return;
        }
        // F: 全屏
        if (code === "KeyF" && GM.get("sk_fullscreen")) {
          e.preventDefault();
          const video = document.querySelector("video");
          if (video) { if (video.requestFullscreen) video.requestFullscreen(); }
          return;
        }
        // L: 点赞
        if (code === "KeyL" && GM.get("sk_like")) {
          e.preventDefault();
          const likeBtn = document.querySelector('[data-e2e="feed-like-icon"],.dy-like-dislike span,div[class*="like-icon"]');
          if (likeBtn) likeBtn.click();
          return;
        }
        // C: 评论
        if (code === "KeyC" && GM.get("sk_comment")) {
          e.preventDefault();
          const commentBtn = document.querySelector('[data-e2e="feed-comment-icon"],.comment-icon,div[class*="comment-icon"]');
          if (commentBtn) commentBtn.click();
          return;
        }
        // S: 收藏
        if (code === "KeyS" && GM.get("sk_collect")) {
          e.preventDefault();
          const collectBtn = document.querySelector('[data-e2e="feed-collect-icon"],.collect-icon,div[class*="collect"]');
          if (collectBtn) collectBtn.click();
          return;
        }
        // V: 复制链接
        if (code === "KeyV" && GM.get("sk_copy_link")) {
          e.preventDefault();
          const shareBtn = document.querySelector('[data-e2e="feed-share-icon"],.share-icon,div[class*="share"]');
          if (shareBtn) shareBtn.click();
          return;
        }
        // J: 清屏
        if (code === "KeyJ" && GM.get("sk_clear_screen")) {
          e.preventDefault();
          const clearBtn = document.querySelector('[class*="clear-screen"],div:has(>svg path[d*="clear"])');
          if (clearBtn) clearBtn.click();
          return;
        }
        // K: 连播
        if (code === "KeyK" && GM.get("sk_continuous_play")) {
          e.preventDefault();
          const autoPlayBtn = document.querySelector('[class*="auto-play"],[class*="continuous"]');
          if (autoPlayBtn) autoPlayBtn.click();
          return;
        }
        // I: 视频信息
        if (code === "KeyI" && GM.get("sk_video_info")) {
          e.preventDefault();
          const infoBtn = document.querySelector('[class*="video-info"],div[class*="info-icon"]');
          if (infoBtn) infoBtn.click();
          return;
        }
        // R: 不感兴趣
        if (code === "KeyR" && GM.get("sk_not_interested")) {
          e.preventDefault();
          const disinterestBtn = document.querySelector('[class*="not-interested"],div[class*="dislike"]');
          if (disinterestBtn) disinterestBtn.click();
          return;
        }
        // G: 关注
        if (code === "KeyG" && GM.get("sk_follow")) {
          e.preventDefault();
          const followBtn = document.querySelector('[data-e2e="feed-follow-btn"],.follow-btn button,button:has(span:text("关注"))');
          if (followBtn) followBtn.click();
          return;
        }
        // ArrowUp/ArrowDown: 上下页
        if (GM.get("sk_page_up_down") && (code === "ArrowUp" || code === "ArrowDown")) {
          e.preventDefault();
          window.scrollBy({ top: code === "ArrowUp" ? -window.innerHeight : window.innerHeight, behavior: "smooth" });
          return;
        }
        // ArrowLeft/ArrowRight: 快退/快进 5秒
        if (GM.get("sk_fast_forward_back") && (code === "ArrowLeft" || code === "ArrowRight")) {
          e.preventDefault();
          const video = document.querySelector("video");
          if (video) {
            video.currentTime += code === "ArrowLeft" ? -5 : 5;
          }
          return;
        }
        // Y: 网页全屏
        if (code === "KeyY" && GM.get("sk_fullscreen_page")) {
          e.preventDefault();
          const player = document.querySelector(".basePlayerContainer,.playerContainer");
          if (player) {
            if (player.classList.contains("dylive-page-fs")) {
              player.classList.remove("dylive-page-fs");
              removeStyle("dylive-page-fs");
            } else {
              player.classList.add("dylive-page-fs");
              addStyle("dylive-page-fs", `
                .dylive-page-fs{position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:9999!important;background:#000!important}
                .dylive-page-fs video{object-fit:contain!important;height:100%!important;width:100%!important}
              `);
            }
          }
          return;
        }
      }

      // 视频页+Shift: 搜索
      if (!isLivePage() && shift && code === "Slash" && !hasMod && GM.get("sk_search")) {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="搜索"],.search-input input,#search-input');
        if (searchInput) searchInput.focus();
        return;
      }
    });
  }

  /* =========================================================
   *  视频过滤器
   * ========================================================= */

  const VideoFilter = {
    rules: [],
    initRules() {
      const raw = GM.get("video_filter_rules") || "";
      this.rules = raw.split("\n").map(r => r.trim()).filter(r => r).map(r => {
        try { return new RegExp(r, "i"); } catch (e) { return null; }
      }).filter(r => r !== null);
    },
    shouldFilter(card) {
      if (!GM.get("video_filter_enable")) return false;
      const text = (card.textContent || "").toLowerCase();
      if (GM.get("video_filter_block_ads") && (text.includes("广告") || text.includes("推广"))) return true;
      if (GM.get("video_filter_block_live") && (text.includes("直播") || card.querySelector('[class*="live"]'))) return true;
      if (GM.get("video_filter_block_follow") && card.querySelector('[class*="follow"]')) return true;
      for (const re of this.rules) {
        if (re.test(text)) return true;
      }
      return false;
    },
  };

  let videoFilterLockFn = null, videoFilterRegistered = false;

  function initVideoFilter() {
    if (!videoFilterLockFn) {
      VideoFilter.initRules();
      videoFilterLockFn = new LockFunction(() => {
        const cards = document.querySelectorAll('[data-e2e="feed-card"],.waterfall-item,[id^="waterfall_item"]');
        cards.forEach(card => {
          if (VideoFilter.shouldFilter(card)) {
            card.style.display = "none";
          }
        });
      }, 200);
    }
    if (!videoFilterRegistered) {
      videoFilterRegistered = true;
      DomObserver.onMutation(() => {
        if (GM.get("video_filter_enable")) videoFilterLockFn.run();
      });
    }
    if (GM.get("video_filter_enable")) videoFilterLockFn.run();
  }

  /* =========================================================
   *  全屏/沉浸模式
   * ========================================================= */

  function applyFullscreenMode() {
    const enable = GM.get("video_fullscreen_enable");
    const id = "dylive-fullscreen-mode";
    if (enable) {
      addStyle(id, `
        .dylive-immersive .douyin-feed,.dylive-immersive .search-result-page{max-width:100%!important;margin:0 auto!important}
        .dylive-immersive [class*="sidebar"],.dylive-immersive .left-navigator,.dylive-immersive #douyin-right-container>.douyin-header,
        .dylive-immersive [class*="searchFloating"]{display:none!important}
        .dylive-immersive [class*="playerContainer"],.dylive-immersive .basePlayerContainer{max-height:100vh!important}
      `);
      document.documentElement.classList.add("dylive-immersive");
    } else {
      removeStyle(id);
      document.documentElement.classList.remove("dylive-immersive");
    }
  }

  function initDoubleClickFullscreen() {
    if (!GM.get("video_fullscreen_dblclick")) return;
    document.addEventListener("dblclick", (e) => {
      if (!isVideoFeedPage()) return;
      const video = e.target.closest("video");
      if (!video) return;
      e.preventDefault();
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
      else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
    }, true);
  }

  function initHoverControls() {
    if (!GM.get("video_fullscreen_hover_ctrl")) {
      removeStyle("dylive-hover-controls");
      return;
    }
    addStyle("dylive-hover-controls", `
      xg-controls.xgplayer-controls,[data-e2e="feed-live"] .douyin-player-controls,
      .player-position-box-bottom,#video-info-wrap,.playerContainer .positionBox{opacity:0!important;transition:opacity .3s!important}
      .playerContainer:hover xg-controls,.playerContainer:hover [data-e2e="feed-live"] .douyin-player-controls,
      .playerContainer:hover .player-position-box-bottom,.playerContainer:hover #video-info-wrap,
      .playerContainer:hover .positionBox,.basePlayerContainer:hover xg-controls,
      .basePlayerContainer:hover .positionBox{opacity:1!important}
    `);
  }

  /* =========================================================
   *  视频播放控制
   * ========================================================= */

  let playbackLockFn = null, playbackRegistered = false;

  function initPlaybackControl() {
    if (GM.get("video_disable_autoplay")) {
      if (!playbackLockFn) {
        playbackLockFn = new LockFunction(() => {
          const videos = document.querySelectorAll("video[autoplay],video:not([data-dylive-processed])");
          videos.forEach(v => {
            v.setAttribute("data-dylive-processed", "1");
            v.autoplay = false;
            v.removeAttribute("autoplay");
            if (!v.paused) v.pause();
          });
        }, 200);
      }
      if (!playbackRegistered) {
        playbackRegistered = true;
        DomObserver.onMutation(() => {
          if (GM.get("video_disable_autoplay")) playbackLockFn.run();
        });
      }
      playbackLockFn.run();
    }
    applyPlaybackSpeed();
  }

  function applyPlaybackSpeed() {
    const speed = parseFloat(GM.get("video_speed")) || 1;
    const videos = document.querySelectorAll("video");
    videos.forEach(v => { v.playbackRate = speed; });
    if (speed !== 1) {
      addStyle("dylive-speed", `video{playbackRate:${speed}!important}`);
    } else {
      removeStyle("dylive-speed");
    }
  }

  /* =========================================================
   *  页面元素屏蔽
   * ========================================================= */

  function applyPageBlocking() {
    // 登录弹窗
    if (GM.get("block_login_popup")) {
      addStyle("dylive-block-login", `
        [class*="login-modal"],[class*="loginModal"],[class*="login-mask"],
        div[class*="login"]:has(button[class*="login"]),.login-mask,.login-modal-wrap{display:none!important}
      `);
    } else {
      removeStyle("dylive-block-login");
    }

    // 搜索框
    if (GM.get("block_search_enable")) {
      addStyle("dylive-block-search", `
        .search-bar,.search-container,#search-input,[class*="searchSuggest"],.searchSuggestContainer,
        .search-hotspot,#search-content-area .search-header{display:none!important}
      `);
    } else {
      removeStyle("dylive-block-search");
    }

    // 左侧导航栏
    const leftNavItems = {
      block_left_home: ['span:contains("精选")', 'a[href="/"]'],
      block_left_recommend: ['a[href*="recommend"]', 'span:contains("推荐")'],
      block_left_follow: ['a[href*="follow"]:not([href*="live"])', 'span:contains("关注")'],
      block_left_friend: ['a[href*="friend"]', 'span:contains("朋友")'],
      block_left_my: ['a[href*="user"]', 'span:contains("我的")'],
      block_left_live: ['a[href*="live"]', 'span:contains("直播")'],
      block_left_vs: ['a[href*="vs"]', 'span:contains("放映厅")'],
      block_left_series: ['a[href*="series"]', 'span:contains("短剧")'],
      block_left_microgame: ['a[href*="microgame"]', 'span:contains("小游戏")'],
      block_left_ai_search: ['a[href*="ai"]', 'span:contains("AI")'],
    };

    let leftCss = "";
    Object.entries(leftNavItems).forEach(([key, selectors]) => {
      if (GM.get(key)) {
        selectors.forEach(s => { leftCss += `.left-navigator a[href]:has(${s}),.left-navigator li:has(${s}),`; });
      }
    });
    if (leftCss) {
      addStyle("dylive-block-left-nav", leftCss.replace(/,$/, "{display:none!important}"));
    } else {
      removeStyle("dylive-block-left-nav");
    }

    // 顶部导航栏
    const topNavItems = {
      block_top_client: ['span[title*="客户端"]', 'span:contains("下载客户端")'],
      block_top_diamond: ['span[title*="钻石"]', 'span:contains("充钻石")'],
      block_top_quick: ['span[title*="快捷"]', 'span:contains("快捷访问")'],
      block_top_notify: ['span[title*="通知"]', '.notify-icon'],
      block_top_msg: ['span[title*="私信"]', '.message-icon'],
      block_top_submit: ['span[title*="投稿"]', 'span:contains("投稿")'],
      block_top_wallpaper: ['span[title*="壁纸"]', 'span:contains("壁纸")'],
    };

    let topCss = "";
    Object.entries(topNavItems).forEach(([key, selectors]) => {
      if (GM.get(key)) {
        selectors.forEach(s => { topCss += `#douyin-header ${s},#douyin-header [class*="right"]:has(${s}),`; });
      }
    });
    if (topCss) {
      addStyle("dylive-block-top-nav", topCss.replace(/,$/, "{display:none!important}"));
    } else {
      removeStyle("dylive-block-top-nav");
    }
  }

  /* =========================================================
   *  手机模式
   * ========================================================= */

  function applyMobileMode() {
    const id = "dylive-mobile-mode";
    if (GM.get("mobile_mode_enable")) {
      addStyle(id, `
        @media screen and (min-width:0px){body{max-width:420px!important;margin:0 auto!important}}
        .dylive-mobile [class*="sidebar"],.dylive-mobile .left-navigator{display:none!important}
        .dylive-mobile [class*="player"] video{height:auto!important;width:100%!important}
      `);
      document.documentElement.classList.add("dylive-mobile");
    } else {
      removeStyle(id);
      document.documentElement.classList.remove("dylive-mobile");
    }
  }

  /* =========================================================
   *  设置切换入口
   * ========================================================= */

  function applySetting(key, value) {
    switch (key) {
      case "clarity":
        setQuality(value);
        break;
      case "video_speed":
        applyPlaybackSpeed();
        break;
      case "filter_block_gift_msg": case "filter_block_lucky_bag":
      case "filter_block_emoji": case "filter_block_room_message":
      case "filter_custom_rules":
        MessageFilter.parseRules();
        break;
      case "enable_lucky_bag": case "lucky_bag_notify":
        initLuckyBag();
        break;
      case "block_message_broadcast": case "block_bottom_area": case "block_vip_seats":
      case "block_user_level_icon": case "block_user_vip_icon": case "block_user_fans_icon":
      case "block_chatroom": case "block_gift_effects": case "block_yellow_car":
      case "block_exhibition_tooltip": case "block_danmaku": case "block_gifts_container":
        applyCssBlock(key, value);
        break;
      case "video_filter_enable": case "video_filter_block_ads":
      case "video_filter_block_live": case "video_filter_block_follow":
      case "video_filter_rules":
        initVideoFilter();
        break;
      case "video_fullscreen_enable":
        applyFullscreenMode();
        break;
      case "video_fullscreen_hover_ctrl":
        initHoverControls();
        break;
      case "video_disable_autoplay":
        initPlaybackControl();
        break;
      case "mobile_mode_enable":
        applyMobileMode();
        break;
      case "comment_time_jump":
        initCommentTimeJump();
        break;
      case "video_bg_color": case "comment_bg_color":
        applyBackgroundColors();
        break;
      case "block_login_popup": case "block_search_enable":
      case "block_left_home": case "block_left_recommend": case "block_left_follow":
      case "block_left_friend": case "block_left_my": case "block_left_live":
      case "block_left_vs": case "block_left_series": case "block_left_microgame":
      case "block_left_ai_search": case "block_top_client": case "block_top_diamond":
      case "block_top_quick": case "block_top_notify": case "block_top_msg":
      case "block_top_submit": case "block_top_wallpaper":
        applyPageBlocking();
        break;
    }
  }

  function applyAllSettings() {
    applyAllCssBlocks();
    setQuality(GM.get("clarity"));
    MessageFilter.parseRules();
    initLuckyBag();
    applyFullscreenMode();
    applyPlaybackSpeed();
    applyPageBlocking();
    applyMobileMode();
    applyBackgroundColors();
    initCommentTimeJump();
    initVideoFilter();
    initPlaybackControl();
  }

  /* =========================================================
   *  chrome.runtime.onMessage 监听（与 popup 通信）
   * ========================================================= */

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'getSettings') {
      const settings = {};
      Object.keys(DEFAULTS).forEach(k => {
        settings[k] = GM.get(k);
      });
      sendResponse(settings);
      return true;
    }

    if (msg.type === 'updateSetting') {
      const { key, value } = msg;
      GM.set(key, value);
      applySetting(key, value);
      sendResponse({ success: true });
      return true;
    }

    if (msg.type === 'toggleAll') {
      const boolKeys = Object.keys(DEFAULTS).filter(k => typeof DEFAULTS[k] === 'boolean');
      boolKeys.forEach(k => {
        GM.set(k, msg.value);
      });
      applyAllSettings();
      sendResponse({ success: true });
      return true;
    }

    if (msg.type === 'resetSettings') {
      Object.keys(DEFAULTS).forEach(k => {
        GM.set(k, DEFAULTS[k]);
      });
      applyAllSettings();
      sendResponse({ success: true });
      return true;
    }

    return false;
  });

  /* =========================================================
   *  初始化
   * ========================================================= */

  function init() {
    if (!isDouyinPage()) return;

    MessageFilter.parseRules();
    tryWebpackHook();
    tryDecoderHook();
    initExtendedKeyboard();
    initDoubleClickFullscreen();
    initHoverControls();

    applyAllSettings();

    watchRouteChange(() => {
      log("路由切换，重新初始化");
      setTimeout(applyAllSettings, 500);
    });
  }

  // 先初始化 StorageBridge，再执行业务逻辑
  onReady(() => {
    StorageBridge.init(() => {
      init();
    });
  });
})();
