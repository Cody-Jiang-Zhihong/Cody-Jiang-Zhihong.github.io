import {east,stairwell,suite,marines,sentries,gateX,gateZ,top} from './levels.js?v=home3';
import {sentinel} from './watch.js?v=home3';

const {PI,sin,cos,abs}=Math;
const walnut=0x552331,oak=0xa04b27,red=0xb02438,ink=0x182335,velvet=0x204973,
      gold=0xd6933d,gilt=0xffc778,ivory=0xffe5b8,sky=0x74dcff,teal=0x197b70;

function plant(b,x,y,z,k=1){
  const {pillar,at,quad,line}=b;
  at(x,y,z,0,()=>{
    pillar(0,0,0,.215*k,.48*k,teal,12,.34*k);
    pillar(0,.438*k,0,.357*k,.07*k,gold,12);
    pillar(0,.508*k,0,.31*k,.02*k,walnut,9);
    for(let i=0;i<16;i++)at(0,.51*k,0,i*2.399,()=>{
      const l=i/16,h=(.55+.87*l)*k,d=(.73-.57*l)*k;
      const tip=[0,h*(.64+l*.52),d],mid=[0,h*.89,d*.54];
      for(const s of [-1,1])quad([0,0,0],[s*k*.121,h*.71,d*.39],tip,mid,
        s>0?0x42945c:0x78b269,0,0,.73+.29*sin(i));
      line([0,0,0],mid,.011*k,0x779347);
    });
  });
}
function books(b,x,y,z,n){
  for(let i=0;i<n;i++)b.at(x,y+i*.096,z,.26*sin(i*5.14),()=>{
    const c=[velvet,red,teal,walnut][i%4];
    b.box(0,0,0,.513,.09,.333,c);
    b.face(0,.014,-.168,.47,.064,ivory);
    b.box(-.186,.09,0,.018,.005,.32,gold);
  });
}
function cup(b,x,y,z){
  b.pillar(x,y,z,.171,.028,ivory,10);
  b.pillar(x,y+.025,z,.072,.161,0xffe8c0,12,.112);
  b.pillar(x,y+.176,z,.114,.019,gold,12);
  b.pillar(x,y+.195,z,.1,.004,walnut,12);
  b.ring(x+.109,y+.122,z,.055,.014,ivory,true,0,10);
}

export function hearthside(b,{candle}){
  const {box,at,glimmer,pillar,disc,line}=b;
  for(const [x,z] of marines)sentinel(b,x,z,Math.sign(x));
  for(const s of [-1,1]){
    const c=s<0?sky:gilt;
    at(s*gateX,0,gateZ,0,()=>{
      pillar(0,.07,0,.29,.13,ink,8,.24);
      pillar(0,.2,0,.18,.91,oak,8,.13);
      pillar(0,1.11,0,.19,.12,gold,8,.275);
      pillar(0,1.23,0,.208,.465,c,6,.208,0,1);
      pillar(0,1.696,0,.306,.24,ink,6,.049);
      for(let i=0;i<6;i++)at(0,0,0,i*PI/3,()=>box(0,1.224,.188,.024,.49,.024,gold));
      glimmer(0,1.48,-.2,1.02,c,.86);
    });
    plant(b,s*6.17,0,3.29,1.23);
    plant(b,s*12.62,0,6.66,1.63);
    plant(b,s*5.94,4.5,30.45,1.14);
  }
  // In the reading nook, someone has just set the tea down.
  at(11.18,0,19.87,-.16,()=>{
    disc(0,.034,0,1.8,red,0,false);
    for(const r of [1.5,1.7])b.ring(0,.046,0,r,.018,gold,false);
    pillar(0,.04,0,.53,.26,walnut,10,.203);
    pillar(0,.3,0,.154,.58,oak,10,.294);
    pillar(0,.88,0,.94,.079,gold,18);
    pillar(0,.96,0,.924,.05,walnut,18);
    cup(b,-.39,1.01,-.22);books(b,.18,1.01,.36,2);
    candle(.413,1.013,-.24,.92);
    for(const s of [-1,1])at(-.64,0,s*1.57,s*-.35+(s===-1?PI:0),()=>{
      for(const d of [-1,1])for(const j of [-1,1])box(d*.441,0,j*.4,.11,.52,.11,oak);
      box(0,.439,0,1.14,.26,.98,teal);
      box(0,.61,.42,1.12,.91,.228,teal);
      box(0,1.472,.42,1.16,.065,.256,gold);
      for(const d of [-1,1])box(d*.53,.63,0,.129,.309,.99,oak);
      box(-.11,.721,.243,.574,.534,.165,s<0?red:ivory);
    });
    for(let i=0;i<3;i++)line([-.39+.09*i,1.013,.02],[-.42+.09*i,1.022,-.091],.016,gold);
  });
}

export function buildSuite(b,helpers){
  const {at,box,face,floor,line,quad,disc,pillar,ring,glimmer}=b;
  const {wall,arch,windowAt,carpet,vault,flag,candle,chandelier,motes}=helpers;
  const start=top(east),door=suite.door,end=suite.back;
  at(14,east.end,east.z,PI/2,()=>{
    stairwell(b,east,helpers);
    // Upper landing. The front doors open against the bedroom wall.
    floor(0,0,(start+door)/2,9.6,door-start,0x8a7e70,2);
    vault(4.8,start,door,5.38,2.4,2);
    carpet(0,start,3.11,door-start);
    for(const s of [-1,1]){
      wall(s*(4.8+east.radius)/2,0,start,4.8-east.radius,8);
      wall(s*3.36,0,door,3.12,8,0x496784);
      at(4.8*s,0,(start+door)/2,s*PI/2,()=>{
        wall(0,0,0,door-start,7.9,0x44576d);
        windowAt(0,1.23,-.23,2.5,4.29);
      });
      flag(3.52*s,1.28,door-.23,1.52,4.56);
      for(const x of [1.75,4.47]){
        pillar(s*x,0,door-.11,.18,3.6,oak);
        for(const h of [0,.31,3.27])pillar(s*x,h,door-.11,.23,.127,gold);
      }
      pillar(s*3.33,0,15.19,.283,1.36,walnut,8,.192);
      pillar(s*3.33,1.32,15.19,.37,.14,gold,8);
      for(let i=-1;i<=1;i++)candle(s*3.33+i*.192,1.46,15.19,i?1.01:1.5);
      box(s*2.61,0,door+.28,1.69,3.52,.11,walnut,10);
      for(const h of [.18,1.74,3.37])box(s*2.61,h,door+.35,1.7,.06,.06,gold);
    }
    for(const [x,z] of sentries)sentinel(b,x,z,Math.sign(x),true);
    arch(0,3.48,door,1.74,2.13,8,.178);
    for(let i=-1;i<=1;i++)box(i*.236,5.99,door-.26,.084,.51,.06,gilt,0,1);
    chandelier(0,4.52,13.29,.92,8);
    // Quarter-sawn oak boards, panelled walls and a ribbed ceiling.
    for(let i=0;i<32;i++)for(let j=0;j<4;j++)
      floor((i-15.5)*.425,0,door+(j+.5)*(end-door)/4,.424,(end-door)/4,oak,10,0,.79+.12*sin(4*i+j*5));
    vault(6.8,door,end,6.36,2.56,3);
    wall(0,0,end,13.6,9.15,0x4e5e79);
    for(const s of [-1,1]){
      wall(s*5.8,0,door,2,9.13,0x4e5e79);
      at(s*6.8,0,(end+door)/2,s*PI/2,()=>{
        wall(0,0,0,end-door,7.1,0x445679);
        for(let i=0;i<12;i++)box(i-5.5,0,-.15,.956,1.22,.109,walnut,10);
        box(0,1.2,-.15,12.3,.08,.21,gold);
        for(const x of [-4.47,4.47]){
          face(x,.5,-.3,2.69,4.14,0xffffff,7);
          for(const a of [-1,1])box(x+a*1.33,.48,-.45,.117,4.22,.22,oak);
          for(const y of [.5,4.59])box(x,y,-.45,2.72,.12,.22,gold);
        }
      });
      windowAt(s*4.63,1.18,end-.24,3.09,5.34);
      for(const k of [-1,1])for(let i=0;i<6;i++){
        const x=s*4.63+k*1.54,fold=.095*cos(i*PI);
        const p=(h,u)=>[x+k*(i-2.5+u)*(.093+.043*cos(h*1.3))-.25*k*cos(h),h,end-.57+fold-.11*u*cos(i*PI)];
        for(let j=0;j<12;j++)quad(p(.12+.54*j,0),p(.12+.54*j,1),p(.66+.54*j,1),p(.66+.54*j,0),red,0,0,.77+.23*(i%2));
      }
      plant(b,s*4.8,.01,27.22,1.18);
    }
    carpet(0,17.1,3.21,5.99);
    floor(0,.041,24.67,7.96,5.09,velvet);
    for(const s of [-1,1]){
      floor(s*3.84,.044,24.67,.049,4.93,gilt);
      floor(0,.044,24.67+2.405*s,7.68,.053,gilt);
    }
    // Linen folds, quilt, crimson throw and four carved bedposts.
    const bed=suite.bed;
    box(0,.24,bed,3.78,.49,4.27,walnut,10);
    box(0,.71,bed,3.8,.13,4.29,gold);
    box(0,.84,bed,3.62,.385,4.16,ivory);
    box(0,.31,bed+2.02,3.8,2.31,.24,walnut,10);
    box(0,1.41,bed+1.84,3.51,1.09,.141,velvet);
    for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)disc(i*.347,1.73+.45*j,bed+1.748,.039,gilt,0,true,0,8);
    for(let i=0;i<36;i++){
      const p=(k,v)=>{const u=(k/18-1);return [1.94*u,1.314-.442*abs(u)**23+.038*sin(k*1.32+v)+.042*cos(u*9-v*1.5),bed+v]};
      for(const [a,d,c] of [[-2.09,-1.73,red],[-1.73,-1.64,gilt],[-1.64,-1.06,red],[-1.06,1.03,velvet],[1.03,1.17,ivory]])
        quad(p(i,a),p(i+1,a),p(i+1,d),p(i,d),c,0,0,.92+.12*cos(i*1.3));
      quad(p(i,-2.09),p(i+1,-2.09),[p(i+1,0)[0],.627,bed-2.11],[p(i,0)[0],.627,bed-2.11],red,0,0,.87+.13*sin(i));
    }
    for(const s of [-1,1]){
      at(.837*s,1.27,bed+1.38,.104*s,()=>{
        box(0,0,0,1.44,.357,.79,ivory);box(0,.047,-.31,1.22,.25,.24,0xfff2dd);
        box(0,.102,-.48,.674,.52,.29,s<0?red:teal);
      });
      for(const j of [-1,1]){
        const x=s*1.889,z=bed+2.06*j;
        pillar(x,0,z,.097,4.12,walnut,8);
        for(const y of [.23,1.17,3.73,4.07])pillar(x,y,z,.151,.108,gold,8);
        pillar(x,4.15,z,.14,.32,gilt,8,0);
      }
      box(s*1.89,3.8,bed,.185,.21,4.29,oak);
      for(let i=0;i<8;i++)box(s*(1.82+.09*sin(i*3)),.46,bed+1.214+i*.119,.132,3.44,.137,i%2?red:0x7e1933);
      box(s*3.14,0,26.04,1.059,.895,.98,walnut,10);
      box(s*3.14,.888,26.04,1.12,.112,1.02,oak);
      for(const h of [.13,.51]){
        box(s*3.14,h,25.533,.912,.303,.068,oak);disc(s*3.14,h+.143,25.49,.048,gilt,0,true,0,9);
      }
      pillar(s*3.14,1,26.04,.199,.134,gold);
      pillar(s*3.14,1.13,26.04,.04,.42,gold);
      if(s===1)books(b,2.9,1.012,25.77,2);
      else cup(b,-2.86,1.01,25.74);
    }
    for(const i of [-1,1])box(0,3.8,bed+2.055*i,3.83,.209,.16,walnut);
    for(let i=0;i<24;i++){
      const h=3.65-.213*sin(PI*(i%8)/8);
      box((i-11.5)*.153,h,bed-2.068,.158,4.01-h,.156,i%2?red:0x8b1a32);
      box((i-11.5)*.153,h-.03,bed-2.068,.158,.047,.17,gold);
    }
    disc(0,5.56,28.62,2.06,0xffffff,5,true,1);
    ring(0,5.56,28.54,2.13,.061,gold);
    glimmer(0,5.53,28.32,4.51,0x459dff,.45);
    // JiJi's basket, a ball of yarn, and slippers on the rug.
    pillar(2.96,.054,22.9,.794,.38,oak,16,.896);
    pillar(2.96,.388,22.9,.781,.06,ivory,16);
    ring(2.96,.42,22.9,.797,.099,teal,false,0,22);
    pillar(2.852,.439,22.84,.112,.209,red,9);
    for(const s of [-1,1])at(-1.41+.17*s,.056,23.26+.058*s,-.19+s*.14,()=>{
      box(0,0,0,.24,.065,.472,ivory);box(0,.064,.064,.244,.105,.26,velvet);
    });
    // A late-night desk facing the west wall, with a glowing editor.
    at(-5.51,0,22.39,-PI/2,()=>{
      for(const s of [-1,1])box(1.479*s,0,0,.1,.97,1.31,oak);
      box(0,.966,0,3.31,.135,1.4,oak,10);
      box(0,1.1,.37,.147,.58,.115,ink);
      box(0,1.321,.32,1.87,1.071,.102,ink);
      face(0,1.394,.262,1.749,.923,0x102b46,0,1);
      for(let i=0;i<13;i++)for(let j=0;j<3;j++)
        face(-.633+j*.393+.089*sin(i*3),1.47+i*.061,.248,.094+.194*abs(sin(i*4+j)),.023,[sky,gilt,0xff999c][j],0,1);
      glimmer(0,1.87,.17,2.31,sky,.31);
      box(0,1.11,-.293,.984,.043,.37,ink);
      for(let i=0;i<10;i++)for(let j=0;j<3;j++)box(-.431+.097*i,1.158,-.411+.115*j,.084,.021,.098,0xa0bdc7);
      books(b,-1.179,1.11,0,4);cup(b,.92,1.11,-.26);
      box(0,.42,-1,.93,.21,.937,teal);
      box(0,.62,-1.39,.93,.87,.16,teal);
      pillar(0,0,-1,.12,.42,gold);
    });
    at(6.11,0,22.56,PI/2,()=>{
      box(0,.03,.13,3.68,5.66,.74,0x4b3736,1);
      box(0,0,-.63,3.76,.248,1.65,0x783f32);
      face(0,.23,-.26,2.391,1.69,0x25131a);
      for(const s of [-1,1])box(s*1.427,.188,-.61,.51,1.917,.86,oak,1);
      box(0,1.987,-.62,3.81,.277,1.033,walnut,10);
      box(0,2.236,-.62,3.87,.082,1.109,gold);
      for(let i=-3;i<=3;i++){
        pillar(i*.241,.268,-.7,.202,1.14+.39*cos(i*2.03),i%2?0xff741a:0xffbc3a,7,0,0,3);
        glimmer(i*.241,.83,-.91,1.246,0xff752e,.81,20);
      }
      books(b,-.974,2.328,-.71,3);
      candle(1.24,2.32,-.61,1.47);candle(.82,2.32,-.61);
      disc(0,3.863,-.31,1.02,velvet,0);
      ring(0,3.863,-.35,1.04,.045,gilt);
      line([0,3.863,-.41],[-.49,4.17,-.41],.033,ivory);
      line([0,3.863,-.41],[.14,4.45,-.41],.033,ivory);
    });
    motes(12,11,17,6,122);
  });
  return b.finish();
}
export function lampLight(b,t,dim){
  b.at(14,east.end,east.z,PI/2,()=>{
    for(const s of [-1,1]){
      const x=s*3.14;
      b.pillar(x,1.399,26.04,.352,.513,dim?0x446896:0xffcb79,12,.215,0,1);
      b.glimmer(x,1.64,26.04,dim?1.49:2.89,dim?sky:0xff8a32,dim?.58:.89);
      b.pillar(x,1.901,26.04,.227,.036,gold);
    }
    if(dim)for(let i=0;i<89;i++){
      const phase=i*2.4+t*.147,r=1.07+2.73*sin(i*1.069);
      b.glimmer(r*cos(phase),3.27+1.27*sin(i*4.3+t*.51),25+r*sin(phase),.092,i%4?sky:gilt,1.74);
    }
  });
  return b.finish();
}
