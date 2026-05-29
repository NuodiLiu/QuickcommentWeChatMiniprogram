// HMAC-SHA256(path + '\n' + body + '\n' + nonce + '\n' + ts) → hex
// 真后端用同样算法校验；mock 模式下不调用。
export async function sign(secret, path, body, nonce, ts) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const msg = `${path}\n${body}\n${nonce}\n${ts}`;
  const buf = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function nonce() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
