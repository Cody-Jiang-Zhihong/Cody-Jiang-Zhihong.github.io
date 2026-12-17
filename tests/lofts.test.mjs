import test from 'node:test';
import assert from 'node:assert/strict';
import {loft,onFlight} from '../castle/lofts.js';
import {clear,segment,pathTo,move,aimFloor} from '../castle/walk.js';
import {heightAt} from '../castle/masonry.js';
import {catGround} from '../castle/vault.js';
import {createJiJi} from '../castle/jiji.js';

for(const side of [-1,1]){
  const x=side*loft.axis, wing=side<0?'west':'east';
  test(wing+' stair accepts taps in both directions and keeps the hall underneath open',()=>{
    const up=aimFloor({x,z:27,y:6.33},[0,.18,-.98]);
    const down=aimFloor({x,z:12,y:loft.deck+1.83,upper:true},[0,-.64,.79]);
    const edge=aimFloor({x:side*9.5,z:27,y:6.33},[0,.18,-.98]);
    for(const hit of [up,down,edge]){
      assert.ok(hit?.[2]&&onFlight(...hit));
      assert.ok(clear(...hit));
    }
    assert.ok(clear(x,12)&&clear(x,12,true));
    assert.equal(heightAt(x,12),0);
    assert.equal(heightAt(x,12,true),loft.deck);
    assert.ok(!segment([x,12],[x,12,true]));
    assert.ok(!segment([x,17,true],[side*13,17,true]));
    assert.ok(!segment([x,17,true],[x,26,true]));
    assert.ok(!clear(side*7.8,10,true));
    assert.ok(!clear(side*(loft.axis+loft.half),-3.22,true));
  });

  test(wing+' gallery is accessible along both sides of its rail and connects back to the opposite wing',()=>{
    let pos=[0,-1];
    for(const goal of [[x,9,true],[side*8.36,12,true],[side*8.36,19,true],[x,29,true],[-x,11,true],[0,12]]){
      const path=pathTo(pos,goal);
      assert.deepEqual(path.at(-1),goal);
      for(const waypoint of path){
        assert.ok(segment(pos,waypoint));
        const [a,b,upper=false]=pos,cam={x:a,z:b,upper};
        const dx=waypoint[0]-a,dz=waypoint[1]-b;
        const steps=Math.ceil(Math.hypot(dx,dz)/.11);
        for(let i=0;i<steps;i++){
          const h=heightAt(cam.x,cam.z,cam.upper);
          assert.ok(move(cam,dx/steps,dz/steps));
          assert.ok(Math.abs(heightAt(cam.x,cam.z,cam.upper)-h)<=.11*loft.rise/loft.tread+.00001);
        }
        assert.equal(cam.upper,!!waypoint[2]);
        pos=waypoint;
      }
    }
  });

  test(wing+' stair carries the visitor and JiJi up and down without changing levels through the floor',()=>{
    const cam={x,z:27,upper:false,y:6.33,yaw:Math.PI,pitch:.18};
    const jiji=createJiJi({pathTo,segment}),cat=jiji.cat;
    const ratio=side<0?390/844:16/9;
    jiji.place(cam,ratio);
    let t=0,last=heightAt(cat.x,cat.z,cat.upper);
    for(const dir of [-1,1]){
      cam.yaw=dir<0?Math.PI:0;
      for(let i=0;i<360;i++){
        const before=heightAt(cam.x,cam.z,cam.upper);
        if(i<240)assert.ok(move(cam,0,dir*.075));
        cam.y=heightAt(cam.x,cam.z,cam.upper)+1.83;
        assert.ok(Math.abs(cam.y-1.83-before)<=.075*loft.rise/loft.tread+.00001);
        jiji.advance(cam,ratio,t+=1/30,1/30);
        assert.ok(clear(cat.x,cat.z,cat.upper));
        const h=heightAt(cat.x,cat.z,cat.upper);
        assert.ok(Math.abs(last-h)<=13.6/30*loft.rise/loft.tread+.001);
        last=h;
      }
      assert.equal(cam.upper,dir<0);
      assert.equal(cat.upper,cam.upper);
      assert.ok(Math.abs(last-(dir<0?loft.deck:loft.base))<.001);
    }
    for(const [z,upper] of [[23.93,true],[24.06,false]]){
      const body={x,z,upper};
      assert.ok(Math.abs(catGround(body,x,23.82)-catGround(body,x,24.16))<.21);
    }
  });
}
