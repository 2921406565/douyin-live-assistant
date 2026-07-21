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