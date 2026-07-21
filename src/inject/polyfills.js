﻿﻿﻿﻿
/**
 * 抖音助手 - 核心注入脚本 (v3.0.1)
 * 整合抖音优化 + 自动抢福袋，完整保留原版选择器与逻辑
 */
(function () {
  "use strict";
  console.log('[DIAG] inject.js 开始执行');
  window.__DIAG_START__ = Date.now();

  // ============================================================
  // GM API Polyfill (localStorage-based, Electron compatible)
  // ============================================================
  var _GM_INFO = {
    script: {
      name: "抖音优化",
      version: "2026.7.10",
      namespace: "https://github.com/WhiteSevs/TamperMonkeyScript",
      supportURL: "https://github.com/WhiteSevs/TamperMonkeyScript/issues"
    }
  };

  function _gm_getValue(key, defaultValue) {
    try {
      var v = localStorage.getItem('gm_' + key);
      return v !== null ? JSON.parse(v) : defaultValue;
    } catch (e) { return defaultValue; }
  }
  function _gm_setValue(key, value) {
    try { localStorage.setItem('gm_' + key, JSON.stringify(value)); } catch (e) {}
  }
  function _gm_deleteValue(key) {
    try { localStorage.removeItem('gm_' + key); } catch (e) {}
  }
  function _gm_listValues() {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.startsWith('gm_')) keys.push(k.slice(3));
    }
    return keys;
  }
  function _gm_setValues(data) {
    if (data && typeof data === 'object') {
      Object.keys(data).forEach(function(k) { _gm_setValue(k, data[k]); });
    }
  }

  var _listenerMap = {};
  function _gm_addValueChangeListener(key, callback) {
    var id = Math.random();
    if (!_listenerMap[key]) _listenerMap[key] = [];
    _listenerMap[key].push({ id: id, callback: callback });
    return id;
  }
  function _gm_removeValueChangeListener(id) {
    Object.keys(_listenerMap).forEach(function(k) {
      _listenerMap[k] = _listenerMap[k].filter(function(item) { return item.id !== id; });
    });
  }
  function _gm_registerMenuCommand(text, callback) {
    // Electron: use __DYLIVE_API__ if available
    console.log('[GM] registerMenuCommand:', text);
  }
  function _gm_unregisterMenuCommand() {}
  function _gm_download(url, filename) {
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || '';
    a.click();
  }
  function _gm_getResourceText(key) { return null; }
  function _gm_xmlhttpRequest(details) {
    // Use fetch as fallback
    var xhr = new XMLHttpRequest();
    xhr.open(details.method || 'GET', details.url, true);
    if (details.headers) {
      Object.keys(details.headers).forEach(function(k) { xhr.setRequestHeader(k, details.headers[k]); });
    }
    xhr.onload = function() {
      if (details.onload) {
        details.onload({ status: xhr.status, responseText: xhr.responseText, finalUrl: details.url });
      }
    };
    xhr.onerror = function() { if (details.onerror) details.onerror(); };
    xhr.ontimeout = function() { if (details.ontimeout) details.ontimeout(); };
    if (details.data) xhr.send(details.data);
    else xhr.send();
  }

  // Expose GM_* to global
  window.GM_getValue = _gm_getValue;
  window.GM_setValue = _gm_setValue;
  window.GM_deleteValue = _gm_deleteValue;
  window.GM_listValues = _gm_listValues;
  window.GM_setValues = _gm_setValues;
  window.GM_addValueChangeListener = _gm_addValueChangeListener;
  window.GM_removeValueChangeListener = _gm_removeValueChangeListener;
  window.GM_registerMenuCommand = _gm_registerMenuCommand;
  window.GM_unregisterMenuCommand = _gm_unregisterMenuCommand;
  window.GM_download = _gm_download;
  window.GM_getResourceText = _gm_getResourceText;
  window.GM_xmlhttpRequest = _gm_xmlhttpRequest;
  window.GM_info = _GM_INFO;
  window.unsafeWindow = window;

  // ============================================================
  // @whitesev/domutils Polyfill
  // ============================================================
  var DOMUtils = {};

  DOMUtils.selector = function(sel) { return document.querySelector(sel); };
  DOMUtils.selectorAll = function(sel) {
    // 处理 jQuery 风格的 :contains("text") 选择器（原生 querySelectorAll 不支持）
    var containsMatch = sel.match(/:contains\((["'])(.+?)\1\)/);
    if (containsMatch) {
      var cleanSel = sel.replace(/:contains\((["']).+?\1\)/g, '');
      var searchText = containsMatch[2];
      return [].filter.call(document.querySelectorAll(cleanSel), function(el) {
        return el.textContent && el.textContent.indexOf(searchText) !== -1;
      });
    }
    return document.querySelectorAll(sel);
  };
  DOMUtils.closest = function(el, sel) { return el && el.closest ? el.closest(sel) : null; };
  DOMUtils.matches = function(el, sel) { return el && el.matches ? el.matches(sel) : false; };
  DOMUtils.remove = function(el) { if (el && el.remove) el.remove(); };
  DOMUtils.prepend = function(parent, child) { if (parent && parent.prepend) parent.prepend(child); };
  DOMUtils.empty = function(el) { if (el) el.innerHTML = ''; };
  DOMUtils.val = function(el) { return el ? el.value : undefined; };
  DOMUtils.attr = function(el, name, value) {
    if (arguments.length === 2) return el ? el.getAttribute(name) : null;
    if (el) el.setAttribute(name, String(value));
  };
  DOMUtils.removeAttr = function(el, name) { if (el) el.removeAttribute(name); };
  DOMUtils.addStyle = function(css) {
    var style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
    return style;
  };

  DOMUtils.createElement = function(tag, attrs, opts) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function(k) {
        if (k === 'className') el.className = attrs[k];
        else if (k === 'innerHTML') el.innerHTML = attrs[k];
        else if (k === 'textContent') el.textContent = attrs[k];
        else if (k === 'style' && typeof attrs[k] === 'string') el.setAttribute('style', attrs[k]);
        else el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  };

  DOMUtils.on = function(el, events, selectorOrCb, cbOrOpts, opts) {
    var callback, selector;
    if (typeof selectorOrCb === 'function') { callback = selectorOrCb; }
    else { selector = selectorOrCb; callback = cbOrOpts; }

    var evtList = Array.isArray(events) ? events : [events];
    var offList = [];
    evtList.forEach(function(evt) {
      if (typeof evt === 'string' && evt.indexOf('key') === 0) {
        var listener = function(e) {
          if (callback) callback(e, e.key, e.keyCode, []);
        };
        el.addEventListener(evt, listener);
        offList.push(function() { el.removeEventListener(evt, listener); });
      } else {
        var listener = function(e) {
          if (selector) {
            var target = e.target.closest(selector);
            if (target) callback(e, target);
          } else {
            callback(e);
          }
        };
        el.addEventListener(evt, listener);
        offList.push(function() { el.removeEventListener(evt, listener); });
      }
    });
    return {
      off: function() { offList.forEach(function(fn) { fn(); }); }
    };
  };

  DOMUtils.emit = function(el, eventName) {
    var evt = new Event(eventName, { bubbles: true });
    el.dispatchEvent(evt);
  };

  DOMUtils.preventEvent = function(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
  };

  DOMUtils.onReady = function(cb) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', cb, { once: true });
    } else { cb(); }
  };

  DOMUtils.onAnimationend = function(el, cb) {
    el.addEventListener('animationend', cb, { once: true });
  };

  DOMUtils.waitNodeList = function(selector) {
    return new Promise(function(resolve) {
      var existing = document.querySelectorAll(selector);
      if (existing.length > 0) { resolve(existing); return; }
      var observer = new MutationObserver(function(mutations, obs) {
        var found = document.querySelectorAll(selector);
        if (found.length > 0) {
          obs.disconnect();
          resolve(found);
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function() {
        observer.disconnect();
        resolve(document.querySelectorAll(selector));
      }, 10000);
    });
  };

  DOMUtils.waitNode = function(selectorOrFn, timeout) {
    return new Promise(function(resolve) {
      var start = Date.now();
      var maxTimeout = timeout || 5000;
      function check() {
        var result;
        if (typeof selectorOrFn === 'function') result = selectorOrFn();
        else result = document.querySelector(selectorOrFn);
        if (result) { resolve(result); return; }
        if (Date.now() - start > maxTimeout) { resolve(null); return; }
        setTimeout(check, 200);
      }
      check();
    });
  };

  DOMUtils.noConflict = function() { return DOMUtils; };

  // ============================================================
  // @whitesev/utils Polyfill
  // ============================================================
  var Utils = {};

  Utils.noConflict = function() { return Utils; };

  Utils.Dictionary = function() {
    var map = new Map();
    return {
      get: function(k) { return map.get(k); },
      set: function(k, v) { map.set(k, v); return this; },
      has: function(k) { return map.has(k); },
      delete: function(k) { return map.delete(k); },
      keys: function() { return Array.from(map.keys()); },
      values: function() { return Array.from(map.values()); },
      entries: function() { return Array.from(map.entries()); },
      clear: function() { map.clear(); },
      get size() { return map.size; }
    };
  };

  Utils.workerSetTimeout = function(fn, ms) { return setTimeout(fn, ms); };
  Utils.workerClearTimeout = function(id) { clearTimeout(id); };
  Utils.sleep = function(ms) { return new Promise(function(r) { setTimeout(r, ms); }); };
  Utils.debounce = function(fn, wait) {
    var timer = null;
    return function() {
      var ctx = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function() { fn.apply(ctx, args); }, wait);
    };
  };
  Utils.isNull = function(v) { return v === null || v === undefined; };
  Utils.isNotNull = function(v) { return v !== null && v !== undefined; };
  Utils.isVisible = function(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  };
  Utils.toJSON = function(str) { try { return JSON.parse(str); } catch(e) { return {}; } };
  Utils.deepClone = function(obj) { try { return JSON.parse(JSON.stringify(obj)); } catch(e) { return obj; } };
  Utils.copy = function(text) {
    try { return navigator.clipboard.writeText(text).then(function() { return true; }); }
    catch(e) { return Promise.resolve(false); }
  };
  Utils.assign = function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (src) Object.keys(src).forEach(function(k) { target[k] = src[k]; });
    }
    return target;
  };
  Utils.formatTime = function(timestamp, format) {
    var d = new Date(timestamp);
    if (!format) return d.toLocaleString();
    return format
      .replace('yyyy', d.getFullYear())
      .replace('MM', String(d.getMonth() + 1).padStart(2, '0'))
      .replace('dd', String(d.getDate()).padStart(2, '0'))
      .replace('HH', String(d.getHours()).padStart(2, '0'))
      .replace('mm', String(d.getMinutes()).padStart(2, '0'))
      .replace('ss', String(d.getSeconds()).padStart(2, '0'));
  };
  Utils.formatByteToSize = function(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB';
    return (bytes / 1073741824).toFixed(1) + ' GB';
  };
  Utils.generateUUID = function() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };
  Utils.uniqueArray = function(arr) { return arr.filter(function(v, i, a) { return a.indexOf(v) === i; }); };
  Utils.sortListByProperty = function(arr, prop, desc) {
    return arr.slice().sort(function(a, b) {
      return desc ? (b[prop] > a[prop] ? 1 : -1) : (a[prop] > b[prop] ? 1 : -1);
    });
  };
  Utils.stringTitleToUpperCase = function(str) {
    return str.replace(/(^|\s)\S/g, function(c) { return c.toUpperCase(); });
  };
  Utils.createFunction = function(fn) { return fn; };
  Utils.getReactInstance = function(el) {
    if (!el) return null;
    var key = Object.keys(el).find(function(k) { return k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'); });
    return key ? el[key] : null;
  };
  Utils.getMaxZIndexNodeInfoFromPoint = function() { return [{ zIndex: 100000 }]; };
  Utils.getClipboardInfo = function() { return Promise.resolve(''); };
  Utils.mutationObserver = function(targetOrCb, options) {
    if (typeof targetOrCb === 'function') return new MutationObserver(targetOrCb);
    // 兼容 (target, {config, callback, immediate}) 调用方式
    var target = targetOrCb;
    var cb = options && options.callback;
    var config = options && options.config;
    if (typeof cb !== 'function') { console.warn('[mutationObserver] callback 不是函数'); return { disconnect: function(){} }; }
    var mo = new MutationObserver(cb);
    if (target && config) mo.observe(target, config);
    if (options && options.immediate && cb) cb();
    return mo;
  };

  Utils.queryProperty = function(target, handler) {
    var result = handler(target);
    return result && result.data ? result : { matchedData: target };
  };

  Utils.LockFunction = function(fn) { return { run: fn }; };

  // Log
  Utils.Log = function(GM_info, consoleObj) {
    var con = consoleObj || console;
    var self = {
      config: function(opts) {},
      info: function() { con.log.apply(con, arguments); },
      warn: function() { con.warn.apply(con, arguments); },
      error: function() { con.error.apply(con, arguments); },
      debug: function() { con.debug.apply(con, arguments); }
    };
    return self;
  };

  // Httpx (simplified)
  Utils.Httpx = function(opts) {
    var interceptors = { request: { use: function(fn) {} }, response: { use: function(fn1, fn2) {} } };
    return {
      interceptors: interceptors,
      get: function(url, opts) {
        return fetch(url).then(function(r) {
          return r.text().then(function(t) {
            return { status: r.ok, data: { responseText: t } };
          });
        }).catch(function(e) {
          return { status: false, data: { responseText: e.message } };
        });
      }
    };
  };

  // GM_Menu  
  Utils.GM_Menu = function(opts) {
    return {
      add: function(items) {},
      init: function() {}
    };
  };

  // CookieManagerService
  Utils.CookieManagerService = function(opts) {
    return {
      isSupportGM_cookie: false,
      isSupportCookieStore: false,
      setOptions: function(o) {}
    };
  };

  // DocumentCookieHandler
  Utils.DocumentCookieHandler = function() {};

  // ajaxHooker (simplified - intercept XHR)
  Utils.ajaxHooker = function() {
    return {
      hook: function(cb) {
        var origOpen = XMLHttpRequest.prototype.open;
        var origSend = XMLHttpRequest.prototype.send;
        var self = this;
        XMLHttpRequest.prototype.open = function() {
          this._requestInfo = { method: arguments[0], url: arguments[1] };
          return origOpen.apply(this, arguments);
        };
        XMLHttpRequest.prototype.send = function() {
          var xhr = this;
          var origOnReady = xhr.onreadystatechange;
          xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
              cb({
                request: xhr._requestInfo,
                response: function(handler) {
                  var props = {
                    responseText: xhr.responseText,
                    status: xhr.status
                  };
                  handler(props);
                  try {
                    Object.defineProperty(xhr, 'responseText', { get: function() { return props.responseText; } });
                    Object.defineProperty(xhr, 'status', { get: function() { return props.status; } });
                  } catch(e) {}
                }
              });
            }
            if (origOnReady) origOnReady.apply(xhr, arguments);
          };
          return origSend.apply(this, arguments);
        };
      }
    };
  };

  // ============================================================
  // @whitesev/pops Polyfill (simplified panel/alert/confirm/prompt)
  // ============================================================
  var popsUIDCounter = 0;
  function _pops_nextUID() { return 'pops_' + (++popsUIDCounter); }

  function _pops_createOverlay(html, opts) {
    var uid = _pops_nextUID();
    var wrapper = document.createElement('div');
    wrapper.id = uid;
    wrapper.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:999999;display:flex;align-items:center;justify-content:center;';
    
    var mask = document.createElement('div');
    mask.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);';
    wrapper.appendChild(mask);

    if (opts && opts.mask && opts.mask.clickEvent && opts.mask.clickEvent.toClose) {
      mask.addEventListener('click', function() { wrapper.remove(); });
    }

    var content = document.createElement('div');
    content.style.cssText = 'position:relative;background:#fff;border-radius:8px;padding:20px;min-width:300px;max-width:90vw;max-height:80vh;overflow-y:auto;box-shadow:0 10px 40px rgba(0,0,0,0.3);';
    content.innerHTML = html;
    wrapper.appendChild(content);

    var close = function() { wrapper.remove(); };

    if (opts && opts.drag) {
      var titleBar = content.querySelector('.pops-title, .pops-panel-title');
      if (titleBar) {
        var dragging = false, startX, startY, origX, origY;
        titleBar.style.cursor = 'move';
        titleBar.addEventListener('mousedown', function(e) {
          dragging = true;
          startX = e.clientX; startY = e.clientY;
          var rect = content.getBoundingClientRect();
          origX = rect.left; origY = rect.top;
        });
        document.addEventListener('mousemove', function(e) {
          if (!dragging) return;
          content.style.position = 'fixed';
          content.style.left = (origX + e.clientX - startX) + 'px';
          content.style.top = (origY + e.clientY - startY) + 'px';
        });
        document.addEventListener('mouseup', function() { dragging = false; });
      }
    }

    (document.body || document.documentElement).appendChild(wrapper);
    return {
      $shadowRoot: content,
      close: close,
      uid: uid
    };
  }

  var pops = {};

  pops.panel = function(opts) {
    var title = (opts.title && opts.title.text) || '';
    var panelWidth = opts.width || '700px';
    var panelHeight = opts.height || '500px';

    // ---- Build sidebar HTML ----
    function buildSidebar(content) {
      var h = '';
      if (content && Array.isArray(content)) {
        content.forEach(function(item, idx) {
          var itemId = item.id || ('pops-nav-' + idx);
          if (item.isBottom) {
            h += '<li class="pops-panel-aside-item pops-panel-aside-bottom-item" data-index="'+idx+'" id="'+itemId+'" style="cursor:pointer;padding:8px 12px;font-size:11px;color:#999;">'+(item.title||'')+'</li>';
          } else {
            h += '<li class="pops-panel-aside-item" data-index="'+idx+'" style="cursor:pointer;padding:10px 12px;border-bottom:1px solid #e8e8e8;font-size:13px;transition:background .15s;">'+(item.title||'')+'</li>';
          }
        });
      }
      return h;
    }

    var asideHTML = buildSidebar(opts.content);
    var html = '<div style="display:flex;height:100%;">'+
      '<aside class="pops-panel-aside" style="width:160px;flex-shrink:0;background:#f8f9fa;border-right:1px solid #e8e8e8;overflow-y:auto;display:flex;flex-direction:column;">'+
        '<div class="pops-title pops-panel-title" style="padding:14px 12px;font-weight:bold;font-size:14px;border-bottom:1px solid #e8e8e8;color:#333;">'+title+'</div>'+
        '<ul class="pops-panel-aside-top-container" style="list-style:none;margin:0;padding:0;flex:1;">'+asideHTML+'</ul>'+
      '</aside>'+
      '<div class="pops-panel-body" style="flex:1;overflow-y:auto;padding:0;background:#fff;"></div>'+
    '</div>';

    var inst = _pops_createOverlay(html, opts);
    var contentEl = inst.$shadowRoot;
    contentEl.style.width = panelWidth;
    contentEl.style.height = panelHeight;
    contentEl.style.padding = '0';
    contentEl.style.overflow = 'hidden';
    contentEl.style.borderRadius = '8px';
    contentEl.style.display = 'flex';
    contentEl.style.flexDirection = 'column';
    // Ensure the inner flex container fills
    var innerFlex = contentEl.querySelector('div');
    if (innerFlex) innerFlex.style.flex = '1';

    // ---- Close button ----
    if (opts.btn && opts.btn.close && opts.btn.close.enable !== false) {
      var closeBtn = document.createElement('span');
      closeBtn.innerHTML = '&#10005;';
      closeBtn.style.cssText = 'position:absolute;top:10px;right:14px;font-size:16px;color:#aaa;cursor:pointer;z-index:10;line-height:1;';
      closeBtn.addEventListener('click', function() {
        inst.close();
        if (opts.btn.close.callback) opts.btn.close.callback({close:inst.close});
      });
      contentEl.style.position = 'relative';
      contentEl.appendChild(closeBtn);
    }

    var sidebar = contentEl.querySelector('.pops-panel-aside');
    var body = contentEl.querySelector('.pops-panel-body');
    var allItems = opts.content || [];

    // ---- Render views into body ----
    function renderViews(views, container, parentViews, depth) {
      depth = depth || 0;
      if (!views || !Array.isArray(views)) return;
      for (var i = 0; i < views.length; i++) {
        (function(view) {
          if (!view) return;
          var type = view.type || '';
          var text = view.text || '';

          // container
          if (type === 'container') {
            var div = document.createElement('div');
            div.style.cssText = 'margin-bottom:4px;' + (depth>0?'padding-left:8px;border-left:2px solid #e8e8e8;margin-left:8px;':'');
            if (text) {
              var lbl = document.createElement('div');
              lbl.style.cssText = 'font-size:11px;color:#999;font-weight:bold;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px;';
              lbl.textContent = text;
              div.appendChild(lbl);
            }
            container.appendChild(div);
            if (view.views) renderViews(view.views, div, views, depth+1);
            return;
          }

          // deepMenu
          if (type === 'deepMenu') {
            var dm = document.createElement('div');
            dm.className = 'pops-panel-deepMenu-nav-item';
            dm.style.cssText = 'cursor:pointer;padding:7px 10px;border:1px solid #e8e8e8;border-radius:4px;margin-bottom:6px;font-size:12px;transition:background .15s;';
            dm.textContent = text;
            dm.addEventListener('mouseenter',function(){dm.style.background='#f0f0f0';});
            dm.addEventListener('mouseleave',function(){dm.style.background='transparent';});
            dm.addEventListener('click',function(){
              body.innerHTML='';
              var back=document.createElement('div');
              back.style.cssText='cursor:pointer;padding:4px 0 8px;font-size:12px;color:#409eff;';
              back.innerHTML='&#8592; 返回';
              back.addEventListener('click',function(){body.innerHTML='';renderViews(views,body,parentViews,depth);});
              body.appendChild(back);
              if(view.views)renderViews(view.views,body,views,depth+1);
            });
            container.appendChild(dm);
            return;
          }

          // Row for interactive items
          var row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 0;border-bottom:1px solid #f5f5f5;min-height:28px;';

          var labelEl = document.createElement('span');
          labelEl.style.cssText = 'font-size:12px;color:#333;flex:1;margin-right:10px;';
          labelEl.textContent = text;
          if (view.description) labelEl.title = view.description;
          row.appendChild(labelEl);

          // switch
          if (type === 'switch') {
            var disabled = typeof view.disabled==='function'?view.disabled():!!view.disabled;
            var curVal = typeof view.getValue==='function'?view.getValue():false;
            var toggle=document.createElement('label');
            toggle.style.cssText='position:relative;display:inline-block;width:38px;height:20px;flex-shrink:0;'+(disabled?'opacity:.5;':'');
            var chk=document.createElement('input');
            chk.type='checkbox';chk.style.cssText='opacity:0;width:0;height:0;';
            chk.checked=!!curVal;chk.disabled=!!disabled;
            var slider=document.createElement('span');
            slider.style.cssText='position:absolute;cursor:'+(disabled?'not-allowed':'pointer')+';top:0;left:0;right:0;bottom:0;background:'+(curVal?'#409eff':'#ccc')+';border-radius:20px;transition:.3s;';
            var knob=document.createElement('span');
            knob.style.cssText='position:absolute;height:16px;width:16px;left:'+(curVal?'20px':'2px')+';bottom:2px;background:#fff;border-radius:50%;transition:.3s;box-shadow:0 1px 3px rgba(0,0,0,.2);';
            slider.appendChild(knob);toggle.appendChild(chk);toggle.appendChild(slider);
            chk.addEventListener('change',function(){
              slider.style.background=chk.checked?'#409eff':'#ccc';
              knob.style.left=chk.checked?'20px':'2px';
              if(typeof view.callback==='function')view.callback({target:chk},chk.checked);
            });
            row.appendChild(toggle);
          }
          // select
          else if (type === 'select') {
            var curSel = typeof view.getValue==='function'?view.getValue():null;
            var data = view.data||[];
            var sel=document.createElement('select');
            sel.style.cssText='padding:3px 6px;border:1px solid #d9d9d9;border-radius:4px;font-size:12px;background:#fff;max-width:150px;';
            if(Array.isArray(data)){data.forEach(function(opt){var o=document.createElement('option');o.value=opt.value;o.textContent=opt.text;if(String(opt.value)===String(curSel))o.selected=true;sel.appendChild(o);});}
            sel.addEventListener('change',function(){var found=data.find(function(d){return String(d.value)===String(sel.value);});if(typeof view.callback==='function')view.callback(found||{value:sel.value,text:sel.selectedOptions[0]?sel.selectedOptions[0].textContent:''});});
            row.appendChild(sel);
          }
          // button
          else if (type === 'button') {
            var btn=document.createElement('button');
            btn.style.cssText='padding:3px 10px;border:1px solid #d9d9d9;border-radius:4px;background:#fff;cursor:pointer;font-size:12px;';
            btn.textContent=text||'执行';
            btn.addEventListener('click',function(){if(typeof view.callback==='function')view.callback();});
            row.appendChild(btn);
          }

          container.appendChild(row);
        })(views[i]);
      }
    }

    // ---- Sidebar click ----
    sidebar.addEventListener('click', function(e) {
      var li = e.target.closest('li.pops-panel-aside-item');
      if (!li) return;
      sidebar.querySelectorAll('li.pops-panel-aside-item').forEach(function(el){el.style.background='';el.style.color='';});
      li.style.background = '#e6f0ff';
      li.style.color = '#409eff';
      var idx = parseInt(li.getAttribute('data-index'), 10);
      var item = allItems[idx];
      if (!item) return;
      body.innerHTML = '';
      if (item.title && !item.isBottom) {
        var hdr = document.createElement('div');
        hdr.style.cssText = 'font-size:15px;font-weight:bold;color:#333;margin-bottom:12px;padding:8px 12px 8px;border-bottom:1px solid #e8e8e8;';
        hdr.textContent = item.title;
        body.appendChild(hdr);
      }
      if (item.views) renderViews(item.views, body, item.views, 0);
    });

    // Auto-select first non-bottom item
    var firstItem = sidebar.querySelector('li.pops-panel-aside-item:not(.pops-panel-aside-bottom-item)');
    if (firstItem) firstItem.click();

    // ---- Mask click to close ----
    if (opts.mask && opts.mask.clickEvent && opts.mask.clickEvent.toClose) {
      var maskEl = inst.$shadowRoot.parentElement.querySelector('div:first-child');
      if (maskEl) {
        maskEl.addEventListener('click', function() {
          inst.close();
          if (opts.mask.clickCallBack) opts.mask.clickCallBack(function(){inst.close();});
          if (opts.btn && opts.btn.close && opts.btn.close.callback) opts.btn.close.callback({close:inst.close});
        });
      }
    }

    return inst;
  };

  pops.alert = function(opts) {
    var title = (opts.title && opts.title.text) || '';
    var content = '';
    if (opts.content) {
      content = opts.content.html ? opts.content.text : '<p>' + (opts.content.text || '') + '</p>';
    }
    var btnHTML = '';
    if (opts.btn) {
      if (opts.btn.ok && opts.btn.ok.enable !== false) {
        btnHTML += '<button class="pops-alert-btn-ok" style="margin:4px;padding:6px 16px;border:none;border-radius:4px;background:#409eff;color:#fff;cursor:pointer;">' + (opts.btn.ok.text || '确定') + '</button>';
      }
      if (opts.btn.close && opts.btn.close.enable !== false) {
        btnHTML += '<button class="pops-alert-btn-close" style="margin:4px;padding:6px 16px;border:1px solid #ccc;border-radius:4px;background:#fff;cursor:pointer;">' + (opts.btn.close.text || '关闭') + '</button>';
      }
    }
    var html = '<div class="pops-title" style="font-weight:bold;margin-bottom:12px;">' + title + '</div>' +
      '<div class="pops-content">' + content + '</div>' +
      '<div style="text-align:right;margin-top:16px;">' + btnHTML + '</div>';

    var inst = _pops_createOverlay(html, opts);

    var okBtn = inst.$shadowRoot.querySelector('.pops-alert-btn-ok');
    var closeBtn = inst.$shadowRoot.querySelector('.pops-alert-btn-close');
    if (okBtn && opts.btn && opts.btn.ok && opts.btn.ok.callback) {
      okBtn.addEventListener('click', function() {
        opts.btn.ok.callback({ close: inst.close, $shadowRoot: inst.$shadowRoot });
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function() {
        if (opts.btn && opts.btn.close && opts.btn.close.callback) {
          opts.btn.close.callback({ close: inst.close, $shadowRoot: inst.$shadowRoot });
        } else {
          inst.close();
        }
      });
    }

    return inst;
  };

  pops.confirm = function(opts) {
    var title = (opts.title && opts.title.text) || '';
    var content = '';
    if (opts.content) {
      content = opts.content.html ? opts.content.text : '<p>' + (opts.content.text || '') + '</p>';
    }
    var html = '<div class="pops-title" style="font-weight:bold;margin-bottom:12px;">' + title + '</div>' +
      '<div class="pops-content">' + content + '</div>' +
      '<div style="text-align:right;margin-top:16px;">' +
        '<button class="pops-confirm-btn-ok" style="margin:4px;padding:6px 16px;border:none;border-radius:4px;background:#409eff;color:#fff;cursor:pointer;">' + ((opts.btn && opts.btn.ok && opts.btn.ok.text) || '确认') + '</button>' +
        '<button class="pops-confirm-btn-cancel" style="margin:4px;padding:6px 16px;border:1px solid #ccc;border-radius:4px;background:#fff;cursor:pointer;">' + ((opts.btn && opts.btn.cancel && opts.btn.cancel.text) || '取消') + '</button>' +
      '</div>';

    var inst = _pops_createOverlay(html, opts);

    inst.$shadowRoot.querySelector('.pops-confirm-btn-ok').addEventListener('click', function() {
      if (opts.btn && opts.btn.ok && opts.btn.ok.callback) {
        opts.btn.ok.callback({ close: inst.close, $shadowRoot: inst.$shadowRoot });
      }
    });
    inst.$shadowRoot.querySelector('.pops-confirm-btn-cancel').addEventListener('click', function() {
      if (opts.btn && opts.btn.cancel && opts.btn.cancel.callback) {
        opts.btn.cancel.callback({ close: inst.close, $shadowRoot: inst.$shadowRoot });
      } else {
        inst.close();
      }
    });

    return inst;
  };

  pops.prompt = function(opts) {
    var title = (opts.title && opts.title.text) || '';
    var placeholder = (opts.content && opts.content.placeholder) || '';
    var html = '<div class="pops-title" style="font-weight:bold;margin-bottom:12px;">' + title + '</div>' +
      '<div class="pops-content"><input class="pops-prompt-input" type="text" placeholder="' + placeholder.replace(/"/g, '&quot;') + '" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:4px;box-sizing:border-box;" /></div>' +
      '<div style="text-align:right;margin-top:16px;">' +
        '<button class="pops-prompt-btn-ok" style="margin:4px;padding:6px 16px;border:none;border-radius:4px;background:#409eff;color:#fff;cursor:pointer;">' + ((opts.btn && opts.btn.ok && opts.btn.ok.text) || '确定') + '</button>' +
        '<button class="pops-prompt-btn-cancel" style="margin:4px;padding:6px 16px;border:1px solid #ccc;border-radius:4px;background:#fff;cursor:pointer;">' + ((opts.btn && opts.btn.cancel && opts.btn.cancel.text) || '取消') + '</button>' +
      '</div>';

    var inst = _pops_createOverlay(html, opts);
    var input = inst.$shadowRoot.querySelector('.pops-prompt-input');

    inst.$shadowRoot.querySelector('.pops-prompt-btn-ok').addEventListener('click', function() {
      if (opts.btn && opts.btn.ok && opts.btn.ok.callback) {
        opts.btn.ok.callback({ close: inst.close, text: input.value, $shadowRoot: inst.$shadowRoot });
      }
    });
    inst.$shadowRoot.querySelector('.pops-prompt-btn-cancel').addEventListener('click', function() {
      inst.close();
    });

    if (opts.content && opts.content.focus && input) {
      setTimeout(function() { input.focus(); }, 100);
    }

    return inst;
  };

  pops.tooltip = function(opts) {
    return { close: function() {}, $shadowRoot: document.createElement('div') };
  };

  pops.rightClickMenu = function(opts) {
    return { close: function() {}, $shadowRoot: document.createElement('div') };
  };

  pops.config = {
    cssText: {
      panelCSS: ''
    },
    iconSVG: {
      close: '',
      search: ''
    }
  };

  pops.fn = {
    PanelHandlerComponents: function() {
      return {
        $data: { nodeStoreConfigKey: '__pops_view_config__' }
      };
    },
    InstanceUtils: {
      getPopsMaxZIndex: function() { return { zIndex: 100000 }; }
    },
    Utils: {
      AnyTouch: function() {
        return {
          on: function(el, event, cb) {
            el.addEventListener(event, cb);
            return this;
          }
        };
      }
    }
  };

  pops.GlobalConfig = {
    setGlobalConfig: function(opts) {}
  };

  pops.noConflict = function() { return pops; };

  // ============================================================
  // qmsg Polyfill
  // ============================================================
  var Qmsg = {
    config: function(opts) {},
    success: function(msg, opts) { console.log('[Qmsg]', msg); },
    error: function(msg, opts) { console.error('[Qmsg]', msg); },
    warning: function(msg, opts) { console.warn('[Qmsg]', msg); },
    info: function(msg, opts) { console.info('[Qmsg]', msg); },
    loading: function(msg) { console.log('[Qmsg-loading]', msg); return { close: function() {} }; }
  };

  // ============================================================
  // 原版 @require 注入: 暴露到函数参数中
  // 脚本末尾会执行: (function(DOMUtils, pops, Utils, Qmsg) { ... })(DOMUtils, pops, Utils, Qmsg)
  // ============================================================

  // 暴露 GM_* 全局变量（脚本内部用 typeof GM_getValue != "undefined" 检测）
  window.unsafeWindow = window;
  window.GM_addValueChangeListener = _gm_addValueChangeListener;
  window.GM_deleteValue = _gm_deleteValue;
  window.GM_download = _gm_download;
  window.GM_getResourceText = _gm_getResourceText;
  window.GM_getValue = _gm_getValue;
  window.GM_info = _GM_INFO;
  window.GM_listValues = _gm_listValues;
  window.GM_registerMenuCommand = _gm_registerMenuCommand;
  window.GM_removeValueChangeListener = _gm_removeValueChangeListener;
  window.GM_setValue = _gm_setValue;
  window.GM_setValues = _gm_setValues;
  window.GM_unregisterMenuCommand = _gm_unregisterMenuCommand;
  window.GM_xmlhttpRequest = _gm_xmlhttpRequest;
})();

