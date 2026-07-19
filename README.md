[README.md](https://github.com/user-attachments/files/30166120/README.md)
# 抖音直播助手 (Douyin Live Assistant)

基于 Electron 的抖音全站浏览增强工具，集成直播净化、自动抢福袋、资源嗅探下载等功能。

## 功能

- **直播净化** — 一键屏蔽礼物特效、弹幕、底部消息广播等干扰元素
- **自动抢福袋** — 实时监测并自动参与直播间福袋（菜单栏开关，实时生效）
- **资源嗅探** — XHR/Fetch/DOM 多维度采集视频/图片/音频，支持 m3u8 优先
- **视频预览** — 主进程 16 线程并发下载，绕过 Chromium 网络栈（无下载弹窗）
- **AIX Downloader 集成** — React Fiber 遍历提取完整视频元数据、SSR 数据解析
- **消息过滤** — 按类型/关键词/正则过滤聊天室消息
- **快捷键** — 全局快捷键控制窗口大小、刷新、切换直播间
- **配置导入导出** — JSON 格式，支持文件/剪贴板

## 技术栈

- Electron 33 + Node.js
- hls.js（m3u8 音视频同步播放）
- 原生 http/https 多线程下载

## 快速开始

```bash
# 安装依赖
npm install

# 运行
npm start

# 打包为 exe 安装包
npm run build
```

## 项目结构

```
douyin-live-assistant/
├── main.js          # Electron 主进程（窗口、菜单、IPC、视频下载）
├── preload.js       # 预加载脚本（API 桥接）
├── inject.js        # 页面注入脚本（净化、福袋、嗅探、过滤）
├── extension/       # 内置资源嗅探扩展
├── aixdownloader/   # AIX Downloader 扩展（视频元数据提取）
└── package.json
```

## 使用说明

1. 启动后自动加载抖音网页版
2. 右下角齿轮按钮 → 打开设置面板（净化/屏蔽规则）
3. 右下角"净"按钮 → 一键净化模式
4. Ctrl+D → 打开资源嗅探面板
5. 顶部菜单栏「直播功能」→ 开关自动抢福袋

## 许可

GPL-3.0-only
