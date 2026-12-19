// The sea court opens onto a narrow landing pier. In this local frame
// +d points along the keel and u is transverse. The ship stays moored.
const {PI,sin,cos,abs,min,max}=Math;
export const dock={axis:11.32,start:5.49,ramp:13,hatch:18,deck:1.55,bridge:27.92};
export const keelZ=-4-dock.axis;
export const shipHeight=d=>dock.deck*min(1,max(0,(d-dock.ramp)/(dock.hatch-dock.ramp)));
export function gangway(u,d){
  if(d<dock.start||d>dock.bridge)return false;
  const w=d<12.56?1.46:d<18.74?1.05:d<25.21?1.36:d<26?1.08:.61;
  return abs(u)<w;
}

const coal=0x101e31,slate=0x334963,steel=0x708fa4,frost=0xc3daeb,blue=0x2459b9,
  lapis=0x10346b,sky=0x518ce0,brass=0xb86b29,gold=0xffbe54,lemon=0xffea97,
  red=0xa8112a,ice=0x72f4ff,ember=0xff472c,white=0xf8fcff;
const tau=PI*2;
const pods=[[4.75,3.23,17.59,1.47],[3.42,5.37,19.33,.76]];
export const engines=[-1,1].flatMap(side=>pods.map(([x,y,d,r],i)=>({
  x:-d,y,z:keelZ+side*x,r,side,upper:!!i
})));

// Integrate a gentle run-up rather than multiplying the time by a changing
// speed. Opposing rotors keep spinning in one direction through the surge.
export function spool(t,{side,upper}){
  const a=t*.93+(upper?.58:0);
  const power=.5-.5*cos(a);
  const angle=side*((upper?3.87:2.76)*t-1.77*sin(a)+(upper?1.23:0));
  return {angle,power};
}
export function impeller(b,r){
  const {at,quad,tri,ring,disc}=b;
  // The shaft runs along world X. Rotate each swept, folded blade around it.
  at(0,0,0,-PI/2,()=>{
    const p=(a,k,d)=>[r*k*cos(a),r*k*sin(a),r*d];
    for(let i=0;i<15;i++){
      const a=i*tau/15;
      const tip=p(a,.703,-.025),root=p(a+.39,.225,-.074);
      const ridge=p(a+.153,.689,-.062),hub=p(a+.565,.225,-.102);
      quad(root,tip,ridge,hub,i%3?0x3175b8:0x89dcff,0,1);
      quad(hub,ridge,p(a+.32,.69,.022),p(a+.699,.222,-.032),lapis,0,1);
      tri(tip,ridge,p(a+.29,.452,-.048),i%3?sky:ice,1,1);
    }
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      for(let j=0;j<5;j++){
        const l=a+.126*j,h=l+.13;
        quad(p(l,.68,-.084),p(h,.68,-.084),p(h,.724,-.084),p(l,.724,-.084),ice,0,1,1.55);
      }
    }
    disc(0,0,-.13*r,.304*r,coal,0,true,1,20);
    ring(0,0,-.14*r,.277*r,.026*r,ice,true,1,22);
    disc(0,0,-.156*r,.208*r,0x148fff,0,true,1,18);
    disc(0,0,-.167*r,.119*r,white,0,true,1,16);
  });
  return b.finish();
}

// Additive exhaust, cooling jets, running lights and spill over the deck.
// All positions are relative to the moored hull, outside the boarding lane.
export function ignition(b,t){
  const {glimmer,beam}=b;
  for(const e of engines){
    const {x,y,z,r}=e,{power,angle}=spool(t,e);
    const heat=.34+.65*power+.053*sin(t*18+y);
    glimmer(x+.29*r,y,z,1.65*r,0x168cff,.34+heat*.44);
    glimmer(x+.35*r,y,z,.68*r,0x8eeaff,.48+.57*heat);
    const len=r*(.48+1.45*heat);
    for(let j=1;j<=4;j++){
      const u=j/5;
      glimmer(x+.17*r+u*len,y,z,r*(.63-.32*u),0x43b6ff,(1-u)*heat*.72);
    }
    const p=(a,u,v)=>[x+r*.132+len*v,y+r*u*cos(a),z+r*u*sin(a)];
    for(let j=0;j<12;j++){
      const a=j*tau/12+angle,h=a+.37;
      const f=.56+.265*sin(t*8+j*2.71);
      beam(p(a,.32,0),p(h,.32,0),p(h+.15,.152,f),p(a+.15,.152,f),0x258bff,.63*heat);
      if(j%3===0){
        const d=(t*1.73+j*.21)%1;
        glimmer(...p(a,.55-.23*d,d),r*.081,ice,(1-d)*heat);
      }
    }
    if(!e.upper){
      glimmer(x+.54,.16,z-.98*e.side,2.31,0x1176ff,.47*heat);
      const blink=(.5+.5*cos(3.53*t+e.side))**14;
      glimmer(-16.7,3.398,keelZ+10.49*e.side,1.89,e.side>0?ice:ember,blink*1.73);
      for(let j=0;j<7;j++){
        const d=13.06+j*.75,flash=(.5+.5*cos(t*4.2-j*.95))**5;
        glimmer(-d,shipHeight(d)+.092,keelZ+1.32*e.side,.46,ice,.72*flash);
      }
    }
  }
  return b.finish();
}
export function mooredShip(b){
  const {at,box,quad,tri,pillar,ring,disc,line,glimmer,floor,face}=b;
  at(0,0,dock.axis,PI/2,()=>{
    // Main pier and runner. Warm lights mark the pier, cool lights mark
    // the edges of the rising ramp.
    box(0,-.79,11.9,4.09,.777,3.82,slate,1);
    for(let i=0;i<7;i++){
      const d=10.63+i*.393;
      floor(0,.015,d,3.76,.373,i%2?slate:steel,0,0,.71);
    }
    for(let i=0;i<17;i++){
      const d=7.21+i*.345;
      floor(0,.044,d,1.83,.339,lapis);
      for(const s of [-1,1])floor(s*.837,.048,d,.044,.349,gold,0,1);
    }
    for(const s of [-1,1]){
      for(const d of [9.93,12.86]){
        pillar(s*1.86,-3.4,d,.23,4.21,slate,8);
        pillar(s*1.86,.73,d,.21,.11,brass);
        pillar(s*1.86,.85,d,.13,.21,lemon,6,.13,0,1);
        glimmer(s*1.86,.975,d,.72,gold,.64);
      }
      for(const y of [.32,.71])line([s*1.86,y,9.93],[s*1.86,y,12.86],.036,gold);
      for(let i=0;i<3;i++){
        const d=7.52+1.49*i;
        line([0,.067,d+.38],[s*.37,.067,d],.037,lemon,1);
      }
    }
    const point=(x,d,h=0)=>[x,shipHeight(d)+h,d];
    for(let i=0;i<20;i++){
      const d=dock.ramp+i*.25;
      quad(point(-1.58,d),point(1.58,d),point(1.58,d+.25),point(-1.58,d+.25),i%2?slate:steel,0,0,i%2?.97:.72);
      line(point(-1.24,d,.013),point(1.24,d,.013),.014,coal);
      for(const s of [-1,1]){
        if(i%3!==0)line(point(s*1.34,d,.024),point(s*1.34,d+.24,.024),.031,ice,1);
        if(i%5===0)line(point(s*1.53,d),point(s*1.53,d,.76),.047,steel);
      }
    }
    for(const s of [-1,1]){
      for(const y of [-.128,.76])line(point(s*1.53,13,y),point(s*1.53,18,y),y<0?.14:.053,y<0?coal:gold);
      line(point(s*1.53,13,.75),point(s*1.53,18,.75),.019,lemon,1);
    }
    // Twin swept gull wings. Each outline is extruded and bevelled, with
    // a stripe along the leading edge, tip lights and a high vertical fin.
    function plate(points,offset,base,edge,top){
      const other=points.map(p=>p.map((n,i)=>n+offset[i]));
      for(let i=1;i<points.length-1;i++){
        tri(points[0],points[i],points[i+1],base);
        tri(other[0],other[i],other[i+1],top);
      }
      points.forEach((p,i)=>{
        const j=(i+1)%points.length;
        quad(p,points[j],other[j],other[i],edge);
      });
    }
    for(const s of [-1,1]){
      const L=(x,y,d)=>[s*x,y,d];
      plate([L(2.34,3.62,19.87),L(6.05,3.45,18.56),L(10.59,2.89,16.97),
        L(10.59,2.89,19.56),L(6.05,3.45,24.23),L(2.34,3.62,26.58)],[0,.68,0],lapis,blue,sky);
      line(L(5.65,3.46,18.63),L(10.59,2.91,16.91),.107,gold);
      line(L(5.65,3.98,18.63),L(10.59,3.42,16.91),.072,sky);
      for(const x of [7.33,7.74])line(L(x,3.28,18.02-(x-7.33)*.34),L(x,3.86,18.02-(x-7.33)*.34),.126,white);
      plate([L(9.91,3.15,17.1),L(10.67,4.88,16.43),L(10.67,4.88,17.28),L(10.34,3.15,19.02)],
        [s*.18,0,0],blue,gold,lapis);
      glimmer(...L(10.49,3.37,16.83),.86,s>0?ice:ember,1);
      box(s*10.42,3.14,16.89,.41,.16,.23,s>0?ice:ember,0,1);
      plate([L(1.72,5.38,24.59),L(2.64,8.49,20.07),L(2.64,8.49,18.37),L(1.72,5.38,18.78)],
        [s*.37,0,0],lapis,blue,sky);
      line(L(1.9,5.49,18.67),L(2.84,8.54,18.35),.106,gold);
      line(L(2.9,8.5,18.4),L(2.9,8.5,20.1),.092,white);
      line(L(2.47,7.45,18.28),L(2.47,7.45,22.07),.115,white);
      // Concentric ceramic rings and recessed illuminated turbine vanes.
      for(const [x,y,z,r] of pods){
        const P=(a,k,d)=>L(x+cos(a)*k*r,y+sin(a)*k*r,z+d);
        const bands=[[0,.77],[.11,.94,gold],[.35,1,slate],[.75,1.06,blue],[1.15,1.08,sky],[1.32,1.08,frost],
          [2.49,1.02,blue],[2.78,1.08,gold],[3.3,1.07,lapis],[5.9,.9,blue],[6.1,.79,steel],[6.44,.71,coal]];
        for(let i=0;i<24;i++){
          const a=i*tau/24,h=a+tau/24;
          for(let j=1;j<bands.length;j++){
            const [d0,k]=bands[j-1],[d1,q,c]=bands[j];
            quad(P(a,k,d0),P(h,k,d0),P(h,q,d1),P(a,q,d1),c,0,0,.87+.24*sin(a));
          }
        }
        disc(s*x,y,z+.089,r*.82,coal,0,true,0,32);
        disc(s*x,y,z+6.42,r*.71,steel,0,true,0,32);
        ring(s*x,y,z,.736*r,.024*r,ice,true,1,32);
        ring(s*x,y,z-.034,.787*r,.048*r,coal,true,0,32);
        // The fixed collar frames the independently spinning vanes.
        for(let i=0;i<12;i++){
          const a=tau*i/12;
          quad(P(a,.795,-.088),P(a+.33,.795,-.088),P(a+.31,.934,.061),P(a+.02,.934,.061),i%2?frost:steel);
        }
        for(let i=0;i<6;i++){
          const a=tau*i/6;
          line(P(a,.85,0),P(a,.94,-.03),.057,frost);
        }
      }
      // Landing skids, pad and armoured sidewalls.
      for(const d of [19.8,26.2]){
        box(s*2.2,.026,d,1,.21,2.51,coal);
        box(s*2.2,.206,d,.89,.15,1.99,steel);
        for(const k of [-1,1])line(L(2.25,.29,d+.61*k),L(2.38,1.99,d-.37*k),.14,slate);
      }
      box(s*2.83,1.44,23.78,.81,3.82,11.58,blue);
      box(s*2.5,1.45,18.27,1.83,3.99,.72,lapis);
      box(s*2.52,1.82,17.83,1.31,3.08,.26,blue);
      box(s*2.52,1.99,17.68,1.18,.23,.07,white);
      box(s*2.52,4.43,17.68,1.18,.19,.07,gold);
      for(let j=0;j<6;j++)box(s*2.54,2.42+j*.15,17.66,.82,.078,.085,coal);
      for(let j=0;j<3;j++)box(s*2.54,3.76+j*.18,17.665,.61,.071,.069,j===0?lemon:ice,0,1);
      for(let j=0;j<7;j++){
        box(s*3.33,1.78,19.43+j*1.45,.21,2.87,1.28,j%2?blue:lapis);
        box(s*3.47,3.62,19.43+j*1.45,.18,.62,.94,ice,0,1);
      }
      box(s*1.64,1.55,17.79,.21,3.05,.26,brass);
      box(s*1.61,1.61,17.63,.064,2.86,.07,lemon,0,1);
      glimmer(s*1.57,3.94,17.41,1.29,0xffad4b,.64);
    }
    box(0,-.47,23.26,8.65,.46,14.81,coal);
    for(const s of [-1,1])line([3.98*s,0,16],[3.98*s,0,30.68],.066,ice,1);
    box(0,1.04,23.86,5.96,.505,11.76,lapis);
    box(0,4.67,23.33,5.79,.79,10.82,coal);
    box(0,5.33,23.2,5.6,.43,10.88,blue);
    box(0,5.74,22.91,4.67,.36,9.79,lapis);
    box(0,4.63,17.99,4.82,.99,.47,blue);
    box(0,4.59,17.62,3.37,.083,.11,white,0,1);
    box(0,5.55,17.7,4.34,.099,.17,gold);
    // A winged compass rose carries the castle colours above the hatch.
    disc(0,5.37,17.59,.91,lapis,0,true,0,24);
    ring(0,5.37,17.56,.87,.052,gold,true,0,28);
    for(let i=0;i<8;i++){
      const pt=(j,r)=>[r*sin(j*PI/4),5.37+r*cos(j*PI/4),17.51];
      tri(pt(i,i%2?.46:.77),pt(i-.5,.2),pt(i+.5,.2),i%2?white:lemon,1,1);
    }
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const h=5.66-i*.207;
      tri([s*.76,h,17.55],[s*(2.73-i*.36),h+.25,17.55],[s*1.01,h-.15,17.55],i%2?gold:lemon,1,1);
    }

    // Pressurised gallery, individual jump seats, ceiling ribs and running lights.
    for(let j=0;j<25;j++){
      const d=18.227+j*.454;
      floor(0,1.55,d,5.09,.437,j%2?slate:0x27364f);
      for(const s of [-1,1]){
        floor(s*1.03,1.568,d,.064,.44,gold,0,1);
        if(j%3===0)floor(s*.82,1.571,d,.084,.25,ice,0,1);
      }
    }
    for(let j=0;j<5;j++){
      const d=18.82+j*1.73;
      box(0,4.43,d,4.86,.28,.25,steel);
      box(0,4.399,d,1.27,.046,.186,white,0,1);
      glimmer(0,4.31,d,1.53,ice,.24);
      for(const s of [-1,1]){
        box(s*2.36,1.55,d,.23,3.04,.25,slate);
        line([s*2.32,3.98,d],[s*1.86,4.49,d],.112,steel);
        box(s*2.21,2.7,d,.062,.63,.15,ice,0,1);
        if(j===4)continue;
        at(s*2.11,1.55,d+.85,s*PI/2,()=>{
          box(0,0,0,1.01,.42,.53,coal);
          box(0,.42,-.11,1.07,.166,.72,red);
          box(0,.52,.085,1.07,1.22,.184,lapis);
          box(0,.703,-.027,.72,.82,.17,0x8c293a);
          for(const k of [-1,1])line([k*.33,1.61,-.099],[k*.13,.64,-.142],.049,coal);
          box(0,1.63,.04,.72,.34,.34,steel);
          for(let i=-2;i<=2;i++)box(i*.163,2.41,.19,.113,.063,.077,i===-2?ember:lemon,0,1);
          box(0,2.065,.19,1.24,.125,.135,brass);
        });
      }
    }
    // Twin lookout chairs and a panoramic forward window above the ocean.
    for(const s of [-1,1]){
      box(1.39*s,1.56,26.8,.66,.47,.68,slate);
      box(1.39*s,1.97,26.8,.91,.23,.85,red);
      box(1.39*s,2.07,26.47,.91,1.14,.26,slate);
      box(1.39*s,2.34,26.31,.61,.43,.106,coal);
      for(let j=0;j<3;j++)box(1.39*s,2.42+.096*j,26.25,.43-.09*j,.032,.036,j===2?gold:ice,0,1);
      box(1.39*s,3.16,26.48,.66,.35,.31,lapis);
      box(1.38*s,1.55,28.97,2.34,1.07,1.19,coal);
      box(1.38*s,2.56,28.97,2.3,.11,1.16,slate);
      for(let j=0;j<8;j++)floor(s*(.46+j*.252),2.68,28.64,.17,.23,j%3?ice:ember,0,1);
      line([s*2.39,2.59,29.44],[s*1.78,4.84,28.14],.098,slate);
      line([s*.89,2.59,29.44],[s*.71,4.84,28.14],.047,steel);
    }
    box(0,1.54,29.55,5.6,1.13,.39,blue);
    box(0,4.53,28.49,5.1,.38,.74,steel);
    disc(0,2.59,28.54,.51,coal,0,true,0,22);
    ring(0,2.59,28.51,.42,.019,ice,true,1,32);
    for(let i=0;i<4;i++)line([0,2.59,28.48],[.29*sin(i*PI/2),2.59+.29*cos(i*PI/2),28.48],.016,lemon,1);
  });
}
