// 前端交互逻辑
let chartResult = null;

// 默认配置
function getConfig() {
  let saved;
  try { saved = sessionStorage.getItem('mingli_session'); } catch {}
  if (saved) {
    try { return JSON.parse(saved); } catch (e) {}
  }
  return { baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-flash', apiKey: '' };
}

function saveConfig(cfg) {
  try { sessionStorage.setItem('mingli_session', JSON.stringify(cfg)); } catch { alert('浏览器未允许保存设置'); }
}

// Custom credentials stay in this tab and go directly to the chosen service.
async function personalReply(config, prompt) {
  const base = new URL(config.baseUrl);
  if (base.protocol !== 'https:') throw new Error('个人接口需要 HTTPS');
  const root = base.href.replace(/\/+$/, '');
  const endpoint = root + (root.endsWith('/v1') ? '' : '/v1') + '/chat/completions';
  const response = await fetch(endpoint, {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(60000),
    headers:{'Content-Type':'application/json', Authorization:'Bearer '+config.apiKey},
    body:JSON.stringify({model:config.model, messages:[{role:'user',content:prompt}],stream:false})
  });
  if(!response.ok) throw new Error('个人接口不可用');
  const answer = (await response.json()).choices?.[0]?.message?.content;
  if(!answer) throw new Error('未收到回复');
  return answer;
}

// ===== 出生日期：年/月/日 三栏下拉（移动端友好）=====
function fillDays() {
  const year = parseInt(document.getElementById('birthYear').value);
  const month = parseInt(document.getElementById('birthMonth').value);
  const daysInMonth = new Date(year, month, 0).getDate(); // 该月天数
  const daySel = document.getElementById('birthDay');
  const prev = parseInt(daySel.value) || 1;
  let html = '';
  for (let d = 1; d <= daysInMonth; d++) {
    html += `<option value="${d}">${d} 日</option>`;
  }
  daySel.innerHTML = html;
  daySel.value = Math.min(prev, daysInMonth);
}

function initDateSelects() {
  const yearSel = document.getElementById('birthYear');
  const monthSel = document.getElementById('birthMonth');
  const nowYear = new Date().getFullYear();
  let yHtml = '';
  for (let y = nowYear; y >= 1920; y--) {
    yHtml += `<option value="${y}" ${y === 1990 ? 'selected' : ''}>${y} 年</option>`;
  }
  yearSel.innerHTML = yHtml;

  let mHtml = '';
  for (let m = 1; m <= 12; m++) {
    mHtml += `<option value="${m}" ${m === 1 ? 'selected' : ''}>${m} 月</option>`;
  }
  monthSel.innerHTML = mHtml;

  fillDays();
  yearSel.addEventListener('change', fillDays);
  monthSel.addEventListener('change', fillDays);
}

initDateSelects();

// 表单提交
document.getElementById('fortuneForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const gender = document.querySelector('input[name="gender"]:checked').value;
  const year = parseInt(document.getElementById('birthYear').value);
  const month = parseInt(document.getElementById('birthMonth').value);
  const day = parseInt(document.getElementById('birthDay').value);
  const hour = parseInt(document.getElementById('birthHour').value);
  const minute = parseInt(document.getElementById('birthMinute')?.value || '0');
  const question = document.getElementById('question').value.trim();

  const birth = { name, gender, year, month, day, hour, minute, question };

  // 切换到加载状态
  const btn = document.getElementById('btnSubmit');
  const btnText = btn.querySelector('.btn-text');
  const btnLoading = btn.querySelector('.btn-loading');
  btn.disabled = true;
  btnText.hidden = true;
  btnLoading.hidden = false;

  document.getElementById('emptyState').hidden = true;
  document.getElementById('resultContent').hidden = false;

  try {
    // 排盘
    const paipanResp = await fetch('/api/paipan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ year, month, day, hour, minute, gender }),
    });
    const paipanData = await paipanResp.json();
    if (paipanData.error) throw new Error(paipanData.error);
    chartResult = paipanData.result;
    renderChart(chartResult);
    if (window.innerWidth <= 900) document.getElementById('resultContent').scrollIntoView({block:'start'});

    // 显示答案加载
    document.getElementById('answerText').innerHTML = '';
    document.getElementById('answerLoading').hidden = false;
    document.getElementById('answerSource').innerHTML = '';

    // 算命
    const config = getConfig();
    const fortuneResp = await fetch('/api/fortune', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ birth, promptOnly:Boolean(config.apiKey && config.baseUrl), localOnly:!config.baseUrl }),
    });
    let fortuneData = await fortuneResp.json();
    if (fortuneData.prompt) {
      try { fortuneData.answer = await personalReply(config, fortuneData.prompt); }
      catch {
        const fallback = await fetch('/api/fortune',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({birth,localOnly:true})});
        fortuneData = await fallback.json();
      }
    }

    document.getElementById('answerLoading').hidden = true;
    if (fortuneData.error) {
      document.getElementById('answerText').innerHTML =
        `<div style="color:#ef9a9a">❌ ${escapeHtml(fortuneData.error)}</div>`;
    } else {
      document.getElementById('answerText').textContent = fortuneData.answer || '（模型未返回内容）';
      const srcEl = document.getElementById('answerSource');
      if (srcEl) {
        if (fortuneData.source === 'local') {
          srcEl.innerHTML = '💡 本地规则引擎解读（接入大模型可获更详细分析，见右上角「接口设置」）';
        } else {
          srcEl.innerHTML = '⚡ AI 大模型解读';
        }
      }
    }
  } catch (err) {
    document.getElementById('answerLoading').hidden = true;
    document.getElementById('answerText').innerHTML =
      `<div style="color:#ef9a9a">❌ 请求失败：${escapeHtml(err.message)}</div>`;
  } finally {
    btn.disabled = false;
    btnText.hidden = false;
    btnLoading.hidden = true;
  }
});

// 渲染排盘
function renderChart(result) {
  // 基本信息
  const infoEl = document.getElementById('chartInfo');
  if (infoEl) {
    const lunar = result.lunarDate;
    const parts = [];
    if (result.gender) parts.push(result.gender);
    if (lunar) parts.push(`农历 ${lunar.year}年${lunar.monthName}${lunar.dayName}`);
    if (result.zodiac) parts.push(`生肖${result.zodiac}`);
    if (result.dayMaster) parts.push(`日主 ${result.dayMaster.gan}${result.dayMaster.element}（${result.dayMaster.yinYang}）`);
    if (result.mingGe) parts.push(`格局：${result.mingGe}`);
    if (result.strength) parts.push(`旺衰：${result.strength}`);
    infoEl.innerHTML = parts.map(p => `<span class="info-chip">${escapeHtml(p)}</span>`).join('');
  }

  // 四柱表
  const table = document.getElementById('chartTable');
  const pillars = result.pillars;

  table.innerHTML = pillars.map((p) => {
    const canggan = (p.canggan || []).map((g, i) => {
      const ss = (p.cangganShishen || [])[i];
      return ss ? `${g}(${ss})` : g;
    }).join(' ');
    const shensha = (p.shensha || []).slice(0, 4).join(' ');
    return `
      <div class="chart-cell">
        <div class="pillar-type">${p.type}</div>
        <div class="gan">${p.gan}</div>
        <div class="zhi">${p.zhi}</div>
        <div class="shishen">${p.shishen || ''}</div>
        ${canggan ? `<div class="canggan">藏：${escapeHtml(canggan)}</div>` : ''}
        ${p.nayin ? `<div class="canggan">纳音：${p.nayin}</div>` : ''}
        ${shensha ? `<div class="canggan shensha">${escapeHtml(shensha)}</div>` : ''}
      </div>
    `;
  }).join('');

  // 五行
  const bar = document.getElementById('wuxingBar');
  const wxOrder = ['木', '火', '土', '金', '水'];
  const wxClass = { '木': 'wx-mu', '火': 'wx-huo', '土': 'wx-tu', '金': 'wx-jin', '水': 'wx-shui' };
  const present = result.wuxing?.present || [];
  const dominant = result.wuxing?.dominant || [];
  bar.innerHTML = wxOrder.map(wx => {
    const has = present.includes(wx);
    const isDom = dominant.includes(wx);
    return `
      <div class="wuxing-item ${wxClass[wx]} ${has ? 'has' : 'missing'} ${isDom ? 'dom' : ''}">
        <div class="wx-name">${wx}</div>
        <div class="wx-count">${has ? '●' : '○'}</div>
      </div>
    `;
  }).join('');

  // 大运
  const dayun = document.getElementById('dayunList');
  const daYun = result.daYun || [];
  dayun.innerHTML = `<div class="dayun-list">` + daYun.map(d => `
    <div class="dayun-item">
      <span class="dy-gz">${d.ganZhi}</span> ${d.startAge}-${d.endAge}岁
    </div>
  `).join('') + `</div>`;
}

// 配置弹窗
document.getElementById('btnConfig').addEventListener('click', () => {
  const cfg = getConfig();
  document.getElementById('cfgBaseUrl').value = cfg.baseUrl;
  document.getElementById('cfgModel').value = cfg.model;
  document.getElementById('cfgApiKey').value = cfg.apiKey || '';
  document.getElementById('testResult').className = 'test-result';
  document.getElementById('testResult').textContent = '';
  document.getElementById('configModal').hidden = false;
});

document.getElementById('btnCloseModal').addEventListener('click', () => {
  document.getElementById('configModal').hidden = true;
});

document.getElementById('configModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('configModal')) {
    document.getElementById('configModal').hidden = true;
  }
});

document.getElementById('btnSaveConfig').addEventListener('click', () => {
  const cfg = {
    baseUrl: document.getElementById('cfgBaseUrl').value.trim(),
    model: document.getElementById('cfgModel').value.trim() || 'deepseek-flash',
    apiKey: document.getElementById('cfgApiKey').value.trim(),
  };
  saveConfig(cfg);
  document.getElementById('configModal').hidden = true;
});

document.getElementById('btnTestConn').addEventListener('click', async () => {
  const cfg = {
    baseUrl: document.getElementById('cfgBaseUrl').value.trim(),
    model: document.getElementById('cfgModel').value.trim() || 'deepseek-flash',
    apiKey: document.getElementById('cfgApiKey').value.trim(),
  };
  const resultEl = document.getElementById('testResult');
  resultEl.className = 'test-result';
  resultEl.textContent = '正在测试连接…';

  try {
    if(cfg.apiKey && cfg.baseUrl) {
      await personalReply(cfg, '请只回答 OK');
      resultEl.className='test-result ok';
      resultEl.textContent='个人接口已连接';
      return;
    }
    const resp = await fetch('/api/test-connection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    const data = await resp.json();
    if (data.ok) {
      resultEl.className = 'test-result ok';
      resultEl.textContent = '✅ 连接成功：' + data.message;
    } else {
      resultEl.className = 'test-result fail';
      resultEl.textContent = '❌ ' + data.message;
    }
  } catch (e) {
    resultEl.className = 'test-result fail';
    resultEl.textContent = '❌ 测试失败：' + e.message;
  }
});

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
