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
// === popup-entry.js ===
// douyin-live-assistant - Extension Popup Entry
// 引用共享 DEFAULTS，保留原有渲染和事件绑定逻辑
(function() {
  'use strict';

  var DEFAULTS = window.__DYLIVE_SHARED__.DEFAULTS;
  var currentSettings = {};

  // ── 加载设置 ──
  function loadSettings(callback) {
    chrome.storage.local.get(null, function(items) {
      currentSettings = {};
      Object.keys(DEFAULTS).forEach(function(k) {
        currentSettings[k] = items[k] !== undefined ? items[k] : DEFAULTS[k];
      });
      if (callback) callback();
    });
  }

  // ── 保存单个设置 ──
  function saveSetting(key, value) {
    currentSettings[key] = value;
    var obj = {};
    obj[key] = value;
    chrome.storage.local.set(obj);
  }

  // ── 向 content script 发送更新 ──
  function sendUpdate(key, value) {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'updateSetting', key: key, value: value }).catch(function() {});
      }
    });
  }

  // ── 渲染所有控件 ──
  function renderAll() {
    // Checkbox
    document.querySelectorAll('input[type="checkbox"][data-key]').forEach(function(cb) {
      var key = cb.getAttribute('data-key');
      cb.checked = !!currentSettings[key];
    });
    // Select
    document.querySelectorAll('select[data-key]').forEach(function(sel) {
      var key = sel.getAttribute('data-key');
      sel.value = currentSettings[key] || '';
    });
    // Textarea
    document.querySelectorAll('textarea[data-key]').forEach(function(ta) {
      var key = ta.getAttribute('data-key');
      ta.value = currentSettings[key] || '';
    });
    // Color
    document.querySelectorAll('input[type="color"][data-key]').forEach(function(c) {
      var key = c.getAttribute('data-key');
      c.value = currentSettings[key] || '#000000';
    });
  }

  // ── 绑定控件事件 ──
  function bindEvents() {
    // Checkbox
    document.querySelectorAll('input[type="checkbox"][data-key]').forEach(function(cb) {
      cb.addEventListener('change', function() {
        var key = this.getAttribute('data-key');
        saveSetting(key, this.checked);
        sendUpdate(key, this.checked);
      });
    });

    // Select
    document.querySelectorAll('select[data-key]').forEach(function(sel) {
      sel.addEventListener('change', function() {
        var key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });

    // Textarea (blur)
    document.querySelectorAll('textarea[data-key]').forEach(function(ta) {
      ta.addEventListener('blur', function() {
        var key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });

    // Color
    document.querySelectorAll('input[type="color"][data-key]').forEach(function(c) {
      c.addEventListener('input', function() {
        var key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });

    // ── 标签页切换 ──
    document.querySelectorAll('.tab-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var tabName = this.getAttribute('data-tab');
        document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
        this.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach(function(p) { p.classList.remove('active'); });
        var panel = document.getElementById('panel-' + tabName);
        if (panel) panel.classList.add('active');
      });
    });

    // ── 全开 ──
    var allOnBtn = document.getElementById('allOnBtn');
    if (allOnBtn) {
      allOnBtn.addEventListener('click', function() {
        Object.keys(DEFAULTS).forEach(function(k) {
          if (typeof DEFAULTS[k] === 'boolean') { saveSetting(k, true); sendUpdate(k, true); }
        });
        renderAll();
      });
    }

    // ── 全关 ──
    var allOffBtn = document.getElementById('allOffBtn');
    if (allOffBtn) {
      allOffBtn.addEventListener('click', function() {
        Object.keys(DEFAULTS).forEach(function(k) {
          if (typeof DEFAULTS[k] === 'boolean') { saveSetting(k, false); sendUpdate(k, false); }
        });
        renderAll();
      });
    }

    // ── 刷新 ──
    var refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function() {
        loadSettings(function() { renderAll(); });
      });
    }

    // ── 导出配置 ──
    var exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function() {
        var json = JSON.stringify(currentSettings, null, 2);
        navigator.clipboard.writeText(json).then(function() {
          alert('配置已复制到剪贴板');
        });
      });
    }

    // ── 导入配置 ──
    var importBtn = document.getElementById('import-btn');
    if (importBtn) {
      importBtn.addEventListener('click', function() {
        var json = prompt('请粘贴配置 JSON:');
        if (!json) return;
        try {
          var config = JSON.parse(json);
          Object.keys(config).forEach(function(k) {
            if (k in DEFAULTS) {
              saveSetting(k, config[k]);
            }
          });
          renderAll();
          alert('配置已导入');
        } catch(e) {
          alert('无效的 JSON 配置');
        }
      });
    }

    // ── 重置配置 ──
    var resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function() {
        if (confirm('确定要重置所有配置为默认值吗？')) {
          Object.keys(DEFAULTS).forEach(function(k) {
            saveSetting(k, DEFAULTS[k]);
          });
          renderAll();
          alert('配置已重置');
        }
      });
    }
  }

  // ── 初始化 ──
  document.addEventListener('DOMContentLoaded', function() {
    loadSettings(function() {
      renderAll();
      bindEvents();
    });
  });
})();
