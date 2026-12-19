import {coastTime} from './daylight.js';
import { createWalk } from './walk.js?v=look1';
import { illuminate } from './light.js?v=home3';

const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
const idOf = point => point.room || point.detail || point.item;
const settingsKey = 'castle.motion';

// The panorama and the hit areas share a projection. Only the foreground dust
// has independent depth. A viewport resize never changes the selected object.
export function createExplorer(win, motion, portrait, visit) {
  const doc = win.document, $ = id => doc.getElementById(id);
  const stage = $('stage'), app = $('app'), effects = $('effects');
  const gaze = $('gaze'), caption = doc.querySelector('.room-name');
  let touring=false, tourPoint=0, frozen=false, shot;
  let walk,walking=false,unavailable=false,illustrated=false,retry=0;
  const view=$('view-mode'),notice=$('mode-notice');
  const touchFirst=()=>win.matchMedia('(pointer:coarse)').matches;
  const instructions=()=>{
    const phone=touchFirst();
    app.classList.toggle('touch-first',phone);
    if(room!=='hall'||app.classList.contains('on-terrace')||app.classList.contains('by-sea'))return;
    $('room-subtitle').textContent=walking?'WASD to move · Drag to look · Click to walk':'Click a doorway or use W A S D to explore.';
    gesture.textContent=walking?'Hold arrows to walk · Drag to look · Tap to move':'Swipe to turn · Tap a light to enter';
  };
  const keys=doc.querySelector('.controls-note .keys'), touch=doc.querySelector('.controls-note .touch');
  const walkKeys=keys.textContent,walkTouch=touch.textContent;
  const gesture=doc.querySelector('.gesture');
  function prepare(){
    if(!walk&&!unavailable&&!illustrated&&world&&!touring){
      try{
        walk=createWalk(win,chime,visit,()=>{
          unavailable=true;walk=null;walking=false;configure();
        },reduced);
      }catch(error){win.console.warn('Using the illustrated rooms.',error)}
      unavailable=!walk;
      if(unavailable&&win.WebGLRenderingContext&&!retry){
        retry=win.setTimeout(()=>{
          if(unavailable&&world&&!gate()&&!illustrated&&!touring){unavailable=false;configure()}
        },1200);
      }
    }
  }
  let off = false;
  // Fresh desktop visits always start in the keep, including on browsers
  // with the old all-in-one visual-effects preference stored as 'off'.
  if(touchFirst()){
    try { off = win.localStorage.getItem(settingsKey)==='off'; } catch {}
    illustrated=motion.matches;
  }
  const reduced = () => motion.matches || off;
  const chime = detail => doc.dispatchEvent(new win.CustomEvent('castle:sound',{detail}));
  let world, room, points = [], lights, abort;
  let width, height, vw, vh, focus = -1, selected = -1, steps = 0;
  let drag, suppress = false, pointer = null, glance = 0, pitch = 0;
  let x = 0, y = 0, scale = 1, frame = 0, last = 0, t = 0;
  const blocked = () => frozen || doc.hidden || !!doc.querySelector('dialog[open]');
  const nearest = () => points.reduce((best,p,i) =>
    Math.abs(p.anchor[0]-.5) < Math.abs(points[best].anchor[0]-.5) ? i : best,0);
  const gate = () => room === 'gate';
  const onPhone = () => portrait.matches && !gate();
  const active = () => points[focus];
  function target() {
    const anchor = points[selected]?.anchor;
    if(touring && shot?.room===room){
      const [ax,ay]=points[tourPoint]?.anchor || [.5,.5];
      const z = (onPhone()?1.13:1.42) + .095*Math.sin(t*.79);
      const limitX = Math.max(0,(width*z-vw)/2);
      const limitY = Math.max(0,(height*z-vh)/2);
      return [clamp((.5-ax)*width*z,-limitX,limitX),clamp((.55-ay)*height*z,-limitY,limitY),z];
    }
    const z = !lights ? 1 + steps*.23 : 1.026 + (anchor && !onPhone() ? .135 : 0) + steps * .23;
    const spanX = Math.max(0,(width*z-vw)/2), spanY = Math.max(0,(height*z-vh)/2);
    if(gate()) {
      return [glance * -.011 * width, pitch * -.01 * height,z];
    }
    const ax = anchor ? anchor[0] : .5, ay = anchor ? anchor[1]-.09 : .5;
    const yaw = (.5-ax)*width*z + (drag?.offset || 0) - glance*vw*.024;
    const lift = (.5-ay)*height*(z-1) - pitch*vh*.018;
    return [clamp(yaw,-spanX,spanX),clamp(lift,-spanY,spanY),z];
  }
  function project(factor) {
    const [tx,ty,tz] = target();
    x += (tx-x)*factor; y += (ty-y)*factor; scale += (tz-scale)*factor;
    const translate = x.toFixed(2)+'px '+y.toFixed(2)+'px';
    if(world.style.translate !== translate) world.style.translate = translate;
    const zoom = scale.toFixed(4);
    if(world.style.scale !== zoom) world.style.scale = zoom;
  }
  function stop() {
    win.cancelAnimationFrame(frame); frame = last = 0;
  }
  function tick(now) {
    frame = 0;
    if(!last || now-last >= 30) {
      const dt = Math.min(.065,(now-last)/1000 || .016);
      last = now; t += dt;
      project(1-Math.exp(-dt*(touring?1.08:drag?26:7)));
      // Convert the pointer to the illustration's normalized coordinates.
      const cursor = pointer && [
        .5+(pointer[0]-parseFloat(world.style.left)-width/2-x)/(width*scale),
        .5+(pointer[1]-parseFloat(world.style.top)-height/2-y)/(height*scale)
      ];
      lights?.draw(t,dt,{x:x/width,y:y/height,scale,cursor,visible:vw/width,
        shot:shot?.room===room?shot:null,aim:touring?null:active(),door:gate() && world.dataset.aim==='door'});
    }
    frame = win.requestAnimationFrame(tick);
  }
  function resume() {
    if(walking)return walk.resume();
    if(!world || !lights || reduced() || blocked()) return stop();
    if(!frame) frame = win.requestAnimationFrame(tick);
  }
  function resize() {
    if(walking){instructions();return walk.resize()}
    if(!world) return;
    vw = stage.clientWidth; vh = stage.clientHeight;
    width = parseFloat(world.style.width); height = parseFloat(world.style.height);
    if(onPhone() && selected < 0) selected = nearest();
    drag = null;
    lights?.resize(width,height);
    show(selected);
    project(1);
  }
  function configure() {
    effects.hidden = motion.matches;
    $('tour').hidden = reduced();
    if(reduced() && touring) $('stop-tour').click();
    effects.setAttribute('aria-pressed',String(!reduced()));
    effects.title = off ? 'Turn on visual effects' : 'Turn off visual effects';
    doc.documentElement.dataset.motion = reduced()?'off':'on';
    if(!world) return;
    stop(); lights?.remove(); lights = null;
    if(!gate())prepare();
    walking=!!walk&&!gate()&&!touring&&!illustrated;
    view.hidden=gate()||touring;
    view.setAttribute('aria-pressed',String(walking));
    view.title=walking?'3D is on. Switch to the illustrated view.':unavailable?'Try 3D again':'Enter in 3D';
    view.setAttribute('aria-label',view.title);
    view.textContent=walking?'3D':unavailable?'Retry 3D':'Enter 3D';
    notice.hidden=!unavailable||illustrated||gate()||touring;
    notice.textContent=notice.hidden?'':'WebGL is unavailable. Showing still views. Enable graphics acceleration, then try 3D again.';
    app.classList.toggle('still-rooms',!walking&&!touring&&!gate());
    if(!walking){
      walk?.dispose();
      $('go-sea').hidden=room!=='hall';
    }
    keys.textContent=walking?walkKeys:'A and D turn, W and S move closer or back. E interacts and M opens the map.';
    touch.textContent=walking?walkTouch:'Swipe to turn. Tap a glimmer to explore.';
    instructions();
    if(walking){
      walk.enter(world,room,points);
      return;
    }
    if(!reduced()&&!['cellar','bedroom'].includes(room)) lights = illuminate(world,room,win.devicePixelRatio || 1);
    if(!lights) { steps = glance = pitch = 0; }
    resize(); resume();
    if(room==='hall'&&win.location.hash==='#sea')seaside();
  }
  function show(index) {
    focus = index;
    const point = active();
    world.querySelectorAll('.is-aimed').forEach(el=>el.classList.remove('is-aimed'));
    gaze.hidden = !point; gaze.inert = !onPhone();
    caption.classList.toggle('has-target',!!point);
    if(!point) return;
    world.querySelector('[data-target="'+idOf(point)+'"]')?.classList.add('is-aimed');
    $('gaze-label').textContent = point.label;
    $('gaze-action').textContent = point.subtitle;
    $('inspect').setAttribute('aria-label',(point.room?'Enter ':point.item?'Use ':'Open ')+point.label);
    $('turn-left').disabled = index===0;
    $('turn-right').disabled = index===points.length-1;
  }
  function look(index) {
    if(!points.length) return;
    app.classList.add('has-turned');
    selected = clamp(index,0,points.length-1);
    glance = pitch = 0; pointer = null;
    show(selected);
    if(!lights) project(1);
  }
  function turn(by) {
    if(walking)return walk.cycle(by);
    if(!points.length) return;
    const middle = points.findIndex(p=>p.anchor[0]>=.5);
    const start = focus >= 0 ? focus + by : by > 0 ? middle : middle-1;
    look(start);
  }
  function inspect() {
    if(walking)return walk.inspect();
    if(room==='bedroom')return world.querySelector('[data-target="lamp"]').click();
    if(room==='cellar')return world.querySelector('[data-target="moonwell"]').click();
    if(gate()) return world.querySelector(world.dataset.aim==='jiji'?'.cat':'.gate-hit').click();
    if(active()) world.querySelector('[data-target="'+idOf(active())+'"]').click();
    else look(nearest());
  }
  function step(direction) {
    if(gate()) {
      if(direction>0) $('enter').click();
      return;
    }
    chime('step');
    if(direction>0) {
      if(focus<0 || selected!==focus) look(focus>=0?focus:nearest());
      if(steps===2) return inspect();
      steps++;
    } else if(steps>0) steps--;
    else if(selected>=0 && !onPhone()) {
      selected=-1; show(-1); $('scene-title').focus({preventScroll:true});
    }
    else if(room!=='hall') $('return-hall').click();
    else doc.querySelector('.brand').click();
    if(!lights) project(1);
  }
  function keydown(e) {
    if(walking || touring || !world || !e.key || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || blocked() || app.classList.contains('is-opening')) return;
    const action = {
      a:()=>turn(-1),arrowleft:()=>turn(-1),d:()=>turn(1),arrowright:()=>turn(1),
      w:()=>step(1),arrowup:()=>step(1),s:()=>step(-1),arrowdown:()=>step(-1),
      e:inspect,m:()=>{ if(!gate()) $('map-control').click(); }
    }[e.key.toLowerCase()];
    if(typeof action!=='function') return;
    e.preventDefault();
    if(!e.repeat) {
      action();
      if(active() && !blocked() && ['a','d','arrowleft','arrowright','w','arrowup'].includes(e.key.toLowerCase())) {
        world.querySelector('.is-aimed')?.focus({preventScroll:true});
      }
    }
  }
  function begin(e) {
    if(walking || touring || gate() || e.button!==0 || !e.isPrimary) return;
    suppress = false;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,offset:0,initial:selected};
  }
  function move(e) {
    if(walking||touring)return;
    if(drag && drag.id===e.pointerId) {
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      if(!suppress && Math.hypot(dx,dy)>8) {
        world.setPointerCapture(e.pointerId); suppress = true;
        world.classList.add('turning');
      }
      if(suppress && !reduced()) drag.offset = -dx;
      return;
    }
    if(e.pointerType==='touch' || e.buttons || onPhone()) return;
    pointer = [e.clientX,e.clientY];
    glance = e.clientX/vw*2-1; pitch = e.clientY/vh*2-1;
    const id = e.target.closest('[data-target]')?.dataset.target;
    world.dataset.aim = id || '';
    if(gate()) return;
    const i = points.findIndex(p=>idOf(p)===id);
    if(i!==focus) show(i);
    if(doc.activeElement?.matches('.spatial-region:focus-visible') && doc.activeElement.dataset.target!==id) {
      $('scene-title').focus({preventScroll:true});
    }
  }
  function end(e) {
    if(!drag || e.pointerId!==drag.id) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    const initial = drag.initial;
    world.classList.remove('turning');
    drag = null;
    if(e.type==='pointercancel' || !suppress) return;
    if(Math.abs(dx)>Math.abs(dy) && Math.abs(dx)>22) {
      const direction = Math.sign(dx);
      if(initial>=0) look(initial+direction);
      else turn(direction);
    } else if(Math.abs(dy)>35) step(dy<0?1:-1);
  }
  function enter(node,name,locations) {
    abort?.abort();
    abort = new win.AbortController();
    const options = {signal:abort.signal};
    world = node; room = name; points = locations;
    if(gate()) app.classList.remove('has-turned');
    x = y = steps = glance = pitch = t = 0; scale = 1;
    pointer = drag = null; selected = focus = -1; suppress = false;
    world.addEventListener('pointerdown',begin,options);
    world.addEventListener('pointermove',move,options);
    world.addEventListener('pointerup',end,options);
    world.addEventListener('pointercancel',end,options);
    world.addEventListener('pointerleave',()=>{
      if(walking)return;
      pointer = null; glance = pitch = 0; world.dataset.aim = '';
      if(!drag && !onPhone() && focus!==selected) show(selected);
    },options);
    world.addEventListener('click',e=>{
      if(suppress && e.detail) { e.stopPropagation(); e.preventDefault(); suppress=false; }
    },{...options,capture:true});
    world.addEventListener('focusin',e=>{
      if(walking||!e.target.matches(':focus-visible')) return;
      const i = points.findIndex(p=>idOf(p)===e.target.dataset.target);
      if(i>=0 && i!==selected) look(i);
    },options);
    configure();
  }
  doc.addEventListener('keydown',keydown);
  doc.addEventListener('visibilitychange',resume);
  win.addEventListener('pagehide',stop);
  win.addEventListener('pageshow',resume);
  const observer = new win.MutationObserver(resume);
  doc.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  motion.addEventListener?.('change',configure);
  view.addEventListener('click',()=>{
    illustrated=walking;
    unavailable=false;
    configure();
  });
  effects.addEventListener('click',()=>{
    off=!off;
    try { win.localStorage.setItem(settingsKey,off?'off':'on'); } catch {}
    if(walking){
      effects.setAttribute('aria-pressed',String(!reduced()));
      effects.title=off?'Turn on visual effects':'Turn off visual effects';
      doc.documentElement.dataset.motion=reduced()?'off':'on';
      $('tour').hidden=reduced();
    }else configure();
  });
  $('turn-left').addEventListener('click',()=>turn(-1));
  $('turn-right').addEventListener('click',()=>turn(1));
  $('inspect').addEventListener('click',inspect);
  configure();
  function tour(enabled,index=0,cue){
    shot=cue;
    touring=enabled;
    if(enabled) tourPoint=index;
    if(!enabled){
      frozen=false;
      if(world&&!gate()){
        configure();
        if(walking)walk.look(tourPoint);
        else look(Math.min(points.length-1,tourPoint));
      }
      resume();
    }
  }
  // Show a still rendered from the same camera when motion or WebGL is unavailable.
  const still=$('sea-still'),label=$('still-clock');
  let stillTime,timer;
  function paintStill(){
    stillTime.update();
    const phase=label.dataset.phase;
    const img=$('still-image'),src='/castle/assets/press/sea-'+phase+'.webp';
    if(img.getAttribute('src')!==src)img.src=src;
  }
  function seaside(){
    if(walking)return walk.seaside();
    if(still.open)return;
    stillTime=coastTime(win,label);paintStill();
    still.showModal();doc.title='The Sea Court — Cody Jiang';
    timer=win.setInterval(paintStill,1000);
  }
  $('go-sea').addEventListener('click',()=>{if(!walking)win.location.hash='sea'});
  label.addEventListener('click',()=>{stillTime.cycle();paintStill()});
  still.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='t'&&!e.repeat){e.preventDefault();label.click()}
  });
  still.addEventListener('close',()=>{
    if(still.open)return;
    win.clearInterval(timer);
    if(win.location.hash==='#sea'){
      doc.title='The Hall — Cody Jiang';
      win.location.replace('#hall');
    }
  });
  return {enter,resize,reduced,chime,tour,seaside,returnToHall:()=>walk?.returnToHall(),freeze(value){frozen=value;resume()}};

}
