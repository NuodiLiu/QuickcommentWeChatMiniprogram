import * as mock from './mock.js';
import { sign, nonce } from './sign.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === '1';
const BASE = import.meta.env.VITE_API_BASE || '';

let session = null; // { sessionId, secret, exp }

async function ensureSession() {
  if (USE_MOCK) return;
  if (session && session.exp > Date.now() + 5000) return;
  const res = await fetch(`${BASE}/session`, { method: 'POST' });
  const data = await res.json();
  session = { sessionId: data.sessionId, secret: data.secret, exp: data.exp };
}

async function req(method, path, body) {
  await ensureSession();
  const bodyStr = body ? JSON.stringify(body) : '';
  const ts = Date.now();
  const n = nonce();
  const headers = { 'Content-Type': 'application/json' };
  if (session) {
    headers['x-session'] = session.sessionId;
    headers['x-nonce'] = n;
    headers['x-ts'] = String(ts);
    headers['x-sign'] = await sign(session.secret, path, bodyStr, n, ts);
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: bodyStr || undefined,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function getStore(token) {
  if (USE_MOCK) return mock.getStore(token);
  return req('GET', `/store?t=${encodeURIComponent(token)}`);
}

export function genWork(payload) {
  if (USE_MOCK) return mock.genWork(payload);
  return req('POST', '/work/gen', payload);
}

export function randomWork(payload) {
  if (USE_MOCK) return mock.randomWork(payload);
  return req('POST', '/work/random', payload);
}
