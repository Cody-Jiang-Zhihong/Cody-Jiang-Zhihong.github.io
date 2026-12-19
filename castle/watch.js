import {mantle,lion,axe,marshalPose,dress} from './marshal.js?v=breakwater1';
// Original figures modelled in metres. Each armour shell is made
// from rings with varying oval cross-sections, giving a bevel at every rim.
const {PI,cos,sin}=Math;
const gold=0xe69a39,lit=0xffdb76,dark=0x141729,iron=0x262735,ruby=0xb51022,cream=0xfffbe1;
// A pleated mantle and the iron halo follow the shoulders, so the captain
// can turn his head independently inside the ring.
function regalia(b,gem){
  const {quad,tri,line,ring,glimmer}=b;
  const cloth=(i,t)=>{
    const u=(i-10)/10,wave=cos(i*PI+.36*t);
    return [u*(.78+.34*t)+.08*t*t,2.18-t*(2.09-.091*u*u+.027*wave),
      .39+.45*t+.084*wave-(.34+.16*t)*u*u];
  };
  for(let i=0;i<20;i++){
    for(const t of [0,.28,.65]){
      const end=t===0?.28:t===.28?.65:1;
      quad(cloth(i,t),cloth(i+1,t),cloth(i+1,end),cloth(i,end),i%2?0xb4152d:0x700e28,0,0,.86+.18*t);
    }
    for(const t of [.937,.978])line(cloth(i,t),cloth(i+1,t),t>.96?.018:.008,gold);
  }
  for(const s of [-1,1]){
    const edge=s<0?0:20;
    for(let i=0;i<6;i++)line(cloth(edge,i/6),cloth(edge,(i+1)/6),.016,lit);
    // Small scalloped panels over the belt.
    quad([0,1.33,-.355],[s*.212,1.33,-.348],[s*.173,.73,-.446],[0,.617,-.46],s<0?0xe9c38a:cream);
    line([s*.177,.777,-.453],[0,.666,-.469],.015,ruby);
    gem(s*.4,2.097,-.403,.069,ruby);
    line([s*.21,2.17,.37],[s*.32,2.43,.34],.057,gold);
  }
  const h=2.523,z=.344;
  ring(0,h,z,.421,.053,iron,true,0,32);
  ring(0,h,z-.042,.418,.033,gold,true,0,32);
  ring(0,h,z-.074,.402,.011,lit,true,1,32);
  const ray=(a,r,d=0)=>[sin(a)*r,h+cos(a)*r,z+d];
  for(let j=-5;j<=5;j++){
    const a=j*PI/10;
    const l=ray(a-.137,.437),r=ray(a+.137,.437),tip=ray(a,j===0?.766:j%2?.607:.69);
    const ridge=ray(a,.496,-.082),back=ray(a,.496,.073);
    tri(l,tip,ridge,lit,1,1);tri(r,ridge,tip,gold);
    tri(l,back,tip,gold);tri(r,tip,back,0xa65e24);
    gem(...ray(a,.416,-.093),j===0?.065:.029,j%2?lit:ruby);
  }
  glimmer(0,h+.423,z-.115,.25,0xffb62e,.46);
}

// The captain's asymmetric pose is a single decorative mesh, like the
// other sentries. The cyan light is confined to the painted plasma prop.
function captainArms(b,shell,gem,blue,edge){
  const {at,box,tri,line,glimmer}=b;
  for(const s of [-1,1]){
    const elbow=[s*.75,1.52,-.032];
    line([s*.61,2.048,0],elbow,.159,iron);
    shell(...elbow,.18,.18,[[-.13,.75],[.035,1,blue],[.185,1,gold],[.212,.82,iron]]);
  }
  // Oversized blue gauntlet, with a recessed palm and four curled digits.
  at(.717,1.365,-.252,.12,()=>{
    shell(0,0,0,.287,.31,[[-.35,.73],[-.312,.86,gold],[-.272,.9,lit],
      [-.065,1,blue],[.126,.95,blue],[.163,1,gold],[.212,1,lit],[.245,.8,iron]],12);
    shell(0,-.245,-.068,.276,.269,[[-.312,.68],[-.239,.92,iron],[-.102,1,blue],[.037,.94,edge]],10);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.122,y=-.487+.024*Math.abs(j-1);
      box(x,y,-.194,.111,.218,.269,iron);
      box(x,y-.042,-.335,.111,.164,.119,blue);
      box(x,y+.063,-.356,.112,.056,.123,gold);
      box(x,y-.124,-.248,.106,.067,.192,edge);
    }
    line([-.254,-.278,-.095],[-.249,-.424,-.316],.081,blue);
    line([-.249,-.424,-.316],[-.15,-.47,-.374],.073,edge);
    // A fork of lightning picked out in ivory on the vambrace.
    tri([.008,.099,-.31],[-.109,-.094,-.32],[.023,-.066,-.327],cream,1,1);
    tri([-.018,-.054,-.324],[.107,-.074,-.326],[-.044,-.252,-.306],cream,1,1);
    for(const s of [-1,1])gem(.174*s,.024,-.256,.024,lit);
  });

  line([-.754,1.54,-.035],[-.604,1.396,-.57],.143,blue);
  line([-.628,1.414,-.472],[-.611,1.402,-.545],.157,gold);
  at(-.646,1.387,-.639,-.43,()=>{
    box(0,-.13,-.018,.232,.244,.19,iron);
    for(let i=0;i<4;i++)box(-.087+i*.058,-.105,-.121,.054,.152,.089,blue);
    line([.118,-.103,-.087],[.104,.021,-.115],.049,edge);
    // A slanted silhouette with a luminous, fluted enamel inset.
    const p=(t,h=0,d=0)=>[-.926*t+.37*h,-.37*t-.926*h,d];
    const stroke=(a,c,r,col,h=0,d=0,fx=0)=>line(p(a,h,d),p(c,h,d),r,col,fx);
    stroke(-.22,.62,.128,dark);
    stroke(-.17,.11,.137,0xb22525);
    stroke(.062,.477,.092,0x13649b,-.093,-.041);
    stroke(.083,.468,.08,0x00cbff,-.099,-.073,1);
    for(let i=0;i<7;i++){
      const t=.087+.057*i;
      line(p(t,-.186,-.16),p(t,-.017,-.16),.016,0xbfffff,1);
      line(p(t,-.185,-.16),p(t,-.185,.054),.016,0x59eeff,1);
    }
    stroke(.47,.631,.154,iron);
    stroke(.473,.504,.161,gold);
    stroke(.636,.692,.1,0x6485a3);
    stroke(.692,.703,.08,0x28e5ff,0,0,1);
    stroke(.048,.461,.022,gold,.099,-.128);
    gem(...p(-.048,0,-.154),.062,lit);
    glimmer(...p(.274,-.113,-.197),.566,0x2abaff,.83);
  });
}

// A small gilded skull follows the rake of the red helmet. The bevel and
// recessed-looking sockets keep its outline readable from the stairs.
function skullBadge({tri,quad}){
  const p=(x,y,d=0)=>[x,2.515+y,-.308+.38*y-d];
  const rim=[[0,.081],[.039,.075],[.068,.055],[.079,.022],[.072,-.011],
    [.064,-.035],[.037,-.045],[.033,-.074],[0,-.078]];
  const shade=0xa45c17,bright=0xffdf79,shadow=0x27170f;
  for(const s of [-1,1]){
    const edge=rim.map(([x,y])=>[p(s*x,y,-.039),p(s*x,y,.004),p(s*x*.86,y*.86,.018)]);
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i];
      quad(a[0],b[0],b[1],a[1],shade);
      quad(a[1],b[1],b[2],a[2],i<4?bright:gold,0,1);
      tri(a[2],b[2],p(0,0,.018),i<4?0xffc342:gold,1,1);
    }
    const eye=(x,y)=>p(s*x,y,.021);
    quad(eye(.011,.003),eye(.056,.017),eye(.057,-.01),eye(.03,-.026),shadow,0,1);
    tri(eye(.011,.003),eye(.03,-.026),eye(.014,-.017),shadow,1,1);
    tri(eye(.008,.009),eye(.062,.023),eye(.019,.017),bright,1,1);
    quad(eye(.008,-.046),eye(.012,-.046),eye(.012,-.066),eye(.008,-.066),shade,0,1);
  }
  tri(p(0,-.019,.021),p(-.011,-.04,.021),p(.011,-.04,.021),shadow,1,1);
}

export function sentinel(b,x,z,sign,custodes=false,rig,rank='marine'){
  const {at,quad,tri,box,face,pillar,line,disc,glimmer}=b;
  const commander=rank==='marshal';
  const captain=!custodes&&rank==='captain';
  const metal=custodes?0xf0a539:0x1258cd,highlight=custodes?lit:0x438bfc,trim=custodes?0x995223:gold;
  function shell(x,y,z,rx,rz,profile,n=10,striped=false){
    const p=(i,[h,r,_,dz=0])=>[x+rx*r*sin((i+.5)*2*PI/n),y+h,z+rz*r*cos((i+.5)*2*PI/n)+dz];
    for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
      const a=profile[j-1],d=profile[j],u=(i+1)*2*PI/n;
      const k=.65+.24*cos(u-2.71)+.27*Math.max(0,cos(u-3.67))**9;
      // Paint the crown facets from brow to nape, including the rear seam.
      let color=d[2]||metal,shade=k;
      if(striped&&a[0]>=.19){
        const facet=(i+1)%(n/2);
        if(facet===0||facet===1||facet===n/2-1){
          color=facet===0?0xf11e32:0xffffff;
          shade=.8+.26*k;
        }
      }
      quad(p(i,a),p(i+1,a),p(i+1,d),p(i,d),color,0,0,shade);
    }
  }
  const gem=(x,y,z,r,col)=>{disc(x,y,z,r,gold,0,true,0,10);disc(x,y,z-.007,.66*r,col,0,true,1,9)};
  const omega=(x,y,z,k)=>{
    for(let i=0;i<13;i++){
      const pt=j=>[x+sin((j/13-.5)*5.03)*k,y+cos((j/13-.5)*5.03)*k,z];
      line(pt(i),pt(i+1),k*.198,cream,1);
    }
    for(const s of [-1,1])box(x+s*k*.81,y-.94*k,z,.81*k,.34*k,.025,cream,0,1);
  };
  at(x,commander?.005:custodes?.045:.018,z,custodes&&!commander?sign*.09:0,()=>{
    if(!commander)disc(0,.003,0,.76,0x201c29,0,false,0,22);
    if(custodes&&!commander){
      // A crimson cloak falls in pleats behind the gilded cuirass.
      const fold=(i,q)=>[(i-6)*(.086+.042*q),2.43-q*(2.31-.03*cos(i*2)),.33+.19*q+.071*cos(PI*i)-.005*(i-6)**2];
      for(let i=0;i<12;i++){
        quad(fold(i,0),fold(i+1,0),fold(i+1,1),fold(i,1),i%2?ruby:0x731126);
        line(fold(i,.96),fold(i+1,.96),.017,gold);
      }
    }
    for(const s of [-1,1]){
      const stride=s*sign*(custodes?.096:.202);
      at((custodes?.275:.32)*s,0,stride,-s*(custodes?.107:.205)-sign*.064,()=>{
        shell(0,0,-.083,.212,.326,[[0,0],[0,1,dark],[.08,1,iron],[.106,1,trim],[.192,.93,metal],[.24,.71,metal,.05],[.26,.38,highlight,.068],[.26,0]]);
        pillar(0,.19,0,.139,1.08,dark,9);
        shell(0,0,0,.206,.233,[[.19,.74],[.243,1,trim],[.34,.89],[.64,1.03],[.753,1.01],[.792,1.01,gold],[.81,.56,iron]]);
        shell(0,.83,-.172,.19,.11,[[-.17,.35],[-.11,.84,trim],[.09,.97],[.161,.77,highlight],[.16,0,metal]],8);
        if(custodes){
          for(const d of [-1,1])line([0,.307,-.21],[d*.125,.62,-.21],.018,lit);
          gem(0,.86,-.282,.071,0x42cfea);
        }else if(s===sign)omega(0,.845,-.287,.075);
        else box(0,.75,-.285,.061,.164,.022,cream,0,1);
        shell(0,0,.008,.202,.22,[[.94,.71],[.99,.87,trim],[1.23,1],[1.38,.82,metal],[1.39,0,iron]]);
      });
    }
    if(rig)rig.legs=b.finish();
    if(captain)regalia(b,gem);
    if(commander)mantle(b,gem);
    if(!custodes){

      box(0,1.48,.37,.71,.88,.43,metal);
      for(const s of [-1,1]){
        box(.39*s,2.01,.39,.37,.36,.42,dark);
        pillar(.49*s,1.91,.42,.145,.35,metal,8,.21);
        pillar(.49*s,1.92,.42,.164,.09,iron);
        for(let j=0;j<4;j++)box(.22*s,1.58+.145*j,.61,.25,.066,.06,dark);
      }
    }
    shell(0,0,0,.41,.313,[[1.09,.47],[1.34,1,iron],[1.46,.89,trim],[1.61,.82,dark],[1.85,1.08],[2.07,1.28,metal],[2.216,1.13,highlight],[2.24,.65,trim],[2.24,0,dark]],12);
    for(let i=0;i<3;i++)shell(0,1.452+.075*i,0,.363,.316,[[0,1.07],[.027,1.045,trim],[.083,1,metal]]);
    shell(0,1.305,0,.45,.344,[[0,.95],[.04,1,gold],[.171,1,iron],[.189,1,gold]],12);
    for(const s of [-1,1]){
      box(s*.294,1.29,-.256,.175,.212,.129,0x50251b);
      box(s*.294,1.39,-.324,.172,.087,.035,0x884327);
      gem(s*.294,1.407,-.35,.025,lit);
      // Engraved wing fans on breastplate.
      for(let i=0;i<5;i++){
        const y=2.121-i*.055,l=.46-i*.061;
        tri([s*.042,y-.13,-.417],[s*l,y+.053,-.366],[s*(l-.067),y-.034,-.402],i%2?gold:lit,1.09,1);
      }
      for(const y of [1.8,2.11])gem(s*.104,y,-.412,.023,lit);
      if(custodes)for(let j=0;j<3;j++){
        const x=s*(.054+j*.115);
        quad([x-.05,1.34,-.32],[x+.05,1.34,-.32],[x+.055,.79+j*.084,-.37],[x-.055,.79+j*.084,-.37],j%2?ruby:0x631c23);
        gem(x,.85+j*.084,-.386,.026,lit);
      }
    }
    gem(0,1.404,-.36,.123,custodes?0x30c9f0:0x132e83);
    gem(0,1.966,-.43,.119,custodes?0x39e5fa:cream);
    if(!custodes){
      box(0,1.836,-.449,.097,.064,.033,cream);
      for(const s of [-1,1])disc(.039*s,1.96,-.452,.027,dark,0,true,0,7);
    }
    if(rig)rig.coat=b.finish();
    // Sealed helmet, brow, cheek guards and eye lenses.
    const striped=!custodes&&rank==='lieutenant';
    const sergeant=!custodes&&rank==='sergeant';
    const helm=sergeant?ruby:metal;
    const lens=custodes?0x76fcff:sergeant?0x2dff74:0xff3524;
    const glow=custodes?0x1bcfff:sergeant?0x00f852:0xff1507;
    pillar(0,2.21,0,.25,.224,dark);
    shell(0,2.246,-.055,.231,.247,[[0,.88],[.094,.987,helm],[.17,.99,dark],[.19,1.06,trim],[.275,.96,helm],[.357,.752,helm],[custodes?.59:.395,custodes?.43:.37,helm],[custodes?.69:.4,0,helm]],striped?24:12,striped);
    for(const s of [-1,1]){
      line([s*.026,2.354,-.312],[s*.157,2.39,-.258],sergeant?.025:.022,lens,1);
      line([s*.017,2.405,-.315],[s*.161,2.44,-.272],.024,custodes?lit:helm);
      box(s*.216,2.267,-.045,.081,.18,.14,helm);
      tri([s*.163,2.34,-.26],[s*.009,2.349,-.339],[s*.111,2.182,-.278],custodes?lit:helm,1.08);
      glimmer(s*.084,2.374,-.335,.096,glow,.82);
    }
    if(custodes){
      line([0,2.18,-.296],[0,2.736,-.203],.038,lit);
      gem(0,2.544,-.293,.048,0x21b3ef);
      pillar(0,2.848,-.053,.077,.129,gold);
      shell(0,2.94,0,.153,.133,[[0,.54],[.14,1.08,0xe21731],[.245,.88,ruby,.146],[.27,.48,0xff343a,.303],[.19,.93,ruby,.403],[-.14,.77,0x970925,.457],[-.41,.17,0x6c1121,.529]]);
    }else{
      for(let i=-2;i<=2;i++)box(i*.029,2.22,-.338,.015,.096,.039,dark);
      if(!striped){
        if(sergeant)skullBadge(b);
        else box(0,2.478,-.283,.052,.09,.029,gold);
        box(0,2.617,0,.068,.038,.252,helm);
      }
    }
    if(captain||commander){
      gem(0,2.479,-.304,.04,ruby);
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const a=.28+j*.222,h=2.484+.035*j/5;
        const leaf=(u,y)=>[s*.241*sin(u),y,-.055-.262*cos(u)];
        tri(leaf(a-.14,h-.031),leaf(a+.22,h+.036),leaf(a+.006,h+.032),j%2?gold:lit,1,1);
      }
    }
    if(rig)rig.helm=b.finish();
    // A single sculpted, non-interactive stage prop. Its diagonal, red
    // lacquer and brass star make the pose readable from the stairs.
    if(captain)captainArms(b,shell,gem,metal,highlight);
    else if(!custodes){
      const reach=u=>[sign*u,1.623-.244*u,-.623-.055*u];
      const band=(u,v,w,c,h=0)=>{
        const a=reach(u),d=reach(v);
        a[1]+=h;d[1]+=h;line(a,d,w,c);
      };
      band(-.89,-.42,.112,iron);
      band(-.86,-.77,.123,trim);
      band(-.52,.58,.146,dark);
      band(-.46,.53,.152,sign>0?0x93232c:0x273751,.024);
      band(-.44,.54,.022,gold,.179);
      band(.48,.73,.131,iron);
      band(.60,.68,.136,gold);
      band(.68,.99,.083,iron);
      band(.91,1.06,.108,0x454355);
      band(1.04,1.065,.112,gold);
      line([0,1.6,-.61],[-.088*sign,1.24,-.62],.098,iron);
      for(let j=0;j<5;j++){
        const u=.133+j*.06;
        box(u*sign,1.57-.244*u,-.797-u*.055,.029,.139,.026,dark);
      }
      gem(-.12*sign,1.68,-.8,.086,lit);
      for(const side of [-1,1]){
        line([-.12*sign,1.68,-.805],[-.12*sign+side*.14,1.75,-.805],.015,lit,1);
      }
      for(const side of [-1,1]){
        const s=side*sign,[hx,hy,hz]=reach(side<0?-.351:.436);
        const elbow=[s*.685,side<0?1.47:1.32,-.176];
        const wrist=[hx,hy-.123,hz+.026];
        line([s*.591,2.053,0],elbow,.147,dark);
        shell(elbow[0],elbow[1],elbow[2],.173,.19,[[-.133,.71],[0,1,metal],[.168,.856,trim],[.205,.72,iron]]);
        const sleeve=(a,d,r,c)=>line(...[a,d].map(q=>wrist.map((n,i)=>elbow[i]+q*(n-elbow[i]))),r,c);
        sleeve(0,1,.115,iron);sleeve(.11,.77,.15,metal);sleeve(.13,.21,.161,trim);
        sleeve(.70,.82,.146,trim);
        box(hx,hy-.197,hz-.053,.217,.167,.247,dark);
        for(let j=0;j<4;j++){
          const u=(j-1.5)*.052;
          box(hx+u,hy-.155-sign*u*.24,hz-.18,.048,.13,.091,metal);
          box(hx+u,hy-.062-sign*u*.24,hz-.19,.046,.046,.095,highlight);
        }
        line([hx-s*.113,hy-.115,hz-.17],[hx-s*.139,hy+.028,hz-.122],.043,metal);
      }
    }
    for(const s of [-1,1]){
      if(custodes){
      const hand=s===sign;
      const h=hand?1.7:1.158,x=hand?.815:.58,z=hand?-.428:-.24;
      line([s*.589,2.08,0],[s*.662,1.628,.014],.139,dark);
      line([s*.662,1.643,.014],[s*x,h,z],.134,metal);
      for(let j=0;j<4;j++)box(s*x-.078+.052*j,h-.1,z-.076,.046,.17,.123,j%2?metal:trim);
      if(!hand)shell(.643*s,1.246,-.139,.18,.173,[[0,.72],[.033,.82,trim],[.27,1,metal,.085],[.318,1,gold,.106],[.356,.61,iron,.105]]);
      }
      at(s*.613,2.033+(custodes?0:-s*sign*.046),.008,-s*.085,()=>{
        shell(0,0,0,.329,.37,[[-.239,.59],[-.216,1.024,trim],[-.155,1.04,lit],[.094,1,metal],[.228,.87],[.302,.59,highlight],[.33,0,trim]],12);
        if(captain&&s<0){
          tri([-.18,.079,-.361],[0,-.179,-.396],[.18,.079,-.361],gold,1,1);
          gem(0,.015,-.401,.097,ruby);
          for(const d of [-1,1])line([.087*d,.016,-.413],[.19*d,.118,-.373],.023,lit,1);
        }else if(!custodes&&s>0)omega(0,0,-.389,.122);
        else if(!custodes){
          box(0,-.118,-.384,.114,.168,.022,cream,0,1);
          tri([-.14,.024,-.394],[0,.162,-.394],[.14,.024,-.394],cream,1,1);
        }else {
          tri([-.228,.158,-.343],[.228,.158,-.343],[0,-.148,-.402],trim,1);
          gem(0,.046,-.402,.094,0x24d2f2);
          for(let j=-2;j<=2;j++)gem(j*.104,-.151,-.38+.19*j*j*.04,.021,lit);
        }
      });
    }
    if(commander){
      lion(b,shell,gem);
      axe(b,gem);
    }else if(custodes){
      at(.815*sign,0,-.428,0,()=>{
        pillar(0,.005,0,.037,2.9,iron,8);
        for(const h of [.04,.41,1.49,1.89,2.52,2.841])pillar(0,h,0,.061,.097,gold,8);
        for(const s of [-1,1]){
          tri([0,2.75,0],[.145*s,3.186,0],[0,3.764,0],s>0?0x568fc9:0xc3f9ff,1,1);
          line([0,3.764,0],[.145*s,3.186,0],.014,cream,1);
          line([0,2.751,0],[s*.194,3.02,0],.031,lit);
        }
        gem(0,2.9,-.073,.078,0x61efff);
      });
    }
  });
}

// The legs, helmet and upper shell move as
// rigid groups without rebuilding or re-uploading a single vertex.
export function sentryParts(b,side,rank='marine'){
  const parts={};
  const overlook=rank==='warden';
  const commander=rank==='marshal';
  sentinel(b,0,0,commander?-1:side,overlook||commander,parts,rank);
  if(overlook){
    // Pitch the helmet, crest and eye lights as one around the neck.
    const c=cos(.49),s=sin(.49),pivot=2.29;
    for(const mesh of Object.values(parts.helm))for(let i=0;i<mesh.length;i+=10){
      const y=mesh[i+1]-pivot,z=mesh[i+2];
      mesh[i+1]=pivot+c*y+s*z;
      mesh[i+2]=c*z-s*y;
    }
  }
  parts.arms=b.finish();
  if(commander)dress(parts);
  return parts;
}

export function posture([,x,z,base,rank,height],time,cam,index){
  if(rank==='marshal')return marshalPose(time);
  const phase=1.975*index+z*.31, t=time*(.91+.07*Math.sin(phase));
  if(rank==='warden'){
    const turn=base+.024*sin(.73*t+phase),y=height+.012*sin(t*1.44+phase);
    return {legs:[x,height,z,base],coat:[x,y,z,turn],arms:[x,y,z,turn],
      helm:[x,y,z,turn+.16*sin(t*.39+phase)]};
  }
  const bearing=Math.atan2(x-cam.x,z-cam.z)-base;
  const facing=Math.atan2(sin(bearing),cos(bearing));
  const attention=Math.max(0,1-Math.hypot(x-cam.x,z-cam.z)/7)*Math.max(0,cos(facing*.7));
  const sway=.052*sin(t*.84+phase)+.028*sin(t*.42+phase);
  const turn=base+(index%2?-.094:.112)+sway;
  const scan=.205*sin(t*.59+phase)+.11*sin(t*.29+phase);
  const yaw=turn+scan*(1-attention)+Math.min(.59,Math.max(-.59,facing))*attention;
  const y=(z>24?4.5:0), dy=.017*sin(1.63*t+phase);
  return {legs:[x,y,z,base],coat:[x,y+dy,z,turn],arms:[x,y+dy,z,turn],helm:[x,y+dy,z,yaw]};
}
