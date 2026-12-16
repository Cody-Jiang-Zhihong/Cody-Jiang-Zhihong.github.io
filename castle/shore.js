import {mooredShip} from './airship.js?v=harbor1';
// Local coordinates face out to sea. The hinge line is z=0.
const {cos,sin,PI,abs,min,max}=Math,TAU=PI*2;
const white=0xffffff,rock=0x547087,deep=0x253b57,stone=0xa6b3bc,ink=0x12243a,
      brass=0xa07546,gold=0xffb957,light=0xffed9a,roof=0x29466d;

export function gateLeaves(b,open){
  const {at,box,quad,pillar,glimmer,ring}=b;
  at(0,0,-4,PI,()=>{
    for(const side of [-1,1])at(side*2.75,0,0,side*open*1.51,()=>{
      const centre=-side*1.375;
      box(centre,.012,0,2.75,6.72,.22,deep);
      for(const f of [-1,1]){
        const z=f*.115;
        quad([centre-1.375,6.69,z],[centre+1.375,6.69,z],[centre+1.375,.03,z],[centre-1.375,.03,z],white,8,0,1.14,side<0?0:.5,0,.5,1);
        for(const y of [.14,1.22,4.93,6.55]){
          box(centre,y,.136*f,2.74,.073,.064,brass);
          for(let i=0;i<5;i++)box(-side*(.29+.53*i),y+.01,.179*f,.063,.059,.047,gold);
        }
        box(-side*2.68,.04,.145*f,.053,6.63,.054,gold);
        ring(-side*2.32,2.14,.235*f,.168,.035,gold,true,0,14);
        box(-side*2.32,2.27,.178*f,.145,.124,.16,gold);
        glimmer(-side*2.59,3.1,.21*f,.87,0xffaf44,.57+.44*open,20);
      }
      for(const y of [.66,3.27,5.52])pillar(0,y,0,.129,.52,gold,8);
    });
  });
  return b.finish();
}

export function seaCourt(b,{arch,flag,paving,windowAt,column},hallHalfWidth){
  const {at,box,face,floor,pillar,ring,disc,line,tri,glimmer,quad}=b;
  let seed=107;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function lamp(x,z,y=0){
    pillar(x,y,z,.30,.7,rock,8,.22,1);
    pillar(x,y+.7,z,.29,.13,brass,8);
    pillar(x,y+.83,z,.155,.58,light,8,.21,0,1);
    for(let i=0;i<4;i++)at(x,y+.83,z,i*PI*.5,()=>line([0,0,.165],[0,.58,.23],.021,ink));
    pillar(x,y+1.38,z,.325,.28,deep,8,.064);
    pillar(x,y+1.64,z,.064,.14,gold,6,0);
    glimmer(x,y+1.09,z,1.63,0xff992d,.98,20);
  }
  function rail(x,z,len,h){
    box(x,0,z,len,.18,.37,rock,1);
    box(x,h,z,len,.14,.33,stone);
    box(x,h+.14,z,len,.038,.27,brass);
    const n=Math.round(len/.56);
    for(let i=0;i<n;i++)pillar(x+len*((i+.5)/n-.5),.18,z,.077,h-.18,deep,6,.056);
  }
  function tower(x,z,r,h,half=false){
    const course=(y,radius,height,col,top=radius,tile=0)=>
      pillar(x,y,z,radius,height,col,16,top,tile,0,half);
    course(-3,r,h+3,stone,r*.86,1);
    for(const y of [.43,h*.5,h-1,h-.31]){
      course(y,r*(1-.14*y/h),.27,rock,r*(1.07-.12*y/h));
      course(y+.27,r*(1.07-.12*y/h),.089,brass);
    }
    for(let i=0;i<12;i++)at(x,0,z,TAU*i/12,()=>{
      if(half&&i>=3&&i<=9)return;
      box(0,h-.45,r*.86,.63,1.05,.69,rock,1);
      if(i%2)for(const y of [3,h*.61]){
        face(0,y,r*(1.015-.14*y/h),.46,1.63,light,0,1);
        box(0,y+.78,r*(1.026-.14*y/h),.62,.09,.13,ink);
      }
    });
    course(h,r*.92,r*1.91,roof,.09,9);
    for(let i=0;i<5;i++)course(h+i*r*.36,r*(.97-i*.169),.073,brass);
    const mast=half?z+.08:z;
    pillar(x,h+r*1.9,mast,.08,2.07,gold,7,0);
    flag(x+.91,h+r*1.86+.67,mast,1.82,1.05);
  }
  // A walkable stone apron, bronze inlays, sea wall and paired garden beds.
  paving(21.4,18.5,0);box(0,-3,9.25,21.4,2.98,18.5,rock,1);
  for(const s of [-1,1]){
    floor(s*2.41,.024,9.25,.076,18.5,brass);
    floor(s*2.53,.022,9.25,.036,18.5,brass);
    if(s===1){
      at(10.52,0,4.68,PI/2,()=>rail(0,0,9.34,.94));
      at(10.52,0,15.83,PI/2,()=>rail(0,0,5.23,.94));
    }else at(s*10.52,0,9.25,PI/2,()=>rail(0,0,18.42,.94));
    // Separate the half-rounds from the gate wall by 4 cm.
    // The larger round towers stand beyond the side walls, including their flared stone bands.
    tower(s*9.12,.04,3.18,15.8,true);
    tower(s*(hallHalfWidth+3.08),-4.3,2.8,21);
    at(0,0,.15,PI,()=>{
      // Leave the full hinge sweep clear of the stone bases.
      column(s*3.57,-.5,6.8,0,.56);
      flag(s*4.66,3.44,-.35,1.96,6.45);
      windowAt(s*5.29,12.15,-.24,2.7,5.86);
    });
    for(let i=0;i<3;i++){
      if(s===1&&i===1)continue;
      const z=6.14+i*4.6;
      lamp(s*9.7,z);lamp(s*6.32,z);
      box(s*8,.01,z,2.7,.38,3.56,rock,1);
      box(s*8,.38,z,2.81,.126,3.72,stone);
      box(s*8,.51,z,2.61,.019,3.5,0x173b46);
      for(let k=0;k<88;k++){
        const x=s*(6.75+rand()*2.48),u=z+(rand()-.5)*3.38,h=.62+.51*rand();
        const end=[x+.17*(rand()-.5),h,u];
        tri([x-.088,.49,u],[x+.088,.49,u],end,rand()<.5?0x3a9477:0x1e625e,1);
        if(k%3===0){
          const col=[0xe897a9,0xffca89,0xbcbffe,0xefebce][k%4];
          for(let j=0;j<4;j++){
            const a=PI*.5*j;
            tri(end,[end[0]+.125*cos(a),h+.076,u+.125*sin(a)],[end[0]-.103*sin(a),h+.07,u+.103*cos(a)],col,1.35);
          }
          glimmer(end[0],h+.063,u,.16,col,.47,20);
        }
      }
    }
    lamp(s*3.61,3.75);
    for(const x of [4.1,8.35])lamp(s*x,18.24);
    if(s===1)continue;
    pillar(6.32*s,0,11.5,.075,7.34,brass,8);
    pillar(6.32*s,7.34,11.5,.155,.37,gold,6,0);
    flag(6.32*s,3,11.5,1.34,4.15);
  }
  mooredShip(b);
  at(0,0,.31,PI,()=>{
    arch(0,6.72,0,2.92,2.45,0,.31,6.72);
    disc(0,13.87,-.06,3.33,white,5,true,1);
    ring(0,13.87,-.09,3.34,.145,gold);
    for(let i=-8;i<=8;i++)box(i*1.69,20.68,-.16,1.09,1.49,.92,stone,1);
  });
  rail(0,18.32,21.23,.55);
  disc(0,.049,10.43,3.27,white,15,false);
  ring(0,.05,10.43,3.29,.036,gold,false);
  ring(0,.052,10.43,3.4,.018,brass,false);
  for(let i=0;i<84;i++)glimmer((rand()-.5)*21,.23+rand()*2.9,.68+rand()*16.32,.022+rand()*.032,0xfece62,.93,40);
  // Basalt stacks frame the channel. A white beacon overlooks the inlet.
  function reef(x,z,size,h){
    // Split basalt faces lean at different angles along the waterline.
    const peak=[x+size*(rand()-.5),h-2.9,z+size*(rand()-.5)];
    const base=[],edge=[];
    for(let k=0;k<7;k++){
      const a=k*TAU/7,r=size*(.79+.39*rand());
      base.push([x+sin(a)*r,-2.89,z+cos(a)*r]);
      edge.push([x+.67*sin(a)*r,h*(.43+.51*rand())-2.9,z+.68*cos(a)*r]);
    }
    for(let k=0;k<7;k++){
      const j=(k+1)%7;
      quad(base[k],base[j],edge[j],edge[k],deep,0,0,.52+.69*rand());
      tri(edge[k],edge[j],peak,rock,.59+.39*rand());
      line(base[k],base[j],.066,0x9fddd9);
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      if(s===1&&j===0)continue;
      const x=s*(16+j*11),z=[23,5,50,66][j];
      for(let i=0;i<18;i++){
        const a=i*2.39,r=.29*i,h=(6.3-j*.45)*(1-i/20)*(.44+rand());
        reef(x+cos(a)*r,z+sin(a)*r,1.16+rand()*1.19,h);
      }
    }
    for(let i=0;i<19;i++)reef(s*(10+i*2.24),55+rand()*6,1.44+rand()*2.5,rand()*3.6+.53);
  }
  const x=13.1,z=45;
  pillar(x,-2.88,z,3.68,3.82,rock,10,2.94,1);
  for(let j=0;j<20;j++)reef(x+cos(j*1.69)*3.23,z+sin(j*1.69)*3.23,1.04+rand()*1.21,.58+rand()*2.1);
  pillar(x,.87,z,3,.36,deep,12);
  for(let i=0;i<4;i++)pillar(x,1.22+i*1.74,z,1.27-.14*i,1.74,i%2?0xb6362e:0xe1dcc1,16,1.13-.14*i);
  pillar(x,8.12,z,1.22,.25,ink,14);
  pillar(x,8.37,z,.67,1.15,light,12,.67,0,1);
  for(let i=0;i<8;i++)at(x,0,z,i*PI/4,()=>pillar(0,8.37,.728,.052,1.18,deep,5));
  pillar(x,9.51,z,.98,.92,roof,12,.13);
  pillar(x,10.41,z,.079,.86,gold,6,0);
  glimmer(x,8.92,z,4.33,0xffbc61,.81);
}

export function seaLife(b,t,lightState,splash){
  const {at,box,tri,quad,glimmer,line,beam}=b;
  const night=1-lightState[0];
  at(0,0,-4,PI,()=>{
    const a=t*.54;
    const end=[13.1+32*cos(a),7.66,45+32*sin(a)];
    beam([13.1,9.47,45],[13.1,8.42,45],[end[0],end[1]-3,end[2]],[end[0],end[1]+3,end[2]],0xffe3a1,.29+night*.46);
    const lens=1.42+max(0,-sin(a))**18*4;
    glimmer(13.1,8.93,44.17,lens,0xffdd93,1.13);
    for(let j=0;j<12;j++){
      const p=j*.253+t;
      glimmer(13.12+.33*sin(p*8),-2.79,39.61-j*.48,.34+.22*sin(p*4),0xffe299,.63*night);
    }
    // A two-masted sailing boat on a gently rolling swell.
    at(20*sin(t*.042-.69),-2.24+.118*sin(t*1.88),39+.85*sin(.39*t),.14*sin(t*.49),()=>{
      box(0,0,0,5.04,.26,1.24,brass);
      line([-2.95,.17,-.62],[3.14,.17,-.62],.048,gold);
      line([-2.71,.2,0],[-1.15,6,0],.015,ink);
      line([3.2,.23,0],[1.15,4.4,0],.015,ink);
      line([-1.15,6.,0],[1.15,4.4,0],.016,ink);
      for(let i=0;i<7;i++)box(-1.5+.5*i,-.25,-.59,.11,.088,.03,light,0,1);
      for(let i=0;i<29;i++){
        const u=(i*.37+t*.47)%1;
        glimmer(2.35-5.1*u,-.454+.12*sin(t*5+i),-.59-.45*sin(PI*u),.24,0x84fbff,.53);
      }
      quad([-2.9,.16,-.6],[2.93,.16,-.6],[2.11,-.58,-.48],[-2.02,-.58,-.48],deep);
      for(const s of [-1,1]){
        const x=s*1.15,h=s>0?4.47:6.15;
        line([x,0,0],[x,h,0],.045,ink);
        const swing=.17*sin(t*2+s);
        for(let i=0;i<4;i++){
          const v=i/4,w=(i+1)/4;
          const p=(u,edge)=>[x+(1-u)*edge*1.92,.63+(h-.94)*u,-.29*sin(PI*u)+u*swing];
          quad(p(v,0),p(v,1),p(w,1),p(w,0),s>0?0xeea967:0xfff2cd,0,0,1.23);
        }
        tri([x,h,0],[x,h-.45,0],[x-1.03,h-.22+swing,0],0xd45336,1,1);
        glimmer(x,.49,-.26,.86,0xffb457,.94);
      }
    });
    // Gulls bank and glide before the next wing beat.
    for(let i=0;i<9;i++){
      const f=t*.213-i*.138;
      at(14*sin(f),5.7+1.74*sin(i*3+t*.41)+i*.46,26+7*cos(f)+sin(i*3.2)*2,.56*sin(f),()=>{
        const flap=sin(t*4.5+i)*(.47+.43*sin(.7*t+i));
        const col=night>.54?0xbbccdc:0x2b4258;
        for(const s of [-1,1]){
          const body=[0,0,.14],wrist=[s*.46,.21+.22*flap,.02];
          const tip=[s*.91,.024+flap*.64,-.22];
          tri(body,wrist,[s*.34,.083+.19*flap,-.17],col,.99,1);
          tri(wrist,tip,[s*.34,.083+.19*flap,-.17],col,.84,1);
        }
      });
    }
    if(night>.17){
      for(let i=0;i<3;i++){
        const p=(t*.119+i*.345)%1;
        if(p>.29)continue;
        for(let j=0;j<30;j++){
          const u=p-.0024*j;
          glimmer(-26+i*13+u*96,19+i*3-u*53,49,.23,0xffedd5,night*(1-j/30)*2.31);
        }
      }
    }
    // Leaping lights leave curved trails and concentric wakes on the sea.
    const elapsed=splash? t-splash.start:100;
    if(splash?.sky&&elapsed<9)constellation(b,splash,elapsed);
    const special=!splash?.sky&&elapsed>=0&&elapsed<5;
    const center=special?splash.x:5*sin(.4*t);
    for(let i=0;i<(special?8:3);i++){
      const u=((special?elapsed:t%12)-.255*i)/1.86;
      if(u<0||u>1.48)continue;
      const z=(special?splash.z:27)+i*.79;
      const span=special?6.18:4.4,base=center+i*.79-1.02;
      const blue=i%2===0?0x61fff7:0xffd670;
      for(let k=0;k<19;k++){
        const v=u-k*.014;
        if(v<0||v>1)continue;
        const x=base+span*(v-.5),y=-2.79+(special?7.28:3.7)*sin(PI*v);
        glimmer(x,y,z,k?.223:.77,blue,(1-k/19)*1.74);
        if(!k){
          const h=.43*cos(v*PI);
          tri([x-.18,y-h,z],[x+.16,y+h,z],[x-.12,y+.15,z],light,1,1);
          tri([x-.14,y-h,z],[x-.37,y-h-.16,z],[x-.26,y-h+.16,z],blue,1,1);
        }
      }
      const p=u%1;
      if(p<.46)for(let k=0;k<21;k++){
        const angle=k*2.4;
        glimmer(base+span*(u<1?-.5:.5)+cos(angle)*p*4,-2.71+sin(p*6.81)*abs(sin(angle*7)),z+sin(angle)*p*4,.17,blue,1.47*(1-p*2));
      }
    }
  });
  return b.finish();
}

// Draw JiJi in stars, from the ear tips to the hook of his tail.
function constellation(b,sky,time){
  const points=[[-2,1.2],[-2.2,3],[-1,2.34],[.08,2.34],[1.1,3],[1.18,1.29],[.72,.54],[.94,-.33],[.81,-1.82],[1.81,-1.89],[2.63,-1.34],[2.84,-.38],[2.27,.06],[2,-.34],[2.3,-.65]];
  const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14]];
  points.push([-1.52,.54],[-1.22,-.08],[-1.26,-1.82],[-.34,-1.82],[-.34,-.58],[-1.08,1.43],[.29,1.43],[-.39,1.01]);
  edges.push([0,15],[15,16],[16,17],[17,18],[18,19],[18,8],[15,6],[20,22],[21,22]);
  const fade=min(1,(9-time)*.62),drift=max(0,time-6)**2;
  const k=sky.size;
  b.at(sky.x,sky.y,sky.z,sky.yaw,()=>{
    const pts=points.map(([x,y],i)=>[k*(x+.22*drift*sin(i)),k*(y+.3*drift*cos(i*4)),0]);
    for(let i=0;i<edges.length;i++){
      const u=min(1,time*6.6-i);
      if(u<=0)break;
      const [a,c]=edges[i],p=pts[a],q=pts[c],end=p.map((v,j)=>v+(q[j]-v)*u);
      const color=i>20?gold:0xfff3cd;
      b.line(p,end,.016*k*fade,color,1);
      b.glimmer(...p,.36*k,color,2.32*fade);
      b.glimmer(...end,(u<1?.92:.28)*k,color,2.3*fade);
    }
  });
}
