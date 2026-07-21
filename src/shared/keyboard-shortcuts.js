// douyin-live-assistant - 键盘快捷键系统
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

(function(S) {
  "use strict";

  var DEFAULTS = S.DEFAULTS;
  var keyboardHandlerBound = false;

  S.initKeyboardShortcuts = function(getConfig) {
    var get = getConfig || function(k) { return S.storageGet(k, DEFAULTS); };
    if (keyboardHandlerBound) return;
    keyboardHandlerBound = true;

    var isIgnore = function() {
      var el = document.activeElement;
      if (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
      if (!el) return true;
      if (["input", "textarea"].indexOf((el.tagName || "").toLowerCase()) > -1) return true;
      if (el.closest && (el.closest(".DraftEditor-editorContainer") ||
          el.closest(".im-richtext-container") ||
          el.closest(".comment-input-container") ||
          el.closest(".danmakuInputContainer") ||
          el.closest('[contenteditable="true"]'))) return true;
      return false;
    };

    document.addEventListener("keydown", function(e) {
      if (!get("shortcut_enable")) return;
      if (isIgnore()) return;
      var code = e.code;
      var ctrl = e.ctrlKey, shift = e.shiftKey, alt = e.altKey, meta = e.metaKey;
      var hasMod = ctrl || alt || meta;

      // === 视频页快捷键 ===
      if (!S.isLivePage() && !hasMod && get("shortcut_video_enable")) {
        if (code === "Space" && get("sk_pause")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video) {
            if (video.paused) video.play().catch(function() {});
            else video.pause();
          }
          return;
        }
        if (code === "KeyF" && get("sk_fullscreen")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video && video.requestFullscreen) video.requestFullscreen();
          return;
        }
        if (code === "KeyL" && get("sk_like")) {
          e.preventDefault();
          var likeBtn = document.querySelector('[data-e2e="feed-like-icon"],.dy-like-dislike span,div[class*="like-icon"]');
          if (likeBtn) likeBtn.click();
          return;
        }
        if (code === "KeyC" && get("sk_comment")) {
          e.preventDefault();
          var commentBtn = document.querySelector('[data-e2e="feed-comment-icon"],.comment-icon,div[class*="comment-icon"]');
          if (commentBtn) commentBtn.click();
          return;
        }
        if (code === "KeyS" && get("sk_collect")) {
          e.preventDefault();
          var collectBtn = document.querySelector('[data-e2e="feed-collect-icon"],.collect-icon,div[class*="collect"]');
          if (collectBtn) collectBtn.click();
          return;
        }
        if (code === "KeyV" && get("sk_copy_link")) {
          e.preventDefault();
          var shareBtn = document.querySelector('[data-e2e="feed-share-icon"],.share-icon,div[class*="share"]');
          if (shareBtn) shareBtn.click();
          return;
        }
        if (code === "KeyJ" && get("sk_clear_screen")) {
          e.preventDefault();
          var clearBtn = document.querySelector('[class*="clear-screen"],div:has(>svg path[d*="clear"])');
          if (clearBtn) clearBtn.click();
          return;
        }
        if (code === "KeyK" && get("sk_continuous_play")) {
          e.preventDefault();
          var autoPlayBtn = document.querySelector('[class*="auto-play"],[class*="continuous"]');
          if (autoPlayBtn) autoPlayBtn.click();
          return;
        }
        if (code === "KeyI" && get("sk_video_info")) {
          e.preventDefault();
          var infoBtn = document.querySelector('[class*="video-info"],div[class*="info-icon"]');
          if (infoBtn) infoBtn.click();
          return;
        }
        if (code === "KeyR" && get("sk_not_interested")) {
          e.preventDefault();
          var disinterestBtn = document.querySelector('[class*="not-interested"],div[class*="dislike"]');
          if (disinterestBtn) disinterestBtn.click();
          return;
        }
        if (code === "KeyG" && get("sk_follow")) {
          e.preventDefault();
          var followBtn = document.querySelector('[data-e2e="feed-follow-btn"],.follow-btn button,button:has(span:text("关注"))');
          if (followBtn) followBtn.click();
          return;
        }
        if (get("sk_page_up_down") && (code === "ArrowUp" || code === "ArrowDown")) {
          e.preventDefault();
          window.scrollBy({ top: code === "ArrowUp" ? -window.innerHeight : window.innerHeight, behavior: "smooth" });
          return;
        }
        if (get("sk_fast_forward_back") && (code === "ArrowLeft" || code === "ArrowRight")) {
          e.preventDefault();
          var video = document.querySelector("video");
          if (video) video.currentTime += code === "ArrowLeft" ? -5 : 5;
          return;
        }
        if (code === "KeyY" && get("sk_fullscreen_page")) {
          e.preventDefault();
          var player = document.querySelector(".basePlayerContainer,.playerContainer");
          if (player) {
            if (player.classList.contains("dylive-page-fs")) {
              player.classList.remove("dylive-page-fs");
              S.removeStyle("dylive-page-fs");
            } else {
              player.classList.add("dylive-page-fs");
              S.addStyle("dylive-page-fs",
                '.dylive-page-fs{position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:9999!important;background:#000!important}' +
                '.dylive-page-fs video{object-fit:contain!important;height:100%!important;width:100%!important}'
              );
            }
          }
          return;
        }
      }

      // 视频页+Shift: 搜索
      if (!S.isLivePage() && shift && code === "Slash" && !hasMod && get("sk_search")) {
        e.preventDefault();
        var searchInput = document.querySelector('input[placeholder*="搜索"],.search-input input,#search-input');
        if (searchInput) searchInput.focus();
        return;
      }
    });
  };

})(window.__DYLIVE_SHARED__);