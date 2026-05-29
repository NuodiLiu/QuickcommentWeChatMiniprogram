const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';

export const isIOS = /iphone|ipad|ipod/i.test(ua);
export const isAndroid = /android/i.test(ua);
export const isWeChat = /micromessenger/i.test(ua);
export const isQQ = /\bqq\//i.test(ua);
export const isMobile = isIOS || isAndroid;

// 系统浏览器（非微信/QQ 内置）才能稳定唤起第三方 App scheme
export const canFireScheme = isMobile && !isWeChat && !isQQ;
