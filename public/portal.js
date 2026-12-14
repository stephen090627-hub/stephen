const $=id=>document.getElementById(id),scene=$('scene'),sheet=$('sheet');
const storageKey='jianshan-nights-v2',reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false,ac,sessionItems=[],persistent=true,pending,raf,playing=false,power=0,run=null,topic=0,answers=[],active=null,announcer,lastHit=0;
const labels=['心愿','情缘','前程'];
const num=n=>String(n).padStart(2,'0');
function safeItem(v){
 return v&&Number.isFinite(v.time)&&(v.kind==='lot'&&Number.isInteger(v.slot)&&v.slot>=0&&v.slot<7&&[0,1,2].includes(v.topic)&&Array.isArray(v.trace)&&v.trace.length<=500&&v.trace.every(x=>Number.isInteger(x)&&x>=0&&x<pegs.length)
 ||v.kind==='mbti'&&mountainType.valid(v.answers,v.form)
 ||v.kind==='quiz'&&Array.isArray(v.answers)&&[12,13].includes(v.answers.length)&&v.answers.every((x,i)=>Number.isInteger(x)&&x>=0&&x<(survey[i]||tie)[3].length)&&verdict(v.answers.slice(0,12)).split===(v.answers.length===13))
}
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))sessionItems=saved.filter(safeItem).slice(0,80)}catch{persistent=false}
function icon(key){
 let p={on:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/>',off:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',book:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m5-18v9l2-2 2 2V3"/>'};
 return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+p[key]+'</svg>'
}
function updateNav(){
 $('sound').innerHTML=icon(sound?'on':'off')+(sound?'音效开':'音效关');$('sound').setAttribute('aria-pressed',sound);
 $('album').innerHTML=icon('book')+'收藏册'+(sessionItems.length?' '+sessionItems.length:'')
}
function note(n=.5,t=.29,delay=0,vol=.055){
 if(!sound)return;
 try{if(!ac){const AC=window.AudioContext||window.webkitAudioContext;ac=new AC()}
 if(ac.state==='suspended')ac.resume();
 const at=ac.currentTime+delay;
 for(let [factor,strength] of [[1,1],[2.01,.22],[3.012,.069]]){
 let osc=ac.createOscillator(),amp=ac.createGain();osc.frequency.value=n*factor;osc.type='sine';amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(vol*strength,at+.008);amp.gain.exponentialRampToValueAtTime(.0001,at+t);osc.connect(amp);amp.connect(ac.destination);osc.start(at);osc.stop(at+t+.05);osc.onended=()=>{osc.disconnect();amp.disconnect()}}
 }catch{sound=false;updateNav();notify('此浏览器未启用音效')}
}
const tones=[392,440,523.25,587.33,659.25,784,880,1046];
function chord(){[0,2,4,5].forEach((x,i)=>note(tones[x],1.2,i*.12,.05))}
function notify(msg){clearTimeout(announcer);$('toast').textContent=msg;$('toast').hidden=false;announcer=setTimeout(()=>$('toast').hidden=true,1900)}
function modal(title,inside){$('sheetTitle').textContent=title;$('content').innerHTML=inside;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
function button(go,html,cls='quiet'){return '<button class="'+cls+'" data-go="'+go+'">'+html+'</button>'}
function setPage(mode,html){
 if (asking) asking.abort();
 if(sheet.open)sheet.close();cancelAnimationFrame(raf);clearTimeout(pending);playing=false;
 document.body.dataset.mode=mode;scene.innerHTML=html;scene.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)
}
// Each instrument has its own metalwork, glass and highlight. All paths are local.
function astroIcon(i){
 const gid='astro'+i, paint='url(#'+gid+')';
 const tints=[['#fff2b1','#f9b058','#bf4a28'],['#f3e4ff','#bc91ff','#633499'],['#d1fff4','#71e0d7','#165888'],['#e3f6ff','#83c2ff','#4941b7'],['#ffe1ef','#fb95bb','#c54982']][i];
 const defs='<defs><radialGradient id="'+gid+'" cx="28%" cy="19%" r="87%"><stop stop-color="#fff"/><stop offset=".2" stop-color="'+tints[0]+'"/><stop offset=".56" stop-color="'+tints[1]+'"/><stop offset="1" stop-color="'+tints[2]+'"/></radialGradient></defs>';
 const dot=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+paint+'"/>';
 const flare=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="'+paint+'" d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10"/>';
 const repeat=(n,art)=>Array.from({length:n},(_,j)=>'<g transform="rotate('+360*j/n+' 50 50)">'+art(j)+'</g>').join('');
 let art;
 if(i===0){
   art='<g stroke="currentColor" transform="rotate(-29 50 50)"><ellipse cx="50" cy="50" rx="47" ry="15" stroke-dasharray="2 3"/><path d="M4 48 Q10 29 55 36" stroke-width="1.5"/></g>'+
     dot(52,45,21)+'<path d="M37 42Q39 31 51 30" stroke="#fff6d8" stroke-width="2.4" stroke-linecap="round"/>'+
     '<path d="M9 65C6 89 87 55 91 29" stroke="currentColor" stroke-width="2"/>'+dot(18,67,4)+dot(78,24,3.5)+dot(65,77,3)+flare(25,29,7)
 }else if(i===1){
   art=repeat(8,()=>'<path d="M50 45C30 34 44 21 50 12C56 21 70 34 50 45Z" stroke="currentColor" fill="'+paint+'" fill-opacity=".25" stroke-width="1.4"/>')+
     repeat(8,()=>'<path d="M50 44Q42 32 50 20Q58 32 50 44" stroke="currentColor" opacity=".6" transform="rotate(22.5 50 50)"/>')+dot(50,50,11)+flare(49,48,5);
 }else if(i===2){
   art=repeat(8,j=>'<path stroke="currentColor" stroke-width="2.4" d="M40 12h'+(j&1?'8m4 0h8':'20')+'M40 17h'+(j&2?'8m4 0h8':'20')+'M40 22h'+(j&4?'8m4 0h8':'20')+'"/>')+
    '<circle cx="50" cy="50" r="21" stroke="currentColor" fill="#101a32"/><path fill="'+paint+'" d="M50 29a10.5 10.5 0 0 1 0 21a10.5 10.5 0 0 0 0 21A21 21 0 0 1 50 29Z"/><circle cx="50" cy="40" r="3.4" fill="#132641"/>'+dot(50,60,3.4);
 }else if(i===3){
   art='<g stroke="currentColor"><circle cx="50" cy="50" r="35" stroke-dasharray="1 4"/><ellipse transform="rotate(-45 50 50)" cx="50" cy="50" rx="47" ry="20" opacity=".52"/><path d="M14 57L31 33L55 43L69 23L83 34L72 59L55 43L40 68L58 78" stroke-width="1.7"/></g>'+
    [[14,57,4],[31,33,5],[69,23,4],[83,34,3],[72,59,4],[40,68,5],[58,78,4]].map(a=>dot(...a)).join('')+flare(55,43,12)+flare(28,53,5);
 }else{
   art='<path d="M56 13A37 37 0 1 0 86 64A33 33 0 0 1 56 13" fill="'+paint+'"/><path d="M51 16C7 25 10 85 60 85" stroke="#fff" opacity=".7"/>'+flare(61,43,17)+flare(80,24,7)+flare(48,59,5)+dot(73,56,2.8);
 }
 return '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true" class="dooricon">'+defs+art+'</svg>'
}
function home(){
 active=null;
 const paths=[
   ['弹弹乐 · 求一签','拉杆发射，求一支牙牌签','game'],
   ['MBTI 十六型人格',mountainType.bankSize+' 题中随机抽 '+mountainType.size+' 题','quiz'],
   ['八字命理','排四柱，观五行与大运','/paipan'],
   ['紫微斗数','转动十二宫，读懂你的星盘','/ziwei'],
   ['十二星座','随机配对，真心话大冒险','/stars']
 ];
 const doors=paths.map(([title,desc,to],i)=>{
   const arrow='<svg class="doorway" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>';
   const content='<span class="facet"><span class="medal">'+astroIcon(i)+'</span>'+arrow+'<strong>'+title+'</strong><small>'+desc+'</small></span>';
   return to[0]==='/'?'<a class="door" href="'+to+'">'+content+'</a>':button(to,content,'door');
 }).join('');
 setPage('home','<section class="view home"><div class="hello"><div class="beacon" aria-hidden="true">✦</div><h1 tabindex="-1">今夜，<br>想问什么？</h1><p class="lead">求一支签，读一张星盘，听听内心的答案。</p></div><nav class="doors" aria-label="选择玩法">'+doors+'</nav></section>')
}
function game(){
 active=null;run=null;power=0;
 setPage('play','<section class="view grid game"><div class="game-left"><div class="kicker">问 事　·　七 签 台</div><h1 tabindex="-1">弹弹乐 · 求一签</h1><p class="intro">默念心事，下拉右侧红杆，松手发射金珠。</p><div class="group" role="group" aria-label="想问的主题">'+
 subjects.map((txt,i)=>'<button data-go="topic'+i+'" aria-pressed="'+(topic===i)+'">问'+txt+'</button>').join('')+
 '</div><div class="power"><div class="meter"><b style="width:0" id="strength"></b></div><div class="status" role="status" id="status">金珠落入哪一槽，便揭开哪一签。</div></div>'+
 '<div class="actions">'+button('fire','轻点发射　↑','gold')+button('home','回到渡口')+'</div><p class="small">落槽定签别，碰钉轨迹选取《牙牌神数》卦意，绘成专属符纹。</p></div>'+
 '<div class="board"><canvas id="machine" width="1440" height="1700" role="img" aria-label="金珠签台，七个签槽由左至右为小吉、上吉、中平、上上、小凶、中吉、后吉"></canvas><button class="pull" id="handle" aria-label="下拉后松手发射，或点按发射" title="向下拉动，松手发射"></button></div></section>');
 const c=$('machine'),bg=document.createElement('canvas');bg.width=1440;bg.height=1700;
 let bgctx=bg.getContext('2d');bgctx.scale(2,2);cabinet(bgctx);
 const ctx=c.getContext('2d');ctx.scale(2,2);const handle=$('handle');
 let dragId=null,start=0;
 function paint(p,pt=null,slot=-1,flashes=[],tail=[]){ctx.clearRect(0,0,720,850);ctx.drawImage(bg,0,0,720,850);hardware(ctx,p,'',pt,slot,flashes,tail)}
 function strength(v){power=v;$('strength').style.width=(v*100)+'%';paint(v);$('status').textContent='蓄力 '+Math.round(v*100)+'% · 松手发射'}
 function disable(){playing=true;handle.disabled=true;document.querySelectorAll('.group button,[data-go="fire"]').forEach(b=>b.disabled=true)}
 function fire(v){
  if(!playing)disable();
  run=roll(v);
  $('status').textContent='问'+subjects[topic]+' · 金珠出发了';note(330,.8);$('strength').style.width='0%';
  let last=-1,fx=[],now0=performance.now();
  const anim=t=>{
   let elapsed=(t-now0)*(reduce?2.5:1.1),i=Math.max(0,Math.min(run.f.length-1,Math.floor(elapsed/5)));
   for(let j=last+1;j<=i;j++){
     let hit=run.f[j][3];
     if(hit>=0){fx.push({id:hit,frame:j});if(t-lastHit>50){note(tones[(hit+1)%7],.41,0,.038);lastHit=t}}
   }
   last=i;fx=fx.filter(f=>i-f.frame<56);fx.forEach(f=>f.life=1-(i-f.frame)/56);
   const tail=[];if(!reduce)for(let a=Math.max(0,i-28);a<i;a+=2)tail.push(run.f[a]);
   let done=i===run.f.length-1;
   paint(v*Math.max(0,1-elapsed/120),run.f[i],done?run.slot:-1,reduce?[]:fx,tail);
   if(!done){raf=requestAnimationFrame(anim);return}
   if(run.slot<0||run.f[i][1]!==716){game();$('status').textContent='金珠还没落稳，请再发一次。';return}
   chord();$('status').textContent=numbered(run.slot)+' · '+slips[run.slot][0]+'　正在揭签…';
   const result={kind:'lot',edition:1,slot:run.slot,trace:traceOf(run),topic,time:Date.now()};
   pending=setTimeout(()=>showItem(result),1200)
  };
  raf=requestAnimationFrame(anim)
 }
 function auto(){if(playing||dragId!==null)return;disable();let t0=performance.now(),v=.35+Math.random()*.55;
  const ramp=now=>{let q=Math.max(0,Math.min(1,(now-t0)/(reduce?90:466)));strength(v*Math.sin(q*pi/2));$('status').textContent='正在拉动签台…';if(q<1)raf=requestAnimationFrame(ramp);else fire(v)};
  raf=requestAnimationFrame(ramp)}
 handle.addEventListener('pointerdown',e=>{if(playing||dragId!==null||e.button!==0)return;
   start=e.clientY;dragId=e.pointerId;handle.setPointerCapture(dragId);note(392,.2);strength(0)});
 const drag=y=>Math.min(1,Math.max(0,(y-start)*850/(c.getBoundingClientRect().height*200)));
 handle.addEventListener('pointermove',e=>{if(dragId===e.pointerId)strength(drag(e.clientY))});
 handle.addEventListener('pointerup',e=>{if(dragId!==e.pointerId)return;
   let v=drag(e.clientY);dragId=null;
   if(v<.035)auto();else fire(v)});
 function cancelled(e){if(e.pointerId===dragId){dragId=null;strength(0);$('status').textContent='再向下拉一次即可发射。'}}
 handle.addEventListener('pointercancel',cancelled);handle.addEventListener('lostpointercapture',cancelled);
 handle.addEventListener('click',e=>{if(e.detail===0)auto()});
 document.querySelector('[data-go="fire"]').addEventListener('click',auto);paint(0)
}
const drawKey='jianshan-mbti-draw-v1';
let drawHistory, quizForm, memoryOnly=false;
function beginQuiz(){
 // 只记住抽题进度，不记录未收藏的回答。禁用本机存储时，在当前页面内轮换。
 if(!memoryOnly)try{
   const saved=localStorage.getItem(drawKey);
   if(saved)drawHistory=JSON.parse(saved);
 }catch{}
 const next=mountainType.draw(drawHistory);
 quizForm=next.form;
 drawHistory=next.history;
 if(!memoryOnly)try{localStorage.setItem(drawKey,JSON.stringify(drawHistory))}catch{memoryOnly=true}
 answers=[];
 note(523,.7);
 ask();
}
function ask(previous){
 const i=answers.length,total=quizForm.length;
 const [,sceneText,question,x,y,chapter]=mountainType.question(quizForm,i);
 const choices=[x,y];
 setPage('quiz','<section class="view inner question"><div class="row"><div class="kicker">MBTI · '+chapter+'</div><div class="counter">'+num(i+1)+' <small>/ '+total+'</small></div></div>'+
 '<div class="meter"><b style="width:'+((i+1)/total*100)+'%"></b></div><h1 tabindex="-1"><span class="scene-intro">'+sceneText+'</span><b>'+question+'</b></h1><div class="choices">'+
 choices.map((txt,j)=>button('choose'+j,'<i>'+'AB'[j]+'</i><span>'+txt+'</span><em>'+(previous===j?'上次选择':'→')+'</em>',previous===j?'choice prior':'choice')).join('')+
 '</div><div class="row back">'+button('prev',i?'← 上一题':'← 回到渡口')+(i?'<span class="small">选平常更自然的做法</span>':button('reset','换一组题 ↻'))+'</div><p class="small origin">本次从 '+mountainType.bankSize+' 道原创情境题中随机抽取 '+total+' 道。<br>按第一反应选择即可，非官方 MBTI® 测评。</p></section>')
}
function choose(index){
 if(![0,1].includes(index)||answers.length>=quizForm.length)return;
 answers.push(index);note(tones[answers.length%6],.44);
 if(answers.length<quizForm.length)ask();
 else{chord();showItem({kind:'mbti',time:Date.now(),answers:answers.slice(),form:quizForm})}
}
function getTooth(v){
 return v.kind==='lot'&&v.edition===1?toothBook.lookup(toothBook.pick(v.slot,v.trace),v.topic):null
}
function toothStrip(t){
 return '<div class="tooth-strip"><span>牙牌三数</span>'+t.order.split(' ').map((label,i)=>'<b><small>'+['初','次','末'][i]+'</small>'+label+'</b>').join('')+'</div>'
}
function toothSource(v,t){
 const count=v.trace.length;
 modal('这一签的来处',toothStrip(t)+
   '<p>金珠落入第 '+(v.slot+1)+' 槽，签台给出「'+slips[v.slot][0]+'」。轨迹留下 '+count+' 个碰钉记号，按'+(count%2?'奇':'偶')+'数选用本槽的第'+(count%2?'二':'一')+'组，题为「'+t.title+'」。连续碰到同一颗金钉只记一次。</p>'+
   '<p><b>书中卦意</b>　'+t.meaning+'</p><p><b>问'+subjects[v.topic]+'</b>　'+t.reading+'</p>'+
   '<p class="small">岳庆山樵《牙牌神数》按三次排牌的开数分等，再顺序查卦。见山从书中选取 14 组，用一次落珠选一组。七槽签别、题名、诗句和分题解读为游戏改编，未模拟完整排牌。</p>'+
   '<a class="book-link" href="'+toothBook.url+'" rel="noopener noreferrer" target="_blank">查阅《牙牌神数》馆藏影印本 ↗</a>'+button('dismiss','回到签面','gold'))
}
function itemLabel(v){
 if(v.kind==='lot')return (getTooth(v)?.title||slips[v.slot][1])+'符 · '+slips[v.slot][0];
 const profile=v.kind==='mbti'?mountainType.score(v.answers,v.form).card:profiles[verdict(v.answers).index];
 return profile.slice(0,2).join(' · ')
}
function typeBreakdown(){
 const r=mountainType.score(active.answers,active.form);
 const blocks=r.rows.map(({topic,pair,left,right,count,picks,letter,name,detail})=>
  '<div class="score"><b>'+letter+' · '+name+'</b>　'+topic+'<div class="split"><span>'+pair[0]+' '+left+' '+count+'</span><div class="ratio"><i style="width:'+count*20+'%"></i></div><span>'+(5-count)+' '+right+' '+pair[1]+'</span></div>'+
  '<div>'+detail+'</div>'+(count===2||count===3?'<div class="small">两侧只差一票，换个情境也可能有不同选择。</div>':'')+
  '<details><summary>查看这 5 次选择</summary>'+picks.map(p=>'<p class="small">第 '+p.seq+' 题 · '+p.scene+p.prompt+'<br><b>'+p.letter+'</b>　'+p.text+'</p>').join('')+'</details></div>'
 ).join('');
 modal(r.code+' 是怎么算的？','<p>每个维度有 5 题，每题给一侧记一票。四组中票数较多的字母，依次拼成你的类型。票数只描述本次选择，不能衡量能力。</p>'+blocks+button('dismiss','看懂了','gold'))
}
function saved(v){return sessionItems.some(x=>x.time===v.time)}
function showItem(v){
 active=v;
 const lot=v.kind==='lot', modern=v.kind==='mbti';
 const result=lot?null:modern?mountainType.score(v.answers,v.form):verdict(v.answers);
 const tooth=getTooth(v);
 const item=lot?slips[v.slot]:modern?result.card:profiles[result.index],cardTitle=lot?(tooth?.title||item[1])+'符':item[0]+' · '+item[1];
 const sub=lot?('问'+subjects[v.topic]+'　/　'+numbered(v.slot)+' · '+item[0]):modern?(v.form?'十六型人格　/　情境测试':'十六型人格　/　山行记'):'旧藏 · 节气人格';
 const details=tooth?'<b>卦意</b>　'+tooth.meaning+'</p><p class="explain"><b>问'+subjects[v.topic]+'</b>　'+tooth.reading:lot?item[5+v.topic][0]:item[3];
 const act=tooth?tooth.action:lot?item[5+v.topic][1]:item[4];
 const tags=tooth?toothStrip(tooth):lot?'':modern?'<button class="tags type-tags" data-go="why" aria-label="查看四个字母和对应题目">'+result.rows.map(row=>'<span><b>'+row.letter+'</b> '+row.name+'</span>').join('')+'</button>':'<div class="tags">'+result.traits.map((a,k)=>'<span>'+facets[k][a]+'</span>').join('')+'</div>';
 let paid=saved(v);
 setPage('read','<section class="view grid reading'+(modern?' type-reading':'')+'"><div><div class="kicker">'+sub+'</div><h1 tabindex="-1">'+cardTitle+'</h1>'+
 '<p class="poem">'+(tooth?.verse||item[2])+'</p>'+tags+'<p class="explain">'+details+'</p><p class="advice"><b>'+(lot?'今日宜':'试试看')+'</b>'+act+'</p>'+
 '<div class="actions">'+button('insight','✦ AI 追问','gold')+button('poster',lot?'保存符箓':'保存人格卡','mini')+button('save',paid?'已收藏 · 查看':'收藏','mini')+'</div>'+
 '<div class="linkline">'+button('why',tooth?'看牙牌出处':lot?'这签怎么来的？':modern?'看四维解读':'为什么是我？')+button(lot?'again':'reset',lot?'再求一签':'换一组再测')+button(lot?'quiz':'game',lot?'测 MBTI →':'去求签 →')+'</div>'+
 '<p class="small">'+(tooth?'据《牙牌神数》卦意改写 · 仅供民俗娱乐':lot?'签别是一种民俗游戏意象，不能预测吉凶。':modern?'见山原创趣味问答，非官方 MBTI® 测评。':'旧版节气卡已保留。再测会进入十六型问答。')+'</p></div>'+
 '<figure class="card '+(lot?'':'person')+'"><button data-go="poster" aria-label="放大查看'+cardTitle+'"><canvas id="image"></canvas></button><figcaption>'+(lot?'金珠留迹 · 轻点看大图':'见山图鉴 · 轻点看大图')+'</figcaption></figure></section>');
 if(lot)drawTalisman($('image'),v.slot,v.topic,v.trace,tooth);
 else if(modern)drawPrint($('image'),[2,0,3,3,1,2,0,3,1,1,0,2,2,0,1,3][result.index],{name:cardTitle,quote:item[2],id:result.index,type:result.code,legend:result.rows.map(x=>x.name).join(' · ')});
 else drawPersona($('image'),result.index)
}
let asking;
function insight() {
 const questions = prompts[getTooth(active)?'yapai':active.kind];
 modal('再问一句', '<p class="small">点选后，AI 只会看到本张卡的公开文案和所选问题。不会上传逐题答案、生辰或金珠轨迹。</p><div class="choices">'+questions.map((q,i)=>button('ask'+i,q,'choice')).join('')+'</div><div id="extra" aria-live="polite"></div>');
}
async function askMore(angle) {
 const card = active, area = $('extra');
 if (asking) asking.abort();
 const controller = new AbortController();
 asking = controller;
 const timer = setTimeout(()=>controller.abort(), 23000);
 const payload = getTooth(card) ? {kind:'yapai', index:toothBook.pick(card.slot,card.trace), topic:card.topic, angle} : card.kind === 'lot'
  ? {kind:card.kind, index:card.slot, topic:card.topic, angle}
  : {kind:card.kind, index:card.kind==='mbti'?mountainType.score(card.answers,card.form).index:verdict(card.answers).index, angle};
 const controls = sheet.querySelectorAll('[data-go^="ask"]');
 controls.forEach((b,i)=>b.setAttribute('aria-pressed',i===angle));
 area.textContent='正在解读…';
 try {
  const response = await fetch('/api/insight', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload), signal:controller.signal
  });
  if(!response.ok) throw new Error();
  const data=await response.json();
  if(!data.answer) throw new Error();
  if(asking===controller) area.textContent='AI 解读\n'+data.answer;
 } catch {
  if(asking===controller) area.textContent='暂时没有收到 AI 回复。原卡已保留，可以再点一次重试。';
 } finally {
  clearTimeout(timer);
  if(asking===controller) asking=null;
 }
}
sheet.addEventListener('close',()=>{ if(asking) asking.abort() });
function why(){
 if(getTooth(active))return toothSource(active,getTooth(active));
 if(active.kind==='mbti')return typeBreakdown();
 let v=active;
 if(v.kind==='lot'){
 let changes=['这支签读作日常的小收获。','适合表达善意、把握机会。','水波平稳，留些时间观察。','借月满的意象说圆满。','「小凶」在这里是一句放慢脚步的提醒，不预示坏事。','借同舟的意象提醒你寻求协作。','「后吉」借破晓比喻耐心。'];
 modal('这一签的来处','<p>你问的是「'+subjects[v.topic]+'」。金珠从左数落入第 '+(v.slot+1)+' 槽，对应「'+slips[v.slot][0]+'」。'+changes[v.slot]+'</p><p>符正中的线取自金珠碰过的金钉，空心圆标记碰撞位置。拉力与碰撞会改变落点，签别由落槽决定。解签只根据主题和落槽选取，不读取心里默念的内容。</p><p class="small">符图为原创民俗风插画，不含个人资料。</p>')
 }else{
 let r=verdict(v.answers);
 modal('为什么是「'+profiles[r.index][0]+'」？','<p>你在 '+v.answers.length+' 道题中的选择，组成了四个倾向。第一项有三种，其他各有两种，共有 24 种组合。</p>'+
 r.votes.map((v,j)=>'<div class="score"><b>'+['回应他人','恢复精力','面对任务','探索兴趣'][j]+' · '+facets[j][r.traits[j]]+'</b><div class="small">'+v.map((n,k)=>facets[j][k]+' '+n+' 票').join('　')+'</div></div>').join('')+
 '<p class="small">'+(v.answers.length===13?'前三种回应各一票，最后用加试题决定倾向。':'')+'节气是这组答案的文学比喻，和生日无关。问卷与分类均为原创。</p>')
 }
}
function poster(){
 let name=itemLabel(active),src=$('image').toDataURL('image/png');
 modal(name,'<img alt="'+name+'" src="'+src+'"><a class="gold" href="'+src+'" download="见山-'+name+'.png">保存图片 · PNG</a><p class="small">也可长按图片或右键另存。图片不含你的逐题回答。</p>')
}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(sessionItems));persistent=true}catch{persistent=false}updateNav()}
function saveItem(){if(saved(active))return album();
 if(sessionItems.length>=80)return modal('收藏册已满','<p>可先将喜欢的卡片存为图片，再移除旧记录。</p>'+button('album','查看收藏','gold'));
 sessionItems.unshift(active);persist();document.querySelector('[data-go="save"]').textContent='已收藏 · 查看';notify(persistent?'已收入本机收藏册':'当前浏览器仅本次有效')
}
function album(){
 const codes=new Set(sessionItems.filter(s=>s.kind==='mbti').map(o=>mountainType.score(o.answers,o.form).code));
 let lots=new Set(sessionItems.filter(s=>s.kind==='lot').map(o=>o.slot)),styles=new Set(sessionItems.filter(s=>s.kind==='quiz').map(o=>verdict(o.answers).index));
 modal('我的收藏册','<p>签别 '+lots.size+' / 7　·　十六型人格 '+codes.size+' / 16'+(styles.size?'　·　节气旧藏 '+styles.size:'')+'</p><p class="small">'+(persistent?'仅保存在这个浏览器。清除浏览器数据会丢失记录。':'当前浏览器不可保存，记录仅本次有效。')+'</p>'+
 (sessionItems.length?sessionItems.map((v,i)=>'<div class="entry">'+button('view'+i,'<b>'+itemLabel(v)+'</b><span class="small">'+new Date(v.time).toLocaleDateString('zh-CN')+'　'+(v.kind==='lot'?(getTooth(v)?'牙牌 · ':'旧藏 · ')+'问'+subjects[v.topic]:v.kind==='mbti'?'十六型人格':'节气旧藏')+'</span>','entryTitle')+button('forget'+i,'移除','quiet')+'</div>').join(''):'<p>还没有藏品。求签或完成人格问答后，可以把喜欢的卡片收进来。</p>')+button('dismiss','返回','gold'))
}
function act(a){
 if(a==='home')home();
 else if(a==='sound'){sound=!sound;updateNav();note(659,.58)}
 else if(a==='game'){topic=0;note(440,.7);game()}
 else if(a==='again'){topic=active.topic;game()}
 else if(a==='quiz'||a==='reset')beginQuiz();
 else if(a.startsWith('choose'))choose(+a.slice(6));
 else if(a==='prev'){if(!answers.length)home();else{ask(answers.pop())}}
 else if(a==='dismiss')sheet.close();
 else if(a==='album')album();
 else if(a==='save')saveItem();
 else if(a==='poster')poster();
 else if(a==='why')why();
 else if(a==='insight')insight();
 else if(a==='ask0'||a==='ask1')askMore(Number(a.slice(-1)));
 else if(a==='about')modal('渡口小记','<p><b>弹弹乐 · 求签</b><br>选一个主题，心里默念一件事。向下拖红色拉杆，松手发射。也能直接点「轻点发射」，或在签台页按空格。落槽后自动揭签。每槽配两组《牙牌神数》卦意，碰钉轨迹的记号数决定选哪组。签面可查看三数和书中意象。</p><p><b>MBTI 十六型人格</b><br>从 160 道原创题里随机抽 20 道，涵盖日常、朋友、工作、旅行、兴趣、城市、亲密相处和星际奇遇。每个维度 5 题，完成后点「看四维解读」可逐题核对。仅供自我探索，非官方测评。</p><p><b>十二星座</b><br>聚会时轮流选星座和性别，一部手机就能随机配对玩真心话大冒险。同星座也能加入，每轮换搭档。切到「单人 / 双人问答」还可以查星座、抽话题、猜答案。</p><p><b>八字命理与紫微斗数</b><br>用公历生日和出生时间排四柱或十二宫。紫微转盘随机选一宫开始解读。切换到完整命盘，点选任一宫位，就能同时看到三合宫与对宫。</p><p class="small">签文与问答由本站创作。AI 追问由服务器按卡片和预设问题生成，可复用相同结果。为减少重题，浏览器会记住抽题进度。只有主动收藏后才会在本机保存签纹或答题选项。</p>'+button('dismiss','明白了','gold'));
 else if(a.startsWith('view'))showItem(sessionItems[+a.slice(4)]);
 else if(a.startsWith('forget')){let i=+a.slice(6);modal('移除此项收藏？','<p>'+itemLabel(sessionItems[i])+' 将从本机收藏册移除。已经下载的图片会保留。</p><div class="actions">'+button('album','取消','mini')+button('confirm'+i,'确认移除','mini')+'</div>')}
 else if(a.startsWith('confirm')){sessionItems.splice(+a.slice(7),1);persist();if(active&&!saved(active)&&$('image'))document.querySelector('[data-go="save"]').textContent='收藏';album()}
 else if(a.startsWith('topic')&&!playing){topic=+a.slice(5);document.querySelectorAll('.group button').forEach((b,i)=>b.setAttribute('aria-pressed',topic===i));note(tones[topic],.46)}
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(!b||b.disabled)return;
 const go=()=>act(b.dataset.go);
 if(b.matches('.door')&&typeof starFlight!=='undefined')starFlight.launch(b,go);
 else go()});
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!sheet.open&&!e.repeat&&document.body.dataset.mode==='play'&&!e.target.closest('button,a')){
 e.preventDefault();document.querySelector('[data-go="fire"]').click()}
});
updateNav();home();
