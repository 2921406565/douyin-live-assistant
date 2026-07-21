// douyin-live-assistant - 资源类型映射
window.__DYLIVE_SHARED__ = window.__DYLIVE_SHARED__ || {};

window.__DYLIVE_SHARED__.TYPE_MAP = {
  jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',svg:'image',bmp:'image',ico:'image',
  mp4:'video',webm:'video',mov:'video',avi:'video',mkv:'video',flv:'video',wmv:'video',mpg:'video',mpeg:'video',ts:'video',m3u8:'video',
  mp3:'audio',wav:'audio',ogg:'audio',flac:'audio',aac:'audio',wma:'audio',m4a:'audio',
  pdf:'document',doc:'document',docx:'document',xls:'document',xlsx:'document',ppt:'document',pptx:'document',
  zip:'document',rar:'document','7z':'document',txt:'document',csv:'document',json:'document',xml:'document'
};

window.__DYLIVE_SHARED__.MIME_MAP = {
  'image/jpeg':'image','image/png':'image','image/gif':'image','image/webp':'image','image/svg+xml':'image','image/bmp':'image','image/x-icon':'image',
  'video/mp4':'video','video/webm':'video','video/quicktime':'video','video/x-msvideo':'video','video/x-matroska':'video','video/x-flv':'video','video/x-ms-wmv':'video','video/mpeg':'video','video/MP2T':'video','video/mp2t':'video',
  'application/vnd.apple.mpegurl':'video','application/x-mpegURL':'video','application/x-mpegurl':'video',
  'audio/mpeg':'audio','audio/wav':'audio','audio/ogg':'audio','audio/flac':'audio','audio/aac':'audio','audio/x-ms-wma':'audio','audio/mp4':'audio','audio/x-m4a':'audio',
  'application/pdf':'document','application/zip':'document','application/x-rar-compressed':'document','application/x-7z-compressed':'document',
  'application/msword':'document','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'document',
  'application/vnd.ms-excel':'document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'document',
  'application/vnd.ms-powerpoint':'document','application/vnd.openxmlformats-officedocument.presentationml.presentation':'document',
  'text/csv':'document','application/json':'document','text/xml':'document','application/xml':'document'
};

window.__DYLIVE_SHARED__.URL_TYPE_PATTERNS = [
  [/\/video\//i,'video'],[/\/play\//i,'video'],[/\/audio\//i,'audio'],
  [/\.m4s(\?|$)/i,'video'],[/\.ts(\?|$)/i,'video'],[/\.mp4(\?|$)/i,'video'],
  [/\.m3u8(\?|$)/i,'video'],[/\.flv(\?|$)/i,'video'],[/\.mov(\?|$)/i,'video'],
  [/\.mp3(\?|$)/i,'audio'],[/\.wav(\?|$)/i,'audio'],[/\.aac(\?|$)/i,'audio'],[/\.m4a(\?|$)/i,'audio'],
  [/douyinvod\.com/i,'video'],[/douyincdn/i,'video'],[/bytecdn/i,'video'],
];