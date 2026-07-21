// douyin-live-assistant - Extension Download API Polyfill
// 为 Chrome 扩展 content script 提供 download API，替代 Electron 主进程功能
window.__DYLIVE_API__ = window.__DYLIVE_API__ || {};

(function() {
  "use strict";
  var API = window.__DYLIVE_API__;

  // streamVideo: Chrome 扩展没有主进程流式下载能力，直接返回拒绝让调用方走 fetch fallback
  API.streamVideo = function(url, onProgress) {
    return Promise.reject(new Error("streamVideo 仅 Electron 支持，已自动降级到 fetch"));
  };

  // downloadResource: 通过 chrome.runtime.sendMessage 委托 background 下载
  API.downloadResource = function(url, filename, dir) {
    return new Promise(function(resolve, reject) {
      try {
        if (chrome && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage(
            { type: "download", url: url, filename: filename, saveAs: false },
            function(response) {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else if (response && response.success) {
                resolve(response);
              } else {
                reject(new Error(response ? response.error : "下载失败"));
              }
            }
          );
        } else {
          // 无 chrome API 时使用 fetch + Blob + anchor 降级
          fetch(url)
            .then(function(res) { return res.blob(); })
            .then(function(blob) {
              var blobUrl = URL.createObjectURL(blob);
              var a = document.createElement("a");
              a.href = blobUrl;
              a.download = filename || "";
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function() { URL.revokeObjectURL(blobUrl); }, 60000);
              resolve({ success: true, filename: filename });
            })
            .catch(reject);
        }
      } catch(e) {
        reject(e);
      }
    });
  };

  // batchDownloadResources: 逐个调用 downloadResource
  API.batchDownloadResources = function(batch, dir) {
    var total = batch.length;
    var completed = 0;
    var failed = 0;
    var results = [];

    return new Promise(function(resolveAll) {
      if (total === 0) {
        resolveAll({ total: 0, completed: 0, failed: 0, results: [] });
        return;
      }
      var processNext = function(index) {
        if (index >= total) {
          resolveAll({ total: total, completed: completed, failed: failed, results: results });
          return;
        }
        var item = batch[index];
        API.downloadResource(item.url, item.filename, "")
          .then(function(r) {
            completed++;
            results.push({ url: item.url, success: true });
            setTimeout(function() { processNext(index + 1); }, 200);
          })
          .catch(function(e) {
            failed++;
            results.push({ url: item.url, success: false, error: e.message });
            setTimeout(function() { processNext(index + 1); }, 200);
          });
      };
      processNext(0);
    });
  };

  // getDownloadsPath: Chrome 扩展中返回空字符串（使用浏览器默认下载目录）
  API.getDownloadsPath = function() {
    return Promise.resolve({ path: "" });
  };

  // selectDirectory: Chrome 扩展不支持目录选择，返回取消
  API.selectDirectory = function() {
    return Promise.resolve({ canceled: true });
  };

  // showPreview: 使用 ResourcePanel 内建预览（fetch fallback 已覆盖）
  API.showPreview = function(url, filename) {
    return Promise.resolve({ url: url, filename: filename });
  };

  console.log("[dylive-ext] Download API polyfill 已注入");
})();
