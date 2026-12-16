import test from 'node:test';
import assert from 'node:assert/strict';
import {createJiJi,drawJiJi} from '../castle/jiji.js';
import {clear,pathTo,segment,zoneAt} from '../castle/walk.js';
import {builders,globalPoint,heightAt} from '../castle/masonry.js';
import {pawHeight,project} from '../castle/vault.js';

function trip(ratio,dt){
  const jiji=createJiJi({segment,pathTo}),cat=jiji.cat;
  const cam={x:0,z:-1,y:1.83,yaw:0,pitch:.166};
  jiji.place(cam,ratio);
  let t=0,run=0;
  function tick(){
    t+=dt;
    const {x,z}=cat;
    cam.y=1.83+heightAt(cam.x,cam.z);
    jiji.advance(cam,ratio,t,dt);
    assert.ok(Math.hypot(x-cat.x,z-cat.z)<=dt*13.6+.001,'companion teleported');
    assert.ok(clear(cat.x,cat.z),'collision at '+[cat.x,cat.z]);
    if(cat.speed>4)run++;
  }
  function go(x,z,speed){
    const route=pathTo([cam.x,cam.z],[x,z]);
    assert.deepEqual(route.at(-1),[x,z]);
    for(const [a,b] of route){
      const u=cam.x,v=cam.z,n=Math.ceil(Math.hypot(a-u,b-v)/speed/dt);
      cam.yaw=Math.atan2(a-u,b-v);
      for(let i=1;i<=n;i++){
        cam.x=u+(a-u)*i/n;cam.z=v+(b-v)*i/n;tick();
      }
    }
  }
  return {cat,cam,go,tick,jiji,ran:()=>run>0,settle:()=>{for(let i=0;i<4/dt;i++)tick()}};
}

for(const [aspect,dt] of [[1.6,1/60],[390/844,1/18],[320/568,.179]]){
  test('JiJi follows through all doorways, climbs and rests at '+aspect,()=>{
    const {go,cat,cam,settle,ran}=trip(aspect,dt);
    for(const zone of ['great-hall','workshop','study','observatory','terrace']){
      const [x,,z]=globalPoint(zone,0,0,4.7);
      go(x,z,8.9);settle();
      assert.equal(zoneAt(cat.x,cat.z),zone);
      assert.equal(cat.sit,1);
      assert.ok(Math.hypot(cat.x-cam.x,cat.z-cam.z)<6.4);
      assert.equal(heightAt(cat.x,cat.z),heightAt(cam.x,cam.z));
      go(0,1,5.42);settle();
      assert.equal(zoneAt(cat.x,cat.z),'hall');
    }
    assert.ok(ran());
  });
}

test('calling makes JiJi approach and petting animates the response',()=>{
  const {cat,cam,jiji,settle,tick}=trip(1.6,1/60);
  const start=Math.hypot(cat.x-cam.x,cat.z-cam.z);
  const [u,v]=project([cat.x,.69,cat.z],cam,1440,900);
  assert.ok(u>840&&u<1380&&v>450&&v<830);
  jiji.call(cam,1.6,0);settle();
  const end=Math.hypot(cat.x-cam.x,cat.z-cam.z);
  assert.ok(end<start*.5&&end>1.5);
  const b=builders();
  const idle=drawJiJi(b,cat,cam,0,pawHeight);
  jiji.pet();
  for(let i=0;i<30;i++)tick();
  const happy=drawJiJi(b,cat,cam,.5,pawHeight);
  assert.ok(happy.light.length>idle.light.length);
  assert.ok(happy.opaque.every(Number.isFinite)&&happy.light.every(Number.isFinite));
  settle();
  assert.ok(cat.petTime>2.6);
});

test('landing and stairs put paws on the individual treads',()=>{
  for(let i=0;i<24;i++){
    const z=15+i*.375;
    assert.equal(pawHeight(0,z+.02),pawHeight(0,z+.34));
    assert.ok(Math.abs(pawHeight(0,z+.25)-(i+1)*.1875)<.05);
  }
  assert.ok(pawHeight(0,25)>4.5&&pawHeight(0,25)<4.6);
});

test('turning around sends him around the visitor on open ground',()=>{
  const {cat,cam,go,tick,settle}=trip(1.6,1/60);
  go(0,8,5.42);settle();
  cam.yaw=Math.PI;
  for(let i=0;i<165;i++){
    tick();
    assert.ok(Math.hypot(cat.x-cam.x,cat.z-cam.z)>.88);
  }
  assert.ok(cat.z<cam.z);
});

test('streamed meshes keep exactly the vertices of the current pose',()=>{
  const {cat,cam,jiji,tick}=trip(.46,1/60);
  const renderer=builders({stream:true});
  for(let k=0;k<3;k++){
    if(k===1)jiji.pet();
    tick();
    const streamed=drawJiJi(renderer,cat,cam,k,pawHeight);
    const copy=drawJiJi(builders(),cat,cam,k,pawHeight);
    assert.deepEqual(streamed,copy);
  }
});

test('curved surfaces stay lit through a stride, a stair and a chin rub',()=>{
  const {cat,cam}=trip(.46,1/60);
  const mesh=builders({stream:true});
  for(const [speed,sit,petTime,z] of [[0,1,9,3],[2,.5,9,17.1],[7,0,9,16.3],[0,1,.8,1]]){
    for(let i=0;i<8;i++){
      Object.assign(cat,{speed,sit,petTime,z,phase:i*Math.PI/4});
      const {opaque,light}=drawJiJi(mesh,cat,cam,1.02,pawHeight);
      assert.ok(opaque.every(Number.isFinite));
      assert.ok(opaque.length<30*8000,'pose exceeded mesh budget');
      const materials=new Set();
      for(let k=0;k<opaque.length;k+=10){
        const mode=opaque[k+9];
        if(mode>=0)continue;
        materials.add(mode);
        const norm=Math.hypot(opaque[k+5],opaque[k+6],opaque[k+7]);
        assert.ok(Math.abs(norm-1)<.001,'invalid normal for material '+mode);
      }
      assert.equal(materials.has(-3),petTime>2.6,'eyes close during a rub');
      if(petTime>2.6)assert.equal(light.length,0,'no glow around the neck');
    }
  }
});

test('JiJi narrows his pupils in daylight without changing the shape of his eyes',()=>{
  const {cat,cam}=trip(1.6,1/60);
  function eyes(day){
    const {opaque}=drawJiJi(builders(),cat,cam,1.02,pawHeight,day);
    const shape=[];
    let radius;
    for(let k=0;k<opaque.length;k+=10)if(opaque[k+9]===-3){
      radius=opaque[k+8];
      shape.push(opaque[k],opaque[k+1],opaque[k+2]);
    }
    return {shape,radius};
  }
  const night=eyes(0),sun=eyes(1);
  assert.ok(sun.radius>0&&night.radius>sun.radius);
  assert.deepEqual(sun.shape,night.shape);
});

test('JiJi has round open eyes and a full flank in a neutral stance',()=>{
  // Look straight at JiJi at eye level, before the first blink.
  const cam={x:0,y:.818,z:2};
  const cat={x:0,z:0,yaw:0,speed:0,sit:0,curl:1,phase:0,petTime:9};
  const {opaque}=drawJiJi(builders(),cat,cam,0,()=>0);
  const eyes=[{xs:[],ys:[]},{xs:[],ys:[]}];
  let flank=0,cheek=0;
  for(let i=0;i<opaque.length;i+=10){
    const x=opaque[i],y=opaque[i+1],z=opaque[i+2],material=opaque[i+9];
    if(material===-3){
      const eye=eyes[x<0?0:1];
      eye.xs.push(x);eye.ys.push(y);
    }
    if(material===-1&&Math.abs(z)<.08)flank=Math.max(flank,Math.abs(x));
    if(material===-1&&z>.4&&Math.abs(y-cam.y)<.04)cheek=Math.max(cheek,Math.abs(x));
  }
  const span=values=>Math.max(...values)-Math.min(...values);
  for(const {xs,ys} of eyes)assert.ok(Math.abs(span(ys)/span(xs)-1)<.1);
  assert.ok(cheek>0&&flank>=.95*cheek,'the belly should be at least as broad as the face within tolerance');
});
