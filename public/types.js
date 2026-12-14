// 见山原创二选一情境。每题的两个字母按 A、B 顺序排列，计分在本机完成。
const mountainType = (() => {
  const axes = [
    ['EI','精力从哪儿来','外向','内向','和人交谈、一起行动时，更容易找到状态。','给自己一段安静的独处时间，思绪更容易沉淀。'],
    ['SN','先留意什么','实感','直觉','先抓住亲眼所见的细节，再从经验里找依据。','容易把眼前的线索连起来，推想背后的可能。'],
    ['TF','怎样做决定','思考','情感','衡量不同做法时，先检查理由和标准是否一致。','权衡不同做法时，先想这件事对每个人意味着什么。'],
    ['JP','如何安排生活','判断','感知','把时间和下一步定下来，会更自在。','保留临时调整的余地，会更自在。']
  ];
  // 第一版山行题，仅用于读取原有收藏。
  const questions = [
    ['EI','忙了一周，终于放假。','怎样过今晚更能让你充电？','约朋友吃顿饭，边聊边放松','一个人散步，听听喜欢的歌'],
    ['JP','明天要去山里住两天。','出发前，你倾向于怎么安排？','先把路线和吃住的时间排好','订好住处，其他到了再商量'],
    ['SN','朋友发来一张山村照片。','最先吸引你注意的是？','青石阶的纹路和檐下那盏灯','这座村子里可能发生的故事'],
    ['TF','同行的人想在半路多停一站。','大家意见不同，你先考虑什么？','对照路程和时间，找个合理的走法','听听各自的期待，看看谁最在意这一站'],
    ['IE','小巴开进山里，还有一小时。','哪种消遣更合你意？','戴上耳机，看着窗外出神','和邻座聊聊彼此去过的地方'],
    ['NS','客栈主人教你做竹灯。','你更希望他从哪里讲起？','先讲灯架为何能撑开，再看怎么做','拿一根竹篾，演示第一步怎么折'],
    ['FT','一位伙伴临时晚到了。','商量要不要等他时，你更看重？','他一个人走山路会是什么感受','大家事先约定的等候时间'],
    ['PJ','午后的山雨停了。','接下来的半天，你更喜欢？','随意走走，遇到喜欢的地方就多待会儿','选好去处和返程时间，安心出发'],
    ['EI','你想到了一个拍短片的点子。','怎么让它变得更清晰？','先讲给同伴听，边聊边补出细节','先自己想好几个镜头，再找人聊'],
    ['SN','在古桥边听完一段传说。','过些日子，你更容易记得？','老人说的原话、桥的样子和水声','故事的寓意，以及它和别的传说的联系'],
    ['TF','早市里，朋友想听你评价他的作品。','你最自然的回应是？','对照他想达到的效果，分析哪里可以改','先说作品打动你的地方，再聊他的感受'],
    ['PJ','集市上有三家摊位都很喜欢。','你更享受哪种逛法？','再转两圈，留着选择慢慢挑','选定一家买好，接着去玩别的'],
    ['IE','逛完热闹的集市，有一段空闲。','哪种休息更让你恢复精神？','在河边找个安静的地方坐一会儿','和同行的人围坐喝茶，交换见闻'],
    ['NS','遇到一间闲置的老铺子。','你会先想到什么？','这里如果改成小剧场，会是什么样子','它的开间有多宽，木门是怎么装的'],
    ['FT','晚上的灯会只剩一张赠票。','大家都想去，你倾向于怎么分？','看看这次机会对谁有特别的意义','每人一次机会，按统一规则抽签'],
    ['JP','明天要返程，行李还散在房间里。','你通常怎么收拾？','今晚就收好，只留明早要用的东西','先享受最后一晚，临走前一起装好'],
    ['EI','回程路上，你有了些新的感触。','你更想怎么整理它们？','找个同伴聊聊，看看彼此的感受','在心里回味一遍，写几句给自己'],
    ['NS','朋友问这趟最特别的是什么。','你的讲述会从哪里开始？','先用一个比喻，说说整趟旅程的感觉','从某个难忘的瞬间讲起，还原当时的情景'],
    ['TF','同伴对一笔共同花销有异议。','想解决分歧，你会先做什么？','核对明细，找出分摊方式的差异','了解双方的顾虑，弄清各自在意什么'],
    ['PJ','临别时，有人提议下个月再聚。','哪种约定让你更轻松？','先记下想法，临近时再看大家的兴致','趁大家都在，现在就把日子定下来']
  ];
  const types = [
    ['ISTJ','守桥人','桥上每一块石，你都认得。','你记得出发前的约定，也会再看一眼末班车时间。别人能放心看风景，往往因为你把容易漏掉的事记在心上。','把一件例行的小事交给同伴，给自己留点空。'],
    ['ISFJ','守灯人','留一盏灯，照见迟归的人。','你常把关心藏在细节里。有人随口说怕冷，你第二天便多带一件外套。这样的照顾很安静，也很具体。','安排下一次出游时，先写下自己最想去的地方。'],
    ['INFJ','听泉人','水声里，藏着山的来路。','你会把朋友前后几次说的话放在一起，猜到他真正犹豫的地方。想明白以后，你常愿意陪他把下一步理清。','把猜到的心意换成一句询问，给对方补充的机会。'],
    ['INTJ','绘图师','路还在雾里，图已在心中。','面对一条陌生山路，你习惯先想清终点，再找出沿途最关键的几步。你也愿意独自推敲，直到找到更省力的走法。','把没画完的地图给同伴看看，听听另一条路。'],
    ['ISTP','修舟人','试一试水，便知桨该多长。','船桨摇起来不顺手，你会停下来看一眼接口，换个角度再试。比起长时间讨论，亲手验证往往更让你投入。','修好一个小问题后，把关键的那一步说给旁人听。'],
    ['ISFP','拾光人','袖中收着一小片晚霞。','你容易被一处光影或一个动作打动，也愿意随时停下原本的脚步。你表达珍惜的方式，可能是把那个瞬间拍下来送给朋友。','把最近一次让你停下来的画面，配上一句心里话。'],
    ['INFP','拾梦人','山风替你翻开未写的那页。','一句无心的话，可能在你心里长出一个故事。做选择时，你常会留一点余地，等自己想清楚什么值得坚持。','把一直想做的事缩小到十分钟，给它一个开头。'],
    ['INTP','观星者','两颗星之间，还能怎样连线？','别人已经接受一个解释时，你可能还在想，它换个条件会不会失效。独自琢磨这些例外，会让你发现新的规律。','用一个身边的小例子，把你刚发现的规律讲出来。'],
    ['ESTP','探路人','风向一变，就换一面帆。','到了陌生地方，你常会先问路、试走一段，再根据看到的情况换方向。临场有变化，你反而容易集中精神。','转弯前告诉同伴你看见了什么，让大家跟得上。'],
    ['ESFP','点灯人','你一招手，长街就亮了。','你很会察觉当下的气氛，知道什么时候拉大家去尝一口新鲜小吃。许多难忘的片段，来自你那句随口的邀请。','邀请时加一句“想晚点来，也给你留个位子”。'],
    ['ENFP','追风人','一阵风，也能带来一场远行。','和朋友随便聊几句，你就能想到一件可以一起做的新鲜事。你很容易看见每个人独特的兴趣，并把它们接到一起。','散场前和一个人约定，把最喜欢的点子试一次。'],
    ['ENTP','问潮人','潮水若倒着走，会流向哪里？','碰到大家习以为常的说法，你喜欢换个前提，看看还能推到哪里。有人接住你的反问时，你的思路常常跑得更快。','试着把一个反问变成可以当场验证的小实验。'],
    ['ESTJ','领队人','点齐行囊，再一起上路。','大家都在说想去哪儿时，你会顺手核对时间、车票和分工。把一件悬而未决的事变成清楚的安排，常让你很有成就感。','定下分工之前，问问大家有没有没说出口的难处。'],
    ['ESFJ','围炉人','一桌暖意，人人都有位子。','你会先打听大家的口味，再安排聚会。你喜欢把每个人都照顾进计划里，也常从熟悉的相聚中恢复精神。','下一次聚会，邀请一位朋友和你一起做东。'],
    ['ENFJ','引灯人','照亮前路，也照见同行的人。','你会留意谁还有想法没说，也愿意把零散的期待串成一个共同目标。当同伴开始主动加入时，你往往最有动力。','听完大家的愿望，也说说这一次你自己的期待。'],
    ['ENTJ','掌舵人','认准远山，就知道往哪儿划。','你习惯和大家一起找出最值得到达的地方，再把时间和人手放到关键处。碰上岔路，你通常愿意把取舍说清楚。','拍板前请一位持不同意见的伙伴讲完他的方案。']
  ];
  // 答卷只保存题号和当时的选项方向。旧收藏没有 form，仍按上面的固定 20 题解释。
  const bank=typeof module!=='undefined' ? require('./mbti-bank') : mbtiBank;
  const themes=Object.keys(bank);
  const pairs=axes.map(([pair])=>pair);
  const perAxis=5, size=perAxis*pairs.length;
  const byId=new Map();
  const pools=new Map();
  for(const tag of themes){
    for(const pair of pairs){
      const key=tag+'-'+pair;
      pools.set(key,bank[tag][pair].map((row,i)=>{
        const id=key+'-'+i;
        byId.set(id,{pair,row,theme:bank[tag].title});
        return id;
      }));
    }
  }
  function shuffle(list){
    const out=list.slice();
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function balanced(ids){
    if(!Array.isArray(ids)||ids.length!==size||new Set(ids).size!==size)return false;
    return pairs.every(pair=>ids.filter(id=>byId.get(id)?.pair===pair).length===perAxis);
  }
  // 八轮轮换。每题池有 5 道，不同维度的起点相隔两个主题，每轮各主题出现 2 或 3 次。
  function makeCycle(recent=[]){
    const tags=shuffle(themes), dimensions=shuffle(pairs);
    const queues=new Map();
    for(const [key,ids] of pools){
      // 新旧两轮题库交接时，刚做过的题排在后面。
      queues.set(key,shuffle(ids).sort((a,b)=>recent.indexOf(a)-recent.indexOf(b)));
    }
    const sets=tags.map((_,round)=>{
      const ids=[];
      for(let block=0;block<perAxis;block++){
        const group=shuffle(dimensions.map((pair,j)=>{
          const tag=tags[(round+2*j+block)%tags.length];
          return queues.get(tag+'-'+pair).shift();
        }));
        const last=byId.get(ids.at(-1));
        if(last && byId.get(group[0]).theme===last.theme)group.push(group.shift());
        ids.push(...group);
      }
      return ids;
    });
    return {sets,next:0};
  }
  function usable(cycle){
    return cycle && Number.isInteger(cycle.next) && cycle.next>=0 && cycle.next<=themes.length &&
      Array.isArray(cycle.sets) && cycle.sets.length===themes.length && cycle.sets.every(balanced) &&
      new Set(cycle.sets.flat()).size===byId.size;
  }
  function draw(history){
    let cycle=usable(history)?history:makeCycle();
    if(cycle.next===themes.length)cycle=makeCycle(cycle.sets.slice(-3).flat());
    const ids=cycle.sets[cycle.next];
    const flipped=new Set();
    for(const pair of pairs){
      const pool=shuffle(ids.filter(id=>byId.get(id).pair===pair));
      pool.slice(0,Math.random()<.5?2:3).forEach(id=>flipped.add(id));
    }
    return {form:ids.map(id=>[id,flipped.has(id)]),history:{sets:cycle.sets,next:cycle.next+1}};
  }
  function question(form,i){
    if(form===undefined)return questions[i];
    const [id,flip]=form[i];
    const {pair,row:[scene,prompt,x,y],theme}=byId.get(id);
    return flip?[pair[1]+pair[0],scene,prompt,y,x,theme]:[pair,scene,prompt,x,y,theme];
  }
  function valid(a,form) {
    if(!Array.isArray(a)||a.length!==size||!Array.from(a).every(n=>n===0||n===1))return false;
    if(form===undefined)return true;
    return Array.isArray(form)&&form.length===size&&form.every(entry=>Array.isArray(entry)&&
      entry.length===2&&typeof entry[1]==='boolean')&&balanced(form.map(([id])=>id));
  }
  function score(a,form) {
    if(!valid(a,form)) throw new Error('请答完全部题目');
    const paper=a.map((_,i)=>question(form,i));
    const rows = axes.map(([pair,topic,left,right,ltext,rtext])=>{
      const picks=[];
      paper.forEach(([key,scene,prompt,x,y],i)=>{
        if(pair.includes(key[0])) picks.push({seq:i+1,scene,prompt,text:[x,y][a[i]],letter:key[a[i]]});
      });
      const count=picks.filter(p=>p.letter===pair[0]).length;
      const side=count>perAxis/2?0:1;
      return {pair,topic,left,right,count,picks,letter:pair[side],name:side?right:left,detail:side?rtext:ltext};
    });
    const code=rows.map(row=>row.letter).join('');
    const index=types.findIndex(t=>t[0]===code);
    return {index,code,rows,card:types[index]};
  }
  return {questions,types,score,valid,draw,question,size,bankSize:byId.size};
})();
if(typeof module!=='undefined') module.exports=mountainType;
