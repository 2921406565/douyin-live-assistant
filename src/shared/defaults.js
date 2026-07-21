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