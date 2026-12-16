import test from 'node:test';
import assert from 'node:assert/strict';
import {coastTime,lighting,solar} from '../castle/daylight.js';
import {builders,buildCastle,wings} from '../castle/masonry.js';
import {gateLeaves,seaLife} from '../castle/shore.js';
import {parseRoute} from '../castle/routes.js';
import {clear,segment,pathTo,zoneAt} from '../castle/walk.js';

test('the sun follows local solar time, the season and the browser time zone',()=>{
  for(const [time,name] of [['00:00','Night'],['12:15','Sunrise'],['17:00','Day'],['21:30','Sunset']]){
    const date=new Date('2026-12-15T'+time+':00Z');
    assert.equal(lighting(date,'America/New_York').name,name);
    assert.ok(lighting(date,'Unknown').values.every(Number.isFinite));
  }
  const winter=new Date('2026-12-15T17:00Z'),summer=new Date('2026-06-15T17:00Z');
  assert.equal(lighting(winter,'Asia/Shanghai').name,'Night');
  assert.ok(solar(summer,'America/New_York')[0]>solar(winter,'America/New_York')[0]+40);
  assert.ok(solar(winter,'Australia/Sydney')[0]>solar(summer,'Australia/Sydney')[0]);
});

test('manual previews blend and reset to live time after 45 seconds',()=>{
  let now=Date.parse('2026-12-15T00:00Z');
  const win={Date:class extends Date{constructor(){super(now)}static now(){return now}}};
  const label={dataset:{},setAttribute(){}};
  const clock=coastTime(win,label);
  const initial=[...clock.update()];
  clock.cycle();
  assert.deepEqual(clock.update(0),initial);
  assert.notDeepEqual(clock.update(.1),initial);
  assert.equal(label.dataset.mode,'sunset');
  now+=45001;clock.update();
  assert.equal(label.dataset.mode,'live');
});

test('the seaside shares the hall route and both outer corners lead home',()=>{
  assert.equal(parseRoute('#sea').hash,'#sea');
  assert.equal(parseRoute('#sea').room,'hall');
  assert.equal(zoneAt(0,-4.01),'sea');
  assert.equal(zoneAt(0,-3.99),'hall');
  for(const spot of [[0,-21.7],[5.8,-17],[-3,-5],[3.61,-7.75]])assert.equal(clear(...spot),false);
  for(const start of [[5.5,-21],[-5.5,-21],[5,-7.4],[-5,-7.4]]){
    const path=pathTo(start,[0,3.3]);
    assert.deepEqual(path.at(-1),[0,3.3]);
    let prev=start;
    for(const next of path){assert.ok(segment(prev,next));prev=next}
  }
});

test('both hinges move and sea animations produce finite geometry',()=>{
  const b=builders(),shut=gateLeaves(b,0),ajar=gateLeaves(b,.5),open=gateLeaves(b,1);
  assert.equal(shut.opaque.length,open.opaque.length);
  assert.ok(shut.opaque.some((n,i)=>n!==open.opaque[i]));
  const sky={start:0,x:0,y:12,z:40,yaw:0,size:2,sky:true};
  for(const mesh of [shut,ajar,open,seaLife(b,3,[0,0,0,0],sky),seaLife(b,1,[1,0,0,.5],{start:0,x:0,z:30})]){
    assert.ok(mesh.opaque.length>0);
    assert.ok(mesh.opaque.every(Number.isFinite)&&mesh.light.every(Number.isFinite));
  }
});

test('exterior masonry and windows cannot protrude into the hall, or galleries into the sea court',()=>{
  const {hall,sea}=buildCastle();
  const gate=wings.sea[2],side=wings.hall[4];
  for(const vertices of [sea.opaque,sea.light]){
    for(let i=0;i<vertices.length;i+=10){
      const x=Math.abs(vertices[i]),z=vertices[i+2];
      if(x<side&&z>gate+.001)assert.fail('Sea Court vertex inside the hall at '+[x,z]);
    }
  }
  // The portal mouldings and corner trim extend 31 cm beyond the wall.
  for(let i=0;i<hall.opaque.length;i+=10){
    const z=hall.opaque[i+2];
    if(z<gate-.32)assert.fail('Exposed interior geometry beyond the facade at z='+z);
  }
});
