(() => {
  'use strict';
  const {genders,limit,decks,start,draw,advance,bonus} = starParty;
  const signs = nightTea.signs.map(s=>s[0]+'座');
  const $ = id => document.getElementById(id);
  const glyph = i => String.fromCodePoint(9800+i)+'\ufe0e';
  const icon = i => '<i aria-hidden="true">'+glyph(i)+'</i>';
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const name = p => '<bdi>'+(p.name ? escape(p.name) : p.id+' 号')+'</bdi>';
  const info = p => signs[p.sign]+' · '+genders[p.gender];
  const form = $('joinForm');
  const key = 'jianshan.party.v1';
  let players = [], game = null, editId = null, timer;
  const find = id => players.find(p=>p.id===id);

  function save() {
    try {
      if (players.length) sessionStorage.setItem(key, JSON.stringify({players,game}));
      else sessionStorage.removeItem(key);
    } catch {} // Private browsing can disable storage. The live game still works.
  }
  function restore() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (!data) return;
      const list = data.players;
      if (!Array.isArray(list) || list.length>limit || !list.every(p=>
        Number.isSafeInteger(p.id) && p.id>0 && p.id<=limit &&
        typeof p.name==='string' && p.name.length<=10 &&
        Number.isInteger(p.sign) && signs[p.sign] && Number.isInteger(p.gender) && genders[p.gender]
      ) || new Set(list.map(p=>p.id)).size!==list.length) return;
      players = list;
      const g = data.game;
      if (!g || list.length<2 || !Array.isArray(g.pairs) || g.pairs.length!==list.length*(list.length-1)/2 ||
          !g.pairs.every(pair=>Array.isArray(pair) && pair.length===2 && pair[0]!==pair[1] && pair.every(find)) ||
          !Number.isInteger(g.at) || g.at<0 || g.at>g.pairs.length || !Number.isInteger(g.score) ||
          !Number.isInteger(g.twinCount) || !g.last || !g.deck) return;
      for (const t of Object.keys(decks)) {
        const valid = i=>Number.isInteger(i) && Boolean(decks[t][i]);
        if (!Array.isArray(g.deck[t]) || !g.deck[t].every(valid) || (g.last[t]!=null && !valid(g.last[t]))) return;
      }
      if (g.type!==null && (!Object.hasOwn(decks,g.type) || !decks[g.type][g.last[g.type]])) return;
      game = g;
    } catch {}
  }

  function options(group, values, withIcon) {
    return values.map((v,i) => '<label><input type="radio" name="'+group+'" value="'+i+'" required><span>'+
      (withIcon ? icon(i) : '')+v+'</span></label>').join('');
  }
  $('zodiacs').innerHTML = options('sign',signs,true);
  $('genders').innerHTML = options('gender',genders,false);
  $('astrolabe').innerHTML = '<div class="p-moon">✦</div>'+signs.map((_,i)=>
    '<span style="--angle:'+30*i+'deg">'+glyph(i)+'</span>').join('');

  function stopClock() {
    clearInterval(timer);
    const clock = $('countdown');
    if (clock) clock.textContent='计时 30 秒';
  }
  function switchMode(party) {
    stopClock();
    $('party').hidden = !party;
    $('tea').hidden = party;
    $('groupTab').setAttribute('aria-pressed',String(party));
    $('teaTab').setAttribute('aria-pressed',String(!party));
  }
  $('groupTab').onclick = () => switchMode(true);
  $('teaTab').onclick = () => switchMode(false);

  const nextId = () => {
    for (let i=1; i<=limit; i++) if (!find(i)) return i;
  };
  function renderLobby(message='') {
    const n = players.length, full = n===limit, editing = editId!==null;
    $('headcount').textContent = n+' 人';
    $('welcome').hidden = n>0;
    $('clearParty').hidden = !n;
    $('cancelEdit').hidden = !editing;
    $('seat').textContent = editing ? '修改 '+editId+' 号玩家' : full ? '玩家已满' : '第 '+nextId()+' 号玩家';
    $('joinBtn').textContent = editing ? '保存修改' : full ? '已满员' : '加入游戏';
    for (const control of form.elements) control.disabled = full && !editing;
    $('guests').innerHTML = players.map(p=>'<li><button class="p-guest" data-edit="'+p.id+'" aria-label="修改 '+p.id+' 号">'+
      '<span class="p-id">'+String(p.id).padStart(2,'0')+'</span>'+icon(p.sign)+'<span>'+name(p)+'<small>'+info(p)+'</small></span>'+
      '<span class="p-edit">修改</span></button><button class="p-remove" data-remove="'+p.id+'" aria-label="移除 '+p.id+' 号">×</button></li>').join('');
    let hint = n<2 ? '还差 '+(2-n)+' 人就能开局' : '每轮 '+Math.floor(n/2)+' 组，'+(n%2?'每轮换一人旁观':'每人上场一次');
    if (editing) hint='保存或取消修改后就能继续';
    else if (game) hint='增减玩家会重新配对，修改资料可保留进度';
    $('partyHint').textContent = message ? message+' · '+hint : hint;
    $('begin').disabled = n<2 || editing;
    $('begin').textContent = game ? '返回本局' : '✦　随机抽取第一组';
  }

  function resetForm(message) {
    form.reset();
    editId=null;
    renderLobby(message);
  }
  function changesGroup() {
    return !game || game.at===game.pairs.length || window.confirm('人数变化后会重新配对，本局进度将清除。继续吗？');
  }
  form.onsubmit = e => {
    e.preventDefault();
    const values = new FormData(form);
    if (!values.has('sign') || !values.has('gender')) return;
    const id = editId ?? nextId();
    if (!id) return;
    const p = {id, name:$('alias').value.trim(), sign:Number(values.get('sign')), gender:Number(values.get('gender'))};
    const updating = editId!==null;
    if (updating) Object.assign(find(id),p);
    else {
      if (!changesGroup()) return;
      game=null;
      players.push(p);
    }
    save();
    resetForm(id+' 号已'+(updating?'更新':'加入'));
    $('alias').blur();
    $('guests').scrollTop = $('guests').scrollHeight;
    if (players.length===limit) $('begin').scrollIntoView({block:'nearest'});
    else if (form.getBoundingClientRect().top<0) form.scrollIntoView({block:'start'});
  };
  $('cancelEdit').onclick = () => resetForm();
  $('guests').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.edit) {
      editId=Number(b.dataset.edit);
      const p=find(editId);
      renderLobby();
      form.elements.sign.value=String(p.sign);
      form.elements.gender.value=String(p.gender);
      $('alias').value=p.name;
      form.scrollIntoView({block:'nearest'});
    } else if (b.dataset.remove && changesGroup()) {
      players=players.filter(p=>p.id!==Number(b.dataset.remove));
      game=null;
      save(); resetForm();
    }
  };
  $('clearParty').onclick = () => {
    if (!window.confirm('清空所有玩家和本局进度？')) return;
    players=[]; game=null; save(); resetForm();
    $('table').replaceChildren();
  };

  function showGame() {
    $('lobby').hidden=true;
    $('stage').hidden=false;
    renderGame(true);
    $('stage').focus({preventScroll:true});
    $('stage').scrollIntoView({block:'nearest'});
  }
  $('backLobby').onclick = () => {
    stopClock();
    $('stage').hidden=true;
    $('lobby').hidden=false;
    resetForm();
  };
  $('begin').onclick = () => {
    if (players.length<2 || editId!==null) return;
    const draft = new FormData(form);
    if (draft.has('sign') || draft.has('gender') || $('alias').value.trim()) {
      if (!form.reportValidity()) return;
      form.requestSubmit();
      if (new FormData(form).has('sign')) return;
    }
    if (!game) game=start(players);
    save(); showGame();
  };

  const action = (id,label,cls='p-link') => '<button class="'+cls+'" data-do="'+id+'">'+label+'</button>';
  function portrait(p,role) {
    return '<div class="p-person"><span class="p-role">'+role+'</span><div class="p-seal">'+icon(p.sign)+'</div>'+
      '<h3>'+(p.name ? '<small>'+p.id+' 号</small>':'')+name(p)+'</h3><p>'+info(p)+'</p></div>';
  }
  function renderGame(reveal=false) {
    stopClock();
    const n=players.length, size=Math.floor(n/2), at=game.at;
    const round=Math.floor(at/size)+1, slot=at%size;
    const done=at===game.pairs.length;
    $('roundNo').textContent=done ? '本局结束' : '第 '+round+' 轮 · '+(slot+1)+' / '+size+' 组';
    $('score').textContent='✦ '+game.score+' 星';
    $('roundTrack').innerHTML=Array.from({length:size},(_,i)=>
      '<span class="'+(done || i<slot ? 'past' : i===slot ? 'now' : '')+'"></span>').join('');
    if (done) {
      $('table').innerHTML='<div class="p-finale"><div class="p-seal">✦</div><h2>全员都搭过档啦！</h2>'+
        '<p>'+n+' 人 · '+at+' 组搭档 · 一起点亮 '+game.score+' 颗星</p>'+
        action('restart',n===2?'交换角色，再玩一次':'重新洗牌，再来一局','btn-primary')+
        action('lobby','调整玩家')+'</div>';
      return;
    }
    const [a,b]=game.pairs[at].map(find);
    const twin=a.sign===b.sign;
    const type=game.type;
    const truth=type==='truth';
    let bye='';
    if (n%2) {
      const playing=game.pairs.slice(at-slot,at-slot+size).flat();
      bye='本轮由 '+players.find(p=>!playing.includes(p.id)).id+' 号当观众，下一轮上场';
      if (round===n) bye='本轮由 '+players.find(p=>!playing.includes(p.id)).id+' 号当观众';
    }
    const playersHTML='<div class="p-pair'+(reveal?' p-reveal':'')+'">'+portrait(a,'出题人')+
      '<div class="p-beam" aria-hidden="true">✧</div>'+portrait(b,'挑战者')+'</div>';
    const [extraTitle,extraText]=bonus(game,a,b);
    const extra='<div class="p-bonus">'+action('bonus',(game.bonus?'收起':'✧ 打开')+' · '+
      (game.bonus ? extraTitle : twin ? '同星座彩蛋' : extraTitle+'彩蛋'))+
      (game.bonus?'<p>'+extraText+'</p>':'')+'</div>';
    const skip=action('skip','跳过这组');
    let body;
    if (!type) {
      body='<div class="p-choice"><h2>请 '+b.id+' 号选一个</h2><p>'+a.id+' 号拿手机读题，'+b.id+' 号接招。</p>'+
        '<div class="p-two">'+action('truth','<span>真心话</span>说个小故事','p-truth')+
        action('dare','<span>大冒险</span>来段即兴秀','p-dare')+'</div>'+
        (twin ? '<p class="p-twins">同星座相遇，抽题后可开启双人彩蛋</p>' : '')+
        '<div class="p-controls">'+action('swap','交换角色')+skip+'</div></div>';
    } else {
      const question=decks[type][game.last[type]];
      const last=at===game.pairs.length-1;
      body='<div class="p-card"><p class="p-title">'+(truth?'真心话':'大冒险')+'　·　'+a.id+' 号读给 '+b.id+' 号</p>'+
        '<blockquote>'+question+'</blockquote>'+
        '<div class="p-controls">'+action('redraw','换一道')+
        (truth?'':'<button id="countdown" class="p-link" data-do="clock">计时 30 秒</button>')+
        action('choose','重新选')+'</div></div>'+extra+
        action('complete',last?'完成，看看战绩':slot===size-1?'完成，进入下一轮':'完成，抽下一组','btn-primary')+
        '<div class="p-controls">'+skip+'</div>';
    }
    $('table').innerHTML=playersHTML+body+
      '<p class="p-note">'+(bye?bye+'。':'')+'完成一题得一星，不想玩这题可以跳过。</p>';
  }

  function countdown() {
    const button=$('countdown');
    if (button.textContent.includes('停止')) { stopClock(); return; }
    const end=Date.now()+30000;
    function tick() {
      const remaining=Math.ceil((end-Date.now())/1000);
      button.textContent=remaining>0 ? remaining+' 秒 · 停止' : '时间到 · 重计';
      if (remaining<=0) clearInterval(timer);
    }
    tick();
    timer=setInterval(tick,250);
  }
  $('table').onclick = e => {
    const btn=e.target.closest('button');
    if (!btn) return;
    const act=btn.dataset.do;
    const pair=game.pairs[game.at];
    let reveal=false;
    switch(act) {
      case 'truth': case 'dare': draw(game,act); break;
      case 'redraw': draw(game,game.type); break;
      case 'choose': game.type=null; break;
      case 'bonus': game.bonus=!game.bonus; break;
      case 'clock': countdown(); return;
      case 'swap': pair.reverse(); break;
      case 'complete': case 'skip':
        advance(game,act==='complete',find(pair[0]).sign===find(pair[1]).sign);
        reveal=true;
        break;
      case 'restart': game=start(players,game); reveal=true; break;
      case 'lobby': $('backLobby').click(); return;
      default: return;
    }
    save();
    renderGame(reveal);
    if (reveal) {
      $('stage').focus({preventScroll:true});
      $('stage').scrollIntoView({block:'start'});
    }
  };
  restore();
  resetForm();
  if (game) showGame();
})();
