// douyin-live-assistant - preload.js v4.0.0
// 第四阶段：模块化重构 + 资源嗅探 API
const { contextBridge, ipcRenderer } = require('electron');

const PREFIX = 'dylive-lite';

contextBridge.exposeInMainWorld('__DYLIVE_API__', {
  // ====== 原有 API ======
  getConfig(key) {
    try {
      const raw = localStorage.getItem(`${PREFIX}:${key}`);
      if (raw === null) return undefined;
      return JSON.parse(raw);
    } catch {
      return localStorage.getItem(`${PREFIX}:${key}`);
    }
  },

  setConfig(key, value) {
    localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
  },

  sendShortcut(action) {
    ipcRenderer.send('live-shortcut', action);
  },

  // ====== 菜单桥接 API ======
  /**
   * onMenuToggle(callback) — 监听主进程菜单 checkbox 变化
   * callback 参数: { key: string, value: boolean|string }
   */
  onMenuToggle(callback) {
    ipcRenderer.on('menu-toggle', (event, data) => {
      callback(data);
    });
  },

  /**
   * onMenuAction(callback) — 监听主进程菜单动作（导出/导入/编辑规则/背景色等）
   * callback 参数: { key: string, ... }
   */
  onMenuAction(callback) {
    ipcRenderer.on('menu-action', (event, data) => {
      callback(data);
    });
  },

  /**
   * syncSettingsToMenu(settings) — 将渲染进程设置同步到主进程菜单
   * settings: { key1: value1, key2: value2, ... }
   */
  syncSettingsToMenu(settings) {
    ipcRenderer.send('menu-sync', settings);
  },

  // ====== 配置导入导出 API ======
  /**
   * exportConfig(settings) — 导出配置到 JSON 文件
   * settings: 完整的设置对象
   */
  async exportConfig(settings) {
    const filePath = await ipcRenderer.invoke('export-config');
    if (!filePath) return { canceled: true };
    // 主进程只返回了路径，渲染进程通过 executeJavaScript 写入
    // 这里的 settings 将作为返回值由调用方处理
    return { filePath, settings };
  },

  /**
   * importConfigFromFile() — 从文件导入配置
   */
  async importConfigFromFile() {
    return await ipcRenderer.invoke('import-config-file');
  },

  /**
   * importConfigFromClipboard() — 从剪贴板导入配置
   */
  async importConfigFromClipboard() {
    return await ipcRenderer.invoke('import-config-clipboard');
  },

  /**
   * writeFile(path, content) — 通过主进程写入文件（用于导出）
   */
  async writeFile(filePath, content) {
    return await ipcRenderer.invoke('write-file', { filePath, content });
  },

  // ====== 资源下载 API ======
  /**
   * downloadResource(url, filename) — 下载单个资源
   */
  async downloadResource(url, filename) {
    return await ipcRenderer.invoke('download-resource', { url, filename });
  },

  /**
   * batchDownloadResources(items, downloadDir) — 批量下载资源
   * items: [{ url, filename }]
   */
  async batchDownloadResources(items, downloadDir) {
    return await ipcRenderer.invoke('batch-download-resources', { items, downloadDir });
  },

  /**
   * getDownloadsPath() — 获取系统默认下载目录
   */
  async getDownloadsPath() {
    return await ipcRenderer.invoke('get-downloads-path');
  },

  /**
   * selectDirectory() — 调用系统「选择文件夹」对话框
   * 返回 { path, canceled }
   */
  async selectDirectory() {
    return await ipcRenderer.invoke('select-directory');
  },

  /**
   * showSaveDialog(title, defaultPath, filters) — 调用系统「另存为」对话框
   * 返回 { filePath, canceled }
   */
  async showSaveDialog(title, defaultPath, filters) {
    return await ipcRenderer.invoke('show-save-dialog', { title, defaultPath, filters });
  },

  /**
   * previewVideo(url) — 标记视频 URL 为预览用途，绕过下载拦截
   */
  previewVideo(url) {
    ipcRenderer.send('preview-video', url);
  },

  /**
   * streamVideo(url, onProgress) — 主进程 16 线程并发下载，避免浏览器 CORS / 下载弹窗
   * onProgress(pct): pct 为 0~1 的浮点数
   * 返回 Uint8Array（可直接传入 new Blob([buffer], {type:'video/mp4'})）
   */
  streamVideo(url, onProgress) {
    return new Promise(function(resolve, reject) {
      var progressHandler = function(event, data) {
        if (onProgress && data && typeof data.percent === 'number') {
          onProgress(data.percent / 100);
        }
      };
      ipcRenderer.on('stream-video-progress', progressHandler);
      ipcRenderer.invoke('stream-video', url)
        .then(function(buffer) {
          ipcRenderer.removeListener('stream-video-progress', progressHandler);
          resolve(buffer);
        })
        .catch(function(err) {
          ipcRenderer.removeListener('stream-video-progress', progressHandler);
          reject(err);
        });
    });
  },

  // ====== 资源嗅探 API ======
  /**
   * getSniffedResources(filter) — 获取当前页面嗅探到的资源列表
   * filter: { type: 'video'|'image'|'audio'|'document'|undefined }
   */
  async getSniffedResources(filter) {
    return await ipcRenderer.invoke('get-sniffed-resources', filter);
  },

  /**
   * clearSniffedResources() — 清空资源列表
   */
  async clearSniffedResources() {
    return await ipcRenderer.invoke('clear-sniffed-resources');
  },

  /**
   * showResourcePanel(resources) — 通知显示资源面板
   */
  showResourcePanel(resources) {
    ipcRenderer.send('show-resource-panel', resources);
  },
});
