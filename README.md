# 见山 · 弹珠求签、十六型人格、八字命理、紫微斗数与十二星座

首页五个入口分别通往七槽求签、十六型人格随机情境题、八字命理（/paipan）、紫微本命十二宫（/ziwei）与十二星座（/stars）。十二星座默认打开聚会游戏，2 到 16 人轮流选择星座和性别，昵称选填。每人有独立座号。同星座、同性别均可配对，每轮随机分组，奇数人数轮流旁观，所有组合走完后可以重新洗牌。换题或跳过均无惩罚。游戏进度及名单只保存在本标签页的 sessionStorage 中，可通过「玩家名单」里的「清空名单」清除。单人 / 双人问答保留月日换算和互猜功能。紫微排盘后会随机选择一宫解说，每轮十二宫不重复。切换完整命盘可自由查阅，转盘不改变生辰排盘的结果。十六型人格从 160 道原创情境题中抽 20 道，覆盖 8 类生活及想象场景。每次开测或换题都算一组，同一浏览器从第一组起每 8 组用完一轮题库，轮内不重复。抽题进度存放在本机，禁用存储时仅在本页生效。收藏会保留题号、选项顺序和回答，旧收藏仍按原有山行题解读。每个偏好维度有五道二选一，得票多者组成四字母代码。仅供自我探索，非官方 MBTI® 测评。原节气收藏仍按旧题库解读。

紫微斗数使用 iztro 默认安星法，农历正月初一分年，闰月十六起按次月，23 点按次日早子时计算，不校正真太阳时。点宫位可查看三方四正。天、地、人互动解说借鉴《天纪》思路，由见山创作。生辰只用于站内计算紫微盘，不传给模型。

七槽弹弹乐按落槽和轨迹中碰钉记号的奇偶选取 14 组三数之一。三数和卦意参考[岳庆山樵《牙牌神数》馆藏影印本](https://upload.wikimedia.org/wikipedia/commons/5/56/NTL-9900014378_%E7%89%99%E7%89%8C%E7%A5%9E%E6%95%B8.pdf)。游戏不模拟整副牙牌的洗牌和开数。题名、短诗、分题说明和签别均为改编，旧签可照常打开。

## Render 部署

使用 Node.js 22 或更高版本，构建命令为 `npm ci`，启动命令为 `node server.js`，健康检查路径为 `/healthz`。运行 `node test.cjs` 可离线检查页面、弹珠、人格和接口。

服务端在 Render 环境变量中读取 `DEEPSEEK_API_KEY`，可选 `LLM_BASE_URL` 和 `LLM_MODEL`。请只配置受信任的服务地址，密钥会发往该地址。默认使用 DeepSeek 的 `deepseek-flash`。游戏不依赖模型。点「AI 追问」时，服务端根据卡片和选项生成问题，同一组合的解读会在内存里缓存六小时。模型不可用时，基础签解、人格和本地排盘仍可用。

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

排盘页可以在「接口设置」中选择支持浏览器跨域访问的 HTTPS 接口。自带密钥仅在当前标签页会话中保存。

| 模型 | API 地址（base_url） | 模型名 | 说明 |
|------|---------------------|--------|------|
| DeepSeek | https://api.deepseek.com/v1 | deepseek-flash | 需注册拿 key |
| 豆包 | https://ark.cn-beijing.volces.com/api/v3 | 需填 endpoint | 火山引擎 |
| 通义千问 | https://dashscope.aliyuncs.com/compatible-mode/v1 | qwen-plus | 阿里云 |
| Kimi | https://api.moonshot.cn/v1 | moonshot-v1-8k | 月之暗面 |
| OpenAI | https://api.openai.com/v1 | gpt-4o | 需翻墙 |

未自带密钥时可使用服务端配置，也可选择本地规则解读。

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
├── insight.js              # 游戏结果追问与缓存
├── paipan-engine.mjs       # 排盘引擎封装（mingyu-core）
├── local-interpreter.mjs   # 本地规则解读引擎
├── package.json
└── public/
    ├── night.html          # 五入口首页
    ├── portal.js           # 游戏、问答和收藏
    ├── types.js            # 十六型问答与计分
    ├── ziwei.js            # 交互星盘与天地人解说
    ├── tales.js            # 签文、节气人格和题目
    ├── index.html          # 排盘页面
    ├── style.css           # 样式
    └── app.js              # 前端交互
```

## 免责声明

命理结果仅供娱乐参考，不构成医疗、法律、投资等专业建议，请理性看待。

## 深空背景

星云底图来自 [ESA/Hubble and NASA, A. Nota, P. Massey, E. Sabbi, C. Murray, M. Zamani (ESA/Hubble)](https://science.nasa.gov/asset/hubble/hubble-spots-stellar-sculptors-in-ngc-346/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，已缩放、转为 WebP 格式并叠加深色渐变。前景的黑洞和吸积盘由见山单独渲染，属于视觉模拟。页面根据显示尺寸和像素密度选用素材。系统开启「减少动态效果」时，点击入口直接跳转。
