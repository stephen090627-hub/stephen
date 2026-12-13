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

const { describe, expand } = require('./insight');
// A browser request never supplies the destination of the service key.
const baseUrl = (process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
const deepSeek = new URL(baseUrl).hostname === 'api.deepseek.com';
const configuredModel = process.env.LLM_MODEL || (deepSeek ? 'deepseek-flash' : 'deepseek-chat');
const model = deepSeek && configuredModel === 'deepseek-chat' ? 'deepseek-flash' : configuredModel;
const apiKey = process.env.DEEPSEEK_API_KEY;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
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
  let pathname;
  try { pathname = new URL(req.url, 'http://localhost').pathname; }
  catch { return sendJson(res, 400, { error: '无效路径' }); }
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','same-origin');
  if(req.method === 'POST') {
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
      return sendJson(res,415,{error:'请使用 JSON 格式'});
    }
    if(req.headers['sec-fetch-site']==='cross-site') return sendJson(res,403,{error:'请从本站进入'});
    res.setHeader('Cache-Control', 'no-store');
  }
  if(req.method === 'HEAD') req.method='GET';
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'GET' && pathname.startsWith('/static/')) {
    return serveStatic(res, pathname);
  }
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    return serveStatic(res, '/night.html');
  }
  if (req.method === 'GET' && ['/paipan','/paipan/'].includes(pathname)) {
    return serveStatic(res, '/index.html');
  }
  if(req.method==='GET' && ['/stars','/stars/'].includes(pathname)) {
    return serveStatic(res,'/stars.html');
  }
  if(req.method==='GET' && ['/ziwei','/ziwei/'].includes(pathname)) {
    return serveStatic(res, '/ziwei.html');
  }
  if(req.method==='POST' && pathname==='/api/ziwei') {
    let data;
    try { data=await readBody(req); }
    catch { return sendJson(res,400,{error:'请填写有效的公历日期和时间'}); }
    try { return sendJson(res,200,{result:require('./ziwei').natal(data)}); }
    catch(err) {
      if(err instanceof RangeError) return sendJson(res,400,{error:'请核对公历日期、时间和性别'});
      return sendJson(res,500,{error:'这次星盘未能生成，请稍后重试'});
    }
  }
  if (req.method === 'GET' && pathname === '/healthz') {
    return sendJson(res, 200, {ok:true, version:'jianshan-night-4'});
  }
  if (req.method === 'POST' && pathname === '/api/insight') {
    let card;
    try { card=describe(await readBody(req)); } catch {}
    if(!card) return sendJson(res,400,{error:'无效卡片或问题'});
    try {
      const answer = await expand(card, messages => callModel(messages, 480, 19500));
      return sendJson(res,200,{source:'model',answer});
    } catch {
      return sendJson(res,503,{error:'暂时无法生成补充解读'});
    }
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
  if(path.dirname(filePath) !== path.join(__dirname,'public')) {
    return sendJson(res,404,{error:'Not found'});
  }
  res.setHeader('Cache-Control',filePath.endsWith('.webp')?'public, max-age=86400':'no-cache');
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
    req.setEncoding('utf8');
    req.on('data', chunk => {
      if (body.length + chunk.length > 16384) return reject(new Error('输入过长'));
      body += chunk;
    });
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
    const { birth } = data;
    if (!birth || typeof birth !== 'object') return sendJson(res,400,{error:'请补全出生信息'});
    const mod = await getPaipanModule();
    const result = mod.paipan(birth);
    const prompt = mod.buildFortunePrompt(result, birth.name, birth.question);

    if(data.promptOnly === true) return sendJson(res,200,{prompt});
    let answer, source = 'model';
    try {
      if(data.localOnly === true) throw new Error('Local');
      answer = await callModel([{role:'user',content:prompt}],2400,60000);
      if (/[0-9一二三四五六七八九十]+\s*(周岁|虚岁|岁)|大运.{0,3}[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/.test(answer)) {
        throw new Error('Unexpected time range');
      }
    } catch {
      const li = await getLocalInterpreter();
      answer = li.buildAnalysis(result, birth.name, birth.question);
      source = 'local';
    }
    sendJson(res, 200, { result: summarizeChart(result), chartText: mod.formatChartForModel(result, birth.name, birth.question), answer, source });
  } catch (e) {
    sendJson(res, 500, { error: '算命失败：' + e.message });
  }
}

// 测试连接
async function handleTestConnection(req, res) {
  try {
    await readBody(req);
    await callModel([{role:'user',content:'请只回答 OK'}], 40, 12000);
    sendJson(res,200,{ok:true,message:'服务连接成功'});
  } catch {
    sendJson(res,200,{ok:false,message:'模型暂时不可用，仍可使用本地排盘。'});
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

// Bounded server-side calls. Do not forward the key to a fallback host or redirect.
let calls = 0, start = Date.now(), inFlight = 0;
async function callModel(messages, maxTokens, timeoutMs) {
  if(!apiKey && deepSeek) throw new Error('Not configured');
  if(Date.now() - start > 60000) { start = Date.now(); calls = 0; }
  if(calls >= 40 || inFlight >= 8) throw new Error('Busy');
  calls++; inFlight++;
  try {
    const endpoint = baseUrl + (baseUrl.endsWith('/v1') ? '' : '/v1') + '/chat/completions';
    const headers = {'Content-Type':'application/json'};
    if(apiKey) headers.Authorization = 'Bearer '+apiKey;
    const response = await fetch(endpoint,{
      method:'POST', headers, redirect:'error', signal:AbortSignal.timeout(timeoutMs),
      body:JSON.stringify({
        model, messages, max_tokens:maxTokens, stream:false,
        ...(deepSeek ? {thinking:{type:'disabled'}} : {})
      })
    });
    if(!response.ok) throw new Error('Model response unavailable');
    const reply=(await response.json()).choices?.[0];
    const answer=reply?.message?.content;
    if(typeof answer !== 'string' || !answer.trim() || reply.finish_reason==='length') throw new Error('No reply');
    return answer.trim();
  } finally {
    inFlight--;
  }
}

function sendJson(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

module.exports = {server};
if (require.main === module) server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('==========================================');
  console.log('  八字命理 · AI 解读 服务已启动');
  console.log('  排盘引擎：mingyu-core（免费开源）');
  console.log(`  访问地址: http://localhost:${PORT}`);
  console.log('==========================================');
  console.log('');
});
