/**
 * 本地规则解读引擎（ESM）
 * 当大模型接口不可用时，基于 mingyu-core 排盘结果做命理规则解读
 */

// 五行生克
const SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
const KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };

const WX_PERSONALITY = {
  '木': '仁慈正直，有生长向上的精神，性格温和有主见，但有时固执。',
  '火': '热情开朗，行动力强，光明磊落，但易急躁冲动。',
  '土': '稳重厚道，诚信可靠，包容力强，但偏保守迟缓。',
  '金': '果断刚毅，重情重义，做事干脆利落，但有时过于刚硬。',
  '水': '聪明灵活，善于变通，思维敏捷，但易多虑优柔。',
};

const WX_CAREER = {
  '木': '教育、文化、出版、医药、园艺、服装、环保',
  '火': '能源、电子、餐饮、传媒、娱乐、科技、美容',
  '土': '房地产、建筑、农业、金融、仓储、中介',
  '金': '金融、机械、五金、汽车、军警、法律、珠宝',
  '水': '贸易、物流、旅游、水产、酒水、咨询、互联网',
};

const WX_HEALTH = {
  '木': '肝胆、筋、眼睛、神经',
  '火': '心脏、血液、小肠、眼睛',
  '土': '脾胃、肌肉、消化系统',
  '金': '肺、呼吸道、大肠、皮肤',
  '水': '肾脏、膀胱、泌尿系统、耳朵',
};

const SHISHEN_MEANING = {
  '比肩': '自我、同辈、竞争、独立',
  '劫财': '破财、合作、争夺、社交',
  '食神': '才华、口福、享受、创造力',
  '伤官': '聪明、叛逆、表达、艺术',
  '偏财': '横财、投资、慷慨、交际',
  '正财': '正财、稳定收入、务实、节俭',
  '七杀': '魄力、压力、竞争、事业心',
  '正官': '名誉、地位、自律、责任',
  '偏印': '偏门学问、玄学、孤僻、悟性',
  '正印': '学识、贵气、长辈、庇护',
};

export function buildAnalysis(result, name, question) {
  const dayGan = result.dayMaster.gan;
  const dayWx = result.dayMaster.element;
  const yinYang = result.dayMaster.yinYang === '阳' ? '阳' : '阴';

  // 旺衰（来自 mingyu-core 分析）
  const strengthStatus = result.analysis?.dayMasterStrength?.status || '中和';
  const mingGe = result.analysis?.mingGe?.pattern || '';

  const lines = [];

  lines.push(`【命理分析报告】${name ? name + ' · ' : ''}${result.gender === 'male' ? '男命（乾造）' : '女命（坤造）'}`);
  lines.push('');

  // 一、命局总论
  lines.push('一、命局总论');
  lines.push(`日主为【${dayGan}${dayWx}】，${yinYang}${dayWx}之命。`);
  lines.push(`出生：${result.lunarDate?.year}年${result.lunarDate?.monthName}${result.lunarDate?.dayName}，生肖属${result.zodiac}。`);
  if (mingGe) lines.push(`格局：${mingGe}。`);
  lines.push(`日主旺衰：${strengthStatus}。`);

  // 取用神
  const usefulGod = result.analysis?.usefulGod || result.analysis?.yongshen;
  if (usefulGod && typeof usefulGod === 'object' && !Array.isArray(usefulGod)) {
    const fav = usefulGod.favorable || usefulGod.primaryFavorable || [];
    const unfav = usefulGod.unfavorable || [];
    const primary = usefulGod.primaryFavorable || [];
    if (primary.length) lines.push(`取用神：以【${primary.join('、')}】为主用。`);
    if (fav.length) lines.push(`喜用：${fav.join('、')}。`);
    if (unfav.length) lines.push(`忌神：${unfav.join('、')}。`);
  } else if (usefulGod) {
    const desc = typeof usefulGod === 'string' ? usefulGod : JSON.stringify(usefulGod);
    lines.push(`取用神：${desc.slice(0, 120)}。`);
  } else {
    // 简单推断
    if (strengthStatus === '偏弱' || strengthStatus === '弱') {
      lines.push(`取用神：以生扶日主（印、比劫）为用。`);
    } else if (strengthStatus === '偏旺' || strengthStatus === '旺') {
      lines.push(`取用神：以克泄耗日主（官杀、食伤、财）为用。`);
    } else {
      lines.push(`取用神：五行中和，随岁运平衡取舍。`);
    }
  }
  lines.push('');

  // 二、性格
  lines.push('二、性格特点');
  lines.push(WX_PERSONALITY[dayWx]);
  lines.push('');

  // 三、事业财运
  lines.push('三、事业财运');
  lines.push(`日主五行属${dayWx}，适合从事与${dayWx}相关的行业：${WX_CAREER[dayWx]}等方向较为有利。`);
  lines.push('');

  // 四、婚姻感情
  lines.push('四、婚姻感情');
  lines.push(result.gender === 'male'
    ? '男命以财星为妻，命局中财星的多寡强弱，决定感情缘分与婚姻状态。'
    : '女命以官星为夫，命局中官星的多寡强弱，决定感情缘分与婚姻状态。');
  lines.push('感情宜顺其自然，缘分到了自然水到渠成。');
  lines.push('');

  // 五、健康
  lines.push('五、健康提示');
  lines.push(`日主${dayWx}，需多加留意${WX_HEALTH[dayWx]}方面的养护。`);
  const present = result.wuxingStrength?.present || [];
  const missing = result.wuxingStrength?.missing || [];
  if (missing && missing.length) {
    lines.push(`命局五行缺${missing.join('、')}，可适当通过佩戴、方位、颜色等补益。`);
  }
  lines.push('');

  // 六、大运走势
  lines.push('六、大运走势与人生建议');
  const cycles = (result.luckInfo?.cycles || []).filter(c => !c.isXiaoyun);
  if (cycles.length) {
    lines.push(`大运排布：${cycles.map(c => `${c.ganZhi}(${c.age}-${c.age + 9}岁)`).join('，')}。`);
  }
  if (result.luckInfo?.startInfo) {
    lines.push(`起运：${result.luckInfo.startInfo}。`);
  }
  lines.push('人生建议：认清自身优势与短板，顺势而为，把握有利岁运进取，逆势时守成为上。');
  lines.push('');

  if (question) {
    lines.push(`关于「${question}」：`);
    lines.push('建议结合命局喜用与大运走势综合判断，具体应期需结合流年细批。');
    lines.push('');
  }

  lines.push('（本报告由本地规则引擎生成，仅供参考娱乐。接入大模型可获得更深入解读。）');

  return lines.join('\n');
}
