// Party rules are independent of the page. Seat numbers identify people, even for identical profiles.
const starParty = (() => {
  const genders = ['男', '女', '其他'];
  const limit = 16;
  const decks = {
    truth: [
      '如果咱俩一起开店，你敢把收银台交给我吗？说说理由。',
      '只看今晚的表现，你觉得我最适合去哪个综艺当常驻嘉宾？',
      '刚认识我的时候，你猜错过我的哪件事？刚见面也可以现场猜一个。',
      '要给咱俩的聊天框置顶一句提醒，你会写什么？',
      '你做过最有仪式感、别人却完全没察觉的一件事是什么？',
      '假设明天咱俩互换一天人生，你最想体验哪半个小时？',
      '如果我是一家深夜小店，你觉得我卖什么，几点关门？',
      '哪件事你嘴上说「随便」，心里其实早有标准答案？',
      '你小时候坚信、长大才发现不对劲的事是什么？',
      '最近哪件小事让你差点在公共场合笑出声？',
      '如果咱俩要去旅行，你担心我在出发前忘记带什么？',
      '你身上最不像自己星座的地方是什么？不知道的话，让我先猜。',
      '有没有一首歌，前奏一响你就想起某个地方？带我们去那一刻。',
      '假如我突然成了网红，你觉得我是靠什么出圈的？',
      '如果可以给学生时代的自己发五个字，你会发什么？',
      '别人对你说过的哪句夸奖，让你偷偷开心了很久？',
      '为了多睡五分钟，你发明过什么奇妙的省时办法？',
      '如果我是一种天气，你觉得和我出门需要带什么？',
      '你最想把哪件小事列为正式比赛项目，好让自己拿块金牌？',
      '你印象最深的一次「本来很尴尬，最后笑翻了」是什么时候？',
      '明天多出一个没有人打扰的下午，你会把它花在哪儿？',
      '你觉得咱俩迷路以后，谁会先问路，谁会假装认识路？',
      '如果能让我立刻学会一项技能，你想让我学什么来帮你？',
      '你有哪个只坚持了一天的爱好？当时是怎么入坑的？',
      '说一个你每次都说「下回不买了」，却又忍不住买的东西。',
      '你最喜欢别人用什么方式告诉你「我有在听」？',
      '今天出门前，你对这场聚会偷偷期待的是什么？',
      '你最想删除生活中的哪一条不成文规矩？',
      '如果咱俩是电影里的搭档，谁先说出「我有个计划」？然后呢？',
      '假如今晚只能带走一个画面，你想保存刚才的哪一幕？'
    ],
    dare: [
      '我随口说一件日用品，你用颁奖典礼的口吻，给它颁个终身成就奖。',
      '我演一只猫，你当同声传译。把接下来三声喵翻译成一段连续剧情。',
      '给我们两个星座编一句组合出道口号，教我跟你一起喊出来。',
      '用天气预报的口吻播报今晚的气氛，记得给我一条出行建议。',
      '我来当导演。把「外卖到了」分别演成悬疑片、武侠片和爱情片。',
      '我报三个毫不相干的词，你把它们编成一个十五秒的睡前故事。',
      '假装你是古代掌柜，劝我办一张你家客栈的年卡。',
      '选一件眼前的东西，演出它不想上班的早晨，让我猜是什么。',
      '我们同时摆一个「刚中了头奖」的表情，保持三秒，全场配音。',
      '请你当电台主持人，用我的星座和你的星座为今晚的节目开场。',
      '我慢慢做三个手势，你像一面延迟一秒的镜子跟着做。',
      '我说上半句，你接下半句。我们用客服语气聊三轮「月亮为什么没来」。',
      '给我设计一个不用接触的专属打招呼动作，教到我们能同步为止。',
      '把一件平常的小事说成重大新闻，请我作为目击者补充一句。',
      '我给你一个地点，你用三句台词说服全场去那里团建。',
      '假装我是一台听不懂人话的智能音箱，用三种方式叫我放首歌。',
      '只用眉毛和眼神演出「我知道一个大秘密」，让我猜那是什么类型的秘密。',
      '给今晚的聚会起个武侠门派名，封我一个听上去很忙的职位。',
      '用五个字夸我一句，然后我们交换角色，我也只能用五个字。',
      '我们轮流数到十，遇到三的倍数就说「星星」，看谁先笑场。',
      '你当博物馆讲解员，把我手边的一件东西介绍成千年文物。',
      '我假装在打无声电话，你在旁边实时给这段通话配音。',
      '选一个表情符号，现场演给我看。我有三次机会猜中。',
      '用机器人语气邀请我去火星吃宵夜，半路还要突然没电一次。',
      '你演一位赶时间的树懒，我来给你做体育解说，配合十秒。',
      '编一个星座超能力，再给它加一个意想不到的使用条件。我负责试用。',
      '我们一人说一个字，轮流拼出一句完整的祝福，送给在场的朋友。',
      '我做出一个无声的电影定格，你为这个画面配一句最反转的台词。',
      '当一次拍卖师，把明早多睡十分钟的机会拍给我。全场可以竞价。',
      '我说一种心情，你用同一句「今天吃面」演出来，让大家猜心情。'
    ]
  };
  // One optional audience game per challenger sign, in the order used in stars.js.
  const extras = [
    ['白羊抢答', '全场抢答一个红色的东西。最先开口的人给这对搭档取队名。'],
    ['金牛菜单', '两人各说一道宵夜，全场举手投票，决定今晚的招牌菜。'],
    ['双子分身', '两人背对背，同时回答「早起还是熬夜」。旁观者先猜他们会不会选一样。'],
    ['巨蟹小屋', '两人各选一件东西带去月球住。请全场再送他们一样。'],
    ['狮子红毯', '两人摆出登上红毯的造型，其他人当记者，喊出一条明天的头条。'],
    ['处女座找不同', '出题人悄悄换个小动作，挑战者猜哪里变了。大家当裁判。'],
    ['天秤投票', '挑战者出一道二选一难题，其他人闭眼举左手或右手，再一起睁眼。'],
    ['天蝎暗号', '两人约好一个小动作当暗号，聊十秒钟，看谁能发现它。'],
    ['射手远行', '两人同时说出想去的城市，全场帮他们想一种往返方式，越离谱越好。'],
    ['摩羯开会', '挑战者宣布一条只管十秒的搞笑规则，愿意的人一起试试。'],
    ['水瓶发明', '全场给两个名词，两人合力把它们变成一个离谱的新发明。'],
    ['双鱼续梦', '挑战者说「昨晚我梦见」，大家轮流接半句话，出题人负责叫醒大家。']
  ];
  const twins = [
    '同时用手指比一个 1 到 5 的数。全场先猜，你们会撞号吗？',
    '倒数三秒，一起摆出代表你们星座的动作。全场给默契打分。',
    '全场出一道二选一。两人同时说答案，看看同星座会不会同频。'
  ];

  function shuffle(items) {
    const a = items.slice();
    for (let k=a.length-1; k>0; k--) {
      const j = Math.floor(Math.random() * (k+1));
      [a[k],a[j]] = [a[j],a[k]];
    }
    return a;
  }

  // Circle schedule. A rotating empty seat is a bye. Orient pairs by distance
  // on the original shuffled ring, so each person reads and plays equally (±1).
  function schedule(ids, previous = []) {
    const n = ids.length;
    if (n<2 || n>limit || new Set(ids).size!==n) throw Error('请选择不同的座号');
    if (n===2) return [previous.length ? previous.slice().reverse() : shuffle(ids)];
    const order = shuffle(ids);
    // With three players the first seat rests and there is only one pair
    // per round. Give that rest to someone who just played.
    if (n===3 && previous.length && !previous.includes(order[0])) {
      [order[0],order[1]] = [order[1],order[0]];
    }
    const ring = order.slice();
    if (n%2) ring.push(null);
    const pairs = [];
    for (let r=0; r<ring.length-1; r++) {
      const batch = [];
      for (let i=0; i<ring.length/2; i++) {
        const a = ring[i], b = ring[ring.length-1-i];
        if (a===null || b===null) continue;
        const distance = (order.indexOf(b)-order.indexOf(a)+n)%n;
        batch.push(distance<=n/2 ? [a,b] : [b,a]);
      }
      const choices = shuffle(batch);
      const last = pairs.at(-1) || previous;
      let first = choices.findIndex(pair => pair.every(id => !last.includes(id)));
      if (first<0) first = choices.findIndex(pair => pair.some(id => !last.includes(id)));
      if (first>=0) pairs.push(...choices.splice(first,1));
      pairs.push(...choices);
      ring.splice(1,0,ring.pop());
    }
    return pairs;
  }

  function start(players, old) {
    const pairs = schedule(players.map(p => p.id),old?.pairs.at(-1));
    return {pairs, at:0, score:0, deck:old?.deck || {truth:[],dare:[]},
      last:old?.last || {}, type:null, bonus:false, twinCount:old?.twinCount || 0};
  }
  function draw(game, type) {
    const cards = game.deck[type];
    if (!cards.length) {
      cards.push(...shuffle(decks[type].map((_,i)=>i)));
      if (cards.at(-1)===game.last[type]) cards.unshift(cards.pop());
    }
    game.type = type;
    game.last[type] = cards.pop();
    return decks[type][game.last[type]];
  }
  function advance(game, success, twin) {
    if (success) game.score++;
    if (twin && game.bonus) game.twinCount++;
    game.at++;
    game.bonus = false;
    game.type = null;
  }
  function bonus(game,a,b) {
    return a.sign===b.sign ? ['同星座 · 双生挑战',twins[game.twinCount%twins.length]] : extras[b.sign];
  }
  return {genders,limit,decks,schedule,start,draw,advance,bonus};
})();
if (typeof module!=='undefined') module.exports = starParty;
