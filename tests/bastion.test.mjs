import {test} from 'node:test';
import assert from 'node:assert/strict';
import {station,onDeck,hitsWalker} from '../castle/bastion.js';
import {walkerParts,walkerPose} from '../castle/walker.js';
import {builders,heightAt} from '../castle/masonry.js';
import {clear,pathTo,segment,zoneAt} from '../castle/walk.js';

const {x,z}=station;
test('the new sea platform has a continuous approach and two clear side walks',()=>{
  assert.ok(segment([0,z],[12.95,z]));
  assert.ok(!clear(x,z)&&!clear(11,z+1.9)&&!clear(21.4,z));
  assert.ok(onDeck(12,0)&&onDeck(18,3.9)&&!onDeck(11,4));
  assert.ok(hitsWalker({x:0,y:1.83,z},[1,.1,0]));
  assert.ok(!hitsWalker({x:0,y:1.83,z},[1,.6,0]));
  for(const stop of [[12.8,z],[x,z+3.9],[x,z-3.9],[20,z]]){
    assert.equal(zoneAt(...stop),'sea');
    assert.equal(heightAt(...stop),0);
    for(const end of [[0,3.3],[-27.47,z]]){
      for(const [start,goal] of [[stop,end],[end,stop]]){
        const route=pathTo(start,goal);
        assert.deepEqual(route.at(-1),goal);
        assert.ok(route.every((v,i)=>segment(route[i-1]||start,v)));
      }
    }
  }
});

test('the walker plants its feet while each rigid link follows its pivot',()=>{
  const cam={x:9,z},parts=walkerParts(builders());
  for(const {opaque,light} of Object.values(parts)){
    assert.ok(opaque.length>0&&opaque.every(Number.isFinite)&&light.every(Number.isFinite));
  }
  const pose=walkerPose(0,cam);
  assert.deepEqual(Object.keys(parts).sort(),Object.keys(pose).sort());
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
  let height=0;
  for(let j=0;j<=120;j++){
    const m=walkerPose(j*.1,cam);
    near(Math.min(m.foot1[1],m['foot-1'][1]),.57);
    for(const s of [-1,1]){
      const foot=m['foot'+s],shin=m['shin'+s],thigh=m['thigh'+s];
      height=Math.max(height,foot[1]);
      for(const [a,b] of [[shin,thigh],[thigh,m.waist]]){
        near(a[1]+1.12*Math.cos(a[4]),b[1]);
        near(a[0]-1.12*Math.sin(a[4]),b[0]);
      }
      const sole=parts['foot'+s].opaque;
      for(let i=0;i<sole.length;i+=10){
        const h=foot[1]+sole[i+1]*Math.cos(foot[4])-sole[i+2]*Math.sin(foot[4]);
        assert.ok(h>.051);
      }
    }
    if(j===120)for(const k in m)m[k].forEach((n,i)=>near(n,pose[k][i]));
  }
  assert.ok(height>.85);
  const salute=walkerPose(6,cam);
  assert.ok(salute.fist[4]<pose.fist[4]-.88);
  assert.ok(Math.abs(walkerPose(3,{x:0,z}).hull[3]-walkerPose(9,{x:0,z}).hull[3])>.5);
});

test('both arms clear the side walks and the low approach during a full cycle',()=>{
  const parts=walkerParts(builders());
  let lowX=Infinity,side=0;
  for(let j=0;j<96;j++){
    for(const dz of [-3.98,0,3.98]){
      const pose=walkerPose(j/8,{x:13,z:z+dz});
      for(const id of ['fist','gun']){
        const [u,y,v,yaw,pitch]=pose[id],mesh=parts[id].opaque;
        const c=Math.cos(pitch),s=Math.sin(pitch),a=Math.cos(yaw),b=Math.sin(yaw);
        for(let i=0;i<mesh.length;i+=10){
          const h=y+mesh[i+1]*c-mesh[i+2]*s;
          if(h>2.36)continue;
          const d=mesh[i+1]*s+mesh[i+2]*c;
          lowX=Math.min(lowX,u+mesh[i]*a+d*b);
          side=Math.max(side,Math.abs(v-z+d*a-mesh[i]*b));
        }
      }
    }
  }
  assert.ok(lowX>x-3.53,lowX);
  assert.ok(side<3.58,side);
});
