// Two mirrored return stairs. The upper walks overlap the ground floor in
// plan, so each walker carries its own floor flag, including the cat.
const {abs,min,hypot}=Math;
export const loft={axis:10.68,half:1.48,foot:24,steps:28,tread:.375,rise:.2,base:4.5};
loft.top=loft.foot-loft.steps*loft.tread;
loft.deck=loft.base+loft.steps*loft.rise;
const offset=x=>abs(abs(x)-loft.axis);
export const mouth=x=>offset(x)<loft.half-.41;
export const onFlight=(x,z)=>offset(x)<loft.half&&z>=loft.top&&z<=loft.foot;
export function loftFloor(x,z,stone=false){
  if(!onFlight(x,z))return loft.deck;
  const step=(loft.foot-z)/loft.tread;
  return loft.base+loft.rise*min(loft.steps,stone?Math.floor(step)+1:step);
}
export function upperClear(x,z){
  const a=abs(x),d=offset(x);
  if(a<8.07||a>13.37||z< -3.34||z>31.26)return false;
  if(hypot(a-7.55,z-8*Math.round(z/8))<.94)return false;
  if(hypot(d-loft.half,z+3.28)<.55)return false;
  if(z<loft.top-.43||z>loft.foot+.68||d>loft.half+.43)return true;
  // Walk into the stair opening only from its open end, never through its rails.
  return mouth(x)&&z<loft.foot;
}
export function nextFloor(upper,fromZ,x,z){
  if(mouth(x)&&(fromZ<loft.foot)!==(z<loft.foot))return z<loft.foot;
  return upper;
}

export function buildLoft(b,s,{balustrade,paving,carpet}){
  const {at,box,line,floor,pillar,glimmer}=b;
  const {axis,half,base,foot,deck,top,steps,rise,tread}=loft;
  const blue=0x35567b,deep=0x223853,stone=0x95abc5,gold=0xe9a754,lit=0xffdd90;
  const x=s*axis,lo=axis-half,hi=axis+half;
  const rail=(a,d)=>balustrade(s*(a+d)/2,base,foot,d-a);
  rail(4.2,lo);rail(hi,14);
  // Four slabs around one real opening. Their undersides form the ceiling
  // of the existing hall, including the bays directly below the stairs.
  const slab=(a,d,start,end)=>{
    const w=d-a,l=end-start,u=s*(a+d)/2,v=(end+start)/2;
    box(u,deck-.91,v,w,.86,l,deep);
    box(u,deck-.2,v,w,.18,l,gold);
    at(u,deck,0,0,()=>paving(w,l,start));
    box(u,deck-.055,v,w,.049,l,blue);
  };
  slab(7.48,14,-4,top);
  slab(7.48,14,foot,32);
  slab(7.48,lo,top,foot);slab(hi,14,top,foot);
  carpet(x,-3.33,2.17,top+3.33,deck+.019);
  carpet(x,foot+.62,2.17,6.07,deck+.019);
  balustrade(x,deck,foot,2*half);
  for(const side of [-1,1]){
    const a=x+side*half;
    at(a,0,(foot+top)/2,Math.PI/2,()=>balustrade(0,deck,0,foot-top));
    for(const h of [.21,1.07]){
      line([a,base+h,foot],[a,deck+h,top],.077,blue);
      line([a,base+h+.072,foot],[a,deck+h+.072,top],.031,gold);
    }
    for(const z of [-3.28,top,foot]){
      const y=z===foot?base:deck;
      pillar(a,y,z,.169,1.32,deep,8);
      for(const h of [.08,1.15,1.36])pillar(a,y+h,z,.198,.072,gold,8);
      pillar(a,y+1.43,z,.135,.38,lit,8,.135,0,1);
      pillar(a,y+1.81,z,.234,.19,gold,8,.016);
      glimmer(a,y+1.61,z,1.52,0xffb643,.74);
    }
    for(const z of [1,7,27.1]){
      const u=x+side*1.15;
      floor(u,deck+.025,z,.044,4.37,gold);
    }
  }
  for(let i=0;i<steps;i++){
    const z=foot-(i+.5)*tread,y=base+rise*(i+1);
    box(x,y-.43,z,half*2,.43,tread,stone,1);
    box(x,y-rise,z,1.94,rise+.013,tread+.003,0x1c5372);
    box(x,y-.018,z+tread/2,half*2,.035,.043,gold);
    for(const side of [-1,1]){
      const a=x+side*half;
      floor(x+side*.863,y+.024,z,.067,tread,lit,0,1);
      if(i%2===0){
        box(a,y,z,.109,1.09,.109,stone);
        box(a,y+.58,z,.155,.087,.155,gold);
      }
    }
  }
  // Continuous dressed stone beneath the flight, with a gilt edge.
  for(const d of [-1,1]){
    const a=x+d*(half-.052);
    line([a,base-.21,foot],[a,deck-.21,top],.17,deep);
    line([a,base-.29,foot],[a,deck-.29,top],.075,gold);
  }
}
