// A small, fictional star chart. The sky rotates about the viewer; the brass
// rim, sight marks and crosshairs remain stationary.
const outline = [[-104,-316],[-119,-241],[-95,-195],[-112,-138],[-90,-91],[-32,-68],
  [34,-104],[52,-168],[24,-205],[14,-296],[-36,-252],[-74,-257],[-104,-316]];
const body = [[-90,-91],[-109,-32],[-85,110],[-106,142],[-28,145],[-33,57],
  [-28,145],[79,130],[134,70],[120,-3],[55,-56],[34,-104]];
const tail = [[79,130],[171,134],[210,91],[204,37],[175,23]];
const eyes = [[-80,-162],[-28,-171]];
const clamp = (x,r)=>Math.max(-r,Math.min(x,r));
function starChart() {
  let seed=3166;
  const random=()=> (seed = seed*16807%2147483647)/2147483647;
  // Sample a patch of the celestial sphere and keep its unit vectors.
  const stars=[];
  for(let i=0;i<3500;i++) {
    const a=(random()-.5)*2.75, b=Math.asin((random()-.5)*1.85);
    stars.push([Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b),random()**5,random()*6.28]);
  }
  return stars;
}
export function lookThrough(dialog,reduced) {
  if(dialog.open) return;
  const doc=dialog.ownerDocument, win=doc.defaultView;
  const canvas=dialog.querySelector('canvas'), c=canvas.getContext('2d');
  const stop=new win.AbortController(), options={signal:stop.signal};
  let frame=0, previous=0, time=0, drag=null, moved=false;
  let yaw=0, pitch=0, targetX=0, targetY=0;
  const stars=starChart();
  const focal=487;
  const size=Math.min(1540,Math.round(Math.min(win.innerWidth,win.innerHeight)*win.devicePixelRatio));
  canvas.width=canvas.height=size;
  function project(x,y,z) {
    const forward=z*Math.cos(yaw)-x*Math.sin(yaw);
    const depth=forward*Math.cos(pitch)-y*Math.sin(pitch);
    if(depth<.57) return null;
    return [focal*(x*Math.cos(yaw)+z*Math.sin(yaw))/depth,
      focal*(y*Math.cos(pitch)+forward*Math.sin(pitch))/depth];
  }
  function star(x,y,r,color,alpha) {
    c.globalAlpha=alpha; c.fillStyle=color;
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
    if(r>1.5) {
      c.globalAlpha=alpha*.42;
      c.fillRect(x-r*3,y-.4,6*r,.8); c.fillRect(x-.4,y-r*4,.8,8*r);
    }
  }
  function draw(now) {
    frame=0;
    if(!c || !dialog.open || doc.hidden) return;
    const dt=Math.min(.064,(now-previous)/1000);
    const ease=reduced()?1:1-Math.exp(-dt*(drag?26:7));
    yaw+=(targetX-yaw)*ease; pitch+=(targetY-pitch)*ease;
    previous=now; time+=dt;
    c.setTransform(size/900,0,0,size/900,size/2,size/2);
    c.clearRect(-450,-450,900,900);
    for(const [x,y,z,strength,phase] of stars) {
      const point=project(x,y,z);
      if(!point || Math.hypot(...point)>451) continue;
      const twinkle=.78+.22*Math.sin(time*1.85+phase);
      star(...point,.42+1.6*strength,phase>5?'#ffda9b':'#cde6ff',twinkle*(.42+.58*strength));
    }
    // A travelling point of light stitches JiJi together, one star at a time.
    const tracing=reduced()?Infinity:Math.max(0,time-.35)*4.25;
    let completed=0;
    for(const path of [outline,body,tail,eyes]) {
      const points=path.map(([x,y])=>project(x/534,(y+76)/534,1));
      const progress=tracing-completed;
      completed+=points.length-1;
      if(progress<0) break;
      if(path!==eyes) {
        c.globalAlpha=.78; c.strokeStyle='#f4cd8a'; c.lineWidth=1.6;
        c.beginPath();
        let tip;
        for(let i=0;i<points.length;i++){
          const p=points[i], last=points[i-1];
          if(!p) continue;
          if(i>progress){
            if(last){
              const f=progress-i+1;
              tip=p.map((v,k)=>last[k]+f*(v-last[k]));
              c.lineTo(...tip);
            }
            break;
          }
          if(last)c.lineTo(...p);else c.moveTo(...p);
        }
        c.stroke();
        if(tip) star(...tip,5,'#fffadc',1);
      }
      const blink=reduced() ? 1 : 1-.96*Math.pow(Math.max(0,Math.cos(time*1.35)),95);
      for(const [i,point] of points.entries()) {
        if(!point || (i>progress && path!==eyes)) continue;
        c.shadowBlur=16; c.shadowColor=path===eyes?'#89eaff':'#ffaf44';
        star(...point,path===eyes?5*blink:3.5,path===eyes?'#b6ffff':'#fff5cb',1);
        c.shadowBlur=0;
      }
    }
    if(!reduced()) frame=win.requestAnimationFrame(tick);
  }
  function tick(now) {
    if(now-previous<31) frame=win.requestAnimationFrame(tick);
    else draw(now);
  }
  function refresh() {
    win.cancelAnimationFrame(frame);
    draw(win.performance.now());
  }
  function aim(x,y) {
    targetX=clamp(x,.46); targetY=clamp(y,.37);
    if(reduced()) refresh();
  }
  dialog.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.target.closest('button')) return;
    moved=false; drag={x:e.clientX,y:e.clientY,yaw:targetX,pitch:targetY};
    dialog.setPointerCapture(e.pointerId);
  },options);
  dialog.addEventListener('pointermove',e=>{
    if(!drag || !e.isPrimary) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>7) moved=true;
    if(moved) aim(drag.yaw+dx/canvas.clientWidth,drag.pitch+dy/canvas.clientWidth);
  },options);
  for(const type of ['pointerup','pointercancel']) dialog.addEventListener(type,()=>{drag=null;},options);
  dialog.addEventListener('keydown',e=>{
    const dir={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(dir) { e.preventDefault(); aim(targetX+dir[0]*.07,targetY+dir[1]*.07); }
  },options);
  dialog.addEventListener('click',e=>{
    if(!moved || e.target.closest('button') || !e.detail) dialog.close();
  },options);
  doc.addEventListener('visibilitychange',refresh,options);
  win.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change',refresh,options);
  dialog.addEventListener('close',()=>{
    win.cancelAnimationFrame(frame); stop.abort();
    canvas.width=canvas.height=0;
  },{once:true});
  dialog.showModal();
  refresh();
}
