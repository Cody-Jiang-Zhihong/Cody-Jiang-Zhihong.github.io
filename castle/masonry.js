import {buildLoft,loftFloor,loft} from './lofts.js?v=constellation1';
import {shipHeight} from './airship.js?v=ignition1';
import {flights,flightAt,point,local,west,east,floorLevel,suite} from './levels.js?v=doorposts1';
import {buildSuite,hearthside,lampLight} from './home.js?v=breakwater1';
import {buildCellar,cellar,moonwell} from './cellar.js?v=doorposts1';
import {furnish,mechanisms} from './curios.js?v=home3';
import {seaCourt} from './shore.js?v=ignition1';
// World space is measured in metres. X runs east, Y is height, +Z is north.
const {sin,cos,PI,hypot,abs,min,max}=Math,TAU=2*PI;
const white=0xffffff,blue=0x6c91b0,stone=0x6286a4,edge=0x9bafbd,deep=0x284861,ink=0x14283d,
  navy=0x294259,gold=0xdd9550,brass=0xa86631,shine=0xffdb82,hot=0xffeda2,red=0x96272e;
const tone=(color,s)=>[s*((color>>16)&255)/255,s*((color>>8)&255)/255,s*(color&255)/255];
export const ledger={x:2.11,z:5.4};
export const wings={
  hall:[0,0,0,0,14,32],
  sea:[0,0,-4,PI,10.7,18.5],
  'great-hall':[-14,0,12,-PI/2,7.7,17],
  workshop:[14,0,12,PI/2,7.7,17],
  study:[-9.5,4.5,32,0,4.46,15],
  observatory:[0,4.5,32,0,4.96,17],
  terrace:[9.5,4.5,32,0,4.46,11]
};
export function globalPoint(key,x,y,z){
  if(flights[key])return point(flights[key],x,y,z);
  const [a,b,d,r]=wings[key];
  return [a+x*cos(r)+z*sin(r),b+y,d+z*cos(r)-x*sin(r)];
}
export function localPoint(key,x,z){
  if(flights[key])return local(flights[key],x,z);
  const [a,,d,r]=wings[key];
  return [(x-a)*cos(r)-(z-d)*sin(r),(z-d)*cos(r)+(x-a)*sin(r)];
}
// Value 0 is the floor. The top landing and the terrace share a level.
export function heightAt(x,z,upper=false){
  if(upper)return loftFloor(x,z);
  if(z< -4&&x< -13)return shipHeight(-x);
  const f=flightAt(x,z);
  return f?floorLevel(f,abs(x)-14):z>=24?4.5:z>15&&abs(x)<4.25?(z-15)*.5:0;
}
export const fixtures={
  bedroom:[suite.lamp],
  cellar:[[cellar.axis,2.42,cellar.well]],
  hall:[[-11.88,2.7,13.12],[-9.5,7.1,31.65],[0,7.6,31.65],[11.88,2.7,13.12],[9.5,7.15,31.65]],
  'great-hall':[[-4,1.65,9],[0,3.45,12],[4,2.35,9]],
  workshop:[[-4,2.5,9],[0,2.25,12],[4,1.55,9]],
  study:[[-2.65,1.5,8],[0,3.15,12.55],[2.65,1.62,8]],
  observatory:[[-3.1,1.55,8.1],[0,3.4,12.1],[3.1,2.1,8.1]],
  terrace:[[0,1,0]]
};
// Animated meshes are uploaded immediately. Reuse their vertex memory
// on the next draw instead of allocating another full cat every frame.
export function builders({stream=false}={}){
  const buffer=()=>({data:new Float32Array(10240),used:0});
  const solid=buffer(),light=buffer();
  let out=solid,cs=1,sn=0,xx=0,yy=0,zz=0;
  const point=(x,y,z)=>[xx+cs*x+sn*z,yy+y,zz+cs*z-sn*x];
  function at(x,y,z,r,paint){
    const prev=[cs,sn,xx,yy,zz];
    [xx,yy,zz]=point(x,y,z);
    [cs,sn]=[cs*cos(r)-sn*sin(r),cs*sin(r)+sn*cos(r)];
    paint();[cs,sn,xx,yy,zz]=prev;
  }
  function position(p){
    const [x,y,z]=p;
    const i=out.used;
    if(i===out.data.length){
      const next=new Float32Array(i*2);
      next.set(out.data);
      out.data=next;
    }
    const v=out.data;
    v[i]=xx+cs*x+sn*z;v[i+1]=yy+y;v[i+2]=zz+cs*z-sn*x;
    out.used+=10;
    return i;
  }
  function add(p,uv,col,tile,fx){
    const i=position(p),v=out.data;
    v[i+3]=uv[0];v[i+4]=uv[1];
    v[i+5]=col[0];v[i+6]=col[1];v[i+7]=col[2];
    v[i+8]=tile;v[i+9]=fx;
  }
  // Smooth surfaces reuse the ten-float stream. The colour slots hold a
  // world-space normal and the tile slot a material parameter.
  function surface(v,material){
    const i=position(v),data=out.data;
    data[i+3]=v[3];data[i+4]=v[4];
    data[i+5]=cs*v[5]+sn*v[7];data[i+6]=v[6];data[i+7]=cs*v[7]-sn*v[5];
    data[i+8]=v[8];data[i+9]=material;
  }
  const tl=[0,0],tr=[1,0],br=[1,1],bl=[0,1];
  function quad(a,b,c,d,col,tile=0,fx=0,s=1,u=0,v=0,w=1,h=1){
    const k=tone(col,s);
    const uv=(u===0&&v===0&&w===1&&h===1)?[tl,tr,br,bl]:[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
    add(a,uv[0],k,tile,fx);add(b,uv[1],k,tile,fx);add(c,uv[2],k,tile,fx);
    add(c,uv[2],k,tile,fx);add(d,uv[3],k,tile,fx);add(a,uv[0],k,tile,fx);
  }
  function tri(a,b,c,col,s=1,fx=0){
    const k=tone(col,s);add(a,tl,k,0,fx);add(b,tr,k,0,fx);add(c,br,k,0,fx);
  }
  function face(x,y,z,w,h,col,tile=0,fx=0,s=1){
    quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],col,tile,fx,s);
  }
  function floor(x,y,z,w,d,col,tile=0,fx=0,s=1){
    quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,tile,fx,s);
  }
  function box(x,y,z,w,h,d,col,tile=0,fx=0){
    face(x,y,z-d/2,w,h,col,tile,fx,.91);face(x,y,z+d/2,-w,h,col,tile,fx,.7);
    for(const s of [-1,1]){
      const a=x+s*w/2;
      quad([a,y+h,z-d/2],[a,y+h,z+d/2],[a,y,z+d/2],[a,y,z-d/2],col,tile,fx,s===1?.62:.79);
    }
    floor(x,y+h,z,w,d,col,tile,fx,1.14);floor(x,y,z,w,d,col,tile,fx,.52);
  }
  // A half-round projects along local +Z and ends flush at the wall.
  function pillar(x,y,z,r,h,col,n=10,top=r,tile=0,fx=0,half=false){
    const sides=half?n/2:n,offset=half?-n/4:.5;
    for(let i=0;i<sides;i++){
      const a=(i+offset)*TAU/n,b=(i+1+offset)*TAU/n;
      const p=[x+r*sin(a),y,z+r*cos(a)],q=[x+r*sin(b),y,z+r*cos(b)];
      const u=[x+top*sin(a),y+h,z+top*cos(a)],v=[x+top*sin(b),y+h,z+top*cos(b)];
      quad(u,v,q,p,col,tile,fx,.78+.26*cos(a+2.46));
      if(top>0)tri(u,v,[x,y+h,z],col,1.14,fx);
      if(r>0)tri(p,q,[x,y,z],col,.52,fx);
    }
  }
  function line(a,b,r,col,fx=0){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=hypot(dx,dz),len=hypot(d,dy);
    if(len<.0001)return;
    const u=d?[-dz/d,0,dx/d]:[1,0,0],v=d?[u[2]*dy/len,-d/len,-u[0]*dy/len]:[0,0,1];
    const offset=(p,i,j)=>p.map((n,k)=>n+r*(u[k]*i+v[k]*j));
    const A=[offset(a,-1,-1),offset(a,-1,1),offset(a,1,1),offset(a,1,-1)];
    const B=[offset(b,-1,-1),offset(b,-1,1),offset(b,1,1),offset(b,1,-1)];
    for(let i=0;i<4;i++)quad(A[i],B[i],B[(i+1)%4],A[(i+1)%4],col,0,fx,.75+i*.1);
  }
  function ring(x,y,z,r,t,col,vertical=true,fx=0,n=48){
    const p=a=>[x+r*sin(a),y+(vertical?r*cos(a):0),z+(vertical?0:r*cos(a))];
    for(let i=0;i<n;i++)line(p(i*TAU/n),p((i+1)*TAU/n),t,col,fx);
  }
  function disc(x,y,z,r,col,tile,vertical=true,fx=0,n=64){
    const xy=a=>[x+r*sin(a),y+(vertical?r*cos(a):0),z+(vertical?0:r*cos(a))];
    const uv=a=>[.5+.5*sin(a),.5-.5*cos(a)],k=tone(col,1);
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      add([x,y,z],[.5,.5],k,tile,fx);add(xy(a),uv(a),k,tile,fx);add(xy(b),uv(b),k,tile,fx);
    }
  }
  function glimmer(x,y,z,r,col,intensity=1,type=10){
    out=light;
    const p=[x,y,z];quad(p,p,p,p,col,11,type+r,intensity);
    out=solid;
  }
  function beam(a,b,c,d,col,s){
    out=light;quad(a,b,c,d,col,11,5,s);out=solid;
  }
  function take(buffer){
    const vertices=buffer.data.subarray(0,buffer.used);
    buffer.used=0;
    return stream?vertices:vertices.slice();
  }
  function finish(){
    out=solid;
    return {opaque:take(solid),light:take(light)};
  }
  return {at,point,surface,quad,tri,face,floor,box,pillar,line,ring,disc,glimmer,beam,finish};
}

export function buildCastle(){
  const b=builders(),{at,quad,tri,face,floor,box,pillar,line,ring,disc,glimmer,beam}=b;
  const rooms={};let seed=2243;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function wall(x,y,z,w,h,color=stone){
    const n=Math.max(1,Math.round(w/4.8)), m=Math.max(1,Math.round(h/4.8));
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const t=.87+rand()*.1;
      face(x-w/2+(i+.5)*w/n,y+j*h/m,z,w/n,h/m,color,1,0,t);
    }
    box(x,y,z,w,.35,.46,deep);box(x,y+.35,z,w,.065,.5,brass);
  }
  function flag(x,y,z,w,h){
    box(x,y+h,z,w+.42,.085,.085,gold);
    for(let i=0;i<6;i++)for(let j=0;j<12;j++){
      const p=(k,l)=>[x-w/2+k*w/6,y+h-l/12*(h-abs(k-3)*.11*w),z];
      quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),white,6,2,.98,i/6,j/12,1/6,1/12);
    }
  }
  function candle(x,y,z,k=1){
    pillar(x,y,z,.062*k,.43*k,0xffe19b,6);
    pillar(x,y+.43*k,z,.078*k,.269*k,hot,5,0,0,3);
    glimmer(x,y+.53*k,z,k*.89,0xff7925,1.18,20);
  }
  function brazier(x,y,z,k=1){
    at(x,y,z,0,()=>{
      pillar(0,0,0,.26*k,.22*k,ink,8,.16*k);
      pillar(0,.22*k,0,.11*k,.94*k,brass,8,.06*k);
      pillar(0,1.12*k,0,.09*k,.24*k,gold,8,.36*k);
      pillar(0,1.35*k,0,.36*k,.1*k,ink,8);
      pillar(0,1.41*k,0,.23*k,.62*k,0xff9321,7,0,0,3);
      pillar(0,1.43*k,-.08*k,.14*k,.48*k,hot,6,0,0,3);
      glimmer(0,1.68*k,0,2.8*k,0xff8326,.85,20);
      for(let i=0;i<6;i++)glimmer((rand()-.5)*.44,1.54*k,rand()*.24-.12,.044,0xffad38,1.65,30);
    });
  }
  function column(x,z,h=10,y=0,k=1){
    at(x,y,z,0,()=>{
      pillar(0,0,0,1.16*k,.39,deep,8);
      pillar(0,.39,0,1.12*k,.16,gold,8,.94*k);
      pillar(0,.55,0,.94*k,.69,stone,8,.73*k);
      pillar(0,1.24,0,.75*k,h-2.11,blue,12,.62*k);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        pillar(.67*k*sin(a),1.13,.67*k*cos(a),.123*k,h-1.96,i%2?edge:deep,6,.087*k);
      }
      for(const a of [1.12,1.33,h-1.19,h-.97]){
        pillar(0,a,0,.84*k,.11,a===1.12?deep:brass,12);
        pillar(0,a+.11,0,.835*k,.044,shine,12);
      }
      pillar(0,h-.87,0,.68*k,.55,stone,8,1.09*k);
      pillar(0,h-.37,0,1.1*k,.22,deep,8,1.14*k);
      pillar(0,h-.15,0,1.19*k,.15,gold,8);
    });
  }
  // A pair of pointed voussoir courses. Optional spandrels close the wall
  // above a passable opening. The same arch profile also cuts the glass.
  function arch(x,y,z,r,h,top=0,t=.26,glass=0){
    const shape=(s,u)=>[x+s*r*(1-u*u),y+h*(1.41*u-.41*u*u),z];
    const n=12;
    for(const s of [-1,1]){
      for(let i=0;i<n;i++){
        const p=shape(s,i/n),q=shape(s,(i+1)/n);
        if(top)quad([p[0],top,z+.08],[q[0],top,z+.08],[q[0],q[1],z+.08],[p[0],p[1],z+.08],stone,1,0,.78,0,0,abs(q[0]-p[0])*.25,(top-p[1])*.225);
        if(glass){
          const a=.5+(p[0]-x)/(2*r),d=(q[0]-p[0])/(2*r);
          quad([p[0],p[1],z+.025],[q[0],q[1],z+.025],[q[0],glass,z+.025],[p[0],glass,z+.025],
            white,4,1,1,a,(y+h-p[1])/(y+h-glass),d,(p[1]-glass)/(y+h-glass));
        }
        line(p,q,t,i%2?stone:edge);
        if(t>.15)line([p[0],p[1],z-t],[q[0],q[1],z-t],t*.153,gold);
      }
    }
  }
  function windowAt(x,y,z,w,h){
    const r=w*.5,f=h-w*.6;
    for(const s of [-1,1]){
      box(x+s*r,y,z,.22,f,.34,deep);
      box(x+s*r,y,z-.19,.054,f,.04,gold);
    }
    box(x,y-.14,z,w+.56,.18,.59,edge);
    arch(x,y+f,z,r,h-f,0,.132,y);
    glimmer(x,y+h*.42,z-.18,w*.92,0x35b5ff,.32);
  }
  function portal(x,z,base,w,h,top){
    const r=w/2,k=h-w*.48;
    for(const s of [-1,1]){
      column(x+s*r,z,k,base,.56);
      brazier(x+s*(r+.82),base,z-.8,1.1);
    }
    arch(x,base+k,z,r,h-k,top,.32);
    box(x,base+.018,z,w,.04,.34,gold);
    disc(x,base+h+.48,z-.33,.433,white,15,true,1,26);
    glimmer(x,base+h+.48,z-.42,1.3,0xffae4c,.6);
  }
  function paving(w,d,start){
    const nx=Math.ceil(w/3.6),nz=Math.ceil(d/3.6);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      floor(((i+.5)/nx-.5)*w,0,start+(j+.5)*d/nz,w/nx,d/nz,0x7393ab,2,4);
    }
  }
  function carpet(x,z,w,d,y=.026){
    const n=Math.round(d/w)||1;
    for(let i=0;i<n;i++)floor(x,y,z+(i+.5)*d/n,w,d/n,white,3,0,.89);
  }
  function balustrade(x,y,z,length){
    box(x,y,z,length,.16,.32,deep);
    box(x,y+1.05,z,length,.16,.32,deep);
    box(x,y+1.21,z,length,.06,.34,gold);
    const n=Math.ceil(length/.55);
    for(let i=0;i<=n;i++){
      const a=x+length*(i/n-.5);
      if(i%4===0)box(a,y,z,.25,1.11,.25,stone);
      else{
        box(a,y+.15,z,.109,.9,.11,edge);
        box(a,y+.51,z,.162,.11,.155,brass);
      }
    }
  }
  function chandelier(x,y,z,r,k=14){
    at(x,y,z,0,()=>{
      line([0,r*1.5,0],[0,12,0],.052,brass);
      for(let i=0;i<k;i++)at(0,0,0,i*TAU/k,()=>{
        if(i%2===0)line([0,r*1.55,0],[0,0,r],.031,gold);
        line([0,.12,r],[sin(TAU/k)*r,.12,r*cos(TAU/k)],.117,brass);
        line([0,-.07,r],[sin(TAU/k)*r,-.07,r*cos(TAU/k)],.055,shine);
        pillar(0,-.51,r,0,.44,gold,5,.109);
        candle(0,.2,r,1.12);
      });
      pillar(0,-.62,0,0,.75,gold,8,.37);
      pillar(0,.13,0,.37,.84,hot,8,.19,0,1);
      pillar(0,.97,0,.36,.52,brass,8,0);
      glimmer(0,.4,0,3.35,0xff942d,.92);
    });
  }
  function vault(w,start,end,base,high,count){
    const dz=(end-start)/count,peak=(a)=>base+high*(1-abs(a)**1.68);
    for(let j=0;j<count;j++){
      const z=start+j*dz;
      for(let i=-10;i<10;i++){
        const a=i/10,b=(i+1)/10;
        quad([a*w,peak(a),z+dz],[b*w,peak(b),z+dz],[b*w,peak(b),z],[a*w,peak(a),z],white,9,0,.81,(a+1)*.5,0,.05,1);
        const rib=(u,v,t,col)=>line([a*w,peak(a)-.1,z+u*dz],[b*w,peak(b)-.1,z+v*dz],t,col);
        rib(0,0,.16,stone);
        for(const s of [-1,1])rib(.5+a*s*.5,.5+b*s*.5,.087,brass);
      }
      pillar(0,base+high-.38,z+dz/2,.41,.32,gold,8);
    }
  }
  function motes(w,d,start,h,count){
    for(let i=0;i<count;i++){
      glimmer((rand()-.5)*w,rand()*h,start+rand()*d,.02+rand()*.048,i%4?0xffda7c:0x91dfff,1.9,40);
    }
  }
  function shell(){
    paving(28,28,-4);
    carpet(0,-4,4.45,19);
    at(0,0,12,PI/2,()=>carpet(0,-14,3.7,28,.043));
    disc(0,.065,12,3.2,white,15,false);
    ring(0,.059,12,3.23,.031,shine,false);
    // The upper landing and a split balustrade look back over the nave.
    box(0,0,28,28,4.45,8,stone,1);
    at(0,4.5,0,0,()=>{paving(28,8,24);carpet(0,24,4.45,8)});
    for(const s of [-1,1]){
      wall(9.1*s,0,23.99,9.8,4.5,deep);
      buildLoft(b,s,{balustrade,paving,carpet});
      flag(9.15*s,.8,23.61,2,3.25);
      brazier(6.01*s,0,22.75,1.4);
      brazier(4.32*s,4.5,24.25,1.24);
      line([s*4.23,1.19,15],[s*4.23,5.69,24],.126,deep);
      line([s*4.23,1.31,15],[s*4.23,5.81,24],.051,shine);
    }
    for(let i=0;i<24;i++){
      const y=(i+1)*.1875,z=15+i*.375;
      box(0,0,z+.1875,8.46,y,.375,edge,1);
      box(0,y-.188,z+.18,4.46,.2,.391,red);
      box(0,y-.011,z,8.48,.04,.036,brass);
      for(const s of [-1,1]){
        box(1.94*s,y+.018,z+.188,.128,.022,.376,gold);
        box(4.21*s,y,z+.186,.26,1.05,.145,blue);
      }
    }
    for(const s of [-1,1]){
      for(const z of [0,8,16,24,32]){
        column(s*7.55,z,7.09,z===32?4.5:0,.96);
        column(s*7.55,z,15.31-loft.deck,loft.deck,.63);
        if(z!==32){
          pillar(s*7.55,7.09,z,.64,loft.deck-7.09,deep,10,.49);
          pillar(s*7.55,10.47,z,.55,.25,stone,10,.69);
          pillar(s*7.55,10.72,z,.7,.062,gold,10);
        }
        if(z>0 && z<32){
          const y=z===24?5.75:1.75;
          brazier(s*6.65,y-1.75,z-1.01,1.25);
          if(z!==24){
            flag(s*6.18,5.24,z-1.1,1.92,5.78);
            box(s*6.89,11,z-1.10,2.95,.097,.093,gold);
          }
        }
      }
      // The side portals sit at z=12, off-centre between the gates and stairs.
      // Both the side walls and galleries must finish at the actual facade.
      const gate=wings.sea[2],back=wings.hall[5],portalZ=12;
      const span=back-gate,mid=s*(portalZ-(gate+back)/2);
      at(s*wings.hall[4],0,portalZ,PI/2*s,()=>{
        wall(mid,9.53,0,span,10.47);
        const frontRun=portalZ-gate-2.2,backRun=back-portalZ-2.2;
        wall(s*(2.2+frontRun/2),0,0,frontRun,9.54);
        // Cut a real arch into each side wall. The one to the east opens
        // above the upper landing, while the west arch leads below the floor.
        const f=s<0?west:east,m=-s*(f.z-portalZ),r=f.radius;
        const panel=(a,d)=>wall(-s*((a+d)/2-portalZ),0,0,d-a,9.54);
        panel(portalZ+2.2,f.z-r);panel(f.z+r,back);
        if(f.start)wall(m,0,0,r*2,f.start);
        arch(m,f.start+3.04,-.04,r,1.48,9.54,.16);
        for(const sign of [-1,1]){
          box(m+r*sign,f.start,0,.18,3.04,.36,gold);
          box(m+r*sign,f.start+2.82,-.18,.39,.22,.43,brass);
        }
        glimmer(m,f.start+2.48,-.32,2.22,s>0?0xffac48:0x3bdbff,.39);
        for(let i=0;i<(s>0?3:1);i++)box(m+.24*(i-(s>0?1:0)),f.start+4.94,-.18,.095,.49,.08,s>0?hot:0x69eeff,0,1);
        portal(0,0,0,4.4,6.6,9.54);
        for(const x of s<0?[-8]:[-8,8])windowAt(x,1.32,-.16,3.57,6.93);
        for(const z of [4,12,20,28])windowAt(s*(portalZ-z),loft.deck+.36,-.18,4.64,6.81);

        box(mid,18.91,-3.19,span,.55,6.48,navy);
        wall(mid,15,-6.4,span,4,deep);
        box(mid,15.12,-6.43,span,.25,.6,brass);
        balustrade(mid,loft.deck,-6.45,span);
        // The first bay from the gate to the nearest column is only 4 m.
        arch(s*(portalZ-gate/2),7,-6.45,-gate/2,2.2,loft.deck-1,.245);
        for(let z=4;z<back;z+=8)arch(s*(portalZ-z),7,-6.45,4,2.2,loft.deck-1,.245);
        for(const x of [-8,8]) {
          beam([x-2,9,-.5],[x+2,9,-.5],[x+4,.15,-13],[x-2,.15,-13],0x88dcff,.24);
          beam([x-1,8.5,-.5],[x+1,8.5,-.5],[x+1.9,.15,-12],[x-1,.15,-12],0xffde95,.24);
        }
      });
    }
    vault(7.56,wings.sea[2],wings.hall[5],15,5.88,5);
    // Westwork behind the visitor.
    at(0,0,wings.sea[2],PI,()=>{
      // Overlap the side walls slightly to seal the two vertical corner seams.
      const extent=wings.hall[4]+.08,gateRadius=2.75;
      wall(0,6.72,0,2*extent,14.28);
      for(const side of [-1,1])wall(side*(extent+gateRadius)/2,0,0,extent-gateRadius,6.72);
      arch(0,6.72,-.39,2.92,2.45,0,.26,6.72);
      for(const s of [-1,1]){
        column(s*3,-.43,6.8,0,.67);
        windowAt(s*9.55,2,-.28,3.54,6.28);
        flag(s*4.72,6.99,-.48,1.86,8.3);
      }
      disc(0,13.87,-.23,3.28,white,5,true,1);
    });
    // The rose window spans the entire upper keep.
    wall(0,11.4,32,28,10.2);
    for(const x of [-9.5,0,9.5]){
      const w=x===0?4.6:3.66;
      portal(x,32,4.5,w,5.7,11.4);
      for(const s of [-1,1])wall(x+s*(w/2+(9.5-w)/4),4.5,32, (9.5-w)/2,6.9);
    }
    for(const s of [-1,1]){
      windowAt(s*10.72,loft.deck+.46,31.75,3.97,6.57);
      flag(s*6.05,8.76,31.01,2.27,9.67);
      column(s*4.45,31.62,7.05,4.5,.63);
    }
    disc(0,15.48,31.67,4.19,white,5,true,1);
    ring(0,15.48,31.69,4.35,.188,edge);
    ring(0,15.48,31.33,4.55,.045,shine);
    glimmer(0,15.5,31.23,8.95,0x54cfff,.44);
    glimmer(0,15.5,31.03,2.8,0xffb536,.82);
    for(const x of [-2.85,0,2.85]){
      beam([x-1.4,17,31.45],[x+1.4,16.9,31.45],[x+2,3,14],[x-3,3,14],0x72bcff,.125);
    }
    chandelier(0,11.53,11.17,1.95,16);
    for(const s of [-1,1])chandelier(s*5.25,8.7,20,1.06,9);
    motes(25,35,-3,15,520);
  }
  // The book opens toward the entrance. All sheets, ink, clasps and the
  // hanging silk share the same rolled page profile in local lectern space.
  function lectern(){
    const oak=0x6a311b,walnut=0x472419,leaf=0xffd891,metal=0xb67438;
    at(ledger.x,0,ledger.z,.19,()=>{
      for(const [y,w,h,d,c] of [[.03,.92,.085,.72,walnut],[.115,.86,.027,.67,metal],[.142,.75,.085,.57,oak],[.227,.68,.028,.48,brass],[.86,.63,.045,.48,metal],[.905,.85,.08,.62,oak],[.985,1.36,.09,.78,walnut],[1.075,1.4,.023,.8,metal],[1.098,1.36,.044,.78,oak]])box(0,y,0,w,h,d,c);
      pillar(0,.23,0,.36,.18,oak,8,.22);
      pillar(0,.41,0,.23,.36,walnut,8,.22);
      pillar(0,.75,0,.22,.12,oak,8,.35);
      for(const y of [.39,.44,.735])pillar(0,y,0,.247,.02,metal,8);
      for(const s of [-1,1]){
        line([s*.19,.45,-.11],[s*.19,.74,-.11],.013,brass);
        line([s*.16,.51,0],[s*.56,1,0],.043,oak);
        line([s*.15,.54,-.045],[s*.55,1,-.045],.007,gold);
        for(const i of [0,1])box(s*(.58-.095*i),.998,-.393,.036,.05,.01,metal,0,1);
      }
      const sheet=(u,v,h=0)=>{const x=abs(u);return [u*.49,1.254+v*.31+h+.064*sin(x*PI*.94)+.028*Math.sqrt(x),v*.615-.32]};
      const strip=(a,b,c,d,h,col,k=1)=>quad(sheet(a,b,h),sheet(c,b,h),sheet(c,d,h),sheet(a,d,h),col,0,1,k);
      for(const s of [-1,1]){
        // Two oak wedges beneath the leather binding.
        for(const x of [.09,.385])tri([s*x,1.142,-.32],[s*x,1.142,.31],[s*x,1.515,.31],oak);
        for(let j=0;j<10;j++){
          const a=s*j/10,c=s*(j+1)/10;
          strip(a*1.06,-.04,c*1.06,1.04,-.105,0x61191b);
          for(const z of [0,1]){
            quad(sheet(a*1.06,z?1.04:-.04,-.105),sheet(c*1.06,z?1.04:-.04,-.105),sheet(c*1.06,z?1.04:-.04,-.072),sheet(a*1.06,z?1.04:-.04,-.072),red,0,1);
            quad(sheet(a,z,-.072),sheet(c,z,-.072),sheet(c,z),sheet(a,z),0xd7a062,0,1,.82);
            for(const y of [-.069,-.044,-.021])quad(sheet(a,z,y),sheet(c,z,y),sheet(c,z,y+.005),sheet(a,z,y+.005),leaf,0,1);
          }
          strip(a,0,c,1,0,0xffe2ab,.64+.28*Math.min(1,j/3)-j*.008);
          for(const v of [.069,.925])strip(a,v,c,v+.01,.003,0xb2763e);
        }
        quad(sheet(s,0),sheet(s,1),sheet(s,1,-.074),sheet(s,0,-.074),0xca8d4d,0,1);
        quad(sheet(s*1.06,-.04,-.105),sheet(s*1.06,1.04,-.105),sheet(s*1.06,1.04,-.071),sheet(s*1.06,-.04,-.071),0x821c20,0,1);
        for(const u of [.083,.93])strip(s*u,.069,s*(u+.011),.936,.004,0xb2763e);
        for(const v of [.11,.89])for(const u of [.13,.88]){
          quad(sheet(s*u,v+.034,.006),sheet(s*(u+.04),v,.006),sheet(s*u,v-.034,.006),sheet(s*(u-.04),v,.006),red,0,1);
        }
        for(let j=0;j<(s<0?8:4);j++){
          const v=.72-j*.069;
          for(let l=0;l<6;l++){
            const a=s*(.18+l*.106);
            if((j*3+l)%11===0)continue;
            strip(a,v,a+s*(.098-.012*((j+l)%3)),v+.012,.005,0x5e3720);
          }
        }
        strip(s*.34,.805,s*.67,.827,.01,0x863528);
      }
      strip(.035,0,.119,1.01,.008,red);
      quad(sheet(.035,0,.008),sheet(.119,0,.008),[.063,1.01,-.42],[.018,1.01,-.42],red,0,1);
      quad([.018,1.01,-.42],[.063,1.01,-.42],[.076,.77,-.432],[.031,.79,-.432],red,0,1);
      // Gilded inkwell with a split ivory vane.
      pillar(.599,1.14,-.21,.08,.105,ink,8,.067);
      pillar(.599,1.245,-.21,.067,.018,metal,8,.058,0,1);
      pillar(.599,1.263,-.21,.04,.004,ink);
      const feather=(t,r=0)=>[.599+t*.265+t*t*.076+r,1.25+t*.66-r*.53,-.21+t*.076];
      line(feather(0),feather(1),.007,leaf,1);
      for(const s of [-1,1])for(let i=0;i<11;i++){
        const t=.26+.066*i,u=t+.063;
        const vane=v=>s*.076*sin((v-.26)/.726*PI);
        quad(feather(t),feather(u),feather(u+.057,vane(u)),feather(t+.06,vane(t)*(i%4===2?.52:1)),s<0?0xffeac0:0xc6d4d6,0,1,.92);
      }
      pillar(-.597,1.14,.2,.09,.034,metal,8,.072);
      candle(-.597,1.174,.2,.68);
      glimmer(-.29,1.63,.14,.03,hot,1.3,30);
      glimmer(.41,1.44,-.09,.018,hot,1.1,30);
    });
  }
  shell();lectern();furnish(b,'hall');hearthside(b,{candle});rooms.hall=b.finish();

  function stand(x,z,w,d,h){
    box(x,0,z,w*.85,.18,d*.85,ink);
    box(x,.18,z,w*.74,h-.32,d*.74,deep,10);
    box(x,h-.19,z,w,.13,d,brass);
    box(x,h-.06,z,w,.06,d,navy);
    for(const a of [-1,1])for(const b of [-1,1])
      pillar(x+a*w*.34,.12,z+b*d*.34,.092,h-.25,gold,6);
    floor(x,.014,z,w*1.3,d*1.38,0x142738);
  }
  function folio(x,z,y=1.11){
    for(const s of [-1,1]){
      box(x+s*.37,y,z,.742,.077,.97,red);
      const p=[x,y+.114,z+.44],q=[x+s*.7,y+.228,z+.44];
      quad(p,q,[q[0],q[1],z-.44],[x,y+.114,z-.44],0xffdc9a);
      for(let i=0;i<8;i++)line([x+.09*s,y+.14,z+.35-i*.089],[x+.61*s,y+.225,z+.35-i*.089],.009,brass);
    }
    candle(x-.93,y,z+.27,1.18);
  }
  function gallery(){
    stand(-4,9,2.65,2.35,1.01);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=-4+(i-3.5)*.253,z=9+(j-3.5)*.253;
      floor(x,1.025,z,.253,.253,(i+j)%2?blue:ink);
      if(j===0||j===7||((i===2||i===5)&&j===3)){
        const color=j<3?red:hot;
        pillar(x,1.031,z,.1,.23,color,7,.044);pillar(x,1.261,z,.081,.105,color,7,.033);
      }
    }
    pillar(0,0,12,1.81,.28,brass,10);
    pillar(0,.27,12,1.65,1,deep,10,1.14);
    pillar(0,1.26,12,1.23,.166,gold,10);
    disc(0,1.44,12,1.12,white,15,false);
    stand(4,9,2.41,1.83,1.08);
    disc(4,2.26,9,1.13,white,15,true,1);
    ring(4,2.26,9,1.16,.063,gold);
    for(const x of [-4,4])flag(x,3,16.6,2.46,5.8);
  }
  function observatory(){
    stand(-3.1,8.1,2.25,1.48,1.11);folio(-3.1,8.1);
    pillar(0,0,12.1,1.55,.26,brass,12);
    pillar(0,.26,12.1,1.14,1.09,deep,12,.71);
    pillar(0,1.32,12.1,1.15,.1,gold,12);
    for(let i=0;i<3;i++)at(3.1,0,8.1,i*TAU/3,()=>line([0,0,.79],[0,1.9,0],.064,gold));
    line([2.2,1.63,7.55],[3.79,2.67,8.59],.16,brass);
    line([2.46,1.80,7.72],[3.39,2.41,8.33],.166,navy);
    line([2.28,1.69,7.6],[2.39,1.76,7.67],.18,shine);
    line([2.13,1.59,7.51],[2.22,1.64,7.565],.106,deep);
    line([3.15,2.25,8.17],[3.23,2.3,8.22],.176,gold);
    line([3.42,2.42,8.34],[3.85,2.72,8.625],.223,gold);
    line([3.53,2.497,8.41],[3.79,2.67,8.59],.237,navy);
    line([3.84,2.713,8.619],[3.91,2.761,8.664],.24,shine);
    ring(0,3.12,12.1,2.45,.045,gold);
    for(let i=1;i<=4;i++)ring(0,3.11,12.1,.54*i,.018,shine,false,0,32);
    glimmer(0,3.12,12.1,3.85,0xffbd51,.68);
  }
  function workshop(){
    stand(-4,9,3.2,1.84,1.11);
    box(-4,1.1,9.25,.38,.81,.32,brass);
    box(-4,1.6,9.17,2.93,1.88,.15,ink);
    face(-4,1.68,9.081,2.78,1.72,white,13,1);
    box(-4,1.11,8.53,1.86,.09,.5,deep);
    stand(0,12,3,2.23,1.1);
    pillar(0,1.1,12,.82,.16,brass);
    // An enamel figure on the miniature bench.
    for(const s of [-1,1]){
      box(s*.23,1.26,12,.31,.63,.43,deep);
      pillar(s*.43,1.88,12,.19,.54,blue,8,.278);
      pillar(s*.43,2.36,12,.3,.15,gold,8,.19);
    }
    pillar(0,1.7,12,.4,.69,0x3465a2,8,.5);
    pillar(0,2.39,12,.31,.49,0x347ac0,8,.25);
    face(0,2.59,11.686,.43,.069,shine);
    box(0,2.82,12,.087,.35,.55,red);
    disc(.49,2.01,11.53,.46,white,15);
    for(let j=0;j<6;j++){
      pillar(-1.14+j*.43,1.1,11.2,.148,.253,[red,blue,hot,brass,gold,ink][j]);
      pillar(-1.14+j*.43,1.35,11.2,.154,.065,ink);
    }
    pillar(4,0,9,1.05,.51,ink,12);
    pillar(4,.5,9,1.05,.29,red,12,.81);
    // JiJi's heraldry marks his exhibit. The cat himself is free to roam.
    pillar(4,.76,9,.28,.69,brass,8,.17);
    box(4,.86,9,1.87,1.93,.13,gold);
    face(4,.919,8.926,1.75,1.81,white,6,1);
    glimmer(4,2.45,8.86,.61,0xffb333,.73);
  }
  function study(){
    for(const s of [-1,1])at(s*4.23,0,7.5,s*PI/2,()=>{
      for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
        face(i*4.8,j*4.11,-.08,4.77,4.095,white,7);
        box(i*4.8+2.39,j*4.11,-.135,.12,4.11,.231,brass);
      }
      balustrade(0,4.1,-1.15,14.82);
      box(0,4,.05,15,.18,2.8,brass);
    });
    stand(-2.65,8,2.38,1.67,1.11);folio(-2.65,8);
    stand(2.65,8,2.3,1.65,1.11);
    box(2.65,1.11,8,1.25,.098,.72,hot);
    pillar(2.65,1.212,8,.19,.053,red);
    candle(3.5,1.11,8.38,1.2);
    box(0,0,12.8,3.43,5.71,.32,brass);
    face(0,1.18,12.63,3.11,4.22,white,12);
    for(const s of [-1,1]){
      for(let i=0;i<8;i++)box(s*1.18,1.07+i*.6,12.51,.14,.14,.15,gold);
      brazier(s*1.58,0,11.72);
    }
  }
  function annex(name,w,d){
    const r=name==='observatory'?2.3:name==='study'?1.83:2.2;
    const high=name==='observatory'?14:10;
    paving(w*2,d,0);
    carpet(0,0,2.79,d-3);
    for(const s of [-1,1]){
      at(s*w,0,d/2,PI/2*s,()=>{
        wall(0,0,0,d,high);
        if(name!=='study')for(const x of [-d/3,0,d/3]){
          windowAt(x,1.22,-.22,3.44,high-2.31);
          column(x-2.34,-.27,high-1,0,.53);
        }
      });
      wall(s*(w+r)/2,0,.16,w-r,high);
      column(s*r,.4,4,0,.56);
    }
    arch(0,4,.29,r,2.2,high,.2);
    wall(0,high,.19,w*2,3,deep);
    wall(0,0,d,w*2,high+3);
    vault(w,0,d,high-1,3.75,3);
    for(const s of [-1,1]){
      column(s*(w-.91),d-.93,high-1,0,.66);
      brazier(s*(w-1.41),0,4,1.20);
    }
    if(name==='observatory'){
      disc(0,8.24,d-.27,4.37,white,5,true,1);
      ring(0,8.24,d-.47,4.47,.153,gold);
    }else{
      windowAt(0,1.55,d-.16,4.77,7.97);
      chandelier(0,6.85,5.42,1.24,10);
    }
    ({workshop,gallery,'great-hall':gallery,study,observatory})[name]();
    motes(2*w,d,0,9,207);
  }
  function terrace(){
    paving(9,11,0);
    for(const s of [-1,1]){
      wall(s*3.16,0,.31,2.66,16,deep);
      at(s*4.45,0,5.5,s*PI/2,()=>balustrade(0,0,0,11));
      brazier(3.37*s,0,9.7,1.16);
      at(s*4.56,0,7.95,s*PI/2,()=>wall(0,-3,0,15.5,16,deep));
      flag(4.29*s,3.5,7,1.6,5.52);
    }
    arch(0,4,.4,1.83,1.7,16,.2);
    balustrade(0,0,11,9);
    // A distant illuminated city and the ring of watchtowers seen from the parapet.
    for(let i=0;i<60;i++){
      const x=rand()*94-47,z=19+rand()*35,h=rand()*12-3,r=1+rand()*2;
      pillar(x,-18,z,r,h+18,deep,8,r,1);
      pillar(x,h,z,r*1.09,rand()*6+3,i%2?red:navy,8,0);
      for(let j=0;j<4;j++)face(x,h-1.5-j*1.84,z-r,.3,.86,hot,0,1);
    }
    for(let j=0;j<25;j++)pillar(j*6-72,-30,57+rand()*9,11,37+rand()*16,blue,5,0);
    glimmer(0,19.15,46,26,0xffcf73,.65);
    disc(0,19.15,46,6,hot,0,true,1);
    for(let j=0;j<360;j++)glimmer((rand()-.5)*150,rand()*60,54,.068+rand()*.137,hot,2);
    motes(11,12,0,12,125);
  }
  for(const [key,[x,y,z,r,w,d]] of Object.entries(wings)){
    if(key==='hall')continue;
    at(x,y,z,r,()=>{
      if(key==='sea')seaCourt(b,{arch,flag,paving,windowAt,column},wings.hall[4]);
      else if(key==='terrace')terrace();
      else annex(key,w,d);
      furnish(b,key);
    });
    rooms[key]=b.finish();
  }
  // Build the hidden floor on first descent, without changing the hall's seed.
  rooms.bedroom=()=>buildSuite(b,{arch,wall,column,vault,windowAt,carpet,flag,candle,chandelier,motes});
  rooms.cellar=()=>buildCellar(b,{wall,arch,column,vault,paving,candle,motes});
  return rooms;
}

export function liveObjects(b,key,t,event=-1){
  const {at,glimmer,line,tri,box,face,disc,ring,pillar}=b;
  if(key==='bedroom')return lampLight(b,t,event>0);
  if(key==='cellar')return moonwell(b,t,event>0);
  const [x,y,z,a]=wings[key];
  at(x,y,z,a,()=>{
    mechanisms(b,key,t);
    if(key==='hall' && event>=0 && event<16){
      // Eight streams unspool from the rose, cross over the stairs and wrap
      // around the inlaid sun. Each has a luminous leading edge and tail.
      function stream(i,v){
        const a=i*TAU/8+v*8.76;
        const turn=min(1,v*1.55),e=turn*turn*(3-2*turn);
        const r=3.44+sin(v*PI)*1.38;
        return [r*cos(a),15.48+sin(a)*r*(1-e)-e*(11.3+sin(a*2)*1.49)+
          max(0,v-.8)**2*173,31.34-19.34*e+sin(a)*r*e];
      }
      const u=event/16;
      const power=min(1,7*u,7*(1-u));
      glimmer(0,15.48,31.16,7.8,0xffcc66,power*.71);
      for(let i=0;i<8;i++){
        const p=(u-.043*i)*1.65;
        for(let j=0;j<34;j++){
          const f=p-j*.0048;
          if(f<0||f>1)continue;
          const [x,y,z]=stream(i,f);
          const v=(1-j/34)*power;
          const color=i%3?0xffc45c:0x82edff;
          if(j===0){
            glimmer(x,y,z,1.29,color,1.1*v);
            line([x,y-.25*v,z],[x,y+.25*v,z],.024,hot,1);
            line([x-.16*v,y,z],[x+.16*v,y,z],.024,hot,1);
          }
          if(j>0)line([x,y,z],stream(i,f+.0048),.024*v,color,1);
          glimmer(x+.08*sin(j),y+.21*cos(i+j*9),z,.17*v,color,1.9*v);
        }
      }
    }
    if(key==='terrace'){
      for(let i=0;i<7;i++){
        const u=(t*.094+i*.2)%1;
        if(u>.42)continue;
        for(let j=0;j<23;j++){
          const v=u-j*.0018;
          glimmer(-19+84*v,20-43*v+(i%4)*3,38+i,.28,hot,(1-j/23)*1.45);
        }
      }
    }
    if(key==='hall'){
      // A flight of folded swifts wheels under the dome. Wing roots stay
      // attached while the tips sweep up, forward, then down.
      for(let i=0;i<7;i++){
        const u=.27*t-.29*i;
        at(5.2*sin(u),7+1.12*sin(2*u+i*.75)+.68*cos(t*.76+i),15+8*cos(u),u+1.57,()=>{
          for(const s of [-1,1]){
            const beat=sin(5.6*t+i*2);
            const a=[.26*s,.15*beat,.056],p=[.59*s,.43*beat-.069,-.28+.16*beat];
            tri([0,0,.23],a,[0,0,-.236],shine,1,1);
            tri(a,p,[0,0,-.12],hot,1,1);
          }
          glimmer(0,0,0,.68,gold,.37);
        });
      }
      // A moving constellation of floating book-lights over the floor inlay.
      for(let i=0;i<11;i++){
        const r=2.55+sin(i)*.39,u=i*TAU/11+t*.19;
        at(r*sin(u),3.09+1.18*sin(2*u+t*.68)+.84*sin(i),12+r*cos(u),u,()=>{
          pillar(0,0,0,.072,.347,hot,6,.072,0,1);
          pillar(0,.346,0,.048,.19,0xffbf5f,5,0,0,3);
          glimmer(0,.53,0,.73,0xffaf46,1.05,20);
        });
      }
    }else if(key==='great-hall'){
      at(0,3.03+.22*sin(t),12,t*.65,()=>{
        for(let i=0;i<5;i++)at(0,0,0,TAU*i/5,()=>{
          const p=[0,0,1.08],q=[1.08*sin(TAU/5),0,1.08*cos(TAU/5)];
          for(const s of [-1,1]){
            tri(p,q,[0,s*1.5,0],i%2?0x20878f:0x4873ac,s>0?1.61:.72,1);
            line(p,[0,s*1.5,0],.018,hot,1);
          }
          line(p,q,.025,gold,1);
        });
      });
      for(let i=0;i<3;i++)at(-4+(i-1)*.59,1.83+.22*sin(i+t),9,sin(i+t)*.4,()=>face(0,0,0,.51,.76,white,i===1?6:15,1));
      line([4,2.26,8.95],[4+.97*cos(t),2.26+.97*sin(t),8.95],.024,hot,1);
      glimmer(0,3,12,3.31,0x69defe,.42);
    }else if(key==='observatory'){
      pillar(0,2.68,12.1,.06,.44,hot,12,.45,0,1);
      pillar(0,3.12,12.1,.45,.44,hot,12,.06,0,1);
      for(let i=1;i<=4;i++){
        const a=t*(1.44-.29*i)+i*3.1,r=.09+i*.045;
        at(.54*i*sin(a),3.11,12.1+.54*i*cos(a),t,()=>{
          const col=[0,0x46d6d5,0xe96637,0xffb434,0x4ca3e1][i];
          pillar(0,-r,0,r*.32,r,col,12,r,0,1);
          pillar(0,0,0,r,r,col,12,r*.32,0,1);
          if(i===3)ring(0,0,0,r*1.56,.018,hot,false,1,24);
          glimmer(0,0,0,r*3,col,.61);
        });
      }
    }else if(key==='workshop'){
      for(let i=0;i<6;i++){
        const p=(t*.37+i/6)%1;
        glimmer((-1.14+i*.43)*(1-p),1.38+1.48*sin(PI*p)+.83*p,11.2+.66*p,.174,hot,2);
      }
      glimmer(-5.12+t*.52%2.28,2.28+.34*abs(sin(t*2)),9.04,.145,hot,2);
    }else if(key==='study'){
      const x=-2.59+(t*.215)%.45;
      line([x,1.34,8],[x+.34,2.19+.05*sin(t*9),8.27],.031,brass);
      tri([x+.13,1.69,8.11],[x+.51,2.35,8.34],[x+.13,2.07,8.24],hot);
      for(let i=0;i<5;i++)at(2.65+.4*sin(t+i),2+i*.56+.24*sin(t+i),8+.52*cos(t+i),t+i,()=>box(0,0,0,.69,.082,.46,i%2?red:brass));
    }
  });
  return b.finish();
}
