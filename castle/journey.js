// The 3:2 close-up stops in the middle of the pointed arch. Extend the
// elevation beyond all three cut edges in the same 768 × 512 coordinates.
// Cache the masonry once per crossing, then project it with the gate.
function gatehouse(doc){
  const plate=doc.createElement('canvas');
  plate.width=1664;plate.height=1280;
  const g=plate.getContext('2d');
  g.translate(832,768);
  function box(x,y,w,h,colour){g.fillStyle=colour;g.fillRect(x,y,w,h)}
  function polygon(colour,...pts){
    g.fillStyle=colour;g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.fill();
  }
  function round(x,y,r,colour){
    g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  }
  const dark='#081925',ink='#102637',stone='#1c4050',rim='#376071',brass='#c38a50',lit='#ffdf92';
  function window(x,y,k){
    polygon(dark,x-14*k,y,x-14*k,y-41*k,x,y-64*k,x+14*k,y-41*k,x+14*k,y);
    polygon(lit,x-7*k,y-6*k,x-7*k,y-40*k,x,y-52*k,x+7*k,y-40*k,x+7*k,y-6*k);
    box(x-k,y-53*k,2*k,49*k,stone);
    box(x-8*k,y-24*k,16*k,3*k,stone);
    const glow=g.createRadialGradient(x,y-26*k,0,x,y-26*k,k*49);
    glow.addColorStop(0,'#ffc55a65');glow.addColorStop(1,'#ff8b2500');
    box(x-50*k,y-76*k,100*k,100*k,glow);
  }
  function tower(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k);
    box(-67,0,134,1250,dark);box(-57,0,108,1250,stone);box(-41,0,74,1250,ink);
    for(let j=0;j<3;j++) window(0,116+j*129,1.28);
    for(const v of [0,155,290,435]){
      box(-74,v,148,17,dark);box(-74,v,148,4,brass);box(-70,v+18,140,6,rim);
    }
    polygon(dark,-87,0,-52,-67,0,-257,53,-67,87,0);
    polygon('#26495b',-79,-6,-48,-65,0,-240,-19,-63,-35,-6);
    polygon('#102e44',-27,-6,-15,-64,0,-240,18,-64,35,-6);
    box(-2,-311,4,79,brass);round(0,-312,6,lit);
    polygon('#a5372a',0,-301,52,-291,83,-298,68,-280,93,-270,52,-265,0,-278);
    g.restore();
  }
  box(-833,17,1666,476,ink);
  for(let i=-14;i<=14;i++)box(i*60,0,38,35,ink);
  for(const s of [-1,1]){
    tower(s*626,-130,.85);
    tower(s*445,-299,1.14);
  }
  tower(0,-425,1.04);
  box(-385,-153,770,155,ink);
  for(let i=0;i<9;i++)for(let j=-5;j<5;j++)box(j*88+(i%2)*44,-151+i*18,86,16,'#122c3b');
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)window(s*(258+43*i),-54,.92);
    box(s*328-41,-12,82,13,dark);
    box(s*312-38,-35,76,38,'#963b2c');
    for(const k of [-1,1])box(s*312+37*k,-34,2,35,brass);
    tower(225*s,-215,.76);
  }
  // Stepped gable and a lantern rose above the brass sun lock.
  for(const [w,y,col] of [[281,-385,dark],[263,-367,rim],[256,-357,brass],[251,-349,ink],[216,-315,stone]]){
    polygon(col,-w,0,-w,-151,0,y,w,-151,w,0);
  }
  for(const [w,h,col] of [[236,154,dark],[212,132,rim],[201,120,ink],[178,99,stone],[152,86,dark],[125,69,rim],[114,60,ink],[92,43,dark],[61,31,rim],[52,23,dark]]){
    polygon(col,-w,1,0,-h,w,1);
  }
  for(const s of [-1,1]){
    box(225*s-35,-157,70,160,dark);box(225*s-27,-131,54,132,stone);
    box(225*s-31,-154,62,6,brass);box(225*s-31,-22,62,5,brass);
    window(225*s,-37,1.42);
  }
  g.save();g.translate(0,-211);
  for(const [r,col] of [[95,dark],[88,brass],[84,ink],[72,rim],[69,dark]])round(0,0,r,col);
  for(let j=0;j<12;j++){
    g.rotate(Math.PI/6);
    polygon(j%2?'#74ced5':'#f5ab5c',0,65,12,47,0,19,-12,47);
    polygon(lit,0,55,5,43,0,30,-5,43);
    round(0,78,2.8,lit);
  }
  round(0,0,22,brass);round(0,0,17,lit);g.restore();
  return plate;
}

// A camera travelling down the causeway. Reproject the paving stones,
// parapets, torches and far wall from depth rather than stretching the gate.
export function crossing(layer,door,image,duration){
  const doc=layer.ownerDocument, win=doc.defaultView;
  const canvas=doc.createElement('canvas'), c=canvas.getContext('2d');
  if(!c || !image?.naturalWidth) return ()=>{};
  canvas.className='crossing';canvas.setAttribute('aria-hidden','true');
  door.before(canvas);
  const facade=gatehouse(doc);
  const start=win.performance.now();
  let frame;
  const ink='#0a1a26',teal='#26495b',gold='#ffc66d';
  function poly(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.fill();
  }
  function draw(now){
    const t=Math.min(1,(now-start)/duration);
    const w=layer.clientWidth,h=layer.clientHeight;
    const ratio=Math.min(1.6,win.devicePixelRatio,Math.sqrt(1850000/(w*h)));
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    c.setTransform(ratio,0,0,ratio,0,0);
    const width=parseFloat(door.style.width),height=width*2/3;
    const f=t*t*(3-2*t),take=1-f;
    const dist=1+5.1*take;
    const horizon=h/2+Math.sin(9*t*Math.PI)*h*.012*take;
    const cx=w/2+Math.sin(4.5*Math.PI*t)*h*.012*take;
    // At distance one the projected lock is precisely under the CSS hinge.
    const project=(x,y,z)=>[cx+x*height/z,horizon+y*height/z];
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#10273b');sky.addColorStop(.57,'#407b82');sky.addColorStop(.58,teal);sky.addColorStop(1,ink);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let i=0;i<84;i++){
      const a=i*86.3,r=h*(.26+.8*(i%13)/13)*Math.pow(1.6,t);
      c.fillStyle=i%4?gold:'#fae2b8';c.fillRect(cx+r*Math.cos(a),horizon+r*Math.sin(a),2,2);
    }
    for(let side of [-1,1]){
      for(let i=0;i<13;i++){
        const x=side*(.61+i*.11),d=dist+.7+(i%4)*.4;
        const y=-.31-.18*Math.cos(i*275+side);
        poly('#142e40',...project(x-.15,.5,d),...project(x-.045,y+.15,d),...project(x,y,d),...project(x+.052,y+.15,d),...project(x+.12,.5,d));
        const [a,b]=project(x,y+.2,d);c.fillStyle=gold;c.fillRect(a,b,6/d,19/d);
      }
    }
    const W=width/dist,H=height/dist;
    const top=horizon-H/2, unit=W/768;
    c.drawImage(facade,cx-832*unit,top-768*unit,1664*unit,1280*unit);
    c.drawImage(image,cx-W/2,top,W,H);
    for(let j=0;j<46;j++){
      const z=dist-.19*j;
      if(z<.1) break;
      const near=Math.max(z-.19,.06);
      for(const s of [-1,1]){
        const slab=(a,b,y,v,color)=>poly(color,...project(a*s,y,z),...project(b*s,v,z),...project(b*s,v,near),...project(a*s,y,near));
        slab(0,.53,.39,.39,j%2?teal:'#2b5362');
        slab(.015,.108,.39,.39,j%2?'#ac6c38':'#bc7d4a');
        slab(.39,.53,.39,.39,ink);
        slab(.39,.39,.39,.167,ink);
        slab(.39,.525,.167,.167,j%2?'#4f8285':teal);
        slab(.385,.394,.167,.167,gold);
        poly(ink,...project(0,.39,z),...project(.39*s,.39,z),...project(.39*s,.39,z-.009),...project(0,.39,z-.009));
        if(j%5===2){
          const [a,b]=project(s*.45,.167,z),k=height/z;
          c.save();c.translate(a,b);c.scale(k,k);
          c.fillStyle=ink;c.fillRect(-.057,-.132,.114,.3);
          c.fillStyle=gold;c.fillRect(-.064,-.132,.128,.006);
          poly(ink,-.046,-.135,.046,-.135,.056,-.285,0,-.35,-.056,-.285);
          poly(gold,-.032,-.149,.032,-.149,.041,-.279,-.041,-.279);
          c.fillStyle='#ffedb4';c.fillRect(-.016,-.27,.032,.116);
          const light=c.createRadialGradient(0,-.21,0,0,-.21,.27);
          light.addColorStop(0,'#ffd78bd9');light.addColorStop(1,'#ff883000');
          c.fillStyle=light;c.fillRect(-.27,-.48,.54,.54);c.restore();
        }
      }
    }
    if(t<1)frame=win.requestAnimationFrame(draw);
  }
  frame=win.requestAnimationFrame(draw);
  return ()=>{win.cancelAnimationFrame(frame);canvas.remove()};
}

// The optional tour uses real destinations. Stop leaves the visitor in the
// current room, able to explore immediately. No automatic exhibit pop-ups.
// Each shot carries the same little star along two cubic Bézier curves.
// Their shared endpoints are locations on the 1200 × 800 room plates.
const itinerary=[
  ['hall',1,'JiJi batted a star into the hall.',
    [448,-30, 592,260, 323,174, 457,419, 557,607, 407,652, 359,535]],
  ['hall',0,'It bounced past the gallery door.',
    [359,535, 337,269, 191,706, 134,517, 84,351, 183,190, 157,490]],
  ['great-hall',0,'One extra star at the strategy table.',
    [279,520, 143,534, 225,286, 266,323, 324,378, 379,463, 417,361]],
  ['great-hall',1,'The crystal bent its light.',
    [417,361, 538,88, 791,164, 689,331, 603,489, 732,489, 810,349]],
  ['great-hall',2,'The dial pointed upstairs.',
    [810,349, 874,600, 1168,383, 978,322, 823,267, 933,330, 1009,-45]],
  ['observatory',2,'Was it trying to reach the moon?',
    [983,724, 771,432, 1113,464, 1006,236, 896,3, 811,140, 741,270]],
  ['observatory',1,'For one orbit, we had five planets.',
    [741,270, 881,477, 487,538, 450,360, 410,162, 725,100, 732,303]],
  ['observatory',0,'Then it fell between the pages.',
    [732,303, 618,533, 343,183, 292,340, 226,534, 368,407, 296,590]],
  ['study',0,'My pen tried to catch it.',
    [396,599, 667,443, 306,313, 402,472, 469,584, 518,352, 602,324]],
  ['study',1,'It slipped past my portrait.',
    [602,324, 715,57, 975,262, 769,413, 579,554, 786,508, 845,412]],
  ['study',2,'A paper bird offered a ride.',
    [845,412, 902,258, 1057,475, 968,550, 871,631, 839,231, 1076,23]],
  ['workshop',0,'One jump out of the game…',
    [232,427, 278,313, 295,506, 353,412, 421,301, 378,166, 524,287]],
  ['workshop',1,'…and a little gold from the paint pot.',
    [524,287, 784,303, 552,367, 607,566, 645,702, 787,103, 883,346]],
  ['workshop',2,'There you go, JiJi. Good night.',
    [883,346, 917,170, 1139,158, 1091,303, 1075,347, 945,355, 1018,472]]
];
export function createTour({app,explorer,visit}){
  const doc=app.ownerDocument, win=doc.defaultView, get=id=>doc.getElementById(id);
  const start=get('tour'), panel=get('itinerary'), stop=get('stop-tour'), pause=get('pause-tour');
  let running=false,paused=false,elapsed=0,previous=0,frame=0,index=-1;
  const seconds=5.5;
  let cue;
  function end(){
    if(!running)return;
    running=false;win.cancelAnimationFrame(frame);
    app.classList.remove('touring');panel.hidden=true;
    explorer.tour(false);
    get('scene-title').focus({preventScroll:true});
  }
  function clock(now){
    if(!running||paused||doc.hidden)return;
    if(explorer.reduced()){end();return}
    const delta=previous?Math.min(.25,(now-previous)/1000):0;
    previous=now;
    if(index<0||app.dataset.room===itinerary[index][0])elapsed+=delta;
    const current=Math.floor(elapsed/seconds);
    if(current>=itinerary.length)return end();
    if(current!==index){
      index=current;
      const [room,point,caption,curve]=itinerary[index];
      cue={room,index,progress:0,curve};
      get('tour-line').textContent=caption;
      get('tour-line').animate?.([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:850});
      if(room!==app.dataset.room)visit(room,index===0);
      explorer.tour(true,point,cue);
    }
    const progress=elapsed/seconds-index;
    if(index===itinerary.length-1 && cue.progress<.705 && progress>=.705)explorer.chime('lock');
    cue.progress=progress;
    get('tour-progress').style.transform='scaleX('+elapsed/(seconds*itinerary.length)+')';
    frame=win.requestAnimationFrame(clock);
  }
  function resume(){
    previous=0;win.cancelAnimationFrame(frame);
    if(running&&!paused&&!doc.hidden)frame=win.requestAnimationFrame(clock);
  }
  start.addEventListener('click',()=>{
    if(running||explorer.reduced())return;
    running=true;paused=false;index=-1;elapsed=0;
    pause.textContent='Pause';panel.hidden=false;app.classList.add('touring');
    stop.focus({preventScroll:true});
    resume();
  });
  pause.addEventListener('click',()=>{
    paused=!paused;pause.textContent=paused?'Resume':'Pause';
    explorer.freeze(paused);resume();
  });
  stop.addEventListener('click',end);
  doc.addEventListener('visibilitychange',resume);
  doc.addEventListener('keydown',e=>{
    if(!running)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();end()}
    else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','s','w','d','m','e'].includes(e.key))end();
  },true);
  return {end};
}
