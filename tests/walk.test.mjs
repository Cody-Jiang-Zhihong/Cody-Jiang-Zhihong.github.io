import test from 'node:test';
import assert from 'node:assert/strict';
import {zoneAt,clear,pathTo} from '../castle/walk.js';
import {globalPoint,localPoint,wings,heightAt,builders,liveObjects} from '../castle/masonry.js';
import {project} from '../castle/vault.js';

test('every wing is walkable from the front door and back around the pillars',()=>{
  const home=[0,-1];
  for(const name of Object.keys(wings).filter(k=>k!=='hall')){
    const [x,,z]=globalPoint(name,0,0,5);
    assert.equal(zoneAt(x,z),name);
    const [u,v]=localPoint(name,x,z);
    assert.ok(Math.abs(u)<.0001 && Math.abs(v-5)<.0001);
    for(const [start,end] of [[home,[x,z]],[[x,z],home]]){
      const path=pathTo(start,end);
      assert.deepEqual(path.at(-1),end);
      let [a,b]=start;
      for(const [c,d] of path){
        for(let i=0;i<=100;i++){
          const q=a+(c-a)*i/100,r=b+(d-b)*i/100;
          assert.ok(clear(q,r),name+' blocked at '+q+', '+r);
        }
        a=c;b=d;
      }
    }
  }
});
test('the stairs change height continuously and the balcony edges are solid',()=>{
  for(let i=0;i<=24;i++)assert.equal(heightAt(0,15+i*.375),i*.1875);
  assert.equal(heightAt(-8,30),4.5);
  for(const p of [[4.25,17],[-4.25,23],[8,23.82],[7.55,8],[13.98,3],[-8,32.85],[0,44]]){
    assert.equal(clear(...p),false,String(p));
  }
  assert.equal(clear(0,23.82),true);
  assert.equal(clear(0,33),true);
});
test('the 3D perspective changes near and far objects by different amounts',()=>{
  const cam={x:0,y:1.83,z:0,yaw:0,pitch:.15};
  const shift=z=>project([2,1.8,z],cam,1400,830)[0]-project([2,1.8,z],{...cam,x:1},1400,830)[0];
  assert.ok(shift(5)>3*shift(20));
  assert.ok(project([0,0,-5],cam,390,844)[2]<0);
});
test('the rose window sends eight visible, finite streams into the hall',()=>{
  const b=builders();
  const idle=liveObjects(b,'hall',1,-1);
  const spell=liveObjects(b,'hall',1,8);
  assert.ok(spell.light.length>idle.light.length+15000);
  for(const samples of [spell.light,spell.opaque])assert.ok(samples.every(Number.isFinite));
  assert.equal(liveObjects(b,'hall',1,16).light.length,idle.light.length);
});

import {pieces} from '../castle/keepsakes.js';
import {viewpoint,segment} from '../castle/walk.js';

test('each object has a clear stopping point and routes from every other object',()=>{
  const stops=pieces.map(p=>{
    const v=viewpoint(p);
    assert.equal(zoneAt(...v),p.zone);
    assert.ok(clear(...v),p.id);
    const [x,,z]=globalPoint(p.zone,p.x,0,p.z);
    assert.equal(clear(x,z),false);
    return v;
  });
  for(const start of [[0,-1],...stops]){
    for(const end of stops){
      const path=pathTo(start,end);
      assert.deepEqual(path.at(-1),end);
      let last=start;
      for(const v of path){
        assert.ok(segment(last,v),'blocked path from '+last+' to '+v);
        last=v;
      }
    }
  }
});
