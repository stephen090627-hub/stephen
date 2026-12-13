const $=id=>document.getElementById(id),scene=$('scene'),sheet=$('sheet');
const storageKey='jianshan-nights-v2',reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false,ac,sessionItems=[],persistent=true,pending,raf,playing=false,power=0,run=null,topic=0,answers=[],active=null,announcer,lastHit=0;
const labels=['心愿','情缘','前程'];
const num=n=>String(n).padStart(2,'0');
function safeItem(v){
 return v&&Number.isFinite(v.time)&&(v.kind==='lot'&&Number.isInteger(v.slot)&&v.slot>=0&&v.slot<7&&[0,1,2].includes(v.topic)&&Array.isArray(v.trace)&&v.trace.length<=500&&v.trace.every(x=>Number.isInteger(x)&&x>=0&&x<pegs.length)
 ||v.kind==='quiz'&&Array.isArray(v.answers)&&[12,13].includes(v.answers.length)&&v.answers.every((x,i)=>Number.isInteger(x)&&x>=0&&x<(survey[i]||tie)[3].length)&&verdict(v.answers.slice(0,12)).split===(v.answers.length===13))
}
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))sessionItems=saved.filter(safeItem).slice(0,80)}catch{persistent=false}
function icon(key){
 let p={on:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/>',off:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',book:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m5-18v9l2-2 2 2V3"/>'};
 return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+p[key]+'</svg>'
}
function sigil(flora){
 let petals='';
 if(flora){for(let j=0;j<12;j++)petals+='<path transform="rotate('+j*30+' 40 40)" d="M40 35Q30 27 40 14Q50 27 40 35Z"/>';petals+='<circle cx="40" cy="40" r="6" fill="#e6ae5b"/>'}
 else{petals='<path d="M18 51Q33 64 56 38T38 19Q20 24 22 45Q29 60 52 59" stroke-dasharray="2 3"/><circle cx="46" cy="31" r="10" fill="#e8a850"/><circle cx="43" cy="28" r="3" fill="#fff3b1"/>';for(let j=0;j<3;j++)for(let k=0;k<=j;k++)petals+='<circle cx="'+(34+11*k-j*5)+'" cy="'+(39+j*8)+'" r="2.6" fill="currentColor"/>'}
 return '<svg class="dooricon" viewBox="0 0 80 80" stroke="currentColor" stroke-width="1.3" fill="none" aria-hidden="true"><circle cx="40" cy="40" r="36"/><circle cx="40" cy="40" r="32" stroke-dasharray="1 3"/>'+petals+'</svg>'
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
function home(){
 active=null;
 setPage('home','<section class="view home inner"><div class="kicker">一 念 入 山</div><h1 tabindex="-1">今夜，想问什么？</h1><p class="lead">让一颗弹珠问事，或用十二道题问心。</p><div class="doors">'+
 button('game',sigil(false)+'<span><strong>弹弹乐 · 求一签</strong><small>心中默念，拉杆发射，揭签成符</small></span><span class="arrow">→</span>','door')+
 button('quiz',sigil(true)+'<span><strong>二十四节气人格</strong><small>从生活里的选择，看看你像哪个节气</small></span><span class="arrow">→</span>','door')+'</div></section>')
}
function game(){
 active=null;run=null;power=0;
 setPage('play','<section class="view grid game"><div class="game-left"><div class="kicker">问 事　·　七 签 台</div><h1 tabindex="-1">弹弹乐 · 求一签</h1><p class="intro">心里默念一件事。向下拉动右侧红色拉杆，松手发射金珠。</p><div class="group" role="group" aria-label="想问的主题">'+
 subjects.map((txt,i)=>'<button data-go="topic'+i+'" aria-pressed="'+(topic===i)+'">问'+txt+'</button>').join('')+
 '</div><div class="power"><div class="meter"><b style="width:0" id="strength"></b></div><div class="status" role="status" id="status">金珠落入哪一槽，便揭开哪一签。</div></div>'+
 '<div class="actions">'+button('fire','轻点发射　↑','gold')+button('home','回到渡口')+'</div><p class="small">碰过的金钉会化作符纹。你的心事无需输入。</p></div>'+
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
   const result={kind:'lot',slot:run.slot,trace:traceOf(run),topic,time:Date.now()};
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
function ask(){
 const i=answers.length,q=survey[i]||tie;
 setPage('quiz','<section class="view inner question"><div class="row"><div class="kicker">节 气 人 格</div><div class="counter">'+(i<12?num(i+1)+' <small>/ 12</small>':'<small>加试 · 最后一题</small>')+'</div></div>'+
 '<div class="meter"><b style="width:'+((i+1)/12*100)+'%"></b></div><h1 tabindex="-1">'+q[1]+'<br><b>'+q[2]+'</b></h1><div class="choices">'+
 q[3].map((txt,i)=>button('choose'+i,'<i>'+'ABC'[i]+'</i><span>'+txt+'</span><em>→</em>','choice')).join('')+
 '</div><div class="row back">'+button('prev',i?'← 上一题':'← 回到渡口')+'<span class="small">选最像你的，没有标准答案</span></div></section>')
}
function choose(index){
 const q=survey[answers.length]||tie;if(index>=q[3].length)return;
 answers.push(index);note(tones[answers.length%6],.44);
 if(answers.length<12||verdict(answers).split)ask();
 else{chord();showItem({kind:'quiz',time:Date.now(),answers:answers.slice()})}
}
function itemLabel(v){return v.kind==='lot'?slips[v.slot][1]+'符 · '+slips[v.slot][0]:profiles[verdict(v.answers).index].slice(0,2).join(' · ')}
function saved(v){return sessionItems.some(x=>x.time===v.time)}
function showItem(v){
 active=v;let lot=v.kind==='lot',result=lot?null:verdict(v.answers);
 const item=lot?slips[v.slot]:profiles[result.index],cardTitle=lot?item[1]+'符':item[0]+' · '+item[1];
 const sub=lot?('问'+subjects[v.topic]+'　/　'+numbered(v.slot)+' · '+item[0]):('节 气 人 格　/　'+num(result.index+1)+' · 24');
 const details=lot?item[5+v.topic][0]:item[3],act=lot?item[5+v.topic][1]:item[4];
 let tags=lot?'':'<div class="tags">'+result.traits.map((a,k)=>'<span>'+facets[k][a]+'</span>').join('')+'</div>';
 let paid=saved(v);
 setPage('read','<section class="view grid reading"><div><div class="kicker">'+sub+'</div><h1 tabindex="-1">'+cardTitle+'</h1>'+
 '<p class="poem">'+item[2]+'</p>'+tags+'<p class="explain">'+details+'</p><p class="advice"><b>'+(lot?'今日宜':'试试看')+'</b>'+act+'</p>'+
 '<div class="actions">'+button('insight','✦ AI 追问','gold')+button('poster',lot?'保存符箓':'保存人格卡','mini')+button('save',paid?'已收藏 · 查看':'收藏','mini')+'</div>'+
 '<div class="linkline">'+button('why',lot?'这签怎么来的？':'为什么是我？')+button(lot?'again':'reset',lot?'再求一签':'再测一次')+button(lot?'quiz':'game',lot?'测测人格 →':'去求签 →')+'</div>'+
 '<p class="small">'+(lot?'签别是一种民俗游戏意象，不能预测吉凶。':'原创趣味自测，仅描述本次选择，不作心理评估。')+'</p></div>'+
 '<figure class="card '+(lot?'':'person')+'"><button data-go="poster" aria-label="放大查看'+cardTitle+'"><canvas id="image"></canvas></button><figcaption>'+(lot?'金珠留迹 · 轻点看大图':'见山图鉴 · 轻点看大图')+'</figcaption></figure></section>');
 if(lot)drawTalisman($('image'),v.slot,v.topic,v.trace);
 else drawPersona($('image'),result.index)
}
let asking;
function insight() {
 const questions = prompts[active.kind];
 modal('再问一句', '<p class="small">点选后，AI 只会看到本张卡的公开文案和所选问题。不会上传逐题答案、生辰或金珠轨迹。</p><div class="choices">'+questions.map((q,i)=>button('ask'+i,q,'choice')).join('')+'</div><div id="extra" aria-live="polite"></div>');
}
async function askMore(angle) {
 const card = active, area = $('extra');
 if (asking) asking.abort();
 const controller = new AbortController();
 asking = controller;
 const timer = setTimeout(()=>controller.abort(), 23000);
 const payload = card.kind === 'lot'
  ? {kind:card.kind, index:card.slot, topic:card.topic, angle}
  : {kind:card.kind, index:verdict(card.answers).index, angle};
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
 let lots=new Set(sessionItems.filter(s=>s.kind==='lot').map(o=>o.slot)),styles=new Set(sessionItems.filter(s=>s.kind==='quiz').map(o=>verdict(o.answers).index));
 modal('我的收藏册','<p>签别 '+lots.size+' / 7　·　节气人格 '+styles.size+' / 24</p><p class="small">'+(persistent?'仅保存在这个浏览器。清除浏览器数据会丢失记录。':'当前浏览器不可保存，记录仅本次有效。')+'</p>'+
 (sessionItems.length?sessionItems.map((v,i)=>'<div class="entry">'+button('view'+i,'<b>'+itemLabel(v)+'</b><span class="small">'+new Date(v.time).toLocaleDateString('zh-CN')+'　'+(v.kind==='lot'?'问'+subjects[v.topic]:'节气人格')+'</span>','entryTitle')+button('forget'+i,'移除','quiet')+'</div>').join(''):'<p>还没有藏品。求签或完成人格问答后，可以把喜欢的卡片收进来。</p>')+button('dismiss','返回','gold'))
}
function act(a){
 if(a==='home')home();
 else if(a==='sound'){sound=!sound;updateNav();note(659,.58)}
 else if(a==='game'){topic=0;note(440,.7);game()}
 else if(a==='again'){topic=active.topic;game()}
 else if(a==='quiz'||a==='reset'){answers=[];note(523,.7);ask()}
 else if(a.startsWith('choose'))choose(+a.slice(6));
 else if(a==='prev'){if(!answers.length)home();else{answers.pop();ask()}}
 else if(a==='dismiss')sheet.close();
 else if(a==='album')album();
 else if(a==='save')saveItem();
 else if(a==='poster')poster();
 else if(a==='why')why();
 else if(a==='insight')insight();
 else if(a==='ask0'||a==='ask1')askMore(Number(a.slice(-1)));
 else if(a==='about')modal('渡口小记','<p><b>弹弹乐 · 求签</b><br>选一个主题，心里默念一件事。向下拖红色拉杆，松手发射。也能直接点「轻点发射」，或在签台页按空格。落槽后自动揭签。</p><p><b>二十四节气人格</b><br>回答 12 道生活题。若三种回应刚好平票，再凭直觉选一题。完成后能查看四项选择记录。</p><p class="small">签文与问答由本站创作。AI 追问由服务器按卡片和预设问题生成，可复用相同结果。仅在主动收藏后在本机保存签纹或答题选项。页脚可进入独立的八字排盘页。</p>'+button('dismiss','明白了','gold'));
 else if(a.startsWith('view'))showItem(sessionItems[+a.slice(4)]);
 else if(a.startsWith('forget')){let i=+a.slice(6);modal('移除此项收藏？','<p>'+itemLabel(sessionItems[i])+' 将从本机收藏册移除。已经下载的图片会保留。</p><div class="actions">'+button('album','取消','mini')+button('confirm'+i,'确认移除','mini')+'</div>')}
 else if(a.startsWith('confirm')){sessionItems.splice(+a.slice(7),1);persist();if(active&&!saved(active)&&$('image'))document.querySelector('[data-go="save"]').textContent='收藏';album()}
 else if(a.startsWith('topic')&&!playing){topic=+a.slice(5);document.querySelectorAll('.group button').forEach((b,i)=>b.setAttribute('aria-pressed',topic===i));note(tones[topic],.46)}
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-go]');if(b&&!b.disabled)act(b.dataset.go)});
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&!sheet.open&&!e.repeat&&document.body.dataset.mode==='play'&&!e.target.closest('button,a')){
 e.preventDefault();document.querySelector('[data-go="fire"]').click()}
});
for(let i=0;i<22;i++){let n=document.createElement('i');n.style.cssText='left:'+Math.random()*99+'%;top:'+Math.random()*96+'%;animation-delay:-'+(i*.42)+'s;animation-duration:'+(4+Math.random()*6)+'s';$('motes').appendChild(n)}
updateNav();home();
