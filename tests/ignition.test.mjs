import test from 'node:test';
import assert from 'node:assert/strict';
import {engines,impeller,ignition,spool,keelZ} from '../castle/airship.js';
import {builders} from '../castle/masonry.js';

test('four turbine hubs stay centred while opposite wings spin up in opposite directions',()=>{
  assert.equal(engines.length,4);
  assert.equal(new Set(engines.map(e=>[e.x,e.y,e.z].join())).size,4);
  for(const e of engines){
    const rotor=impeller(builders(),e.r);
    assert.ok(rotor.opaque.length>0&&rotor.opaque.every(Number.isFinite));
    let radius=0;
    for(let i=0;i<rotor.opaque.length;i+=10)
      radius=Math.max(radius,Math.hypot(rotor.opaque[i+1],rotor.opaque[i+2]));
    assert.ok(radius>.7*e.r&&radius<.733*e.r);
    assert.ok(Math.abs(e.z-keelZ)-radius>2.5);
    let min=Infinity,max=0;
    for(let i=0;i<180;i++){
      const a=spool(i/20,e),b=spool((i+1)/20,e);
      const speed=e.side*(b.angle-a.angle)*20;
      min=Math.min(min,speed);max=Math.max(max,speed);
      assert.ok(a.power>=0&&a.power<=1);
    }
    assert.ok(min>0&&max>min*2);
  }
});

test('idle and run-up light streams differ and stay clear of the ramp',()=>{
  const b=builders({stream:true});
  const idle=ignition(b,0).light.slice(),hot=ignition(b,3.3).light;
  assert.equal(idle.length,hot.length);
  assert.ok(hot.every(Number.isFinite)&&hot.some((v,i)=>v!==idle[i]));
  for(let i=0;i<hot.length;i+=10)assert.ok(Math.abs(hot[i+2]-keelZ)>1.15);
});
