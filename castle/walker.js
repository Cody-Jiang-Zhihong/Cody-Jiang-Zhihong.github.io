import {station} from './bastion.js?v=ignition1';
import {dress} from './marshal.js?v=breakwater1';
const {sin,cos,PI,hypot,atan2,acos}=Math;
const coal=0x101927,iron=0x2a4056,steel=0x839ab1,silver=0xd0dae6,blue=0x1558b5,
  navy=0x0b3277,edge=0x518ffa,gold=0xf5ae38,brass=0xb56b24,white=0xfff4dd,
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
  const hip=2.442+.064*weight*weight+.019*sin(t*PI);
  const pose={};
  const place=(u,y,v,yaw=-PI/2,pitch=0)=>[station.x-v,y,station.z+u,yaw,pitch];
  pose.waist=place(sway,hip,slide);
  for(const s of [-1,1]){
    const f=clamp((step-(s===1?.32:2.1))/1.39);
    const lift=.31*sin(PI*f)**2,z=travel(f)+s*.15;
    const h=hip-ankle-lift,d=slide-z;
    const bend=acos(clamp(hypot(h,d)/(2*leg)));
    const lower=atan2(d,h)+bend,upper=lower-2*bend;
    const x=s*1.004;
    pose['foot'+s]=place(x,ankle+lift,z,-PI/2+s*.10,-.129*sin(PI*2*f)*sin(PI*f)*dir);
    pose['shin'+s]=place(x,ankle+lift,z,-PI/2,lower);
    pose['thigh'+s]=place(x,ankle+lift+leg*cos(lower),z+leg*sin(lower),-PI/2,upper);
  }
  const dx=station.x-cam.x,dz=cam.z-station.z;
  const near=ease((13-hypot(dx,dz))/6)*ease(dx/3);
  const track=Math.max(-.49,Math.min(.49,atan2(dz,dx)));
  const scan=.34*sin(t*PI/6+.45)+.097*cos(t*PI/3);
  // Leave the aisle clear when a visitor steps onto the turntable apron:
  // bring the barrel up and tuck the claw in before they reach either arm.
  const close=ease((cam.x-10.48)/1.83);
  const yaw=(scan*(1-.76*near)+track*near)*(1-.82*close);
  const joint=(u,y,v,pitch=0)=>place(sway+u*cos(yaw)+v*sin(yaw),hip+y,slide+v*cos(yaw)-u*sin(yaw),yaw-PI/2,pitch);
  pose.hull=joint(0,0,0);
  const salute=ease((phase-4.3)/1.25)-ease((phase-7.65)/1.64);
  const dip=.23+.122*sin(t*PI/3)+.08*weight+.091*near;
  pose.gun=joint(2.301,1.437,0,dip*(1-close)+close*(-.105+.036*sin(t*PI/3)));
  pose.gun[3]+=.235;
  pose.fist=joint(-2.337,1.45,0,-.326-.081*cos(t*PI/3)-(.628+.315*near)*(1-.73*close)*salute);
  pose.sight=joint(0,3.032,.026,-.15+.116*sin(t*PI/2)+near*.113);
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
  // Slab armour cut to a profile in the XY plane. The faces can rake
  // in depth independently of the perimeter bevels.
  function plate(points,z,depth,col,k=.055,rake=0){
    const cx=points.reduce((sum,p)=>sum+p[0],0)/points.length;
    const cy=points.reduce((sum,p)=>sum+p[1],0)/points.length;
    const row=(d,b)=>points.map(([x,y])=>[x+(cx-x)*b,y+(cy-y)*b,z+d+(y-cy)*rake]);
    const a=row(-depth,0),b=row(-k,0),c=row(0,k*1.45);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(a[i],a[j],b[j],b[i],col,0,0,.66);
      quad(b[i],b[j],c[j],c[i],col,0,0,1.32);
      tri(c[i],c[j],[cx,cy,z],col);
      tri(a[j],a[i],[cx,cy,z-depth],col,.5);
    }
  }
  const rivet=(x,y,z,r=.034,col=steel)=>pipe(x,y,z,z+.025,r,col,6);
  function omega(x,y,z,r){
    const p=i=>[x+sin(i)*r,y+cos(i)*r,z];
    for(let j=-8;j<8;j++)line(p(j*.292),p((j+1)*.292),.142*r,white);
    for(const a of [-1,1])line([x+a*.48*r,y-.798*r,z],[x+a*1.137*r,y-.798*r,z],.142*r,white);
  }
  function skull(x,y,z,r){
    disc(x,y,z,r,gold,0,true,0,12);
    box(x,y-r*1.27,z,r*1.08,.74*r,.037,gold);
    for(const a of [-1,1]){
      disc(x+a*r*.418,y+.012,z+.017,r*.292,coal,0,true,0,7);
      line([x+a*r*.185,y-r*.85,z+.024],[x+a*r*.185,y-r*1.23,z+.024],r*.045,brass);
    }
    tri([x-r*.143,y-r*.58,z+.024],[x+r*.143,y-r*.58,z+.024],[x,y-r*.234,z+.024],coal);
  }
  for(const s of [-1,1]){
    // Splayed steel toes on a circular bearing and a separate heel spur.
    pillar(0,-.49,0,.527,.316,iron,10,.46);
    pillar(0,-.242,0,.485,.17,coal,10,.54);
    for(const a of [-1.03,0,1.03,PI])at(0,0,0,a,()=>{
      const toe=a===PI?.675:.83;
      wheel(0,-.244,.432,.181,.45,coal);
      for(const k of [-1,1])wheel(k*.23,-.244,.432,.103,.072,steel);
      armour(0,-.517,toe,.418,.279,.539,iron,.076);
      armour(0,-.289,toe-.045,.401,.156,.41,steel,.056);
      box(0,-.455,toe+.275,.282,.081,.025,coal);
      for(const k of [-1,1])box(k*.125,-.243,toe+.104,.044,.054,.073,silver);
    });
    wheel(0,0,0,.302,.76,coal);
    wheel(s*.391,0,0,.209,.081,brass);
    parts['foot'+s]=b.finish();

    line([0,0,0],[0,leg,0],.284,coal);
    for(const a of [-1,1]){
      line([.331*a,.028,-.186],[.331*a,leg,-.186],.089,silver);
      line([.331*a,.418,-.186],[.331*a,leg,-.186],.13,iron);
    }
    wheel(0,leg,0,.37,1.13,coal);
    wheel(s*.549,leg,0,.26,.199,steel);
    wheel(s*.656,leg,0,.178,.064,iron);
    // One flared greave overlaps the knee rather than two separate pads.
    plate([[-.602,.22],[-.477,1.35],[-.335,1.526],[.335,1.526],[.477,1.35],[.602,.22],
      [.439,.041],[-.439,.041]],.501,.591,navy,.08,-.136);
    plate([[-.537,.246],[-.391,1.316],[-.306,1.438],[.306,1.438],[.391,1.316],[.537,.246],
      [.397,.113],[-.397,.113]],.652,.293,blue,.078,-.158);
    for(const a of [-1,1]){
      rivet(a*.384,.283,.749);
      rivet(a*.291,1.301,.581);
      line([a*.477,.34,.702],[a*.366,1.204,.567],.022,edge);
    }
    at(0,.73,.696,0,()=>{
      if(s>0){
        omega(0,.049,.03,.277);
      }else{
        // Castle heraldry, quartered in ivory and red.
        for(const a of [-1,1])for(const h of [-1,1]){
          const p=(u,v)=>[a*u,h*v,.037-h*v*.161];
          quad(p(0,0),p(.362,0),p(.337,.354),p(0,.354),a===h?0x952334:white);
        }
        disc(0,.032,.124,.147,coal,0,true,0,12);
        for(const a of [-1,1]){
          tri([a*.135,.047,.126],[a*.165,.234,.126],[0,.089,.126],coal);
          disc(a*.058,.051,.132,.019,gold,0,true,1,8);
        }
      }
    });
    parts['shin'+s]=b.finish();
    armour(0,.05,.009,.77,.99,.689,coal);
    for(const a of [-1,1]){
      line([a*.233,.04,.3],[a*.233,leg,.3],.081,steel);
      line([a*.233,.461,.3],[a*.233,leg,.3],.116,iron);
      line([a*.329,.132,-.29],[a*.229,.89,-.407],.057,brass);
    }
    for(const y of [.27,.36,.45])box(0,y,.364,.22,.043,.088,steel);
    wheel(0,leg,0,.401,1.102,coal);
    armour(s*.432,.38,-.021,.341,.735,1.07,blue);
    wheel(s*.607,.718,0,.211,.134,iron);
    parts['thigh'+s]=b.finish();
  }
  armour(0,-.302,0,2.399,.631,1.144,iron);
  plate([[-.612,.247],[.612,.247],[.434,-.503],[-.434,-.503]],.812,.456,navy);
  plate([[-.492,.191],[.492,.191],[.375,-.386],[-.375,-.386]],.866,.182,blue);
  for(let j=-1;j<=1;j++)box(.098*j,-.275,.875,.052,.174,.027,white);
  for(const s of [-1,1]){
    at(s*1.093,-.341,.584,s*.32,()=>{
      armour(0,0,.069,.786,.665,.448,blue);
      for(const a of [-1,1])rivet(a*.265,.137,.298);
      box(0,.387,.302,.569,.067,.024,navy);
    });
  }
  pillar(0,.203,0,.866,.397,coal,16);
  pillar(0,.27,0,.91,.074,steel,16);
  parts.waist=b.finish();
  // Recessed pilot vault under a projecting brow. The centre armour
  // folds down between the angled cheeks and the paired secondary guns.
  armour(0,.21,-.17,2.41,2.49,2.12,coal,.31);
  armour(0,.57,-.28,3.2,1.94,1.78,navy,.36);
  plate([[-.72,.31],[-.91,1.94],[-.59,2.52],[.59,2.52],[.91,1.94],[.72,.31]],1.259,1.08,iron);
  plate([[-.91,.93],[-.91,1.67],[-.623,1.927],[.623,1.927],[.91,1.67],[.91,.93],[.52,.72],[-.52,.72]],1.672,.627,blue,.075,-.166);
  armour(0,1.894,1.275,1.19,.36,.36,coal,.058);
  box(0,2.046,1.46,.776,.064,.028,red);
  box(0,2.063,1.48,.632,.027,.023,0xff6939,0,1);
  glimmer(0,2.08,1.52,.229,ember,.69);
  plate([[-.84,2.174],[-.53,2.73],[.53,2.73],[.84,2.174]],1.337,1.53,blue,.068,-.834);
  armour(0,2.126,1.391,1.512,.112,.47,navy);
  box(0,2.208,1.587,1.31,.034,.048,edge);
  plate([[-.66,.33],[-.78,.804],[.78,.804],[.66,.33]],1.44,.62,navy);
  for(let i=-4;i<=4;i++)box(i*.137,.398,1.45,.084,.274,.053,coal);
  for(const s of [-1,1]){
    const side=(points,...args)=>plate(points.map(([x,y])=>[x*s,y]),...args);
    // Sloping intake shrouds and a cut-out for the sarcophagus.
    side([[.765,.55],[.945,1.71],[.56,2.607],[1.37,2.61],[1.834,2.11],[1.69,.793],[1.36,.44]],1.107,1.57,navy,.064,-.18);
    side([[.84,1.957],[.631,2.51],[1.495,2.595],[1.77,1.993],[1.677,1.28],[1.142,1.435]],1.33,.579,blue,.082,-.392);
    side([[.97,.79],[.969,1.388],[1.64,1.21],[1.59,.657],[1.38,.48]],1.18,.53,iron);
    side([[.61,2.23],[.684,2.569],[1.496,2.62],[1.55,2.364]],1.198,.55,blue,.048,-.42);
    const u=s*1.226;
    armour(u,1.788,1.351,.539,.352,.381,coal,.046);
    for(const a of [-1,1]){
      pipe(u+a*.12,1.95,1.53,1.55,.099,steel,8);
      disc(u+a*.12,1.95,1.556,.074,a*s<0?ice:ember,0,true,1,10);
    }
    glimmer(u,1.95,1.584,.301,ice,.68);
    for(const a of [-1,1]){
      const x=u+a*.135;
      pipe(x,.932,1.152,1.446,.121,coal,10);
      pipe(x,.932,1.356,1.481,.114,steel,10);
      disc(x,.932,1.49,.084,coal,0,true,0,10);
    }
    side([[.878,.32],[.931,.65],[1.675,.625],[1.556,.289]],1.352,.747,blue);
    armour(s*.886,1.12,1.404,.124,.651,.522,navy);
    for(const y of [1.15,1.664])rivet(s*.833,y,1.688,.037,silver);
    for(let i=0;i<4;i++){
      const y=1.559-i*.106,d=.793-i*.122,h=1.68+i*.018;
      quad([s*.195,y,h],[s*d,y+.076,h-.012],[s*(d-.095),y-.03,h+.004],[s*.195,y-.095,h+.016],gold);
    }
    for(let j=0;j<4;j++)box(s*(.93+j*.139),2.559,.736,.068,.103,.371,coal);
    for(const j of [0,1])rivet(s*(.8+.43*j),2.414,1.213);
    // Layered heat exchangers, fluted exhausts and lifting eyes.
    armour(s*.86,.442,-1.143,1.144,2.332,.835,iron);
    for(let i=0;i<9;i++)box(s*.86,.745+i*.204,-1.59,.909,.097,.108,steel);
    for(const a of [-1,1]){
      const x=s*(1.01+a*.214);
      pillar(x,2.52,-1.096,.18,.724,coal,10);
      for(const y of [2.82,3.044,3.205])pillar(x,y,-1.096,.191,.055,steel,10);
      pillar(x,3.26,-1.096,.119,.012,coal,10);
      glimmer(x,3.27,-1.096,.26,ember,.35,20);
      for(let j=0;j<2;j++)glimmer(x+.05*j,3.28,-1.07-.08*j,.046,ember,.76,30);
    }
    ring(s*1.355,2.65,.454,.099,.038,steel,true,0,8);
    wheel(s*1.895,1.535,0,.63,1.15,coal);
    for(let j=0;j<3;j++)wheel(s*(1.68+j*.141),1.535,0,.623,.066,steel);
    // Deep independent pauldrons. Their outer faces descend past the
    // shoulder bearings. The inboard edges sit below the engine deck.
    side([[1.703,1.392],[1.692,2.09],[2.014,2.452],[2.737,2.419],[3.066,1.98],[3.086,.978],[2.225,1.051]],.946,1.982,navy,.086);
    side([[1.751,1.499],[1.757,2.074],[2.015,2.397],[2.697,2.372],[2.998,1.982],[3.038,1.091],[2.263,1.144]],1.075,1.931,blue,.075,-.165);
    side([[2.227,1.133],[3.063,1.041],[3.077,.976],[2.221,1.051]],1.234,2.2,brass,.017);
    for(const x of [2.034,2.744])rivet(x*s,2.136,1.029,.052,silver);
    for(const v of [1.09,1.55,1.901])wheel(3.074*s,v,.717,.043,.068,silver);
    for(let j=0;j<3;j++)box(3.09*s,1.45+j*.132,-.273,.031,.075,.887,coal);
    if(s>0){
      omega(2.424,1.707,1.167,.323);
      at(3.107,1.587,-.045,PI/2,()=>omega(0,0,0,.43));
    }else{
      const x=-2.42;
      box(x,1.438,1.175,.23,.578,.028,white);
      tri([x-.325,1.853,1.192],[x+.325,1.853,1.192],[x,2.154,1.192],white);
      for(const a of [-1,1])box(x+a*.055,1.527,1.208,.043,.194,.021,coal);
      // Red wax and two split parchment tails on the outer plate.
      for(const a of [-1,1]){
        const u=-2.844+a*.056;
        quad([u-.049,1.469,1.205],[u+.05,1.469,1.205],[u+.02,1.012+a*.107,1.31],[u-.09,1.028+a*.095,1.31],0xffdf9e);
      }
      pipe(-2.844,1.48,1.183,1.264,.106,red,10);
    }
    for(let j=0;j<3;j++){
      const x=s*(.38+j*.099);
      line([x,.442,1.313],[x,.139,1.004],.042,iron);
      line([x,.139,1.004],[x,.208,.373],.041,j===1?brass:coal);
    }
  }
  skull(0,1.411,1.739,.211);
  for(const a of [-1,1])rivet(a*.454,2.315,1.505);
  armour(0,.676,-1.222,.677,1.86,.914,navy);
  for(let j=0;j<7;j++)box(0,1+.192*j,-1.686,.51,.073,.061,steel);
  pillar(0,2.586,.026,.41,.537,iron);
  parts.hull=b.finish();
  // Roof pod pivots separately from the upper chassis.
  armour(0,-.165,0,1.219,.651,.844,navy);
  armour(0,-.134,.384,1.133,.566,.165,iron);
  for(const a of [-1,1])for(let i=-1;i<=1;i++){
    const x=i*.324,y=.14+a*.136;
    pipe(x,y,.45,.49,.122,steel,10);
    pipe(x,y,.49,.517,.103,coal,10);
    disc(x,y,.521,.073,red,0,true,0,10);
    disc(x,y,.526,.037,ember,0,true,1,8);
  }
  for(const a of [-1,1])wheel(a*.622,.062,0,.149,.106,steel);
  parts.sight=b.finish();
  // The induction cage is recessed between dark side rails. The two
  // concentric rows of ports continue around the muzzle, even underneath.
  wheel(0,0,0,.423,1.113,iron);
  armour(0,-1.01,-.154,.924,1.009,1.092,navy);
  armour(0,-1.37,-.181,1.225,1.123,1.765,iron);
  armour(0,-1.28,-.184,1.264,.967,1.371,blue);
  for(let i=-2;i<=2;i++)box(.157*i,-1.036,-1.086,.074,.403,.089,coal);
  const barrel=-.864;
  pipe(0,barrel,.36,2.052,.436,coal);
  for(let j=0;j<10;j++){
    const z=.616+j*.101;
    pipe(0,barrel,z,z+.066,.438,0x1578c1);
    ring(0,barrel,z+.032,.452,.019,ice,true,1,14);
  }
  for(const s of [-1,1]){
    armour(s*.408,-1.217,1.193,.251,.449,1.632,iron);
    box(s*.526,-.861,1.167,.044,.125,1.427,steel);
    glimmer(s*.413,-.583,1.123,.706,ice,.528,20);
    const path=[[s*.32,-1.07,-.955],[s*.394,-1.581,-.582],[s*.451,-1.73,.443],[s*.34,-1.546,1.362],[s*.291,-1.133,1.641]];
    for(let i=1;i<path.length;i++)line(path[i-1],path[i],.077,coal);
  }
  pipe(0,barrel,1.61,2.588,.535,steel,16);
  for(const z of [1.625,2.486])pipe(0,barrel,z,z+.124,.574,iron,16);
  for(let j=0;j<16;j++){
    const p=(a,z)=>[.541*sin(a),barrel+.541*cos(a),z];
    const a=j*PI/8;
    for(const z of [1.803,2.153]){
      quad(p(a-.113,z),p(a+.113,z),p(a+.113,z+.239),p(a-.113,z+.239),coal);
    }
  }
  pipe(0,barrel,2.611,2.651,.505,coal,16);
  ring(0,barrel,2.662,.446,.036,steel,true,0,16);
  ring(0,barrel,2.674,.297,.035,0x368abe,true,1,16);
  disc(0,barrel,2.686,.226,0x0c527f,0,true,1,16);
  glimmer(0,barrel,2.72,.575,ice,.59,20);
  parts.gun=b.finish();

  wheel(0,0,0,.419,1.032,iron);
  wheel(-.519,0,0,.29,.12,steel);
  armour(0,-1.21,0,.798,1.31,.896,coal);
  for(const s of [-1,1])line([.345*s,-.36,.33],[s*.345,-1.382,.51],.104,steel);
  wheel(0,-1.101,.102,.436,1.119,coal);
  wheel(-.588,-1.11,.105,.271,.134,steel);
  armour(0,-1.86,.331,1.261,1.097,1.247,blue,.201);
  armour(0,-1.832,.336,1.29,.101,1.266,navy);
  for(const a of [-1,1]){
    line([a*.354,-1.493,.966],[0,-1.294,.966],.046,white);
    rivet(a*.465,-1.596,.962,.048);
  }
  // The underslung rotary weapon and the four separate claw pivots
  // move with the forearm, so their axes stay aligned during a salute.
  armour(.535,-1.819,.327,.543,.644,1.277,iron);
  pipe(.634,-1.512,.855,1.176,.235,coal);
  for(let j=0;j<6;j++){
    const x=.634+.133*cos(j*PI/3),y=-1.512+.133*sin(j*PI/3);
    pipe(x,y,1.133,1.53,.061,steel,6);
    disc(x,y,1.54,.043,coal,0,true,0,6);
  }
  pillar(0,-2.15,.336,.61,.347,iron,10,.571);
  pillar(0,-2.187,.336,.603,.119,coal,10);
  for(const a of [-1.046,0,1.046,PI])at(0,-2.033,.329,a,()=>{
    wheel(0,-.147,.44,.155,.374,steel);
    armour(0,-.562,.543,.33,.488,.321,iron,.043);
    box(0,-.469,.714,.244,.253,.036,steel);
    line([0,-.476,.548],[0,-.822,.325],.122,coal);
    line([0,-.822,.325],[0,-.87,.134],.084,steel);
    for(const s of [-1,1])wheel(.175*s,-.489,.528,.078,.045,brass);
  });
  parts.fist=b.finish();
  dress(parts,1,9);
  return parts;
}
