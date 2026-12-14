const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const {survey, verdict, profiles, slips} = require('./public/tales');
const {describe,expand} = require('./insight');
process.env.DEEPSEEK_API_KEY = '';
process.env.LLM_BASE_URL = 'https://api.deepseek.com/v1';
const {server} = require('./server');

test('all seasons reachable, including tiebreak', () => {
  const outcomes = new Set();
  function walk(a) {
    if(a.length<12) return survey[a.length][3].forEach((_,i) => walk(a.concat(i)));
    const r = verdict(a);
    if(r.split) return [0,1,2].forEach(i=>walk(a.concat(i)));
    assert(profiles[r.index]);
    outcomes.add(r.index);
  }
  walk([]);
  assert.equal(outcomes.size,24);
  assert.equal(new Set(profiles.map(p=>p[0])).size,24);
});

test('seeded shots land in actual slot, all seven reachable', () => {
  let state=2151;
  const random=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
  const roll=vm.runInThisContext(fs.readFileSync('public/flight.js','utf8')+'\n;roll');
  const hits=new Set();
  for(let n=0;n<180;n++){
    const {slot,impacts,f}=roll((n%5)/4,random);
    assert(slips[slot] && impacts);
    assert.equal(f.at(-1)[1],716);
    assert.equal(Math.floor((f.at(-1)[0]-28)/82),slot);
    hits.add(slot);
  }
  assert.equal(hits.size,7);
});

test('predefined AI requests only, duplicate requests shared', async () => {
  const data={kind:'lot',topic:2,index:3,angle:1};
  const card=describe({...data,answers:[1,2,3],userInput:'private'});
  assert.deepEqual(card,describe(data));
  assert.equal(describe({...data,index:-1}),undefined);
  let calls=0;
  const fake=async()=>{calls++;return '生成测试'};
  await Promise.all([expand(card,fake),expand(card,fake)]);
  assert.equal(calls,1);
  assert.equal(await expand(card,fake),'生成测试');
  assert.equal(calls,1);
});

test('home, scripts, paipan, fallback and invalid inputs',async t=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>server.close());
  const origin='http://127.0.0.1:'+server.address().port;
  const get=path=>fetch(origin+path);
  async function post(path,data){
    return fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  }
  const html=await (await get('/')).text();
  assert(html.includes('牙牌弹弹乐'));
  assert(html.includes('八字命理') && html.includes('十二星座'));
  let js='';
  for(const [,src] of html.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g)){
    const page=await get(src);assert.equal(page.status,200,src);
    if(src.endsWith('.js'))js+=await page.text()+'\n';
  }
  new vm.Script(js);
  const bazi=await (await get('/paipan')).text();
  assert(bazi.includes('fortuneForm') && bazi.includes('<h1>八字命理</h1>'));
  assert.equal((await get('/healthz')).status,200);
  const birth={year:1990,month:1,day:1,hour:12,minute:0,gender:'male'};
  assert(html.includes('十六型人格'));
  assert((await (await get('/ziwei')).text()).includes('chartForm'));
  const stars=await (await get('/stars')).text();
  assert(stars.includes('十二星座') && stars.includes('真心话大冒险'));
  for(const [,src] of stars.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g)){
    const asset=await get(src);
    assert.equal(asset.status,200,src);
    if(src.endsWith('.js')) new vm.Script(await asset.text());
  }
  const zi=await (await post('/api/ziwei',birth)).json();
  assert.equal(zi.result.cells.length,12);
  assert.equal((await post('/api/ziwei',{...birth,month:13})).status,400);
  assert.equal((await post('/api/insight',{kind:'mbti',index:6,angle:0})).status,503);
  const chart=await (await post('/api/paipan',birth)).json();
  assert.deepEqual(chart.result.daYun[2],{ganZhi:'癸酉',startAge:29,endAge:38});
  const reply=await (await post('/api/fortune',{birth})).json();
  assert.equal(reply.source,'local');
  assert.match(reply.answer,/癸酉\(29-38岁\)/);
  assert.equal((await post('/api/insight',{kind:'quiz',index:29,angle:0})).status,400);
  assert.equal((await post('/api/insight',{kind:'quiz',index:0,angle:0})).status,503);
});

test('20 questions, four balanced axes, all 16 personality cards and preset prompts',()=>{
  const types=require('./public/types');
  assert.equal(types.questions.length,20);
  assert.equal(types.types.length,16);
  assert.equal(new Set(types.types.map(x=>x[0])).size,16);
  assert(!types.valid(Array(20).fill(2)));
  assert(!types.valid(Array(19).fill(1)));
  for(const [index,[code]] of types.types.entries()){
    assert.match(code,/^[EI][SN][TF][JP]$/);
    const answers=types.questions.map(([k])=>code.includes(k[0])?0:1);
    const r=types.score(answers);
    assert.equal(r.index,index);
    assert.equal(r.code,code);
    for(const row of r.rows){
      assert.equal(row.picks.length,5);
      assert(row.picks.every(p=>p.letter===row.letter));
      // A 3–2 vote keeps the same preference.
      row.picks.slice(0,2).forEach(p=>{answers[p.seq-1]=1-answers[p.seq-1]});
    }
    const close=types.score(answers);
    assert.equal(close.code,code);
    assert(close.rows.every(row=>[2,3].includes(row.count)));
    const card=describe({kind:'mbti',index,angle:1,answers});
    assert.equal(card.code,code);
    assert(!('answers' in card));
  }
  assert.equal(describe({kind:'mbti',index:16,angle:0}),undefined);
});
test('ziwei, calendar boundaries, 12 houses, 14 stars and four transformations',()=>{
  const {natal}=require('./ziwei');
  const base={year:1990,month:1,day:1,hour:12,gender:'male'};
  const n=natal(base);
  assert.equal(n.phase,'土五局');
  assert.equal(n.lifeBranch,'未');
  assert.equal(n.cells.find(c=>c.name==='命宫').main[0].name,'天梁');
  for(const gender of ['male','female'])for(let hour=0;hour<=23;hour++){
    const {cells}=natal({...base,gender,hour});
    assert.equal(cells.length,12);
    assert.equal(new Set(cells.map(c=>c.name)).size,12);
    assert.equal(cells.filter(c=>c.body).length,1);
    assert.equal(cells.flatMap(c=>c.main).length,14);
    assert.equal(cells.flatMap(c=>c.main.concat(c.minor)).filter(s=>s.change).length,4);
    const m=cells.findIndex(c=>c.name==='命宫');
    assert.equal(cells[(m+6)%12].name,'迁移');
    assert.deepEqual([4,8].map(k=>cells[(m+k)%12].name).sort(),['官禄','财帛']);
  }
  assert.throws(()=>natal({...base,month:2,day:29}));
  assert.throws(()=>natal({...base,hour:-1}));
  assert.throws(()=>natal({...base,gender:'*'}));
  assert.match(natal({...base,year:2020,month:5,day:30}).lunar,/闰四月/);
  assert.deepEqual(natal({...base,year:2021,month:2,day:11,hour:23}).cells,
    natal({...base,year:2021,month:2,day:12,hour:0}).cells);
});
test('ziwei interactive readings render for all houses, including empty ones',()=>{
  const {natal}=require('./ziwei');
  const el={};
  const document={addEventListener(){},getElementById(id){
    return el[id]??={innerHTML:'',addEventListener(){},querySelectorAll(){return []}};
  }};
  const ui=vm.runInNewContext(['zidian','everyday','ziwei'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n')+'\n;({chartWheel,selectPalace,step,starGuide})',{document});
  assert.equal(Object.keys(ui.starGuide.names).length,28);
  for(const [,keys] of ui.starGuide.groups)for(const key of keys)assert(ui.starGuide.definition(key)?.every(Boolean),key);
  for(let hour=0;hour<24;hour+=2){
    const chart=natal({year:2000,month:2,day:29,hour,gender:'female'});
    ui.chartWheel(chart);
    assert.equal(el.wheel.innerHTML.match(/data-palace=/g).length,12);
    for(let i=0;i<12;i++){
      ui.selectPalace(i);
      assert.match(el.reading.innerHTML,/先看懂这一格/);
      if(!chart.cells[i].main.length)assert.match(el.reading.innerHTML,/空宫/);
      if(chart.cells[i].main.some(s=>s.name==='七杀'))assert.match(el.reading.innerHTML,/不预示危险/);
      for(let step=0;step<3;step++){
        ui.step(step);
        assert(el.lesson.innerHTML.length>15);
        assert.doesNotMatch(el.lesson.innerHTML,/undefined|null/);
      }
    }
  }
});

test('14 three-part readings reachable, 42 topic readings, no path shared with AI',()=>{
  const book=require('./public/yapai');
  const {traceOf,roll}=vm.runInNewContext(['flight','fu'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n')+'\n;({traceOf,roll})');
  let seed=20;
  const reached=new Set();
  for(let i=0;i<2500&&reached.size<14;i++){
    const s=roll(i%100/100,()=>((seed=seed*1664525+1013904223)>>>0)/4294967296);
    if(s.slot>=0)reached.add(book.pick(s.slot,traceOf(s)));
  }
  assert.equal(reached.size,14);
  assert.equal(new Set(book.rows.map(r=>r[0])).size,14);
  const readings=new Set();
  for(const index of reached){
    for(let topic=0;topic<3;topic++){
      const card=book.lookup(index,topic);
      assert.equal(card.order.split(' ').length,3);
      assert.equal(card.title.length,2);
      assert.equal(card.right.length,4);assert.equal(card.left.length,4);
      const payload={kind:'yapai',index,topic,angle:1};
      const context=describe({...payload,trace:[1,2],question:'private'});
      assert.deepEqual(context,describe(payload));
      assert.equal(context.text,card.reading);
      assert.equal(context.order,card.order);
      readings.add(card.reading);
    }
  }
  assert.equal(readings.size,42);
  assert(!describe({kind:'yapai',index:14,topic:1,angle:1}));
  assert(!describe({kind:'yapai',index:3,topic:-1,angle:1}));
});

test('12 signs, calendar boundaries, solo and paired tea cards',()=>{
  const {byDate,rounds,signs}=require('./public/stars');
  assert.equal(byDate(1,1),9);assert.equal(byDate(12,31),9);assert.equal(byDate(2,29),11);
  assert.equal(byDate(3,20),11);assert.equal(byDate(3,21),0);
  assert.equal(signs.length,12);
  for(let i=0;i<12;i++)for(let j=-1;j<12;j++)for(let t=0;t<3;t++){
    const found=new Set();
    for(let n=0;n<5;n++){
      const {q,extra}=rounds(i,j,t,n);
      assert(extra&&q.length===3&&q.every(Boolean));
      found.add(q[0]);
    }
    assert.equal(found.size,5);
  }
});
test('tea party guest chooses, hands over phone and guesses without disclosing answer',async()=>{
 const nodes={};
 const getElementById=id=>nodes[id]??={value:'1',dataset:{},setAttribute(){},scrollIntoView(){},focus(){},replaceChildren(){},add(){},addEventListener(name,fn){this[name]=fn}};
 const doc={getElementById};
 const context={document:doc,window:{innerWidth:390},Option:class{}};
 vm.runInNewContext(fs.readFileSync('public/stars.js','utf8'),context);
 const card=nodes.invitation;
 const click=async action=>card.click({target:{closest:()=>({dataset:{answer:typeof action==='number'?String(action):undefined},hasAttribute:s=>s==='data-'+action})}});
 nodes.draw.onclick();await click(1);assert.match(card.innerHTML,/你选了/);
 nodes.other.onchange({target:{value:'1'}});
 nodes.draw.onclick();await click(2);assert.match(card.innerHTML,/答案已藏好/);
 assert(!card.innerHTML.includes('你的选择'));
 await click('pass');await click(2);assert.match(card.innerHTML,/猜中了/);
 await click('next');await click(1);await click('pass');await click(2);
 assert.match(card.innerHTML,/没猜中/);
});

test('party schedules rotate rests, balance roles and exhaust pairs for 2–16 players',()=>{
  const {schedule,limit}=require('./public/party');
  assert.throws(()=>schedule([1,1]));
  for (let n=2;n<=limit;n++) {
    const ids=Array.from({length:n},(_,i)=>i+1);
    const size=Math.floor(n/2);
    let previous=[];
    for (let trial=0;trial<30;trial++) {
      const pairs=schedule(ids,previous);
      assert.equal(pairs.length,n*(n-1)/2);
      if (previous.length) {
        if (n===2) assert.deepEqual(pairs[0],previous.slice().reverse());
        else assert(pairs[0].some(id=>!previous.includes(id)));
      }
      const seen=new Set();
      for (let k=0;k<pairs.length;k+=size) {
        const batch=pairs.slice(k,k+size).flat();
        assert.equal(new Set(batch).size,2*size);
        assert(batch.every(id=>ids.includes(id)));
      }
      for (const [a,b] of pairs) seen.add([Math.min(a,b),Math.max(a,b)].join('-'));
      assert.equal(seen.size,pairs.length);
      for (const id of ids) {
        const reads=pairs.filter(([a])=>a===id).length;
        const plays=pairs.filter(([,b])=>b===id).length;
        assert.equal(reads+plays,n-1);
        assert(Math.abs(reads-plays)<=1);
      }
      previous=pairs.at(-1);
    }
  }
});

test('party draws both decks without repeats and awards only completed stars',()=>{
  const {decks,start,draw,advance,bonus}=require('./public/party');
  const players=Array.from({length:6},(_,i)=>({id:i+1,sign:0,gender:1,name:'小白'}));
  const game=start(players);
  assert.equal(game.pairs.length,15);
  for (const type of ['truth','dare']) {
    const texts=decks[type].map(()=>draw(game,type));
    assert.equal(new Set(texts).size,30);
    assert.notEqual(draw(game,type),texts.at(-1));
  }
  assert.match(bonus(game,...players)[0],/同星座/);
  for(let i=0;i<12;i++) assert(bonus(game,{sign:(i+1)%12},{sign:i})[1]);
  advance(game,false,true);
  assert.equal(game.score,0);
  advance(game,true,true);
  assert.equal(game.score,1);
  assert.equal(game.at,2);
  assert.equal(game.type,null);
});

test('shared phone entry, identical signs, switching, refresh, two-player rematch and reset',()=>{
  const sessionStorage=new Map();
  sessionStorage.getItem=k=>sessionStorage.get(k);
  sessionStorage.setItem=(k,v)=>sessionStorage.set(k,v);
  sessionStorage.removeItem=k=>sessionStorage.delete(k);
  function mount(){
    const nodes={};
    const getElementById=id=>nodes[id]??={value:'',setAttribute(){},scrollIntoView(){},focus(){},blur(){},replaceChildren(){}};
    const form=getElementById('joinForm');
    form.getBoundingClientRect=()=>({top:0});
    form.elements=Object.assign([],{sign:{},gender:{}});
    form.reset=()=>{form.elements.sign.value=form.elements.gender.value=getElementById('alias').value=''};
    class FormData {
      get(k){return form.elements[k].value}
      has(k){return this.get(k)!==''}
    }
    const ctx=vm.createContext({document:{getElementById},FormData,sessionStorage,nightTea:require('./public/stars'),window:{confirm:()=>true},clearInterval(){}});
    for(const f of ['party','party-ui']) vm.runInContext(fs.readFileSync('public/'+f+'.js','utf8'),ctx);
    return nodes;
  }
  let page=mount();
  const join=(sign,gender)=>{
    page.joinForm.elements.sign.value=sign;
    page.joinForm.elements.gender.value=gender;
    page.alias.value='<b>同名';
    page.joinForm.onsubmit({preventDefault(){}});
  };
  const doIt=action=>page.table.onclick({target:{closest:()=>({dataset:{do:action}})}});
  join('1',''); join('','1');
  assert.equal(page.headcount.textContent,'0 人');
  join('0','0');
  assert(page.begin.disabled);
  join('0','0');
  assert(!page.begin.disabled);
  assert(!page.guests.innerHTML.includes('<b>同名'));
  page.begin.onclick();
  assert.match(page.table.innerHTML,/同星座/);
  doIt('truth'); doIt('redraw'); doIt('choose'); doIt('dare'); doIt('bonus');
  const drawn=page.table.innerHTML;
  assert.match(drawn,/双生挑战/);
  assert.match(drawn,/计时 30 秒/);
  page.teaTab.onclick(); assert(page.party.hidden);
  page.groupTab.onclick(); assert(!page.party.hidden);
  page=mount();
  assert.equal(page.table.innerHTML,drawn.replace('p-pair','p-pair p-reveal'));
  doIt('complete'); assert.match(page.table.innerHTML,/点亮 1 颗星/);
  doIt('restart'); doIt('skip'); assert.match(page.table.innerHTML,/点亮 0 颗星/);
  page.backLobby.onclick();
  page.clearParty.onclick();
  assert.equal(sessionStorage.size,0);
});

test('spinning through all twelve houses lands on the matching birth chart cell and resets on input',async()=>{
  const {natal}=require('./ziwei');
  const nodes={};
  const document={addEventListener(){},getElementById(id){
    return nodes[id]??={innerHTML:'',style:{},elements:[],classList:{add(){},remove(){}},
      addEventListener(k,fn){this[k]=fn},querySelectorAll(){return []},setAttribute(){},scrollIntoView(){}};
  }};
  const readBirthFields=()=>({year:1990,month:1,day:1,hour:11,gender:'male'});
  const chart=natal(readBirthFields()),before=JSON.stringify(chart);
  let requests=0;
  const fetch=async()=>({ok:true,json:async()=>{requests++;return {result:chart}}});
  const context={document,fetch,readBirthFields};
  const ui=vm.runInNewContext(['zidian','everyday','ziwei'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n')+
    '\n;({zSectors,spinPalace,houseName,current:()=>related[0]})',context);
  assert.equal(nodes.zRing.innerHTML.match(/class="z-sector"/g).length,12);
  let previous=null;
  for (let cycle=0;cycle<2;cycle++){
    const seen=new Set();
    for(let i=0;i<12;i++){
      if(i===0 && !cycle) await nodes.chartForm.submit({preventDefault(){}});
      else await ui.spinPalace();
      const angle=Number(nodes.zRing.style.transform.match(/rotate\((\d+)deg\)/)[1]);
      const p=chart.cells[ui.current()];
      assert.equal(ui.zSectors[(360-angle)%360/30],p.name);
      assert.notEqual(p.name,previous);
      assert(nodes.spinStatus.textContent.includes(ui.houseName(p)));
      assert.match(nodes.zHeading.textContent,/？$/);
      assert(nodes.reading.innerHTML.includes(ui.houseName(p)));
      assert.doesNotMatch(nodes.zInsight.textContent,/undefined|null/);
      assert.doesNotMatch(nodes.zInsight.textContent,/空宫|三合|主星|星曜|命盘|对宫|化忌/);
      if(!p.main.length) assert.match(nodes.reading.innerHTML,/空宫/);
      previous=p.name;
      seen.add(p.name);
    }
    assert.equal(seen.size,12);
  }
  assert.equal(requests,1);
  assert.equal(JSON.stringify(chart),before);
  nodes.mapTab.click(); assert(!nodes.mapPane.hidden);
  nodes.orbitTab.click(); assert(!nodes.orbitPane.hidden);
  nodes.chartForm.change();
  assert(nodes.resultContent.hidden && nodes.zResult.hidden);
  assert.equal(nodes.zRing.style.transform,'rotate(0deg)');
});

test('everyday readings give every palace and main star a concrete example before the technical notes',()=>{
  const {dailyLife,starGuide}=vm.runInNewContext(['zidian','everyday'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n')+
    '\n;({dailyLife,starGuide})',{document:{addEventListener(){}}});
  const examples=new Set();
  const main=Object.keys(starGuide.names).slice(0,14);
  for(const name of Object.keys(starGuide.topics)){
    const op={name:name==='夫妻'?'官禄':'命宫',main:[]};
    for(const star of main){
      const p={name,main:[{name:star}]};
      const d=dailyLife.describe(p,op);
      const plain=dailyLife.reading(p,op);
      assert(d.tip && d.summary && d.link && d.question);
      assert.match(plain,/下次可以这样试/);
      assert.doesNotMatch([d.example,d.summary,plain].join(''),/undefined|null|宫干支|三方四正|坐守|星曜|化忌|主星/);
      examples.add(d.example);
      const borrowed=dailyLife.describe({name,main:[]},{...op,main:p.main});
      assert.equal(borrowed.example,d.example);
      assert.match(borrowed.note,/空宫/);
      for(const second of main){
        if(star===second) continue;
        const both=dailyLife.describe({name,main:p.main.concat({name:second})},op);
        assert.equal(both.strengths.length,2);
        assert.doesNotMatch(both.summary+both.example,/undefined|null/);
      }
    }
  }
  assert.equal(examples.size,168);
  const pair=dailyLife.describe({name:'夫妻',main:[]},{name:'官禄',main:[{name:'七杀'}]});
  assert.match(pair.note,/官禄宫/);
  assert.match(pair.example,/车票/);
  assert.match(pair.summary,/拿主意/);
});

test('shared deep sky assets, five entrances and accessible navigation',()=>{
  const css=fs.readFileSync('public/cosmos.css','utf8');
  for(const page of ['night','index','ziwei','stars']){
    const html=fs.readFileSync('public/'+page+'.html','utf8');
    for(const tag of ['id="cosmos"','id="flightTrails"','/static/cosmos.css','/static/cosmos.js','ESA/Hubble and NASA']){
      assert(html.includes(tag),page+' '+tag);
    }
    assert(!html.includes('night.webp'));
  }
  for(const image of ['field','field-md','field-sm','horizon','horizon-sm']){
    assert(css.includes('/static/'+image+'.webp'));
    const bytes=fs.readFileSync('public/'+image+'.webp');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
  }
  const portal=fs.readFileSync('public/portal.js','utf8');
  const home=vm.runInNewContext(portal.slice(portal.indexOf('function button('),portal.indexOf('function setPage('))+
    portal.slice(portal.indexOf('function astroIcon('),portal.indexOf('function game()'))+
    '\n;let html;function setPage(mode,markup){html=markup} home();html',{mountainType:require('./public/types')});
  assert.equal((home.match(/class="door"/g)||[]).length,5);
  for(const route of ['data-go="game"','data-go="quiz"','href="/ziwei"','href="/paipan"','href="/stars"']) assert(home.includes(route));
});

test('the camera opens once, respects reduced motion and recovers when returning from another page',()=>{
  const listeners={}, classes=new Set(),tasks=[],urls=[];
  const motion={matches:false};
  const layer={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},style:{setProperty(){},removeProperty(){}},
    querySelector:()=>({getBoundingClientRect:()=>({top:0,left:0,width:1200,height:800})}),getContext:()=>null};
  const document={body:layer,getElementById:()=>layer,querySelector:()=>null,addEventListener:(ev,fn)=>listeners[ev]=fn};
  const context={document,window:document,sessionStorage:new Map(),matchMedia:()=>motion,location:{origin:'https://example.org',assign:path=>urls.push(path)},
    setTimeout:fn=>tasks.push(fn),clearTimeout(){},cancelAnimationFrame(){}};
  const camera=vm.runInNewContext(fs.readFileSync('public/cosmos.js','utf8')+'\n;starFlight',context);
  let opened=0;
  const tile={classList:layer.classList,getAttribute:()=>null};
  const open=()=>opened++;
  camera.launch(tile,open);camera.launch(tile,open);
  assert(classes.has('departing'));assert.equal(opened,0);
  tasks.shift()();
  assert(classes.has('arriving'));assert.equal(opened,1);
  tasks.shift()();
  motion.matches=true;
  camera.launch(tile,open);assert.equal(opened,2);
  assert(!classes.has('departing'));
  const a={...tile,origin:context.location.origin,href:'/ziwei',getAttribute:()=>'/ziwei'};
  let stopped=false;
  const event={target:{closest:()=>a},button:0,preventDefault:()=>stopped=true};
  listeners.click(event);assert(!stopped);
  motion.matches=false;
  listeners.click({...event,ctrlKey:true});assert(!stopped);
  listeners.click(event);assert(stopped);
  tasks.shift()();assert.deepEqual(urls,['/ziwei']);
  listeners.pageshow({persisted:true});assert(!classes.has('departing'));
});

test('random MBTI cycles use all 160 scenes with five of each axis, mixed topics and no recent repeats',()=>{
  const quiz=require('./public/types');
  assert.equal(quiz.size,20);
  assert.equal(quiz.bankSize,160);
  let history;
  const recent=[];
  for(let cycle=0;cycle<3;cycle++){
    const scenes=new Set();
    for(let n=0;n<8;n++){
      const draw=quiz.draw(history);
      history=JSON.parse(JSON.stringify(draw.history));
      const {form}=draw;
      assert.equal(form.length,20);
      assert.equal(history.next,n+1);
      const topics=new Map();
      let last;
      form.forEach(([id],i)=>{
        assert.ok(!recent.flat().includes(id));
        const [,scene,prompt,x,y,theme]=quiz.question(form,i);
        assert.ok(scene && prompt && x && y && x!==y && theme);
        scenes.add(scene);
        assert.notEqual(last,theme);
        last=theme;
        topics.set(theme,(topics.get(theme)||0)+1);
      });
      assert.equal(topics.size,8);
      for(const count of topics.values())assert.ok(count===2||count===3);
      for(const pair of ['EI','SN','TF','JP']){
        const group=form.filter(([id])=>id.split('-')[1]===pair);
        assert.equal(group.length,5);
        assert.ok([2,3].includes(group.filter(([,flip])=>flip).length));
      }
      recent.push(form.map(([id])=>id));
      if(recent.length>3)recent.shift();
    }
    assert.equal(scenes.size,160);
  }
});

test('MBTI option order scores all 16 outcomes and saved answers use the original questions',()=>{
  const quiz=require('./public/types');
  const {form}=quiz.draw({next:1,sets:[[]]});
  const paper=form.map((_,i)=>quiz.question(form,i));
  quiz.types.forEach(([code],index)=>{
    const answers=paper.map(([key])=>code.includes(key[0])?0:1);
    const saved=JSON.parse(JSON.stringify({form,answers}));
    const r=quiz.score(saved.answers,saved.form);
    assert.equal(r.code,code);
    assert.equal(r.index,index);
    for(const row of r.rows){
      assert.equal(row.picks.length,5);
      for(const p of row.picks){
        const i=p.seq-1;
        assert.equal(p.letter,row.letter);
        assert.equal(p.scene,paper[i][1]);
        assert.equal(p.prompt,paper[i][2]);
        assert.equal(p.text,paper[i][3+answers[i]]);
      }
    }
  });
  const a=Array(20).fill(0);
  assert.equal(quiz.score(a).rows[0].picks[0].scene,quiz.questions.find(([key])=>key.includes('E'))[1]);
  for(const invalid of [null,form.slice(1),Array(20).fill(form[0]),[['unknown',true],...form.slice(1)],[[form[0][0],1],...form.slice(1)]]){
    assert.equal(quiz.valid(a,invalid),false);
  }
  assert.equal(quiz.valid(Array(20),form),false);
});

test('MBTI browser keeps previous choices, rotates on restart and reload, and falls back if storage fills',()=>{
  const read=name=>fs.readFileSync('public/'+name,'utf8');
  const portal=read('portal.js');
  const html=read('night.html');
  const scripts=['mbti-bank.js','types.js','portal.js'];
  const order=scripts.map(s=>html.indexOf('/static/'+s));
  assert.ok(order[0]>=0 && order[0]<order[1] && order[1]<order[2]);
  const code=[
    read('mbti-bank.js'),read('types.js'),
    portal.slice(portal.indexOf('function safeItem('),portal.indexOf('try{const saved=')),
    portal.slice(portal.indexOf('function button('),portal.indexOf('function setPage(')),
    portal.slice(portal.indexOf('const drawKey='),portal.indexOf('function getTooth(')),
    portal.slice(portal.indexOf('function act(a)'),portal.indexOf('\n}',portal.indexOf('function act(a)'))+2)
  ].join('\n');
  const records=new Map();
  function loadPage(writable=true){
    const ctx=vm.createContext({
      localStorage:{
        getItem:k=>records.get(k),
        setItem(k,v){if(!writable)throw Error('quota'); records.set(k,v)}
      },
      note(){},chord(){},tones:[],num:String,answers:[],
      setPage(mode,html){ctx.rendered=html},showItem(v){ctx.result=v}
    });
    vm.runInContext(code,ctx);
    return ctx;
  }
  const ids=ctx=>vm.runInContext('quizForm.map(([id])=>id)',ctx);
  const ctx=loadPage();
  ctx.act('quiz');
  const original=ids(ctx);
  const first=ctx.rendered;
  assert.match(first,/换一组题/);
  ctx.act('choose1');
  assert.doesNotMatch(ctx.rendered,/换一组题/);
  ctx.act('prev');
  assert.match(ctx.rendered,/上次选择/);
  assert.equal(ctx.rendered.replace('choice prior','choice').replace('上次选择','→'),first);
  for(let i=0;i<20;i++)ctx.act('choose0');
  const result=JSON.parse(JSON.stringify(ctx.result));
  assert.ok(ctx.safeItem(result));
  assert.ok(ctx.safeItem({...result,form:undefined}));
  assert.equal(result.answers[0],0);
  assert.deepEqual(result.form.map(([id])=>id),Array.from(original));
  assert.equal(records.size,1);
  assert.doesNotMatch([...records.values()][0],/answers/);
  ctx.act('reset');
  const next=ids(ctx);
  const reopened=loadPage(false);
  reopened.act('quiz');
  const third=ids(reopened);
  reopened.act('reset');
  assert.equal(new Set([...original,...next,...third,...ids(reopened)]).size,80);
});
