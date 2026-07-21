// P2-12: ResourcePanel 内联 HTML 提取为独立文件
// build.js 会将此文件拼接在 resource-sniffer.js 之前
(function() {
  'use strict';
  var RPT = window.__ResourcePanelTemplate = window.__ResourcePanelTemplate || {};

  RPT.panelCSS = 'position:fixed;top:0;right:0;width:380px;height:100vh;background:#1a1a2e;z-index:99999;transform:translateX(100%);transition:transform .3s ease;display:flex;flex-direction:column;font-family:"Microsoft YaHei",sans-serif;font-size:13px;color:#e0e0e0;box-shadow:-2px 0 12px rgba(0,0,0,.5)';
  RPT.maskCSS = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.3);z-index:99998;display:none';
  RPT.headerCSS = 'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #333;background:#16213e;flex-shrink:0';
  RPT.toolbarCSS = 'display:flex;align-items:center;gap:8px;padding:8px 16px;border-bottom:1px solid #2a2a4a;flex-wrap:wrap;flex-shrink:0';
  RPT.listCSS = 'flex:1;overflow-y:auto;padding:0 16px';
  RPT.footerCSS = 'display:flex;flex-direction:column;gap:6px;padding:10px 16px;border-top:1px solid #333;background:#16213e;flex-shrink:0';

  RPT.typeOptions = '<option value="all">全部</option><option value="image">图片</option><option value="video">视频</option><option value="audio">音频</option><option value="document">文档</option>';
  RPT.sortOptions = '<option value="time">时间</option><option value="name">名称</option><option value="size">大小</option><option value="type">类型</option>';

  RPT.footerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between">' +
    '<span id="dylive-rs-count" style="font-size:12px;color:#999">已选 0 项</span>' +
    '<div style="display:flex;align-items:center;gap:8px">' +
    '<label style="font-size:11px;color:#999;cursor:pointer"><input type="checkbox" id="dylive-rs-select-all" style="vertical-align:middle;cursor:pointer"> 全选</label>' +
    '<button id="dylive-rs-batch-dl" style="background:#fe2c55;color:#fff;border:none;border-radius:4px;padding:6px 16px;font-size:13px;cursor:pointer;opacity:.5" disabled>批量下载</button>' +
    '</div></div>' +
    '<div style="display:flex;align-items:center;gap:6px">' +
    '<span style="font-size:11px;color:#888">下载目录:</span>' +
    '<span id="dylive-rs-dldir" style="font-size:11px;color:#ccc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1" title="">加载中...</span>' +
    '<button id="dylive-rs-chdir" style="background:#444;color:#ccc;border:none;border-radius:3px;padding:2px 8px;font-size:11px;cursor:pointer">更改</button>' +
    '</div>';

  RPT.btnStyle = { basic: 'background:#444;color:#ccc;border:none;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer' };
  RPT.selectStyle = 'background:#2a2a4a;color:#e0e0e0;border:1px solid #444;border-radius:4px;padding:4px 8px;font-size:12px;cursor:pointer';
})();
