// douyin-live-assistant - 消息过滤器模块
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  var DEFAULTS = S.DEFAULTS;

  S.MessageFilter = {
    customRegexList: [],

    parseRules: function(getConfig) {
      var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
      var rules = get("filter_custom_rules") || "";
      this.customRegexList = rules.split("\n").map(function(r) { return r.trim(); }).filter(function(r) { return r; }).map(function(r) {
        try { return new RegExp(r, "i"); } catch (e) { return null; }
      }).filter(function(r) { return r !== null; });
    },

    check: function(item, getConfig) {
      var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
      if (!get("filter_enable")) return false;
      var dict = item || {};
      var msgType = dict.chat_by || "";
      var content = dict.content || "";
      var displayType = dict.display_type || "";
      if (get("filter_block_gift_msg") && (msgType === "gift" || displayType === "gift")) return true;
      if (get("filter_block_lucky_bag") && (content.indexOf("福袋") > -1 || msgType === "lucky_bag" || content.indexOf("口令") > -1)) return true;
      if (get("filter_block_emoji") && (displayType === "emoji" || /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(content))) return true;
      if (get("filter_block_room_message") && (displayType === "room_message" || displayType === "sys_msg")) return true;
      for (var i = 0; i < this.customRegexList.length; i++) {
        if (this.customRegexList[i].test(content)) return true;
      }
      return false;
    },
  };

})(window.__DYLIVE_SHARED__);