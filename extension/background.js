// 抖音直播助手 - Service Worker
// 处理下载请求

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'download') {
    const { url, filename } = msg;
    chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, downloadId });
      }
    });
    return true;
  }

  if (msg.type === 'batchDownload') {
    const { items } = msg;
    let completed = 0;
    let failed = 0;
    const total = items.length;
    items.forEach(item => {
      chrome.downloads.download({
        url: item.url,
        filename: item.filename,
        saveAs: false
      }, () => {
        if (chrome.runtime.lastError) {
          failed++;
        } else {
          completed++;
        }
        if (completed + failed === total) {
          sendResponse({ success: true, completed, failed });
        }
      });
    });
    return true;
  }
});
