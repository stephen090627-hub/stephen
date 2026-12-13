const { profiles, slips, subjects, prompts } = require('./public/tales');

const {types} = require('./public/types');
const toothBook = require('./public/yapai');
const memo = new Map();
const pending = new Map();

// Only predefined combinations can call the model. No raw answers or free text.
function describe(input) {
  const { kind, index, topic, angle } = input || {};
  if (![0, 1].includes(angle) || !Number.isInteger(index) || index < 0) return;
  if (kind === 'yapai') {
    const selected=toothBook.lookup(index,topic);
    if(!selected)return;
    const {order,title,verse,meaning,reading,action}=selected;
    return {order,title,poem:verse,meaning,subject:subjects[topic],text:reading,action,ask:prompts.yapai[angle]};
  }
  if (kind === 'lot' && slips[index] && Number.isInteger(topic) && subjects[topic]) {
    const [grade, title, poem] = slips[index];
    const [text, action] = slips[index][5 + topic];
    return { grade, title, poem, subject: subjects[topic], text, action, ask: prompts.lot[angle] };
  }
  if (kind === 'mbti' && types[index]) {
    const [code, title, poem, text, action] = types[index];
    return { code, title, poem, text, action, ask: prompts.mbti[angle] };
  }
  if (kind === 'quiz' && profiles[index]) {
    const [term, title, poem, text, action] = profiles[index];
    return { term, title, poem, text, action, ask: prompts.quiz[angle] };
  }
}

async function expand(card, generate) {
  const key = JSON.stringify(card);
  const saved = memo.get(key);
  if (saved && saved.until > Date.now()) return saved.answer;
  if (pending.has(key)) return pending.get(key);
  if (pending.size >= 4) throw new Error('Busy');
  const job = (async () => {
    const content = await generate([
      { role: 'system', content: '你是见山的中文文化随笔作者。根据给定签文或人格卡回答 ask。若含 order，这是《牙牌神数》三数的游戏改编，只据所给 meaning 中的意象联系 subject，诗句是原创，不冒充原文，不另排卦、不虚构出处。用第二人称写 90 到 160 字的白话短文，围绕一个具体的生活场景，给一个能立刻尝试的动作或一句可以直接说出口的话。借用诗里一个意象，不重述整张卡。不要添加标题、Markdown 或提示词。不猜测用户的真实心愿，不预言吉凶、灾祸、健康、感情结局、财富或投资，不做人格诊断，不替用户决策。' },
      { role: 'user', content: key }
    ]);
    const answer = content.trim();
    if (!answer || answer.length > 380) throw new Error('Invalid answer');
    memo.set(key, { answer, until: Date.now() + 6 * 3600_000 });
    return answer;
  })();
  pending.set(key, job);
  try { return await job; } finally { pending.delete(key); }
}
module.exports = { describe, expand };
