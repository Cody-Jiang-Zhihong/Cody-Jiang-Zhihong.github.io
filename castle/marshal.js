// The supper table is west of the aisle. Leave room for a visitor to walk
// between it and the marshal, and for the cloak to fall inside the parapet.
export const marshal=['terrace',11.64,40.45,1.08,'marshal',4.5];
export const scale=1.15;
const gold=0xe69530,bronze=0x85441e,bright=0xffda79,red=0xb20c27,ivory=0xfff4d7;
const {sin,cos,PI}=Math;
export function marshalPose(time){
  const [,x,z,yaw,,y]=marshal;
  // A slow glance over the left shoulder. Keep the grip and the ferrule still.
  const u=Math.max(0,Math.min(1,(sin(time*.36-1.82)-.32)*1.75));
  const look=u*u*(3-2*u),rise=.012*sin(time*1.48);
  const body=yaw+.235*look+.018*sin(time*.71);
  return {legs:[x,y,z,yaw],arms:[x,y,z,yaw],coat:[x,y+rise,z,body],
    helm:[x,y+rise,z,body-.224+1.46*look+.079*sin(time*.93)]};
}

export function mantle({tri,quad,line},gem){
  // Sweep the train to one side. The lining and gilded hem follow every fold.
  const pleat=(i,t)=>{
    const u=i/9-1,wave=cos(i*PI+.37*t);
    return [u*(.73+.38*t)+.17*t*t,2.34-2.28*t+t*(.067*u*u+.022*wave),
      .33+.68*t+.079*wave-(.32+.27*t)*u*u];
  };
  for(let i=0;i<18;i++){
    for(const [a,d] of [[0,.38],[.38,.76],[.76,.945],[.945,.965],[.965,1]]){
      quad(pleat(i,a),pleat(i+1,a),pleat(i+1,d),pleat(i,d),a===.945?gold:i%2?0x82081e:0xd4162e);
    }
    line(pleat(i,.918),pleat(i+1,.918),.007,bright);
  }
  for(const i of [0,18])for(let j=0;j<8;j++)line(pleat(i,j/8),pleat(i,(j+1)/8),.016,gold);

  // Two scalloped ranks of ivory locks around the cuirass. Each lock has
  // a raised ridge and a darker underside, from the chest to the nape.
  for(let row=0;row<2;row++){
    const n=row?25:33,offset=row?.025:0;
    const p=(a,k,h)=>[sin(a)*(.95-.38*k),2.43-.17*(1-k)+h,.02+cos(a)*(.52-.23*k)];
    for(let i=0;i<n;i++){
      const a=-2.72+5.44*i/(n-1)+offset;
      const k=row?.4:0,len=.17+.094*sin(i*7.6)**2;
      const l=p(a-.153,k,.035),r=p(a+.153,k,.035);
      const root=p(a,.91,.067),ridge=p(a,k+.21,.165+.03*cos(i*2.7)),end=p(a+.036,k-.09,-len);
      tri(root,l,ridge,ivory,.92);tri(root,ridge,r,0xfffdf5,1.06);
      tri(l,end,ridge,0xe2d8c8,.94);tri(r,ridge,end,ivory,1.07);
      tri(end,l,r,0xbda98a);
    }
  }
  // A pair of fine chains from the mantle clasps.
  for(const s of [-1,1]){
    gem(.404*s,2.12,-.45,.084,red);
    for(let j=0;j<7;j++){
      const f=t=>[s*.404*t,1.87+.25*t*t,-.466+.018*t];
      line(f(j/7),f((j+1)/7),.013,j%2?gold:bright);
    }
  }
}

// A small sculpted lion mask on the outward shoulder.
export function lion({at,tri,line},shell,gem){
  at(.93,2.07,-.09,-1.21,()=>{
    for(let i=0;i<16;i++){
      const a=PI*i/8;
      const atR=(r,d,z)=>[r*sin(a+d),r*cos(a+d),z];
      const l=atR(.145,-.3,-.04),r=atR(.145,.3,-.04),c=atR(.17,0,-.107);
      const tip=atR(.24+.06*sin(i*4)**2,.16,-.034);
      tri(l,c,tip,bright);tri(c,r,tip,bronze);
    }
    shell(0,0,0,.15,.126,[[-.146,.32],[-.046,.91,gold],[.09,1,bright],[.16,.59,gold],[.18,0,bright]]);
    for(const s of [-1,1]){
      line([s*.026,.018,-.131],[s*.102,.058,-.096],.016,bronze);
      gem(s*.063,.022,-.129,.019,0x45d9f1);
      tri([s*.021,-.036,-.152],[s*.099,-.069,-.099],[0,-.148,-.139],bright);
    }
    tri([-.048,-.037,-.155],[.048,-.037,-.155],[0,-.084,-.16],0x392126);
  });
}

export function axe({at,tri,quad,pillar,line,glimmer},gem){
  at(-.815,-.005,-.428,-.79,()=>{
    pillar(0,0,0,.046,2.97,0x19182a,10);
    for(const y of [0,.17,.56,1.47,1.82,2.18,2.39,2.9]){
      pillar(0,y,0,.065,.062,gold,10,.064);
      pillar(0,y+.062,0,.067,.015,bright,10);
    }
    pillar(0,0,0,.091,.19,bronze,10,.052);
    pillar(0,2.4,0,.095,.57,gold,8,.075);
    pillar(0,2.95,0,.077,.278,bright,8,0);
    // Crescent sections taper to a shared luminous cutting edge.
    const edge=(t,d=0)=>[-.77+.195*t*t,2.669+.572*t,d];
    const bevel=(t,d)=>[-.625+.186*t*t,2.669+.437*t,d];
    const neck=(t,d)=>[-.05,2.669+.123*t,d];
    for(const s of [-1,1]){
      for(let i=-6;i<6;i++){
        const a=i/6,b=(i+1)/6;
        quad(neck(a,s*.084),neck(b,s*.084),bevel(b,s*.055),bevel(a,s*.055),i>=0?0x538aba:0x354669);
        quad(bevel(a,s*.055),bevel(b,s*.055),edge(b),edge(a),0x73dfff,0,1,.83+.13*cos(i*.9));
        if(s===1)line(edge(a),edge(b),.012,0xd4ffff,1);
        line(bevel(a,s*.055),bevel(b,s*.055),.014,bright);
      }
      for(const d of [-1,1]){
        const end=bevel(d,s*.055);
        line(neck(d,s*.084),end,.027,gold);
        tri(neck(d,s*.084),neck(d,-s*.084),bevel(d,s*.055),bronze);
        tri(bevel(d,s*.055),bevel(d,-s*.055),neck(d,-s*.084),gold);
        tri([-.057,2.669,s*.10],[-.456,2.669+d*.171,s*.078],[-.414,2.669,s*.102],bright);
        tri([0,2.669+d*.158,s*.07],[.25,2.669,s*.014],[0,2.669,s*.112],gold);
      }
      at(0,2.669,s*.106,s>0?PI:0,()=>gem(0,0,0,.095,red));
    }
    glimmer(-.738,2.68,-.03,.35,0x56dbff,.46);
  });
}

// Reuse the untextured facets' UV and atlas slots for their local normals.
// The crest, gem lights and luminous edge keep their regular materials.
export function dress(parts,size=scale,material=8){
  for(const {opaque,light} of Object.values(parts)){
    for(const m of [opaque,light]){
      for(let i=0;i<m.length;i+=10)for(let j=0;j<3;j++)m[i+j]*=size;
    }
    const m=opaque;
    for(let i=0;i<m.length;i+=30){
      if(m[i+9]!==0)continue;
      const a=m[i+10]-m[i],b=m[i+11]-m[i+1],c=m[i+12]-m[i+2];
      const d=m[i+20]-m[i],e=m[i+21]-m[i+1],f=m[i+22]-m[i+2];
      const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d,length=Math.hypot(x,y,z);
      if(!length)continue;
      for(let j=i;j<i+30;j+=10){
        m[j+3]=x/length;m[j+4]=y/length;m[j+8]=z/length;m[j+9]=material;
      }
    }
  }
}
