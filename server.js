/**
 * Mingli 算命软件后端服务
 * 排盘：mingyu-core（免费开源 AGPL）
 * 解读：任意 OpenAI 兼容大模型（可接 DeepSeek/豆包等免费模型），失败降级本地规则引擎
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 8788;

// 默认 API 配置（前端可改）
// 默认接 DeepSeek 大模型；apiKey 优先从环境变量读取（避免硬编码泄露到公开仓库）
const DEFAULT_CONFIG = {
  baseUrl: process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1',
  model: process.env.LLM_MODEL || 'deepseek-chat',
  apiKey: process.env.DEEPSEEK_API_KEY || '',
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
};

// 懒加载 mingyu-core（ESM）与本地解读引擎
let paipanModule = null;
let localInterpreter = null;

async function getPaipanModule() {
  if (!paipanModule) {
    paipanModule = await import('./paipan-engine.mjs');
  }
  return paipanModule;
}

async function getLocalInterpreter() {
  if (!localInterpreter) {
    localInterpreter = await import('./local-interpreter.mjs');
  }
  return localInterpreter;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'GET' && pathname.startsWith('/static/')) {
    return serveStatic(res, pathname);
  }
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    return serveStatic(res, '/index.html');
  }
  if (req.method === 'POST' && pathname === '/api/paipan') {
    return handlePaipan(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/fortune') {
    return handleFortune(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/test-connection') {
    return handleTestConnection(req, res);
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

function serveStatic(res, pathname) {
  const filePath = path.join(__dirname, 'public', pathname.replace('/static/', ''));
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not Found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

// 排盘
async function handlePaipan(req, res) {
  try {
    const data = await readBody(req);
    const { year, month, day, hour, minute, gender } = data;
    if (!year || !month || !day || hour === undefined || !gender) {
      return sendJson(res, 400, { error: '缺少出生信息参数' });
    }
    const mod = await getPaipanModule();
    const result = mod.paipan({ year, month, day, hour, minute, gender });
    // 提取前端需要的精简数据
    sendJson(res, 200, { result: summarizeChart(result) });
  } catch (e) {
    sendJson(res, 500, { error: e.message });
  }
}

// 算命
async function handleFortune(req, res) {
  try {
    const data = await readBody(req);
    const { birth, config } = data;
    // 前端传空 apiKey/baseUrl 时不覆盖后端默认值（后端 Key 来自环境变量）
    const cfg = { ...DEFAULT_CONFIG, ...config };
    if (!cfg.apiKey && DEFAULT_CONFIG.apiKey) cfg.apiKey = DEFAULT_CONFIG.apiKey;
    if (!cfg.baseUrl && DEFAULT_CONFIG.baseUrl) cfg.baseUrl = DEFAULT_CONFIG.baseUrl;
    if (!cfg.model) cfg.model = DEFAULT_CONFIG.model;

    const mod = await getPaipanModule();
    const result = mod.paipan(birth);
    const prompt = mod.buildFortunePrompt(result, birth.name, birth.question);

    let answer;
    let source = 'model';
    if (!cfg.baseUrl) {
      // 未配置接口：直接用本地规则引擎（秒出结果，稳定可靠）
      const li = await getLocalInterpreter();
      answer = li.buildAnalysis(result, birth.name, birth.question);
      source = 'local';
    } else {
      // 已配置接口：调用用户指定的大模型，失败自动切换免费备用接口，仍失败降级本地
      try {
        answer = await callModel(cfg, [{ role: 'user', content: prompt }], false);
      } catch (modelErr) {
        const li = await getLocalInterpreter();
        answer = li.buildAnalysis(result, birth.name, birth.question);
        source = 'local';
        console.warn('[提示] 大模型调用失败，已降级到本地规则引擎：', modelErr.message);
      }
    }

    sendJson(res, 200, { result: summarizeChart(result), chartText: mod.formatChartForModel(result, birth.name, birth.question), answer, source });
  } catch (e) {
    sendJson(res, 500, { error: '算命失败：' + e.message });
  }
}

// 测试连接
async function handleTestConnection(req, res) {
  try {
    const data = await readBody(req);
    const config = { ...DEFAULT_CONFIG, ...data };
    if (!config.apiKey && DEFAULT_CONFIG.apiKey) config.apiKey = DEFAULT_CONFIG.apiKey;
    if (!config.baseUrl && DEFAULT_CONFIG.baseUrl) config.baseUrl = DEFAULT_CONFIG.baseUrl;
    if (!config.baseUrl || !config.baseUrl.trim()) {
      return sendJson(res, 200, { ok: true, message: '未配置 API 地址，将使用内置的本地规则解读引擎（开箱即用，无需联网）。', detail: '' });
    }
    const resp = await callModel(config, [{ role: 'user', content: '你好' }], true);
    sendJson(res, 200, { ok: true, message: '连接成功', detail: resp });
  } catch (e) {
    sendJson(res, 200, { ok: false, message: '连接失败：' + e.message });
  }
}

/**
 * 提取前端展示所需的结构化数据（精简）
 */
function summarizeChart(r) {
  const pillarLabels = { year: '年柱', month: '月柱', day: '日柱', hour: '时柱' };
  const pillars = ['year', 'month', 'day', 'hour'].map(k => {
    const p = r.pillars[k];
    return {
      type: pillarLabels[k],
      gan: p.gan,
      zhi: p.zhi,
      shishen: r.tenGods[k] || '',
      canggan: (r.hiddenStems[k] || []),
      cangganShishen: (r.hiddenTenGods[k] || []),
      nayin: r.nayin ? r.nayin[k] : '',
      shensha: (r.shensha[k] || []),
    };
  });

  // 大运
  const daYun = (r.luckInfo && r.luckInfo.cycles || [])
    .filter(c => !c.isXiaoyun)
    .map(c => ({ ganZhi: c.ganZhi, startAge: c.age, endAge: c.age + 9 }));

  // 五行
  const wuxing = r.wuxingStrength ? {
    present: r.wuxingStrength.present || [],
    dominant: r.wuxingStrength.dominantByRule || [],
  } : null;

  return {
    gender: r.gender === 'male' ? '男命（乾造）' : '女命（坤造）',
    solarDate: r.solarDate,
    lunarDate: r.lunarDate,
    zodiac: r.zodiac,
    pillars,
    dayMaster: r.dayMaster,
    daYun,
    wuxing,
    mingGe: r.analysis && r.analysis.mingGe ? r.analysis.mingGe.pattern : '',
    strength: r.analysis && r.analysis.dayMasterStrength ? r.analysis.dayMasterStrength.status : '',
  };
}

// 调用 OpenAI 兼容接口（带多接口故障切换）
async function callModel(config, messages, brief) {
  // 构建候选接口列表：优先用用户配置，失败时自动切换到免费备用接口
  const candidates = [];
  const baseUrl = (config.baseUrl || '').replace(/\/+$/, '');
  if (baseUrl) {
    candidates.push({ baseUrl, model: config.model || 'deepseek-chat' });
  }
  // 免费备用接口（免密钥，用于故障切换）
  // 顺序：Kilo（不限每分钟、较稳）优先，OVHcloud（DeepSeek中文强）次之
  candidates.push(
    { baseUrl: 'https://api.kilo.ai/api/gateway/v1', model: 'kilo-auto/free' },
    { baseUrl: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', model: 'DeepSeek-V4.1-Flash-1017' },
  );

  let lastErr = null;
  for (const c of candidates) {
    try {
      console.log('[接口] 尝试调用:', c.baseUrl, '| 模型:', c.model);
      const r = await callModelOnce(c.baseUrl, c.model, config.apiKey, messages, brief);
      console.log('[接口] 成功:', c.baseUrl);
      return r;
    } catch (e) {
      lastErr = e;
      console.warn('[接口] 失败:', c.baseUrl, '→', e.message);
      // 429/5xx/网络错误 → 尝试下一个接口
      continue;
    }
  }
  throw lastErr || new Error('所有接口均不可用');
}

async function callModelOnce(baseUrl, model, apiKey, messages, brief) {
  const endpoint = baseUrl.endsWith('/v1') ? `${baseUrl}/chat/completions` : `${baseUrl}/v1/chat/completions`;

  const body = {
    model,
    messages,
    ...(brief ? { max_tokens: 50, stream: false } : { stream: false }),
  };

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);

  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      throw new Error(`HTTP ${resp.status}: ${errText.slice(0, 300)}`);
    }

    const json = await resp.json();
    const content = json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content
      : JSON.stringify(json);

    return brief ? content.slice(0, 200) : content;
  } finally {
    clearTimeout(timeout);
  }
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('==========================================');
  console.log('  八字命理 · AI 解读 服务已启动');
  console.log('  排盘引擎：mingyu-core（免费开源）');
  console.log(`  访问地址: http://localhost:${PORT}`);
  console.log('==========================================');
  console.log('');
});
