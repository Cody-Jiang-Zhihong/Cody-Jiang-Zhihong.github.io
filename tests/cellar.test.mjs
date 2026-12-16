import test from 'node:test';
import assert from 'node:assert/strict';
import {cellar,cellarHeight} from '../castle/cellar.js';
import {buildCastle,builders,liveObjects,globalPoint,heightAt} from '../castle/masonry.js';
import {zoneAt,clear,pathTo,segment} from '../castle/walk.js';
import {pawHeight} from '../castle/vault.js';
import {parseRoute} from '../castle/routes.js';
import {hallway} from '../castle/scene-map.js';
import {pieces} from '../castle/keepsakes.js';

test('the secret floor has a stable link but stays off the itinerary',()=>{
  assert.deepEqual(parseRoute('#cellar'),{room:'cellar',detail:undefined,hash:'#cellar'});
  assert.equal(parseRoute('#cellar/cv').hash,'#cellar');
  assert.ok(!hallway.some(p=>p.room==='cellar'));
  assert.equal(pieces.length,10);
});
test('the lower staircase reaches the floor and paws stay on the stone steps',()=>{
  const {z,y,steps,run,rise}=cellar;
  for(let i=0;i<=steps;i++){
    const v=z+1+run*i;
    assert.equal(heightAt(0,v),y+(steps-i)*rise);
    assert.equal(pawHeight(0,v+.16),cellarHeight(v)+.035);
    assert.ok(clear(0,v));
    assert.ok(!clear(2.5,v));
  }
  assert.ok(!clear(0,z+.45));
  assert.deepEqual(globalPoint('cellar',0,0,7),[0,y,z+7]);
});
test('both sides of the pool lead back to the secret staircase',()=>{
  const door=[0,cellar.z+.75],back=[0,cellar.z+19];
  assert.ok(!clear(0,cellar.z+cellar.well));
  for(const sign of [-1,1]){
    assert.ok(!clear(sign*4.56,cellar.z+13.3));
    const side=[sign*3.2,cellar.z+cellar.well];
    for(const [start,goal] of [[door,side],[side,back],[back,door]]){
      let prev=start;
      for(const next of pathTo(start,goal)){
        assert.equal(zoneAt(...next),'cellar');
        assert.ok(segment(prev,next));
        prev=next;
      }
      assert.deepEqual(prev,goal);
    }
  }
});
test('the moonwell and flying rays produce finite meshes only below the hall',()=>{
  const b=builders(),room=buildCastle().cellar();
  const asleep=liveObjects(b,'cellar',0,0),awake=liveObjects(b,'cellar',3,1);
  assert.ok(awake.light.length>asleep.light.length);
  for(const mesh of [room,asleep,awake]){
    for(const a of [mesh.opaque,mesh.light]){
      assert.ok(a.every(Number.isFinite));
      for(let i=2;i<a.length;i+=10)assert.ok(a[i]>55);
    }
  }
});
