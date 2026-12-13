// 一宫一景，读星、看环境、落到一件小事。以下均为见山原创文化解说。
const houses={
  命宫:['遇事怎么拿主意','在什么样的地方，你更容易按自己的节奏做事？','给自己留一刻钟，不看消息，把今天最在意的一件事写下来。'],
  兄弟:['和同辈怎么分工','在熟悉的人面前，谁常做决定，谁默默收尾？','下次分工时，把你愿意做和需要帮忙的事各说一件。'],
  夫妻:['两个人怎么相处','上次聊得很投机，是在什么时候、什么地方？','找一段不被打扰的时间，问问对方最近最期待的事。'],
  子女:['怎么带孩子和新人','和晚辈或新人一起做事时，留给对方多少试错的空间？','下次想直接示范时，先听听对方准备从哪一步开始。'],
  财帛:['钱怎么花','最近哪些场合让你更容易临时改变花钱计划？','回看昨天的一笔开销，记下它满足了什么需要。'],
  疾厄:['忙起来怎么休息','一天里，哪个时段最容易被琐事填满？','从今天的安排里腾出一段不被打扰的空白。这个宫位不作健康判断。'],
  迁移:['到了陌生地方','换个场所后，哪些原来难开始的事变得容易了？','换一条熟悉而安全的路散步，留意一个以前没注意过的细节。'],
  仆役:['和朋友怎么互相帮忙','一群人一起做事时，哪些期待还没有说出口？','找一位伙伴各自说说，这次合作做到什么程度就算完成。'],
  官禄:['工作怎么安排','在哪里做事，你既有自主权，又能得到需要的反馈？','选一件正在做的事，和搭档对齐下一步的交付内容。'],
  田宅:['住得舒不舒服','家里哪一处让你一坐下就能安心？','整理一小块最常使用的桌面，留一件看着就喜欢的东西。'],
  福德:['怎样才会开心','最近哪一段没有安排的时间，让你感到充实？','给本周留半小时，只做一件没有人要求你做的事。'],
  父母:['怎么跟长辈沟通','哪些来自长辈的习惯，至今还影响你的选择？','挑一件从长辈那里学来的小事，想想今天会怎样做。']
};

const ziEl=id=>document.getElementById(id);
let zChart, related;
const houseName=p=>p.name==='命宫'?'命宫':p.name+'宫';
const majors=p=>p.main.map(s=>s.name).join('、')||'无主星';

const palaceOrder='巳午未申辰酉卯戌寅丑子亥';
const coords=[[1,1],[1,2],[1,3],[1,4],[2,1],[2,4],[3,1],[3,4],[4,1],[4,2],[4,3],[4,4]];
const titles=['星名意思','联系生活','可以试试'];
function chartWheel(chart){
  zChart=chart;
  ziEl('brief').textContent=(chart.late?'晚子按次日 · ':'')+chart.date+'　'+chart.time+'　'+chart.sex+'　农历'+chart.lunar+'　'+chart.pillars;
  const center='<div class="hub"><small>见 山 · 星 图</small><strong>'+chart.phase+'</strong><span>命宫在'+chart.lifeBranch+'　身宫在'+chart.bodyBranch+'</span><span>命主'+chart.soul+'　身主'+chart.body+'</span><button id="explainCell"></button></div>';
  const tiles=Array.from(palaceOrder,(b,n)=>{
    const i=chart.cells.findIndex(p=>p.branch===b),p=chart.cells[i];
    const symbols=p.main.concat(p.minor).map(s=>s.change).join('');
    return '<button class="palace" data-palace="'+i+'" style="grid-area:'+coords[n].join('/')+'" aria-label="'+houseName(p)+'，'+p.stem+b+'，'+majors(p)+(p.body?'，身宫':'')+'">'+
     '<span class="branch">'+p.stem+b+' <em>'+(p.body?'身':'')+symbols+'</em></span>'+
     '<strong>'+houseName(p)+'</strong><span class="stars">'+(p.main.map(s=>s.name).join(' ')||'空宫')+'</span><small>'+p.range.join('–')+'</small></button>';
  });
  ziEl('wheel').innerHTML=tiles.join('')+center;
  ziEl('centerText').innerHTML=starGuide.chartNotes(chart);
  readLife();
}
function readLife(){selectPalace(zChart.cells.findIndex(p=>p.name==='命宫'))}
function selectPalace(i){

  related=[0,4,8,6].map(offset=>(i+offset)%12);
  for(const b of ziEl('wheel').querySelectorAll('button')){
    const level=related.indexOf(Number(b.dataset.palace));
    b.dataset.relation=['self','three','three','other'][level]||'';
    b.setAttribute('aria-pressed',level===0);
  }
  const [p,a,b,o]=related.map(k=>zChart.cells[k]);
  const today=dailyLife.describe(p,o);
  ziEl('explainCell').textContent='看白话解读 ↓';
  const topic=cell=>houses[cell.name][0];
  ziEl('litNote').innerHTML='<summary>点了'+houseName(p)+'，为什么另外三格也亮了？</summary>'+
    '<p>你选的是<b>'+houseName(p)+'</b>，聊的是「'+topic(p)+'」。其他三格可以帮你从不同角度想同一件事。</p>'+
    '<p><i>◇ '+houseName(a)+'、'+houseName(b)+'</i> 分别聊「'+topic(a)+'」和「'+topic(b)+'」。<strong>◉ '+houseName(o)+'</strong> 在正对面，聊的是「'+topic(o)+'」。</p>'+
    '<p>'+today.link+'</p><p>把这四格放在一起看，传统上叫'+starGuide.link('三方四正')+'。亮起几格和吉凶无关。</p>';
  ziEl('reading').innerHTML='<h3>'+houseName(p)+' · '+topic(p)+'</h3>'+dailyLife.reading(p,o)+
    '<details class="z-basis"><summary>想看星盘里的依据？展开看主星和宫位</summary>'+
    '<p class="meta">一起看　'+houseName(a)+'、'+houseName(b)+'　／　正对面　'+houseName(o)+'</p>'+starGuide.intro(p,o)+
    '<div class="steps" role="group" aria-label="详细解读">'+titles.map((label,n)=>'<button data-step="'+n+'">'+label+'</button>').join('')+'</div><div id="lesson"></div></details>';
  step(0);
}
function step(n){
  const [p,a,b,o]=related.map(k=>zChart.cells[k]);
  const [,where,action]=houses[p.name];
  for(const button of ziEl('reading').querySelectorAll('[data-step]'))button.setAttribute('aria-pressed',Number(button.dataset.step)===n);
  const earth='<p>'+where+'</p><p>'+houseName(o)+'在正对面，也可以一起看。'+houses[o.name][1]+'</p>';
  const human='<p><b>今天就能试</b>　'+action+'</p><p>试过之后想想，哪一步比平常容易了？哪里还不顺手？</p>';
  ziEl('lesson').innerHTML=n===0?starGuide.sky(p,a,b,o):n===1?earth:human;
}
ziEl('wheel').addEventListener('click',e=>{
  if(e.target.closest('#explainCell')){
    openReading();return;
  }
  const b=e.target.closest('[data-palace]');if(b)selectPalace(Number(b.dataset.palace));
});
ziEl('reading').addEventListener('click',e=>{
  const b=e.target.closest('[data-step]');if(b)step(Number(b.dataset.step));
});
ziEl('toLife').addEventListener('click',readLife);
// 盘面按主题排列。落点用宫名找回生辰盘的原始索引，整轮不修改排盘数据。
const zSectors=Object.keys(houses);
const zThemes=['性格','同辈','感情','晚辈','花钱','作息','出门','朋友','工作','居家','放松','长辈'];
const zSpinText='排盘并转动　✦';
let zRemaining=[], zAngle=0, zLast=-1, zBusy=false;

function buildOrbit(){
  const slice='M -54.86 -204.78 A 212 212 0 0 1 54.86 -204.78 L 23.81 -88.87 A 92 92 0 0 0 -23.81 -88.87 Z';
  const bands=zSectors.map((key,i)=>'<g id="zSlice'+i+'" transform="rotate('+i*30+')">'+
    '<path class="z-sector" d="'+slice+'" fill="'+['#18354b','#352c46','#11404a','#1d2e48'][i%4]+'" stroke="#ce9f695e"/>'+
    '<path class="z-glint" d="M0 -207 L2 -201 L7 -199 L2 -197 L0 -191 L-2 -197 L-7 -199 L-2 -201 Z"/>'+
    '<text y="-157">'+houseName({name:key})+'</text><text class="z-theme" y="-119">'+zThemes[i]+'</text></g>').join('');
  const ticks=Array.from({length:72},(_,i)=>'<path transform="rotate('+(5*i)+')" stroke="#f8cf8a" stroke-opacity="'+(i%3?'.45':'.95')+'" d="M0 -224v'+(i%3?4:9)+'"/>').join('');
  ziEl('zRing').innerHTML='<svg viewBox="-240 -240 480 480" xmlns="http://www.w3.org/2000/svg" fill="none" text-anchor="middle">'+
    '<circle r="231" fill="#0d2134" stroke="#f4c577" stroke-width="2"/><circle r="227" stroke="#eab17388"/>'+
    ticks+bands+'<circle r="212" stroke="#eac283"/><circle r="94" stroke="#edbe80"/>'+
    '<circle r="88" stroke="#eac283" stroke-dasharray="1 6"/><circle r="77" stroke="#edbe8077"/></svg>';
}
function pickPalace(remaining,last) {
  if(!remaining.length) remaining.push(...zSectors.keys());
  let k=Math.floor(Math.random()*remaining.length);
  if(remaining.length===12 && remaining[k]===last) k=(k+1+Math.floor(Math.random()*11))%12;
  return remaining.splice(k,1)[0];
}
function landingAngle(current,index){
  const extra=(360-30*index-current%360+360)%360;
  return current+4*360+extra;
}
function zLock(locked){
  zBusy=locked;
  for(const item of ziEl('chartForm').elements) item.disabled=locked;
  for(const id of ['zSpin','zAgain','mapTab','orbitTab']) ziEl(id).disabled=locked;
}
function switchView(isOrbit) {
  ziEl('orbitPane').hidden=!isOrbit;
  ziEl('mapPane').hidden=isOrbit;
  ziEl('compareChart').hidden=!isOrbit;
  ziEl('orbitTab').setAttribute('aria-pressed',String(isOrbit));
  ziEl('mapTab').setAttribute('aria-pressed',String(!isOrbit));
  if(isOrbit && zLast>=0) selectPalace(zChart.cells.findIndex(p=>p.name===zSectors[zLast]));
}
function prepareOrbit(){
  zRemaining=[]; zLast=-1; zAngle=0;
  ziEl('zRing').style.transform='rotate(0deg)';
  buildOrbit();
  switchView(true);
  ziEl('emptyState').hidden=false;
  ziEl('resultContent').hidden=true;
  ziEl('zModes').hidden=true;
  ziEl('zResult').hidden=true;
  ziEl('zSpinLabel').textContent='开盘';
  ziEl('zSpin').setAttribute('aria-label','按填写的生辰排盘并转动');
  ziEl('zMeter').textContent='✦　十二宫 · 观星轮　✦';
  ziEl('spinStatus').textContent='';
  ziEl('cast').textContent=zSpinText;
}
function revealPalace(index){
  const position=zChart.cells.findIndex(p=>p.name===zSectors[index]);
  const p=zChart.cells[position], opposite=zChart.cells[(position+6)%12];
  const today=dailyLife.describe(p,opposite);
  selectPalace(position);
  ziEl('zSlice'+index).classList.add('z-hit');
  ziEl('zMeter').textContent='本轮已点亮　'+(12-zRemaining.length)+' / 12 宫';
  ziEl('zHeading').textContent=today.question;
  ziEl('zInsight').textContent=today.example;
  ziEl('zInvite').textContent=today.summary;
  ziEl('zResult').hidden=false;
  ziEl('resultContent').hidden=false;
  ziEl('spinStatus').textContent='✦　'+houseName(p)+' · '+houses[p.name][0]+'　✦';
  const label=zRemaining.length?'再转一宫':'十二宫已集齐，开启新一轮';
  ziEl('zAgain').textContent=zRemaining.length?label:'开启新一轮';
  ziEl('zSpinLabel').textContent=zRemaining.length?'再转':'新一轮';
  ziEl('zSpin').setAttribute('aria-label',label);
  ziEl('cast').textContent=zRemaining.length?'再转一宫　✦':'开启新一轮　✦';
  ziEl('zResult').scrollIntoView({block:'nearest'});
}
async function spinPalace(){
  if(zBusy) return;
  if(!zChart){ziEl('chartForm').requestSubmit();return}
  zLock(true);
  const disc=ziEl('zRing');
  if(zLast>=0) ziEl('zSlice'+zLast).classList.remove('z-hit');
  ziEl('zModes').hidden=false;
  switchView(true);
  ziEl('emptyState').hidden=true;
  ziEl('resultContent').hidden=true;
  ziEl('zResult').hidden=true;
  ziEl('spinStatus').textContent='星轮流转，正在挑选这一宫…';
  ziEl('zSpinLabel').textContent='转动中';
  ziEl('cast').textContent='星轮转动中…';
  ziEl('zMeter').textContent='本轮已点亮　'+(zRemaining.length?12-zRemaining.length:0)+' / 12 宫';
  ziEl('zModes').scrollIntoView({block:'nearest'});
  ziEl('orbitPane').scrollIntoView({block:'nearest'});
  const index=pickPalace(zRemaining,zLast);
  const end=landingAngle(zAngle,index);
  const rotate=angle=>'rotate('+angle+'deg)';
  try{
    if(disc.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const motion=disc.animate([{transform:rotate(zAngle)},{transform:rotate(end)}],
        {duration:3400,easing:'cubic-bezier(.15,.65,.13,1)'});
      await motion.finished.catch(()=>{});
    }
  }finally{
    zLast=index;
    zAngle=end%360;
    disc.style.transform=rotate(zAngle);
    zLock(false);
    revealPalace(index);
  }
}
function openReading(){
  ziEl('reading').focus({preventScroll:true});
  ziEl('reading').scrollIntoView({block:'start'});
}
buildOrbit();
ziEl('zRead').addEventListener('click',openReading);
ziEl('zAgain').addEventListener('click',spinPalace);
ziEl('zSpin').addEventListener('click',spinPalace);
ziEl('mapTab').addEventListener('click',()=>switchView(false));
ziEl('compareChart').addEventListener('click',()=>{
  switchView(false);
  ziEl('zModes').scrollIntoView({block:'start'});
  ziEl('mapTab').focus({preventScroll:true});
});
ziEl('orbitTab').addEventListener('click',()=>switchView(true));
ziEl('chartForm').addEventListener('change',()=>{
  if(zBusy) return;
  zChart=null;
  ziEl('error').textContent='';
  prepareOrbit();
});
ziEl('chartForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(zBusy) return;
  if(zChart) return spinPalace();
  const {year,month,day,hour,gender}=readBirthFields();
  zLock(true);
  ziEl('cast').textContent='正在排盘…';
  ziEl('error').textContent='';
  try{
    const response=await fetch('/api/ziwei',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year,month,day,hour,gender})});
    const data=await response.json();
    if(!response.ok||!data.result) throw Error(data.error||'暂时无法排盘');
    chartWheel(data.result);
  }catch(err){
    zChart=null;
    prepareOrbit();
    ziEl('error').textContent=err.message||'请稍后重试';
    return;
  }finally{zLock(false)}
  await spinPalace();
});
ziEl('returnSpin').addEventListener('click',()=>{
  switchView(true);
  ziEl('zModes').scrollIntoView({block:'start'});
  ziEl('zSpin').focus({preventScroll:true});
});
