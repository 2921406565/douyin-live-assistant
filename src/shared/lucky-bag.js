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