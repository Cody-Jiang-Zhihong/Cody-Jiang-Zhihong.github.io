// A right hand in camera space. Local +u runs from thumb to little finger,
// +v runs along the forearm. Closed, chamfered sections share their edges.
const {cos,sin,min,max,PI,hypot}=Math;
export function buildHand(b){
  const pos=(u,v,h)=>[.88*u-.24*v+.396*h,-.20*u+.54*v+.815*h,3.85+.435*u+.807*v-.427*h];
  const skin=0xedb28a,shade=0xc78367,light=0xf6be91,linen=0xffedc9,ink=0x172941;
  const blue=0x295386,gold=0xeeb65d,brass=0x985032;
  const unit=(p,q)=>q.map((n,i)=>n-p[i]);
  function facet(a,d,e,f,c){
    const [x,y,z]=unit(a,d),[u,v,w]=unit(a,e);
    const i=y*w-z*v,j=z*u-x*w,k=x*v-y*u;
    const l=(.48*i-.74*j+.49*k)/(hypot(i,j,k)||1);
    const value=.78+.30*l+.085*max(0,l)**4;
    if(f)b.quad(a,d,e,f,c,0,7,value);
    else b.tri(a,d,e,c,value,7);
  }
  // [distance, centre, height, half width, half thickness, colour]
  function shape(rows,n=10){
    const ring=([v,u,h,r,t])=>Array.from({length:n},(_,j)=>{
      const a=(j+.5)*2*PI/n;
      return pos(u+r*cos(a),v,h+t*sin(a));
    });
    const loops=rows.map(ring);
    for(let i=0;i<loops.length;i++){
      const [v,u,h,,,color]=rows[i],curr=loops[i],prev=loops[i-1];
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        if(i)facet(prev[j],curr[j],curr[k],prev[k],color);
        if(i===loops.length-1)facet(curr[j],pos(u,v,h),curr[k],null,color);
        if(!i)facet(curr[k],pos(u,v,h),curr[j],null,color);
      }
    }
  }
  shape([[-2.35,0,0,.7,.57,ink],[-1.18,0,0,.62,.49,blue],
    [-1.10,0,0,.62,.49,gold],[-1.05,0,0,.61,.485,brass],
    [-.71,0,0,.55,.444,blue],[-.65,0,0,.545,.44,gold],
    [-.57,0,0,.55,.438,ink],[-.50,0,0,.565,.449,gold],[-.46,0,0,.56,.436,brass],
    [-.27,0,0,.515,.388,ink],[-.24,0,0,.49,.38,gold],[-.08,0,0,.466,.35,linen],
    [-.025,0,0,.415,.324,0xd6b98d]],8);
  // A small raised compass star on the blue sleeve.
  const jewel=(u,v,h=0)=>pos(u,-.875+v,.43-.075*v+h);
  for(let i=0;i<8;i++){
    const point=k=>jewel(sin(k*PI/4)*(k%2?.063:.186),cos(k*PI/4)*(k%2?.062:.175));
    facet(point(i),jewel(0,0,.064),point(i+1),null,i%2?gold:linen);
  }
  shape([[-.17,0,0,.36,.252,shade],[.035,0,0,.389,.27,shade],
    [.34,.01,0,.477,.293,skin],[.63,0,-.018,.51,.32,skin],
    [.81,0,-.033,.484,.277,skin],[.84,0,-.046,.45,.245,skin]],10);
  // Separate knuckles and bent fingertips taper towards the outside.
  for(let i=0;i<4;i++){
    const u=-.369+i*.247,v=[.93,.975,.921,.815][i],r=.141-i*.004;
    shape([[v-.37,u*.88,-.017,r,.257,skin],[v-.205,u,.0,r,.315-i*.013,skin],
      [v-.066,u,-.012,r*.986,.29-i*.012,light],[v,u,-.063,r*.85,.185,skin],
      [v+.015,u,-.136,r*.77,.105,shade]],8);
  }
  shape([[.14,-.29,-.044,.104,.144,skin],[.33,-.398,-.018,.188,.201,skin],
    [.525,-.506,-.079,.156,.181,light],[.729,-.483,-.134,.14,.167,skin],
    [.823,-.404,-.191,.103,.124,skin],[.865,-.367,-.195,.063,.074,shade]],8);
  return b.finish().opaque;
}
export function handPose(aspect,phase=0,amount=0){
  const wide=aspect>1,scale=wide?min(1.52,aspect*1.11):aspect*1.73;
  const sway=amount*sin(phase),lift=amount*(.039*sin(2*phase-.37)+.032*cos(phase));
  return [(wide?.61:.695)+.039*sway,(wide?-.688:-.657)+lift,scale/aspect,scale,-.068*sway,.053*amount*cos(phase)];
}
