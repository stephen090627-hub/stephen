// Shared camera and light effects. No birth data, game state or persistent settings.
const starFlight = (() => {
  const body=document.body, sky=document.getElementById('cosmos');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mouse=matchMedia('(hover: hover) and (pointer: fine)');
  const trails=document.getElementById('flightTrails');
  let busy=false, flying=0, entryTimer=0, fallback=0, mouseFrame=0, previous=null;
  const key='jianshan.arrival';
  // Independent points at different depths. Only draw the trails during a launch.
  function stream(x,y) {
    const context=trails.getContext('2d');
    if(!context)return;
    const w=innerWidth,h=innerHeight,dpr=Math.min(1.6,devicePixelRatio||1);
    trails.width=Math.round(w*dpr);
    trails.height=Math.round(h*dpr);
    context.scale(dpr,dpr);
    context.lineCap='round';
    const points=Array.from({length:w>760?310:158},()=>{
      const a=Math.random()*Math.PI*2;
      const radius=.035+Math.random()*.45;
      return {x:Math.cos(a)*w*radius,y:Math.sin(a)*h*radius,z:Math.random()*1.35+.34};
    });
    const start=performance.now();
    function draw(t){
      const p=Math.min(1,(t-start)/430);
      context.clearRect(0,0,w,h);
      if(p>=1 || reduced.matches)return;
      const opacity=Math.sin(p*Math.PI);
      for(const s of points){
        const z=s.z-.92*p*p;
        if(z<.05)continue;
        const k=1/z, end=k*(1+.40*p*p);
        context.globalAlpha=opacity*Math.min(.84,.3*k);
        context.strokeStyle=s.z>.9?'#bbd5ff':'#ffe0b7';
        context.lineWidth=Math.min(2,k*.67);
        context.beginPath();
        context.moveTo(x+s.x*k,y+s.y*k);
        context.lineTo(x+s.x*end,y+s.y*end);
        context.stroke();
      }
      flying=requestAnimationFrame(draw);
    }
    flying=requestAnimationFrame(draw);
  }
  function reset(){
    clearTimeout(fallback);
    cancelAnimationFrame(flying);
    busy=false;
    body.classList.remove('departing');
    document.querySelector('.door.chosen')?.classList.remove('chosen');
    trails.width=trails.height=1;
  }
  function arrive(){
    if(reduced.matches)return;
    clearTimeout(entryTimer);
    body.classList.add('arriving');
    entryTimer=setTimeout(()=>body.classList.remove('arriving'),780);
  }
  function launch(button,open){
    if(busy)return;
    if(reduced.matches){open();return}
    busy=true;
    clearTimeout(entryTimer);
    body.classList.remove('arriving');
    const bounds=sky.querySelector('.horizon').getBoundingClientRect();
    const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2;
    body.style.setProperty('--target-x',x+'px');
    body.style.setProperty('--target-y',y+'px');
    button.classList.add('chosen');
    body.classList.add('departing');
    const route=button.getAttribute('href');
    // Schedule the actual navigation independently of Canvas and animation events.
    setTimeout(()=>{
      if(route){
        try{sessionStorage.setItem(key,JSON.stringify({path:route,time:Date.now()}))}catch{}
        fallback=setTimeout(reset,1350);
        open();
      }else{
        reset();
        open();
        arrive();
      }
    },380);
    stream(x,y);
  }
  document.addEventListener('click',event=>{
    const anchor=event.target.closest('a.door[href], .topbar a[href]');
    if(!anchor||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||
       event.altKey||event.shiftKey||anchor.target||reduced.matches)return;
    if(anchor.origin!==location.origin)return;
    event.preventDefault();
    launch(anchor,()=>location.assign(anchor.href));
  });

  function clearTilt(){
    previous?.style.removeProperty('--tilt-x');
    previous?.style.removeProperty('--tilt-y');
    previous=null;
  }
  function pointerRest(){
    cancelAnimationFrame(mouseFrame);
    clearTilt();
    sky.style.removeProperty('--dx');
    sky.style.removeProperty('--dy');
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!mouse.matches||reduced.matches||busy)return;
    cancelAnimationFrame(mouseFrame);
    mouseFrame=requestAnimationFrame(()=>{
      const x=e.clientX,y=e.clientY;
      const tile=e.target.closest('.door');
      if(previous!==tile)clearTilt();
      if(tile){
        const rect=tile.getBoundingClientRect();
        const u=(x-rect.left)/rect.width,v=(y-rect.top)/rect.height;
        tile.style.setProperty('--tilt-x',((.5-v)*14)+'deg');
        tile.style.setProperty('--tilt-y',((u-.5)*16)+'deg');
        tile.style.setProperty('--glint-x',u*100+'%');
        tile.style.setProperty('--glint-y',v*100+'%');
        previous=tile;
      }
      sky.style.setProperty('--dx',(x/innerWidth-.5).toFixed(3));
      sky.style.setProperty('--dy',(y/innerHeight-.5).toFixed(3));
    });
  },{passive:true});
  document.addEventListener('pointerleave',pointerRest);
  window.addEventListener('blur',pointerRest);
  window.addEventListener('pageshow',event=>{if(event.persisted){reset();pointerRest()}});
  reduced.addEventListener?.('change',pointerRest);
  try{
    const pending=JSON.parse(sessionStorage.getItem(key));
    if(pending){
      sessionStorage.removeItem(key);
      if(location.pathname===pending.path&&Date.now()-pending.time<15000)arrive();
    }
  }catch{}
  return {launch};
})();
