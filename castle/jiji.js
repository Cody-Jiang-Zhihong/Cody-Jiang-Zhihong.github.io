import {nextFloor} from './lofts.js?v=upper1';
// JiJi travels on the same floor plan as the visitor. A spot a few steps
// ahead keeps him in view even when the visitor never looks down.
const {sin,cos,abs,atan2,hypot,min,max,PI}=Math;
const clamp=(v,a,b)=>max(a,min(v,b));
const angle=(a,b)=>atan2(sin(a-b),cos(a-b));
const ease=(t)=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

function beside(cam,aspect,near,segment){
  const portrait=aspect<1.05;
  const d=near?1.64:clamp((portrait?3.72:5.25)+3.7*(cam.pitch-.166),2.15,portrait?4.1:5.5);
  const offset=near?.14:min(2.25,d*min(.49,aspect*(portrait?.326:.47)))*(portrait?-1:1);
  const start=[cam.x,cam.z,cam.upper],c=cos(cam.yaw),s=sin(cam.yaw);
  // Narrow arches favour single file. Try the far side before shortening
  // the lead so he can keep running past a chair or a column.
  for(const distance of [d,d*.76,d*.48,1.05]){
    for(const side of [1,.55,-.76,0]){
      const x=side*offset*distance/d;
      const goal=[cam.x+c*x+s*distance,cam.z-s*x+c*distance,cam.upper];
      if((cam.z< -4)===(goal[1]< -4)&&segment(start,goal))return goal;
    }
  }
  for(const turn of [1.15,-1.15,2.1,-2.1,PI]){
    const goal=[cam.x+1.57*sin(cam.yaw+turn),cam.z+1.57*cos(cam.yaw+turn),cam.upper];
    if((cam.z< -4)===(goal[1]< -4)&&segment(start,goal))return goal;
  }
  return start;
}

export function createJiJi({segment,pathTo}){
  let route=[],anchor,until=0,close=false,aspect,rest=0;
  const cat={};
  function plan(cam,ratio,now){
    const goal=beside(cam,ratio,close,segment);
    const from=[cat.x,cat.z,cat.upper];
    route=segment(from,goal)?[goal]:pathTo(from,goal);
    // Sweep around the visitor on a U-turn instead of running through
    // their feet. In narrow doorways the collision-free route takes priority.
    if(route.length===1&&!!cam.upper===!!cat.upper){
      const dx=goal[0]-cat.x,dz=goal[1]-cat.z,len=hypot(dx,dz);
      const u=cam.x-cat.x,v=cam.z-cat.z;
      const f=u*dx+v*dz,det=u*dz-v*dx;
      if(f>0&&f<len*len&&abs(det)<len*.98){
        sweep: for(const radius of [1.54,1.26,1.02])for(const s of [det>0?-1:1,det>0?1:-1]){
          const mid=[cam.x+s*dz*radius/len,cam.z-s*dx*radius/len,cam.upper];
          if(!segment(from,mid))continue;
          if(segment(mid,goal)){route.unshift(mid);break sweep}
          // The reading desk and the guestbook can obstruct the far
          // half of the arc. Rejoin the aisle beyond the visitor.
          const exit=[cam.x+1.96*dx/len,cam.z+1.96*dz/len,cam.upper];
          if(radius>1.2&&segment(mid,exit)&&segment(exit,goal)){
            route.unshift(mid,exit);break sweep;
          }
        }
      }
    }
    cat.curl=ratio<1.05?-1:1;
    anchor={...cam};aspect=ratio;until=now+.103;
  }
  function place(cam,ratio){
    const [x,z]=beside(cam,ratio,false,segment);
    Object.assign(cat,{x,z,upper:cam.upper,yaw:atan2(cam.x-x,cam.z-z),speed:0,phase:0,curl:ratio<1.05?-1:1,sit:1,petTime:10});
    route=[];rest=2;anchor={...cam};aspect=ratio;until=0;close=false;
  }
  function call(cam,ratio,now){
    close=true;
    plan(cam,ratio,now);
  }
  function advance(cam,ratio,now,dt){
    cat.petTime+=dt;
    const shift=hypot(cam.x-anchor.x,cam.z-anchor.z);
    const turn=abs(angle(cam.yaw,anchor.yaw));
    if(now>=until&&(shift>.22||turn>.16||abs(ratio-aspect)>.06||!close&&abs(cam.pitch-anchor.pitch)>.12)){
      close=false;plan(cam,ratio,now);
    }
    // Substeps keep a fast chase on the stairs even on slow GPUs.
    while(dt>0){
      const h=min(dt,1/60);
      dt-=h;
      const next=route[0];
      let moving=false;
      if(next){
        const dx=next[0]-cat.x,dz=next[1]-cat.z,len=hypot(dx,dz);
        const turn=angle(atan2(dx,dz),cat.yaw);
        cat.yaw+=clamp(turn,-11.8*h,11.8*h);
        const desired=route.length>1?11.8:min(13.6,1.25+len*5.6);
        cat.speed+=clamp(desired*max(0,cos(turn))-cat.speed,-42*h,35*h);
        const step=min(len,cat.speed*h);
        if(len>.00001&&step>0){
          cat.x+=dx/len*step;
          const z=cat.z+dz/len*step;
          cat.upper=nextFloor(cat.upper,cat.z,cat.x,z);cat.z=z;
          cat.phase+=step*2*PI/(1.14+.126*cat.speed);
        }
        if(len-step<.00001)route.shift();
        moving=true;
      }else{
        cat.speed=max(0,cat.speed-46*h);
        const look=angle(atan2(cam.x-cat.x,cam.z-cat.z),cat.yaw);
        cat.yaw+=clamp(look,-7.4*h,7.4*h);
      }
      rest=moving?0:rest+h;
      cat.sit=clamp(cat.sit+(rest>.46?2.3:-6.6)*h,0,1);
    }
  }
  return {cat,place,advance,call,pet(){cat.petTime=0}};
}

// Curved surfaces share normals across their cross-sections. The eyes and
// nose also use this grid, with different materials in coat.js.
const FUR=-1,EAR=-2,IRIS=-3,NOSE=-4,HAIR=-5;
const pale=0xffefac,amber=0xffbd43;
const circles=new Map();
function circle(n){
  if(!circles.has(n))circles.set(n,Array.from({length:n+1},(_,i)=>{
    const theta=i/n*PI*2;
    return [sin(theta),cos(theta),i/n];
  }));
  return circles.get(n);
}
function surface(b,rows,material=FUR,loop=true,flip=false){
  const m=rows.length-1,n=rows[0].length-1;
  for(let i=0;i<=m;i++){
    const row=rows[i],above=rows[min(i+1,m)],below=rows[max(0,i-1)];
    for(let j=0;j<=n;j++){
      const l=row[j?j-1:loop?n-1:0],r=row[j<n?j+1:loop?1:n];
      const dx=r[0]-l[0],dy=r[1]-l[1],dz=r[2]-l[2];
      const a=above[j],c=below[j],x=a[0]-c[0],y=a[1]-c[1],z=a[2]-c[2];
      const nx=dy*z-dz*y,ny=dz*x-dx*z,nz=dx*y-dy*x;
      const k=(flip?-1:1)/max(1e-12,Math.sqrt(nx*nx+ny*ny+nz*nz));
      const v=row[j];
      v[8]=v[5]??1;
      v[5]=nx*k;v[6]=ny*k;v[7]=nz*k;
    }
    if(!i)continue;
    for(let j=0;j<n;j++){
      b.surface(below[j],material);b.surface(below[j+1],material);b.surface(row[j],material);
      b.surface(below[j+1],material);b.surface(row[j+1],material);b.surface(row[j],material);
    }
  }
}
const identity=(x,y,z)=>[x,y,z];
function rings(b,sections,n,transform=identity,material=FUR){
  const unit=circle(n);
  const rows=sections.map(([y,x,z,w,d,value=1],i)=>unit.map(([s,c,u])=>{
    const v=transform(x+w*s,y,z+d*c);
    v.push(u,i/(sections.length-1),value);return v;
  }));
  surface(b,rows,material);
}
// Parallel transport around a moving centreline keeps the tail and the
// outer ear folds smooth through tight bends.
function tube(b,spine,n,material=FUR,value=1){
  let ax=1,ay=0,az=0;
  const unit=circle(n),last=spine.length-1;
  const rows=spine.map(([x,y,z,r,shade=value],i)=>{
    const a=spine[max(0,i-1)],c=spine[min(last,i+1)];
    let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2];
    const k=1/(hypot(tx,ty,tz)||1);tx*=k;ty*=k;tz*=k;
    if(!i&&abs(tx)>.89){ax=0;ay=1}
    let bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax;
    const h=1/(hypot(bx,by,bz)||1);bx*=h;by*=h;bz*=h;
    ax=by*tz-bz*ty;ay=bz*tx-bx*tz;az=bx*ty-by*tx;
    return unit.map(([s,c,u])=>[x+r*(ax*c+bx*s),y+r*(ay*c+by*s),z+r*(az*c+bz*s),u,i/last,shade]);
  });
  surface(b,rows,material);
}

// Each cross-section runs between a point on the back and one on the
// underside. When seated, the belly settles between the thighs and the
// shoulder blades slope into the nape. Keep the paws on their own treads.
function torso(b,{sit,hips:h,shoulders:c,rear:r,front:f,cy,cz,t}){
  const rise=.005*sin(2.8*t);
  // Width, dorsal (y,z), ventral (y,z). The two profiles use the same
  // anatomical landmarks, so the chest never pinches as JiJi sits down.
  const profile=[
    [.008,h,r-.278,h-.01,r-.278],
    [.137,h+.112,r-.25,h-.126,r-.24],
    [.216,h+.198,r-.19,h-.201,r-.17],
    [.25,h+.241,r-.106,h-.224,r-.07],
    [.26,h+.26,r,h-.24,r+.03],
    [.25,mix(h,c,.31)+.256,mix(r,f,.31),mix(h,c,.31)-.265,mix(r,f,.31)],
    [.252+rise,mix(h,c,.58)+.248,mix(r,f,.58),mix(h,c,.58)-.277,mix(r,f,.58)],
    [.244+rise,mix(h,c,.82)+.242,mix(r,f,.82),mix(h,c,.82)-.247,mix(r,f,.82)],
    [.224,c+.233,f,c-.203,f+.127],
    [.2,mix(c,cy,.37)+.16,mix(f,cz,.32),mix(c,cy,.37)-.132,mix(f,cz,.33)+.152],
    [.18,mix(c,cy,.78)+.091,mix(f,cz,.67),mix(c,cy,.78)-.071,mix(f,cz,.75)+.143],
    [.132,cy+.059,cz-.023,cy-.018,cz+.102],
    [.012,cy+.081,cz+.03,cy+.076,cz+.042]
  ];
  if(sit>0){
    const seated=[
      [.008,h,r-.29,h-.01,r-.29],
      [.155,h+.127,r-.264,h-.142,r-.266],
      [.248,h+.21,r-.219,h-.212,r-.212],
      [.304,h+.279,r-.165,h-.235,r-.102],
      [.331,h+.342,r-.105,h-.235,r+.026],
      [.327,mix(h,c,.44)+.235,r-.038,h-.207,r+.16],
      [.297+rise,c+.086,r+.036,h-.092,r+.311],
      [.26+rise,c+.148,r+.10,c-.321,f+.097],
      [.234,c+.2,f-.185,c-.177,f+.169],
      [.207,mix(c,cy,.49)+.106,f-.137,c-.011,f+.201],
      [.186,cy+.031,cz-.168,cy-.156,cz+.127],
      [.14,cy+.072,cz-.107,cy-.039,cz+.088],
      [.012,cy+.081,cz-.008,cy+.076,cz+.008]
    ];
    for(let i=0;i<profile.length;i++)for(let j=0;j<5;j++){
      profile[i][j]=mix(profile[i][j],seated[i][j],sit);
    }
  }
  const unit=circle(24);
  const rows=profile.map(([width,by,bz,vy,vz],i)=>unit.map(([s,u,tex])=>{
    const k=(1-s)*.5;
    return [width*u,mix(by,vy,k),mix(bz,vz,k),tex,i/(profile.length-1),1-.37*min(0,s)**2];
  }));
  surface(b,rows);
}

function body(b,cat,level,pose){
  const {sit,run,phase,gallop,hips,shoulders,rear,front,affection,t}=pose;
  const tail=[];
  for(let i=0;i<=21;i++){
    // Sample closely at the end for a rounded tip rather than a cone.
    const f=i<20?i/20:i===20?.988:1;
    const swish=sin(2.38*t-2.8*f)*(.155+affection*.25)+.10*sin(phase)*run;
    const x=mix((.32+swish)*f*f,cat.curl*(.514+.136*swish)*sin(f*2.74),sit);
    const z=mix(rear-.17-.37*sin(f*3.33)-run*1.03*f,rear-.175-.211*sin(f*4.97)+f**3*.642+swish*f*f*.42,sit);
    const y=mix(hips+.034+(.86-.34*run)*sin(f*1.46)+.045*sin(phase-4*f)*run,
      .073+level(x,z)+.16*(1-f)**4+.045*f**4*(1+sin(2.54*t)),sit);
    tail.push([x,y,z,(.073-.024*f)*(i===21?.08:i===20?.78:1)]);
  }
  tube(b,tail,8);
  torso(b,pose);
  for(const s of [-1,1])for(const hind of [true,false]){
    const side=s*(hind?.164+.04*sit:.106);
    const root=hind?rear:front,high=hind?hips:shoulders;
    const trot=phase+(s===1?PI:0)+(hind?PI:0);
    const stride=phase+(s===1?.87:0)+(hind?2.74:0);
    const reach=mix(cos(trot),cos(stride),gallop)*run;
    const lift=mix(max(0,-sin(trot)),max(0,-sin(stride)),gallop)*run;
    const toe=root+.058+(hind?.19*sit:.11*sit)+(.203+gallop*.104)*reach;
    const floor=level(side,toe)+lift*(.126+.074*gallop);
    const joint=high*.54+floor*.46+.044*lift;
    const knee=root+.122*reach+(hind?.108:-.048+.113*sit);
    const ankle=toe-(hind?.098:.038);
    const y=max(floor+.094,high);
    if(hind){
      // A cat runs on its toes. Bend through the hock, then follow the
      // shin forward to the knee, with round sections across the bend.
      const thigh=mix(knee,root+.054,sit);
      const hock=mix(ankle-.047,root-.089,sit);
      const h=mix(floor,joint,.72);
      tube(b,[
        [side,floor+.034,toe-.018,.044,.64],
        [side,floor+.066,toe-.049,.062,.82],
        [side,mix(floor,h,.69),mix(toe-.049,hock,.69),.06+.014*sit],
        [side,h,hock,.063+.027*sit],
        [side,mix(h,joint+.05,.34),mix(hock,thigh,.16),.066+.04*sit],
        [side,mix(h,joint+.05,.79),mix(hock,thigh,.62),.096+.033*sit],
        [side,joint+.056,thigh-.015,.122+.023*sit],
        [side*.89,mix(joint,y,.74)+.038,thigh,.135+.019*sit],
        [side*.79,y+.023,mix(thigh,root,.61),.146],
        [side*.61,y+.125,root,.108],
        [side*.38,y+.151,root,.029]
      ],12);
    }else{
      rings(b,[
        [floor+.034,side,toe-.02,.056,.052,.61],
        [floor+.09,side,ankle,.064,.063,.82],
        [mix(floor,joint,.72),side,knee*.39+ankle*.61,.062,.065],
        [joint,side*1.08,knee,.081,.093],
        [mix(joint,y,.51),side*1.12,root+.054*reach,.098,.116],
        [y,side,root,.102,.115],
        [y+.083,side*.7,root,.061,.062]
      ],10);
    }
    // Flatten each paw underneath and round its leading edge over the toes.
    rings(b,[
      [floor+.002,side,toe,.063,.085,.49],
      [floor+.024,side,toe+.011,.079,.104,.78],
      [floor+.054,side,toe+.013,.079,.102],
      [floor+.09,side,toe,.061,.076],
      [floor+.111,side,toe-.023,.026,.036]
    ],10);
  }
}

// Horizontal sections from chin to crown. The muzzle projects forward
// while the cheek line narrows below the eyes.
const skull=[
  [-.189,.024,.133,.038,.014],[-.179,.077,.084,.099,.02],
  [-.16,.122,.05,.153,.029],[-.134,.162,.026,.179,.042],
  [-.108,.198,.009,.194,.041],[-.087,.218,.001,.201,.053],
  [-.064,.234,-.003,.207,.055],[-.04,.245,-.006,.211,.039],
  [-.014,.25,-.007,.215,.024],[.014,.249,-.007,.216,.018],
  [.041,.245,-.009,.219,.009],[.065,.237,-.01,.222,.007],
  [.086,.23,-.012,.221,.006],[.109,.22,-.014,.214,.004],
  [.135,.203,-.019,.2,.002],[.159,.174,-.022,.178,0],
  [.181,.14,-.022,.146,0],[.198,.091,-.021,.1,0],
  [.207,.042,-.021,.045,0],[.209,.001,-.021,.001,0]
];
function faceZ(x,y,z,r,c,muzzle){
  const u=abs(x);
  const sq=v=>v*v;
  const hollow=Math.exp(-sq((u-.1)/.067)-sq((y-.012)/.049));
  const bridge=Math.exp(-sq(u/.061));
  const pad=Math.exp(-sq((u-.053)/.045)-sq((y+.104)/.045));
  return z+r*c+c*(muzzle*bridge-.015*hollow+.035*pad);
}
function cheek(x,y){
  let i=1;
  while(i<skull.length-1&&skull[i][0]<y)i++;
  const a=skull[i-1],b=skull[i],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
  const radius=mix(a[1],b[1],t);
  return faceZ(x,y,mix(a[2],b[2],t),mix(a[3],b[3],t),
    Math.sqrt(max(0,1-(x/radius)**2)),mix(a[4],b[4],t));
}
function headMesh(b,head,close){
  const unit=circle(close?48:32);
  const rows=skull.map(([y,rx,z,r,muzzle],i)=>unit.map(([s,c,u])=>{
    const x=s*rx,f=c>0?faceZ(x,y,z,r,c,muzzle):z+r*c;
    const shadow=.61+.39*clamp((y+.19)*12,0,1);
    return [...head(x,y,f),u,i/(skull.length-1),shadow];
  }));
  surface(b,rows);
  // Charcoal nose leather, softly flared at the sides.
  rings(b,[
    [-.109,0,.251,.006,.007,.51],[-.103,0,.254,.02,.012,.68],
    [-.094,0,.255,.032,.017,.83],[-.083,0,.254,.037,.021,1.06],
    [-.073,0,.251,.032,.019,1.1],[-.067,0,.245,.018,.009,.97]
  ],14,head,NOSE);
  for(const s of [-1,1]){
    const mouth=[[0,-.107],[0,-.13],[.024,-.144],[.047,-.146],[.074,-.141],[.093,-.133]];
    tube(b,mouth.map(([x,y],i)=>[...head(s*x,y,cheek(x,y)+.0005),i===5?.0005:.002]),5,NOSE,.25);
    const line=[
      [s*.012,-.099,.267,.001],[s*.021,-.09,.27,.0047],
      [s*.029,-.085,.267,.0037],[s*.035,-.081,.259,.001]
    ];
    tube(b,line.map(([x,y,z,r])=>[...head(x,y,z),r]),5,NOSE,.12);
  }
}
function earMesh(b,head,s,t,affection){
  const twitch=max(0,cos(1.28*t+s*1.24))**12*sin(21*t+s);
  const spread=.041*twitch+.037*affection;
  const fold=.043*twitch-.048*affection;
  // A cupped pinna with a rounded tip, dark back and a rolled lip.
  function ear(u,v){
    const lead=v**1.6;
    const width=.089*(1-v)**.62+.006;
    const x=.139+.107*v+spread*lead+u*width;
    const y=.134+.185*v-(.04+.037*u)*(1-v)-(.018*abs(twitch)+.031*affection)*lead;
    const z=.018-.047*v+fold*lead+(.066*u*u+.008-.047*u)*(1-v**1.4);
    return head(x*s,y,z);
  }
  const shell=[],lining=[],rim=[];
  const n=10;
  for(let i=0;i<=n;i++){
    const v=i/n,front=[],back=[];
    for(let j=0;j<=n;j++){
      const u=2*j/n-1;
      const p=ear(u,v);
      const recess=(1-u*u)*(.115*(1-v)+.004);
      const delta=head(0,0,-recess);
      front.push([...p,j/n,v,.52+.39*u*u+.21*v]);
      back.push([p[0]+delta[0],p[1]+delta[1],p[2]+delta[2],j/n,v,1.02]);
    }
    shell.push(back);lining.push(front);
    const r=.014-.005*v;
    rim.unshift([...ear(-1,v),r]);rim.push([...ear(1,v),r]);
  }
  surface(b,shell,FUR,false,s>0);
  surface(b,lining,EAR,false,s<0);
  // Join the two edges over the tip.
  const bridge=[...ear(0,1),.009];
  tube(b,[...rim.slice(0,n+1).reverse(),bridge,...rim.slice(n+1).reverse()],6,FUR,.93);
}
function eyeMesh(b,head,s,open,pupil,gaze){
  const rows=[],upper=[],lower=[],fold=[];
  const cols=22,steps=7;
  for(let j=0;j<=steps;j++){
    const row=[];
    for(let i=0;i<=cols;i++){
      // Space samples by angle so the inner and outer corners curve
      // smoothly. Leave a sliver of height for a defined normal at each end.
      const theta=(i/cols-.5)*(PI-.04);
      const u=sin(theta),arc=cos(theta);
      const x=s*(.103+u*.056);
      const axis=.015+.004*u;
      const top=.05*arc*(1+.07*u),low=-.057*arc;
      const lid=.013*arc*arc;
      const dy=mix(lid,mix(low,top,j/steps),open);
      const y=axis+dy;
      const dome=max(0,arc*arc-(dy/.057)**2)*open;
      const z=cheek(x,y)+.004+.027*dome;
      const p=head(x,y,z);
      row.push([...p,u*s-gaze,(dy+.003*u)/.056,pupil]);
      if(j===steps){
        upper.push([...p,.004+.0031*arc]);
        const brow=y+.005+.006*arc;
        fold.push([...head(x,brow,cheek(x,brow)-.001),.002+.005*arc]);
      }
      if(j===0)lower.push([...p,.0034+.0024*arc]);
    }
    rows.push(row);
  }
  if(open>.035)surface(b,rows,IRIS,false,s<0);
  tube(b,upper,5,FUR,.26);
  tube(b,lower,5,FUR,.58);
  tube(b,fold,5,FUR,.87);
}
function whiskers(b,head,s,t,close){
  // Dark tapered vibrissae catch a thread of light at a glancing angle.
  const hair=(points,r,value)=>{
    const rows=points.map(([x,y,z],i)=>{
      const f=i/(points.length-1),k=r*(1-.97*f);
      return [-1,1].map(sign=>[...head(x*s,y+sign*k,z),f,sign,value*(1-.65*f)]);
    });
    surface(b,rows,HAIR,false);
  };
  for(let i=0;i<(close?6:4);i++){
    const points=[];
    const y=-.086-(i%3)*.012-(i>=3?.005:0);
    for(let j=0;j<=7;j++){
      const f=j/7;
      points.push([.051+.021*(i%2)+f*(.281-.013*i+.028*sin(i*4.3)),y+f*(.067-.017*i)-f*f*(.057+.011*i+.011*sin(t+i)),
        .208+f*.108-f*f*(.148+.027*i)]);
    }
    hair(points,.00119,.39);
  }
  if(close)for(let i=0;i<2;i++){
    hair([[.119,.086,.178],[.153,.113,.19],[.178+.03*i,.146,.177],[.228+.026*i,.168,.124]],.0012,.43);
  }
}

export function drawJiJi(b,cat,cam,t,ground,day=0){
  const {at,point,glimmer}=b;
  const {x,z,yaw,phase,petTime}=cat;
  const sit=ease(cat.sit),run=clamp(cat.speed*.26,0,1),gallop=clamp((cat.speed-3)/3,0,1);
  const affection=petTime<2.6?min(1,petTime*4,(2.6-petTime)*2):0;
  const breath=sin(2.8*t)*.009,hop=run*(.039+.044*gallop)*mix(sin(phase*2),sin(phase),gallop);
  const y=ground(x,z),distance=hypot(x-cam.x,z-cam.z);
  const look=atan2(cam.x-x,cam.z-z),close=distance<3;
  const stroke=(a,c,r,color)=>b.line(a,c,r,color,1);
  at(x,y,z,yaw,()=>{
    const level=(u,v)=>{
      const [wx,,wz]=point(u,0,v);
      return clamp(ground(wx,wz)-y,-.37,.37);
    };
    const grade=level(0,.39)-level(0,-.39);
    const hips=.505-.25*sit+hop-.4*grade;
    const shoulders=.523+.113*sit+breath-.041*run+hop*.69+.41*grade+.035*affection;
    const rear=-.333+.119*sit,front=.327-.208*sit;
    const tilt=.057*sin(1.52*t)+.28*affection*sin(4.06*petTime);
    const glance=run*max(0,sin(2.24*t))**6;
    const yawTo=clamp(angle(look,yaw),-1.23,1.23)*(1-run)+.063*sin(1.64*t)*sit-cat.curl*glance;
    const cx=sin(phase)*.018*run+.052*sin(petTime*4.5)*affection;
    const cy=shoulders+.295-.105*run+breath+.033*affection;
    const cz=front+.186-.099*sit+.13*run;
    const pitch=clamp(atan2(cam.y-y-cy,max(.12,distance-cz)),-.31,.78)*(1-run)+.185*affection-.03*run;
    const ct=cos(tilt),st=sin(tilt),cp=cos(pitch),sp=sin(pitch);
    function head(u,v,w){
      const d=v*ct+u*st;
      return [u*ct-v*st,d*cp+w*sp,w*cp-d*sp];
    }
    body(b,cat,level,{sit,run,phase,gallop,hips,shoulders,rear,front,affection,cy,cz,t});
    const blink=clamp((.997-cos(t*1.48+1.52))*28,0,1);
    const pupil=.658-.304*day+.025*sin(t*.92);
    at(cx,cy,cz,yawTo,()=>{
      headMesh(b,head,close);
      for(const s of [-1,1]){
        earMesh(b,head,s,t,affection);
        eyeMesh(b,head,s,blink*(1-ease(affection)),pupil,.033*sin(1.64*t));
        whiskers(b,head,s,t,close);
      }
    });
  });
  if(petTime<2.28){
    // A little heart traced in gilt, rising like the hall's candle sparks.
    at(x,y,z,look,()=>{
      const u=petTime/2.28,k=.009*min(1,u*9,(1-u)*4);
      const pin=a=>[.16*sin(4*u)+16*k*sin(a)**3,1.46+.76*u+k*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),0];
      for(let i=0;i<24;i++)stroke(pin(i*PI/12),pin((i+1)*PI/12),k*1.36,pale);
      glimmer(.16*sin(4*u),1.46+.76*u,0,.58,0xff8729,k*127);
      for(let i=0;i<8;i++)glimmer(.42*cos(2*i+u),1.29+u*(.54+i*.094),0,.13,amber,k*185);
    });
  }
  return b.finish();
}
