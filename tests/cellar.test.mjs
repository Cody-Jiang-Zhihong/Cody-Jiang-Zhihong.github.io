import test from 'node:test';
import assert from 'node:assert/strict';
import {cellar} from '../castle/cellar.js';
import {buildCastle,builders,liveObjects,globalPoint,heightAt} from '../castle/masonry.js';
import {west,east,top,run,rise,posts,sentries,suite} from '../castle/levels.js';
import {zoneAt,clear,pathTo,segment,routeToLevel} from '../castle/walk.js';
import {pawHeight} from '../castle/vault.js';
import {parseRoute} from '../castle/routes.js';
import {hallway} from '../castle/scene-map.js';
import {pieces} from '../castle/keepsakes.js';

test('the lower chamber is still a secret and the bedroom has a stable address',()=>{
  for(const room of ['cellar','bedroom']){
    assert.deepEqual(parseRoute('#'+room),{room,detail:undefined,hash:'#'+room});
    assert.equal(parseRoute('#'+room+'/cv').hash,'#'+room);
  }
  assert.ok(!hallway.some(p=>p.room==='cellar'));
  assert.equal(pieces.length,10);
});

function walk(from,route,goal){
  assert.deepEqual(route.at(-1),goal);
  let prev=from;
  for(const next of route){
    assert.ok(segment(prev,next),'blocked at '+prev+' to '+next);
    const n=Math.ceil(Math.hypot(next[0]-prev[0],next[1]-prev[1])*25);
    let y=heightAt(...prev);
    for(let j=1;j<=n;j++){
      const pos=prev.map((a,i)=>a+(next[i]-a)*j/n);
      assert.ok(clear(...pos),'wall at '+pos);
      const h=heightAt(...pos);
      assert.ok(Math.abs(h-y)<.021,'discontinuous step at '+pos);
      y=h;
    }
    prev=next;
  }
}
for(const [key,f] of [['cellar',west],['bedroom',east]]){
  test(key+' is physically connected to the nave through a two-way stair',()=>{
    const home=[0,-1],goal=[f.side*(14+(key==='cellar'?cellar.entry:suite.stop)),f.z];
    for(const offset of [-.48,0,.48]){
      const z=f.z+offset;
      assert.equal(zoneAt(f.side*13.99,z),'hall');
      assert.equal(zoneAt(f.side*14.01,z),key);
      assert.equal(heightAt(f.side*13.99,z),heightAt(f.side*14.01,z));
      for(let i=0;i<f.steps;i++){
        const x=f.side*(15+run*i);
        assert.equal(heightAt(x,z),f.start+f.side*rise*i);
        assert.ok(clear(x,z));
        assert.ok(!clear(x,z+f.radius+1));
        const paw=f.start+f.side*rise*(i+(f.side===1?1:0))+.035;
        assert.equal(pawHeight(x+f.side*.16,z),paw);
      }
    }
    assert.equal(heightAt(f.side*(14+top(f)),f.z),f.end);
    walk(home,routeToLevel(home,key),goal);
    walk(goal,pathTo(goal,home),home);
  });
}

test('both sides of the moonwell lead back up to the gallery passage',()=>{
  const pt=(u,v)=>{const [x,,z]=globalPoint('cellar',u,0,v);return [x,z]};
  const door=pt(0,.72),back=pt(0,cellar.offset+19);
  assert.ok(!clear(...pt(cellar.axis,cellar.well)));
  for(const sign of [-1,1]){
    assert.ok(!clear(...pt(cellar.axis+sign*4.56,cellar.offset+13.3)));
    const side=pt(cellar.axis+sign*3.2,cellar.well);
    for(const [start,goal] of [[door,side],[side,back],[back,door]])walk(start,pathTo(start,goal),goal);
  }
});

test('door guards leave an open aisle to the stairs and canopy',()=>{
  assert.equal(sentries.length,2);
  assert.equal(west.steps,16);
  assert.equal(west.end,-3);
  assert.equal(posts.length,11);
  assert.equal(posts.filter(([id])=>id==='sea').length,2);
  assert.equal(new Set(posts.map(([name])=>name)).size,8);
  for(const [,x,z] of posts)assert.ok(!clear(x,z));
  for(const [u,v] of sentries)assert.ok(!clear(14+v,east.z-u));
  for(const s of [-1,1])assert.ok(clear(s*2.16,11.28));
  for(const s of [-1,1])assert.ok(segment([s*8,12],[s*17,12]));
  assert.ok(segment([0,-1],[0,27]));
  assert.ok(segment([14,east.z],[37,east.z]));
  assert.ok(!clear(14+suite.bed,east.z));
  const from=[-14-cellar.entry,west.z],goal=[14+suite.stop,east.z];
  walk(from,routeToLevel(from,'bedroom'),goal);
});

test('both wings and their moving light sources produce finite geometry',()=>{
  const b=builders(),rooms=buildCastle();
  for(const name of ['cellar','bedroom']){
    const room=rooms[name](),asleep=liveObjects(b,name,0,0),awake=liveObjects(b,name,3,1);
    assert.ok(awake.light.length>asleep.light.length);
    for(const mesh of [room,asleep,awake]){
      for(const a of [mesh.opaque,mesh.light])assert.ok(a.every(Number.isFinite));
    }
  }
});

import {posture,sentryParts} from '../castle/watch.js';
import {dock,keelZ} from '../castle/airship.js';
test('the second-floor formation leaves a route on each side of the captain',()=>{
  const trio=posts.filter(([,,,,rank])=>rank!=='marine').sort((a,b)=>a[1]-b[1]);
  assert.deepEqual(trio.map(([,,,,rank])=>rank),['sergeant','captain','lieutenant']);
  assert.equal(trio[1][1],0);
  assert.equal(trio[0][1],-trio[2][1]);
  for(const [i,p] of trio.entries()){
    const [,x,z]=p;
    assert.equal(heightAt(x,z),4.5);
    assert.deepEqual(posture(p,0,{x:0,z:21},i).legs.slice(0,3),[x,4.5,z]);
  }
  assert.equal(posts.filter(([,,,,rank])=>rank==='marine').length,8);
  for(const s of [-1,1]){
    const lane=s*1.56;
    assert.ok(segment([lane,24],[lane,30.25]));
    assert.ok(segment([lane,30.25],[0,31.2]));
  }
  const step=[0,24],arch=[0,30.05];
  walk(step,pathTo(step,arch),arch);
  assert.ok(segment(arch,[0,33.68]));
  walk(arch,pathTo(arch,step),step);
});

test('helmet paint is independent of stance and only one officer wears each red pattern',()=>{
  const helmets=['marine','lieutenant','sergeant','captain'].map(rank=>{
    const left=sentryParts(builders(),-1,rank).helm,right=sentryParts(builders(),1,rank).helm;
    assert.deepEqual(left,right);
    assert.ok(left.opaque.every(Number.isFinite));
    return left.opaque;
  });
  // Inspect the brow above the lenses, ignoring the small central badge.
  function paint(mesh){
    const colors=new Set();
    for(let i=0;i<mesh.length;i+=10){
      if(mesh[i+1]<2.52||mesh[i+2]>-.19||Math.abs(mesh[i])<.027)continue;
      const r=mesh[i+5],g=mesh[i+6],b=mesh[i+7];
      if(r>2*b&&r>2*g)colors.add('red');
      if(b>2*r&&b>g)colors.add('blue');
      if(Math.min(r,g,b)>.75)colors.add('white');
    }
    return [...colors].sort();
  }
  assert.deepEqual(helmets.map(paint),[['blue'],['blue','red','white'],['red'],['blue']]);
});

test('the guard stances keep both feet planted and rotate the head and shoulders',()=>{
  const cam={x:0,z:11};
  for(const [i,p] of posts.entries()){
    const a=posture(p,0,cam,i),b=posture(p,2,cam,i);
    assert.deepEqual(a.legs,b.legs);
    assert.notDeepEqual(a.helm,b.helm);
    assert.deepEqual(a.coat,a.arms);
  }
  for(const rank of ['marine','captain'])for(const s of [-1,1])for(const mesh of Object.values(sentryParts(builders(),s,rank))){
    assert.ok(mesh.opaque.length&&mesh.opaque.every(Number.isFinite));
  }
});
test('clear two-way route from the gate through the pier to the flight deck',()=>{
  const end=[-27.47,keelZ];
  for(const start of [[0,-16.84],[0,-1],[5.5,-21],[-5.5,-11]]){
    walk(start,pathTo(start,end),end);
    walk(end,pathTo(end,start),start);
  }
  assert.equal(heightAt(-dock.ramp,keelZ),0);
  assert.equal(heightAt(-dock.hatch,keelZ),dock.deck);
  assert.equal(pawHeight(-21,keelZ),dock.deck+.05);
  for(const d of [8,14,18,21,26,27]){
    assert.equal(zoneAt(-d,keelZ),'sea');
    assert.ok(clear(-d,keelZ));
    for(const s of [-1,1])assert.ok(!clear(-d,keelZ+s*1.8));
  }
});
