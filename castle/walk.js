import {createVault,lens,project,pawHeight} from './vault.js?v=paws1';
import {createJiJi} from './jiji.js';
import {globalPoint,localPoint,wings,heightAt,fixtures} from './masonry.js?v=paws1';

const {sin,cos,PI,min,max,abs,hypot,atan2}=Math;
const clamp=(n,a,b)=>min(b,max(a,n));
const angle=(to,from)=>atan2(sin(to-from),cos(to-from));
const exitNames=['great-hall','study','observatory','workshop','terrace'];
const roomFor=zone=>zone==='terrace'?'hall':zone;
export function zoneAt(x,z){
  if(z>32)return x>5?'terrace':x< -5?'study':'observatory';
  return abs(x)>14?(x<0?'great-hall':'workshop'):'hall';
}
// A clearance radius is included in each boundary. Both direct movement and
// click-to-walk use these constraints, including the level change at the rail.
export function clear(x,z){
  const area=zoneAt(x,z);
  if(area==='hall'){
    const a=abs(x);
    if(z< -3.35||z>31.18&&min(a,abs(a-9.5))>1.05)return false;
    if(a>13.18&&abs(z-12)>1.36)return false;
    if(z>14.77&&z<24.48&&a>3.76&&a<4.75)return false;
    if(z>23.41&&z<24.63&&a>3.76)return false;
    if(hypot(a-7.55,z-Math.round(z/8)*8)<1.46)return false;
    if(hypot(a-6.65,z-6.99)<.71||hypot(a-6.65,z-14.99)<.71||hypot(a-6,z-22.75)<.82)return false;
    if(hypot(a-4.32,z-24.25)<.8)return false;
    if(hypot(a-13.2,abs(z-12)-3.02)<.65)return false;
    if(hypot(abs((a+4.75)%9.5-4.75)-2.83,z-31.18)<.84)return false;
    return true;
  }
  const [u,v]=localPoint(area,x,z);
  const [,y,,,w,d]=wings[area];
  if(abs(u)>w-.93||v>d-.92||v<1.09&&abs(u)>(y?1.05:1.36))return false;
  if(area==='terrace')return hypot(abs(u)-3.37,v-9.7)>.8;
  if(hypot(abs(u)-(w-1.41),v-4)<.77)return false;
  for(const [i,[a,,b]] of fixtures[area].entries()){
    const width=i===1?2.03:y?1.5:1.93;
    if(abs(u-a)<width&&abs(v-b)<(i===1?1.7:1.44))return false;
  }
  return true;
}
export const segment=([a,b],[x,z])=>{
  const n=Math.ceil(hypot(a-x,b-z)*6);
  for(let j=1;j<=n;j++)if(!clear(a+(x-a)*j/n,b+(z-b)*j/n))return false;
  return true;
};
// Shortest path through a half-metre grid, simplified to clear sightlines.
export function pathTo(start,end){
  if(segment(start,end))return [end];
  const step=.5,encode=(x,z)=>(Math.round(x*2)+65)+136*(Math.round(z*2)+10);
  const decode=i=>[(i%136-65)*step,(Math.floor(i/136)-10)*step];
  const queue=[],parents=new Map();
  const home=encode(...start);
  for(const i of [home,home+1,home-1,home+136,home-136]){
    if(segment(start,decode(i))){queue.push(i);parents.set(i,-1)}
  }
  let best,dist=Infinity;
  for(let j=0;j<queue.length;j++){
    const i=queue[j],[x,z]=decode(i);
    const d=(x-end[0])**2+(z-end[1])**2;
    if(d<dist){best=i;dist=d}
    if(dist<.13)break;
    for(const n of [i+1,i-1,i+136,i-136]){
      if(!parents.has(n)&&clear(...decode(n))){parents.set(n,i);queue.push(n)}
    }
  }
  if(best===undefined)return [];
  let path=[];
  if(segment(decode(best),end))path.push(end);
  for(let i=best;i!==-1;i=parents.get(i))path.push(decode(i));
  path.reverse();
  const clean=[];
  for(let i=0;i<path.length;){
    let j=path.length-1;
    while(j>i&&!segment(clean.at(-1)||start,path[j]))j--;
    clean.push(path[j]);i=j+1;
  }
  return clean;
}
function aimFloor(cam,u,v,aspect){
  const [a,b]=lens(aspect);
  const dx=u/a,dy=v/b;
  const y=sin(cam.pitch)+dy*cos(cam.pitch),z=cos(cam.pitch)-dy*sin(cam.pitch);
  if(y>-.018)return null;
  const vx=dx*cos(cam.yaw)+z*sin(cam.yaw),vz=z*cos(cam.yaw)-dx*sin(cam.yaw);
  for(let d=.1;d<57;d+=.08){
    const x=cam.x+d*vx,f=cam.z+d*vz;
    if(cam.y+d*y<=heightAt(x,f))return [x,f];
  }
  return null;
}
export function createWalk(win,chime,visit,onError){
  const doc=win.document,$=id=>doc.getElementById(id),app=$('app'),stage=$('stage');
  if(!win.WebGLRenderingContext)return null;
  const canvas=doc.createElement('canvas');
  canvas.className='keep';canvas.setAttribute('aria-hidden','true');
  const vault=createVault(canvas);
  if(!vault)return null;
  const jiji=createJiJi({segment,pathTo});
  const pet=doc.createElement('button');
  pet.className='pet-jiji';
  pet.setAttribute('aria-label','Pet JiJi');
  pet.title='Pet JiJi';
  pet.addEventListener('click',()=>{
    if(!walking||blocked())return;
    if(jiji.cat.petTime>.8)chime('purr');
    jiji.pet();
    $('scene-announcement').textContent='JiJi leans into your hand and purrs.';
  });
  const cam={x:0,y:1.8,z:-1,yaw:0,pitch:.235};
  let zone='hall',room,world,nodes=[],targets=[],objects=[],keys=new Set(),auto=[],yawGoal,pitchGoal;
  let crossing=false,walking=false,drag,stick,selected=-1,hover=-1,hot=-1,locked=false;
  let handle=0,then=0,t=0,travel=0,beat=0,width=0,height=0,abort,lastInput=0,lastPaint=0;
  let budget=vault.software?475000:1870000,slow=0,frames=0;
  const blocked=()=>doc.hidden||!!doc.querySelector('dialog[open]');
  let originals=[];
  const cancel=()=>{auto=[];yawGoal=pitchGoal=undefined;locked=false};
  function halt(){
    win.cancelAnimationFrame(handle);handle=then=0;
    keys.clear();stick=drag=null;
    $('stride').classList.remove('active');
  }
  function dispose(){
    halt();cancel();walking=false;crossing=false;abort?.abort();
    if(zone==='terrace'&&app.dataset.room==='hall'){
      $('scene-location').textContent='The Hall';
      $('return-hall').hidden=true;
    }
    canvas.remove();rose.remove();pet.remove();app.classList.remove('walking','on-terrace','walking-now');
    $('stride').hidden=true;
    $('plan-terrace').hidden=true;
    $('map-dialog').classList.remove('mapped');
    $('turn-left').disabled=$('turn-right').disabled=false;
    world?.classList.remove('volume');
    for(const [n,css,marker] of originals){
      n.classList.remove('keep-marker','outside','is-aimed');
      n.style.cssText=css;n.querySelector('.region-marker').style.cssText=marker;
    }
    world?.querySelector('[data-target="terrace"]')?.remove();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(walking){dispose();onError()}});
  function resize(){
    if(!walking)return;
    width=stage.clientWidth||1;height=stage.clientHeight||1;
    vault.resize(width,height,win.devicePixelRatio||1,budget);
  }
  function setGaze(i){
    if(selected===i)return;
    selected=i;
    const p=objects[i];
    nodes.forEach((node,j)=>node.classList.toggle('is-aimed',i===j));
    $('gaze').hidden=!p;$('gaze').inert=false;
    doc.querySelector('.room-name').classList.toggle('has-target',!!p);
    if(!p)return;
    $('gaze-label').textContent=p.label;
    $('gaze-action').textContent=p.subtitle;
    $('inspect').setAttribute('aria-label',(p.room?'Enter ':p.item?'Use ':'Open ')+p.label);
    $('turn-left').disabled=$('turn-right').disabled=false;
  }
  let starStart=-50;
  const rose=doc.createElement('button');
  rose.className='rose';rose.title='Ring the stars';
  rose.setAttribute('aria-label','Ring the stars');
  rose.addEventListener('click',()=>{
    starStart=t;chime('eclipse');
    $('scene-announcement').textContent='Streams of stars are falling from the rose window.';
  });
  function markCat(){
    const cat=jiji.cat;
    const y=pawHeight(cat.x,cat.z);
    const x=cat.x+(.16-.104*cat.sit)*sin(cat.yaw),z=cat.z+(.16-.104*cat.sit)*cos(cat.yaw);
    const [u,v,d]=project([x,y+.648,z],cam,width,height);
    const unit=height*.5*lens(width/height)[1]/d;
    pet.hidden=d<.67||u<0||u>width||v<0||v>height||!segment([cam.x,cam.z],[cat.x,cat.z]);
    if(!pet.hidden){
      const side=abs(sin(cat.yaw-cam.yaw))*(1-cat.sit);
      pet.style.left=Math.round(u)+'px';pet.style.top=Math.round(v)+'px';
      pet.style.width=Math.round(clamp((.73+side*.36)*unit,44,width*.49))+'px';
      pet.style.height=Math.round(clamp((1.22-.16*side)*unit,44,height*.44))+'px';
    }
  }
  function mark(){
    if(room==='hall'){
      const [x,y,d]=project([0,15.48,31.67],cam,width,height);
      const r=height*lens(width/height)[1]*3.95/d;
      rose.hidden=d<=1||x<0||x>width||y<0||y>height||zone!=='hall';
      if(!rose.hidden){
        rose.style.left=Math.round(x)+'px';rose.style.top=Math.round(y)+'px';
        rose.style.width=Math.round(r)+'px';
      }
    }
    let nearest=-1,best=Infinity;
    const small=width<=height||win.matchMedia('(pointer:coarse)').matches;
    for(const [i,p] of targets.entries()){
      const [x,y,depth]=project(p,cam,width,height);
      const d=hypot(x-width*.5,y-height*.5);
      const button=nodes[i];
      const visible=depth>.24&&x>21&&x<width-21&&y>42&&y<height-63;
      if(visible){
        button.style.left=Math.round(x)+'px';button.style.top=Math.round(y)+'px';
        if(d<best){nearest=i;best=d}
      }
      button.classList.toggle('outside',!visible);
    }
    hot=best<min(width,height)*.046?nearest:-1;
    if(locked||auto.length)return;
    if(zone==='terrace'){setGaze(-1);return}
    // Keep the first view labelled as the hall until the visitor aims.
    if(!small&&room==='hall'&&lastInput===0&&hover<0){setGaze(-1);return}
    const active=hover>=0&&!nodes[hover]?.classList.contains('outside')?hover:hot;
    setGaze(active<0&&small&&zone!=='terrace'?nearest:active);
  }
  function look(i){
    if(!nodes[i])return;
    cancel();
    const [x,y,z]=targets[i],dx=x-cam.x,dz=z-cam.z;
    yawGoal=atan2(dx,dz);pitchGoal=atan2(y-cam.y,hypot(dx,dz));
    locked=true;hover=-1;setGaze(i);
  }
  function cycle(dir){
    if(!walking)return;
    const i=selected>=0?selected:dir===1?-1:0;
    look((i+nodes.length+dir)%nodes.length);
  }
  function walkTo(x,z,i=-1){
    cancel();hover=-1;setGaze(i);
    auto=pathTo([cam.x,cam.z],[x,z]);lastInput=t;
  }
  function approach(i){
    if(room!=='hall'||!nodes[i])return;
    const key=exitNames[i];
    const [x,,z]=globalPoint(key,0,0,1.68);
    const [a,,b]=globalPoint(key,0,0,-1.95);
    walkTo(a,b,i);
    auto.push([x,z]);
  }
  function inspect(){
    if(!walking)return;
    if(selected>=0){nodes[selected].click();return}
    const options=targets.map(([x,y,z],i)=>[abs(angle(atan2(x-cam.x,z-cam.z),cam.yaw)),i]);
    look(options.sort((a,b)=>a[0]-b[0])[0][1]);
  }
  function callCat(){
    cancel();keys.clear();hover=-1;
    jiji.call(cam,width/height,t);
    pitchGoal=-.39;yawGoal=cam.yaw;
    $('scene-title').focus({preventScroll:true});
    $('scene-announcement').textContent='JiJi comes when you call.';
  }
  function keyDown(e){
    if(!walking||!e.key||blocked()||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(!['a','s','d','w','arrowup','arrowdown','arrowleft','arrowright','q','e','m','j','shift','escape'].includes(key))return;
    if(key==='escape'&&!auto.length)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(key==='j'){if(!e.repeat)callCat();return}
    if(key==='e'){if(!e.repeat)inspect();return}
    if(key==='m'){if(!e.repeat)$('map-control').click();return}
    cancel();hover=-1;lastInput=t;
    keys.add(key);
  }
  function dragBegin(e){
    if(e.button!==0||drag||blocked())return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:cam.yaw,pitch:cam.pitch,moved:false};
    if(e.target===canvas&&e.pointerType==='touch'){
      const touch=drag;
      win.setTimeout(()=>{
        if(drag!==touch||touch.moved||!walking||blocked()||stick)return;
        touch.called=true;callCat();
      },580);
    }
  }
  function dragMove(e){
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&hypot(dx,dy)<5)return;
    if(!drag.moved){world.setPointerCapture(e.pointerId);drag.moved=true}
    cancel();hover=-1;lastInput=t;
    cam.yaw=drag.base-dx*2.65/max(490,width);
    cam.pitch=clamp(drag.pitch+dy*2.03/height,-1.21,1.31);
  }
  function dragEnd(e){
    if(!drag||e.pointerId!==drag.id)return;
    const slid=drag.moved||drag.called;drag=null;
    if(slid||e.type==='pointercancel'||e.target!==canvas)return;
    const hit=aimFloor(cam,e.clientX/width*2-1,1-e.clientY/height*2,width/height);
    if(hit){
      walkTo(...hit);
      const tap=$('walk-spark');
      tap.style.left=e.clientX+'px';tap.style.top=e.clientY+'px';
      tap.animate?.([{opacity:1,transform:'scale(.35)'},{opacity:0,transform:'scale(2)'}],{duration:640});
    }
  }
  const joystick=$('stride');
  function stickMove(e){
    if(stick?.id!==e.pointerId)return;
    const rect=joystick.getBoundingClientRect();
    let dx=e.clientX-rect.x-rect.width/2,dz=e.clientY-rect.y-rect.height/2;
    const radius=max(29,hypot(dx,dz));
    stick.x=dx/radius;stick.z=-dz/radius;
    joystick.firstElementChild.style.translate=(stick.x*28)+'px '+(-stick.z*28)+'px';
  }
  joystick.addEventListener('pointerdown',e=>{
    if(!walking||stick)return;
    e.preventDefault();cancel();hover=-1;
    joystick.setPointerCapture(e.pointerId);stick={id:e.pointerId};
    joystick.classList.add('active');stickMove(e);
  });
  joystick.addEventListener('pointermove',stickMove);
  joystick.addEventListener('lostpointercapture',()=>{
    stick=null;joystick.classList.remove('active');joystick.firstElementChild.style.translate='';
  });
  function update(dt){
    const pressed=k=>keys.has(k)?1:0;
    const sideways=pressed('d')-pressed('a')+(stick?.x||0);
    const forward=pressed('w')-pressed('s')+(stick?.z||0);
    const speed=(keys.has('shift')?8.9:5.42)*dt/max(1,hypot(sideways,forward));
    cam.yaw+=(pressed('arrowright')-pressed('arrowleft'))*dt*1.76;
    cam.pitch=clamp(cam.pitch+(pressed('arrowup')-pressed('arrowdown'))*dt*1.15,-1.21,1.31);
    let dx=speed*(forward*sin(cam.yaw)+sideways*cos(cam.yaw));
    let dz=speed*(forward*cos(cam.yaw)-sideways*sin(cam.yaw));
    if(auto.length){
      const [x,z]=auto[0],len=hypot(x-cam.x,z-cam.z);
      const heading=atan2(x-cam.x,z-cam.z),diff=angle(heading,cam.yaw);
      cam.yaw+=diff*(1-Math.exp(-dt*6.9));
      const rising=z>cam.z&&cam.z>12&&cam.z<24.1&&abs(cam.x)<5;
      const pitch=rising?.29:cam.z>15&&cam.z<27&&z<cam.z?-.23:.057;
      cam.pitch+=(pitch-cam.pitch)*(1-Math.exp(-dt*3));
      const amt=min(1,dt*min(10.8,auto.length===1?2.8+len*2.35:10.8)*max(.22,cos(diff))/max(len,.001));
      dx=(x-cam.x)*amt;dz=(z-cam.z)*amt;
      if(len<.06||amt===1)auto.shift();
      if(!auto.length){
        setGaze(-1);
        const area=zoneAt(x,z);
        if(area!=='hall'&&Math.abs(localPoint(area,x,z)[0])<.01){
          yawGoal=wings[area][3];pitchGoal=area==='terrace'?.157:.145;
        }
      }
    }else if(yawGoal!=null){
      const w=1-Math.exp(-dt*12);
      cam.yaw+=angle(yawGoal,cam.yaw)*w;
      cam.pitch+=(pitchGoal-cam.pitch)*w;
      if(abs(angle(yawGoal,cam.yaw))+abs(pitchGoal-cam.pitch)<.001){
        cam.yaw=yawGoal;cam.pitch=pitchGoal;yawGoal=pitchGoal=undefined;
      }
    }
    const fromX=cam.x,fromZ=cam.z;
    const steps=Math.max(1,Math.ceil(hypot(dx,dz)/.15));
    for(let i=0;i<steps;i++){
      if(clear(cam.x+dx/steps,cam.z+dz/steps)){cam.x+=dx/steps;cam.z+=dz/steps}
      else if(clear(cam.x+dx/steps,cam.z))cam.x+=dx/steps;
      else if(clear(cam.x,cam.z+dz/steps))cam.z+=dz/steps;
    }
    const dist=hypot(cam.x-fromX,cam.z-fromZ);
    if(dist>.00001){
      travel+=dist;lastInput=t;
      app.classList.add('has-turned');
      if(travel-beat>1.63){beat=travel;chime('step')}
    }else if(auto.length&&(dx||dz))cancel();
    app.classList.toggle('walking-now',t-lastInput<1.8&&lastInput>0);
    cam.y=heightAt(cam.x,cam.z)+1.83+(dist>.001?.026*sin(travel*3.9):0);
    jiji.advance(cam,width/height,t,dt);
    const next=zoneAt(cam.x,cam.z),dest=roomFor(next);
    if(next!==zone){
      zone=next;
      app.classList.toggle('on-terrace',zone==='terrace');
      $('return-hall').hidden=zone==='hall';
      if(zone==='terrace')$('room-subtitle').textContent='Watch the night sky above the city.';
      if(zone==='hall')$('room-subtitle').textContent='WASD to walk · Drag to look · Click the floor to move';
      if(dest==='hall')$('scene-location').textContent=zone==='terrace'?'The Moon Terrace':'The Hall';
      if(dest!==room&&!crossing){crossing=true;visit(dest)}
    }
  }
  function tick(now){
    handle=0;
    if(!walking||blocked())return;
    if(!then||now-then>=15){
      const dt=then?min(.239,(now-then)/1000):.016;
      if(then&&frames++<55&&dt>.061)slow++;
      if(frames===36&&slow>18&&!vault.software){budget=720000;resize()}
      then=now;t+=dt;
      update(dt);
      if(!vault.software||!lastPaint||now-lastPaint>74){
        const elapsed=t-starStart;
        vault.render(cam,t,zone,elapsed<16?elapsed:(t%51)-6,jiji.cat);markCat();lastPaint=now;
      }
      mark();
    }
    handle=win.requestAnimationFrame(tick);
  }
  function resume(){
    if(!walking)return;
    if(blocked()){
      halt();
      if($('map-dialog').open){
        $('plan-compass').setAttribute('transform','translate('+(340+10*cam.x)+' '+(500-10*cam.z)+') rotate('+(cam.yaw*180/PI)+')');
      }
    }
    else if(!handle)handle=win.requestAnimationFrame(tick);
  }
  function enter(node,name,points){
    abort?.abort();
    abort=new win.AbortController();
    const opt={signal:abort.signal};
    const keep=walking&&crossing&&roomFor(zone)===name;
    if(!keep){
      t=0;starStart=-50;
      cancel();keys.clear();zone=name;lastInput=0;
      const [x,y,z]=globalPoint(zone,0,1.83,zone==='hall'?-1:1.52);
      Object.assign(cam,{x,y,z,yaw:wings[zone][3],pitch:zone==='hall'?.166:.126});
    }
    if(!walking)app.classList.remove('has-turned');
    world=node;room=name;walking=true;crossing=false;drag=null;
    app.classList.add('walking');app.classList.toggle('on-terrace',false);
    world.classList.add('volume');if(canvas.parentElement!==world)world.prepend(canvas);
    targets=fixtures[room].map(p=>globalPoint(room,...p));
    objects=[...points];
    nodes=[...world.querySelectorAll('.spatial-region')];
    originals=nodes.map(n=>[n,n.style.cssText,n.querySelector('.region-marker').style.cssText]);
    rose.remove();
    if(room==='hall'){
      world.append(rose);
      const terrace=nodes[0].cloneNode(true);
      terrace.dataset.target='terrace';terrace.setAttribute('aria-label','Visit the Moon Terrace');
      terrace.addEventListener('click',()=>approach(4),opt);
      nodes.push(terrace);world.append(terrace);
      objects.push({label:'The Moon Terrace',subtitle:'ABOVE THE CITY',room:'terrace'});
    }
    selected=-2;hover=-1;setGaze(-1);
    for(const [i,n] of nodes.entries()){
      n.classList.add('keep-marker');n.removeAttribute('style');
      n.querySelector('.region-marker').removeAttribute('style');
      n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag&&!auto.length){hover=i;locked=false}},opt);
      n.addEventListener('pointerleave',()=>{if(hover===i)hover=-1},opt);
      n.addEventListener('focus',()=>{if(n.matches(':focus-visible'))look(i)},opt);
      if(name==='hall'&&i<4)n.addEventListener('click',e=>{e.stopImmediatePropagation();approach(i)},{...opt,capture:true});
    }
    canvas.addEventListener('contextmenu',e=>e.preventDefault(),opt);
    world.addEventListener('pointerdown',dragBegin,opt);
    world.addEventListener('pointermove',dragMove,opt);
    world.addEventListener('pointerup',dragEnd,opt);
    world.addEventListener('pointercancel',dragEnd,opt);
    doc.addEventListener('keydown',keyDown,{...opt,capture:true});
    doc.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),opt);
    win.addEventListener('blur',halt,opt);
    win.addEventListener('focus',resume,opt);
    joystick.hidden=false;
    $('map-dialog').classList.add('mapped');
    $('plan-terrace').hidden=false;
    canvas.after(pet);
    resize();mark();
    if(!keep){
      jiji.place(cam,width/height);
      vault.render(cam,t,zone,-1,jiji.cat);
    }
    markCat();resume();
  }
  $('plan-terrace').addEventListener('click',()=>{
    $('map-dialog').close();
    if(!walking)return;
    if(zone!=='terrace'){
      walkTo(9.5,30.05);
      auto.push([9.5,36.45]);
    }
    resume();
  });
  function returnToHall(){
    if(walking&&room==='hall')walkTo(0,12);
  }
  return {enter,dispose,resize,cycle,resume,inspect,look,returnToHall};
}
