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