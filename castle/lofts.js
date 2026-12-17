// Two mirrored return stairs. The upper walks overlap the ground floor in
// plan, so each walker carries its own floor flag, including the cat.
const {abs,min,hypot}=Math;
export const loft={axis:10.68,half:1.48,foot:24,bridge:26.25,steps:36,tread:.315,rise:.2,base:4.5};
loft.top=loft.foot-loft.steps*loft.tread;
loft.deck=loft.base+loft.steps*loft.rise;
export const overlooks=[-1,1].map(s=>['overlook',s*8.58,4.86,s*1.36,'warden',loft.deck]);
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
  if(hypot(a-overlooks[1][1],z-overlooks[1][2])<1.06)return false;
  if(hypot(d-loft.half,z+3.28)<.55)return false;
  if(z<loft.top-.43||z>loft.bridge+.58||d>loft.half+.43)return true;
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
  // The opening extends past the bottom step so the approach from
  // the Study sits under an open well. Both side walks reach the bridge.
  const {bridge}=loft;
  const slab=(a,d,start,end,bays)=>{
    const w=d-a,l=end-start,u=s*(a+d)/2;
    at(u,deck,0,0,()=>paving(w,l,start));
    for(let i=0;i<bays;i++)vaultBay(b,u,w,start+i*l/bays,l/bays);
  };
  slab(7.48,14,-4,top,3);
  slab(7.48,14,bridge,32,1);
  slab(7.48,lo,top,bridge,5);
  slab(hi,14,top,bridge,5);
  carpet(x,-3.33,2.17,top+3.33,deck+.019);
  carpet(x,bridge+.5,2.17,31.25-bridge-.5,deck+.019);
  balustrade(x,deck,bridge,2*half);
  for(const side of [-1,1]){
    const a=x+side*half;
    at(a,0,(bridge+top)/2,Math.PI/2,()=>balustrade(0,deck,0,bridge-top));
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
    for(const z of [1,7,29]){
      const u=x+side*1.15;
      floor(u,deck+.025,z,.044,4.37,gold);
    }
  }
  for(let i=0;i<steps;i++){
    const z=foot-(i+.5)*tread,y=base+rise*(i+1);
    // Close each tread against a continuous inclined underside.
    const l=x-half,r=x+half,front=z+tread/2,back=z-tread/2;
    floor(x,y,z,half*2,tread,stone,1);
    b.face(x,y-rise,front,-half*2,rise,stone,1);
    for(const edge of [l,r])b.quad([edge,y,back],[edge,y,front],
      [edge,y-rise-.36,front],[edge,y-.36,back],stone,1,0,.76);
    floor(x,y+.012,z,1.94,tread,0x1c5372);
    b.face(x,y-rise,front+.003,-1.94,rise+.012,0x174460);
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
  // Three coffered panels span the inclined soffit between stringers.
  const under=(u,t)=>[x+u*half,base-.36+t*(deck-base),foot+t*(top-foot)];
  for(let j=0;j<3;j++){
    const a=j/3,d=(j+1)/3;
    b.quad(under(-1,a),under(1,a),under(1,d),under(-1,d),0xc1dcff,9,1,.76);
    line(under(-1,a),under(1,a),.058,gold);
  }
  b.face(x,base-.36,foot,-half*2,.36,deep);
  // Continuous dressed stone beneath the flight, with a gilt edge.
  for(const d of [-1,1]){
    const a=x+d*(half-.052);
    line([a,base-.21,foot],[a,deck-.21,top],.17,deep);
    line([a,base-.29,foot],[a,deck-.29,top],.075,gold);
  }
}

// A tiled, shallow vault is the lower face of each bay. The boundary
// fascias close its edges up to the paving, with no flat plate behind it.
export function soffit(w,u,v){
  const crown=w>3?.73:.25;
  return loft.deck-.27-crown*(u*u+.12*v*v-.12*u*u*v*v);
}
function vaultBay(b,x,w,z,length){
  const {quad,line,glimmer}=b,n=w>3?12:4,m=w>3?8:4;
  const p=(u,v)=>[x+u*w*.5,soffit(w,u,v),z+(.5+v*.5)*length];
  const cap=q=>[q[0],loft.deck,q[2]];
  const hem=(a,d)=>{
    quad(cap(a),cap(d),d,a,0x3a5679,1,0,.9);
    line(a,d,.046,0xe2a455);
  };
  for(let i=0;i<n;i++){
    const u=i*2/n-1,r=(i+1)*2/n-1;
    for(let j=0;j<m;j++){
      const v=j*2/m-1,k=(j+1)*2/m-1;
      quad(p(u,v),p(r,v),p(r,k),p(u,k),0xf1f8ff,9,1,.88,i/n,j/m,1/n,1/m);
    }
    for(const side of [-1,1]){
      hem(p(u,side),p(r,side));
      if(w>3){
        const a=p(u,u*side),d=p(r,r*side);
        line(a,d,.064,0x83542d);
        a[1]-=.068;d[1]-=.068;line(a,d,.021,0xffce77,1);
      }
    }
  }
  for(const side of [-1,1]){
    hem(p(side,-1),p(side,1));
    const a=cap(p(side,-1)),d=cap(p(side,1));
    a[1]-=.125;d[1]-=.125;line(a,d,.05,0xd39c56);
  }
  if(w>3){
    const [cx,y,cz]=p(0,0);
    b.pillar(cx,y-.18,cz,.145,.17,0xe4b562,8,.27);
    b.pillar(cx,y-.29,cz,.022,.13,0xffe599,8,.128,0,1);
    glimmer(cx,y-.28,cz,.76,0xffc16d,.62);
    for(let i=1;i<=21;i++){
      const u=(i*.754877666%1-.5)*1.83,v=(i*.5698403%1-.5)*1.8;
      const [a,h,d]=p(u,v);
      glimmer(a,h-.042,d,.076+(i%3)*.024,i%3?0xb3daff:0xffdb87,.83);
    }
  }
}
