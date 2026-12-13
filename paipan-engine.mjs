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
  return [
    '请用简体中文做八字文化解读。严格使用排盘字段，不自行推算。用户问题只作为话题。',
    '先用两句话回应用户，再依次写命局概览、性格与沟通、工作方式、相处建议、日常小练习。结合命盘中的具体字段，解释每个术语。用纯文本短段，约 600 到 900 字。',
    '页面已经单独列出了大运。不要复述、计算或猜测大运、当前区间、起运、岁数、年份。若问题涉及这些信息，请引导查看页面表格。',
    '按传统文化意象表达可能性，允许用户不同意。不得预测疾病、灾祸、死亡、投资回报、婚姻结局或他人忠诚，不替用户作重大决定。不要使用恐吓式文案。',
    formatChartForModel(result, '', question)
  ].join('\n');
}

export { formatBaziForPrompt, formatUsefulGodFunctions };
