import { content } from './content.js';
import { hallway, exhibits } from './scene-map.js';
import { parseRoute, pathFor } from './routes.js';
import { renderMedia, stopMedia } from './media.js';

const $ = id => document.getElementById(id);
const app = $('app'), stage = $('stage');
const detailDialog = $('detail-dialog'), mapDialog = $('map-dialog'), guideDialog = $('guide-dialog');
const layers = [$('scene-a'), $('scene-b')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const navDialog = $('nav-dialog');
const portrait = matchMedia('(max-aspect-ratio: 1/1) and (orientation: portrait)');
const imageCache = new Map();
const session = Math.random().toString(36).slice(2);
let currentRoom = null, layerIndex = 0, routeVersion = 0, routedHash = null, activeDetail = null;
let gateOpening = false, nextOrigin = null;
let usingKeyboard = false, guideAfterClose = null, directoryOpener = null;
const title = room => room === 'gate' ? 'At the threshold' : room === 'hall' ? 'The Hall' : content.rooms[room].title;
const wait = ms => new Promise(resolve => setTimeout(resolve, motion.matches ? 0 : ms));
const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
function asset(room) {
  const small = innerWidth <= 700;
  const name = {door:'gate-v2',hall:'hall-map-v2'}[room] || room;
  return '/castle/assets/' + (room === 'gate' ? (small?'twilight-small':'twilight') : name+(small?'-768':'-1536')) + '.webp';
}
const mayPreload = () => !navigator.connection?.saveData && !/^(slow-)?2g$/.test(navigator.connection?.effectiveType || '');

function loadImage(room) {
  const src = asset(room);
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve,reject) => {
    const img = new Image();
    let settled = false;
    const timer = setTimeout(() => { img.src = ''; fail(); }, 12000);
    function fail() { if(settled) return; settled = true; clearTimeout(timer); imageCache.delete(src); reject(new Error('Scene unavailable')); }
    img.onload = () => { if(settled) return; settled = true; clearTimeout(timer); resolve(img); };
    img.onerror = fail; img.decoding = 'async'; img.src = src;
  });
  imageCache.set(src,promise);
  return promise;
}
function prewarm(room) { if (room && mayPreload()) loadImage(room).catch(()=>{}); }
function loading(message, retry) {
  $('loading-status').hidden = !message;
  $('loading-text').textContent = message || '';
  $('retry-load').hidden = !retry;
  $('retry-load').onclick = retry || null;
  stage.setAttribute('aria-busy', String(!!message && !retry));
}
function go(room,detail,origin) {
  const hash = pathFor(room,detail);
  nextOrigin = origin || null;
  if (location.hash !== hash) history.pushState({castle:true, session, type:detail?'exhibit':'room', parentHash:location.hash || '#gate'},'',hash);
  route();
}
function spatialButton(point,room) {
  const button = document.createElement('button');
  const xs = point.points.map(p=>p[0]), ys = point.points.map(p=>p[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;
  const local = point.points.map(p=>[(p[0]-x)/w*100,(p[1]-y)/h*100]);
  button.className = 'spatial-region';
  button.type = 'button'; button.dataset.target = point.detail || point.room;
  button.setAttribute('aria-label',(point.detail?'Open ':'Enter ')+point.label);
  button.style.cssText = `left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%`;
  // Keep the full architectural hit area. Only the light is clipped to the object.
  const light = document.createElement('span');
  light.className = 'region-light';
  light.style.clipPath = `polygon(${local.map(p=>p[0]+'% '+p[1]+'%').join(',')})`;
  const marker = document.createElement('span');
  marker.className = 'region-marker'; marker.setAttribute('aria-hidden','true');
  marker.style.left = ((point.anchor[0]-x)/w*100)+'%'; marker.style.top = ((point.anchor[1]-y)/h*100)+'%';
  marker.innerHTML = '<svg class="icon"><use href="#pin"/></svg><span class="region-label"></span>';
  const label = marker.lastElementChild;
  label.textContent = point.label.replace(/^The /,'');
  if(point.room) {
    const sub = document.createElement('small');
    sub.textContent = point.subtitle; label.append(sub);
  }
  button.append(light,marker);
  button.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') prewarm(point.room); });
  button.addEventListener('focus',()=>{ if(usingKeyboard) prewarm(point.room); });
  button.addEventListener('click',()=>go(point.room || room,point.detail,point.anchor));
  return button;
}

function buildDirectory(room) {
  const list = $('destinations');
  list.replaceChildren();
  if(room === 'gate') return;
  const points = room === 'hall' ? hallway : content.rooms[room].entries.map(id=>({
    detail:id, label:content.details[id].title
  }));
  const icons = {'great-hall':'gallery',study:'book',observatory:'scope',workshop:'work'};
  for(const point of points) {
    const a = document.createElement('a');
    a.href = pathFor(point.room || room, point.detail);
    a.innerHTML = `<svg class="icon"><use href="#${icons[point.room] || 'pin'}"/></svg><span></span>`;
    a.lastElementChild.textContent = point.label.replace(/^The /,'');
    if(point.subtitle) {
      const small = document.createElement('small'); small.textContent = point.subtitle;
      a.lastElementChild.append(small);
    }
    a.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if(point.detail) directoryOpener = a;
      go(point.room || room, point.detail, point.anchor);
    });
    list.append(a);
  }
  list.scrollTop = 0;
}

function addMotes(world,room) {
  const dust = document.createElement('div');
  dust.className = 'motes'; dust.setAttribute('aria-hidden','true');
  for(let i=0;i<(room==='gate'?36:16);i++) {
    const fleck = document.createElement('i');
    fleck.style.cssText = `left:${(i*37.91)%99}%;top:${10+(i*17.41)%89}%;animation-delay:-${i*1.3}s;animation-duration:${7+i%8}s`;
    dust.append(fleck);
  }
  world.append(dust);
}

function doorAngles(gate,progress) {
  gate.style.setProperty('--left-angle',(progress*88)+'deg');
  gate.style.setProperty('--right-angle',(-progress*88)+'deg');
}
function makeGate(world) {
  const hit = document.createElement('button');
  hit.className = 'gate-hit'; hit.setAttribute('aria-label','Push open the castle doors');
  hit.title = 'Click or drag to enter';
  const cat = document.createElement('button');
  cat.className = 'cat'; cat.setAttribute('aria-label','Meet JiJi');
  cat.addEventListener('click',()=>go('workshop','jiji',[.945,.73]));
  world.append(hit,cat);

  const doorway = document.createElement('div');
  doorway.className = 'threshold'; doorway.setAttribute('aria-hidden','true');
  doorway.innerHTML = '<div class="gate-opening"><div class="gate-interior"></div><div class="door-leaf door-left"></div><div class="door-leaf door-right"></div></div>';
  world.parentElement.append(doorway);
  const gate = doorway.firstElementChild;
  let start = null, progress = 0, suppressClick = false;
  function resetDrag() {
    start = null; progress = 0;
    doorway.classList.remove('is-dragging'); app.classList.remove('is-dragging');
    doorAngles(gate,0);
  }
  hit.addEventListener('pointerdown',e=>{
    if(gateOpening || !e.isPrimary || e.button !== 0) return;
    start = {x:e.clientX,y:e.clientY}; progress = 0; suppressClick = false;
    hit.setPointerCapture(e.pointerId);
    if(!motion.matches && mayPreload()) prepareDoor(doorway);
    if(mayPreload()) loadImage('hall').then(img=>{
      gate.querySelector('.gate-interior').style.backgroundImage = `url("${img.src}")`;
    }).catch(()=>{});
  });
  hit.addEventListener('pointermove',e=>{
    if(!start || gateOpening || !e.isPrimary) return;
    const distance = Math.hypot(e.clientX-start.x,e.clientY-start.y);
    progress = Math.min(.85,distance/Math.min(stage.clientWidth*.35,220));
    if(distance > 6) {
      suppressClick = true;
      if(!motion.matches) {
        doorway.classList.add('is-dragging'); app.classList.add('is-dragging');
        doorAngles(gate,progress);
      }
    }
  });
  hit.addEventListener('pointerup',e=>{
    if(!start || !e.isPrimary) return;
    if(progress > .13) { start = null; openGate(); }
    else resetDrag();
  });
  hit.addEventListener('pointercancel',resetDrag);
  hit.addEventListener('click',e=>{
    if(!suppressClick || !e.detail) openGate();
    suppressClick = false;
  });
}

// A missing close-up must never block the actual entrance.
async function prepareDoor(doorway) {
  try {
    const {src} = await loadImage('door');
    doorway.style.backgroundImage = `url("${src}")`;
    doorway.querySelectorAll('.door-leaf').forEach(leaf=>leaf.style.backgroundImage=doorway.style.backgroundImage);
    doorway.classList.add('ready');
  } catch { /* The direct crossfade still works. */ }
}
async function openGate() {
  if(gateOpening) return;
  if(currentRoom !== 'gate') return go('hall');
  const layer = layers[layerIndex], doorway = layer.querySelector('.threshold');
  const gate = doorway.querySelector('.gate-opening');
  const dragged = doorway.classList.contains('is-dragging');
  gateOpening = true;
  const request = routeVersion;
  app.classList.add('is-opening');
  if(!motion.matches && mayPreload()) prepareDoor(doorway);
  const timer = setTimeout(()=>{ if(request === routeVersion) loading('Preparing the hall…'); },400);
  let image;
  try { image = await loadImage('hall'); }
  catch {
    if(request !== routeVersion) return;
    updateHud('gate'); doorway.classList.remove('is-dragging','is-opening');
    doorAngles(gate,0); loading('The hall could not load.',openGate); return;
  } finally { clearTimeout(timer); }
  if(request !== routeVersion || currentRoom !== 'gate') return;
  loading();
  if(!motion.matches && mayPreload()) {
    gate.querySelector('.gate-interior').style.backgroundImage = `url("${image.src}")`;
    if(!dragged) await wait(260);
    if(request !== routeVersion) return;
    if(doorway.classList.contains('ready')) {
      doorway.classList.add('is-opening');
      doorway.classList.remove('is-dragging');
      await wait(dragged ? 0 : 180);
      doorAngles(gate,1);
      await wait(580);
    }
  }
  if(request === routeVersion && currentRoom === 'gate') go('hall',null,[.5,.54]);
}

function buildScene(layer,room,image) {
  layer.replaceChildren(); layer.dataset.scene = room;
  const ambient = document.createElement('div'); ambient.className = 'scene-ambient';
  ambient.style.backgroundImage = `url("${image.src}")`; ambient.setAttribute('aria-hidden','true');
  const world = document.createElement('div'); world.className = 'world';
  const img = document.createElement('img'); img.className = 'scene-art';
  img.src = image.src; img.alt = ''; img.draggable = false;
  world.append(img); layer.append(ambient,world);
  addMotes(world,room);
  if(room === 'gate') makeGate(world);
  else (room === 'hall'?hallway:exhibits[room]).forEach(point=>world.append(spatialButton(point,room)));
  layoutWorld(layer);
}
function place(el,width,height,left,top) {
  Object.assign(el.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'});
}
function layoutWorld(layer) {
  const world = layer.querySelector('.world'); if(!world) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  if(layer.dataset.scene === 'gate') {
    // Keep the castle, moon and JiJi in frame alongside the typeset title.
    const mobile = portrait.matches;
    const dh = mobile ? Math.min(h*.61,w*1.26) : Math.min(h*1.18,Math.max(h,w*9/16));
    const dw = mobile ? Math.max(w,dh*16/9) : Math.max(w,h*1.53);
    place(world,dw,dh,(w-dw)*(mobile ? .97 : .93),mobile?Math.max(0,h*.48-dh):0);
    const scale = Math.max(w/1536,h/1024);
    const door = layer.querySelector('.threshold');
    place(door,1536*scale,1024*scale,(w-1536*scale)/2,(h-1024*scale)/2);
  } else {
    // The entire set of object anchors fits within this rectangle, even after rotation.
    const mobile = portrait.matches;
    const top = mobile ? Math.max(105,Math.min(h*.19,190)) : 0;
    const directoryHeight = h < 660 ? 155 : h < 790 ? 181 : 246;
    const dw = mobile ? Math.min(w,Math.max(320,(h-top-directoryHeight-84)*1.5)) : Math.min(w,h*1.75);
    const dh = dw/1.5;
    const y = mobile ? top : (h-dh)*.5;
    place(world,dw,dh,(w-dw)/2,y);
    layer.style.setProperty('--scene-bottom',(y+dh)+'px');
    if(layer.classList.contains('is-visible')) app.style.setProperty('--scene-bottom',(y+dh)+'px');
  }
  const img = world.querySelector('img');
  if(img.src && !img.src.endsWith(asset(layer.dataset.scene))) {
    const room = layer.dataset.scene;
    loadImage(room).then(image=>{
      if(image.src.endsWith(asset(room))) img.src=image.src;
    }).catch(()=>{});
  }
}
function updateHud(room) {
  const gate = room === 'gate';
  app.dataset.room = room; app.classList.remove('is-opening','is-dragging'); gateOpening = false;
  $('welcome').hidden = $('gate-footer').hidden = !gate;
  $('room-ui').hidden = gate;
  $('scene-title').textContent = title(room) + ' — Cody Jiang’s castle';
  $('scene-location').textContent = title(room);
  $('room-subtitle').textContent = gate ? '' : room === 'hall' ? 'Choose a room to explore.' : content.rooms[room].subtitle;
  $('return-hall').hidden = gate || room === 'hall'; $('map-control').hidden = gate; $('room-guide').hidden = !content.rooms[room];
  $('skip-entrance').hidden = !gate;
  app.style.setProperty('--scene-bottom',layers[layerIndex].style.getPropertyValue('--scene-bottom'));
  buildDirectory(room);
  document.title = gate ? 'Cody Jiang — A Castle of Small Worlds' : title(room) + ' — Cody Jiang';
  $('scene-announcement').textContent = gate ? 'Castle entrance. Open the doors to enter.' : room === 'hall' ? 'Inside the hall. Gallery on the left, study at the back left, observatory up the central stairs, workshop on the right.' : 'Entered '+title(room)+'. '+content.rooms[room].subtitle;
  document.querySelectorAll('.plan-room').forEach(button=>{
    const here = button.dataset.room === room;
    if(here) button.setAttribute('aria-current','location'); else button.removeAttribute('aria-current');
    const sub = button.querySelector('small');
    sub.dataset.label ??= button.dataset.room === 'hall' ? 'Room selection' : sub.textContent;
    sub.textContent = here?'You are here':sub.dataset.label;
  });
}

async function changeRoom(room,version) {
  if(room === currentRoom) {
    const unused = layers[1-layerIndex];
    unused.replaceChildren(); unused.className = 'scene-layer';
    if(room === 'gate' && gateOpening) {
      updateHud(room);
      const door = layers[layerIndex].querySelector('.threshold');
      door.classList.remove('is-opening','is-dragging');
      doorAngles(door.querySelector('.gate-opening'),0);
    }
    return true;
  }
  const previous = currentRoom;
  const timer = setTimeout(()=>{ if(version === routeVersion) loading('Entering '+title(room)+'…'); },250);
  let image;
  try { image = await loadImage(room); }
  catch { clearTimeout(timer); if(version === routeVersion) loading('This space could not load. You can retry or use the Index.',()=>route()); return false; }
  clearTimeout(timer); if(version !== routeVersion) return false; loading();
  const old = layers[layerIndex], next = layers[1-layerIndex];
  next.className = 'scene-layer is-arriving'; next.inert = true; buildScene(next,room,image);
  const oldWorld = old.querySelector('.world');
  if(oldWorld) oldWorld.style.transformOrigin = nextOrigin ? nextOrigin.map(n=>n*100+'%').join(' ') : '50% 50%';
  nextOrigin = null;
  await frame(); if(version !== routeVersion) return false;
  old.className = 'scene-layer is-leaving'; old.inert = true;
  next.className = 'scene-layer is-visible'; next.inert = false;
  layerIndex = 1-layerIndex; currentRoom = room; updateHud(room);
  if(previous) {
    const target = room === 'hall' && content.rooms[previous] ? previous : null;
    const focus = usingKeyboard ? target ? next.querySelector(`[data-target="${target}"]`) : next.querySelector('button') : $('scene-title');
    focus?.focus({preventScroll:true});
  }
  await wait(previous?660:0); if(version !== routeVersion) return false;
  old.replaceChildren(); old.className = 'scene-layer';
  if(room === 'gate' && mayPreload()) {
    const idle = window.requestIdleCallback || (callback=>setTimeout(callback,1000));
    idle(()=>{ if(currentRoom === 'gate') { prewarm('hall'); if(!motion.matches) prewarm('door'); } },{timeout:2000});
  }
  return true;
}
function renderDetail(id) {
  const d = content.details[id]; activeDetail = id;
  document.title = id === 'about' ? 'About Cody Jiang' : d.title + ' — Cody Jiang';
  $('detail-eyebrow').textContent = d.eyebrow; $('detail-title').textContent = d.title; $('detail-summary').textContent = d.summary;
  renderMedia($('detail-media'),d.media);
  detailDialog.dataset.exhibit = id;
  const sections = $('detail-sections'); sections.replaceChildren();
  d.sections.forEach(s=>{ const section = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = s.heading; p.textContent = s.body; section.append(h,p); sections.append(section); });
  const links = $('detail-links'); links.replaceChildren();
  d.links.forEach(l=>{
    const a = document.createElement('a'); a.href = l.href; a.textContent = l.label.replace(/\s*↗/g,'');
    if(/^https?:/.test(l.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    if(l.kind) { const kind = document.createElement('span'); kind.className = 'link-kind'; kind.textContent = l.kind; a.prepend(kind); }
    links.append(a);
  });
  $('detail-location').textContent = title(currentRoom); $('share-status').textContent = '';
  if(!detailDialog.open) detailDialog.showModal();
  $('detail-body').scrollTop = 0;
}
function restoreFocus(id) {
  const link = $('destinations').querySelector(`a[href="${pathFor(currentRoom,id)}"]`);
  const opener = directoryOpener;
  directoryOpener = null;
  if (link && portrait.matches && link === opener) {
    link.focus({preventScroll:true});
    return;
  }
  const button = layers[layerIndex].querySelector(`[data-target="${id}"]`) || $('room-guide');
  if(button && !button.hidden) button.focus({preventScroll:true});
}
function closeDetail() {
  if(!activeDetail) return;
  const state = history.state;
  if(state?.session === session && state.type === 'exhibit' && state.parentHash === pathFor(currentRoom)) history.back();
  else { history.replaceState({castle:true,type:'room'},'',pathFor(currentRoom)); route(); }
}
async function route() {
  const version = ++routeVersion; loading();
  const {room,detail,hash} = parseRoute(location.hash);
  if(currentRoom==='gate' && gateOpening && room!=='hall' && room!=='gate') {
    updateHud('gate');
    const threshold = layers[layerIndex].querySelector('.threshold');
    threshold.classList.remove('is-opening','is-dragging');
    doorAngles(threshold.querySelector('.gate-opening'),0);
  }
  if(location.hash && location.hash !== hash) history.replaceState({castle:true,type:detail?'exhibit':'room'},'',hash);
  routedHash = location.hash;
  if(navDialog.open) navDialog.close();
  document.querySelectorAll('#primary a,#mobile-nav a').forEach(a=>{
    const match = a.getAttribute('href') === (room === 'study' ? (detail==='contact'?'#study/contact':'#study/about') : pathFor(room));
    if(match) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  const closed = activeDetail;
  const reopenGuide = guideAfterClose === room && !detail;
  guideAfterClose = null;
  if(detailDialog.open && (activeDetail !== detail || room !== currentRoom)) detailDialog.close();
  if(mapDialog.open) mapDialog.close(); if(guideDialog.open) guideDialog.close();
  activeDetail = null;
  const ok = await changeRoom(room,version); if(!ok || version !== routeVersion) return;
  if(detail) renderDetail(detail);
  else if(closed) {
    document.title = room === 'gate' ? 'Cody Jiang — A Castle of Small Worlds' : title(room)+' — Cody Jiang';
    restoreFocus(closed);
    if(reopenGuide) showGuide();
  }
}
function showGuide() {
  $('guide-title').textContent = title(currentRoom);
  const links = $('guide-links'); links.replaceChildren();
  content.rooms[currentRoom].entries.forEach(id=>{
    const a = document.createElement('a'); a.href = pathFor(currentRoom,id);
    const h = document.createElement('strong'), p = document.createElement('span');
    h.textContent = content.details[id].title; p.textContent = content.details[id].eyebrow;
    a.append(h,p); a.onclick = e=>{ e.preventDefault(); go(currentRoom,id); }; links.append(a);
  });
  guideDialog.showModal();
}
$('enter').addEventListener('click',openGate);
$('browse-room').addEventListener('click',()=>{
  guideAfterClose = currentRoom;
  closeDetail();
});
for(const a of $('primary').querySelectorAll('a')) $('mobile-nav').append(a.cloneNode(true));
$('menu-control').addEventListener('click',()=>navDialog.showModal());
$('close-nav').addEventListener('click',()=>navDialog.close());
$('mobile-nav').addEventListener('click',e=>{ if(e.target.closest('a')) navDialog.close(); });
$('return-hall').addEventListener('click',()=>go('hall'));
$('skip-entrance').addEventListener('click',()=>go('hall'));
$('map-control').addEventListener('click',()=>{ mapDialog.showModal(); });
$('close-map').addEventListener('click',()=>mapDialog.close());
$('close-detail').addEventListener('click',closeDetail);
$('room-guide').addEventListener('click',showGuide);
$('close-guide').addEventListener('click',()=>guideDialog.close());
$('revisit-gate').addEventListener('click',()=>go('gate'));
document.querySelectorAll('.plan-room').forEach(button=>button.addEventListener('click',()=>go(button.dataset.room)));
detailDialog.addEventListener('close',()=>{ if(!detailDialog.open) stopMedia($('detail-media')); });
detailDialog.addEventListener('cancel',e=>{ e.preventDefault(); closeDetail(); });
[detailDialog,mapDialog,guideDialog,navDialog].forEach(dialog=>dialog.addEventListener('click',e=>{
  if(e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
    if(dialog === detailDialog) closeDetail(); else dialog.close();
  }
}));
$('share-exhibit').addEventListener('click',async()=>{
  try { await navigator.clipboard.writeText(location.href); $('share-status').textContent = 'Exhibit link copied.'; }
  catch { $('share-status').textContent = 'Copy this address: '+location.href; }
});
document.addEventListener('keydown',e=>{
  usingKeyboard = true;
  if(e.key === 'Escape' && !detailDialog.open && !mapDialog.open && !guideDialog.open && !navDialog.open && content.rooms[currentRoom]) { e.preventDefault(); go('hall'); }
});
document.addEventListener('pointerdown',()=>{ usingKeyboard = false; },{passive:true});
const historyChange = () => { if(location.hash !== routedHash) route(); };
window.addEventListener('popstate',historyChange); window.addEventListener('hashchange',historyChange);
window.addEventListener('resize',()=>layers.forEach(layoutWorld));
route();
