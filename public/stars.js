const nightTea=(()=>{
 // Name, opening scene, three distinct icebreakers for each sign.
 const signs=[
  ['白羊','先发出邀请的人','我想约你看明天的晚霞，你愿意一起吗？','今晚给你十分钟收拾，咱们去哪儿玩？','车开到半路看到一片花海，你会喊停车吗？'],
  ['金牛','把喜欢藏在一口好吃的里','有家店我一直想留着和你一起去，你爱甜还是爱咸？','如果我不开心，你会给我带哪份宵夜？','一段旅程只能为一顿饭绕路，你会为哪道菜去？'],
  ['双子','一句话就能拐进新故事','如果把我们第一次见面拍成短片，片名叫什么？','哪一次我们聊天从一句正经话，拐到了笑出眼泪？','如果要采访一位当地人，你会问他什么？'],
  ['巨蟹','还记得那些很小的事','我们说过的哪句话，你到现在还记得？','什么样的小动作会让你知道我今天需要陪伴？','在陌生城市醒来，什么味道会让你想起家？'],
  ['狮子','把欣赏说给对方听','你第一次觉得我有点可爱，是在哪个瞬间？','咱俩要是互相颁个奖，你会给我什么奖？','只拍一张旅行封面，你会让我摆什么姿势？'],
  ['处女','藏在细节里的温柔','哪件很小的事，会让你觉得约会被用心准备过？','我替你记住过哪件连你自己都忘了的事？','如果出门只能带一件容易被忘掉的小东西，你会带什么？'],
  ['天秤','把选择变成两个人的事','你选一家小店，我选饭后的路，这样的约会如何？','咱们上次意见不同，最后是谁想出了第三个选项？','一边是山间小屋，一边是热闹夜市，你想先带我去哪？'],
  ['天蝎','聊到心里去的一句','什么样的相处，会让你放心把真实想法说出来？','哪一刻你发现，有些话我不用解释你也懂？','旅途中哪一段回忆，你只想留给同行的人？'],
  ['射手','把周末过成一场小冒险','如果周六有半天可以任性，你想和我做件什么新鲜事？','咱俩做过最临时起意的事是什么？','多出一天假，你想去地图上哪个陌生的小站？'],
  ['摩羯','说到做到的那种在乎','哪种小约定被兑现时，你会特别开心？','咱们说了很久的计划，哪一个可以先定日期了？','让你觉得最值得花时间准备的旅行是什么样？'],
  ['水瓶','把平常的夜晚换个玩法','如果约会不能吃饭、看电影，你会设计什么？','只有咱们才懂的暗号，最适合拿哪一句？','给这座城市设计一条奇怪的游览路线，你会选什么主题？'],
  ['双鱼','把画面变成一首歌','如果给我们第一次见面的场景配乐，你选哪一首？','要是把我们的友情画成一幅画，背景会在哪里？','如果旅程中有十秒可以反复播放，你会留住哪十秒？']
 ];
 const topics=['暧昧心动','闺蜜夜聊','一起旅行'];
 const dilemmas=[
  [['突然收到一条“我刚刚想到你了”，你更想知道什么？','为什么想起我','下一句要约我去哪'],['有好感的两个人并肩走到路口，谁会先开口？','走慢一点再聊两句','直接约下次见面'],['哪种偏爱更容易被你发现？','记得我随口说过的小事','在人群里先来找我'],['第一次约会，什么最让你放松？','有件事可以一起动手做','找个安静角落聊很久'],['消息打了又删，你更想收到哪句？','不用急，想好再讲','要不要听听我的想法']],
  [['朋友发来一句“今天好累”，你会怎么接？','我来听，慢慢说','下楼，我给你带了吃的'],['多年以后翻看相册，哪张最让你想笑？','认真打扮却拍糊的合影','谁都没准备好时的抓拍'],['你愿意拿什么换一个闺蜜周末？','睡到中午的懒觉','收藏很久的独处计划'],['遇到穿搭难题，想听哪种建议？','拍板告诉我穿哪件','陪我试到我自己满意'],['临时有了半小时空闲，你们更可能？','边散步边聊最近的事','钻进路边小店互挑礼物']],
  [['旅行最后半天，你想去哪儿？','重走最喜欢的那条街','随便搭一趟没坐过的车'],['山里下起了雨，你更期待？','坐在窗边等云散','撑伞走到小桥上听雨'],['两个人迷路了，你先做什么？','找回原定路线','先看看这一带有什么'],['如果只能带走一件纪念品？','盖满印章的车票','路上录到的海浪声'],['旅行时最想托付给同伴的一件事？','选一家绝不会踩雷的小店','拍到一张自己很喜欢的照片']]
 ];
 function byDate(m,d){
  // January begins in Capricorn (9), February in Aquarius (10), March in Pisces (11).
  return (m+8+Number(d>=[20,19,21,20,21,22,23,23,23,24,23,22][m-1]))%12;
 }
 const rounds=(i,j,t,n)=>{
  const next=(i+(j<0?0:2*j+1)+n)%dilemmas[t].length;
  return {q:dilemmas[t][next],extra:signs[n%2===1&&j>=0?j:i][2+t]};
 };
 return {signs,topics,dilemmas,byDate,rounds};
})();
if(typeof module!=='undefined')module.exports=nightTea;
if(typeof document!=='undefined')(()=>{
 const el=id=>document.getElementById(id),card=el('invitation'),{signs,topics,byDate,rounds}=nightTea;
 let self=0,guest=-1,topic=0,round=0,current,first,second;
 const sign=i=>signs[i][0]+'座';
 const label=()=>sign(self)+(guest===-1?'':' × '+sign(guest));
 const icon=i=>String.fromCodePoint(9800+i)+'\ufe0e';
 const options=(values,picked)=>values.map((s,i)=>'<button data-pick="'+i+'" aria-pressed="'+(picked===i)+'">'+s+'</button>').join('');
 for(let m=1;m<=12;m++)el('month').add(new Option(m+' 月',m));
 const days=()=>{
  const d=Number(el('day').value)||1;el('day').replaceChildren();
  const count=new Date(2000,Number(el('month').value),0).getDate();
  for(let i=1;i<=count;i++)el('day').add(new Option(i+' 日',i));
  el('day').value=Math.min(d,count);
 };
 days();el('month').onchange=days;
 signs.forEach((s,i)=>el('other').add(new Option('和'+sign(i)+'一起玩',i)));
 function showDate(show){el('date').hidden=!show;el('find').setAttribute('aria-expanded',String(show))}
 el('find').onclick=()=>showDate(el('date').hidden);
 el('selectDate').onclick=()=>{self=byDate(+el('month').value,+el('day').value);showDate(false);preview()};
 function preview(){
  round=0;current=null;
  el('signs').innerHTML=options(signs.map((s,i)=>'<i>'+icon(i)+'</i>'+s[0]),self);
  el('moods').innerHTML=options(topics,topic);
  card.innerHTML='<div class="moon" aria-hidden="true">'+icon(self)+'</div><p class="tea-issue">今晚的开场白　·　'+topics[topic]+'</p><h2>'+label()+'</h2><p class="nickname">'+signs[self][1]+'</p><blockquote>“'+signs[self][2+topic]+'”</blockquote><p class="disclaimer">'+(guest<0?'选一个同行星座，还能和朋友玩默契问答。':'轮到'+sign(guest)+'接话了。抽卡后，把手机交给对方猜。')+'</p>';
 }
 el('signs').onclick=e=>{const b=e.target.closest('button');if(b){self=Number(b.dataset.pick);preview()}};
 el('moods').onclick=e=>{const b=e.target.closest('button');if(b){topic=Number(b.dataset.pick);preview()}};
 el('other').onchange=e=>{guest=Number(e.target.value);preview()};
 const header=()=>'<p class="tea-issue">'+topics[topic]+'　/　第 '+round+' 张</p><h2>'+label()+'</h2>';
 const choiceButtons=()=>[1,2].map(i=>'<button data-answer="'+i+'"><i>'+'AB'[i-1]+'</i>'+current.q[i]+'</button>').join('');
 function ask(){
   const stage=guest<0?'你的第一反应是？':first===0?'第 1 步 · 你先选，答案会藏起来':'第 2 步 · 请对方猜你刚才选了哪一项';
   card.innerHTML=header()+'<p class="stage">'+stage+'</p><blockquote>'+current.q[0]+'</blockquote><div class="answers">'+choiceButtons()+'</div>';
 }
 function draw(){
  current=rounds(self,guest,topic,round++);first=0;second=0;ask();
  card.focus({preventScroll:true});if(window.innerWidth<=900)card.scrollIntoView({block:'start'});
 }
 el('draw').onclick=draw;
 function done(){
  const hit=first===second;
  const desc=guest<0?'你选了「'+current.q[first]+'」':hit?'猜中了，原来你记得我的小习惯。':'这次没猜中，正好听听彼此的理由。';
  card.innerHTML=header()+'<p class="stage">'+current.q[0]+'</p><h3>'+desc+'</h3>'+
    (guest<0?'':'<p>你的选择　'+current.q[first]+'<br>对方猜的　'+current.q[second]+'</p>')+
    '<p class="tea-issue">把话题再聊深一点</p><blockquote>'+current.extra+'</blockquote>'+
    '<div class="tea-actions"><button data-next class="btn-primary">再抽一张</button><button class="btn-ghost" data-copy>复制话题</button><button class="btn-ghost" data-edit>换星座</button></div><p id="copied" role="status"></p>';
 }
 card.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.answer){
    if(!first){first=Number(b.dataset.answer);if(guest<0)done();else card.innerHTML=header()+'<h3>答案已藏好</h3><p>现在把手机交给另一位玩家。</p><button class="btn-primary" data-pass>接过手机，开始猜</button>'}
    else{second=Number(b.dataset.answer);done()}
  }else if(b.hasAttribute('data-pass'))ask();
  else if(b.hasAttribute('data-next'))draw();
  else if(b.hasAttribute('data-edit')){preview();el('signs').scrollIntoView({block:'center'});el('signs').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
  else if(b.hasAttribute('data-copy')){
    const text='见山 · 星座茶话会 | '+label()+'\n'+current.q[0]+'\nA '+current.q[1]+'\nB '+current.q[2]+'\n'+current.extra;
    const out=el('copied');
    try{await navigator.clipboard.writeText(text);out.textContent='话题已复制，答案仍是秘密。'}catch{out.textContent='长按下方文字复制\n'+text}
  }
 });
 preview();
})();
