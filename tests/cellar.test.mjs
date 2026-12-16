import test from 'node:test';
import assert from 'node:assert/strict';
import {cellar} from '../castle/cellar.js';
import {buildCastle,builders,liveObjects,globalPoint,heightAt} from '../castle/masonry.js';
import {west,east,top,run,rise,gateX,gateZ,marines,sentries,suite} from '../castle/levels.js';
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
  assert.ok(!clear(...pt(0,cellar.well)));
  for(const sign of [-1,1]){
    assert.ok(!clear(...pt(sign*4.56,cellar.offset+13.3)));
    const side=pt(sign*3.2,cellar.well);
    for(const [start,goal] of [[door,side],[side,back],[back,door]])walk(start,pathTo(start,goal),goal);
  }
});

test('four guards and two lanterns leave an open aisle to the stairs and canopy',()=>{
  assert.equal(sentries.length,2);
  assert.equal(marines.length,2);
  for(const p of marines)assert.ok(!clear(...p));
  for(const [u,v] of sentries)assert.ok(!clear(14+v,east.z-u));
  for(const s of [-1,1])assert.ok(!clear(s*gateX,gateZ));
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
