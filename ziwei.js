// 本命盘只在站内计算。晚子时以次日早子排，确保跨月、跨年的分界一致。
const { astro } = require('iztro');
const branches='子丑寅卯辰巳午未申酉戌亥';
function natal(data={}) {
  const {year,month,day,hour,minute=0,gender}=data||{};
  if(![year,month,day,hour,minute].every(Number.isInteger) ||
      year<1920 || year>new Date().getFullYear() || month<1||month>12||
      day<1||day>new Date(Date.UTC(year,month,0)).getUTCDate()||
      hour<0||hour>23||minute<0||minute>59||!['male','female'].includes(gender)) {
    throw new RangeError('请核对公历日期、时间和性别');
  }
  const late=hour===23;
  const date=new Date(Date.UTC(year,month-1,day+Number(late))).toISOString().slice(0,10);
  const slot=Math.floor((hour+1)/2)%12;
  const chart=astro.bySolar(date,slot,gender==='male'?'男':'女',true,'zh-CN');
  const star=s=>({name:s.name,light:s.brightness||'',change:s.mutagen||''});
  const cells=chart.palaces.map(p=>({
    name:p.name, branch:p.earthlyBranch, stem:p.heavenlyStem,
    body:p.isBodyPalace, main:p.majorStars.map(star), minor:p.minorStars.map(star),
    range:p.decadal.range
  }));
  return {date,late,lunar:chart.lunarDate,time:branches[slot]+'时',sex:chart.gender,
    soul:chart.soul,body:chart.body,phase:chart.fiveElementsClass,
    lifeBranch:chart.earthlyBranchOfSoulPalace,bodyBranch:chart.earthlyBranchOfBodyPalace,
    pillars:chart.chineseDate,cells};
}
module.exports={natal};
