const pegs=[],edges=[];
const field={left:28,right:602,top:185,bottom:675,cell:82,radius:16,exit:315,rail:654};
for(let row=0;row<7;row++)for(let i=0;i<6+row%2;i++)
 pegs.push({x:28+82*(i+1-.5*(row%2)),y:185+row*69,r:10,row,id:pegs.length});
for(let i=1;i<=6;i++)edges.push({x:28+i*82,y:675,r:5,id:pegs.length+i-1});
function roll(pwr,random=Math.random){
 const tStep=1/200,R=16,f=[];
 let x=315+random()*20-10,y=114,vx=390*(.5-pwr)+(random()-.5)*144,vy=98,rot=0,impacts=0,slot=-1;
 let pins=pegs.concat(edges);
 const arcTime=.4+(1-pwr)*.19;
 for(let i=0;i<arcTime/tStep;i++){
  let a=i*tStep/arcTime,b=1-a,xx,yy;
  if(a<.41){let t=a/.41;xx=654; yy=(456+200*pwr)*(1-t)+146*t}
  else if(a<.61){let t=(a-.41)/.2;
    xx=563+91*Math.cos(t*Math.PI/2);yy=146-91*Math.sin(t*Math.PI/2)}
  else{let t=(a-.61)/.39,b=1-t;
    xx=563*b*b*b+3*411*b*b*t+3*(x-vx*.09)*b*t*t+x*t*t*t;
    yy=55*b*b*b+3*55*b*b*t+3*81*b*t*t+y*t*t*t}
  f.push([xx,yy,-12*a,-1])
 }
 for(let step=0;step<3000;step++){
  let hit=-1;
  vy+=1280*tStep;vx*=.9993; x+=vx*tStep;y+=vy*tStep;rot+=vx*tStep*.049;
  if(x<44||x>586){x=Math.max(44,Math.min(586,x));vx*=-.67;hit=-2}
  for(let pin of pins){
   if(Math.abs(pin.x-x)>R+pin.r||Math.abs(pin.y-y)>R+pin.r)continue;
   let dx=x-pin.x,dy=y-pin.y,d=Math.hypot(dx,dy);
   if(d>=R+pin.r)continue;
   let a=dx/d,b=dy/d,vel=a*vx+b*vy;
   x=pin.x+a*(R+pin.r+.04);y=pin.y+b*(R+pin.r+.04);
   if(vel<0){
    let bounce=(1.57+random()*.12)*vel;
    vx=(vx-bounce*a)*.94+12*(random()-.5);
    vy=(vy-bounce*b)*.96;
    if(Math.abs(vx)<12&&Math.abs(a)<.28)vx=(random()>.5?1:-1)*22;
    if(vel< -50){hit=pin.id;impacts++}
   }
  }
  if(y>675){
   if(slot<0)slot=Math.max(0,Math.min(6,Math.floor((x-28)/82)));
   let left=28+82*slot+21,right=left+40;
   if(x<left||x>right){x=Math.min(right,Math.max(left,x));vx*=-.42}
   if(y>=716){y=716;vy=-Math.abs(vy)*.29;vx*=.23;if(Math.abs(vy)<28){f.push([x,y,rot,hit]);break}}
  }else slot=-1;
  f.push([x,y,rot,hit])
 }
 return {f,slot,impacts,pwr,ms:f.length*5}
}
