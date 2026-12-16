// JiJi travels on the same floor plan as the visitor. A spot a few steps
// ahead keeps him in view even when the visitor never looks down.
const {sin,cos,abs,atan2,hypot,min,max,PI}=Math;
const clamp=(v,a,b)=>max(a,min(v,b));
const angle=(a,b)=>atan2(sin(a-b),cos(a-b));
const ease=(t)=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

function beside(cam,aspect,near,segment){
  const portrait=aspect<1.05;
  const d=near?2.04:clamp((portrait?3.72:5.25)+3.7*(cam.pitch-.166),2.15,portrait?4.1:5.5);
  const offset=near?.34:min(2.25,d*min(.49,aspect*.47))*(portrait?-1:1);
  const start=[cam.x,cam.z],c=cos(cam.yaw),s=sin(cam.yaw);
  // Narrow arches favour single file. Try the far side before shortening
  // the lead so he can keep running past a chair or a column.
  for(const distance of [d,d*.76,d*.48,1.05]){
    for(const side of [1,.55,-.76,0]){
      const x=side*offset*distance/d;
      const goal=[cam.x+c*x+s*distance,cam.z-s*x+c*distance];
      if((cam.z< -4)===(goal[1]< -4)&&segment(start,goal))return goal;
    }
  }
  for(const turn of [1.15,-1.15,2.1,-2.1,PI]){
    const goal=[cam.x+1.57*sin(cam.yaw+turn),cam.z+1.57*cos(cam.yaw+turn)];
    if((cam.z< -4)===(goal[1]< -4)&&segment(start,goal))return goal;
  }
  return start;
}

export function createJiJi({segment,pathTo}){
  let route=[],anchor,until=0,close=false,aspect,rest=0;
  const cat={};
  function plan(cam,ratio,now){
    const goal=beside(cam,ratio,close,segment);
    const from=[cat.x,cat.z];
    route=segment(from,goal)?[goal]:pathTo(from,goal);
    // Sweep around the visitor on a U-turn instead of running through
    // their feet. In narrow doorways the collision-free route takes priority.
    if(route.length===1){
      const dx=goal[0]-cat.x,dz=goal[1]-cat.z,len=hypot(dx,dz);
      const u=cam.x-cat.x,v=cam.z-cat.z;
      const f=u*dx+v*dz,det=u*dz-v*dx;
      if(f>0&&f<len*len&&abs(det)<len*.98){
        for(const s of [det>0?-1:1,det>0?1:-1]){
          const mid=[cam.x+s*dz*1.46/len,cam.z-s*dx*1.46/len];
          if(segment(from,mid)&&segment(mid,goal)){route.unshift(mid);break}
        }
      }
    }
    cat.curl=ratio<1.05?-1:1;
    anchor={...cam};aspect=ratio;until=now+.103;
  }
  function place(cam,ratio){
    const [x,z]=beside(cam,ratio,false,segment);
    Object.assign(cat,{x,z,yaw:atan2(cam.x-x,cam.z-z),speed:0,phase:0,curl:ratio<1.05?-1:1,sit:1,petTime:10});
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
          cat.x+=dx/len*step;cat.z+=dz/len*step;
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

// Faceted ovals have a cool top light and a thin warm edge on the fur.
// Shared rings avoid evaluating the same sphere coordinates per frame.
const ovals=new Map();
function sphere(n){
  if(ovals.has(n))return ovals.get(n);
  const rows=[],h=Math.ceil(n*.6);
  for(let i=0;i<=h;i++){
    const a=PI*(i/h-.5);
    rows.push(Array.from({length:n},(_,j)=>{
      const b=PI*2*(j+.5)/n;
      return [sin(b)*cos(a),sin(a),cos(b)*cos(a)];
    }));
  }
  ovals.set(n,rows);
  return rows;
}

const dark=0x10131e,fur=0x1c2031,velvet=0x151825,slate=0x323957,
      amber=0xffbd43,pale=0xffefac,ink=0x060811;
const plain=(x,y,z)=>[x,y,z];
export function drawJiJi(b,cat,cam,t,ground){
  const {at,quad,tri,line,glimmer,point}=b;
  const {x,z,yaw,phase,petTime}=cat;
  const sit=ease(cat.sit),run=clamp(cat.speed*.26,0,1),gallop=clamp((cat.speed-3)/3,0,1);
  const affection=petTime<2.6?min(1,petTime*4,(2.6-petTime)*2):0;
  const breath=sin(3.4*t)*.012,hop=run*(.041+.045*gallop)*mix(sin(phase*2),sin(phase),gallop);
  const y=ground(x,z);
  const look=atan2(cam.x-x,cam.z-z);
  function oval(cx,cy,cz,rx,ry,rz,color,n=8,map=plain){
    const mesh=sphere(n);
    let prev;
    for(let i=0;i<mesh.length;i++){
      const row=mesh[i].map(([a,b,c])=>map(cx+a*rx,cy+b*ry,cz+c*rz));
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        const [u,v,w]=mesh[i][j];
        const light=.65+.39*v+.12*u+.18*w;
        const edge=max(0,abs(u)*.75+v*.5-.48);
        const s=light+edge*edge*4.35;
        if(i===1)tri(row[j],row[k],prev[k],color,s,1);
        else if(i===mesh.length-1)tri(prev[j],row[j],prev[k],color,s,1);
        else quad(row[j],row[k],prev[k],prev[j],color,0,1,s);
      }
      prev=row;
    }
  }
  const stroke=(a,c,r,color)=>line(a,c,r,color,1);
  at(x,y,z,yaw,()=>{
    const level=(u,v)=>{
      const [wx,,wz]=point(u,0,v);
      return clamp(ground(wx,wz)-y,-.37,.37);
    };
    const grade=level(0,.39)-level(0,-.39);
    const hips=.426-.201*sit+hop-.4*grade;
    const shoulders=.506+.12*sit+breath-.044*run+hop*.69+.41*grade+.042*affection;
    const rear=-.277+.143*sit,front=.284-.174*sit;
    // The tail trails a bound, stands upright at a trot and curls along
    // the floor once the haunches settle.
    let last=[0,hips+.054,rear-.1];
    for(let i=1;i<=17;i++){
      const f=i/17;
      const swish=sin(3*t-2.8*f)*(.16+affection*.26)+.13*sin(phase)*run;
      const p=[
        mix((.24+swish)*f*f,cat.curl*(.64+.11*swish)*sin(f*1.78),sit),
        mix(hips+.06+(.86-.49*run)*sin(f*1.82)+.079*sin(phase-4*f)*run,
          .078+.15*(1-f)**3+.11*f**5*(1+sin(2.2*t)),sit),
        mix(rear-.12-.41*sin(f*3.63)-run*.97*f,rear-.18-.25*sin(f*4.87)+f**3*.45+swish*f*f,sit)
      ];
      stroke(last,p,.055-.017*f,fur);
      if(i===17)oval(...p,.057,.053,.057,slate,6);
      last=p;
    }
    oval(0,hips,rear,.238+.027*sit,.237,.269,fur,10);
    oval(0,(hips+shoulders)*.5,.002,.203,.205+.068*sit,.348-.114*sit,velvet,10);
    oval(0,shoulders,front,.209,.251,.224,fur,10);
    for(const s of [-1,1]){
      for(const hind of [true,false]){
        const side=s*(hind?.166:.104);
        const root=hind?rear:front,high=hind?hips:shoulders;
        const trot=phase+(s===1?PI:0)+(hind?PI:0);
        const stride=phase+(s===1?.81:0)+(hind?2.57:0);
        const reach=mix(cos(trot),cos(stride),gallop)*run;
        const lift=mix(max(0,-sin(trot)),max(0,-sin(stride)),gallop)*run;
        const toe=root+.041+(hind?.14*sit:.018*sit)+(.22+gallop*.104)*reach;
        const foot=[side,.049+level(side,toe)+lift*(.147+.068*gallop),toe];
        const knee=[side,high*.55+foot[1]*.45+.042*lift,root+.129*reach+(hind?.112:-.065)];
        const ankle=[side,foot[1]+.085,foot[2]-(hind?.102:.044)];
        if(hind)oval(side,high-.024,root+.016,.113,.178,.146,fur);
        stroke([side,high,root],knee,hind?.073:.057,velvet);
        stroke(knee,ankle,.047,dark);
        stroke(ankle,foot,.041,fur);
        oval(...foot,.067,.053,.099,slate,7);
      }
    }
    // Vermilion collar and a swinging brass bell.
    const neck=front+.089,band=shoulders+.096;
    oval(0,band,neck,.226,.082,.221,0xfa3623,12);
    const pendant=[.033*run*sin(phase),band-.091,neck+.202+.018*sin(2*phase)*run];
    stroke([0,band,neck+.216],pendant,.009,amber);
    oval(...pendant,.047,.056,.019,amber,9);
    glimmer(pendant[0],pendant[1],pendant[2]+.031,.16,0xff962b,.83);
    const tilt=.078*sin(1.7*t)+.29*affection*sin(5.68*petTime);
    const pitch=clamp(atan2(cam.y-y-.83,hypot(x-cam.x,z-cam.z)),.043,.69)*(1-run)+.15*affection;
    const glance=run*max(0,sin(2.24*t))**6;
    const yawTo=clamp(angle(look,yaw),-1.23,1.23)*(1-run)+.112*sin(1.64*t)*sit-cat.curl*glance;
    const cx=sin(phase)*.023*run+.058*sin(petTime*4.5)*affection;
    const cy=shoulders+.295-.082*run+breath+.043*affection;
    const cz=neck+.118-.084*sit+.085*run;
    const ct=cos(tilt),st=sin(tilt),cp=cos(pitch),sp=sin(pitch);
    function head(u,v,w){
      const d=v*ct+u*st;
      return [u*ct-v*st,d*cp+w*sp,w*cp-d*sp];
    }
    at(cx,cy,cz,yawTo,()=>{
      const ball=(...args)=>oval(...args,head);
      const trace=(a,c,r,col)=>stroke(head(...a),head(...c),r,col);
      const plate=(a,c,d,col)=>tri(head(...a),head(...c),head(...d),col,1,1);
      ball(0,0,0,.313,.258,.255,fur,14);
      const blink=clamp((.995-cos(t*1.6+1.8))*34,0,1)*(1-affection);
      for(const s of [-1,1]){
        // Triangular pinnae with a second, recessed inner surface.
        const twitch=.055*max(0,cos(1.38*t+s*1.24))**12*sin(22*t);
        const tip=[s*(.256+twitch+.063*affection),.398-.061*affection,-.023];
        const a=[s*.051,.18,.11],c=[s*.292,.06,.079],d=[s*.208,.119,-.143];
        plate(a,c,tip,velvet);plate(tip,c,d,slate);plate(a,d,tip,dark);
        plate([s*.114,.177,.151],[s*.261,.117,.116],[.943*tip[0],tip[1]-.058,.035],0xa9585d);
        trace(c,tip,.008,0x787394);
        const u=.128*s;
        if(blink>.53){
          ball(u,.028,.229,.076,.087*blink,.042,0xd3b741,11);
          ball(u,.018,.24,.063,.067*blink,.035,0xffd746,10);
          ball(u,.025,.265,.03+.009*sit,.072*blink,.017,ink,9);
          ball(u+.017,.052,.281,.013,.016*blink,.006,0xffffff,6);
          ball(u-.023,.001,.278,.007,.008*blink,.005,pale,6);
        }else{
          trace([u-.059,.021,.252],[u,.045,.26],.008,0x978095);
          trace([u,.045,.26],[u+.059,.021,.252],.008,0x978095);
        }
        ball(s*.051,-.063,.217,.077,.061,.051,0x303145,8);
        trace([0,-.077,.274],[s*.039,-.093,.265],.004,ink);
        for(let i=0;i<3;i++)trace([s*.105,-.059-i*.022,.244],[s*(.398-.016*i),-.046-i*.066,.221],.0031,0xb6aec1);
      }
      plate([-.032,-.041,.274],[.032,-.041,.274],[0,-.075,.276],0xe78a82);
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
