// Left of the gate when looking out to sea. The bridge and the flight
// pier share an axis. Distances along the new causeway increase eastward.
import {keelZ} from './airship.js?v=ignition1';
export const station={x:16.65,z:keelZ,front:12.05,end:21.25,half:4.75};
const {x,z,front,end,half}=station;
const outline=d=>half-Math.max(0,front+1.32-d,d-end+1.32);

export function onBridge(d,w){
  if(d<5.48||d>end-.48)return false;
  const a=Math.abs(w);
  if(d<front+.45)return a<1.40;
  if(a>outline(d)-.52)return false;
  // Clear the entire sweep of the gun, the power claw and both steps.
  return d<x-3.53||d>x+2.66||a>3.58;
}
export function onDeck(d,w){
  return d>=10.65&&d<=end&&Math.abs(w)<(d<front?1.86:outline(d));
}
export function hitsWalker(cam,[vx,vy,vz]){
  const dx=x-cam.x,dz=z-cam.z,den=vx*vx+vz*vz;
  if(den<.001)return false;
  const t=(dx*vx+dz*vz)/den;
  const h=cam.y+t*vy;
  return t>0&&h>.08&&h<6.2&&Math.hypot(dx-t*vx,dz-t*vz)<(h<2.1?1.6:2.85);
}

const coal=0x101c32,navy=0x153561,steel=0x627e97,slate=0x354962,
  brass=0xa77237,gold=0xf5b549,hot=0xffedaa,ice=0x85efff;
export function bastion(b){
  const {at,box,quad,tri,floor,line,pillar,ring,glimmer}=b;
  at(0,0,-4-z,-Math.PI/2,()=>{
    // Cut corners in the deck itself, so the outline, rail and collision
    // boundary all follow the same profile.
    const points=[front,front+1.32,end-1.32,end].map(d=>[outline(d),d]);
    const rim=[...points,...points.map(([u,d])=>[-u,d]).reverse()];
    const pt=([u,d],h)=>[u,h,d];
    const post=(u,d)=>{
      pillar(u,.02,d,.135,.9,navy,8,.105);
      pillar(u,.89,d,.154,.11,brass,8);
      pillar(u,1,d,.11,.22,hot,8,.086,0,1);
      pillar(u,1.22,d,.145,.11,gold,8,.022);
      glimmer(u,1.11,d,.74,0xffa12e,.87,20);
    };
    const rail=(a,c)=>{
      for(const h of [.19,.53,.94])line(pt(a,h),pt(c,h),h===.94?.047:.032,h===.94?gold:steel);
      const count=Math.ceil(Math.hypot(a[0]-c[0],a[1]-c[1])/1.35);
      for(let j=1;j<count;j++){
        const p=a.map((v,i)=>v+(c[i]-v)*j/count);
        line(pt(p,0),pt(p,.94),.048,steel);
      }
    };
    for(let i=0;i<rim.length;i++){
      const a=rim[i],c=rim[(i+1)%rim.length];
      tri([0,0,x],pt(a,0),pt(c,0),slate);
      for(const [lo,hi,col] of [[-1.18,-.64,coal],[-.64,-.53,brass],[-.53,-.12,navy],[-.12,0,steel]]){
        quad(pt(a,lo),pt(c,lo),pt(c,hi),pt(a,hi),col);
      }
      post(...a);
      if(i<7)rail(a,c);
      else for(const s of [-1,1])rail([s*outline(front),front],[s*1.85,front]);
    }
    for(const s of [-1,1]){
      for(const d of [front+1.76,end-1.76]){
        pillar(s*2.86,-4,d,.98,3,slate,10,.75,1);
        pillar(s*2.86,-1.91,d,.81,.81,navy,10,1.3);
        pillar(s*2.86,-1.99,d,.88,.14,brass,10);
      }
      rail([s*1.85,10.58],[s*1.85,front]);post(s*1.85,front);
      for(const d of [10.58,front])box(s*1.85,-.75,d,.16,1.7,.16,brass);
      for(let i=0;i<15;i++){
        const d=5.94+.419*i;
        floor(s*1.43,.048,d,.086,.318,i%3?gold:hot,0,i%3?0:1);
      }
      for(const d of [13.89,19.91])for(let i=0;i<11;i++){
        const a=s*(1.86+i*.208);
        line([a,.028,d],[a+.139,.028,d+.39],.051,i%2?coal:gold);
      }
    }
    box(0,-.74,(10.7+front)/2,3.72,.731,front-10.7,navy);
    for(let i=0;i<16;i++){
      const d=5.92+i*.401;
      floor(0,.032,d,2.71,.376,i%2?slate:navy);
      if(i%3===0)for(const s of [-1,1])line([s*.39,.05,d-.13],[0,.05,d+.065],.021,gold);
    }
    // Flush landing turntable with registration lights and brass indexing.
    pillar(0,.004,x,3.91,.019,coal,48);
    pillar(0,.024,x,3.54,.015,steel,48);
    pillar(0,.04,x,3.38,.012,slate,48);
    for(const r of [3.42,3.86])ring(0,.047,x,r,.016,gold,false,0,64);
    for(let i=0;i<40;i++)at(0,.042,x,i*Math.PI/20,()=>{
      floor(0,0,3.69,.13,.22,i%5?brass:ice,0,i%5?0:1);
      if(i%5===0)glimmer(0,.083,3.69,.45,ice,.69);
    });
  });
}
