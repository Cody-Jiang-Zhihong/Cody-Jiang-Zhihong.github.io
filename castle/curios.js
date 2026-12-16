import {inRoom} from './furniture.js?v=home3';
const {cos,sin,PI}=Math,tau=PI*2;
const walnut=0x853d26,oak=0x542122,gold=0xefaa53,glint=0xffdc8a,blue=0x254d90,teal=0x207576,
 ink=0x0e1829,red=0xb32c26,cream=0xf4e0b3,sky=0x88eae9;
const finishes=[blue,red,glint,teal,cream,0x6d4392];

// A set of tabletop theatres. Only the moving part of each object is rebuilt each frame.
export function furnish(b,key){
  const {box,face,at,line,disc,pillar,glimmer,tri,quad,ring,floor}=b;
  function table(id){
    const wide=['river','sprue','supper'].includes(id),w=wide?1.89:1.47,d=wide?1.12:.98;
    const y=id==='supper'?.75:.99;
    if(id==='cards'){
      box(0,.055,0,1.3,.92,.81,walnut,10);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const x=(i-1)*.413,h=.129+j*.268;
        box(x,h,-.42,.39,.249,.077,j%2?oak:walnut);
        face(x,h+.106,-.46,.212,.102,gold,0,1);
        face(x,h+.12,-.463,.176,.073,cream,0,1);
        box(x,h+.047,-.48,.164,.03,.06,gold,0,1);
      }
    }else{
      for(const s of [-1,1]){
        for(const j of [-1,1]){
          const x=w*s*.389,z=d*j*.366;
          pillar(x,.03,z,.088,y-.1,walnut,6,.065,10);
          for(const h of [.054,y-.23])pillar(x,h,z,.1,.084,gold,8,.08);
          line([x,.28,z],[x*.61,y-.094,z],.025,gold);
        }
        box(w*s*.389,.16,0,.118,.09,d*.84,oak);
        box(0,y-.192,s*d*.376,w*.86,.13,.06,walnut,10);
      }
      box(0,.18,0,w*.8,.08,.154,walnut);
    }
    box(0,y-.115,0,w,.097,d,oak,10);
    box(0,y-.031,0,w+.02,.035,d+.02,gold);
    box(0,y,0,w,.03,d,walnut,10);
    floor(0,y+.032,0,w-.12,d-.096,ink);
    for(const s of [-1,1])box(w*.462*s,y-.111,-d/2,.1,.132,.028,gold);
    // An embroidered hanging tabard sewn to the edge of each trestle.
    if(id!=='cards'){
      const z=-d/2-.021;
      face(0,y-.48,z,.44,.5,0xffffff,6,1,.78);
      tri([-.22,y-.48,z],[.22,y-.48,z],[0,y-.61,z],red);
      for(const s of [-1,1])line([s*.22,y-.48,z],[0,y-.61,z],.009,glint,1);
    }
    disc(0,.034,0,.67,0x251324,0,false,0,14);
  }
  function lantern(x,y,z,s,col){
    pillar(x,y,z,s*.48,s*.24,glint,8,s*.69,0,1);
    pillar(x,y+s*.24,z,s*.69,s*.43,col,8,s,0,1);
    pillar(x,y+s*.67,z,s,s*.91,col,8,s,0,1);
    pillar(x,y+s*1.58,z,s,s*.5,col,8,s*.68,0,1);
    pillar(x,y+s*2.08,z,s*.7,s*.2,gold,8);
    for(const i of [-1,1])line([x+i*s*.47,y+s*.16,z-.7*s],[x+i*s*.47,y+s*2.12,z-.7*s],s*.047,gold);
    line([x,y,z],[x,y-.65*s,z],s*.05,glint,1);
    glimmer(x,y+s,z-1.04*s,s*3.5,col,.83,20);
  }
  if(key==='hall'){
    // Keep the middle of the nave and the rose window clear.
    for(const s of [-1,1]){
      for(const z of [5.9,17.8,26.95]){
        let prev;
        for(let i=0;i<=12;i++){
          const x=s*(2.68+.472*i),y=(z>24?13.7:9.6)-1.65*sin(i*PI/12);
          if(prev)line(prev,[x,y,z],.017,gold);
          prev=[x,y,z];
          if(i%3===0){
            const h=.78+.77*sin(i*4+1.5)**2,size=.211+.085*(i%2);
            line(prev,[x,y-h,z],.013,gold);
            lantern(x,y-h-.47,z,size,i%2?0xf46a37:0xffc76b);
          }
        }
        for(const n of [2.68,8.344])line([s*n,prev[1],z],[s*n,18.2,z],.018,gold);
      }
      for(const z of [4,12,20]){
        at(s*13.6,0,z,s*PI/2,()=>{
          if(z===12||z===20&&s<0)return;
          box(0,.04,0,4.39,.45,.93,walnut,10);
          box(0,.49,0,4.45,.064,1.01,gold);
          box(0,.55,0,4.27,.11,.95,red);
          for(const j of [-1,1])for(let i=0;i<4;i++)pillar(j*(1.77+i*.09),.65,0,.073,.21+.11*i,cream,8);
          for(let i=0;i<5;i++)box(0,.66+.093*i,-.08,.8+.05*sin(i),.09,.54,finishes[i]);
        });
      }
    }
  }
  for(const p of inRoom[key])at(p.x,0,p.z,p.r,()=>{
    table(p.id);
    if(p.id==='keys'){
      box(0,1.045,0,1.17,.128,.76,ink);
      box(0,1.178,.17,1.07,.22,.44,teal);
      box(0,1.375,.13,1.2,.042,.15,gold,0,1);
      for(const s of [-1,1]){
        line([s*.53,1.387,.19],[s*.53,1.48,.19],.056,ink);
        disc(s*.419,1.43,-.048,.122,glint,0,true,1,14);
        disc(s*.419,1.43,-.05,.086,ink,0,true,1,12);
        tri([s*.49,1.484,-.049],[s*.523,1.63,-.049],[s*.34,1.49,-.049],ink);
      }
      line([-.68,1.50,.198],[.68,1.50,.198],.064,ink);
      for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const x=(i-4.5)*.099+j*.012,y=1.18+j*.04,z=-.315+j*.104;
        pillar(x,y-.025,z,.042,.056,gold,7);
        pillar(x,y+.031,z,.036,.02,(i+j)%6===1?gold:cream,7,.036,0,1);
      }
      box(0,1.19,-.4,.48,.037,.049,glint,0,1);
      // A curled page coming out of the platen with a paw for a signature.
      const page=(x,t,h=0)=>[x,1.48+t*.76,.14+.26*t*t-h];
      for(let i=0;i<8;i++)quad(page(-.375,i/8),page(.375,i/8),page(.375,(i+1)/8),page(-.375,(i+1)/8),cream,0,1,.89-i*.02);
      for(let j=0;j<3;j++)line(page(-.232,.84-.095*j,.01),page(.23-j*.066,.84-.095*j,.01),.009,walnut,1);
      for(let i=0;i<4;i++){const [x,y,z]=page((i-1.5)*.078,.437+.055*sin(i*1.05),.034);disc(x,y,z,.037,ink,0,true,1,9)}
      disc(0,1.732,.138,.092,ink,0,true,1,16);
      lantern(-.615,1.04,.325,.115,0xff8d46);
    }else if(p.id==='river'){
      box(0,1.035,0,1.7,.094,.92,blue);
      for(let j=0;j<6;j++)line([-.84,1.14,-j*.069],[.84,1.14,-j*.069],.008,sky,1);
      for(let j=0;j<5;j++){
        const y=1.13+.29*j,r=.417-.044*j;
        pillar(-.496,y,.19,r*.55,.20,red,6);
        pillar(-.496,y+.2,.19,r,.13,teal,6,r*.48);
        pillar(-.496,y+.194,.19,r,.022,glint,6,r,0,1);
        for(const k of [-1,1])face(-.496+k*.17*r,y+.033,.19-r*.51,r*.19,.116,glint,0,1);
      }
      pillar(-.496,2.61,.19,.047,.3,gold,8,0,0,1);
      for(let i=0;i<4;i++){
        const x=.151+.182*i,h=[.56,1.11,1.39,.81][i];
        box(x,1.12,.19,.169,h,.31,blue,1);
        for(let j=0;j<h*7-1;j++)face(x,1.17+.14*j,.031,.097,.045,hotColor(i+j),0,1);
        pillar(x,1.12+h,.19,.09,.22,gold,4,.03);
      }
      line([.515,2.52,.19],[.515,2.94,.19],.012,glint,1);
    }else if(p.id==='sprue'){
      ring(0,1.965,.256,1.01,.032,gold);
      ring(0,1.965,.257,.95,.009,glint,true,1,36);
      for(let i=0;i<24;i++){
        const a=i*PI/12;
        line([sin(a)*.9,1.965+cos(a)*.9,.25],[sin(a)*1.05,1.965+cos(a)*1.05,.25],.011,glint,1);
      }
      pillar(0,1.03,0,.41,.16,blue,12,.3);
      pillar(0,1.19,0,.23,.15,gold,12,.13);
      for(const s of [-1,1])for(let i=0;i<3;i++)box(s*(.48+.124*i),1.036,-.16,.101,.04,.54,finishes[i]);
    }else if(p.id==='turn'){
      box(0,1.27,.27,1.31,1.3,.1,gold);
      for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)face(x*.24,1.33+(y+2)*.24,.208,.228,.228,(x+y)%2?0x246b77:0x0e263f,0,1);
      for(const x of [-.45,0,.45]){
        pillar(x,1.03,-.18,.126,.39,blue,7,.074);
        pillar(x,1.42,-.18,.145,.19,gold,6,0,0,1);
      }
    }else if(p.id==='paint'){
      for(let i=0;i<4;i++){
        box(0,1.03+i*.271,.38,.13,1.08-i*.27,.08,oak);
        box(0,1.046+i*.27,-.283+i*.18,1.33,.049,.23,walnut,10);
        for(let j=0;j<7;j++){
          const x=(j-3)*.179,y=1.095+i*.27,z=-.29+i*.18;
          pillar(x,y,z,.078,.155,finishes[(j+2*i)%6],8,.073,0,1);
          pillar(x,y+.155,z,.08,.06,ink,8);
          face(x,y+.05,z-.08,.081,.049,cream,0,1);
        }
      }
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const a=[s*(.53+i*.06),2.48+.24*sin(i*2),.291];
        line([s*.32,1.094,.333],a,.023,gold);
        line(a,[a[0]+s*.041,a[1]+.159,a[2]],.022,cream,1);
      }
    }else if(p.id==='scouts'){
      for(const s of [-1,1])at(.38*s,1.032,.3,s*.28,()=>{
        box(0,0,0,.63,.59,.161,0x708293,1);
        for(let j=-1;j<=1;j++)box(.24*j,.59,0,.14,.14,.16,0x74879b,1);
        box(0,.20,-.093,.126,.27,.022,ink);
        box(0,.4,-.1,.21,.18,.021,ink);
        face(0,.64,-.11,.32,.63,0xffffff,6,1);
        line([-.19,1.3,0],[.19,1.3,0],.018,gold);
      });
      for(let i=0;i<9;i++){
        const x=(i%3-1)*.41+jitter(i),z=-.36+.199*Math.floor(i/3),h=1.062+.16*Math.floor(i/3);
        pillar(x,1.028,z,.11,h-1.03,ink,8);
        pillar(x,h,z,.077,.198,0x396bc2,8,.108,0,1);
        pillar(x,h+.198,z,.071,.098,0x2d5391,8,.048,0,1);
        face(x,h+.226,z-.073,.074,.019,red,0,1);
        pillar(x,h+.166,z,.114,.025,gold,8,.114,0,1);
      }
    }else if(p.id==='cards'){
      for(let i=-4;i<=4;i++){
        const h=.62+.24*cos(i*2);
        box(i*.134,1.033,.192,.13,h,.36,finishes[(i+6)%6]);
        for(const y of [.12,h-.1])face(i*.134,1.033+y,.008,.129,.022,gold,0,1);
      }
      for(let i=0;i<3;i++)box(.12,1.035+i*.068,-.21,.73,.062,.344,i%2?walnut:cream);
      lantern(-.512,1.032,-.146,.145,0xffb641);
    }else if(p.id==='orbit'){
      pillar(0,1.033,0,.45,.29,blue,12,.23);
      pillar(0,1.323,0,.23,.211,gold,10,.098);
      for(const s of [-1,1])at(0,2.082,0,s*.639,()=>ring(0,0,0,.706,.022,gold,true,1));
      ring(0,2.082,0,.72,.027,gold,false);
      pillar(0,1.87,0,0,.213,sky,8,.192,0,1);
      pillar(0,2.083,0,.192,.213,glint,8,0,0,1);
      glimmer(0,2.05,0,1.15,sky,.75);
    }else if(p.id==='supper'){
      pillar(0,.78,0,.37,.25,ink,12,.272);
      pillar(0,.90,0,.38,.17,0xff7029,12,.312,0,1);
      pillar(0,1.064,0,.32,.33,0xc65b25,16,.54);
      pillar(0,1.393,0,.56,.042,gold,16,.56,0,1);
      pillar(0,1.435,0,.51,.014,red,16,.52,0,1);
      pillar(0,1.449,0,.19,.47,walnut,12,.151);
      ring(0,1.92,0,.153,.024,gold,false,1,16);
      for(let i=0;i<11;i++)pillar(.36*sin(i*2.4),1.439,.36*cos(i*2.4),.085,.068,[cream,0x61934e,0xff8844][i%3],6,.052,0,1);
      for(const s of [-1,1]){
        pillar(.735*s,.783,-.17,.079,.184,cream,10,.182,0,1);
        for(const k of [-1,1])line([s*.71,.907,-.182],[s*(.86+k*.023),1.43,.06],.011,gold);
        lantern(s*.747,.783,.29,.123,0xe75a27);
      }
      for(let i=0;i<14;i++)glimmer(.25*cos(i),1.48,.31*sin(i),.18,cream,.69,30);
    }else if(p.id==='sail'){
      pillar(0,1.03,0,.42,.29,teal,10,.255);
      pillar(0,1.32,0,.27,.5,cream,10,.203);
      pillar(0,1.82,0,.32,.13,red,10,.279);
      lantern(0,1.95,0,.209,0xffda8a);
      pillar(0,2.416,0,.353,.356,red,10,0);
      for(const s of [-1,1])line([s*.241,1.93,0],[s*.241,2.436,0],.018,gold);
      for(let i=0;i<5;i++)line([-.63,1.05,.14*i-.309],[.63,1.05,.14*i-.309],.011,sky,1);
    }
    glimmer(-.22,p.y+.22,-.51,.73,glint,.32,20);
    for(let i=0;i<5;i++)glimmer(.52*sin(i*7),p.y-.12+.33*sin(i*11),-.38+.26*cos(i*2),.058,glint,1.6,40);
  });
}
const hotColor=i=>i%3?0xffc562:0x78cfde;
const jitter=i=>.042*sin(i*22.6);

export function mechanisms(b,key,t){
  const {at,line,box,face,disc,tri,pillar,glimmer}=b;
  for(const p of inRoom[key])at(p.x,0,p.z,p.r,()=>{
    switch(p.id){
      case 'keys':{
        for(let i=0;i<3;i++){
          const x=(Math.floor(t*3+i*5)%10-4.5)*.099,y=1.236+i*.04,z=-.314+i*.104;
          glimmer(x,y,z,.164,glint,1.35);
        }
        break;
      }
      case 'river':{
        const u=.68*sin(t*.43);
        at(u,1.148+.011*cos(t*2),-.233,.14*sin(t),()=>{
          tri([-.226,.116,0],[.23,.116,0],[0,-.055,0],red,1,1);
          line([0,.062,0],[0,.396,0],.01,gold,1);
          tri([-.181,.14,0],[0,.336,0],[0,.14,0],cream,1,1);
          tri([.026,.141,0],[.026,.309,0],[.122,.148,0],gold,1,1);
        });break;
      }
      case 'sprue':
        at(0,2.02+.139*sin(t*1.24),-.06,t*.46,()=>{
          const nose=[0,.078,-.91],spine=[0,.19,.24],belly=[0,-.16,.24];
          for(const s of [-1,1]){
            const tip=[s*1.19,.21+.146*cos(1.24*t),.45],root=[s*.12,.08,-.357],aft=[s*.22,.05,.716];
            tri(nose,spine,root,cream,1,1);tri(nose,belly,root,blue,1,1);
            tri(root,tip,aft,0x4279b7,.85,1);tri(root,spine,aft,gold,1,1);
            tri(root,[s*.51,.591,.974],aft,red,1,1);
            line(tip,root,.021,glint,1);line(tip,aft,.027,cream,1);
            line(nose,root,.054,blue,1);line(root,aft,.061,ink);
            glimmer(...aft,.38,sky,1.19+.36*cos(6*t));
            glimmer(...tip,.123,glint,1.03);
          }
          line(nose,spine,.041,sky,1);
        });break;
      case 'turn':{
        const i=Math.floor(t*1.36)%8;
        for(let j=0;j<=i;j++){
          const x=Math.min(4,j)*.24-.48,y=1.45+Math.max(0,j-4)*.24;
          disc(x,y,.194,j===i?.083:.025,glint,0,true,1,10);
        }
        break;
      }
      case 'paint':
        for(let j=0;j<4;j++)glimmer(.55*sin(.91*t+j),1.67+.35*cos(.86*t+j),-.37,.105,finishes[j],1.57);
        break;
      case 'scouts':
        for(const s of [-1,1])glimmer(s*.366,2.1,.039,.21,glint,1+.27*sin(t));
        break;
      case 'cards':
        for(let j=0;j<3;j++){
          const u=(t*.137+j/3)%1;
          at(-.32+.64*u,1.34+u*1.37,-.26+.2*sin(u*tau),.56*sin(t*1.41+j),()=>{
            box(0,0,0,.44,.237,.026,cream,0,1);
            for(let k=0;k<3;k++)face(-.04,.042+.049*k,-.015,.27-.037*k,.012,walnut,0,1);
            disc(.131,.083,-.016,.04,red,0,true,1,8);
          });
        }break;
      case 'orbit':{
        const a=t*1.33;
        for(let i=0;i<10;i++)glimmer(.72*sin(a-.09*i),2.11,.72*cos(a-.09*i),.16-.012*i,glint,1.61);
        break;
      }
      case 'supper':
        glimmer(0,1.02,0,.92,0xff7b32,1.05,20);
        break;
      case 'sail':
        for(const s of [-1,1])for(let j=0;j<9;j++)glimmer(s*j*.27*cos(t),2.22,s*j*.27*sin(t),.27+.03*j,glint,.55-j*.039);
        break;
    }
  });
  if(key==='hall'){
    // Small prints drift from the typewriter to the foot of the stairs.
    for(let i=0;i<10;i++){
      const pulse=Math.max(0,1-2.45*Math.abs(((t/7-i*.047)%1+1)%1-.33));
      if(pulse<.03)continue;
      const z=6.56+i*.78,x=-1.25+i*.107+(i%2?.107:-.107);
      for(const [u,v,r] of [[0,0,.143],[-.093,.1,.059],[0,.153,.061],[.093,.1,.059]])
        glimmer(x+u,.087,z+v,r,glint,pulse*1.74);
    }
  }
}
