import {engines,spool,impeller,ignition} from './airship.js?v=ignition1';
import {station} from './bastion.js?v=ignition1';
import {walkerParts,walkerPose} from './walker.js?v=ignition1';
import {buildHand,handPose} from './hand.js?v=constellation1';
import {loft,loftFloor,onFlight,overlooks} from './lofts.js?v=constellation1';
import {marshal} from './marshal.js?v=breakwater1';
import {sentryParts,posture} from './watch.js?v=breakwater1';
import {cellar} from './cellar.js?v=doorposts1';
import {flightAt,floorLevel,flights,run,west,posts} from './levels.js?v=doorposts1';
import {createOcean} from './tide.js?v=surf2';
import {seaLife,gateLeaves} from './shore.js?v=ignition1';
import {paintAtlas} from './glass.js';
import {builders,buildCastle,liveObjects,wings,localPoint,heightAt} from './masonry.js?v=ignition1';
import {companionShader} from './coat.js?v=onyx2';
import {drawJiJi} from './jiji.js?v=constellation1';

const vertex=`
precision highp float;
attribute vec3 position;
attribute vec2 tex;
attribute vec4 tint;
attribute float kind;
uniform vec4 post;
uniform vec2 hinge;
uniform vec4 sleeve;
uniform vec2 wrist;
uniform vec3 eye;
uniform vec4 look;
uniform vec2 lens;
uniform float clock;
varying vec3 colour;
varying vec2 uv;
varying vec3 wp;
varying float mode;
varying float depth;
void main(){
  vec3 p=position;
  if(kind==7.){
    float a=wrist.x,b=wrist.y;
    p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*(p.yz-vec2(0.,3.85))+vec2(0.,3.85);
    p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
    gl_Position=vec4(p.xy*sleeve.zw+sleeve.xy*p.z,p.z*.99-.43,p.z);
    colour=tint.rgb;uv=tex;wp=p;depth=p.z;mode=7.;return;
  }
  if(any(notEqual(post,vec4(0.)))){
    p.yz=mat2(hinge.x,hinge.y,-hinge.y,hinge.x)*p.yz;
    float c=cos(post.w),s=sin(post.w);
    p.xz=mat2(c,-s,s,c)*p.xz;
    p+=post.xyz;
  }
  float t=clock;
  float phase=dot(p,vec3(13.57,2.7,21.32));
  float gain=1.;
  vec2 offset=vec2(0.);
  if(kind==8.||kind==9.){
    vec3 n=vec3(tex,tint.w);
    float c=cos(post.w),s=sin(post.w);
    n.yz=mat2(hinge.x,hinge.y,-hinge.y,hinge.x)*n.yz;
    n.xz=mat2(c,-s,s,c)*n.xz;
    vec3 view=normalize(eye-p);
    if(dot(n,view)<0.)n=-n;
    vec3 key=normalize(kind==9.?vec3(-.76,.73,.33):vec3(-.78,.72,-.48));
    vec3 rim=normalize(kind==9.?vec3(.48,.67,-.85):vec3(.22,.75,1.));
    float a=max(0.,dot(n,key)),b=max(0.,dot(n,rim));
    float metal=step(.13,tint.r-tint.b)*step(.21,tint.g);
    float sheen=pow(max(0.,dot(n,normalize(key+view))),17.);
    float edge=pow(1.-clamp(dot(n,view),0.,1.),3.);
    vec3 light=vec3(.56,.51,.57)+a*vec3(.72,.63,.49)+b*vec3(.31,.4,.66);
    if(kind==9.){
      light+=vec3(.07,.16,.29)*b;
      metal=max(metal,.53);
    }
    colour=tint.rgb*light+metal*vec3(.59,.48,.32)*sheen+edge*vec3(.11,.16,.21);
  }
  if(kind==2.){
    float ripple=sin(tex.y*7.-t*2.5+p.x*1.3)+.43*cos(tex.y*12.-t*3.3+p.z);
    p.x+=.116*tex.y*ripple;p.z-=tex.y*(.18+.14*ripple);
    gain=.86+.14*ripple+.06*sin(tex.x*35.+p.y);
  }
  if(kind==3.){
    float f=sin(t*9.+phase)*.035;
    p.x+=f;p.y+=.042*cos(phase*.42+t*8.);gain=1.3+.12*sin(t*11.+phase);
  }
  if(kind>=10.){
    float size=mod(kind,10.);
    if(kind>=40.){
      p.x+=.51*cos(phase+t*.53);p.y+=.78*sin(phase*.78+t*.47);p.z+=.56*sin(phase*.5+t*.48);
      gain=.54+.46*sin(t*1.87+phase);
    }else if(kind>=30.){
      float f=fract(t*.63+phase*1.1);
      p.y+=f*1.08;p.x+=f*.22*cos(t*3.+phase);gain=1.-f;
    }else if(kind>=20.){
      gain=.88+.078*sin(phase+t*7.)+.04*sin(phase*3.+t*16.);
    }
    // A glow billboard can extend through the facade even when the glass
    // behind it is occluded. Only let light from the other side through the gate.
    if((eye.z< -4.)!=(p.z< -4.)){
      vec2 hit=mix(eye.xy,p.xy,(-4.-eye.z)/(p.z-eye.z));
      if(abs(hit.x)<14.&&hit.y<21.){
        gain*=(1.-smoothstep(2.55,2.75,abs(hit.x)))*(1.-smoothstep(6.5,6.72,hit.y));
      }
    }
    offset=(tex*2.-1.)*size;
  }
  vec3 q=p-eye;
  float f=q.z*look.y+q.x*look.x;
  vec3 v=vec3(q.x*look.y-q.z*look.x,q.y*look.w-f*look.z,f*look.w+q.y*look.z);
  v.xy+=offset;
  gl_Position=vec4(v.xy*lens,v.z*1.002-0.18,v.z);
  if(kind!=8.&&kind!=9.)colour=tint.rgb*gain*(kind>4.5?.81:1.);
  uv=(vec2(mod(tint.w,4.),floor(tint.w*.25))+.006+.988*tex)*.25;
  wp=p; mode=kind; depth=v.z;
  if(kind<-.5){uv=tex;colour=tint.rgb;depth=tint.w;}
}`;
const fragment=`
precision highp float;
varying vec3 colour;
varying vec2 uv;
varying vec3 wp;
varying float mode;
varying float depth;
uniform float clock;
uniform vec3 eye;
uniform sampler2D sheet;
uniform vec4 solar;
${companionShader}
float pool(vec3 p){return 1./(1.+dot(p,p));}
void main(){
  if(mode>8.5&&mode<9.5){
    vec3 paint=colour*mix(vec3(.59,.74,.99),vec3(1.,1.,1.),solar.x);
    paint+=colour*solar.y*vec3(.28,.084,.02);
    gl_FragColor=vec4(mix(paint,vec3(.09,.18,.32),smoothstep(7.,42.,depth)*.38),1.);
    return;
  }
  if(mode>7.5&&mode<8.5){
    gl_FragColor=vec4(mix(colour,vec3(.09,.16,.24),smoothstep(5.,28.,depth)*.23),1.);
    return;
  }
  if(mode>6.5&&mode<7.5){
    vec3 shade=mix(vec3(1.02,.95,.895),vec3(.83,.93,1.07),smoothstep(.06,.66,wp.x));
    gl_FragColor=vec4(colour*shade,1.);return;
  }
  if(mode<-.5){
    gl_FragColor=vec4(companion(),1.);
    return;
  }
  vec3 c=colour*texture2D(sheet,uv).rgb;
  if(mode>4.5){
    gl_FragColor=vec4(c*smoothstep(.16,.88,depth),1.);return;
  }
  vec3 p=wp;
  float t=clock;
  float high=step(23.96,p.z);
  float h=p.y-4.5*high;
  float x=abs(p.x);
  float z=p.z;
  vec3 colourOut;
  // The moon spans the edge of the bedroom lighting region.
  if(mode>.5&&mode<1.5&&z>75.&&p.y>16.){
    gl_FragColor=vec4(c*1.07,1.);return;
  }
  if(p.x< -14.001&&p.z>19.7){
    vec3 q=vec3(abs(z-${(west.z+cellar.axis).toFixed(2)}),p.y+${(-west.end).toFixed(2)},-p.x-${(14+cellar.offset).toFixed(2)});
    float lamp=pool((vec3(q.xy,abs(q.z-13.3))-vec3(3.38,3.25,2.475))*.86);
    lamp+=pool((vec3(q.xy,mod(q.z-5.185,4.95)-2.475)-vec3(4.56,1.95,0.))*1.26);
    lamp+=pool((q-vec3(1.25,4.7,.2))*.74);
    if(q.z<7.)lamp+=pool(vec3(abs(z-21.8)-1.61,p.y+clamp((-p.x-15.)*.5,0.,3.)-2.18,mod(q.z,2.333)-1.166)*.87);
    float water=pool((q-vec3(0.,1.65,14.6))*.39);
    float blue=pool((q-vec3(0.,5.6,20.))*.39);
    float wave=sin(q.z*4.+q.x*1.43+t+sin(q.x*2.27-t*.52))*cos(q.x*3.4-t*.72+q.z*.67);
    vec3 light=vec3(.21,.39,.59)+vec3(.16,.72,1.05)*(blue+water*(1.25+wave*.32));
    light+=vec3(1.86,.86,.32)*lamp;
    vec3 lit=c*light+vec3(.19,.066,.008)*lamp;
    if(c.r>c.b*1.15)lit+=c*vec3(.38,.18,.06);
    if(mode>3.5)lit+=vec3(.02,.48,.68)*water*(.42+.36*wave);
    if(mode==1.||mode==3.)lit=c*1.11;
    gl_FragColor=vec4(mix(lit,vec3(.024,.18,.26),smoothstep(4.,26.,depth)*.32),1.);
    return;
  }
  if(p.x>14.001&&p.z>19.7){
    vec3 q=vec3(27.97-p.z,p.y-9.,p.x-14.);
    vec3 a=vec3(abs(q.x),q.y,q.z);
    float fire=pool((q-vec3(5.86,1.22,22.56))*.54)*(1.1+.065*sin(t*8.));
    float lamps=pool((a-vec3(3.14,1.72,26.04))*.74)
      +pool((a-vec3(2.89,2.03,15.21))*.76)+.65*pool((a-vec3(0.,4.76,13.43))*.56);
    if(q.z<10.)lamps+=pool(vec3(a.x-1.8,q.y+4.5-clamp((q.z-1.)*.5,0.,4.5)-2.19,mod(q.z,2.5)-1.25)*.83);
    float moon=pool((a-vec3(4.48,3.25,28.65))*.49)+pool((q-vec3(-5.44,1.43,22.))*.62);
    vec3 light=vec3(.52,.47,.53)+vec3(.23,.53,.88)*moon+vec3(1.45,.76,.27)*(lamps+fire*2.);
    if(c.r>c.b*1.3)light+=vec3(.264,.18,.069);
    vec3 lit=mode==1.||mode==3.?c*1.07:c*light;
    if(mode==0.&&q.z>14.95&&q.z<16.55&&a.x<2.98)lit=lit/(.86+lit*.54);
    gl_FragColor=vec4(mix(lit,vec3(.09,.127,.19),smoothstep(5.,33.,depth)*.39),1.);
    return;
  }
  if(mode>.5&&mode<1.5||mode==3.){
    colourOut=c*1.11;
  }else{
    // Cool indirect skylight and shadow under the balconies.
    float aisle=smoothstep(6.6,10.,x)*(1.-smoothstep(14.,15.,x))*(1.-smoothstep(8.,10.,h));
    float shade=.54+.16*smoothstep(.0,4.,h)-.19*aisle;
    vec3 ambient=vec3(.40,.76,.95)*shade;
    float flicker=.99+.046*sin(t*5.1+z)+.026*cos(t*12.1+p.x);
    vec3 lp=vec3(x,p.y,z);
    if(x>7.49&&x<14.01&&p.y>4.45&&z<32.01){
      float lampZ=min(abs(z-${loft.top.toFixed(3)}),abs(z+3.28));
      vec3 rail=vec3(abs(x-10.68)-1.48,p.y-${(loft.deck+1.61).toFixed(3)},lampZ);
      ambient+=vec3(1.23,.68,.24)*(pool(rail*1.22)+pool(vec3(rail.x,p.y-6.11,z-24.)*1.22));
      ambient+=vec3(.16,.28,.38)*smoothstep(8.,12.,p.y);
    }
    float fire=pool((lp-vec3(6.65,2.14,6.99))*.52)+pool((lp-vec3(6.65,2.14,14.99))*.52)
      +pool((lp-vec3(6.,2.4,22.75))*.55)+pool((lp-vec3(4.32,6.5,24.2))*.54)
      +pool((vec3(x,h,z)-vec3(13.2,1.93,8.98))*.51)+pool((vec3(x,h,z)-vec3(13.2,1.93,15.02))*.51);
    fire+=pool((vec3(abs(mod(x+4.75,9.5)-4.75),h,z)-vec3(2.94,1.9,31.14))*.57);
    fire+=pool((lp-vec3(0.,11.9,9.))*.32)+pool((lp-vec3(5.25,9.,20.))*.43);
    if(x>14.01||z>32.01){
      float u=x>14.?abs(z-12.):abs(mod(p.x+4.75,9.5)-4.75);
      float d=x>14.?x-14.:z-32.;
      fire+=pool(vec3(u,h-7.,d-5.)*.36)+pool(vec3(u-3.,h-1.75,d-8.)*.39);
      ambient+=vec3(.087,.096,.065);
      if(p.x< -4.95&&z>32.)ambient+=vec3(.14,.052,.013);
      if(x>14.&&p.x>0.)ambient+=vec3(.15,.053,.025);
    }
    fire+=pool((p-vec3(1.57,1.54,5.65))*1.02);
    // Lamps over the smaller tables. Use the actual room coordinates.
    if(z<14. && x<8.){
      fire+=pool((p-vec3(-2.87,1.76,6.74))*1.26)*1.38;
      fire+=pool((lp-vec3(4.77,1.82,8.74))*.91);
    }else if(z>32.){
      fire+=pool((p-vec3(-11.17,6.1,36.91))*.99)+pool((p-vec3(1.73,6.36,36.97))*.99)+pool((p-vec3(7.64,5.73,38.1))*.98);
    }else if(x>14.)fire+=pool((vec3(x,h,abs(z-12.))-vec3(19.75,1.72,1.9))*.97);
    fire+=pool((p-vec3(10.9,1.42,19.57))*.5);
    float amber=max(fire-.255,0.)*flicker*.57;
    vec3 illum=ambient+vec3(2.67,1.23,.44)*amber;
    float moon=pool((lp-vec3(0.,15.,30.))*.21);
    illum+=vec3(.15,.51,.73)*moon;
    if(mode>3.5){
      // Pool the gold and blue reflections along the direction of the nave.
      float centre=exp(-abs(p.x)*.78);
      float waver=.85+.15*sin(19.*p.z+sin(4.*p.x+t*.42));
      illum+=vec3(.13,.44,.64)*centre*waver;
      float windowLight=pow(.5+.5*cos((z-4.)*.7854+.14*p.x),3.);
      float band=cos(p.x*.71+z*1.09);
      float blue=windowLight*(.4+smoothstep(.01,.9,band)*.67)*smoothstep(1.,8.,x);
      illum+=vec3(.17,.41,.59)*blue;
      float dcol=length(vec2(x-7.55,mod(z+4.,8.)-4.));
      illum*=.50+.50*smoothstep(.7,2.54,dcol);
      float ahead=1.-smoothstep(.0,1.,abs(normalize(eye-p).y));
      illum+=vec3(.02,.07,.12)*ahead;
    }
    colourOut=c*illum+vec3(.065,.023,.002)*amber;
    if(c.r>1.12*c.b)colourOut+=c*vec3(.19,.099,.045);
  }
  if(z< -3.92&&abs(mode-1.)>.5){
    float day=solar.x;
    float fire=solar.y;
    float night=1.-day;
    float poolLight=pool(vec3(abs(x-4.1),h-1.2,z+22.2))
      +pool(vec3(abs(x-6.32),h-1.2,mod(z+3.24,4.6)-2.3))
      +pool(vec3(abs(x-3.61),h-1.2,z+7.75));
    vec3 salt=mix(vec3(.28,.49,.793),vec3(1.1,1.21,1.245),day);
    salt=mix(salt,vec3(1.26,.719,.673),fire*.73);
    float spread=exp(-.35*abs(p.x+solar.z*(z+4.)*.42));
    vec3 skyLight=vec3(.17,.39,.64)*night+vec3(.4,.23,.12)*fire;
    vec3 court=c*(salt+vec3(2.95,1.39,.46)*poolLight*(.38+.63*night));
    if(p.x< -12.){
      // Cool overhead strips and warm light spilling from the boarding hatch.
      float keel=-p.x;
      float u=abs(p.z+15.32);
      float interior=smoothstep(17.6,18.6,keel)*(1.-smoothstep(2.22,2.54,u));
      float ribs=pool(vec3(u,p.y-4.14,mod(keel-18.,1.73)-.82)*.71);
      float flood=pool(vec3(u-1.78,p.y-3.83,keel-17.94)*.71);
      vec3 deck=mix(vec3(.56,.76,1.13)+salt*.51,vec3(.39,.63,.97)+ribs*vec3(.65,1.,1.22),interior);
      court=c*(deck+flood*vec3(1.84,.75,.24));
      if(c.r>c.b*1.3)court+=c*vec3(.39,.21,.09);
    }
    if(mode>3.5){
      float runoff=.7+.3*sin(p.z*12.+t*.44+sin(4.*x));
      court+=skyLight*runoff*spread*.51;
      court*=.59+.41*smoothstep(.0,1.38,abs(x-7.8));
    }
    if(p.x>10.7&&h<.087&&h>=0.){
      vec2 d=p.xz-vec2(${station.x.toFixed(2)},${station.z.toFixed(2)});
      court*=.48+.52*smoothstep(1.,3.68,length(d));
    }
    colourOut=mix(colourOut,court,smoothstep(3.92,4.07,-z));
  }
  if(mode>3.5&&mode<4.5&&p.z>32.&&abs(p.y-4.5)<.025){
    vec2 feet=p.xz-vec2(${marshal[1]},${marshal[2]});
    colourOut*=.37+.63*smoothstep(.29,1.35,length(feet*vec2(.88,1.2)));
  }
  float mist=1.-exp(-max(0.,depth-3.)*.012);
  vec3 fog=vec3(.096,.237,.34)+vec3(.06,.08,.1)*smoothstep(3.,17.,p.y);
  if(z< -4.){
    fog=mix(vec3(.075,.166,.29),vec3(.581,.836,.955),solar.x);
    fog=mix(fog,vec3(.795,.365,.36),solar.y*.83);
    mist*=.82;
  }
  if(abs(mode-1.)<.5)mist*=.46;
  gl_FragColor=vec4(mix(colourOut,fog,mist),1.);
}`;

export function lens(aspect){
  const angle=Math.min(1.67,Math.max(1.14,1.35/Math.sqrt(aspect)));
  const focal=1/Math.tan(angle*.5);
  return [focal/aspect,focal];
}
export function project([x,y,z],camera,width,height){
  const {yaw,pitch}=camera,[a,b]=lens(width/height);
  x-=camera.x;y-=camera.y;z-=camera.z;
  const f=x*Math.sin(yaw)+z*Math.cos(yaw);
  const depth=f*Math.cos(pitch)+y*Math.sin(pitch);
  return [width*(.5+.5*a*(x*Math.cos(yaw)-z*Math.sin(yaw))/depth),
    height*(.5-.5*b*(y*Math.cos(pitch)-f*Math.sin(pitch))/depth),depth];
}
export function pawHeight(x,z,upper=false){
  if(upper)return loftFloor(x,z,true)+.047;
  const f=flightAt(x,z);
  if(f)return floorLevel(f,Math.abs(x)-14,true)+.035;
  if(Math.abs(x)<4.24&&z>=15&&z<24)return (1+Math.floor((z-15)/.375))*.1875+.031;
  return heightAt(x,z)+(Math.hypot(x,z-12)<3.29?.09:.05);
}
// The landing and the gallery overlap at the stair foot. Sample each
// paw and shadow strip on the same continuous surface as JiJi's body.
function nearSteps({x,z,upper}){
  if(upper)return onFlight(x,z);
  return z>=loft.foot&&z<loft.foot+1.1&&onFlight(x,loft.foot);
}
export function catGround(cat,x,z){
  if(nearSteps(cat))return pawHeight(x,z,z<loft.foot);
  if(cat.upper)return loft.deck+.047;
  return pawHeight(x,z);
}
export function createVault(canvas){
  const options={alpha:false,antialias:false,powerPreference:'high-performance',depth:true};
  const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options);
  if(!gl||!gl.createShader)return null;
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=!!(debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  const program=gl.createProgram();
  function compile(src,type){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  compile(vertex,gl.VERTEX_SHADER);compile(fragment,gl.FRAGMENT_SHADER);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uni=Object.fromEntries(['lens','eye','look','clock','solar','post','hinge','sleeve','wrist'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const attrs=['position','tex','tint','kind'].map((name,i)=>{
    const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);
    return [id,[3,2,4,1][i],[0,12,20,36][i]];
  });
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintAtlas(canvas.ownerDocument));
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const ocean=createOcean(gl);
  gl.uniform1i(gl.getUniformLocation(program,'coatGrain'),1);
  const model=buildCastle();
  function upload(data,prev){
    const buf=prev?.buf||gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,data,prev?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
    return {buf,count:data.length/10};
  }
  function batch(data,prev){
    return {opaque:upload(data.opaque,prev?.opaque),light:upload(data.light,prev?.light)};
  }
  // Cache colour and depth together at a fixed viewpoint. Only moving cloth,
  // candlelight, fixtures and particles need to be drawn again between steps.
  function architecture(m){
    const fixed=new Float32Array(m.opaque.length),live=new Float32Array(m.opaque.length);
    let a=0,b=0;
    for(let i=0;i<m.opaque.length;i+=30){
      const fx=m.opaque[i+9],moving=fx===2||fx===3;
      if(moving){live.set(m.opaque.subarray(i,i+30),b);b+=30}
      else {fixed.set(m.opaque.subarray(i,i+30),a);a+=30}
    }
    return {fixed:upload(fixed.subarray(0,a)),opaque:upload(live.subarray(0,b)),light:upload(m.light)};
  }
  const {cellar,bedroom,...upper}=model;
  const rooms=Object.fromEntries(Object.entries(upper).map(([id,m])=>[id,architecture(m)]));
  let cached,output,view='',ready=false;
  function target(width,height,prev){
    if(prev){
      gl.deleteFramebuffer(prev.fb);
      gl.deleteRenderbuffer(prev.rgb);
      gl.deleteRenderbuffer(prev.depth);
    }
    const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    function bind(format,point){
      const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
      gl.renderbufferStorage(gl.RENDERBUFFER,format,width,height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,point,gl.RENDERBUFFER,rb);
      return rb;
    }
    const rgb=bind(gl.RGBA8,gl.COLOR_ATTACHMENT0),depth=bind(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
    const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {fb,rgb,depth,complete};
  }
  function blit(from,to,mask){
    const {width:w,height:h}=canvas;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to?.fb||null);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,mask,gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,to?.fb||null);
  }

  // Standard armour is shared by stance. The captain has his own silhouette.
  const stances=new Map(),helmets=new Map();
  const watch=[...posts,...overlooks,marshal];
  const guards=watch.map(([,,,,rank],i)=>{
    const side=rank==='lieutenant'||i%2?1:-1,stance=rank==='captain'||rank==='warden'||rank==='marshal'?rank:side;
    if(!stances.has(stance)||!helmets.has(rank)){
      const {helm,...body}=sentryParts(builders(),side,rank);
      if(!stances.has(stance))stances.set(stance,Object.entries(body).map(([part,m])=>[part,batch(m)]));
      if(!helmets.has(rank))helmets.set(rank,batch(helm));
    }
    return [...stances.get(stance),['helm',helmets.get(rank)]];
  });
  function drawGuards(list,pass){
    for(const [i,pose] of list)for(const [part,mesh] of guards[i]){
      if(!mesh[pass].count)continue;
      gl.uniform4fv(uni.post,pose[part]);
      draw(mesh[pass]);
    }
    gl.uniform4f(uni.post,0,0,0,0);
  }
  // Each rigid link is uploaded once, only when the gate first opens.
  let walker;
  function drawWalker(pose,pass){
    if(!pose)return;
    if(!walker)walker=Object.entries(walkerParts(builders())).map(([id,m])=>[id,batch(m)]);
    for(const [id,m] of walker){
      if(!m[pass].count)continue;
      const [x,y,z,yaw,pitch]=pose[id];
      gl.uniform4f(uni.post,x,y,z,yaw);
      gl.uniform2f(uni.hinge,Math.cos(pitch),Math.sin(pitch));
      draw(m[pass]);
    }
    gl.uniform4f(uni.post,0,0,0,0);
    gl.uniform2f(uni.hinge,1,0);
  }
  const rotors=new Map();
  function drawRotors(t){
    for(const engine of engines){
      const {x,y,z,r}=engine;
      if(!rotors.has(r))rotors.set(r,upload(impeller(builders(),r).opaque));
      const {angle}=spool(t,engine);
      gl.uniform4f(uni.post,x,y,z,0);
      gl.uniform2f(uni.hinge,Math.cos(angle),Math.sin(angle));
      draw(rotors.get(r));
    }
    gl.uniform2f(uni.hinge,1,0);
    gl.uniform4f(uni.post,0,0,0,0);
  }
  const scratch=builders({stream:true}),motion={};
  const hand=upload(buildHand(builders()));
  function draw({buf,count}){
    if(!count)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    for(const [id,size,offset] of attrs)gl.vertexAttribPointer(id,size,gl.FLOAT,false,40,offset);
    gl.drawArrays(gl.TRIANGLES,0,count);
  }
  function resize(w,h,dpr,limit){
    const ratio=Math.min(1.65,dpr,Math.sqrt(limit/(w*h)));
    const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;
      gl.viewport(0,0,width,height);
      view='';
      if(gl.blitFramebuffer){
        cached=target(width,height,cached);
        output=target(width,height,output);
        ready=cached.complete&&output.complete;
      }
    }
    gl.uniform2f(uni.lens,...lens(w/h));
  }
  function render(cam,time,key,event,cat,gate=0,sun=[0,0,0,-.54],splash=null){
    gl.uniform4fv(uni.solar,sun);
    gl.uniform3f(uni.eye,cam.x,cam.y,cam.z);
    gl.uniform4f(uni.look,Math.sin(cam.yaw),Math.cos(cam.yaw),Math.sin(cam.pitch),Math.cos(cam.pitch));
    gl.uniform1f(uni.clock,time);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    gl.clearColor(.036,.1,.18,1);
    const flight=flights[key],axis=wings[key]?.[3]??0;
    const outdoors=key==='sea',seascape=outdoors||gate>0&&key==='hall';
    gl.uniform2f(uni.hinge,1,0);
    const rig=seascape?walkerPose(time,cam):null;
    const towardHall=flight?Math.abs(cam.x)<18||Math.sin(cam.yaw)*flight.side<.22:
      key==='hall'||Math.cos(cam.yaw-axis)<.85||(outdoors&&cam.z>-10);
    const visible=towardHall?[rooms.hall]:[];
    // Draw through the open arch from either side. The meshes never move
    // when the HUD changes floors. Hide only wings screened by masonry.
    for(const [id,f] of Object.entries(flights)){
      const side=cam.x*f.side;
      if(id!==key&&!(key==='hall'&&side> -3&&cam.z>3&&Math.sin(cam.yaw)*f.side>-.2))continue;
      if(!rooms[id])rooms[id]=architecture(model[id]());
      visible.push(rooms[id]);
    }
    for(const id of Object.keys(wings)){
      if(id==='hall')continue;
      if(id==='sea'){if(seascape)visible.push(rooms.sea);continue}
      const [x,z]=localPoint(id,cam.x,cam.z);
      if(id!==key){
        if((key!=='hall'&&!flight)||Math.abs(x)>7-z*1.27)continue;
        const yaw=cam.yaw-wings[id][3];
        if(z*Math.cos(yaw)+x*Math.sin(yaw)>3.3)continue;
      }
      visible.push(rooms[id]);
    }
    const keyframe=[key,cam.x,cam.y,cam.z,cam.yaw,cam.pitch,seascape?sun.map(v=>Math.round(v*40)).join('/'):''].join(',');
    if(!ready||view!==keyframe){
      if(ready)gl.bindFramebuffer(gl.FRAMEBUFFER,cached.fb);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const mesh of visible)draw(mesh.fixed);
      view=keyframe;
    }
    if(ready)blit(cached,output,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const id of key==='hall'?['hall']:towardHall?['hall',key]:[key]){
      motion[id]=batch(liveObjects(scratch,id,time,flight&&id==='hall'?-1:event),motion[id]);
      visible.push(motion[id]);
    }
    if(towardHall){
      motion.door=batch(gateLeaves(scratch,gate),motion.door);
      visible.push(motion.door);
    }
    if(seascape){
      motion.surf=batch(seaLife(scratch,time,sun,splash),motion.surf);
      motion.engines=batch(ignition(scratch,time),motion.engines);
      visible.push(motion.surf,motion.engines);
    }
    if(cat){
      const ground=(x,z)=>catGround(cat,x,z);
      motion.cat=batch(drawJiJi(scratch,cat,cam,time,ground,outdoors?sun[0]:0),motion.cat);
      visible.push(motion.cat);
    }
    const sentinels=[];
    for(const [i,post] of watch.entries()){
      const [,x,z]=post;
      if(post===marshal){
        // Visible through the arch and inside the terrace, including when
        // the hall is culled as the visitor faces the parapet.
        if(!visible.includes(rooms.terrace))continue;
      }else if(z< -4?!seascape:!towardHall)continue;
      if((x-cam.x)*Math.sin(cam.yaw)+(z-cam.z)*Math.cos(cam.yaw)<-2)continue;
      sentinels.push([i,posture(post,time,cam,i)]);
    }
    for(const mesh of visible)draw(mesh.opaque);
    drawGuards(sentinels,'opaque');
    drawWalker(rig,'opaque');
    if(seascape)drawRotors(time);
    gl.depthMask(false);
    if(seascape){
      ocean(cam,time,sun,lens(canvas.width/canvas.height));
      gl.useProgram(program);
    }
    gl.enable(gl.BLEND);
    if(rig){
      // Draw the feet's contact shadows outside the static scenery cache.
      for(const side of [-1,1]){
        const [x,y,z]=rig['foot'+side];
        scratch.floor(x,.058,z,2.58,2.15,0xffffff,11,5,1.28-(y-.57)*2.2);
      }
      motion.treads=upload(scratch.finish().opaque,motion.treads);
      gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_COLOR);
      draw(motion.treads);
    }
    if(cat){
      // Multiply a soft contact shadow onto each tread under the cat.
      const {x,z}=cat;
      const f=flightAt(x,z),loftSteps=nearSteps(cat);
      const center=f?x:z,a=center-1.05,d=center+1.05;
      const edges=[a,d];
      if(loftSteps||f||Math.abs(x)<4.22&&d>=15&&a<=24){
        for(let i=0;i<=(loftSteps?loft.steps:f?f.steps:24);i++){
          const stair=loftSteps?loft.foot-i*loft.tread:f?f.side*(15+i*run):15+i*.375;
          if(stair>a&&stair<d)edges.push(stair);
        }
        edges.sort((u,v)=>u-v);
      }
      for(let j=1;j<edges.length;j++){
        const u=edges[j-1],v=edges[j];
        if(f){
          const h=pawHeight((u+v)*.5,z)+.007;
          scratch.quad([u,h,z-1],[v,h,z-1],[v,h,z+1],[u,h,z+1],0xffffff,11,5,1.14,(u-a)/2.1,0,(v-u)/2.1,1);
          continue;
        }
        const y=catGround(cat,x,(u+v)*.5)+.007;
        scratch.quad([x-1,y,u],[x+1,y,u],[x+1,y,v],[x-1,y,v],
          0xffffff,11,5,1.14,0,(u-a)/2.1,1,(v-u)/2.1);
      }
      motion.shadow=upload(scratch.finish().opaque,motion.shadow);
      gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_COLOR);
      draw(motion.shadow);
    }
    gl.blendFunc(gl.ONE,gl.ONE);
    for(const mesh of visible)draw(mesh.light);
    drawGuards(sentinels,'light');
    drawWalker(rig,'light');
    gl.disable(gl.BLEND);gl.depthMask(true);
    // The near view has its own depth range, clear of railings and walls.
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const [x,y,sx,sy,roll,pitch]=handPose(canvas.width/canvas.height,cam.stride,cam.swing);
    gl.uniform4f(uni.sleeve,x,y,sx,sy);
    gl.uniform2f(uni.wrist,roll,pitch);
    draw(hand);
    if(ready)blit(output,null,gl.COLOR_BUFFER_BIT);
  }
  return {render,resize,software};
}
