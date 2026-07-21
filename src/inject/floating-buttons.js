// douyin-live-assistant - 浮动按钮模块
// 齿轮按钮（设置面板）+ 净字按钮（一键净化）+ 下载按钮（资源嗅探）
// 注意：这些按钮原本在 tampermonkey-bundle.js 中创建，
// 此文件提供独立的按钮创建逻辑，使用共享模块的配置

(function() {
  "use strict";
  var S = window.__DYLIVE_SHARED__;
  var CONFIG = S.CONFIG;

  // ── 辅助：安全追加到 body ──
  function safeAppend(btn) {
    function tryAppend() {
      if (btn.parentNode) return true;
      if (document.body) { document.body.appendChild(btn); return true; }
      return false;
    }
    if (!tryAppend()) {
      var obs = new MutationObserver(function() { if (tryAppend()) obs.disconnect(); });
      obs.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function() { tryAppend(); obs.disconnect(); }, 8000);
    }
  }

  // ── 齿轮按钮（设置面板入口） ──
  S.createGearButton = function() {
    var btn = document.createElement('div');
    btn.id = 'douyin-settings-gear';
    btn.innerHTML = '&#9881;';
    btn.title = '抖音优化 - 设置面板';
    btn.style.cssText = 'position:fixed;bottom:24px;right:24px;width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ff4d6a,#ff6b81);color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;z-index:999997;box-shadow:0 4px 14px rgba(255,77,106,.4);transition:transform .2s,box-shadow .2s;user-select:none;';
    btn.addEventListener('mouseenter', function() { btn.style.transform = 'scale(1.08)'; btn.style.boxShadow = '0 6px 20px rgba(255,77,106,.5)'; });
    btn.addEventListener('mouseleave', function() { btn.style.transform = 'scale(1)'; btn.style.boxShadow = '0 4px 14px rgba(255,77,106,.4)'; });
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      try {
        if (typeof Panel !== 'undefined' && Panel.showPanel && PanelContent && PanelContent.getConfig) {
          Panel.showPanel(PanelContent.getConfig(0));
        } else {
          console.log('[DouyinGear] 设置面板尚未加载，请稍后再试');
        }
      } catch(err) { console.error('[DouyinGear]', err); }
    });
    safeAppend(btn);
    return btn;
  };

  // ── 净字按钮（一键净化模式） ──
  S.createCleanButton = function() {
    var STORAGE_KEY = 'dylive_clean_mode';
    var enabled = false;
    try { enabled = localStorage.getItem(STORAGE_KEY) === '1'; } catch(e) {}

    var btn = document.createElement('div');
    btn.id = 'douyin-clean-btn';
    btn.innerHTML = '净';
    btn.title = '页面净化 - 一键屏蔽干扰元素';
    btn.style.cssText = 'position:fixed;bottom:80px;right:24px;width:46px;height:46px;border-radius:50%;background:' + (enabled ? 'linear-gradient(135deg,#00c853,#69f0ae)' : 'linear-gradient(135deg,#888,#aaa)') + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:bold;cursor:pointer;z-index:999996;box-shadow:0 4px 14px rgba(0,200,83,.3);transition:transform .2s,box-shadow .2s,background .3s;user-select:none;';

    btn.addEventListener('mouseenter', function() { btn.style.transform = 'scale(1.08)'; btn.style.boxShadow = '0 6px 20px rgba(0,200,83,.5)'; });
    btn.addEventListener('mouseleave', function() { btn.style.transform = 'scale(1)'; btn.style.boxShadow = '0 4px 14px rgba(0,200,83,.3)'; });

    var CLEAN_CSS_ID = 'dylive-clean-mode-css';

    function applyCleanCSS() {
      var css = CONFIG.CLEAN_MODE_SELECTORS.join(',') + '{display:none!important}';
      var s = document.getElementById(CLEAN_CSS_ID);
      if (!s) {
        s = document.createElement('style');
        s.id = CLEAN_CSS_ID;
        (document.head || document.documentElement).appendChild(s);
      }
      s.textContent = css;
    }

    function removeCleanCSS() {
      var s = document.getElementById(CLEAN_CSS_ID);
      if (s) s.remove();
    }

    function toggleClean() {
      enabled = !enabled;
      try { localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0'); } catch(e) {}
      if (enabled) {
        applyCleanCSS();
        btn.style.background = 'linear-gradient(135deg,#00c853,#69f0ae)';
        btn.style.boxShadow = '0 4px 14px rgba(0,200,83,.4)';
      } else {
        removeCleanCSS();
        btn.style.background = 'linear-gradient(135deg,#888,#aaa)';
        btn.style.boxShadow = '0 4px 14px rgba(136,136,136,.3)';
      }
    }

    if (enabled) { applyCleanCSS(); }

    btn.addEventListener('click', function(e) { e.stopPropagation(); toggleClean(); });
    safeAppend(btn);
    return btn;
  };

  // ── 下载按钮（资源嗅探面板） ──
  S.createDownloadButton = function() {
    var btn = document.createElement('div');
    btn.id = 'douyin-download-btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    btn.title = '资源下载 - 嗅探当前页面可下载资源';
    btn.style.cssText = 'position:fixed;bottom:136px;right:24px;width:46px;height:46px;border-radius:50%;background:linear-gradient(135deg,#ff6d00,#ff9100);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:999995;box-shadow:0 4px 14px rgba(255,109,0,.35);transition:transform .2s,box-shadow .2s;user-select:none;';

    btn.addEventListener('mouseenter', function() { btn.style.transform = 'scale(1.08)'; btn.style.boxShadow = '0 6px 20px rgba(255,109,0,.5)'; });
    btn.addEventListener('mouseleave', function() { btn.style.transform = 'scale(1)'; btn.style.boxShadow = '0 4px 14px rgba(255,109,0,.35)'; });

    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (typeof ResourcePanel !== 'undefined' && ResourcePanel.toggle) {
        ResourcePanel.toggle();
      } else {
        // 降级：直接触发资源嗅探面板
        if (window.__DYLIVE_SHARED__ && window.__DYLIVE_SHARED__.ResourceSniffer) {
          var resources = window.__DYLIVE_SHARED__.ResourceSniffer.getResources();
          console.log('[ResourceSniffer] 资源列表:', resources.length, '个');
          if (window.__DYLIVE_API__ && window.__DYLIVE_API__.showResourcePanel) {
            window.__DYLIVE_API__.showResourcePanel(resources);
          }
        }
      }
    });
    safeAppend(btn);
    return btn;
  };

})();