// Original figures modelled in metres. Each armour shell is made
// from rings with varying oval cross-sections, giving a bevel at every rim.
const {PI,cos,sin}=Math;
const gold=0xe69a39,lit=0xffdb76,dark=0x141729,iron=0x262735,ruby=0xb51022,cream=0xfffbe1;
export function sentinel(b,x,z,sign,custodes=false,rig,rank='marine'){
  const {at,quad,tri,box,face,pillar,line,disc,glimmer}=b;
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
  at(x,custodes?.045:.018,z,custodes?sign*.09:0,()=>{
    disc(0,.003,0,.76,0x201c29,0,false,0,22);
    if(custodes){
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
    const helm=!custodes&&rank==='sergeant'?ruby:metal;
    pillar(0,2.21,0,.25,.224,dark);
    shell(0,2.246,-.055,.231,.247,[[0,.88],[.094,.987,helm],[.17,.99,dark],[.19,1.06,trim],[.275,.96,helm],[.357,.752,helm],[custodes?.59:.395,custodes?.43:.37,helm],[custodes?.69:.4,0,helm]],striped?24:12,striped);
    for(const s of [-1,1]){
      line([s*.026,2.354,-.312],[s*.157,2.39,-.258],.022,custodes?0x76fcff:0xff3524,1);
      line([s*.017,2.405,-.315],[s*.161,2.44,-.272],.024,custodes?lit:helm);
      box(s*.216,2.267,-.045,.081,.18,.14,helm);
      tri([s*.163,2.34,-.26],[s*.009,2.349,-.339],[s*.111,2.182,-.278],custodes?lit:helm,1.08);
      glimmer(s*.084,2.374,-.335,.096,custodes?0x1bcfff:0xff1507,.82);
    }
    if(custodes){
      line([0,2.18,-.296],[0,2.736,-.203],.038,lit);
      gem(0,2.544,-.293,.048,0x21b3ef);
      pillar(0,2.848,-.053,.077,.129,gold);
      shell(0,2.94,0,.153,.133,[[0,.54],[.14,1.08,0xe21731],[.245,.88,ruby,.146],[.27,.48,0xff343a,.303],[.19,.93,ruby,.403],[-.14,.77,0x970925,.457],[-.41,.17,0x6c1121,.529]]);
    }else{
      for(let i=-2;i<=2;i++)box(i*.029,2.22,-.338,.015,.096,.039,dark);
      if(!striped){
        box(0,2.478,-.283,.052,.09,.029,gold);
        box(0,2.617,0,.068,.038,.252,helm);
      }
    }
    if(rig)rig.helm=b.finish();
    // A single sculpted, non-interactive stage prop. Its diagonal, red
    // lacquer and brass star make the pose readable from the stairs.
    if(!custodes){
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
        if(!custodes&&s>0)omega(0,0,-.389,.122);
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
    if(custodes){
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
  sentinel(b,0,0,side,false,parts,rank);
  parts.arms=b.finish();
  return parts;
}

export function posture([,x,z,base],time,cam,index){
  const phase=1.975*index+z*.31, t=time*(.91+.07*Math.sin(phase));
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
