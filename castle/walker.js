import {station} from './bastion.js?v=breakwater1';
import {dress} from './marshal.js?v=breakwater1';
const {sin,cos,PI,hypot,atan2,acos}=Math;
const coal=0x101927,iron=0x2a4056,steel=0x839ab1,silver=0xd0dae6,blue=0x195bc9,
  navy=0x0c357e,edge=0x518ffa,gold=0xf5ae38,brass=0xb56b24,white=0xfff4dd,
  red=0xb51b29,ember=0xff4722,ice=0x64efff;
const leg=1.12,ankle=.57;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};

// X rotation around each mechanical pivot, then yaw, then translation.
// Pose is continuous across the loop. Only one foot moves at a time.
export function walkerPose(t,cam){
  const phase=t%12,step=phase%6,dir=phase<6?1:-1;
  const travel=u=>dir*(ease(u)-.5)*.83;
  const slide=travel((step-.48)/2.73);
  const weight=sin(PI*clamp(step/1.95))-sin(PI*clamp((step-1.95)/1.95));
  const sway=-.16*weight;
  const hip=2.52+.064*weight*weight+.019*sin(t*PI);
  const pose={};
  const place=(u,y,v,yaw=-PI/2,pitch=0)=>[station.x-v,y,station.z+u,yaw,pitch];
  pose.waist=place(sway,hip,slide);
  for(const s of [-1,1]){
    const f=clamp((step-(s===1?.32:2.1))/1.39);
    const lift=.31*sin(PI*f)**2,z=travel(f)+s*.15;
    const h=hip-ankle-lift,d=slide-z;
    const bend=acos(clamp(hypot(h,d)/(2*leg)));
    const lower=atan2(d,h)+bend,upper=lower-2*bend;
    const x=s*.92;
    pose['foot'+s]=place(x,ankle+lift,z,-PI/2+s*.10,-.129*sin(PI*2*f)*sin(PI*f)*dir);
    pose['shin'+s]=place(x,ankle+lift,z,-PI/2,lower);
    pose['thigh'+s]=place(x,ankle+lift+leg*cos(lower),z+leg*sin(lower),-PI/2,upper);
  }
  const dx=station.x-cam.x,dz=cam.z-station.z;
  const near=ease((13-hypot(dx,dz))/6)*ease(dx/3);
  const track=Math.max(-.49,Math.min(.49,atan2(dz,dx)));
  const scan=.34*sin(t*PI/6+.45)+.097*cos(t*PI/3);
  const yaw=scan*(1-.76*near)+track*near;
  const joint=(u,y,v,pitch=0)=>place(sway+u*cos(yaw)+v*sin(yaw),hip+y,slide+v*cos(yaw)-u*sin(yaw),yaw-PI/2,pitch);
  pose.hull=joint(0,0,0);
  const salute=ease((phase-4.3)/1.25)-ease((phase-7.65)/1.64);
  pose.gun=joint(2.2,1.44,0,.24+.175*sin(t*PI/3)+.09*weight+.19*near);
  pose.fist=joint(-2.21,1.43,0,-.18-.14*cos(t*PI/3)-(.65+.38*near)*salute);
  pose.sight=joint(.78,2.81,.12,.13+.16*sin(t*PI/2)+near*.24);
  return pose;
}

export function walkerParts(b){
  const {box,at,quad,line,pillar,ring,disc,glimmer,tri}=b;
  const parts={};
  // Clipped corners, a bevel on both rims, and separate caps.
  function armour(x,y,z,w,h,d,col,k=.12){
    k=Math.min(k,w*.23,h*.4,d*.23);
    const a=w*.5,f=d*.5;
    const loop=(l,q)=>[[a-q,l,f-k],[a-k,l,f-q],[k-a,l,f-q],[q-a,l,f-k],
      [q-a,l,k-f],[k-a,l,q-f],[a-k,l,q-f],[a-q,l,k-f]].map(([u,v,r])=>[x+u,y+v,z+r]);
    const rows=[loop(0,k*.55),loop(k*.6,0),loop(h-k*.6,0),loop(h,k*.55)];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let t=0;t<3;t++){
        const a=rows[t],c=rows[t+1];quad(a[i],a[j],c[j],c[i],col,0,0,[.58,.97,1.22][t]);
      }
      tri([x,y,z],rows[0][i],rows[0][j],col,.46);
      tri([x,y+h,z],rows[3][j],rows[3][i],col);
    }
  }
  function pipe(x,y,a,z,r,col,n=12){
    const p=(i,d)=>[x+r*sin(2*PI*i/n),y+r*cos(2*PI*i/n),d];
    for(let i=0;i<n;i++)quad(p(i,a),p(i+1,a),p(i+1,z),p(i,z),col);
    disc(x,y,z,r,col,0,true,0,n);
    disc(x,y,a,r,col,0,true,0,n);
  }
  const wheel=(x,y,z,r,d,col)=>at(x,y,z,PI/2,()=>pipe(0,0,-d/2,d/2,r,col));
  for(const s of [-1,1]){
    armour(0,-.517,0,1.12,.21,1.47,coal);
    armour(0,-.34,0,1.04,.39,1.27,iron);
    for(const a of [-1,1]){
      armour(a*.286,-.51,.65,.52,.34,.63,steel);
      armour(a*.286,-.32,.61,.48,.27,.619,navy);
      box(a*.286,-.309,.934,.37,.082,.038,gold);
      wheel(.44*a,0,0,.27,.16,brass);
    }
    wheel(0,0,0,.31,.85,coal);
    parts['foot'+s]=b.finish();
    line([0,0,0],[0,leg,0],.31,iron);
    for(const a of [-1,1]){
      line([.315*a,0,-.18],[.315*a,leg,-.18],.084,silver);
      line([.315*a,.49,-.18],[.315*a,leg,-.18],.125,coal);
    }
    armour(0,.092,.28,1.04,.88,.67,blue,.18);
    armour(0,.105,.28,1.06,.102,.69,gold);
    for(const a of [-1,1]){
      box(a*.393,.21,.621,.048,.62,.028,brass);
      for(const y of [.24,.8])pipe(a*.393,y,.633,.654,.039,silver,6);
    }
    if(s>0){
      for(const a of [-1,1]){
        box(a*.116,.313,.628,.084,.415,.034,white);
        for(const y of [.313,.706])box(a*.116,y,.63,.157,.042,.034,white);
      }
    }else{
      // A small black cat on the greave, with two points of amber.
      disc(0,.51,.628,.174,coal,0,true,0,10);
      for(const a of [-1,1]){
        tri([a*.162,.52,.628],[a*.188,.774,.628],[0,.584,.628],coal);
        disc(a*.073,.54,.645,.032,gold,0,true,1,8);
      }
    }
    wheel(0,leg,0,.343,1.04,coal);
    wheel(s*.52,leg,0,.248,.17,steel);
    wheel(s*.62,leg,0,.188,.07,navy);
    armour(0,leg-.22,.32,.83,.62,.46,s<0?navy:blue);
    armour(0,leg-.14,.56,.46,.42,.08,s<0?red:gold);
    for(const a of [-1,1])line([0,leg+.14,.609],[a*.149,leg,.609],.032,s<0?white:navy);
    parts['shin'+s]=b.finish();
    armour(0,.07,0,.72,.94,.72,iron);
    for(const a of [-1,1]){
      line([a*.29,.04,.3],[a*.29,leg,.3],.086,silver);
      line([a*.29,.44,.3],[a*.29,leg,.3],.127,brass);
    }
    wheel(0,leg,0,.35,.98,coal);
    armour(s*.37,.47,0,.26,.66,.92,navy);
    parts['thigh'+s]=b.finish();
  }
  armour(0,-.26,0,2.32,.57,1.05,iron);
  armour(0,-.32,.47,1.05,.68,.44,navy);
  for(let j=-2;j<=2;j++)box(.152*j,-.12,.699,.064,.291,.035,steel);
  pillar(0,.27,0,.866,.33,coal,16);
  pillar(0,.36,0,.91,.13,brass,16);
  parts.waist=b.finish();

  // Vaulted armoured cab, recessed slit, winged sun and twin exhaust stacks.
  armour(0,.49,0,2.89,1.99,1.85,navy,.28);
  armour(0,.62,.68,1.78,1.98,1.03,blue,.26);
  armour(0,1.85,1.19,1.38,.56,.19,coal);
  box(0,2.025,1.296,1.08,.107,.035,ember,0,1);
  box(0,2.055,1.317,.76,.041,.02,0xffec8c,0,1);
  glimmer(0,2.074,1.351,.48,ember,.91);
  armour(0,2.24,1.04,1.76,.21,.74,gold);
  armour(0,2.37,.72,1.85,.32,1.37,blue);
  armour(0,.69,1.155,1.55,1.23,.29,navy);
  for(const s of [-1,1]){
    armour(s*1.22,.65,.79,.74,1.84,.67,blue,.17);
    box(s*1.42,.81,1.126,.073,1.4,.032,gold);
    for(let i=0;i<5;i++)box(s*1.138,.827+i*.131,1.128,.35,.084,.04,coal);
    for(const [y,r,c] of [[2.152,.157,brass],[1.75,.115,steel]]){
      pipe(s*1.166,y,1.1,1.17,r,coal);
      pipe(s*1.166,y,1.17,1.192,r*.81,c);
      disc(s*1.166,y,1.2,r*.65,y>2?white:ember,0,true,1,12);
    }
    glimmer(s*1.166,2.15,1.26,.493,0xffecac,.78);
    for(let i=0;i<3;i++){
      const y=1.56-i*.158,d=1.026-i*.172;
      quad([s*.26,y,1.374],[s*d,y+.215,1.374],[s*(d-.113),y+.048,1.374],[s*.26,y-.105,1.374],gold);
    }
    armour(s*.89,.79,-1.11,.93,1.93,.74,iron);
    for(let i=0;i<7;i++)box(s*.89,1+i*.208,-1.51,.71,.116,.109,steel);
    pillar(s*1.07,2.34,-1.01,.228,.82,coal,10);
    for(const y of [2.59,2.94,3.14])pillar(s*1.07,y,-1.01,.25,.067,steel,10);
    pillar(s*1.07,3.21,-1.01,.155,.01,ember,10,.155,0,1);
    glimmer(s*1.07,3.243,-1.01,.42,ember,.64,20);
    for(let j=0;j<3;j++)glimmer(s*1.07+.069*(j-1),3.26,-1.01+.056*j,.067,ember,.89,30);
    wheel(s*1.81,1.52,0,.55,1.15,iron);
    for(let j=0;j<3;j++)wheel(s*(1.673+j*.135),1.52,0,.565,.055,brass);
    armour(s*2.77,1.391,0,.38,.69,1.727,navy);
    for(let j=0;j<3;j++)box(s*2.968,1.532+.129*j,0,.025,.056,.956,steel);
    armour(s*2.19,1.8,0,1.58,.964,1.997,blue,.226);
    armour(s*2.19,1.794,0,1.602,.13,2.02,gold);
    for(const u of [-1,1])for(const v of [2.041,2.52])pipe(s*2.19+u*.53,v,.994,1.035,.046,brass,6);
    if(s<0){
      armour(s*2.19,2.01,1.006,.91,.582,.12,iron);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const x=s*2.19+(i-1)*.276,y=2.165+j*.252;
        pipe(x,y,1.065,1.09,.113,steel,8);pipe(x,y,1.091,1.11,.082,coal,8);
        disc(x,y,1.116,.049,ember,0,true,1,8);
      }
    }else{
      // The house banner and star carried on the seaward shoulder.
      const x=2.19;
      box(x,1.949,1.01,.67,.698,.046,red);
      for(const w of [-1,1])box(x+w*.311,1.95,1.04,.046,.695,.023,gold);
      for(let i=0;i<8;i++){
        const p=j=>[x+sin(j*PI/4)*(j%2?.091:.289),2.304+cos(j*PI/4)*(j%2?.091:.289),1.059];
        tri([x,2.304,1.059],p(i),p(i+1),white);
      }
    }
  }
  ring(0,1.377,1.381,.287,.044,gold,true,0,12);
  disc(0,1.377,1.392,.233,brass,0,true,0,12);
  for(let i=0;i<8;i++){
    const p=j=>[sin(j*PI/4)*(j%2?.099:.214),1.377+cos(j*PI/4)*(j%2?.099:.214),1.409];
    tri([0,1.377,1.409],p(i),p(i+1),white);
  }
  for(let i=0;i<7;i++)box((i-3)*.164,.779,1.308,.09,.212,.037,coal);
  armour(0,.91,-1.049,.75,1.55,.63,coal);
  for(let i=0;i<4;i++)box(0,1.18+.267*i,-1.367,.45,.09,.061,ice,0,1);
  pillar(.78,2.42,.12,.18,.41,iron);
  parts.hull=b.finish();
  armour(0,-.14,0,.67,.438,.58,iron);
  pipe(0,.061,.25,.39,.174,brass);disc(0,.061,.399,.116,ice,0,true,1);
  glimmer(0,.06,.436,.582,ice,.83);
  parts.sight=b.finish();
  // A vented breach, luminous induction rings and a recessed bore.
  wheel(0,0,0,.431,1.021,iron);
  armour(0,-.87,-.16,.88,.984,.94,navy);
  armour(0,-1.317,-.102,1.17,1.087,1.49,blue);
  for(let i=-2;i<=2;i++)box(.157*i,-.975,-.866,.072,.402,.08,coal);
  pipe(0,-.745,.44,1.98,.431,coal);
  for(let j=0;j<7;j++){
    const z=.636+j*.15;
    pipe(0,-.745,z,z+.084,.46,ice);
    pipe(0,-.745,z+.084,z+.149,.47,navy);
  }
  for(const s of [-1,1]){
    box(s*.437,-.859,.984,.124,.184,1.45,brass);
    glimmer(s*.454,-.628,1.116,.86,ice,.76,20);
  }
  pipe(0,-.745,1.71,2.36,.577,steel);
  pipe(0,-.745,1.84,2.227,.597,iron);
  pipe(0,-.745,2.29,2.43,.59,brass);
  pipe(0,-.745,2.43,2.47,.483,coal);
  ring(0,-.745,2.485,.337,.041,ice,true,1,16);
  disc(0,-.745,2.492,.226,0x167ecc,0,true,1);
  glimmer(0,-.745,2.55,.85,ice,.82,20);
  parts.gun=b.finish();

  wheel(0,0,0,.4,1.011,steel);
  wheel(-.519,0,0,.29,.12,brass);
  armour(0,-1.26,0,.743,1.316,.848,iron);
  for(const s of [-1,1])line([.322*s,-.36,.33],[s*.322,-1.382,.51],.098,silver);
  wheel(0,-1.2,.15,.414,1.069,coal);
  armour(0,-1.972,.34,1.22,1.034,1.182,blue,.207);
  armour(0,-1.855,.344,1.237,.148,1.198,gold);
  armour(0,-2.162,.342,1.106,.352,1.102,iron);
  for(let j=-1;j<=1;j++){
    const a=j*.347;
    armour(a,-2.47,.714,.304,.554,.484,steel);
    line([a,-2.42,.74],[a,-2.59,.33],.125,coal);
    line([a,-2.59,.33],[a,-2.489,.147],.102,silver);
  }
  line([.477,-2,-.092],[.486,-2.398,-.113],.131,steel);
  line([.486,-2.398,-.113],[.414,-2.46,.132],.109,iron);
  for(const a of [-1,1]){
    line([a*.354,-1.68,.946],[0,-1.476,.946],.052,gold);
    line([a*.354,-1.439,.946],[0,-1.235,.946],.052,white);
  }
  parts.fist=b.finish();
  dress(parts,1,9);
  return parts;
}
