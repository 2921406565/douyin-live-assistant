// douyin-live-assistant - 集中常量配置
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.CONFIG = {
  // 视频 MIME 类型映射
  VIDEO_MIME_MAP: {
    mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
    flv: 'video/x-flv', mkv: 'video/x-matroska'
  },

  // 视频扩展名正则
  VIDEO_EXT_REGEX: /\.(mp4|webm|mov|flv|mkv)(\?|$)/,

  // 退出直播间关键词
  EXIT_KEYWORDS: ['退出直播间', '退出'],

  // 直播页面判断
  LIVE_PAGE_PATTERNS: {
    hostnames: ['live.douyin.com'],
    pathnames: ['/follow/live/', '/root/live/']
  },

  // 净字按钮 CSS 选择器列表
  CLEAN_MODE_SELECTORS: [
    '.left-navigator a[href="/"]',
    '.left-navigator a[href*="recommend"]',
    '.left-navigator a[href*="follow"]:not([href*="live"])',
    '.left-navigator a[href*="friend"]',
    '.left-navigator a[href*="user"]',
    '.left-navigator a[href*="live"]',
    '.left-navigator a[href*="vs"]',
    '.left-navigator a[href*="series"]',
    '.left-navigator a[href*="microgame"]',
    '.left-navigator a[href*="ai"]',
    '.left-navigator li:has(>a[href="/"])',
    '.left-navigator li:has(>a[href*="recommend"])',
    '.left-navigator li:has(>a[href*="follow"]:not([href*="live"]))',
    '.left-navigator li:has(>a[href*="friend"])',
    '.left-navigator li:has(>a[href*="user"])',
    '.left-navigator li:has(>a[href*="live"])',
    '.left-navigator li:has(>a[href*="vs"])',
    '.left-navigator li:has(>a[href*="series"])',
    '.left-navigator li:has(>a[href*="microgame"])',
    '.left-navigator li:has(>a[href*="ai"])',
    '#douyin-header span[title*="客户端"]',
    '#douyin-header span[title*="钻石"]',
    '#douyin-header span[title*="快捷"]',
    '#douyin-header .notify-icon',
    '#douyin-header .message-icon',
    '#douyin-header span[title*="投稿"]',
    '#douyin-header span[title*="壁纸"]',
    '#douyin-header pace-island[id^="island"] > div[class]:not([data-click]):has(div[data-e2e="something-button"])',
    '.search-bar,.search-container,#search-input,[class*="searchSuggest"],.searchSuggestContainer,.search-hotspot,#search-content-area .search-header',
    '[class*="login-modal"],[class*="loginModal"],[class*="login-mask"],.login-mask,.login-modal-wrap',
    '#douyin-right-container pace-island[id^="island"] > div[class]:has(div[data-e2e="something-button"])',
  ],
};