const pi=Math.PI;
const serif='"STKaiti","KaiTi","Kaiti SC","STSong","SimSun",serif',brush='"STXingkai","STKaiti","KaiTi","Kaiti SC",serif';
function studio(g){
 function grad(x,y,x2,y2,...cc){const gr=g.createLinearGradient(x,y,x2,y2);cc.forEach((c,i)=>gr.addColorStop(i/(cc.length-1),c));return gr}
 function box(x,y,w,h,c,r=0,b=null,t=1){g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=t;g.strokeStyle=b;g.stroke()}}
 function dot(x,y,r,c,b=null,t=1){g.beginPath();g.arc(x,y,r,0,2*pi);if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=t;g.strokeStyle=b;g.stroke()}}
 function glow(x,y,r,a,b='rgba(237,154,50,0)'){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,a);gr.addColorStop(1,b);dot(x,y,r,gr)}
 function line(points,c,t=1,fill=null){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++){let p=points[i];if(p.length===2)g.lineTo(...p);else if(p.length===4)g.quadraticCurveTo(...p);else g.bezierCurveTo(...p)}if(fill){g.fillStyle=fill;g.fill()}if(c){g.lineWidth=t;g.strokeStyle=c;g.stroke()}}
 function txt(label,x,y,n,c,font=serif,maxW=999){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=n+'px '+font;g.fillText(label,x,y,maxW)}
 function star(x,y,r,c){line([[x,y-r],[x+.15*r,y-.19*r],[x+r*.76,y],[x+.15*r,y+.19*r],[x,y+r],[x-.15*r,y+.19*r],[x-r*.76,y],[x-.15*r,y-.19*r],[x,y-r]],null,1,c)}
 function seal(x,y,n,col,ink){box(x-n/2,y-n/2,n,n,col,5);box(x-n/2+4,y-n/2+4,n-8,n-8,null,3,ink,1.5);txt('山',x,y+1,n*.68,ink,serif)}
 function medallion(x,y,r,col){
  g.save();g.translate(x,y);
  for(let a=0;a<3;a++)dot(0,0,r*(.88+a*.06),null,col,a===2?2:1);
  for(let i=0;i<48;i++){g.rotate(pi/24);line([[0,-r*.94],[0,-r*(i%3?.99:1.04)]],col,i%3?1.4:3);if(i%6===0)star(0,-r*.84,r*.054,col)}
  g.restore()
 }
 function cloud(x,y,z,col){g.save();g.translate(x,y);g.scale(z,Math.abs(z));g.lineCap='round';
 line([[0,0],[110,0],[156,-4,148,-36,132,-31],[108,-70,72,-40,94,-18],[109,-6,127,-33,110,-33],[104,-32,107,-26,110,-26]],col,2);
 line([[48,8],[136,8],[191,4,174,-31,156,-27],[144,-65,124,-51,126,-46]],col,2);
 line([[40,-8],[87,-8],[62,-32,74,-69,103,-64]],col,1.6);g.restore()}
 return {grad,box,dot,glow,line,txt,star,seal,medallion,cloud}
}
function cabinet(g){
 const {grad,box,dot,glow,line,txt,star,seal,medallion,cloud}=studio(g);
 const bronze=grad(0,0,700,840,'#ffe9a3','#a36931','#f5db91','#9e5b25','#efc576'),brass=grad(0,0,0,828,'#fff1bb','#a06935','#f6d37e','#875021','#fbe0a0');
 box(3,3,714,844,'#2a171a',44,bronze,5);box(10,10,700,827,'#632621',38,'#a86a39',3);
 box(18,18,684,808,grad(0,15,0,820,'#031d29','#103c49','#19424a','#0e303e','#052232'),31,brass,5);
 g.save();g.beginPath();g.roundRect(25,23,581,793,22);g.clip();
 glow(313,376,335,'#4b999c61','#3f859600');
 let seed=95;const rd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<640;i++)dot(30+rd()*570,88+rd()*595,rd()*1.7,'#fee2a544');
 for(let i=0;i<26;i++)star(30+rd()*570,118+rd()*500,rd()*6+2,'#fed8887a');
 for(let j=0;j<3;j++){
   let path=[[26,789]];for(let x=25;x<620;x+=3){let y=464+62*j+75*Math.sin(x*.012+j*.85)+33*Math.cos(x*.038+j)+rd()*13;
   path.push([x,y])}path.push([620,785]);
   line(path,'#a8c1a229',1.6,['#42757a40','#10293886','#061a2dc4'][j])
 }
 medallion(315,389,193,'#cfb3776c');medallion(315,389,103,'#dba96d56');
 for(let j=0;j<16;j++){g.save();g.translate(315,389);g.rotate(j*pi/8);line([[0,-165],[-24,-116,-20,-76,0,-46],[20,-76,24,-116,0,-165]],'#ffd58538',2);g.restore()}
 cloud(25,258,.92,'#efd59883');cloud(580,554,-1.03,'#efd59877');
 cloud(32,585,.91,'#efd5988a');cloud(596,220,-.78,'#efd59863');
 g.restore();
 const track=[[654,791],[654,146],[654,96,613,55,563,55],[397,55],[324,60,315,112]];
 g.lineJoin='round';g.lineCap='round';
 for(const [w,c] of [[60,'#a36b38'],[56,'#f5d68a'],[51,'#281d1d'],[45,'#08131e'],[3,'#d5a86d38']])line(track,c,w);
 for(let i=0;i<3;i++)line([[531-38*i,46],[519-38*i,55],[531-38*i,64]],'#e8b56399',3);
 box(43,41,218,61,'#101f2b',14,'#bc9557',2);box(49,47,206,49,null,10,'#bc955766',1);
 txt('见 山 签 台',152,74,34,'#ffeab5',brush);star(65,71,7,'#d69359');star(239,71,7,'#d69359');
 for(let i=0;i<2;i++){let x=i?586:45;dot(x,144,5,bronze);dot(x,640,5,bronze)}
 for(let k of pegs){
  let {x,y}=k;dot(x,y+5,13,'#01121dcc');dot(x,y,12,brass,'#080f19',2);
  let a=g.createRadialGradient(x-3,y-4,1,x,y,10);a.addColorStop(0,'#fffbd2');a.addColorStop(.46,'#f4cc74');a.addColorStop(.8,'#b77832');a.addColorStop(1,'#693719');dot(x,y,9.7,a);dot(x-3,y-4,2.5,'#ffffdb');
 }
 for(let i=0;i<7;i++){let x=28+82*i;
  box(x+4,672,74,136,grad(x,670,x,810,'#08142100','#081623','#191f2a'),9);
  box(x+7,742,68,59,i===3?'#892d22':'#103c43',9,bronze,2);
  txt(slips[i][0],x+41,774,31,'#ffe6ad');star(x+41,711,9,'#ccad66ab')
 }
 for(let p of edges){box(p.x-4,675,8,127,bronze,4);dot(p.x,675,5,'#efcd79')}
 for(let j=0;j<3;j++)txt('向下拉'[j],654,266+j*36,30,'#f4cb88');
 for(let j=0;j<2;j++)line([[643,378+j*17],[654,388+j*17],[665,378+j*17]],'#ecb760',3);
}
function hardware(g,power,state,point,light,flash,tail){
 const {grad,box,dot,glow,line,txt,star}=studio(g);
 let y=456+200*power,stop=y+23,key=y+74,brass=grad(628,0,680,0,'#82522a','#ffdb8f','#835320');
 box(648,stop,12,801-stop,brass,3);
 for(let i=0;i<11;i++){let h=(791-key)/11;line([[636,key+h*i],[672,key+h*(i+1)]],'#43241c',9);line([[636,key+h*i-1],[672,key+h*(i+1)-1]],brass,5)}
 box(631,stop-6,46,13,brass,5);
 glow(654,key,63,'#f74418ac');
 dot(654,key+4,42,'#250e0f');dot(654,key,41,brass,'#fae4ac',2);
 dot(654,key,35,grad(654,key-36,654,key+36,'#ff9d62','#c2321a','#742015'),'#781604',2);
 dot(654,key,29,null,'#ffce89',1.4);txt('拉',654,key+2,39,'#fff4ce',brush);
 if(light>=0){const x=28+82*light;box(x+3,670,76,135,'#fbaa353d',9,'#ffd271',3);
  glow(x+41,746,113,'#ffbd58a9');box(x+7,742,68,59,'#b5351c',9,'#fff8b0',3);txt(slips[light][0],x+41,774,31,'#fff8c1')}
 if(flash)for(const item of flash){
  let k=pegs[item.id]||edges[item.id-pegs.length];if(!k)continue;
  let a=item.life;g.globalAlpha=a;glow(k.x,k.y,53,'#fff574f0');dot(k.x,k.y,12+(1-a)*39,null,'#ffd987',1.5);
  for(let j=0;j<6;j++){let r=13+item.life*9+(1-a)*48;star(k.x+Math.cos(j*1.04)*r,k.y+Math.sin(j*1.04)*r,6,'#ffeeb1')}g.globalAlpha=1}
 if(tail&&tail.length>1)tail.forEach((p,i)=>{let t=(i+1)/tail.length;g.globalAlpha=t*.47;dot(p[0],p[1],12*t,'#ffbb52');g.globalAlpha=1});
 const [x,v,angle]=point||[654,y,0];
 glow(x,v,44,'#ffd446b9');dot(x,v+4,17,'#140f14b7');
 let h=g.createRadialGradient(x-6,v-7,0,x,v,16.5);
 ['#fffdea','#fff1a0','#ffc141','#b65a16','#ffbc45'].forEach((c,i)=>h.addColorStop(i/4,c));dot(x,v,16,h,'#fff3b8',1.3);
 dot(x-5,v-7,4,'#fff');g.save();g.translate(x,v);g.rotate(angle);line([[-13,4],[-7,13,6,14,12,4]],'#ffd981',1.7);g.restore()
}
