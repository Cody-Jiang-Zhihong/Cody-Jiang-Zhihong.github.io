// A separate floor, entered through the sun dial. Its navigation grid is
// disjoint from the wings upstairs, so a click cannot cross the ceiling.
const {sin,cos,PI,hypot,abs}=Math, tau=2*PI;
const ink=0x132238, stone=0x577a92, blue=0x275271, gold=0xd4944c, gilt=0xffdf94, pearl=0xc5ffff, cyan=0x52e8fc;
export const cellar={z:60,y:-8,well:14.6,steps:16,run:.375,rise:.1875};
export const inCellar=z=>z>=cellar.z-1;
export function cellarHeight(z,treads=false){
  const v=(z-cellar.z-1)/cellar.run;
  const steps=Math.min(cellar.steps,Math.max(0,treads?Math.floor(v):v));
  return cellar.y+(cellar.steps-steps)*cellar.rise;
}
export function cellarClear(x,z){
  const v=z-cellar.z,u=abs(x);
  if(v<.55||v>20.05||u>6.46)return false;
  if(v<7.46&&u>1.68)return false;
  if(hypot(x,v-cellar.well)<2.58)return false;
  for(const bay of [8.35,13.3,18.25]){
    if(hypot(u-4.56,v-bay)<1.14)return false;
  }
  return true;
}

export function buildCellar(b,{wall,arch,column,vault,paving,candle,motes}){
  const {at,face,box,line,floor,disc,ring,pillar,glimmer,beam}=b;
  const {well,steps,run,rise}=cellar;
  at(0,cellar.y,cellar.z,0,()=>{
    paving(15,14,7);
    vault(7.5,7,21,5.95,3.34,3);
    wall(0,0,21,15,9.4,blue);
    // A flight of copper-edged stone steps descends from the hidden door.
    floor(0,3,.5,4.5,1,stone,2);
    for(let i=0;i<steps;i++){
      const h=(steps-i)*rise,z=1+(i+.5)*run;
      box(0,h-.24,z,4.56,.24,run,stone,2);
      box(0,h-.01,z+run/2,4.5,.022,.044,gold);
      floor(0,h+.012,z,2.28,run,0x165365);
      for(const s of [-1,1])floor(s*.99,h+.015,z,.065,run,gilt,0,1);
    }
    wall(0,0,0,4.66,8.5,ink);
    face(0,2.99,.08,3.18,3.66,0xffffff,8);
    arch(0,5.65,.2,1.74,1.6,0,.16);
    glimmer(0,4.74,.17,2.6,0xffb136,.65);
    at(0,0,7,PI,()=>arch(0,4.14,0,2.27,2.2,9.4,.19));
    floor(0,8,3.5,4.6,7,stone,9);
    for(const s of [-1,1]){
      wall(s*4.875,0,7,5.25,9.4,blue);
      at(2.25*s,0,3.5,s*PI/2,()=>{
        wall(0,0,0,7,8);
        for(let i=0;i<3;i++){
          const z=1.42+2*i,y=4.18-i;
          box((3.5-z)*s,y-.27,-.22,.45,.26,.48,gold);
          candle((3.5-z)*s,y,-.31,.88);
        }
      });
      at(s*7.5,0,14,s*PI/2,()=>{
        wall(0,0,0,14,7.05,stone);
        for(const x of [-4.55,0,4.55]){
          face(x,.55,-.09,3.99,4.82,0xffffff,7);
          for(const k of [-1,1])box(x+2.04*k,.41,-.17,.13,5.05,.29,gold);
          for(const y of [.38,5.33])box(x,y,-.22,4.26,.17,.45,gold);
        }
      });
      for(const z of [8.35,13.3,18.25]){
        const x=s*4.56;
        column(x,z,6.69,0,.65);
        box(x,1.08,z-.52,.83,.19,.77,gold);
        for(let i=-1;i<=1;i++)candle(x+i*.235,1.27,z-.69,i===0?1.52:.91);
        at(x,0,z,PI/2,()=>arch(0,4.03,0,2.49,2.12,0,.14));
      }
      // Suspended lamps and chains follow the spring line of each arch.
      for(const z of [10.82,15.77]){
        const x=3.38*s;
        line([x,9.22,z],[x,3.57,z],.024,gold);
        pillar(x,2.65,z,0,.33,gold,8,.32);
        pillar(x,2.98,z,.23,.61,0xffc365,8,.23,0,1);
        pillar(x,3.59,z,.35,.33,gold,8,.04);
        for(let i=0;i<4;i++)at(x,0,z,i*PI/2,()=>box(0,2.96,.23,.037,.66,.037,ink));
        glimmer(x,3.28,z,2.29,0xff962e,.72,20);
      }
      for(const x of [3.26,5.4]){
        arch(s*x,4.21,20.73,.83,1.42,0,.128,1.02);
        for(const k of [-1,1])box(s*x+.83*k,.95,20.7,.14,3.26,.14,gold);
        glimmer(s*x,3.45,20.4,2.47,cyan,.48);
      }
    }
    // A moon dial catches the light behind the orrery.
    disc(0,5.63,20.73,2.74,ink,0);
    disc(0,5.63,20.68,2.56,0xffffff,5,true,1);
    for(const r of [2.58,2.83])ring(0,5.63,20.57,r,.055,gold);
    glimmer(0,5.61,20.22,5.9,0x40bffc,.63);
    for(const x of [-1.2,0,1.2]){
      beam([x-.6,8.7,18.5],[x+.5,8.7,18.5],[x+2,.35,12.8],[x-2,.35,12.8],0x69cffa,.41);
    }
    for(const r of [2.67,2.78,3.8])ring(0,.032,well,r,.018,gold,false,1,72);
    for(let i=0;i<32;i++)at(0,0,well,i*tau/32,()=>{
      const q=i%4===0;
      floor(0,.025,3.45,q?.075:.044,q?.65:.22,q?gilt:gold,0,1);
    });
    pillar(0,.015,well,2.28,.19,stone,32,2.11,1);
    pillar(0,.205,well,2.1,.23,ink,32,1.94);
    pillar(0,.435,well,1.94,.16,gold,32,2.2);
    disc(0,.61,well,2.09,0x128da7,0,false,1);
    ring(0,.62,well,2.14,.067,gilt,false,1,64);
    ring(0,.43,well,1.99,.02,cyan,false,1,64);
    glimmer(0,.76,well,4.29,0x13cfed,.51);
    for(let i=0;i<8;i++)at(0,0,well,tau*(i+.5)/8,()=>{
      pillar(0,.63,2.08,.115,.12,gold,6,.082);
      candle(0,.75,2.08,.64);
    });
    motes(13,13,7,7,118);
  });
  return b.finish();
}

// Rays swim in the light above the water. A travelling wave moves from
// each shoulder to the wing tip, while the tail lags behind the body.
function ray(b,t,k){
  const {tri,line,glimmer,quad}=b;
  const point=(u,v)=>{
    const a=abs(u),s=sin(t*2.14-a*2.5-v*.95);
    return [u*k,(.16*(1-a)+a*a*.54*s-v*.12)*k,((.51-v*1.21)*(1-a**.72)-.21*a)*k];
  };
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const u=i*sign/8,v=(i+1)*sign/8;
      for(let j=0;j<4;j++){
        quad(point(u,j/4),point(v,j/4),point(v,(j+1)/4),point(u,(j+1)/4),
          j===0?0x52ecff:j===3?0x2555b1:0x158bba,0,1,.7+.29*cos(i*.8+j+t));
      }
      line(point(u,0),point(v,0),.012*k,pearl,1);
      if(i%2)glimmer(...point(u,.2),.11*k,pearl,1.8);
    }
    tri(point(sign*.19,0),point(sign*.02,0),[sign*.22*k,.16*k,.68*k],cyan,1,1);
  }
  const tail=u=>[sin(t*2-5*u)*u*.14*k,(.04-.28*u+.13*u*cos(5*u-t))*k,(-.7-u*1.31)*k];
  for(let i=0;i<10;i++)line(tail(i/10),tail((i+1)/10),k*.014,cyan,1);
  glimmer(...tail(1),.14*k,pearl,1.5);
  glimmer(0,.02,0,1.19*k,0x48afff,.49);
}

export function moonwell(b,t,awake){
  const {at,quad,ring,line,glimmer}=b;
  at(0,cellar.y,cellar.z+cellar.well,0,()=>{
    const y=2.42+.085*sin(t*1.5),r=.72;
    // The central opal stays round from every side of the pool.
    const orb=(i,j)=>{
      const a=i*PI/12,u=j*tau/24;
      return [r*sin(a)*sin(u),y+r*cos(a),r*sin(a)*cos(u)];
    };
    for(let i=0;i<12;i++)for(let j=0;j<24;j++){
      quad(orb(i,j),orb(i,j+1),orb(i+1,j+1),orb(i+1,j),awake?0xffd888:0x9df5ff,0,1,.9+.22*cos(i*.32)+.072*cos(j*.8+i*.51+t));
    }
    for(const s of [-1,1])at(0,y,0,s*(.61+sin(t*.35)*.48),()=>{
      ring(0,0,0,1.19,.03,gold,true,1,48);
      ring(0,0,0,1.28,.011,gilt,true,1,48);
      for(let i=0;i<8;i++){
        const a=i*PI/4+s*t*.23;
        line([1.16*sin(a),1.16*cos(a),0],[1.34*sin(a),1.34*cos(a),0],.026,gilt,1);
        glimmer(1.32*sin(a),1.32*cos(a),0,.26,gilt,1.45);
      }
    });
    glimmer(0,y,-.87,2.32,awake?0xff9933:cyan,.38);
    for(let i=0;i<4;i++){
      const f=(t*.18+i*.25)%1;
      ring(0,.64,0,.24+f*1.78,.014,i%2?cyan:pearl,false,1,48);
    }
    for(let j=0;j<52;j++){
      const a=t*.49+j*2.4,h=(t*.26+j*.382)%1,d=1.75-h*.68;
      glimmer(d*cos(a),.67+h*1.94,d*sin(a),.068,(j%3)?cyan:gilt,1.75*sin(h*PI));
    }
    if(!awake)return;
    for(let i=0;i<5;i++){
      const a=t*(.34+i*.013)+i*2.47,d=2.71+i*.29;
      const h=3.65+.39*i+.59*sin(t*.86+i);
      at(d*sin(a),h,d*cos(a),a+PI/2,()=>ray(b,t+i*1.3,i===0?1.18:.49+.18*(i%3)));
    }
    for(let i=0;i<110;i++){
      const u=(i*.073+t*.129)%1,a=t*.64+i*2.39,d=1.23+u*2.6;
      glimmer(d*cos(a),.65+u*6.2,d*sin(a),.043+.069*(i%4)/4,i%3?cyan:gilt,2.15*sin(u*PI));
    }
  });
  return b.finish();
}
