// 一宫一景，读星、看环境、落到一件小事。以下均为见山原创文化解说。
const houses={
  命宫:['自己的处事方式','在什么样的地方，你更容易按自己的节奏做事？','给自己留一刻钟，不看消息，把今天最在意的一件事写下来。'],
  兄弟:['手足与同辈','在熟悉的人面前，谁常做决定，谁默默收尾？','下次分工时，把你愿意做和需要帮忙的事各说一件。'],
  夫妻:['亲密关系','上次聊得很投机，是在什么时候、什么地方？','找一段不被打扰的时间，问问对方最近最期待的事。'],
  子女:['陪伴与传承','和晚辈或新人一起做事时，留给对方多少试错的空间？','下次想直接示范时，先听听对方准备从哪一步开始。'],
  财帛:['资源的取舍','最近哪些场合让你更容易临时改变花钱计划？','回看昨天的一笔开销，记下它满足了什么需要。'],
  疾厄:['作息与日常节奏','一天里，哪个时段最容易被琐事填满？','从今天的安排里腾出一段不被打扰的空白。这个宫位不作健康判断。'],
  迁移:['外出与新环境','换个场所后，哪些原来难开始的事变得容易了？','换一条熟悉而安全的路散步，留意一个以前没注意过的细节。'],
  仆役:['朋友与合作','一群人一起做事时，哪些期待还没有说出口？','找一位伙伴各自说说，这次合作做到什么程度就算完成。'],
  官禄:['做事与职责','在哪里做事，你既有自主权，又能得到需要的反馈？','选一件正在做的事，和搭档对齐下一步的交付内容。'],
  田宅:['居所与归属感','家里哪一处让你一坐下就能安心？','整理一小块最常使用的桌面，留一件看着就喜欢的东西。'],
  福德:['内心的满足','最近哪一段没有安排的时间，让你感到充实？','给本周留半小时，只做一件没有人要求你做的事。'],
  父母:['长辈与师友','哪些来自长辈的习惯，至今还影响你的选择？','挑一件从长辈那里学来的小事，想想今天会怎样做。']
};
const images={
  紫微:'统筹全局，想想谁来拿主意',天机:'变通和谋划，试想第二种走法',太阳:'照亮他人，留意自己的付出能否被看见',
  武曲:'执行和取舍，盘点手里的资源',天同:'从容自在，给紧绷的安排留点余地',廉贞:'分寸与原则，把界限说清楚',
  天府:'保管与积累，看看什么值得留住',太阴:'沉静与照料，听听没说出口的需要',贪狼:'好奇和欲望，辨认自己最想体验的事',
  巨门:'辨析和表达，问清一句有歧义的话',天相:'协调与支持，听听双方各自的立场',天梁:'护持与经验，想想谁能给出提醒',
  七杀:'决断和开拓，先看清要承担的责任',破军:'拆旧立新，分清该改和该留的部分'
};
const ziEl=id=>document.getElementById(id);
let zChart, related;
const houseName=p=>p.name==='命宫'?'命宫':p.name+'宫';
const majors=p=>p.main.map(s=>s.name).join('、')||'无主星';
const starText=s=>s.name+(s.light?'〔'+s.light+'〕':'')+(s.change?'化'+s.change:'');
const palaceOrder='巳午未申辰酉卯戌寅丑子亥';
const coords=[[1,1],[1,2],[1,3],[1,4],[2,1],[2,4],[3,1],[3,4],[4,1],[4,2],[4,3],[4,4]];
const titles=['天 · 星象','地 · 环境','人 · 行动'];
function chartWheel(chart){
  zChart=chart;
  ziEl('brief').textContent=(chart.late?'晚子按次日 · ':'')+chart.date+'　'+chart.time+'　'+chart.sex+'　农历'+chart.lunar+'　'+chart.pillars;
  const center='<div class="hub"><small>见 山 · 星 图</small><strong>'+chart.phase+'</strong><span>命宫在'+chart.lifeBranch+'　身宫在'+chart.bodyBranch+'</span><span>命主'+chart.soul+'　身主'+chart.body+'</span></div>';
  const tiles=Array.from(palaceOrder,(b,n)=>{
    const i=chart.cells.findIndex(p=>p.branch===b),p=chart.cells[i];
    const symbols=p.main.concat(p.minor).map(s=>s.change).join('');
    return '<button class="palace" data-palace="'+i+'" style="grid-area:'+coords[n].join('/')+'" aria-label="'+houseName(p)+'，'+p.stem+b+'，'+majors(p)+(p.body?'，身宫':'')+'">'+
     '<span class="branch">'+p.stem+b+' <em>'+(p.body?'身':'')+symbols+'</em></span>'+
     '<strong>'+houseName(p)+'</strong><span class="stars">'+(p.main.map(s=>s.name).join(' ')||'空宫')+'</span><small>'+p.range.join('–')+'</small></button>';
  });
  ziEl('wheel').innerHTML=tiles.join('')+center;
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
  const heading=houseName(p)+(p.body?' · 身宫':'')+'　'+houses[p.name][0];
  ziEl('reading').innerHTML='<h3>'+heading+'</h3><p class="meta">三合　'+houseName(a)+'、'+houseName(b)+'　／　对宫　'+houseName(o)+'</p>'+
    '<div class="steps" role="group" aria-label="天地人读盘">'+titles.map((label,n)=>'<button data-step="'+n+'">'+label+'</button>').join('')+'</div><div id="lesson"></div>';
  step(0);
}
function step(n){
  const [p,a,b,o]=related.map(k=>zChart.cells[k]);
  const [,where,action]=houses[p.name];
  for(const button of ziEl('reading').querySelectorAll('button'))button.setAttribute('aria-pressed',Number(button.dataset.step)===n);
  const focus=p.main.length?p:o;
  const note=focus.main.map(s=>'<p><b>'+s.name+'</b>的意象是'+images[s.name]+'。</p>').join('');
  const changes={禄:'资源与所得',权:'主导与责任',科:'学习与声誉',忌:'牵挂与反复'};
  const four=related.flatMap(k=>{
    const cell=zChart.cells[k];
    return cell.main.concat(cell.minor).filter(s=>s.change).map(s=>houseName(cell)+'的'+s.name+'化'+s.change+'，可从「'+changes[s.change]+'」去想。')
  });
  const sky='<p>本宫主星　'+(p.main.map(starText).join('、')||'空宫，参看对宫'+houseName(o)+'的'+majors(o))+'</p>'+
    (p.minor.length?'<p>辅星　'+p.minor.map(starText).join('、')+'</p>':'')+note+
    '<details class="guide"><summary>展开三方四正与生年四化</summary>'+
    related.map(k=>zChart.cells[k]).map(c=>'<p>'+houseName(c)+' · '+c.stem+c.branch+'　'+(c.main.concat(c.minor).map(starText).join('、')||'无主辅星')+'</p>').join('')+
    four.map(t=>'<p>'+t+'</p>').join('')+'</details>';
  const earth='<p>'+where+'</p><p>把「'+houses[p.name][0]+'」放进对宫「'+houses[o.name][0]+'」的场景里看。环境一变，你的反应会变吗？</p>';
  const human='<p><b>今日一试</b>　'+action+'</p><p>再点亮三合的'+houseName(a)+'或'+houseName(b)+'，从另一个角度想想这件事。</p>';
  ziEl('lesson').innerHTML=[sky,earth,human][n];
}
ziEl('wheel').addEventListener('click',e=>{
  const b=e.target.closest('[data-palace]');if(b)selectPalace(Number(b.dataset.palace));
});
ziEl('reading').addEventListener('click',e=>{
  const b=e.target.closest('[data-step]');if(b)step(Number(b.dataset.step));
});
ziEl('toLife').addEventListener('click',readLife);
ziEl('chartForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const btn=ziEl('cast');
  btn.disabled=true;btn.textContent='正在排盘…';ziEl('error').textContent='';
  try{
    const {year,month,day,hour,gender}=readBirthFields();
    const response=await fetch('/api/ziwei',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year,month,day,hour,gender})});
    const data=await response.json();
    if(!response.ok||!data.result)throw Error(data.error||'暂时无法排盘');
    chartWheel(data.result);
    ziEl('emptyState').hidden=true;
    ziEl('resultContent').hidden=false;
    ziEl('resultContent').focus({preventScroll:true});
    if(window.innerWidth<=900)ziEl('resultContent').scrollIntoView({block:'start'});
  } catch(err){
    ziEl('error').textContent=err.message||'请稍后重试';
    ziEl('resultContent').hidden=true;
    ziEl('emptyState').hidden=false;
  } finally {btn.disabled=false;btn.textContent='起 星 盘　✦'}
});
