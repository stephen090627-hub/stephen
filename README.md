# 真一 · Mingli 命理算命软件

一款**免费开源**的八字算命软件。输入生辰八字，本地精确排盘，再调用任意大模型（DeepSeek/豆包/通义/Kimi 等）做命理解读。

## 核心亮点

- ✅ **排盘完全免费**：基于开源 `mingyu-core`（命语，AGPL），纯本地计算，无需联网、无需密钥
- ✅ **专业排盘**：四柱、藏干、十神、纳音、神煞、格局、旺衰、用神、大运、流年、真太阳时
- ✅ **任意大模型**：OpenAI 兼容接口，可接 DeepSeek、豆包、通义、Kimi、OpenAI 等
- ✅ **无模型也能用**：内置本地规则解读引擎，开箱即用

## 快速开始

```bash
npm install
node server.js
```

访问 http://localhost:8788

## 排盘引擎（免费开源）

- **mingyu-core**（本项目使用）：https://github.com/Brhiza/mingyu —— AGPL-3.0，npm 可装，纯本地
- 其他可选开源项目（见下文「免费开源方案对比」）

## 接入大模型解读

点击右上角「接口设置」，填入任意 OpenAI 兼容接口：

| 模型 | API 地址（base_url） | 模型名 | 说明 |
|------|---------------------|--------|------|
| DeepSeek | https://api.deepseek.com/v1 | deepseek-chat | 便宜好用，需注册拿 key |
| 豆包 | https://ark.cn-beijing.volces.com/api/v3 | 需填 endpoint | 火山引擎 |
| 通义千问 | https://dashscope.aliyuncs.com/compatible-mode/v1 | qwen-plus | 阿里云 |
| Kimi | https://api.moonshot.cn/v1 | moonshot-v1-8k | 月之暗面 |
| OpenAI | https://api.openai.com/v1 | gpt-4o | 需翻墙 |

留空 API 地址则使用内置本地规则引擎。

## 免费开源方案对比（GitHub 实测）

| 项目 | 协议 | 是否可用 | 特点 |
|------|------|---------|------|
| [Brhiza/mingyu 命语](https://github.com/Brhiza/mingyu) | AGPL-3.0 | ✅ 已验证 | 48 种术数排盘，npm `mingyu-core`，纯本地，最强推荐 |
| [openfate-ai/bazi-engine](https://github.com/openfate-ai) | 开源 | ⚠️ 需 clone | 111万样本库，真太阳时，npm 未发布需自部署 |
| [iim0663418/Peixuan 佩璇](https://github.com/iim0663418/Peixuan) | CC BY-NC-SA | ❌ API已失效 | 声称免密钥，实测域名连不上 |
| [deeppathai/mcp-chinese-fortune](https://www.modelscope.cn) | MIT | ✅ npm可用 | 八字算命 MCP，`mcp-chinese-fortune` |
| [ZHENYI-ORG/Mingli-AI 真一](https://github.com/ZHENYI-ORG/Mingli-AI) | MIT/Apache | ⚠️ 需27B显存 | 模型权重开源，但官网收费，本地部署门槛高 |

## 项目结构

```
mingli-app/
├── server.js               # Node.js 后端
├── paipan-engine.mjs       # 排盘引擎封装（mingyu-core）
├── local-interpreter.mjs   # 本地规则解读引擎
├── package.json
└── public/
    ├── index.html          # 前端页面
    ├── style.css           # 样式
    └── app.js              # 前端交互
```

## 免责声明

命理结果仅供娱乐参考，不构成医疗、法律、投资等专业建议，请理性看待。
