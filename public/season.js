function drawPrint(canvas,topic,choice){
 const w=900,h=1200,ctx=canvas.getContext('2d');
 canvas.width=w;canvas.height=h;
 let seed=[2983,8982,12052,28899][topic]+choice.id*3323;
 const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const col=[
 ['#efe6d3','#ffedc8','#bdc6b5','#7c9891','#567d77','#345d59','#1c433f','#c64730'],
 ['#f1e7ce','#ffe6a8','#8dbbb5','#569797','#3f8383','#255f68','#184452','#c54923'],
 ['#f4e4ce','#ffdda7','#dbb483','#b98962','#97674d','#664438','#422e2c','#c9482e'],
 ['#ede6d6','#e5e8dc','#b6c3c0','#8eacb7','#607e91','#3b586b','#233949','#bc4a32'],
 ][topic];
 const {PI,sin,cos}=Math;
 let ink=col[6],cream='#fbf4df',red=col[7];
 function gradient(y1,y2,...colors){let g=ctx.createLinearGradient(0,y1,0,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 function rect(x,y,l,b,color,a=1){ctx.globalAlpha=a;ctx.fillStyle=color;ctx.fillRect(x,y,l,b);ctx.globalAlpha=1}
 function line(x,y,ex,ey,color,th=1,a=1){ctx.lineWidth=th;ctx.strokeStyle=color;ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();ctx.globalAlpha=1}
 function circle(x,y,r,c,a=1){ctx.fillStyle=c;ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();ctx.globalAlpha=1}
 const kai='"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif',song='"Songti SC","STSong","SimSun",serif',ui='"Microsoft YaHei","PingFang SC",sans-serif';
 function write(txt,x,y,size,color=ink,font=song,align='center',max=810){
  ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.font=size+'px '+font;ctx.fillText(txt,x,y,max)
 }
 rect(0,0,w,h,gradient(0,915,col[0],cream,col[1],cream));
 const sunX=[592,347,529,581][topic],sunY=[430,424,419,419][topic];
 circle(sunX,sunY,141,'#ffc365',.13); circle(sunX,sunY,120,gradient(sunY-120,sunY+125,red,'#ee8444','#fcd57b'));
 for(let i=0;i<280;i++){let y=320+r()*280,x=r()*w;line(x,y,x+10+r()*254,y-r()*4,cream,.4+r()*4,.05+r()*.16)}
 function ridge(points,color,base,rough,trees=false){
  let ys=[];
  function seg(x1,y1,x2,y2,scale){
   if(x2-x1<2){ys[x1]=y1;ys[x2]=y2;return}
   let x=Math.floor((x1+x2)/2),y=(y1+y2)/2+scale*(r()-.5);
   seg(x1,y1,x,y,scale*.63);seg(x,y,x2,y2,scale*.63)
  }
  for(let i=1;i<points.length;i++)seg(...points[i-1],...points[i],rough);
  ctx.fillStyle=gradient(Math.min(...ys),base+15,color,color+'dd',color+'88',color+'00');
  ctx.beginPath();ctx.moveTo(0,base);ys.forEach((y,x)=>ctx.lineTo(x,y));ctx.lineTo(w,base);ctx.closePath();ctx.fill();
  for(let i=0;i<4200;i++){let x=Math.floor(r()*w),y=ys[x]+r()**2*90;if(y<base-12)line(x,y,x-1-r()*6,y+r()*10,r()>.6?cream:ink,.4+r(),.04+r()*.09)}
  if(trees)for(let i=0;i<350;i++){
   let x=Math.floor(r()*w),y=ys[x]+4,z=(r()**2*21+3)*Math.abs(x-w*.53)/400;line(x,y,x,y-z,color,1,.8);
   for(let j=0;j<6;j++){let p=y-z+z*j/6;line(x,p,x+z*.16,p+z*.35,color,.9);line(x,p,x-z*.16,p+z*.35,color,.9)}
  }
 }
 ridge([[0,340],[80,365],[210,419],[252,390],[419,510],[530,536],[721,463],[755,441],[805,457],[900,366]],col[2],638,58);
 ridge([[0,408],[58,404],[170,458],[300,506],[448,573],[564,555],[640,521],[683,546],[790,474],[900,454]],col[3],675,48);
 ridge([[0,479],[85,506],[196,535],[321,610],[400,630],[516,610],[733,584],[810,540],[900,519]],col[4],726,31,true);
 const shore=695;
 rect(0,shore-15,w,400,gradient(shore-15,1020,cream+'00',col[2]+'44',col[0]+'dd',col[0]));
 for(let i=0;i<2300;i++){
   let x=r()*w,y=shore+r()*289,l=5+65*r()**3;
   line(x,y,x+l,y,col[4],.4+r()*1.3,r()*.23);
   if(Math.abs(x-sunX)<60+r()*60)line(x,y,x+l,y,r()>.25?cream:'#e6aa5b',1+r()*2,.7)
 }
 function bank(x,y,m,c){
  ctx.save();ctx.translate(x,y);ctx.scale(m,m);
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(172,68,224,115);ctx.lineTo(343,153);ctx.lineTo(0,156);ctx.closePath();ctx.fillStyle=c;ctx.fill();
  for(let i=0;i<470;i++){
    let x=r()*279,b=Math.min(148,.45*x+r()*24),s=r()*15+1;
    circle(x,b,s,c,.85);line(x,b,x+5,b+7,cream,.8,.15)
  }
  for(let i=0;i<310;i++){let x=r()*300,y=156+48*r()**3;line(x,y,x+r()*51,y,c,r()*2,.5*(1-x/311))}
  ctx.restore()
 }
 bank(0,572,1,col[5]);
 ctx.save();ctx.translate(w,0);ctx.scale(-1,1);bank(0,596,1.18,col[6]);ctx.restore();
 function pine(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  line(0,0,-4,-49,ink,5);line(-4,-49,8,-116,ink,3);
  for(let i=0;i<13;i++){
   let b=-34-i*6,dx=(r()*.55+.5)*(i%2?-1:1)*(60-i*3),dy=b-12-r()*22;
   line(-7+(-b-34)*.16,b,dx,dy,ink,2);
   for(let j=0;j<70;j++){let a=r()*PI*2,rr=Math.sqrt(r());circle(dx+rr*cos(a)*25,dy+rr*sin(a)*8,1+r()*3,ink,.66)}
  }
  ctx.restore()
 }
 pine(770,696,.81);pine(826,659,1.12);pine(871,660,1.65);pine(102,657,.54);pine(60,639,.85);
 for(let j=0;j<6;j++){
  let x=topic===1?596+j*21:232+j*22,y=345+sin(j)*20-j*6,z=r()*7+6;
  ctx.beginPath();ctx.moveTo(x-z,y-z*.3);ctx.quadraticCurveTo(x-z*.45,y-z*.45,x,y);ctx.quadraticCurveTo(x+z*.43,y-z*.72,x+z*1.1,y-z*.52);ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.stroke()
 }
 ctx.save();ctx.translate([444,539,367,466][topic],818);
 ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(-79,-11);ctx.quadraticCurveTo(-14,0,76,-12);ctx.lineTo(52,5);ctx.lineTo(-54,5);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.arc(15,-5,24,PI,2*PI);ctx.fill();
 for(let i=0;i<5;i++){line(8+i*4,-28,3+i*4,-7,cream,1,.6)}
 circle(-36,-38,5,ink);line(-36,-32,-42,-9,ink,9);line(-38,-31,-21,-21,ink,4);line(-67,-50,15,12,ink,2);
 ctx.fillStyle=red;ctx.beginPath();ctx.moveTo(-48,-40);ctx.lineTo(-35,-48);ctx.lineTo(-25,-40);ctx.closePath();ctx.fill();
 for(let j=0;j<63;j++){let x=-63+121*r(),y=7+(r()**3)*34;line(x,y,x+r()*23,y,ink,1.4,.25)}
 ctx.restore();
 if(topic===3)for(let j=0;j<490;j++)circle(r()*900,315+r()*534,r()*2.85+.5,"#fff",.75);
 let pixels=ctx.getImageData(0,0,w,h),p=pixels.data;
 for(let i=0;i<p.length;i+=4){let n=(r()+r()+r()-1.5)*12;for(let j=0;j<3;j++)p[i+j]+=n}
 ctx.putImageData(pixels,0,0);
 ctx.lineWidth=1.6;ctx.strokeStyle='#9a805d';ctx.strokeRect(27,27,846,1146);
 write(choice.type?'見  山    /    十 六 型 人 格':'見  山    /    节  气  人  格',68,98,24,ink,song,'left');
 write('第 '+String(choice.id+1).padStart(2,'0')+' 帖',830,98,23,ink,song,'right');
 line(68,127,832,127,'#9a805d',1,.7);
 let title=choice?choice.name:['照  水','行  舟','初  晴'][topic];
 write(title,450,252,86,ink,kai);
 let words=choice?choice.quote:['有些陪伴，只是坐在一起。','风还未起，谁先撑篙？','云散之前，也能动笔。'][topic];
 write(words,450,1007,45,ink,kai,'center',770);
 rect(375,1093,150,2,'#9a805d');rect(424,1065,52,57,red);
 write('山',450,1107,35,cream,kai);
 write(choice.legend||['春 生','夏 长','秋 收','冬 藏'][topic],68,1110,23,ink,song,'left');
 write(choice.type?'原创趣味自测':'趣味自测',832,1110,21,ink,ui,'right')
}
