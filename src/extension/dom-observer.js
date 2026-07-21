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