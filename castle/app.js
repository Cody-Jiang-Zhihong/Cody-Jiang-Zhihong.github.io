import { mountBook } from './folio.js?v=folio1';
import { crossing, createTour } from './journey.js?v=home3';
import { lookThrough } from './telescope.js?v=night1';
import { createExplorer } from './explore.js?v=breakwater1';
import { content } from './content.js?v=paw1';
import { hallway, exhibits } from './scene-map.js?v=night1';
import { parseRoute, pathFor } from './routes.js?v=home3';
import { renderMedia, stopMedia } from './media.js';

const $ = id => document.getElementById(id);
const app = $('app'), stage = $('stage');
const detailDialog = $('detail-dialog'), mapDialog = $('map-dialog'), guideDialog = $('guide-dialog');
const layers = [$('scene-a'), $('scene-b')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const navDialog = $('nav-dialog'), guestbook = $('guestbook');
let loadEntries, openOnArrival=location.search==='?guestbook';
function openBook(){
  if(guestbook.open)return;
  if(navDialog.open)navDialog.close();
  tour.end();
  loadEntries ||= mountBook($('book-pages'));
  guestbook.showModal();guestbook.scrollTop=0;
  explorer.chime('page');
  document.dispatchEvent(new window.CustomEvent('castle:action',{detail:'book'}));
  loadEntries();
}
$('open-book').addEventListener('click',openBook);
$('close-book').addEventListener('click',()=>guestbook.close());
guestbook.addEventListener('close',()=>{
  if(location.search==='?guestbook')history.replaceState(history.state,'',location.pathname+location.hash);
});
const portrait = matchMedia('(max-aspect-ratio: 1/1) and (orientation: portrait)');
const stairGuide='At the landing, turn right for the bedroom. Face the hall at either end to climb the blue stairs.';
// Enhance the existing page shell, including a cached copy of the entry page.
function installViewControls(){
  const style=document.querySelector('link[href*="/castle/styles.css"]');
  if(style)style.href='/castle/styles.css?v=swipe2';
  const view=document.createElement('button');
  view.id='view-mode';view.type='button';view.hidden=true;
  $('effects').before(view);
  const notice=document.createElement('div');
  notice.id='mode-notice';notice.hidden=true;notice.setAttribute('role','status');
  $('walk-spark').before(notice);
  const guide=document.createElement('p');
  guide.className='stair-directions';
  guide.textContent=stairGuide;
  document.querySelector('.trail-on-map').before(guide);
}
installViewControls();
const explorer = createExplorer(window, motion, portrait, room=>go(room));
const sky = $('sky');
const telescope = {
  item:'telescope', label:'The Telescope', subtitle:'LOOK THROUGH THE LENS',
  anchor:[.797,.475], points:[[.68,.48],[.90,.30],[.92,.34],[.84,.43],[.88,.72],[.72,.71],[.77,.49],[.68,.53]]
};
const cellarTitle='The Tide Cellar',cellarHint='Touch the moon above the pool.';
const moon={item:'moonwell',label:'The Moonwell',subtitle:'TOUCH THE MOON',
  anchor:[.5,.55],points:[[.43,.43],[.57,.43],[.57,.67],[.43,.67]]};
const bedroomTitle='Cody’s Bedroom',bedroomHint='Touch the bedside lamp to light the stars.';
const lamp={item:'lamp',label:'Bedside lamp',subtitle:'LIGHT THE STARS',anchor:[.305,.56],
  points:[[.255,.49],[.36,.49],[.36,.65],[.255,.65]]};

const features = room => room==='bedroom'?[lamp]: room==='cellar'?[moon]: room === 'gate' ? [] : room === 'hall' ? hallway :
  room === 'observatory' ? [...exhibits[room], telescope] : exhibits[room];
const imageCache = new Map();
const session = Math.random().toString(36).slice(2);
let currentRoom = null, layerIndex = 0, routeVersion = 0, routedHash = null, activeDetail = null;
let gateOpening = false, nextOrigin = null;
let usingKeyboard = false, guideAfterClose = null, directoryOpener = null;
const title = room => room==='bedroom'?bedroomTitle:room==='cellar'?cellarTitle:room === 'gate' ? 'At the threshold' : room === 'hall' ? 'The Hall' : content.rooms[room].title;
const wait = ms => new Promise(resolve => setTimeout(resolve, explorer.reduced() ? 0 : ms));
const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
function asset(room) {
  if(['cellar','bedroom'].includes(room))return '/castle/assets/press/'+room+'.webp?v=home3';
  const small = innerWidth <= 700 && (room === 'gate' || !portrait.matches || !mayPreload());
  const name = {door:'gate-v2',hall:'hall-map-v2'}[room] || room;
  return '/castle/assets/press/' + (room === 'gate' ? (small?'twilight-small':'twilight') : name+(small?'-768':'-1536')) + '.webp';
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
  tour.end();
  if(room==='hall' && currentRoom==='hall' && app.classList.contains('walking') && !app.classList.contains('by-sea')) explorer.returnToHall();
  const hash = pathFor(room,detail);
  nextOrigin = room !== currentRoom ? origin : null;
  if (location.hash !== hash) history.pushState({castle:true, session, type:detail?'exhibit':'room', parentHash:location.hash || '#gate'},'',hash);
  route();
}
function spatialButton(point,room) {
  const button = document.createElement('button');
  const xs = point.points.map(p=>p[0]), ys = point.points.map(p=>p[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;
  const local = point.points.map(p=>[(p[0]-x)/w*100,(p[1]-y)/h*100]);
  button.className = 'spatial-region';
  button.type = 'button'; button.dataset.target = point.detail || point.room || point.item;
  button.setAttribute('aria-label',(point.detail?'Open ':point.item?'Use ':'Enter ')+point.label);
  button.style.cssText = `left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%`;
  // Keep the full architectural hit area. Only the light is clipped to the object.
  const light = document.createElement('span');
  light.className = 'region-light';
  light.style.clipPath = `polygon(${local.map(p=>p[0]+'% '+p[1]+'%').join(',')})`;
  const marker = document.createElement('span');
  marker.className = 'region-marker'; marker.setAttribute('aria-hidden','true');
  marker.style.left = ((point.anchor[0]-x)/w*100)+'%'; marker.style.top = ((point.anchor[1]-y)/h*100)+'%';
  marker.innerHTML = '<svg class="icon"><use href="#pin"/></svg>';
  button.append(light,marker);
  // The hall can slide underneath a stationary pointer as the gate opens.
  // Wait for intentional motion before downloading another room.
  if(point.room) button.addEventListener('pointermove',function warm(e) {
    if(e.pointerType!=='mouse') return;
    button.removeEventListener('pointermove',warm);
    prewarm(point.room);
  });
  button.addEventListener('focus',()=>{ if(usingKeyboard) prewarm(point.room); });
  button.addEventListener('click',()=>{
    if(point.item==='moonwell'){
      const on=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',on?'Let the rays rest':'Wake the moonwell');
      const message=on?'Manta rays soar above the pool.':'The moonwell is still again.';
      $('room-subtitle').textContent=on?'Touch the moon to let the rays rest.':cellarHint;
      $('scene-announcement').textContent=message;
      explorer.chime(on?'eclipse':'page');
    }
    else if(point.item==='lamp'){
      const on=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',on?'Turn on the reading lights':'Light the bedroom stars');
      const hint=on?'Touch the lamp to bring back the reading lights.':bedroomHint;
      $('room-subtitle').textContent=hint;
      $('scene-announcement').textContent=on?'Starlight drifts above the canopy.':'The reading lights are back on.';
      explorer.chime(on?'eclipse':'page');
    }
    else if(point.item) lookThrough(sky, explorer.reduced);
    else go(point.room || room,point.detail,point.anchor);
  });
  if(point.item==='moonwell'){
    button.setAttribute('aria-label','Wake the moonwell');
    button.setAttribute('aria-pressed','false');
  }
  if(point.item==='lamp'){
    button.setAttribute('aria-label','Light the bedroom stars');
    button.setAttribute('aria-pressed','false');
  }
  return button;
}

function roomButtons(world,room){
  world.querySelectorAll('.spatial-region').forEach(n=>n.remove());
  for(const point of features(room))world.append(spatialButton(point,room));
}

function buildDirectory(room) {
  const list = $('destinations');
  list.replaceChildren(); list.hidden = room === 'gate';
  if(room === 'gate') return;
  // The illustrated view has no walkable floors. Its directory retains
  // ordinary links to the scenes, without placing controls over the art.
  const points = ['cellar','bedroom'].includes(room) ? [] : room === 'hall' ? hallway : content.rooms[room].entries.map(id=>({
    detail:id, label:content.details[id].title
  }));
  const icons = {'great-hall':'gallery',study:'book',observatory:'scope',workshop:'work'};
  const still=[{room:'bedroom',label:bedroomTitle},{room:'cellar',label:cellarTitle}];
  for(const point of (room==='hall'?[...points,...still]:points)) {
    const a = document.createElement('a');
    if(still.includes(point))a.className='illustration-link';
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
      if(point.detail) directoryOpener = $('menu-control');
      go(point.room || room, point.detail, point.anchor);
    });
    list.append(a);
  }
  list.scrollTop = 0;
}

function doorAngles(gate,progress) {
  gate.style.setProperty('--left-angle',(progress*88)+'deg');
  gate.style.setProperty('--right-angle',(-progress*88)+'deg');
}
function makeGate(world) {
  const hit = document.createElement('button');
  hit.className = 'gate-hit'; hit.setAttribute('aria-label','Push open the castle doors');
  hit.dataset.target = 'door';
  const cat = document.createElement('button');
  cat.className = 'cat'; cat.setAttribute('aria-label','Meet JiJi');
  cat.addEventListener('click',()=>go('workshop','jiji',[.881,.68]));
  cat.dataset.target = 'jiji';
  const moon = document.createElement('button');
  moon.className = 'moon-hit';
  moon.dataset.target = 'moon';
  moon.setAttribute('aria-label','Eclipse the moon');
  moon.title = 'Eclipse the moon';
  moon.addEventListener('click',()=>{
    if(explorer.reduced()) return;
    world.dataset.eclipse=String(Number(world.dataset.eclipse || 0)+1);
    explorer.chime('eclipse');
  });
  world.append(hit,cat,moon);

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
    if(!explorer.reduced() && mayPreload()) prepareDoor(doorway);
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
      if(!explorer.reduced()) {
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
    const image = await loadImage('door');
    const {src} = image;
    doorway.plate = image;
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
  $('skip-film').hidden=explorer.reduced() || !mayPreload();
  const request = routeVersion;
  app.classList.add('is-opening');
  explorer.chime('door');
  const ready=!explorer.reduced() && mayPreload() && prepareDoor(doorway);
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
  if(!explorer.reduced() && mayPreload()) {
    gate.querySelector('.gate-interior').style.backgroundImage = `url("${image.src}")`;
    if(!dragged) await wait(870);
    if(request !== routeVersion) return;
    await Promise.race([ready,wait(310)]);
    if(request !== routeVersion) return;
    if(doorway.classList.contains('ready') && !explorer.reduced()){
      if(!dragged) {
        const release=crossing(layer,doorway,doorway.plate,2450);
        try {
          await wait(2470);
          if(request !== routeVersion)return;
          doorway.classList.add('unlocked');
          explorer.chime('lock');
          await wait(930);
        } finally {release()}
        if(request !== routeVersion) return;
      }
      doorway.classList.add('is-opening');
      doorway.classList.remove('is-dragging');
      explorer.chime('door');
      doorAngles(gate,1);
      await wait(dragged?670:1080);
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
  if(room === 'gate') makeGate(world);
  else roomButtons(world,room);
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
    const dh = mobile ? Math.min(h*.56,w*1.34) : Math.max(h,Math.min(h*1.32,w/1.6));
    const dw = dh * 1.6;
    const left = mobile ? (w/2-dw*.734) : (w-dw)*(w>dw?1:.78);
    const top = mobile ? Math.max(h*.025,h*.54-dh) : Math.max(-dh*.042,(h-dh)*.49);
    place(world,dw,dh,left,top);
    world.style.setProperty('--gate-x',(w/2-left-dw*.76)+'px');
    world.style.setProperty('--gate-y',(h/2-top-dh*.553)+'px');
    const scale = Math.max(w/1536,h/1024);
    const door = layer.querySelector('.threshold');
    place(door,1536*scale,1024*scale,(w-1536*scale)/2,(h-1024*scale)/2);
  } else {
    // Portrait is a window on the room. The camera can turn to every object.
    const dh = portrait.matches ? h : Math.min(w/1.5, h*1.26);
    const dw = dh * 1.5;
    place(world,dw,dh,(w-dw)/2,(h-dh)/2);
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
  $('skip-film').hidden=true;
  app.dataset.room = room; app.classList.remove('is-opening','is-dragging','unlocked'); gateOpening = false;
  $('welcome').hidden = $('gate-footer').hidden = !gate;
  $('room-ui').hidden = gate;
  $('scene-title').textContent = title(room) + ' — Cody Jiang’s castle';
  $('scene-location').textContent = title(room);
  $('room-subtitle').textContent = gate ? '' : room === 'hall' ? 'Click a doorway or use W A S D to explore.' : room==='cellar'?cellarHint:room==='bedroom'?bedroomHint:content.rooms[room].subtitle;
  $('return-hall').hidden = gate || room === 'hall'; $('map-control').hidden = gate; $('room-guide').hidden = !content.rooms[room];
  $('skip-entrance').hidden = !gate;
  explorer.enter(layers[layerIndex].querySelector('.world'), room, features(room));
  buildDirectory(room);
  document.title = app.classList.contains('by-sea')?'The Sea Court — Cody Jiang':gate ? 'Cody Jiang — A Castle of Small Worlds' : title(room) + ' — Cody Jiang';
  if(!app.classList.contains('by-sea')) $('scene-announcement').textContent = gate ? 'Castle entrance. Open the doors to enter.' : room === 'hall' ? 'Guards flank the doors. Upstairs, look for the sergeant with green lenses and a gold skull on his red helmet by the Study, the captain by the Observatory and the striped-helmet lieutenant by the Moon Terrace. Beyond the arch, a gold-armoured marshal stands to the right of the hot pot. Two gold sentries look down from the upper galleries. The west stairs descend beyond the gallery. The east stairs lead up from the balcony to the third floor, where two Custodians guard the bedroom.' : 'Entered '+title(room)+'. '+$('room-subtitle').textContent;
  locateOnMap(app.classList.contains('by-sea')?'sea':room);
}
function locateOnMap(room){
  const remote=room==='cellar'||room==='bedroom';
  mapDialog.classList.toggle('side-floor',remote);
  mapDialog.querySelector('.stair-directions').textContent=remote?
    (room==='cellar'?'Follow the blue runner up to the Hall.':'Walk past the gold sentries and down the red stairs.') :
    stairGuide;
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
      door.classList.remove('is-opening','is-dragging','unlocked');
      doorAngles(door.querySelector('.gate-opening'),0);
    }
    return true;
  }
  const previous = currentRoom;
  // Keep the drawing surface and depth buffer intact across real thresholds.
  // Only the hit targets and portfolio data change as the visitor walks.
  if(app.classList.contains('walking') && room!=='gate'){
    const layer=layers[layerIndex],world=layer.querySelector('.world');
    layer.dataset.scene=room;
    roomButtons(world,room);
    const image=world.querySelector('img');
    image.src=asset(room);
    layer.querySelector('.scene-ambient').style.backgroundImage='url("'+image.src+'")';
    currentRoom=room;nextOrigin=null;
    updateHud(room);
    explorer.chime('arrive');
    $('scene-title').focus({preventScroll:true});
    return true;
  }
  const timer = setTimeout(()=>{ if(version === routeVersion) loading('Entering '+title(room)+'…'); },250);
  let image;
  try { image = await loadImage(room); }
  catch {
    clearTimeout(timer);
    if(version === routeVersion) {
      tour.end();
      loading('This space could not load. You can retry or use the Index.',()=>route());
    }
    return false;
  }
  clearTimeout(timer); if(version !== routeVersion) return false; loading();
  const old = layers[layerIndex], next = layers[1-layerIndex];
  next.className = 'scene-layer is-arriving'; next.inert = true; buildScene(next,room,image);
  const oldWorld = old.querySelector('.world');
  if(oldWorld && nextOrigin && previous!=='gate') {
    const box = oldWorld.getBoundingClientRect();
    old.style.setProperty('--portal', (box.x+box.width*nextOrigin[0])+'px '+(box.y+box.height*nextOrigin[1])+'px');
  } else old.style.setProperty('--portal','50% 50%');
  nextOrigin = null;
  await frame(); if(version !== routeVersion) return false;
  old.className = 'scene-layer is-leaving'; old.inert = true;
  next.className = 'scene-layer is-visible'; next.inert = false;
  layerIndex = 1-layerIndex; currentRoom = room; updateHud(room);
  if(previous) {
    explorer.chime('arrive');
    const target = room === 'hall' && content.rooms[previous] ? previous : null;
    const focus = usingKeyboard ? target ? next.querySelector(`[data-target="${target}"]`) : next.querySelector('.is-aimed') || next.querySelector('button') : $('scene-title');
    if(!app.classList.contains('touring')) (app.classList.contains('walking') ? $('scene-title') : focus)?.focus({preventScroll:true});
  }
  await wait(previous?940:0); if(version !== routeVersion) return false;
  old.replaceChildren(); old.className = 'scene-layer';
  if(room === 'gate' && mayPreload()) {
    const idle = window.requestIdleCallback || (callback=>setTimeout(callback,1000));
    idle(()=>{ if(currentRoom === 'gate') { prewarm('hall'); if(!explorer.reduced()) prewarm('door'); } },{timeout:2000});
  }
  return true;
}
function renderDetail(id) {
  const d = content.details[id]; activeDetail = id;
  document.title = id === 'about' ? 'About Cody Jiang' : d.title + ' — Cody Jiang';
  $('detail-eyebrow').textContent = d.eyebrow; $('detail-title').textContent = d.title; $('detail-summary').textContent = d.summary;
  renderMedia($('detail-media'),d.media);
  detailDialog.dataset.exhibit = id;
  document.dispatchEvent(new window.CustomEvent('castle:exhibit',{detail:id}));
  const sections = $('detail-sections'); sections.replaceChildren();
  function add(parent, tag, text, cls) {
    const el = document.createElement(tag);
    if(cls) el.className = cls;
    if(text) el.textContent = text;
    parent.append(el);
    return el;
  }
  for(const s of d.sections) {
    if(s.group) add(sections,'h3',s.group,'career-group');
    if(s.position) {
      const entry = add(sections,'div',null,'career-entry');
      const head = add(entry,'div',null,'career-heading');
      add(head,'h4',s.heading);
      add(head,'span',s.dates,'career-dates');
      add(entry,'div',s.position,'career-role');
      add(entry,'p',s.body);
    } else {
      const section = add(sections,'section');
      add(section,'h3',s.heading);
      add(section,'p',s.body);
    }
  }
  const links = $('detail-links'); links.replaceChildren();
  let archive;
  for(const l of d.links) {
    if(l.archive && !archive) {
      archive = add(links,'details',null,'resume-archive');
      add(archive,'summary','Earlier CVs & resumes · February 2026');
    }
    const a = add(l.archive ? archive : links,'a',l.label.replace(/\s*↗/g,''));
    a.href = l.roomHref || l.href;
    if(/^https?:/.test(l.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    if(l.kind) { const kind = document.createElement('span'); kind.className = 'link-kind'; kind.textContent = l.kind; a.prepend(kind); }
  }
  $('detail-location').textContent = title(currentRoom); $('share-status').textContent = '';
  if(!detailDialog.open) { detailDialog.showModal(); explorer.chime('page'); }
  $('detail-body').scrollTop = 0;
}
function restoreFocus(id) {
  const opener = directoryOpener;
  directoryOpener = null;
  if (opener) {
    opener.focus({preventScroll:true});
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
  $('skip-film').hidden=true;
  const {room,detail,hash} = parseRoute(location.hash);
  if(currentRoom==='gate' && gateOpening && room!=='hall' && room!=='gate') {
    updateHud('gate');
    const threshold = layers[layerIndex].querySelector('.threshold');
    threshold.classList.remove('is-opening','is-dragging','unlocked');
    doorAngles(threshold.querySelector('.gate-opening'),0);
  }
  if(location.hash && location.hash !== hash) history.replaceState({castle:true,type:detail?'exhibit':'room'},'',hash);
  routedHash = location.hash;
  if(sky.open) sky.close();
  if(navDialog.open) navDialog.close();
  if(guestbook.open) guestbook.close();
  document.querySelectorAll('#mobile-nav a').forEach(a=>{
    const match = a.getAttribute('href') === (room === 'study' ? pathFor('study',['contact','experience'].includes(detail) ? detail : 'about') : pathFor(room));
    if(match) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  const closed = activeDetail;
  const reopenGuide = guideAfterClose === room && !detail;
  guideAfterClose = null;
  if(detailDialog.open && (activeDetail !== detail || room !== currentRoom)) detailDialog.close();
  if(mapDialog.open) mapDialog.close(); if(guideDialog.open) guideDialog.close();
  activeDetail = null;
  const ok = await changeRoom(room,version); if(!ok || version !== routeVersion) return;
  if(hash!=='#sea'&&$('sea-still').open)$('sea-still').close();
  if(hash==='#sea')explorer.seaside();
  else if(hash==='#hall'&&app.classList.contains('by-sea'))explorer.returnToHall();
  if(openOnArrival&&room==='hall'&&!detail){openOnArrival=false;openBook()}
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
const tour=createTour({app,explorer,visit(room,first){
  const hash=pathFor(room);
  if(location.hash!==hash){
    const state={castle:true,type:'room'};
    if(first)history.pushState(state,'',hash);
    else history.replaceState(state,'',hash);
  }
  route();
}});
$('enter').addEventListener('click',openGate);
$('skip-film').addEventListener('click',()=>go('hall'));
document.addEventListener('keydown',e=>{
  if(gateOpening && e.key==='Escape'){e.preventDefault();go('hall')}
});
$('browse-room').addEventListener('click',()=>{
  guideAfterClose = currentRoom;
  closeDetail();
});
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
[detailDialog,mapDialog,guideDialog,navDialog,guestbook].forEach(dialog=>dialog.addEventListener('click',e=>{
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
  if(guestbook.open||$('trail-dialog').open)return;
  if(e.key?.toLowerCase()==='b'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat&&currentRoom==='hall'&&!document.querySelector('dialog[open]')){
    e.preventDefault();openBook();return;
  }
  if(e.key === 'Escape' && !sky.open && !detailDialog.open && !mapDialog.open && !guideDialog.open && !navDialog.open && (content.rooms[currentRoom]||!app.classList.contains('walking')&&['cellar','bedroom'].includes(currentRoom))) { e.preventDefault(); go('hall'); }
});
document.addEventListener('pointerdown',()=>{ usingKeyboard = false; },{passive:true});
document.addEventListener('castle:shore',({detail})=>{
  if(currentRoom!=='hall'||!['#hall','#sea'].includes(location.hash))return;
  locateOnMap(detail?'sea':'hall');
  $('scene-announcement').textContent=detail?'The Sea Court. Tap the sea or sky. Press T to preview the sky.':'Returned to the hall.';
  $('scene-title').textContent=(detail?'The Sea Court':'The Hall')+' — Cody Jiang’s castle';
  if(!app.classList.contains('walking'))return;
  routedHash=detail?'#sea':'#hall';
  history.replaceState(history.state,'',routedHash);
  document.title=(detail?'The Sea Court':'The Hall')+' — Cody Jiang';
});
const historyChange = () => { if(location.hash !== routedHash) {tour.end();route()} };
window.addEventListener('popstate',historyChange); window.addEventListener('hashchange',historyChange);
window.addEventListener('resize',()=>{ layers.forEach(layoutWorld); explorer.resize(); });
route();
