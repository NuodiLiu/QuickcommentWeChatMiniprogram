# DeepSeek API 速查

> 来源: https://api-docs.deepseek.com/zh-cn/

## 基础

- **Base URL**: `https://api.deepseek.com`
- **认证**: `Authorization: Bearer ${DEEPSEEK_API_KEY}`
- **格式**: 兼容 OpenAI（`/chat/completions`）

## 模型选择（2026-04 时点）

| 模型 | 状态 | 适用 |
|---|---|---|
| **`deepseek-v4-flash`** | 当前 | 便宜快，**本项目默认用这个** |
| `deepseek-v4-pro` | 当前 | 更强但贵，本项目不需要 |
| ~~`deepseek-chat`~~ | **2026-07-24 弃用** | 不要用 |
| ~~`deepseek-reasoner`~~ | **2026-07-24 弃用** | 不要用 |

## Chat Completion 请求

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${DEEPSEEK_API_KEY}" \
  -d '{
    "model": "deepseek-v4-flash",
    "messages": [
      {"role": "system", "content": "你是一个会写宠物医院点评的助手"},
      {"role": "user", "content": "请用 100 字写一条..."}
    ],
    "temperature": 0.8,
    "stream": false
  }'
```

## 关键参数

| 参数 | 说明 |
|---|---|
| `model` | 必填，见上表 |
| `messages` | 数组，`{role, content}`，role: `system` / `user` / `assistant` |
| `temperature` | 0–2，越高越发散。点评生成建议 0.7–0.9 |
| `max_tokens` | 输出上限，本项目设 500 够用 |
| `stream` | 是否流式。本项目不需要流式（结果一次性给用户即可） |

## 返回结构

```json
{
  "choices": [
    { "message": { "role": "assistant", "content": "...生成的文字..." } }
  ],
  "usage": { "prompt_tokens": 100, "completion_tokens": 200, "total_tokens": 300 }
}
```

读 `res.data.choices[0].message.content`。

## 错误处理

| 状态码 | 含义 | 处理 |
|---|---|---|
| 400 | 请求参数错 | 检查 messages 格式 |
| 401 | key 无效 | 检查环境变量 |
| 429 | 限流 | 提示用户稍等再试，不要疯狂重试 |
| 500/503 | 服务端错 | toast 提示 + 让用户手动重试 |
| 超时 | 网络问题 | 同上 |

## 价格（参考，以官方为准）

详见 https://api-docs.deepseek.com/zh-cn/quick_start/pricing
