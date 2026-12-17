import test from 'node:test';
import assert from 'node:assert/strict';
import {loft,soffit,overlooks,upperClear} from '../castle/lofts.js';
import {builders} from '../castle/masonry.js';
import {sentries} from '../castle/levels.js';
import {posture,sentryParts} from '../castle/watch.js';
import {padVector} from '../castle/controls.js';
import {handPose,buildHand} from '../castle/hand.js';

test('the vaulted bridge clears the door crown and medallion all the way through the arch',()=>{
  const w=14-7.48, lower=x=>soffit(w,(x-10.74)/(w/2),1);
  assert.ok(loft.bridge-loft.foot>2);
  for(let x=9.5-1.83;x<9.5+1.83;x+=.05)assert.ok(lower(x)>4.5+5.7+.32);
  for(let x=9.5-.44;x<9.5+.44;x+=.02)assert.ok(lower(x)>4.5+5.7+.48+.433);
  assert.ok(!upperClear(loft.axis,loft.foot+1.2));
  assert.ok(upperClear(loft.axis,loft.bridge+1));
});
test('one sentry overlooks each side with lowered lenses, clear of the stairs and bedroom',()=>{
  assert.equal(sentries.length,2);assert.equal(overlooks.length,2);
  assert.equal(overlooks[0][1],-overlooks[1][1]);
  const {helm}=sentryParts(builders(),1,'warden');
  const lights=helm.light;
  assert.ok(lights.length>0);
  for(let i=0;i<lights.length;i+=10)assert.ok(lights[i+1]<2.31);
  for(const post of overlooks){
    const [,x,z]=post,pose=posture(post,3,{x:0,z:4},0);
    assert.equal(pose.legs[1],loft.deck);
    assert.ok(Math.sin(pose.helm[3])*x>0);
    assert.ok(!upperClear(x,z));
    assert.ok(upperClear(Math.sign(x)*loft.axis,z));
  }
});
test('direction pad supports diagonal slides and a neutral centre',()=>{
  assert.deepEqual(padVector(0,0),{x:0,z:0});
  assert.deepEqual(padVector(.78,-.7),{x:1,z:1});
  assert.deepEqual(padVector(-.62,.19),{x:-1,z:0});
  assert.deepEqual(padVector(0,.82),{x:0,z:-1});
});
test('right sleeve has depth, swings on alternate steps and settles when idle',()=>{
  const mesh=buildHand(builders());
  assert.ok(mesh.length>1000&&mesh.every(Number.isFinite));
  for(let i=0;i<mesh.length;i+=10)assert.equal(mesh[i+9],7);
  for(const ratio of [390/844,320/568,844/390,16/9]){
    const rest=handPose(ratio,0,0);
    assert.ok(handPose(ratio,Math.PI,0).every((n,i)=>n===rest[i]));
    const right=handPose(ratio,Math.PI/2,1),left=handPose(ratio,Math.PI*1.5,1);
    assert.ok(right[0]>rest[0]&&left[0]<rest[0]);
    assert.ok(right[4]*left[4]<0);
    let high=-Infinity,near=Infinity,far=0;
    for(let i=0;i<mesh.length;i+=10){
      const z=mesh[i+2],x=rest[0]+mesh[i]*rest[2]/z,y=rest[1]+mesh[i+1]*rest[3]/z;
      near=Math.min(near,z);far=Math.max(far,z);
      if(y>=-1&&x<=1){assert.ok(x>.23);high=Math.max(y,high)}
    }
    assert.ok(high>-.72&&high<-.14&&near>1&&far-near>2);
  }
});
