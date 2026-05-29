const cloud = require('wx-server-sdk');
const axios = require('axios');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const SHOP_NAME = '宠派·宠医集爱宠物医院（东浦店）';

const LENGTH_GUIDE = {
  '随机': '字数自然适中即可',
  '短': '约 30-50 字',
  '中': '约 100-150 字',
  '长': '约 200-300 字',
};

const STYLE_GUIDE = {
  '评价': '像大众点评 / 美团真实顾客点评：平实自然，少用 emoji，可提到具体细节（医生态度、价格、就诊体验等）',
  '笔记': '像小红书种草笔记：可分段落，多用 emoji 和小标题，亲切活泼，结尾可带话题标签',
  '朋友圈': '像朋友圈日常发文：简短随性，1-2 个 emoji，像在跟朋友分享',
};

function buildPrompt({ contentType, services, highlights, length }) {
  const style = STYLE_GUIDE[contentType] || STYLE_GUIDE['评价'];
  const lengthHint = LENGTH_GUIDE[length] || LENGTH_GUIDE['随机'];
  const servicesText = services.length ? services.join('、') : '日常宠物诊疗';
  const highlightsText = highlights.length ? highlights.join('、') : '服务很好';

  return `请你扮演一位真实顾客，刚带宠物去过 "${SHOP_NAME}"，用顾客口吻写一条${contentType}。

涉及的项目：${servicesText}
想突出的优点：${highlightsText}
风格要求：${style}
字数要求：${lengthHint}

注意：
- 真实自然，避免套话和官方腔
- 直接输出文案本身，不要加引号、不要写"以下是…"之类的开场
- 全文只在合适处出现一次完整店名即可，不要重复
- 不要捏造店家未提及的服务或承诺`;
}

exports.main = async (event) => {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return { ok: false, error: '后端未配置 DEEPSEEK_API_KEY' };
  }

  const {
    contentType = '评价',
    services = [],
    highlights = [],
    length = '随机',
  } = event || {};

  if (!Array.isArray(services) || !Array.isArray(highlights)) {
    return { ok: false, error: '参数格式错误' };
  }
  if (services.length === 0 && highlights.length === 0) {
    return { ok: false, error: '请至少选择一个服务或宣传点' };
  }

  const prompt = buildPrompt({ contentType, services, highlights, length });

  try {
    const res = await axios.post(
      'https://api.deepseek.com/chat/completions',
      {
        model: 'deepseek-v4-flash',
        messages: [
          { role: 'system', content: '你是一个会写真实自然顾客评价的中文写作助手。' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.85,
        max_tokens: 600,
        stream: false,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 20000,
      }
    );

    const content =
      res.data &&
      res.data.choices &&
      res.data.choices[0] &&
      res.data.choices[0].message &&
      String(res.data.choices[0].message.content || '').trim();

    if (!content) {
      return { ok: false, error: '生成内容为空，请重试' };
    }
    return { ok: true, content };
  } catch (err) {
    console.error('DeepSeek 调用失败', err.message, err.response && err.response.data);
    const status = err.response && err.response.status;
    if (status === 401) return { ok: false, error: 'API Key 无效，请联系管理员' };
    if (status === 429) return { ok: false, error: '调用过于频繁，请稍后再试' };
    if (err.code === 'ECONNABORTED') return { ok: false, error: '生成超时，请重试' };
    return { ok: false, error: '生成失败，请重试' };
  }
};
