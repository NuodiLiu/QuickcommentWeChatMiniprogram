// 我们自家微信小程序的 appid（project.config.json 里同一个）
const MP_APPID = 'wxf6dfd0621a84a35b';

// image-publish / wechat-action：通过微信小程序 URL Scheme 唤起自家小程序，
// 由小程序 onLoad 解析 query 后做存图相册 / 复制 / 加好友 / 跳转。
// query 用短键：t=storeToken, a=actionId, w=workId(可选)。
export function buildHandoffUrl(action, storeToken, workId) {
  const path = action.mpPath || 'pages/post/post';
  const innerQuery = `t=${encodeURIComponent(storeToken)}&a=${encodeURIComponent(action.id)}` +
    (workId ? `&w=${encodeURIComponent(workId)}` : '');
  return (
    `weixin://dl/business/?appid=${MP_APPID}` +
    `&path=${encodeURIComponent(path)}` +
    `&query=${encodeURIComponent(innerQuery)}` +
    `&env_version=release`
  );
}

export function handoffToMiniProgram(action, storeToken, workId) {
  window.location.href = buildHandoffUrl(action, storeToken, workId);
}
