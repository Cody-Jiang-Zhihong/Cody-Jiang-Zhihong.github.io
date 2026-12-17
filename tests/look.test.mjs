import test from 'node:test';
import assert from 'node:assert/strict';
import {lookRates} from '../castle/walk.js';

test('a short thumb swipe turns a corner on a phone in either orientation',()=>{
  const deg=180/Math.PI;
  for(const [w,h] of [[390,844],[844,390],[768,265],[320,568],[430,932]]){
    const {yaw,pitch}=lookRates(w,h,true);
    assert.ok(180*yaw*deg>78&&180*yaw*deg<96);
    assert.ok(100*pitch*deg>36&&100*pitch*deg<53);
    assert.ok(5*yaw*deg<3&&5*pitch*deg<3);
    assert.deepEqual(lookRates(h,w,true),{yaw,pitch});
  }
});
test('mouse look scales with the window and stays gentler than touch on desktop',()=>{
  const {yaw,pitch}=lookRates(1440,900,false);
  assert.ok(yaw>2.65/1440&&yaw<.003);
  assert.ok(pitch>2.03/900&&pitch<.003);
});
