// Both side stairs are extensions of the hall. Distance along a stair is
// measured outwards from its arch. The chamber and the landing share a frame.
export const run=.375, rise=.1875;
export const west={side:-1,z:21.8,start:0,steps:16,end:-3,radius:1.98};
export const east={side:1,z:27.97,start:4.5,steps:24,end:9,radius:2.18};
export const flights={cellar:west,bedroom:east};
export const top=f=>1+f.steps*run;
export const point=(f,u,y,v)=>[f.side*(14+v),f.end+y,f.z-f.side*u];
export const local=(f,x,z)=>[(f.z-z)*f.side,x*f.side-14];
export function flightAt(x,z){
  if(Math.abs(x)<=14)return;
  if(x<0&&z>19.7)return west;
  if(x>0&&z>19.7)return east;
}
export function floorLevel(f,v,stone=false){
  const i=(v-1)/run;
  const stair=stone?(f.side>0?Math.floor(i)+1:Math.floor(i)):i;
  return f.start+f.side*rise*Math.min(f.steps,Math.max(0,stair));
}
// The same door-side positions drive the meshes, walking and JiJi's routes.
// Room, x, z, facing, rank. The centre line of each opening stays clear.
export const posts=[
  ['great-hall', -11.92, 15.12,-1.29,'marine'],
  ['great-hall', -11.92,  8.88,-1.85,'marine'],
  ['workshop',    11.92,  8.88, 1.85,'marine'],
  ['workshop',    11.92, 15.12, 1.29,'marine'],

  // One officer and one ordinary sentry per upper arch, from west to east.
  ['study',      -12.26, 29.66,-.26,'marine'],
  ['study',       -6.74, 29.41, .18,'sergeant'],
  ['observatory', -3.36, 29.55,-.23,'captain'],
  ['observatory',  3.36, 29.55, .23,'marine'],
  ['terrace',      6.74, 29.41,-.18,'lieutenant'],
  // This corner also flanks the east staircase, opposite the railing post.
  ['terrace',     12.79, 30.38, .81,'marine'],
  ['east-stair',  12.57, 25.35,1.82,'marine'],
  // The other jamb ends 22 cm from the wall under the balcony.
  ['cellar',     -12.83, west.z-2.95,-1.80,'marine'],

  ['sea',         -4.78, -6.27,-.43,'marine'],
  ['sea',          4.78, -6.27, .43,'marine'],
  ['pier',        -5.63,-13.04,-1.20,'marine'],
  ['pier',        -5.63,-17.60,-1.94,'marine']
];
export function atPost(x,z){
  for(const [,u,v,,rank] of posts){
    const radius=rank==='captain'?1.27:1.04;
    if((x-u)**2+(z-v)**2<radius**2)return true;
  }
  return false;
}
export const sentries=[[-1.96,15.8],[1.96,15.8]];
export const suite={door:16.7,stop:18.28,back:29,bed:25.93,lamp:[-3.14,1.65,26.04]};
export function chamberClear(u,v){
  const a=Math.abs(u);
  if(v<top(east)+.54)return a<1.65;
  if(v<17.38){
    if(v>16.13&&a>1.26||a>4.05)return false;
    return Math.hypot(a-1.96,v-15.8)>1.03&&!(a>3.14&&v>13.42);
  }
  return v<28.28&&a<5.94&&!(a<2.36&&v>23.42)
    &&!(a<3.99&&v>25.02)&&!(u>4.47&&v>20.1&&v<25.07)
    &&!(u< -3.78&&v>20.25&&v<24.6)
    &&Math.hypot(u-2.96,v-22.9)>1.21&&!(a>4.5&&v>26.14);
}
export function stairwell(b,f,{wall,arch,candle}){
  const {at,box,line,floor,pillar,glimmer}=b;
  const w=f.radius,len=top(f),up=f.side>0;
  const stone=up?0x8b7c72:0x627990,gold=0xdc994f,rail=0x312734;
  const flight=v=>floorLevel(f,v)-f.end;
  floor(0,flight(0),.5,w*2,1,stone,2);
  for(let i=0;i<f.steps;i++){
    const v=1+run*i,y=flight(v+run*.5)+rise*.5;
    box(0,y-rise-.029,v+run*.5,2*w,rise+.029,run,stone,2);
    box(0,y-rise-.002,v+run*.5,2.31,rise+.015,run,up?0x8f242e:0x115464);
    box(0,y-.016,up?v:v+run,2*w,.036,.042,gold);
    for(const s of [-1,1])floor(s*.985,y+.02,v+run*.5,.054,run,0xffcc77,0,1);
  }
  for(const s of [-1,1]){
    const x=s*(w-.19);
    for(const [a,d] of [[0,1],[1,len]]){
      for(const y of [.74,1.08])line([x,y+flight(a),a],[x,y+flight(d),d],y===.74?.028:.062,y===.74?rail:gold);
    }
    for(let i=0;i<=f.steps;i+=2){
      const v=1+i*run;
      pillar(x,flight(v)-.06,v,.046,1.14,rail,6);
      if(!(i%6))pillar(x,flight(v)+.94,v,.083,.23,gold,6);
    }
    for(let j=0;j<Math.ceil(len/3);j++){
      const a=j*len/Math.ceil(len/3),d=len/Math.ceil(len/3),v=a+d/2,y=flight(v);
      at(w*s,y,v,s*Math.PI/2,()=>{
        wall(0,-1.22,0,d,8,stone);
        box(0,1.59,-.16,.35,.2,.56,gold);
        candle(0,1.79,-.31,1.13);
        glimmer(0,2.28,-.34,1.38,up?0xff922f:0x43bfff,.43);
      });
      if(s===1){
        arch(0,flight(a)+3.04,a+.02,w,1.48,flight(a)+6.8,.115);
        floor(0,y+5.82,v,w*2+.12,d+.01,0x394761,9);
      }
    }
  }
  arch(0,3.04,len,w,1.48,6.8,.15);
}
