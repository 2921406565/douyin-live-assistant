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
