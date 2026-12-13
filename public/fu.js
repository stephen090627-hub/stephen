function traceOf(game){
 const path=[];
 game.f.forEach(p=>{let pin=pegs[p[3]];if(pin&&pin.id!==path.at(-1))path.push(pin.id)});
 return path
}
function numbered(slot){return '第'+'一二三四五六七'[slot]+'签'}
function drawTalisman(canvas,index,topic,trace,tooth){
 const w=780,h=1320;canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 const {grad,box,dot,glow,line,txt,star,seal,medallion,cloud}=studio(g);
 const info=tooth?[slips[index][0],tooth.title,tooth.verse,tooth.right,tooth.left]:slips[index],red=['#aa3019','#8b2133','#175751'][topic],gold='#ac7332',deep='#53301a',paper='#fff1c9';
 const base=grad(0,0,0,h,'#e6b86e','#fff2cc','#f6db93','#ffeaba','#e1ac60');
 box(0,0,w,h,base);
 let seed=index+161;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 let im=g.getImageData(0,0,w,h),p=im.data;for(let i=0;i<p.length;i+=4){let n=(r()-.5)*16;p[i]+=n;p[i+1]+=n;p[i+2]+=n}g.putImageData(im,0,0);
 for(let j=0;j<1200;j++){let x=r()*w,y=r()*h;line([[x,y],[x+r()*12,y-4+r()*8]],r()<.5?'#bb711a2d':'#fff8d399',r()*1.9)}
 box(17,17,w-34,h-34,null,5,deep,3);box(25,25,w-50,h-50,null,4,gold,2);
 for(let i=0;i<4;i++){g.save();g.translate(i%2?w:0,i>1?h:0);g.scale(i%2?-1:1,i>1?-1:1);
  line([[29,142],[43,142],[43,74],[75,74],[75,42],[110,42],[110,55],[97,55],[97,25]],red,4);
  line([[25,98],[56,98],[56,110],[42,110],[42,42],[64,42],[64,61],[25,61]],red,4);g.restore()}
 txt('见 山   ·   一 念 成 符',390,89,33,deep);
 txt(info[1]+'符',390,199,114,red,brush);
 for(let i=0;i<2;i++){let x=[109,671][i];dot(x,198,36,null,red,2);txt(info[0][i],x,201,44,red)}
 line([[76,282],[704,282]],gold,1.4);
 for(let j=0;j<2;j++){let x=j?683:97;
  for(let i=0;i<4;i++)txt(info[3+j][i],x,527+i*76,44,red);
  star(x,445,18,red);star(x,835,18,red);
  line([[x,307],[x,403]],gold,2);line([[x,875],[x,966]],gold,2)}
 g.save();g.globalAlpha=.39;medallion(390,631,226,gold);medallion(390,631,169,gold);
 for(let j=0;j<30;j++){g.save();g.translate(390,631);g.rotate(pi*j/15);line([[0,-149],[17,-88,0,-55],[-17,-88,0,-149]],gold,1.2);g.restore()}
 cloud(120,414,.79,gold);cloud(660,414,-.79,gold);cloud(125,901,.97,gold);cloud(655,901,-.97,gold);g.restore();
 g.lineCap='round';g.lineJoin='round';
 function ink(path,weight){line(path,red,weight);g.save();g.globalAlpha=.59;g.translate(weight*.66,2);line(path,red,1.7);g.restore()}
 const mid=390;for(let i=-1;i<=1;i++){let x=mid+i*98,y=336+Math.abs(i)*12;
 ink([[x-40,y-14],[x+38,y-18],[x-13,y+23],[x-8,y+43]],12)}
 ink([[247,424],[382,376,523,420],[474,432]],13);
 ink([[390,384],[390,446]],15);star(390,450,25,red);
 const pts=trace.map(id=>pegs[id]).filter(Boolean);
 let start=Math.min(315,...pts.map(o=>o.x)),end=Math.max(315,...pts.map(o=>o.x)),multi=Math.min(1.45,295/(end-start||82));
 let marks=pts.map(o=>[390+(o.x-(start+end)/2)*multi,488+o.row*51]);
 for(let i=0;i<2;i++){g.save();g.translate(390,0);g.scale(i===0?1:-1,1);
  ink([[-73,442],[-159,459,-199,502,-201,562],[-202,611,-148,592,-185,545]],9);
  ink([[-181,625],[-154,721,-246,749,-196,805],[-151,845,-119,774,-159,779]],8);
  g.restore()}
 ink([[390,450],...marks,[390,827]],13);
 for(let [x,y] of marks){dot(x,y,13,red);dot(x,y,5,paper)}
 const offs=[-16,28,-32,0,34,23,-23][index];
 ink([[286,833],[347+offs,793,497+offs,840],[410,871],[320,935],[284,892,352,857,387,882],[432,916,477,957,544,914]],12);
 ink([[390,820],[392,906,410+offs,955,333,981]],15);
 star(336,980,16,red);dot(390,632,206,null,'#b878353d',1.8);
 line([[65,1017],[715,1017]],gold,1.6);
 txt(info[2],390,1089,42,deep,serif,648);txt(tooth?'问'+subjects[topic]+'   ·   '+tooth.order.split(' ').join('  '):numbered(index)+'   ·   问'+subjects[topic],390,1161,34,red);
 seal(390,1235,63,red,paper);txt(tooth?'牙 牌 寄 意':'九 霄 灯 影',199,1235,23,deep);txt('文 化 娱 乐',578,1235,23,deep)
}
function drawPersona(canvas,index){
 const item=profiles[index],theme=[3,0,3,3,2,0,1,0,3,2,1,0,3,0,1,0,2,2,0,1,1,1,1,3][index];
 drawPrint(canvas,theme,{name:item[0]+' · '+item[1],quote:item[2],id:index})
}
