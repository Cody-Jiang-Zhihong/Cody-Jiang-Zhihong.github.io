// DOM integration checks exercise the actual app. They do not replace browser QA.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { Window } from 'happy-dom';
import { crossing, createTour } from '../castle/journey.js';
import { lookThrough } from '../castle/telescope.js';
import { createExplorer } from '../castle/explore.js';
import { content } from '../castle/content.js';
import { hallway, exhibits } from '../castle/scene-map.js';
import { parseRoute, pathFor } from '../castle/routes.js';
import { renderMedia, stopMedia } from '../castle/media.js';

const shell = await readFile(new URL('../index.html',import.meta.url),'utf8');
const source = (await readFile(new URL('../castle/app.js',import.meta.url),'utf8')).replace(/^import .+;\n/gm,'');
const delay = () => new Promise(resolve=>setTimeout(resolve,25));
async function waitForRoom(app,room) {
  for(let i=0;i<30 && app.$('app').dataset.room!==room;i++) await delay();
  assert.equal(app.$('app').dataset.room,room);
}
async function setup(hash='', {mobile=false,reduced=false,failRoom=null,saveData=true,animation=false}={}) {
  const win = new Window({url:'https://castle.test/'+hash});
  win.document.write(shell.replace(/<script[^>]*>.*?<\/script>/gs,''));
  const stage = win.document.getElementById('stage');
  Object.defineProperties(stage,{clientWidth:{get:()=>mobile?390:1440},clientHeight:{get:()=>mobile?844:900}});
  const frames=new Map();
  let frameId=0, strokes=0;
  if(animation) {
    win.requestAnimationFrame=cb=>{frames.set(++frameId,cb);return frameId;};
    win.cancelAnimationFrame=id=>frames.delete(id);
    const draw=(...args)=>{assert.ok(args.filter(n=>typeof n==='number').every(Number.isFinite));strokes++;};
    win.HTMLCanvasElement.prototype.getContext=()=>({
      createRadialGradient:()=>({addColorStop(){}}),fillRect:draw,drawImage:draw,beginPath:draw,moveTo:draw,
      lineTo:draw,stroke:draw,arc:draw,ellipse:draw,scale:draw,translate:draw,rotate:draw,clip:draw,quadraticCurveTo:draw,clearRect:draw,fill:draw,save:draw,restore:draw,
      closePath:draw,setTransform:draw,transform:draw
    });
  }
  function drawFrame(time) {
    strokes=0;
    const tick=[...frames.values()]; frames.clear();
    for(const fn of tick) fn(time);
    return strokes;
  }
  const requests = [];
  let failed = !!failRoom;
  class Image {
    set src(value) {
      this._src = value;
      if(!value) return;
      requests.push(value);
      queueMicrotask(()=>failed && value.includes(failRoom)?this.onerror?.():this.onload?.());
    }
    get src() { return this._src; }
  }
  const originalHistory = [{hash,state:null}]; let position = 0;
  const emit = () => { win.dispatchEvent(new win.PopStateEvent('popstate')); win.dispatchEvent(new win.HashChangeEvent('hashchange')); };
  const history = {
    get state() { return originalHistory[position].state; },
    pushState(state,_,hash) { win.location.hash = hash; originalHistory.splice(++position); originalHistory.push({hash,state}); },
    replaceState(state,_,hash) { win.location.hash = hash; originalHistory[position] = {hash,state}; },
    back() { if(position>0) { win.location.hash = originalHistory[--position].hash; emit(); } },
    forward() { if(position<originalHistory.length-1) { win.location.hash = originalHistory[++position].hash; emit(); } }
  };
  for(const dialog of win.document.querySelectorAll('dialog')) {
    dialog.showModal = () => { dialog._opener=win.document.activeElement; dialog.open = true; dialog.querySelector('button')?.focus(); };
    dialog.close = () => { dialog.open=false; dialog._opener?.focus(); dialog.dispatchEvent(new win.Event('close')); };
  }
  const context = {document:win.document,window:win,location:win.location,history,Image,createTour,crossing,createExplorer,lookThrough,content,hallway,exhibits,parseRoute,pathFor,
    navigator:{connection:{saveData}},innerWidth:mobile?390:1440,
    matchMedia:query=>({matches:query.includes('reduced-motion')?reduced:query.includes('hover')?mobile:query.includes('portrait')?mobile:false}),
    requestAnimationFrame:cb=>queueMicrotask(cb),
    setTimeout:(cb,ms)=>setTimeout(cb,Math.min(ms,12)),clearTimeout,console};
  context.renderMedia = (container,data)=>{ const doc = globalThis.document; globalThis.document=win.document; try { renderMedia(container,data); } finally { globalThis.document=doc; } };
  context.stopMedia = stopMedia;
  vm.runInNewContext(source,context);
  await delay();
  const $ = id=>win.document.getElementById(id);
  const click = async selector=>{ const element=win.document.querySelector(selector); assert.ok(element,selector); element.click(); await delay(); };
  return {win,$,history,requests,click,frames,drawFrame,recover:()=>{failed=false;},dispose:()=>win.happyDOM.abort()};
}
for(const mobile of [false,true]) {
  test(`${mobile?'portrait':'desktop'}: gate, room, exhibit, history, and keyboard escape`,async()=>{
    const app=await setup('',{mobile});
    assert.equal(app.$('app').dataset.room,'gate');
    await app.click('.gate-hit');
    await waitForRoom(app,'hall');
    assert.equal(app.win.document.querySelectorAll('.is-visible .spatial-region').length,4);
    assert.ok(!app.requests.some(src=>src.includes('study-') || src.includes('workshop-')),'Rooms should not eagerly load');
    await app.click('.is-visible [data-target="study"]');
    await app.click('.is-visible [data-target="cv"]');
    assert.equal(app.$('detail-dialog').open,true);
    assert.equal(app.win.location.hash,'#study/cv');
    await app.click('#close-detail');
    assert.equal(app.$('detail-dialog').open,false);
    assert.equal(app.win.location.hash,'#study');
    assert.equal(app.win.document.activeElement.dataset.target,'cv');
    app.history.forward(); await delay();
    assert.equal(app.$('detail-dialog').open,true);
    const cancel = new app.win.Event('cancel',{cancelable:true}); app.$('detail-dialog').dispatchEvent(cancel); await delay();
    assert.equal(app.$('detail-dialog').open,false);
    app.win.document.dispatchEvent(new app.win.KeyboardEvent('keydown',{key:'Escape'})); await delay();
    await waitForRoom(app,'hall');
    await app.dispose();
  });
}
test('legacy experience deep link opens directly and closes inside the castle',async()=>{
  const app=await setup('#experience');
  assert.equal(app.win.location.hash,'#study/experience');
  assert.equal(app.$('detail-title').textContent,'Background & Experience');
  await app.click('#close-detail');
  assert.equal(app.win.location.hash,'#study');
  assert.equal(app.win.document.activeElement.id,'room-guide');
  await app.dispose();
});
test('failed scene can retry the same URL successfully',async()=>{
  const app=await setup('#observatory',{failRoom:'observatory'});
  assert.equal(app.$('retry-load').hidden,false);
  app.recover(); await app.click('#retry-load');
  assert.equal(app.$('app').dataset.room,'observatory');
  assert.equal(app.$('loading-status').hidden,true);
  assert.equal(app.requests.filter(src=>src.includes('observatory')).length,2);
  await app.dispose();
});
test('reduced motion supports entry and nonspatial room-guide exhibits',async()=>{
  const app=await setup('#great-hall',{reduced:true});
  await app.click('#room-guide');
  assert.equal(app.$('guide-dialog').open,true);
  await app.click('#guide-links a[href="#great-hall/airline"]');
  assert.equal(app.$('detail-dialog').open,true);
  assert.equal(app.$('detail-title').textContent,'Airline Ticket Booking System');
  await app.click('#close-detail');
  assert.equal(app.win.location.hash,'#great-hall');
  await app.dispose();
});

test('the visible entrance works even when the door close-up fails',async()=>{
  const app = await setup('',{failRoom:'gate-v2',saveData:false});
  assert.ok(app.requests[0].endsWith('twilight.webp'));
  await app.click('#enter');
  await waitForRoom(app,'hall');
  assert.ok(app.requests.some(src=>src.includes('gate-v2')));
  assert.equal(app.$('loading-status').hidden,true);
  await app.dispose();
});

test('a failed hall can be retried from the entrance',async()=>{
  const app = await setup('',{failRoom:'hall-map-v2'});
  await app.click('#enter');
  assert.equal(app.$('retry-load').hidden,false);
  app.recover(); await app.click('#retry-load');
  await waitForRoom(app,'hall');
  await app.dispose();
});

test('portrait directory lists every project and restores its opener',async()=>{
  const app = await setup('#great-hall',{mobile:true});
  await app.click('#menu-control');
  const links = app.$('destinations').querySelectorAll('a');
  assert.equal(links.length,content.rooms['great-hall'].entries.length);
  const last = links[links.length-1];
  await app.click('#destinations a[href="#great-hall/web"]');
  assert.equal(app.$('detail-title').textContent,'Web & Interactive Studies');
  await app.click('#close-detail');
  assert.equal(app.win.document.activeElement,app.$('menu-control'));
  assert.equal(app.win.location.hash,'#great-hall');
  await app.dispose();
});

test('the bridge cat opens the workshop and the room guide stays usable',async()=>{
  const app = await setup('',{mobile:true,reduced:true});
  assert.ok(app.requests[0].endsWith('twilight-small.webp'));
  await app.click('.cat');
  assert.equal(app.win.location.hash,'#workshop/jiji');
  assert.equal(app.$('detail-media').childElementCount,0);
  assert.equal(app.$('detail-title').textContent,'Meet JiJi');
  await app.click('#browse-room');
  assert.equal(app.win.location.hash,'#workshop');
  assert.equal(app.$('guide-dialog').open,true);
  await app.click('#guide-links a[href="#workshop/games"]');
  assert.equal(app.$('detail-dialog').open,true);
  assert.equal(app.$('guide-dialog').open,false);
  await app.dispose();
});

test('reduced motion skips the entrance close-up',async()=>{
  const app = await setup('',{reduced:true});
  await app.click('#enter');
  await waitForRoom(app,'hall');
  assert.equal(app.requests.some(src=>src.includes('gate-v2')),false);
  await app.dispose();
});

function key(app,key) {
  app.win.document.dispatchEvent(new app.win.KeyboardEvent('keydown',{key,cancelable:true}));
}

test('turning changes the keyboard target, E enters it, and the map owns its keys',async()=>{
  const app=await setup('#hall',{reduced:true});
  key(app,'a');
  assert.equal(app.$('gaze-label').textContent,'The Study');
  key(app,'d');
  assert.equal(app.$('gaze-label').textContent,'The Observatory');
  assert.equal(app.win.document.activeElement.dataset.target,'observatory');
  key(app,'m');
  assert.ok(app.$('map-dialog').open);
  key(app,'a'); key(app,'e');
  assert.equal(app.$('gaze-label').textContent,'The Observatory');
  assert.equal(app.win.location.hash,'#hall');
  await app.click('#close-map');
  key(app,'e');
  await waitForRoom(app,'observatory');
  await app.dispose();
});

test('portrait turns reach every doorway without navigating until activation',async()=>{
  const app=await setup('#hall',{mobile:true,reduced:true});
  await app.click('#turn-left');
  await app.click('#turn-left');
  assert.equal(app.$('turn-left').disabled,true);
  const seen = [];
  for(const point of hallway) {
    seen.push(app.$('gaze-label').textContent);
    if(!app.$('turn-right').disabled) await app.click('#turn-right');
  }
  assert.deepEqual(seen,hallway.map(point=>point.label));
  assert.equal(app.win.location.hash,'#hall');
  await app.click('#inspect');
  await waitForRoom(app,'workshop');
  await app.dispose();
});

test('the telescope opens in place and returns to the same room',async()=>{
  const app=await setup('#observatory',{mobile:true});
  await app.click('#turn-right');
  assert.equal(app.$('gaze-label').textContent,'The Telescope');
  await app.click('#inspect');
  assert.equal(app.$('sky').open,true);
  key(app,'ArrowLeft');
  assert.equal(app.$('gaze-label').textContent,'The Telescope');
  await app.click('#lower-scope');
  assert.equal(app.$('sky').open,false);
  assert.equal(app.win.location.hash,'#observatory');
  await app.dispose();
});

test('motion preference survives navigation and skips the close-up',async()=>{
  const app=await setup('',{saveData:true});
  await app.click('#effects');
  assert.equal(app.win.localStorage.getItem('castle.motion'),'off');
  assert.equal(app.win.document.documentElement.dataset.motion,'off');
  await app.click('#enter');
  await waitForRoom(app,'hall');
  assert.equal(app.$('effects').getAttribute('aria-pressed'),'false');
  await app.click('#effects');
  assert.equal(app.win.document.documentElement.dataset.motion,'on');
  await app.dispose();
});

test('all six scenes render finite coordinates with one frame loop, and pause behind dialogs',async()=>{
  const app=await setup('',{animation:true});
  let clock=1500;
  function paint() {
    assert.equal(app.frames.size,1);
    for(let i=0;i<4;i++) assert.ok(app.drawFrame(clock+=50)>150);
  }
  paint();
  await app.click('#enter'); paint();
  for(const {room} of hallway) {
    await app.click(`.is-visible [data-target="${room}"]`); paint();
    await app.click('#map-control');
    assert.equal(app.frames.size,0);
    await app.click('#close-map'); paint();
    await app.click('#return-hall'); paint();
  }
  await app.click('#effects');
  assert.equal(app.frames.size,0);
  assert.equal(app.win.document.querySelectorAll('.illumination').length,0);
  await app.dispose();
});

test('the full night tour traverses all the rooms, ends on JiJi and preserves Back',async()=>{
  const app=await setup('',{mobile:true,animation:true});
  try{
    await waitForRoom(app,'gate');
    const rooms=new Set(),lines=new Set();
    let now=1;
    await app.click('#tour');
    for(let i=0;i<360&&!app.$('itinerary').hidden;i++){
      app.drawFrame(now+=250);
      const text=app.$('tour-line').textContent;
      if(!lines.has(text)){
        lines.add(text);
        await delay();
        rooms.add(app.$('app').dataset.room);
      }
    }
    assert.deepEqual([...rooms],['hall','great-hall','observatory','study','workshop']);
    assert.equal(lines.size,14);
    assert.ok(app.$('itinerary').hidden);
    assert.equal(app.win.document.querySelector('.is-visible .is-aimed').dataset.target,'jiji');
    app.history.back();
    await waitForRoom(app,'gate');
  }finally{await app.dispose()}
});
