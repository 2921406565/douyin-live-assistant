// douyin-live-assistant - main.js v3.0.1
// 第四阶段：模块化重构，统一配置管理，完整菜单同步
const { app, BrowserWindow, Menu, ipcMain, dialog, clipboard, protocol, net } = require('electron');

// 关闭 Chromium 自动播放策略限制，允许非静音视频自动播放
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const path = require('path');
const fs = require('fs');

// 注册内部协议为 Chromium 标准协议，不触发 Windows 系统弹窗
protocol.registerSchemesAsPrivileged([
  { scheme: 'bytedance', privileges: { standard: true, secure: true, bypassCSP: true, supportFetchAPI: true } },
  { scheme: 'dylive-video', privileges: { standard: true, secure: true, bypassCSP: true, supportFetchAPI: true, stream: true } }
]);

// 单实例锁：防止每个 bytedance:// 链接都打开新窗口
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // 聚焦已有窗口
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

let mainWindow = null;
let miniWindow = null;

// ============================================================
// Settings Cache — 主进程维护所有菜单 checkbox 状态
// ============================================================
// Settings Cache — 维护所有菜单 checkbox 状态（完整 70+ 键）
let settingsCache = {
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
  enable_lucky_bag: true,
  lucky_bag_notify: false,
  filter_enable: true,
  filter_block_gift_msg: false,
  filter_block_lucky_bag: false,
  filter_block_emoji: false,
  filter_block_room_message: true,
  shortcut_enable: true,
  shortcut_video_enable: true,
  shortcut_live_enable: true,
  video_filter_enable: false,
  video_filter_block_ads: true,
  video_filter_block_live: false,
  video_filter_block_follow: true,
  video_fullscreen_enable: true,
  video_fullscreen_dblclick: true,
  video_fullscreen_hover_ctrl: true,
  video_disable_autoplay: false,
  mobile_mode_enable: false,
  comment_time_jump: false,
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

// ============================================================
// IPC: 渲染进程同步设置到主进程菜单
// ============================================================
ipcMain.on('menu-sync', (event, settings) => {
  if (settings && typeof settings === 'object') {
    Object.keys(settings).forEach(key => {
      if (key in settingsCache) {
        settingsCache[key] = settings[key];
      }
    });
    rebuildMenu();
  }
});

// ============================================================
// IPC: 快捷键操作
// ============================================================
ipcMain.on('live-shortcut', (event, action) => {
  if (!mainWindow) return;
  const bounds = mainWindow.getBounds();
  switch (action) {
    case 'tripleScreen': {
      const sizes = [
        { w: 1280, h: 720 },
        { w: 800, h: 600 },
        { w: 1920, h: 1080 },
      ];
      const current = sizes.find(s => s.w === bounds.width && s.h === bounds.height);
      const idx = current ? sizes.indexOf(current) : -1;
      const next = sizes[(idx + 1) % sizes.length];
      mainWindow.setSize(next.w, next.h);
      mainWindow.center();
      break;
    }
    case 'rotate': {
      mainWindow.setSize(bounds.height, bounds.width);
      break;
    }
    case 'miniWindow': {
      if (miniWindow) {
        miniWindow.close();
        miniWindow = null;
      } else {
        miniWindow = new BrowserWindow({
          width: 400,
          height: 300,
          alwaysOnTop: true,
          parent: mainWindow,
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
          },
        });
        miniWindow.loadURL(mainWindow.webContents.getURL());
        miniWindow.on('closed', () => { miniWindow = null; });
      }
      break;
    }
    case 'switchRoom': {
      mainWindow.webContents.executeJavaScript(`
        if (typeof __dylive_switchRoom === 'function') __dylive_switchRoom();
      `).catch(() => {});
      break;
    }
    case 'refresh': {
      mainWindow.webContents.reload();
      break;
    }
  }
});

// ============================================================
// IPC: 配置导入导出
// ============================================================
ipcMain.handle('export-config', async (event, settings) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: '导出配置',
    defaultPath: `douyin-assistant-config-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'JSON 文件', extensions: ['json'] }],
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  try {
    const content = JSON.stringify(settings, null, 2);
    fs.writeFileSync(result.filePath, content, 'utf-8');
    return { success: true, filePath: result.filePath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

ipcMain.handle('import-config-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '导入配置',
    filters: [{ name: 'JSON 文件', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths.length) return null;
  try {
    const data = fs.readFileSync(result.filePaths[0], 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return { error: '文件读取失败: ' + e.message };
  }
});

ipcMain.handle('import-config-clipboard', async () => {
  try {
    const text = clipboard.readText();
    if (!text || !text.trim()) return { error: '剪贴板为空' };
    return JSON.parse(text);
  } catch (e) {
    return { error: '剪贴板内容不是有效 JSON' };
  }
});

ipcMain.handle('write-file', async (event, { filePath, content }) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true, path: filePath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ============================================================
// IPC: 资源下载
// ============================================================
ipcMain.handle('download-resource', async (event, { url, filename }) => {
  try {
    const safeName = filename.replace(/[<>:"/\\|?*]/g, '_');
    const result = await dialog.showSaveDialog(mainWindow, {
      title: '下载文件',
      defaultPath: path.join(app.getPath('downloads'), safeName),
    });
    if (result.canceled) return { success: false, canceled: true };

    const fs = require('fs');
    const response = await fetch(url);
    if (!response.ok) return { success: false, error: 'HTTP ' + response.status };
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(result.filePath, buffer);
    return { success: true, filePath: result.filePath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

ipcMain.handle('batch-download-resources', async (event, { items, downloadDir }) => {
  let completed = 0;
  let failed = 0;
  const total = items.length;
  const dir = downloadDir || path.join(app.getPath('downloads'), 'douyin-resources');

  try {
    const fs = require('fs');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  } catch(e) {}

  for (const item of items) {
    try {
      const safeName = (item.filename || 'download').replace(/[<>:"/\\|?*]/g, '_');
      const downloadPath = path.join(dir, safeName);

      const response = await fetch(item.url);
      if (!response.ok) { failed++; continue; }
      const buffer = Buffer.from(await response.arrayBuffer());
      fs.writeFileSync(downloadPath, buffer);
      completed++;
    } catch (e) {
      failed++;
    }
  }
  return { success: true, completed, failed, total, downloadDir: dir };
});

ipcMain.handle('get-downloads-path', async () => {
  return { path: app.getPath('downloads') };
});

ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择下载目录',
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled) return { canceled: true };
  return { canceled: false, path: result.filePaths[0] };
});

ipcMain.handle('show-save-dialog', async (event, { title, defaultPath, filters }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: title || '保存文件',
    defaultPath: defaultPath || 'download',
    filters: filters || [{ name: '所有文件', extensions: ['*'] }],
  });
  return { filePath: result.filePath || null, canceled: result.canceled };
});

// ============================================================
// 视频流下载 — 主进程 16 线程并发，IPC 推送 Buffer 到渲染进程
// 数据完全不走 Chromium 网络栈，彻底消灭 Content-Disposition 下载弹窗
// ============================================================
const _https = require('https');
const _http = require('http');

function _downloadChunk(clientModule, url, start, end, resolveBuf, rejectBuf, retries) {
  retries = retries === undefined ? 2 : retries;
  clientModule.get(url, {
    headers: {
      'Range': 'bytes=' + start + '-' + end,
      'Referer': 'https://www.douyin.com/'
    }
  }, function(res) {
    var bufs = [];
    res.on('data', function(c) { bufs.push(c); });
    res.on('end', function() { resolveBuf(Buffer.concat(bufs)); });
    res.on('error', function() {
      if (retries > 0) _downloadChunk(clientModule, url, start, end, resolveBuf, rejectBuf, retries - 1);
      else rejectBuf(new Error('chunk download failed'));
    });
  }).on('error', function() {
    if (retries > 0) _downloadChunk(clientModule, url, start, end, resolveBuf, rejectBuf, retries - 1);
    else rejectBuf(new Error('chunk download failed'));
  });
}

ipcMain.handle('stream-video', function(event, url) {
  var parsed = new URL(url);
  var clientModule = parsed.protocol === 'https:' ? _https : _http;
  var concurrency = 16;

  return new Promise(function(resolve, reject) {
    // HEAD 探测文件大小 / Range 支持
    var headReq = clientModule.request(url, {
      method: 'HEAD',
      headers: { 'Referer': 'https://www.douyin.com/' }
    }, function(headRes) {
      if (headRes.statusCode >= 400) {
        reject(new Error('HEAD ' + headRes.statusCode));
        return;
      }
      var totalSize = parseInt(headRes.headers['content-length'], 10);
      var acceptRanges = headRes.headers['accept-ranges'];

      // 不支持 Range 或文件太小 → 单线程兜底
      if (!totalSize || totalSize < 524288 || acceptRanges !== 'bytes') {
        clientModule.get(url, {
          headers: { 'Referer': 'https://www.douyin.com/' }
        }, function(res) {
          var bufs = [];
          var received = 0;
          res.on('data', function(c) {
            bufs.push(c);
            received += c.length;
            if (totalSize) {
              event.sender.send('stream-video-progress', { percent: Math.round(received / totalSize * 100) });
            }
          });
          res.on('end', function() {
            resolve(new Uint8Array(Buffer.concat(bufs)));
          });
          res.on('error', function(err) { reject(err); });
        }).on('error', function(err) { reject(err); });
        return;
      }

      // 多线程并发下载 (16 线程)
      var chunkSize = Math.ceil(totalSize / concurrency);
      var chunks = new Array(concurrency);
      var completed = 0;
      var errored = false;
      var lastPct = 0;

      function onChunkDone(i) {
        return function(buf) {
          if (errored) return;
          chunks[i] = buf;
          completed++;
          var pct = Math.round(completed / concurrency * 100);
          if (pct - lastPct >= 5 || completed === concurrency) {
            lastPct = pct;
            event.sender.send('stream-video-progress', { percent: pct });
          }
          if (completed === concurrency) {
            try { resolve(new Uint8Array(Buffer.concat(chunks))); }
            catch(e) { reject(e); }
          }
        };
      }

      function onChunkError(err) {
        if (errored) return;
        errored = true;
        reject(err);
      }

      for (var i = 0; i < concurrency; i++) {
        var start = i * chunkSize;
        var end = i === concurrency - 1 ? totalSize - 1 : (i + 1) * chunkSize - 1;
        _downloadChunk(clientModule, url, start, end, onChunkDone(i), onChunkError);
      }
    });

    headReq.on('error', function(err) { reject(err); });
    headReq.end();
  });
});

// ============================================================
// 菜单构建
// ============================================================
function makeCheckbox(label, key, opts) {
  const item = {
    label,
    type: 'checkbox',
    checked: !!settingsCache[key],
    click: (mi) => {
      settingsCache[key] = mi.checked;
      mainWindow.webContents.send('menu-toggle', { key, value: mi.checked });
      if (key === 'enable_all') {
        toggleAllFeatures(mi.checked);
      }
    },
  };
  if (opts && opts.accelerator) item.accelerator = opts.accelerator;
  return item;
}

function makeRadio(label, key, value, groupKey) {
  return {
    label,
    type: 'checkbox',
    checked: String(settingsCache[groupKey]) === String(value),
    click: (mi) => {
      if (mi.checked) {
        settingsCache[groupKey] = value;
        mainWindow.webContents.send('menu-toggle', { key: groupKey, value });
        rebuildMenu();
      }
    },
  };
}

function makeAction(label, key, opts) {
  return {
    label,
    click: () => {
      if (opts && opts.beforeClick) opts.beforeClick();
      mainWindow.webContents.send('menu-action', { key, ...(opts || {}) });
    },
  };
}

function toggleAllFeatures(enable) {
  const checkboxKeys = Object.keys(settingsCache).filter(k => k !== 'enable_all' && k !== 'clarity' && k !== 'video_speed' && k !== 'video_bg_color' && k !== 'comment_bg_color' && k !== 'enable_lucky_bag');
  checkboxKeys.forEach(k => {
    settingsCache[k] = enable;
    mainWindow.webContents.send('menu-toggle', { key: k, value: enable });
  });
  rebuildMenu();
}

function buildMenu() {
  const template = [
    // ========== 文件 ==========
    {
      label: '文件',
      submenu: [
        { label: '刷新', accelerator: 'F5', click: () => mainWindow && mainWindow.webContents.reload() },
        { label: '强制刷新', accelerator: 'CmdOrCtrl+Shift+R', click: () => mainWindow && mainWindow.webContents.reloadIgnoringCache() },
        { type: 'separator' },
        { role: 'quit', label: '退出' },
      ],
    },
    // ========== 编辑 ==========
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
      ],
    },
    // ========== 视图 ==========
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' },
      ],
    },
    // ========== 直播净化（页面内设置） ==========
    {
      label: '直播净化',
      submenu: [
        { label: '直播页面右下角「净」浮动按钮', enabled: false },
        { type: 'separator' },
        makeAction('导出配置', 'export_config'),
        makeAction('导入配置', 'import_config'),
      ],
    },
    // ========== 抖音优化（页面内设置） ==========
    {
      label: '抖音优化',
      submenu: [
        { label: '页面右下角「齿轮」按钮', enabled: false },
        { type: 'separator' },
        makeAction('导出配置', 'export_config'),
        makeAction('导入配置', 'import_config'),
      ],
    },
    // ========== 直播功能 ==========
    {
      label: '直播功能',
      submenu: [
        makeCheckbox('自动抢福袋', 'enable_lucky_bag'),
        makeCheckbox('福袋通知', 'lucky_bag_notify'),
        { type: 'separator' },
        makeCheckbox('消息过滤', 'filter_enable'),
        makeCheckbox('屏蔽礼物消息', 'filter_block_gift_msg'),
        makeCheckbox('屏蔽福袋消息', 'filter_block_lucky_bag'),
        makeCheckbox('屏蔽表情消息', 'filter_block_emoji'),
        makeCheckbox('屏蔽系统消息', 'filter_block_room_message'),
      ],
    },
    // ========== 帮助 ==========
    {
      label: '帮助',
      submenu: [
        { label: '关于抖音助手', click: () => {
          dialog.showMessageBox(mainWindow, {
            type: 'info',
            title: '关于',
            message: '抖音直播助手 v3.0.1',
            detail: '基于 Electron 的抖音全站浏览增强工具\n菜单栏统一设置入口',
          });
        }},
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function rebuildMenu() {
  buildMenu();
}

// ============================================================
// 窗口创建
// ============================================================
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // 先注册事件监听，再 loadURL，防止缓存快速加载时事件错过
  mainWindow.webContents.on('did-finish-load', () => {
    injectMainScript();
  });

  mainWindow.webContents.executeJavaScript(`(()=>{const o=Object.defineProperty;Object.defineProperty=function(t,p,d){try{return o.call(Object,t,p,d)}catch(e){try{t[p]=d.value}catch(e2){}return t}};const f=Object.defineProperties;Object.defineProperties=function(t,d){try{return f.call(Object,t,d)}catch(e){for(const[p,v]of Object.entries(d)){try{t[p]=v.value}catch(e2){}}return t}}})()`);

  mainWindow.loadURL('https://www.douyin.com');

  // 拦截重定向中的 bytedance:// 协议（双重保障）
  mainWindow.webContents.on('will-redirect', (event, url) => {
    if (url.startsWith('bytedance://')) {
      event.preventDefault();
    }
  });

  // 网络层拦截：取消所有 bytedance:// 请求
  mainWindow.webContents.session.webRequest.onBeforeRequest(
    (details, callback) => {
      if (details.url.startsWith('bytedance://')) {
        callback({ cancel: true });
      } else {
        callback({});
      }
    }
  );

  // 视频预览：双重检测（Content-Type + URL 扩展名）改写响应头
  // 根除 Content-Disposition: attachment 弹窗 + 修正缺失/错误的 MIME
  mainWindow.webContents.session.webRequest.onHeadersReceived(
    (details, callback) => {
      const ct = details.responseHeaders;
      if (!ct) { callback({}); return; }
      const contentType = (ct['content-type'] || ct['Content-Type'] || [''])[0] || '';
      const urlLower = details.url.toLowerCase();
      const videoExts = /\.(mp4|webm|mov|flv|mkv)(\?|$)/;
      const isVideoUrl = videoExts.test(details.url);
      const isVideoContent = contentType.startsWith('video/');

      // 非视频 URL 且非视频 Content-Type → 放行
      if (!isVideoUrl && !isVideoContent) { callback({}); return; }

      // 重建 headers，移除所有大小写形式的 Content-Disposition
      var filtered = Object.keys(ct).reduce(function(acc, k) {
        if (k.toLowerCase() !== 'content-disposition') acc[k] = ct[k];
        return acc;
      }, {});

      // 修正 Content-Type：CDN 可能返回 application/octet-stream 或缺失
      if (!contentType.startsWith('video/')) {
        var ext = details.url.match(videoExts);
        if (ext) {
          var mimeMap = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', flv: 'video/x-flv', mkv: 'video/x-matroska' };
          var mime = mimeMap[ext[1].toLowerCase()] || 'video/mp4';
          // 覆盖已有的 Content-Type key 或新增
          var ck = ct['content-type'] ? 'content-type' : (ct['Content-Type'] ? 'Content-Type' : 'Content-Type');
          filtered[ck] = [mime];
        }
      }

      filtered['Content-Disposition'] = ['inline'];
      callback({ responseHeaders: filtered });
    }
  );

  // 全局拦截：视频预览时禁止触发任何下载行为
  mainWindow.webContents.session.on('will-download', (event, item) => {
    event.preventDefault();
    try { item.cancel(); } catch(e) {}
  });

  // 新窗口拦截：bytedance 拦截，抖音域名在当前窗口全页加载
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('bytedance://')) {
      return { action: 'deny' };
    }
    if (url.includes('douyin.com')) {
      mainWindow.loadURL(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (miniWindow) { miniWindow.close(); miniWindow = null; }
  });
}

// ============================================================
// 注入脚本
// ============================================================
function injectMainScript() {
  if (!mainWindow) return;

  const extDir = path.join(__dirname, 'aixdownloader');
  const contentJsPath = path.join(extDir, 'content', 'content.js');
  const contentCssPath = path.join(extDir, 'content', 'content.css');
  const injectPath = path.join(__dirname, 'inject.js');

  // 读取所有文件
  var cssContent = '', contentJs = '', injectCode = '';
  try { cssContent = fs.readFileSync(contentCssPath, 'utf-8'); } catch(err) { console.error('读取 content.css 失败:', err.message); }
  try { contentJs = fs.readFileSync(contentJsPath, 'utf-8'); } catch(err) { console.error('读取 content.js 失败:', err.message); }
  try { injectCode = fs.readFileSync(injectPath, 'utf-8'); } catch(err) { console.error('读取 inject.js 失败:', err.message); }

  if (!injectCode) {
    console.error('[Main] inject.js 为空，终止注入');
    return;
  }

  console.log('[Main] 注入脚本总大小:', injectCode.length, 'bytes');

  // 1. 先注入 chrome API shim（必须在 content.js 之前）
  const chromeShim = `
window.chrome = {
  runtime: {
    id: 'aixdownloader-extension-id',
    getManifest: function() {
      return { name: 'AIX Downloader', version: '9.0.58', description: '', manifest_version: 3 };
    },
    getURL: function(path) { return path; },
    lastError: null,
    sendMessage: function(msg, callback) {
      console.log('[AIX-Shim] sendMessage:', JSON.stringify(msg).substring(0, 120));
      // 处理下载类消息，桥接到页面主世界的 __DYLIVE_API__
      if (msg.tip === 'grabVideo' || msg.tip === 'addVideoBg' || msg.tip === 'downloadByDrag') {
        if (msg.row && msg.row.url) {
          // 通过 window.postMessage 桥接到主世界
          window.postMessage({ type: 'AIX_DOWNLOAD', url: msg.row.url, filename: (msg.row.title || 'video') + '.mp4' }, '*');
        }
      }
      // 处理配置查询
      if (msg.tip === 'get_config') {
        var configs = { enabledDragDownload: false, enabledContextMenu: false };
        if (callback) callback(configs);
        return;
      }
      // 处理规则更新
      if (msg.tip === 'updateRule') {
        if (callback) callback({ success: true });
        return;
      }
      // 默认成功响应
      if (callback) callback({ success: true });
    },
    onMessage: {
      _listeners: [],
      addListener: function(cb) { this._listeners.push(cb); },
      removeListener: function(cb) { var i = this._listeners.indexOf(cb); if (i >= 0) this._listeners.splice(i, 1); }
    }
  },
  downloads: {
    download: function(opts, callback) {
      console.log('[AIX-Shim] downloads.download:', opts.url);
      window.postMessage({ type: 'AIX_DOWNLOAD', url: opts.url, filename: opts.filename || 'download' }, '*');
      if (callback) callback(opts.url);
    }
  },
  i18n: {
    getMessage: function(key, substitutions) {
      var msgs = {
        'default_title': 'AIX Downloader',
        'description': 'AIX Smart Downloader',
        'supportedBy': 'Supported by $1',
        'download': 'Download',
        'cancel': 'Cancel',
        'settings': 'Settings',
        'video': 'Video',
        'image': 'Image',
        'audio': 'Audio',
        'document': 'Document',
        'all': 'All',
        'clear': 'Clear',
        'confirm': 'Confirm',
        'close': 'Close',
        'save': 'Save',
        'loading': 'Loading...',
        'noResources': 'No resources found',
        'selectAll': 'Select All',
        'deselectAll': 'Deselect All',
        'downloadSelected': 'Download Selected',
        'openDownloadFolder': 'Open Download Folder',
        'searchPlaceholder': 'Search...',
        'sortByName': 'Sort by Name',
        'sortBySize': 'Sort by Size',
        'sortByType': 'Sort by Type',
        'size': 'Size',
        'type': 'Type',
        'url': 'URL',
        'copyUrl': 'Copy URL',
        'preview': 'Preview',
        'delete': 'Delete',
        'retry': 'Retry',
        'downloading': 'Downloading...',
        'completed': 'Completed',
        'failed': 'Failed',
        'paused': 'Paused',
        'queue': 'Queue',
        'history': 'History',
        'resourcesFound': 'Resources Found',
        'scanning': 'Scanning...',
        'filter': 'Filter',
        'sort': 'Sort',
        'options': 'Options',
        'about': 'About',
        'feedback': 'Feedback',
        'donate': 'Donate',
        'rate': 'Rate',
        'share': 'Share',
        'website': 'Website',
        'privacy': 'Privacy Policy',
        'terms': 'Terms of Service',
        'changelog': 'Changelog',
        'restoreDefaults': 'Restore Defaults',
        'exportSettings': 'Export Settings',
        'importSettings': 'Import Settings',
        'language': 'Language',
        'theme': 'Theme',
        'dark': 'Dark',
        'light': 'Light',
        'auto': 'Auto',
        'enabled': 'Enabled',
        'disabled': 'Disabled',
        'yes': 'Yes',
        'no': 'No',
        'ok': 'OK',
        'apply': 'Apply',
        'reset': 'Reset',
        'enableDragDownload': 'Enable Drag Download',
        'enableContextMenu': 'Enable Context Menu',
        'enableFloatingButton': 'Enable Floating Button',
        'enableNotification': 'Enable Notification',
        'enableAutoDownload': 'Enable Auto Download',
        'enableBatchDownload': 'Enable Batch Download',
        'enableVideoDetection': 'Enable Video Detection',
        'enableImageDetection': 'Enable Image Detection',
        'enableAudioDetection': 'Enable Audio Detection',
        'enableDocumentDetection': 'Enable Document Detection',
        'maxConcurrentDownloads': 'Max Concurrent Downloads',
        'downloadPath': 'Download Path',
        'customFilename': 'Custom Filename Pattern',
        'conflictAction': 'Conflict Action',
        'overwrite': 'Overwrite',
        'rename': 'Rename',
        'skip': 'Skip',
        'ask': 'Ask',
        'proxySettings': 'Proxy Settings',
        'useSystemProxy': 'Use System Proxy',
        'customProxy': 'Custom Proxy',
        'noProxy': 'No Proxy',
        'proxyHost': 'Proxy Host',
        'proxyPort': 'Proxy Port',
        'proxyUsername': 'Proxy Username',
        'proxyPassword': 'Proxy Password',
        'testProxy': 'Test Proxy',
        'connectionTimeout': 'Connection Timeout',
        'retryCount': 'Retry Count',
        'retryDelay': 'Retry Delay',
        'speedLimit': 'Speed Limit',
        'unlimited': 'Unlimited',
        'bytesPerSecond': 'bytes/s',
        'aboutDescription': 'AIX Downloader is a powerful download manager extension.',
        'version': 'Version',
        'author': 'Author',
        'license': 'License',
        'thirdPartyLicenses': 'Third Party Licenses',
        'contributors': 'Contributors',
        'reportBug': 'Report Bug',
        'requestFeature': 'Request Feature',
        'sourceCode': 'Source Code',
        'documentation': 'Documentation',
        'tutorials': 'Tutorials',
        'faq': 'FAQ',
        'community': 'Community',
        'blog': 'Blog',
        'news': 'News',
        'updates': 'Updates',
        'checkForUpdates': 'Check for Updates',
        'updateAvailable': 'Update Available',
        'upToDate': 'Up to Date',
        'installUpdate': 'Install Update',
        'releaseNotes': 'Release Notes',
        'betaChannel': 'Beta Channel',
        'stableChannel': 'Stable Channel'      
      };
      var msg = msgs[key] || key;
      if (substitutions) {
        for (var i = 0; i < substitutions.length; i++) {
          msg = msg.replace('$' + (i + 1), substitutions[i]);
        }
      }
      return msg;
    },
    getUILanguage: function() { return 'en'; }
  },
  storage: {
    local: {
      _data: {},
      get: function(keys, callback) {
        var result = {};
        if (keys === null || keys === undefined) {
          result = JSON.parse(JSON.stringify(this._data));
        } else if (typeof keys === 'string') {
          result = this._data[keys] !== undefined ? { [keys]: this._data[keys] } : {};
        } else if (Array.isArray(keys)) {
          keys.forEach(function(k) { if (this._data[k] !== undefined) result[k] = this._data[k]; }.bind(this));
        } else if (typeof keys === 'object') {
          for (var k in keys) {
            result[k] = this._data[k] !== undefined ? this._data[k] : keys[k];
          }
        }
        if (callback) callback(result);
        return Promise.resolve(result);
      },
      set: function(items, callback) {
        for (var k in items) { this._data[k] = items[k]; }
        if (callback) callback();
        return Promise.resolve();
      },
      remove: function(keys, callback) {
        if (typeof keys === 'string') { delete this._data[keys]; }
        else if (Array.isArray(keys)) { keys.forEach(function(k) { delete this._data[k]; }.bind(this)); }
        if (callback) callback();
        return Promise.resolve();
      },
      clear: function(callback) {
        this._data = {};
        if (callback) callback();
        return Promise.resolve();
      }
    }
  }
};
console.log('[AIX-Shim] Chrome API shim installed');
`;

  // 读取所有文件
  var cssContent = '', contentJs = '';
  try { cssContent = fs.readFileSync(contentCssPath, 'utf-8'); } catch(err) { console.error('读取 content.css 失败:', err.message); }
  try { contentJs = fs.readFileSync(contentJsPath, 'utf-8'); } catch(err) { console.error('读取 content.js 失败:', err.message); }

  // === 注入方式：分步独立注入，每步加诊断日志 ===

  // 诊断步骤：先注入极简测试脚本
  mainWindow.webContents.executeJavaScript('console.log("[DIAG] Before inject.js")');

  // 注入 hls.js（视频流播放库，解决音视频分离存储的无声问题）
  try {
    const hlsJsPath = path.join(__dirname, 'node_modules', 'hls.js', 'dist', 'hls.min.js');
    const hlsJs = fs.readFileSync(hlsJsPath, 'utf-8');
    mainWindow.webContents.executeJavaScript(hlsJs).then(function() {
      console.log('[Main] hls.js 注入成功, 大小:', hlsJs.length, 'bytes');
    }).catch(function(err) {
      console.error('[Main] hls.js 注入失败:', err.message);
    });
  } catch(err) {
    console.error('[Main] 读取 hls.js 失败:', err.message);
  }

  // 第一步：注入模块化脚本 (共享模块 + polyfills + 功能模块 + 捆绑脚本)
  console.log('[Main] 开始注入模块化脚本, 总大小:', injectCode.length, 'bytes');
  mainWindow.webContents.executeJavaScript(injectCode)
    .then(() => {
      console.log('[Main] 模块化脚本注入成功');
      mainWindow.webContents.executeJavaScript('console.log("[DIAG] After modular inject")');
    })
    .catch(err => console.error('[Main] 模块化脚本注入失败:', err));

  // 第二步：注入 AIX shim + content.js + bridge（在 inject.js 之后异步追加）
  if (contentJs) {
    var wrappedJs = 'try { (function(){\n' + contentJs + '\n})(); } catch(e) { console.error("[AIX] content.js runtime error:", e.message, e.stack); }';

    var downloadBridge = `
window.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'AIX_DOWNLOAD' && event.data.url) {
    console.log('[AIX-Bridge] Download request:', event.data.url);
    if (window.__DYLIVE_API__ && window.__DYLIVE_API__.downloadResource) {
      var filename = event.data.filename || 'download.mp4';
      filename = filename.replace(/[<>:"/\\\\\\\\|?*]/g, '_');
      window.__DYLIVE_API__.downloadResource(event.data.url, filename).then(function(result) {
        console.log('[AIX-Bridge] Download result:', result);
      });
    }
  }
});
console.log('[AIX-Bridge] Download bridge installed');
`;

    if (cssContent) mainWindow.webContents.insertCSS(cssContent);

    console.log('[Main] 开始注入 AIX shim');
    mainWindow.webContents.executeJavaScript(chromeShim)
      .then(() => { console.log('[Main] AIX shim 注入成功, 开始注入 content.js'); })
      .then(() => mainWindow.webContents.executeJavaScript(wrappedJs))
      .then(() => { console.log('[Main] content.js 注入成功, 开始注入 bridge'); })
      .then(() => mainWindow.webContents.executeJavaScript(downloadBridge))
      .then(() => console.log('[Main] AIX bridge 注入成功'))
      .catch(err => console.error('[Main] AIX 注入失败:', err));
  }
}

// ============================================================
// IPC: 资源嗅探（从页面获取资源列表）
// ============================================================
ipcMain.handle('get-sniffed-resources', async (event, filter) => {
  if (!mainWindow) return [];
  try {
    var filterJs = filter ? JSON.stringify(filter) : 'null';
    return await mainWindow.webContents.executeJavaScript(
      '(function() { return window.__dylive_getSniffedResources(' + filterJs + ') || []; })()'
    );
  } catch(err) {
    console.error('[Main] get-sniffed-resources 失败:', err.message);
    return [];
  }
});

ipcMain.handle('clear-sniffed-resources', async () => {
  if (!mainWindow) return;
  try {
    await mainWindow.webContents.executeJavaScript(
      '(function() { window.__dylive_clearSniffedResources && window.__dylive_clearSniffedResources(); })()'
    );
  } catch(err) {
    console.error('[Main] clear-sniffed-resources 失败:', err.message);
  }
});

// ============================================================
// 应用生命周期
// ============================================================

app.whenReady().then(() => {
  // 接管 bytedance:// 协议，静默返回空响应
  protocol.handle('bytedance', (request) => {
    return new Response('', { status: 204, headers: { 'content-type': 'text/plain' } });
  });

  // dylive-video:// 视频代理 — 自定义协议绕过下载判定，补 Referer/头实现秒播
  protocol.handle('dylive-video', (request) => {
    const raw = decodeURIComponent(request.url.slice('dylive-video://'.length));

    // 防盗链：Douyin CDN 校验 Referer
    const reqHeaders = new Headers();
    reqHeaders.set('Referer', 'https://www.douyin.com/');

    return net.fetch(raw, { headers: reqHeaders }).then(function(response) {
      // 用 get() 按需取头，避免 forEach/entries 锁定 response.body 流
      var headerNames = [
        'content-type', 'content-length', 'accept-ranges', 'content-range',
        'cache-control', 'etag', 'last-modified', 'expires', 'date',
        'content-encoding', 'transfer-encoding', 'connection', 'server'
      ];
      var h = new Headers();
      for (var i = 0; i < headerNames.length; i++) {
        var val = response.headers.get(headerNames[i]);
        if (val !== null) h.set(headerNames[i], val);
      }

      // 修正 Content-Type：CDN 可能返回 octet-stream
      var ct = h.get('content-type');
      if (!ct || !ct.startsWith('video/')) {
        var lo = raw.toLowerCase();
        if (/\.mp4(\?|$)/.test(lo)) ct = 'video/mp4';
        else if (/\.webm(\?|$)/.test(lo)) ct = 'video/webm';
        else ct = 'video/mp4';
        h.set('Content-Type', ct);
      }

      // 强制必备头：Accept-Ranges 保证拖拽进度条，Content-Disposition 兜底防下载
      h.set('Accept-Ranges', 'bytes');
      h.set('Content-Disposition', 'inline');

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: h
      });
    }).catch(function(err) {
      console.error('[dylive-video] proxy error:', err.message);
      return new Response('', { status: 502 });
    });
  });

  buildMenu();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
