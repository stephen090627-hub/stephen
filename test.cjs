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
  assert(html.includes('弹弹乐'));
  let js='';
  for(const [,src] of html.matchAll(/(?:src|href)="(\/static\/[^"]+)"/g)){
    const page=await get(src);assert.equal(page.status,200,src);
    if(src.endsWith('.js'))js+=await page.text()+'\n';
  }
  new vm.Script(js);
  assert((await (await get('/paipan')).text()).includes('fortuneForm'));
  assert.equal((await get('/healthz')).status,200);
  const birth={year:1990,month:1,day:1,hour:12,minute:0,gender:'male'};
  const chart=await (await post('/api/paipan',birth)).json();
  assert.deepEqual(chart.result.daYun[2],{ganZhi:'癸酉',startAge:29,endAge:38});
  const reply=await (await post('/api/fortune',{birth})).json();
  assert.equal(reply.source,'local');
  assert.match(reply.answer,/癸酉\(29-38岁\)/);
  assert.equal((await post('/api/insight',{kind:'quiz',index:29,angle:0})).status,400);
  assert.equal((await post('/api/insight',{kind:'quiz',index:0,angle:0})).status,503);
});
