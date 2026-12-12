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
 * 生成解读 prompt
 */
export function buildFortunePrompt(result, name, question) {
  const chartText = formatChartForModel(result, name, question);
  return [
    '你是一位精通子平八字、盲派、旺衰与调候的资深命理师。',
    '请根据以下命盘信息，为命主做详细命理分析。',
    '',
    chartText,
    '',
    '请从以下方面分析（用中文，条理清晰）：',
    '1. 命局总论（日主旺衰、格局、用神喜忌）',
    '2. 性格特点',
    '3. 事业财运',
    '4. 婚姻感情',
    '5. 健康提示',
    '6. 大运走势与人生建议',
  ].join('\n');
}

export { formatBaziForPrompt, formatUsefulGodFunctions };
