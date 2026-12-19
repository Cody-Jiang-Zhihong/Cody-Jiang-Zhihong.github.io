import test from 'node:test';
import assert from 'node:assert/strict';
import {marshal} from '../castle/marshal.js';
import {sentryParts,posture} from '../castle/watch.js';
import {builders,globalPoint} from '../castle/masonry.js';
import {clear,pathTo,viewpoint,zoneAt} from '../castle/walk.js';
import {pieces} from '../castle/furniture.js';

test('the marshal stands beyond the supper table, leaving the terrace aisle open',()=>{
  const [zone,x,z]=marshal;
  const supper=pieces.find(item=>item.id==='supper');
  const [tx,,tz]=globalPoint(supper.zone,supper.x,0,supper.z);
  assert.equal(zoneAt(x,z),zone);
  assert.equal(zone,supper.zone);
  assert.ok(x>tx&&z>tz);
  assert.ok(!clear(x,z));
  for(let i=32;i<=42;i+=.25)assert.ok(clear(9.5,i),'aisle at '+i);
  const arch=[9.5,30.05],table=viewpoint(supper);
  assert.ok(pathTo(arch,table)?.length);
  assert.ok(pathTo(table,arch)?.length);
});

test('the marshal turns to the moon without shifting the axe or crossing the rail',()=>{
  const parts=sentryParts(builders(),1,'marshal');
  const poses=[1,9].map(time=>posture(marshal,time,{},0));
  assert.deepEqual(poses[0].legs,poses[1].legs);
  assert.deepEqual(poses[0].arms,poses[1].arms);
  assert.ok(poses[1].helm[3]-poses[0].helm[3]>1);
  for(const pose of poses){
    let east=-Infinity,north=-Infinity,top=-Infinity,bottom=Infinity;
    for(const [part,meshes] of Object.entries(parts)){
      const [x,y,z,a]=pose[part];
      for(const mesh of Object.values(meshes)){
        assert.ok(mesh.every(Number.isFinite));
        for(let i=0;i<mesh.length;i+=10){
          east=Math.max(east,x+Math.cos(a)*mesh[i]+Math.sin(a)*mesh[i+2]);
          north=Math.max(north,z+Math.cos(a)*mesh[i+2]-Math.sin(a)*mesh[i]);
          top=Math.max(top,y+mesh[i+1]);
          bottom=Math.min(bottom,y+mesh[i+1]);
        }
      }
    }
    assert.ok(east<13.95&&north<43);
    assert.ok(bottom>4.49&&bottom<4.55&&top>8.1,[bottom,top].join(' to '));
  }
});
