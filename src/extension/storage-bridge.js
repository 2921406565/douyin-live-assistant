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