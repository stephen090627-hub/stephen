/**
 * 排盘引擎封装 —— 基于 mingyu-core（免费开源 AGPL）
 * 提供统一的排盘接口，返回结构化结果 + 专业提示词
 */

import { calculateBaziChartFromInput, formatBaziForPrompt, formatUsefulGodFunctions } from 'mingyu-core/bazi';

/**
 * 排盘
 * @param {object} birth { year, month, day, hour, minute, gender }
 */
export function paipan(birth) {
  const { year, month, day, hour, gender } = birth;
  const minute = birth.minute || 0;
  const g = gender === 'male' ? 'male' : 'female';

  const result = calculateBaziChartFromInput({
    year, month, day,
    birthHour: hour,
    birthMinute: minute,
    gender: g,
  });

  return result;
}

/**
 * 生成可发送给大模型解读的专业排盘提示词
 */
export function formatChartForModel(result, name, question) {
  let text = '';
  if (name) text += `姓名：${name}\n`;
  text += formatBaziForPrompt(result);
  if (question) text += `\n\n【命主问题】${question}`;
  return text;
}

/**
 * 生成解读 prompt（深度专业版）
 */
export function buildFortunePrompt(result, name, question) {
  const chartText = formatChartForModel(result, name, question);
  return [
    '你是一位精通子平八字、盲派、旺衰、格局与调候的资深命理师，拥有数十年实战经验。',
    '请根据以下命盘信息，为命主做一份深入、专业、详尽的命理分析报告。',
    '',
    '【要求】',
    '- 用简体中文，条理清晰，分章节论述。',
    '- 不要只说结论，要结合具体的天干地支、十神、神煞、大运流年展开论证，说清楚"为什么"。',
    '- 语气专业但不玄乎，避免空话套话，要落到实处、有针对性。',
    '- 每个章节要有具体细节，可适当举例。',
    '',
    '【命盘信息】',
    chartText,
    '',
    '【请务必按以下八个部分完整分析】',
    '一、命局总论：日主旺衰与格局判定，喜用神与忌神的五行及十神，命局整体气象、先天优势与短板。',
    '二、性格特质：结合日主五行、十神组合、日支藏干，详细刻画性格的正反两面。',
    '三、事业财运：适合的行业方向、事业格局高低、正财偏财走势、创业还是稳定就业更有利、求财要点。',
    '四、婚姻感情：配偶宫与配偶星分析，感情特征、适合的伴侣类型、感情与婚姻的时机与注意事项。',
    '五、健康提示：五行偏枯对应的脏腑薄弱环节，需重点养护的方面，结合大运流年提示健康风险期。',
    '六、六亲与社交：父母、兄弟姐妹、子女缘分，以及人际关系、贵人运势。',
    '七、大运详批：逐一分析每个大运（十年一步）的吉凶与人生主题，指出关键转折期。',
    '八、开运建议：颜色、方位、职业、数字等喜忌，以及当下与未来几年的运势提醒。',
    '',
    question ? `【命主特别关心的问题】${question}\n\n请在报告最后，专门针对这个问题给出具体、可操作的分析与建议。` : '',
    '最后请附一句简短总结（一句话概括命主一生运势的核心特征）。',
  ].filter(Boolean).join('\n');
}

export { formatBaziForPrompt, formatUsefulGodFunctions };
