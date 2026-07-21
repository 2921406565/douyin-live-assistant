// douyin-live-assistant - Build Script
// 使用 Node.js 将模块化源文件拼接为最终输出文件
// 用法: node build.js

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const SHARED = path.join(SRC, 'shared');
const INJECT = path.join(SRC, 'inject');
const EXT = path.join(SRC, 'extension');
const VENDOR = path.join(ROOT, 'vendor');
const DIST = path.join(ROOT, 'dist');
const EXT_DIR = path.join(ROOT, 'extension');

// 确保 dist 目录存在
if (!fs.existsSync(DIST)) fs.mkdirSync(DIST, { recursive: true });

// ── P2-8: 拼接前校验 ──
var buildErrors = [];

// ── P3-16: 从 clean-mode.css 生成 css-blocks.js ──
function generateCssBlocks() {
  var cssPath = path.join(SHARED, 'clean-mode.css');
  var outPath = path.join(SHARED, 'css-blocks.js');
  if (!fs.existsSync(cssPath)) {
    console.warn('⚠️ clean-mode.css 不存在，跳过 css-blocks 生成');
    return;
  }
  var cssContent = fs.readFileSync(cssPath, 'utf-8');

  // 提取各 CSS 规则块：以 /* block_xxx */ 注释分隔
  var blocks = {};
  var currentBlock = null;
  var currentCss = '';
  var lines = cssContent.split(/\r?\n/);

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var commentMatch = line.match(/\/\*\s*(block_\w+|message_broadcast|bottom_area|vip_seats|user_level_icon|user_vip_icon|user_fans_icon|chatroom_all|gift_effects|yellow_car|exhibition_tooltip|danmaku|gifts_container)\s*\*\//);
    if (commentMatch) {
      if (currentBlock && currentCss.trim()) {
        blocks[currentBlock] = currentCss.replace(/\s+/g, ' ').trim();
      }
      currentBlock = commentMatch[1];
      currentCss = '';
      continue;
    }
    // 跳过本身就是注释的行（CSS 注释语法 /* ... */）
    if (/^\s*\/\*/.test(line) || /^\s*\*\//.test(line)) continue;
    // 跳过被注释掉的 CSS 规则
    if (/^\s*\/\*\s*[.#]/.test(line)) continue;
    if (currentBlock) {
      currentCss += line.replace(/\/\*.*?\*\//g, '').trim();
    }
  }
  if (currentBlock && currentCss.trim()) {
    blocks[currentBlock] = currentCss.replace(/\s+/g, ' ').trim();
  }

  // 生成 css-blocks.js
  var js = '// douyin-live-assistant - CSS Block Definitions\n';
  js += '// Auto-generated from clean-mode.css by build.js\n';
  js += 'window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};\n\n';
  js += 'window.__DYLIVE_SHARED__.CssBlocks = {\n';
  var keys = Object.keys(blocks);
  for (var k = 0; k < keys.length; k++) {
    js += "  " + keys[k] + ": '" + blocks[keys[k]].replace(/'/g, "\\'") + "',\n";
  }
  js += '};\n\n';
  js += 'window.__DYLIVE_SHARED__.CSS_BLOCK_MAP = {\n';
  var blockMap = {
    block_message_broadcast: "message_broadcast",
    block_bottom_area: "bottom_area",
    block_vip_seats: "vip_seats",
    block_user_level_icon: "user_level_icon",
    block_user_vip_icon: "user_vip_icon",
    block_user_fans_icon: "user_fans_icon",
    block_chatroom: "chatroom_all",
    block_gift_effects: "gift_effects",
    block_yellow_car: "yellow_car",
    block_exhibition_tooltip: "exhibition_tooltip",
    block_danmaku: "danmaku",
    block_gifts_container: "gifts_container",
  };
  var mapKeys = Object.keys(blockMap);
  for (var m = 0; m < mapKeys.length; m++) {
    js += '  ' + mapKeys[m] + ': "' + blockMap[mapKeys[m]] + '",\n';
  }
  js += '};\n';

  fs.writeFileSync(outPath, js, 'utf-8');
  console.log('✅ 从 clean-mode.css 生成 css-blocks.js');
}

// 构建前生成
generateCssBlocks();

function validateFile(filePath) {
  if (!fs.existsSync(filePath)) {
    buildErrors.push('文件不存在: ' + filePath);
    return false;
  }
  var content = readFile(filePath);
  if (!content || content.trim().length === 0) {
    buildErrors.push('文件为空: ' + filePath);
    return false;
  }
  // 基础语法检查：大括号平衡
  var braces = 0;
  for (var i = 0; i < content.length; i++) {
    if (content[i] === '{') braces++;
    else if (content[i] === '}') braces--;
  }
  if (braces !== 0) {
    buildErrors.push('大括号不平衡 (差值=' + braces + '): ' + filePath);
    return false;
  }
  return true;
}

function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch (e) {
    console.error('读取失败:', filePath, e.message);
    return '';
  }
}

function concat(files, outputPath, suffix) {
  var result = '';
  var missingCount = 0;
  files.forEach(function(f) {
    if (!validateFile(f)) {
      missingCount++;
      return;
    }
    var code = readFile(f);
    if (code) {
      result += '// === ' + path.basename(f) + ' ===\n' + code + '\n';
    }
  });
  if (missingCount > 0) {
    console.warn('⚠️ ' + outputPath + ': ' + missingCount + ' 个文件验证失败，已跳过');
  }
  if (suffix) result += suffix;
  fs.writeFileSync(outputPath, result, 'utf-8');
  console.log('✅ 生成:', outputPath, '(' + result.length + ' bytes)');
}

// ============================================================
// 1. Electron 注入脚本 (dist/inject.js)
// ============================================================
var electronFiles = [
  // 共享模块
  path.join(SHARED, 'defaults-layout.js'),
  path.join(SHARED, 'defaults-filter.js'),
  path.join(SHARED, 'defaults-shortcut.js'),
  path.join(SHARED, 'defaults-video.js'),
  path.join(SHARED, 'defaults.js'),
  path.join(SHARED, 'config.js'),
  path.join(SHARED, 'css-blocks.js'),
  path.join(SHARED, 'resource-types.js'),
  path.join(SHARED, 'utils.js'),
  path.join(SHARED, 'message-filter.js'),
  path.join(SHARED, 'lucky-bag.js'),
  path.join(SHARED, 'keyboard-shortcuts.js'),
  path.join(SHARED, 'webpack-hook.js'),
  // 注入模块
  path.join(INJECT, 'polyfills.js'),
  path.join(INJECT, 'floating-buttons.js'),
  path.join(INJECT, 'resource-panel-template.js'),
  path.join(INJECT, 'resource-sniffer.js'),
  path.join(INJECT, 'index.js'),
  // 捆绑脚本
  path.join(VENDOR, 'tampermonkey-bundle.js'),
];
concat(electronFiles, path.join(DIST, 'inject.js'));

// ============================================================
// 2. Extension Content Script (extension/content.js)
// ============================================================
var extContentFiles = [
  // 共享模块
  path.join(SHARED, 'defaults-layout.js'),
  path.join(SHARED, 'defaults-filter.js'),
  path.join(SHARED, 'defaults-shortcut.js'),
  path.join(SHARED, 'defaults-video.js'),
  path.join(SHARED, 'defaults.js'),
  path.join(SHARED, 'config.js'),
  path.join(SHARED, 'css-blocks.js'),
  path.join(SHARED, 'resource-types.js'),
  path.join(SHARED, 'utils.js'),
  path.join(SHARED, 'message-filter.js'),
  path.join(SHARED, 'lucky-bag.js'),
  path.join(SHARED, 'keyboard-shortcuts.js'),
  path.join(SHARED, 'webpack-hook.js'),
  // Extension 特有模块
  path.join(EXT, 'download-api.js'),
  path.join(EXT, 'storage-bridge.js'),
  path.join(EXT, 'dom-observer.js'),
  // Extension 入口
  path.join(EXT, 'content-entry.js'),
];
concat(extContentFiles, path.join(EXT_DIR, 'content.js'));

// ============================================================
// 3. Extension Popup Script (extension/popup.js)
// ============================================================
var extPopupFiles = [
  path.join(SHARED, 'defaults-layout.js'),
  path.join(SHARED, 'defaults-filter.js'),
  path.join(SHARED, 'defaults-shortcut.js'),
  path.join(SHARED, 'defaults-video.js'),
  path.join(SHARED, 'defaults.js'),
  path.join(EXT, 'popup-entry.js'),
];
concat(extPopupFiles, path.join(EXT_DIR, 'popup.js'));

// ============================================================
// 4. Extension Resource Sniffer (extension/resource-sniffer.js)
// ============================================================
var extRsFiles = [
  path.join(SHARED, 'resource-types.js'),
  path.join(INJECT, 'resource-panel-template.js'),
  path.join(INJECT, 'resource-sniffer.js'),
];
concat(extRsFiles, path.join(EXT_DIR, 'resource-sniffer.js'));

if (buildErrors.length > 0) {
  console.warn('\n⚠️ 校验发现 ' + buildErrors.length + ' 个问题:');
  buildErrors.forEach(function(e) { console.warn('  - ' + e); });
  process.exit(1);
} else {
  console.log('\n✅ 所有文件校验通过');
}
console.log('\n🎉 构建完成！');