// 阿里云函数计算 FC3 HTTP 函数（nodejs20 托管运行时，return-value 模型）
// 小程序 + H5 调用的 API 契约。骨架版：会话/限流/store 用内存占位，
// 生产改为 Tablestore（带 TTL 的 session / nonce / ratelimit 表 + store 表）。
const crypto = require('crypto');

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const TS_SKEW_MS = 60 * 1000;

// —— 占位存储（生产换 Tablestore）——
const sessions = new Map(); // sessionId -> { secret, exp }
const seenNonces = new Map(); // nonce -> exp（防重放）

function gcNonces() {
  const now = Date.now();
  for (const [k, exp] of seenNonces) if (exp < now) seenNonces.delete(k);
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,x-session,x-nonce,x-ts,x-sign',
  'Access-Control-Max-Age': '86400',
};

function reply(code, obj) {
  return {
    statusCode: code,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
    body: JSON.stringify(obj),
  };
}

function hmac(secret, msg) {
  return crypto.createHmac('sha256', secret).update(msg).digest('hex');
}

// 校验签名 + 时间戳 + nonce。通过返回 null，失败返回错误对象。
function verifySigned(headers, path, bodyStr) {
  const sid = headers['x-session'];
  const nonce = headers['x-nonce'];
  const ts = Number(headers['x-ts']);
  const sig = headers['x-sign'];
  const s = sid && sessions.get(sid);
  if (!s || s.exp < Date.now()) return { code: 401, msg: 'session 失效' };
  if (!ts || Math.abs(Date.now() - ts) > TS_SKEW_MS) return { code: 401, msg: '时间戳过期' };
  if (!nonce || seenNonces.has(nonce)) return { code: 401, msg: 'nonce 重放' };
  const expect = hmac(s.secret, `${path}\n${bodyStr}\n${nonce}\n${ts}`);
  if (expect !== sig) return { code: 401, msg: '签名错误' };
  seenNonces.set(nonce, Date.now() + TS_SKEW_MS);
  gcNonces();
  return null;
}

// —— 业务 ——
const DEMO_STORE = {
  name: '宠派·宠医集爱宠物医院（东浦店）',
  shortName: '宠派·宠医集爱（东浦店）',
  slogan: '感谢光临 🐾 花 10 秒帮毛孩子的医院点个好评吧～',
  address: '厦门市思明区东浦一里23-4号',
  lat: null,
  lng: null,
  mpAppid: 'wxf6dfd0621a84a35b',
  shopuuid: 'demoShopUuid123',
  mtPoiId: '123456789',
  amapPoiid: 'B00190YPLY',
  dyPoiId: '7012345678901234567',
  dySecUid: 'MS4wLjABAAAAdemoSecUid',
  kwaiUid: '3xdemokwaiuid',
  xhsUserId: '5a1b2c3d4e5f6a7b8c9d0e1f',
  channelsFinderUserName: 'v2_demofinder@finder',
  mpOfficialQr: '',
  wechatFriendQr: '',
  wechatId: '',
  qywxContactUrl: '',
  services: ['猫咪诊疗', '狗狗诊疗', '猫咪体检', '猫咪疫苗', '狗狗驱虫', '猫咪绝育', '皮肤病检查', '狗狗洗澡'],
  highlights: ['医术专业', '收费透明', '护士热情细心', '环境干净', '分区诊疗', '24小时监护'],
  imagePool: {
    笔记: ['https://loremflickr.com/600/800/cat?lock=11', 'https://loremflickr.com/600/800/dog?lock=22', 'https://loremflickr.com/600/800/puppy?lock=33'],
    朋友圈: ['https://loremflickr.com/600/800/kitten?lock=44'],
  },
  enabledActions: [
    'douyin-review', 'meituan-review', 'dianping-review',
    'xhs-publish', 'douyin-publish', 'dianping-publish', 'channels-publish', 'moments',
    'meituan-group', 'douyin-group', 'dianping-group',
    'follow-douyin', 'follow-xhs', 'follow-mp', 'add-wechat',
  ],
};

function getStoreByToken(/* token */) {
  // TODO(Tablestore): 按 storeToken 主键读 store 行；现为单 demo
  return DEMO_STORE;
}

const RANDOM_WORKS = {
  评价: ['带猫咪来做绝育，体验挺好。医生专业、收费透明，术后护士细心叮嘱，环境干净没异味，会再来。'],
  笔记: ['🐾铲屎官必看｜带毛孩子体检记录\n医生专业、收费透明、环境干净分区，主子全程不紧张～#宠物体检 #养猫日常'],
  朋友圈: ['带主子来体检🐱 医生专业、环境干净，放心~'],
};

async function deepseekGen({ contentType, services, highlights, length }) {
  if (!DEEPSEEK_API_KEY) {
    const pool = RANDOM_WORKS[contentType] || RANDOM_WORKS['评价'];
    return { ok: true, text: pool[Math.floor(Math.random() * pool.length)] };
  }
  const styleGuide = {
    评价: '像大众点评/美团真实顾客点评：平实自然，少 emoji',
    笔记: '像小红书种草笔记：分段、emoji、小标题，结尾带话题标签',
    朋友圈: '像朋友圈日常：简短随性，1-2 个 emoji',
  };
  const lenGuide = { 随机: '自然适中', 短: '30-50字', 中: '100-150字', 长: '200-300字' };
  const prompt =
    `用顾客口吻写一条${contentType}。\n涉及项目：${(services || []).join('、') || '日常消费'}\n` +
    `想突出：${(highlights || []).join('、') || '服务很好'}\n风格：${styleGuide[contentType] || styleGuide['评价']}\n` +
    `字数：${lenGuide[length] || lenGuide['随机']}\n直接输出文案本身，不要引号或开场白。`;
  try {
    const r = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${DEEPSEEK_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: '你是会写真实自然顾客评价的中文写作助手。' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.85,
        max_tokens: 600,
      }),
    });
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) return { ok: false, error: '生成内容为空' };
    return { ok: true, text: text.trim() };
  } catch (e) {
    return { ok: false, error: '生成失败' };
  }
}

// —— FC3 HTTP 函数入口（return-value 模型）——
// event 结构: { rawPath, requestContext.http.method, headers, queryParameters, body, isBase64Encoded }
exports.handler = async (event) => {
  let req;
  try {
    req = JSON.parse(event.toString('utf8'));
  } catch (e) {
    return reply(400, { ok: false, error: 'bad request' });
  }

  const method = req.requestContext?.http?.method || '';
  const path = req.rawPath || '';
  const headers = req.headers || {};
  const qs = req.queryParameters || {};
  const bodyStr = req.isBase64Encoded
    ? Buffer.from(req.body || '', 'base64').toString('utf8')
    : (req.body || '');
  let body = {};
  try { if (bodyStr) body = JSON.parse(bodyStr); } catch (_) { /* ignore non-JSON */ }

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  try {
    if (method === 'POST' && path === '/session') {
      const sessionId = crypto.randomUUID();
      const secret = crypto.randomBytes(24).toString('hex');
      const exp = Date.now() + 30 * 60 * 1000;
      sessions.set(sessionId, { secret, exp });
      return reply(200, { sessionId, secret, exp });
    }

    if (method === 'GET' && path === '/store') {
      return reply(200, { store: getStoreByToken(qs.t || '') });
    }

    if (method === 'POST' && path === '/work/gen') {
      const bad = verifySigned(headers, path, bodyStr);
      if (bad) return reply(bad.code, { ok: false, error: bad.msg });
      const r = await deepseekGen(body);
      if (!r.ok) return reply(200, r);
      const store = getStoreByToken(body.t);
      const ct = body.contentType || '评价';
      const images = ct === '评价' ? [] : (store.imagePool?.[ct]) || [];
      return reply(200, { ok: true, workId: crypto.randomUUID(), text: r.text, images });
    }

    if (method === 'POST' && path === '/work/random') {
      const ct = body.contentType || '评价';
      const pool = RANDOM_WORKS[ct] || RANDOM_WORKS['评价'];
      const text = pool[Math.floor(Math.random() * pool.length)];
      const store = getStoreByToken(body.t);
      const images = ct === '评价' ? [] : (store.imagePool?.[ct]) || [];
      return reply(200, { ok: true, workId: crypto.randomUUID(), text, images });
    }

    if (method === 'POST' && path === '/oss/sts') {
      const bad = verifySigned(headers, path, bodyStr);
      if (bad) return reply(bad.code, { ok: false, error: bad.msg });
      return reply(501, { ok: false, error: 'STS 未接入' });
    }

    return reply(404, { ok: false, error: 'not found' });
  } catch (e) {
    return reply(500, { ok: false, error: 'server error' });
  }
};
