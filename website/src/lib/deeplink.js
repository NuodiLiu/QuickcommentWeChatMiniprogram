import { isWeChat, isQQ } from './env.js';

// 用 store 配置填充 scheme 模板。
// - 模板含 {v}：需 store[key] 有值，否则返回 null（降级）
// - 模板无 {v}（如 xhsdiscover:// 直接开 App）：原样返回
export function buildScheme(action, store) {
  if (!action.scheme) return null;
  const { tpl, key } = action.scheme;
  if (tpl.includes('{v}')) {
    const v = key && store && store[key];
    if (!v) return null;
    return tpl.replace('{v}', encodeURIComponent(v));
  }
  return tpl;
}

// 唤起结果：'launched' | 'fallback'（未安装/无法唤起，需调用方展示兜底）
//   - 在微信/QQ 内：自定义 scheme 被拦截。有 Universal Link 就用 UL；否则直接 fallback。
//   - 在系统浏览器：location.href = scheme，~1200ms 内页面被切走视为唤起成功；否则视为未安装。
export function launch(action, store) {
  return new Promise((resolve) => {
    const ul = action.ul;
    const scheme = buildScheme(action, store);

    if (isWeChat || isQQ) {
      if (ul) {
        window.location.href = ul;
        return resolve('launched');
      }
      return resolve('fallback');
    }

    const target = ul || scheme;
    if (!target) return resolve('fallback');

    let done = false;
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        done = true;
        cleanup();
        resolve('launched');
      }
    };
    const cleanup = () => {
      document.removeEventListener('visibilitychange', onHide);
      clearTimeout(timer);
    };
    document.addEventListener('visibilitychange', onHide);

    window.location.href = target;

    const timer = setTimeout(() => {
      if (done) return;
      cleanup();
      resolve('fallback');
    }, 1200);
  });
}
