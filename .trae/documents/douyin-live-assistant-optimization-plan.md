# 抖音直播助手 v3.0.0 — 全面优化实施方案

## Context

当前项目功能齐全但代码质量存在以下核心问题：
1. **inject.js 17,648 行**单体文件，包含 polyfills、捆绑脚本、UI 按钮、资源嗅探器、福袋逻辑
2. **extension/content.js 与 inject.js 大量重复**（DEFAULTS、CSS_BLOCK_MAP、MessageFilter、LuckyBag、Keyboard 等）
3. **`__dylive_switchRoom` 未定义**但 main.js 中调用
4. **settingsCache 仅 4 个键**，DEFAULTS 有 70+ 键，菜单同步不完整
5. **垃圾文件**未清理（backup/diag 文件）
6. **资源嗅探器未集成**到 Electron（extension/resource-sniffer.js 未被注入）
7. **CSS 选择器硬编码**散布各处

## 目标

- 模块化拆分 inject.js，提升可维护性
- 消除 extension 与 inject.js 的代码重复
- 修复所有已知 bug
- 集成资源嗅探到 Electron
- 保持现有功能完整不变

## 新文件结构

```
douyin-live-assistant/
├── src/
│   ├── shared/
│   │   ├── defaults.js          # 单一 DEFAULTS 配置（70+ 键）
│   │   ├── config.js            # CSS 选择器 / 常量集中管理
│   │   ├── css-blocks.js        # CssBlocks + CSS_BLOCK_MAP
│   │   ├── resource-types.js    # TYPE_MAP + MIME_MAP + URL_TYPE_PATTERNS
│   │   ├── message-filter.js    # MessageFilter 模块
│   │   ├── lucky-bag.js         # 福袋自动抢夺（MutationObserver 方式）
│   │   ├── keyboard-shortcuts.js # 键盘快捷键系统
│   │   └── utils.js             # addStyle, removeStyle, LockFunction, debounce, onReady, 页面判断等
│   │
│   ├── inject/
│   │   ├── polyfills.js         # GM_* + DOMUtils + Utils + pops + Qmsg 全局 polyfills
│   │   ├── floating-buttons.js  # 齿轮按钮 + 净字按钮 + 下载按钮
│   │   ├── resource-sniffer.js  # ResourceSniffer 模块（从 inject.js L16343 提取）
│   │   ├── resource-panel.js    # ResourcePanel UI（从 inject.js 提取）
│   │   └── index.js             # 注入入口：import 所有模块，串联初始化
│   │
│   ├── extension/
│   │   ├── storage-bridge.js    # chrome.storage.local 桥接（引用 shared/defaults）
│   │   ├── dom-observer.js      # 统一 MutationObserver + rAF 批处理
│   │   ├── content-entry.js     # extension content.js 入口（引用 shared 模块）
│   │   └── popup-entry.js       # extension popup.js 入口（引用 shared/defaults）
│   │
│   └── electron/
│       ├── menu-config.js       # 菜单配置驱动（替代硬编码 buildMenu）
│       ├── settings-cache.js    # 完整 settingsCache（70+ 键）
│       └── aix-shim.js          # AIX Chrome API shim（从 main.js 模板字符串迁出）
│
├── vendor/
│   └── tampermonkey-bundle.js   # 原 inject.js L884-L16339 的捆绑脚本（完整保留）
│
├── dist/                        # 构建输出
│   ├── inject.js                # Electron 注入脚本
│   ├── extension-content.js     # 扩展 content script
│   └── extension-popup.js       # 扩展 popup
│
├── extension/                   # 保持 Chrome 扩展结构
│   ├── content.js               # → 改为 dist/extension-content.js 副本
│   ├── popup.js                 # → 改为 dist/extension-popup.js 副本
│   ├── resource-sniffer.js      # → 改为 dist/extension-resource-sniffer.js 副本
│   └── ...其他文件不变
│
├── main.js                      # 修改注入流程
└── preload.js                   # 增加资源嗅探 IPC API
```

## 实施步骤

### 第 1 步：清理 + 创建目录 + 安装依赖

**操作：**
1. 删除垃圾文件：`inject.js.backup`, `inject.js.backup-v3.0.0`, `mse_diag_*.json`
2. 创建目录：`src/shared/`, `src/inject/`, `src/extension/`, `src/electron/`, `vendor/`, `dist/`
3. 安装 esbuild：`npm install --save-dev esbuild`
4. 在 package.json 添加构建脚本

**验证：** `npm start` 功能正常（未改变任何逻辑）

---

### 第 2 步：创建共享模块

创建 `src/shared/` 下的 8 个文件，从现有代码中提取，不修改逻辑：

**2.1 `src/shared/defaults.js`** — 从 extension/content.js L184-L275 提取 DEFAULTS（最完整版本），导出为 ES module

**2.2 `src/shared/config.js`** — 集中常量：
- VIDEO_MIME_MAP（mp4→video/mp4 等）
- VIDEO_EXT_REGEX（视频扩展名正则）
- EXIT_KEYWORDS（退出直播间关键词）
- CLEAN_MODE_SELECTORS（净字按钮 CSS 选择器数组）
- LIVE_PAGE_PATTERNS（直播页判断）

**2.3 `src/shared/css-blocks.js`** — 从 extension/content.js L391-L419 提取，CssBlocks + CSS_BLOCK_MAP

**2.4 `src/shared/resource-types.js`** — 从 inject.js L16348-L16375 提取，TYPE_MAP、MIME_MAP、URL_TYPE_PATTERNS

**2.5 `src/shared/utils.js`** — 通用工具函数：
- `addStyle(id, css)` / `removeStyle(id)`
- `debounce(fn, wait)` / `LockFunction(fn, interval)`
- `onReady(cb)` / `isLivePage()` / `isDouyinPage()` / `isVideoFeedPage()`
- `watchRouteChange(callback)`

**2.6 `src/shared/message-filter.js`** — 从 extension/content.js L488-L511 提取，接收 `getConfig(key)` 函数参数

**2.7 `src/shared/lucky-bag.js`** — 从 extension/content.js L614-L640 提取，MutationObserver 方式（更优）

**2.8 `src/shared/keyboard-shortcuts.js`** — 从 extension/content.js L750-L900 提取

**验证：** 导出内容与原始代码一致

---

### 第 3 步：拆分 inject.js

**3.1 创建 `vendor/tampermonkey-bundle.js`**
- 将 inject.js L884-L16339 完整复制（IIFE 包裹的捆绑脚本）
- 不做任何修改，保持原样

**3.2 创建 `src/inject/polyfills.js`**
- 将 inject.js L1-L883 的 polyfills 复制过来
- 保持全局副作用：`window.GM_*`, `window.DOMUtils`, `window.Utils`, `window.pops`, `window.Qmsg`
- 末尾导出：`export { DOMUtils, Utils, pops, Qmsg }`

**3.3 创建 `src/inject/floating-buttons.js`**
- 从 inject.js L16182-L16337 提取三个按钮
- `createGearButton()` — 齿轮按钮，点击打开设置面板
- `createCleanButton()` — 净字按钮，一键净化（使用 src/shared/config.js 的选择器）
- `createDownloadButton()` — 下载按钮，点击打开资源面板

**3.4 创建 `src/inject/resource-sniffer.js`**
- 从 inject.js L16343-L17000+ 提取 ResourceSniffer 模块
- 引用 `src/shared/resource-types.js` 的 TYPE_MAP、MIME_MAP、URL_TYPE_PATTERNS
- 导出 `ResourceSniffer` 对象

**3.5 创建 `src/inject/index.js`** — 注入入口：
```js
import './polyfills.js';  // 设置全局 window.GM_*, DOMUtils, Utils, pops, Qmsg
import { createGearButton, createCleanButton, createDownloadButton } from './floating-buttons.js';
import { initLuckyBag } from '../shared/lucky-bag.js';
import { initKeyboardShortcuts } from '../shared/keyboard-shortcuts.js';
import { initMessageFilter } from '../shared/message-filter.js';
import { DEFAULTS } from '../shared/defaults.js';

(function() {
  "use strict";
  console.log('[DIAG] inject.js 开始执行');
  window.__DIAG_START__ = Date.now();

  // 存储适配：Electron 使用 localStorage
  const storage = {
    get(key) { try { const v = localStorage.getItem('gm_' + key); return v !== null ? JSON.parse(v) : DEFAULTS[key]; } catch(e) { return DEFAULTS[key]; } },
    set(key, value) { try { localStorage.setItem('gm_' + key, JSON.stringify(value)); } catch(e) {} }
  };

  // 初始化所有功能
  createGearButton();
  createCleanButton();
  createDownloadButton();
  initLuckyBag(storage.get, storage.set);
  initKeyboardShortcuts(storage.get);
  initMessageFilter(storage.get);
})();
```

**验证：** `npm run build:inject` 生成 `dist/inject.js`，大小与原来接近

---

### 第 4 步：修改 main.js 注入流程

**4.1 修改 `injectMainScript()`**
- 将读取 `inject.js` 改为读取 `dist/inject.js`
- 增加读取 `vendor/tampermonkey-bundle.js` 并在 inject.js 之后注入
- 注入顺序：hls.js → dist/inject.js → vendor/tampermonkey-bundle.js → AIX shim + content.js + bridge

**4.2 创建 `src/electron/aix-shim.js`**
- 将 main.js L625-L846 的 chromeShim 模板字符串移出为独立文件
- main.js 改为：`const chromeShim = fs.readFileSync(path.join(__dirname, 'src', 'electron', 'aix-shim.js'), 'utf-8');`

**4.3 创建 `src/electron/settings-cache.js`**
- 从 `src/shared/defaults.js` 导入 DEFAULTS
- 导出 `createSettingsCache()` 函数，返回完整 70+ 键的 cache 对象

**4.4 修改 main.js 的 settingsCache**
- 将原来 4 键的 settingsCache 改为完整 70+ 键

**4.5 创建 `src/electron/menu-config.js`**
- 菜单配置对象，包含所有菜单项定义
- 新增 `toggleAllFeatures` 排除的键列表

**4.6 修改 main.js 的 buildMenu()**
- 使用 menu-config.js 驱动菜单构建
- 自动从 settingsCache 读取 checkbox 状态

**4.7 修复 `__dylive_switchRoom`**
- 在 `src/inject/index.js` 中实现：
```js
window.__dylive_switchRoom = function() {
  const selectors = ['[class*="switch-room"]', '[class*="changeRoom"]', '[data-e2e="switch-room"]', 'button:has(span:contains("换一个"))', 'button:has(span:contains("切换"))', '[class*="switch"] button'];
  for (const sel of selectors) {
    try {
      const btn = document.querySelector(sel);
      if (btn) { btn.click(); return true; }
    } catch(e) {}
  }
  return false;
};
```

**验证：** `npm start` 正常启动，所有原有功能正常，菜单栏切换房间快捷键可用

---

### 第 5 步：重构 extension 消除重复

**5.1 创建 `src/extension/storage-bridge.js`**
- 引用 `src/shared/defaults.js` 的 DEFAULTS
- 实现 chrome.storage.local 桥接层

**5.2 创建 `src/extension/dom-observer.js`**
- 从 extension/content.js L41-L67 提取
- 单 MutationObserver + rAF 批处理

**5.3 创建 `src/extension/content-entry.js`**
- 引用 shared 模块：DEFAULTS, CssBlocks, CSS_BLOCK_MAP, MessageFilter, lucky-bag, keyboard-shortcuts, utils
- 引用 extension 模块：storage-bridge, dom-observer
- 保留 extension/content.js 的 bytedance 拦截、退出按钮劫持、Webpack Hook、Decoder Hook 等特有逻辑
- 其余屏蔽/过滤/快捷键功能使用 shared 模块

**5.4 创建 `src/extension/popup-entry.js`**
- 引用 `src/shared/defaults.js` 的 DEFAULTS
- 保留 extension/popup.js 的渲染和事件绑定逻辑

**5.5 更新构建脚本**
- 添加 `build:extension` 脚本
- 构建产物输出到 `dist/extension-content.js`, `dist/extension-popup.js`
- 构建后复制到 `extension/` 目录覆盖原文件

**验证：** Chrome 扩展加载后功能与重构前一致

---

### 第 6 步：集成资源嗅探到 Electron

**6.1 在 `src/inject/index.js` 中集成**
- 导入 `ResourceSniffer` 并初始化
- 资源嗅探的 XHR/Fetch 拦截和 DOM 扫描自动启动

**6.2 在 preload.js 中增加 API**
- `getSniffedResources(filter)` — 获取嗅探到的资源列表
- `clearSniffedResources()` — 清空资源列表
- `downloadResource(url, filename)` — 单个下载（已有）
- `batchDownloadResources(items, dir)` — 批量下载（已有）

**6.3 在 main.js 中增加 IPC handler**
- `get-sniffed-resources` — 从渲染进程获取资源列表
- 或者直接通过 preload bridge 在渲染进程中访问

**验证：** 点击下载按钮，资源嗅探面板正常显示资源列表

---

### 第 7 步：最终验证

1. `npm run build:all` — 构建成功
2. `npm start` — Electron 应用正常启动
3. 直播净化功能正常（齿轮按钮 + 净字按钮）
4. 自动抢福袋功能正常
5. 资源嗅探面板正常
6. 消息过滤正常
7. 键盘快捷键正常
8. 菜单栏配置完整（70+ 键同步）
9. 切换直播间快捷键正常
10. Chrome 扩展加载正常（extension/ 目录）

## 修复的 Bug 清单

| Bug | 修复方式 |
|-----|---------|
| `__dylive_switchRoom` 未定义 | 在 `src/inject/index.js` 中实现 |
| settingsCache 只有 4 键 | 改为完整 70+ 键初始化 |
| 资源嗅探器未集成到 Electron | 在 `src/inject/index.js` 中导入并初始化 |
| 垃圾文件未清理 | 删除 backup 和 diag 文件 |
| extension 与 inject.js 代码重复 | 共享模块消除重复 |

## 关键文件改动汇总

| 文件 | 改动类型 | 说明 |
|------|---------|------|
| `inject.js` | 删除 | 拆分为 src/ 下多个模块 |
| `main.js` | 修改 | 注入流程、settingsCache、菜单构建 |
| `preload.js` | 修改 | 增加资源嗅探 IPC API |
| `extension/content.js` | 替换 | 构建产物覆盖 |
| `extension/popup.js` | 替换 | 构建产物覆盖 |
| `extension/resource-sniffer.js` | 替换 | 构建产物覆盖 |
| `package.json` | 修改 | 增加 esbuild 依赖和构建脚本 |

## 不修改的文件

- `aixdownloader/` — 全部保持不变
- `extension/popup.html` — 保持不变
- `extension/popup.css` — 保持不变
- `extension/manifest.json` — 保持不变
- `extension/background.js` — 保持不变
- `output/` — 打包产物，保持不变
- `vendor/tampermonkey-bundle.js` — 原捆绑脚本，完整保留不变