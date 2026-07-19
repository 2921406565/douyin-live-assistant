/**
 * 抖音直播助手 - 设置面板逻辑 (v3.0.0)
 */
(function() {
  'use strict';

  const DEFAULTS = {
    enable_all: true,
    block_message_broadcast: true,
    block_bottom_area: true,
    block_vip_seats: false,
    block_user_level_icon: false,
    block_user_vip_icon: false,
    block_user_fans_icon: false,
    block_chatroom: false,
    block_gift_effects: true,
    block_yellow_car: true,
    block_exhibition_tooltip: true,
    block_danmaku: true,
    block_gifts_container: true,
    clarity: "",
    enable_lucky_bag: true,
    lucky_bag_notify: false,
    filter_enable: true,
    filter_block_gift_msg: false,
    filter_block_lucky_bag: false,
    filter_block_emoji: false,
    filter_block_room_message: true,
    filter_custom_rules: "",
    shortcut_enable: true,
    shortcut_video_enable: true,
    shortcut_live_enable: true,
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

  let currentSettings = {};

  // ── 加载设置 ──
  function loadSettings(callback) {
    chrome.storage.local.get(null, items => {
      currentSettings = {};
      Object.keys(DEFAULTS).forEach(k => {
        currentSettings[k] = items[k] !== undefined ? items[k] : DEFAULTS[k];
      });
      if (callback) callback();
    });
  }

  // ── 保存单个设置 ──
  function saveSetting(key, value) {
    currentSettings[key] = value;
    chrome.storage.local.set({ [key]: value });
  }

  // ── 向 content script 发送更新 ──
  function sendUpdate(key, value) {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'updateSetting', key, value }).catch(() => {});
      }
    });
  }

  // ── 渲染所有控件 ──
  function renderAll() {
    // Checkbox
    document.querySelectorAll('input[type="checkbox"][data-key]').forEach(cb => {
      const key = cb.getAttribute('data-key');
      cb.checked = !!currentSettings[key];
    });
    // Select
    document.querySelectorAll('select[data-key]').forEach(sel => {
      const key = sel.getAttribute('data-key');
      sel.value = currentSettings[key] || '';
    });
    // Textarea
    document.querySelectorAll('textarea[data-key]').forEach(ta => {
      const key = ta.getAttribute('data-key');
      ta.value = currentSettings[key] || '';
    });
    // Color
    document.querySelectorAll('input[type="color"][data-key]').forEach(c => {
      const key = c.getAttribute('data-key');
      c.value = currentSettings[key] || '#000000';
    });
  }

  // ── 绑定控件事件 ──
  function bindEvents() {
    // Checkbox
    document.querySelectorAll('input[type="checkbox"][data-key]').forEach(cb => {
      cb.addEventListener('change', function() {
        const key = this.getAttribute('data-key');
        saveSetting(key, this.checked);
        sendUpdate(key, this.checked);
      });
    });

    // Select
    document.querySelectorAll('select[data-key]').forEach(sel => {
      sel.addEventListener('change', function() {
        const key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });

    // Textarea (blur)
    document.querySelectorAll('textarea[data-key]').forEach(ta => {
      ta.addEventListener('blur', function() {
        const key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });

    // Color
    document.querySelectorAll('input[type="color"][data-key]').forEach(c => {
      c.addEventListener('change', function() {
        const key = this.getAttribute('data-key');
        saveSetting(key, this.value);
        sendUpdate(key, this.value);
      });
    });
  }

  // ── 标签页切换 ──
  function bindTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.tab-panel');

    tabs.forEach(tab => {
      tab.addEventListener('click', function() {
        const target = this.getAttribute('data-tab');
        tabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        panels.forEach(p => p.classList.remove('active'));
        const panel = document.getElementById('panel-' + target);
        if (panel) panel.classList.add('active');

        // 切换到资源下载时加载资源列表
        if (target === 'download') {
          loadResources();
        }
      });
    });
  }

  // ── 资源下载逻辑 ──
  let resourceData = [];
  let selectedResources = new Set();

  function loadResources() {
    const typeFilter = document.getElementById('resourceTypeFilter').value;
    const currentPageOnly = document.getElementById('currentPageOnly').checked;

    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'getResources',
          filter: { type: typeFilter, currentPage: currentPageOnly }
        }, response => {
          if (chrome.runtime.lastError) {
            renderResourceList([]);
            return;
          }
          resourceData = response && response.resources ? response.resources : [];
          selectedResources.clear();
          renderResourceList(resourceData);
          updateBatchButton();
        });
      } else {
        renderResourceList([]);
      }
    });
  }

  function getTypeIcon(type) {
    const map = { image: '图', video: '视', audio: '音', document: '文' };
    return map[type] || '?';
  }

  function getTypeClass(type) {
    const map = { image: 'type-image', video: 'type-video', audio: 'type-audio', document: 'type-document' };
    return map[type] || '';
  }

  function formatSize(bytes) {
    if (!bytes || bytes === 0) return '未知';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function renderResourceList(list) {
    const container = document.getElementById('resourceList');
    if (!list || list.length === 0) {
      container.innerHTML = '<div class="resource-empty">暂无嗅探到的资源</div>';
      document.getElementById('resourceCount').textContent = '共 0 个资源';
      return;
    }

    let html = '';
    list.forEach((r, idx) => {
      const name = r.filename || 'unknown';
      const displayName = name.length > 30 ? name.substring(0, 28) + '..' : name;
      const sizeStr = formatSize(r.size);
      html += '<div class="resource-item">';
      html += '<span class="resource-type-icon ' + getTypeClass(r.type) + '">' + getTypeIcon(r.type) + '</span>';
      html += '<span class="resource-name" title="' + name + '">' + displayName + '</span>';
      html += '<span class="resource-size">' + sizeStr + '</span>';
      html += '<button class="resource-dl-btn" data-idx="' + idx + '">下载</button>';
      html += '</div>';
    });

    container.innerHTML = html;
    document.getElementById('resourceCount').textContent = '共 ' + list.length + ' 个资源';

    // 绑定下载按钮
    container.querySelectorAll('.resource-dl-btn').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const idx = parseInt(this.getAttribute('data-idx'));
        downloadSingle(resourceData[idx]);
      });
    });
  }

  function updateBatchButton() {
    const btn = document.getElementById('batchDownloadBtn');
    btn.textContent = selectedResources.size > 0 ? '批量下载(' + selectedResources.size + ')' : '批量下载';
    btn.disabled = selectedResources.size === 0;
  }

  function downloadSingle(item) {
    chrome.runtime.sendMessage({
      type: 'download',
      url: item.url,
      filename: item.filename
    }, response => {
      if (response && response.success) {
        console.log('下载已开始: ' + item.filename);
      } else {
        console.error('下载失败: ' + (response ? response.error : '未知错误'));
      }
    });
  }

  function bindResourceEvents() {
    document.getElementById('resourceTypeFilter').addEventListener('change', loadResources);
    document.getElementById('currentPageOnly').addEventListener('change', loadResources);
    document.getElementById('clearResourcesBtn').addEventListener('click', () => {
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        if (tabs[0] && tabs[0].id) {
          chrome.tabs.sendMessage(tabs[0].id, { type: 'clearResources' }, () => {
            resourceData = [];
            selectedResources.clear();
            renderResourceList([]);
            updateBatchButton();
          });
        }
      });
    });

    document.getElementById('batchDownloadBtn').addEventListener('click', () => {
      if (selectedResources.size === 0) return;
      const items = [];
      selectedResources.forEach(idx => {
        const r = resourceData[idx];
        if (r) items.push({ url: r.url, filename: r.filename });
      });
      chrome.runtime.sendMessage({ type: 'batchDownload', items }, response => {
        if (response && response.success) {
          console.log('批量下载完成: ' + response.completed + '/' + (response.completed + response.failed));
        }
      });
      selectedResources.clear();
      updateBatchButton();
    });
  }

  // ── 全开 / 全关 / 重置 / 刷新 ──
  function bindToolbar() {
    document.getElementById('allOnBtn').addEventListener('click', () => {
      Object.keys(DEFAULTS).forEach(k => {
        if (typeof DEFAULTS[k] === 'boolean') {
          saveSetting(k, true);
          sendUpdate(k, true);
        }
      });
      renderAll();
    });

    document.getElementById('allOffBtn').addEventListener('click', () => {
      Object.keys(DEFAULTS).forEach(k => {
        if (typeof DEFAULTS[k] === 'boolean') {
          saveSetting(k, false);
          sendUpdate(k, false);
        }
      });
      renderAll();
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
      chrome.storage.local.clear(() => {
        Object.keys(DEFAULTS).forEach(k => {
          currentSettings[k] = DEFAULTS[k];
          sendUpdate(k, DEFAULTS[k]);
        });
        chrome.storage.local.set(DEFAULTS);
        renderAll();
      });
    });

    document.getElementById('refreshBtn').addEventListener('click', () => {
      loadSettings(renderAll);
    });

    document.getElementById('closeBtn').addEventListener('click', () => {
      window.close();
    });
  }

  // ── 初始化 ──
  function init() {
    loadSettings(() => {
      renderAll();
      bindEvents();
      bindTabs();
      bindToolbar();
      bindResourceEvents();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
