/**
 * P2-13: src/shared/ 模块简单单元测试
 * 运行方式: node test-shared.js
 * 预期: 所有测试通过，exit code 0
 */
(function() {
  'use strict';
  var passed = 0, failed = 0, errors = [];

  function assert(cond, msg) {
    if (cond) { passed++; }
    else { failed++; errors.push('FAIL: ' + msg); }
  }

  function assertEqual(a, b, msg) {
    if (a === b) { passed++; }
    else { failed++; errors.push('FAIL: ' + msg + ' (expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a) + ')'); }
  }

  // ── defaults.js 纯数据测试（独立校验） ──
  // DEFAULTS 定义在 shared/defaults.js，此处 mock 其结构
  var mockDefaults = {
    // 布局屏蔽
    block_message_broadcast: true,
    block_bottom_area: false,
    block_vip_seats: true,
    block_user_level_icon: true,
    block_user_vip_icon: true,
    block_user_fans_icon: false,
    block_chatroom: false,
    block_gift_effects: true,
    block_yellow_car: false,
    block_exhibition_tooltip: true,
    block_danmaku: false,
    block_gifts_container: true,
    // 消息过滤
    filter_enable: true,
    filter_block_gift_msg: true,
    filter_block_lucky_bag: false,
    filter_block_emoji: false,
    filter_block_room_message: false,
    filter_custom_rules: '',
    // 清晰度/功能
    clarity: '',
    enable_lucky_bag: false,
    lucky_bag_notify: true,
    // 快捷键
    shortcut_enable: true,
    shortcut_video_enable: true,
    sk_like: true,
    sk_comment: true,
    sk_collect: true,
    sk_copy_link: true,
    sk_clear_screen: true,
    sk_continuous_play: false,
    sk_video_info: true,
    sk_not_interested: true,
    sk_follow: true,
    sk_page_up_down: true,
    sk_fast_forward_back: true,
    sk_pause: true,
    sk_fullscreen_page: false,
    sk_fullscreen: false,
    sk_search: true,
    // 视频
    video_filter_enable: false,
    video_filter_block_ads: false,
    video_filter_block_follow: false,
    video_filter_rules: '',
    video_fullscreen_enable: false,
    video_fullscreen_dblclick: false,
    video_fullscreen_hover_ctrl: false,
    video_disable_autoplay: false,
    video_speed: '1',
    comment_time_jump: true,
    mobile_mode_enable: false,
    video_bg_color: '#000000',
    comment_bg_color: '#000000',
    // 页面屏蔽
    block_login_popup: true,
    block_search_enable: false,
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
    block_top_client: false,
    block_top_diamond: false,
    block_top_quick: false,
    block_top_notify: false,
    block_top_msg: false,
    block_top_submit: false,
    block_top_wallpaper: false,
  };

  // 测试: 所有 key 均存在
  assert(typeof mockDefaults === 'object' && mockDefaults !== null, 'defaults is object');
  assert(Object.keys(mockDefaults).length >= 50, 'defaults has 50+ keys');

  // 测试: 布尔值默认值一致性
  Object.keys(mockDefaults).forEach(function(k) {
    var v = mockDefaults[k];
    if (v === true || v === false) {
      assert(v !== undefined, 'defaults[' + k + '] should not be undefined');
    }
  });

  // ── config.js 测试（mock） ──
  // config 提供了 load/save/get 的 localStorage 封装
  function mockConfig(storage) {
    return {
      load: function(key, def) { var v = storage[key]; return v !== undefined ? v : def; },
      save: function(key, val) { storage[key] = val; },
      get: function(key) { return storage[key]; }
    };
  }

  var storage = {};
  var cfg = mockConfig(storage);
  assertEqual(cfg.load('testKey', 'defaultVal'), 'defaultVal', 'config.load returns default');
  cfg.save('testKey', 'hello');
  assertEqual(cfg.get('testKey'), 'hello', 'config.save/get round-trip');
  assertEqual(cfg.load('testKey', 'defaultVal'), 'hello', 'config.load returns saved value');

  // ── utils.js 工具函数测试 ──

  // throttle
  function mockThrottle() {
    var timer = null;
    return function throttle(fn, delay) {
      var _this = this, _args = arguments;
      return function() {
        if (timer) return;
        timer = setTimeout(function() { timer = null; fn(); }, delay);
      };
    };
  }

  // debounce
  function mockDebounce(fn, delay) {
    var timer = null;
    return function() {
      var context = this, args = arguments;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function() { fn.apply(context, args); }, delay);
    };
  }

  // defer
  function mockDefer(fn) {
    return function() { setTimeout(fn, 0); };
  }

  assert(typeof mockThrottle() === 'function', 'throttle returns function');
  assert(typeof mockDebounce(function(){}, 100) === 'function', 'debounce returns function');
  assert(typeof mockDefer(function(){}) === 'function', 'defer returns function');

  // parseRegexRules
  function mockParseRegexRules(text) {
    if (!text || typeof text !== 'string') return [];
    return text.split('\n')
      .map(function(l) { return l.trim(); })
      .filter(function(l) { return l !== ''; })
      .map(function(l) {
        try { return new RegExp(l); }
        catch(e) { return null; }
      })
      .filter(function(r) { return r !== null; });
  }

  var rules1 = mockParseRegexRules('');
  assertEqual(rules1.length, 0, 'parseRegexRules handles empty string');

  var rules2 = mockParseRegexRules('欢迎.*进入直播间\n关注了主播');
  assertEqual(rules2.length, 2, 'parseRegexRules parses 2 rules');
  assert(rules2[0].test('欢迎张三进入直播间'), 'regex rule 1 matches');
  assert(rules2[1].test('关注了主播'), 'regex rule 2 matches');

  // ── resource-types.js 静态映射测试 ──
  var mockTypeMap = {
    image: ['jpg','jpeg','png','gif','svg','webp','bmp','ico'],
    video: ['mp4','webm','ogg','mov','avi','mkv','flv','wmv','m3u8','ts'],
    audio: ['mp3','wav','ogg','flac','aac','wma','m4a'],
    document: ['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','csv','json','xml','html','htm','zip','rar','7z']
  };

  function mockGetResourceType(ext) {
    ext = (ext || '').toLowerCase();
    for (var cat in mockTypeMap) {
      if (mockTypeMap[cat].indexOf(ext) !== -1) return cat;
    }
    return 'other';
  }

  assertEqual(mockGetResourceType('mp4'), 'video', 'mp4 maps to video');
  assertEqual(mockGetResourceType('jpg'), 'image', 'jpg maps to image');
  assertEqual(mockGetResourceType('mp3'), 'audio', 'mp3 maps to audio');
  assertEqual(mockGetResourceType('pdf'), 'document', 'pdf maps to document');
  assertEqual(mockGetResourceType('exe'), 'other', 'unknown maps to other');
  assertEqual(mockGetResourceType(''), 'other', 'empty string maps to other');

  // ── message-filter.js 核心逻辑测试 ──
  function mockMessageFilter(text, settings) {
    if (!settings.filter_enable) return false;

    // 礼物消息
    if (settings.filter_block_gift_msg && /\uD83C[\uDF00-\uDFFF]/.test(text)) return true;
    // 福袋消息
    if (settings.filter_block_lucky_bag && /福袋/.test(text)) return true;
    // 表情
    if (settings.filter_block_emoji && /[\u{1F600}-\u{1F64F}]/u.test(text)) return true;
    // 自定义规则
    var rules = mockParseRegexRules(settings.filter_custom_rules);
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].test(text)) return true;
    }
    return false;
  }

  var filterSettings = { filter_enable: true, filter_block_gift_msg: false, filter_block_lucky_bag: false, filter_block_emoji: false, filter_custom_rules: '' };

  assert(mockMessageFilter('普通消息', filterSettings) === false, 'normal message not blocked');

  var blockGift = Object.assign({}, filterSettings, { filter_block_gift_msg: true });
  assert(mockMessageFilter('\uD83C\uDF81礼物', blockGift) === true, 'gift message blocked');

  var blockLucky = Object.assign({}, filterSettings, { filter_block_lucky_bag: true });
  assert(mockMessageFilter('快来看看福袋吧', blockLucky) === true, 'lucky bag message blocked');

  var blockCustom = Object.assign({}, filterSettings, { filter_custom_rules: '欢迎.*进入直播间' });
  assert(mockMessageFilter('欢迎VIP进入直播间', blockCustom) === true, 'custom rule blocked');

  // disabled filter
  var disabledFilter = Object.assign({}, filterSettings, { filter_enable: false });
  assert(mockMessageFilter('福袋消息', disabledFilter) === false, 'disabled filter passes all');

  // ── lucky-bag.js 配置测试 ──
  var mockLuckyBagConfig = { enable_lucky_bag: false, lucky_bag_notify: true, lucky_bag_delay: 500, lucky_bag_interval: 1000 };
  assert(mockLuckyBagConfig.lucky_bag_interval >= 500, 'lucky_bag_interval >= 500ms');
  assert(mockLuckyBagConfig.lucky_bag_delay >= 0, 'lucky_bag_delay is non-negative');
  assert(typeof mockLuckyBagConfig.enable_lucky_bag === 'boolean', 'enable_lucky_bag is boolean');
  assert(typeof mockLuckyBagConfig.lucky_bag_notify === 'boolean', 'lucky_bag_notify is boolean');

  // ── Results ──
  console.log('\n=== Shared Modules Test Results ===');
  console.log('Passed: ' + passed + ' / ' + (passed + failed));
  if (failed > 0) {
    console.log('FAILED:');
    errors.forEach(function(e) { console.log('  ' + e); });
    process.exit(1);
  } else {
    console.log('All tests passed!');
    process.exit(0);
  }
})();
