// Full-screen background, depth-tested behind the courtyard. Reconstruct a
// world ray for every pixel so the horizon stays put while the visitor turns.
const horizonVertex=`
attribute vec2 corner;
uniform vec2 lens;
uniform vec4 look;
varying vec3 ray;
void main(){
  vec2 xy=corner/lens;
  float h=look.w-xy.y*look.z;
  ray=vec3(xy.x*look.y+h*look.x,xy.y*look.w+look.z,h*look.y-xy.x*look.x);
  gl_Position=vec4(corner,.999998,1.);
}`;
const horizonFragment=`
precision highp float;
uniform sampler2D grain;
uniform float t;
uniform vec4 sun;
uniform vec3 eye;
varying vec3 ray;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float n(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
float cloudy(vec2 p){
  mat2 spin=mat2(1.76,1.17,-1.17,1.76);
  float a=.51*n(p);p=spin*p;
  a+=.267*n(p);p=spin*p;
  a+=.135*n(p);p=spin*p;
  return a+.068*n(p)+.036*n(spin*p);
}
float stars(vec2 p,float size){
  vec2 k=floor(p);
  vec4 s=texture2D(grain,(k+.5)/256.);
  vec2 u=fract(p)-.15-s.xy*.7;
  float a=dot(u,u);
  float flicker=.72+.28*sin(116.*s.w+2.*t+s.z*4.*t);
  float point=exp(-a*size/(.66+s.z));
  float rays=exp(-36.*min(abs(u.x),abs(u.y))-6.*max(abs(u.x),abs(u.y)));
  return step(.71,s.w)*flicker*(point+step(.9,s.z)*(.8*rays+.28*exp(-a*30.)));
}
vec3 sky(vec3 rd,vec3 disk,vec3 lamp,float phase){
  float day=sun.x,fire=sun.y,h=max(0.,rd.y);
  // The centre pixel of an odd viewport can have a signed zero x.
  // Keep the forward half of the sky on a continuous longitude.
  float az=rd.z<-.001?atan(rd.x/rd.z):atan(-rd.x,-rd.z);
  float dist=length(rd-disk);
  float dawn=.5+sun.z*.5;
  vec3 low=mix(vec3(.11,.45,.59),vec3(.85,.957,1.),day);
  vec3 middle=mix(vec3(.094,.145,.361),vec3(.17,.655,.89),day);
  vec3 high=mix(vec3(.009,.024,.112),vec3(.028,.221,.571),day);
  low=mix(low,vec3(1.,.536,.265)+dawn*vec3(0.,.12,.136),fire);
  middle=mix(middle,mix(vec3(.671,.201,.427),vec3(.762,.39,.595),dawn),fire*.93);
  high=mix(high,vec3(.105,.114,.313),fire*.83);
  vec3 sky=mix(low,middle,1.-exp(-h*6.6));
  sky=mix(sky,high,smoothstep(.1,.78,h));
  vec2 uv=vec2(az,asin(clamp(rd.y,-1.,1.)));
  float night=1.-smoothstep(.04,.69,day);
  if(night>.001){
    // Dust lanes, turquoise aurora curtains and two fields of pinprick stars.
    vec2 star=uv+vec2(t*.00045,0.);
    vec2 tilt=mat2(.77,-.64,.64,.77)*star;
    float a=cloudy(tilt*vec2(3.,8.)+21.);
    float band=exp(-sq((tilt.y-.35+.15*a)*5.1));
    float milk=band*pow(cloudy(tilt*13.+7.)+.07,2.)*1.56;
    sky+=night*milk*mix(vec3(.246,.31,.755),vec3(.648,.37,.72),a);
    float warp=sin(az*3.65+.19*t)+.44*sin(az*7.4-.22*t);
    float v=h-.27-.1*warp-.105*abs(az);
    float curtains=.47+.53*n(vec2(77.*az+v*9.+t*.68,5.+t*.06));
    float silk=smoothstep(-.043,.037,v)*exp(-max(v,0.)*8.)*curtains;
    sky+=night*silk*(.48+.39*sin(3.*az+t*.24))*vec3(.041,.714,.539);
    float s=stars(star*49.,180.)*.794+stars(star*23.+13.,306.)*1.6;
    sky+=night*s*smoothstep(.03,.23,h)*mix(vec3(.59,.91,1.),vec3(1.,.85,.58),n(star*15.))*(1.2+band);
  }
  vec3 glow=mix(vec3(.443,.786,1.),vec3(1.,.835,.465),phase);
  sky+=glow*(.16*exp(-3.*dist)+.49*exp(-11.*dist)+fire*.91*exp(-4.6*dist));
  float r=mix(.078,.052,phase);
  vec2 local=(rd.xy-disk.xy)/r;
  float maria=cloudy(local*3.74+vec2(32.,69.));
  vec3 orb=mix(vec3(.77,.913,1.)*(.86+.62*maria),vec3(1.38,1.21,.915),phase);
  sky=mix(sky,orb,1.-smoothstep(r-.002,r+.001,dist));
  // Wind advects different levels of cloud at different rates.
  vec2 q=rd.xz/(h+.108);
  vec2 p=q*vec2(1.28,2.03)+vec2(t*.019,5.);
  float mass=cloudy(p+cloudy(p*.36+vec2(0.,t*.011)));
  float shape=mass+.1*cloudy(q*6.+vec2(t*.04,10.))-.07*h;
  float clouds=smoothstep(.536,.634,shape)*(1.-.86*night)*(.36+.64*smoothstep(.01,.15,h));
  vec3 shadow=mix(vec3(.15,.18,.4),vec3(.60,.766,.89),day);
  shadow=mix(shadow,vec3(.416,.197,.426),fire);
  vec3 rim=mix(vec3(.57,.69,.88),vec3(1.04,1.04,.99),day);
  rim=mix(rim,vec3(1.12,.658,.43),fire);
  vec3 cloud=mix(rim,shadow,smoothstep(.552,.785,shape));
  sky=mix(sky,cloud+glow*.45*exp(-dist*6.),clouds);
  sky+=fire*vec3(.38,.17,.056)*exp(-3.3*dist)*(.5+.5*cos(atan(rd.y-disk.y,rd.x-disk.x)*28.+t*.068));
  // Chains of headlands recede into the sea mist.
  float head=smoothstep(.16,.77,abs(az));
  float ridge=.013+(.011+head*.112)*cloudy(vec2(az*9.,8.));
  vec3 haze=mix(vec3(.115,.239,.4),vec3(.386,.644,.772),day);
  haze=mix(haze,vec3(.48,.27,.4),fire);
  sky=mix(sky,haze,.63*(1.-smoothstep(ridge-.004,ridge,h))*head);
  float nearRidge=head*(.009+.084*cloudy(vec2(az*19.,67.)));
  sky=mix(sky,haze*.65,1.-smoothstep(nearRidge-.002,nearRidge+.001,h));
  return sky;
}
vec3 water(vec3 rd,vec3 disk,vec3 lamp,float phase){
  float day=sun.x,fire=sun.y;
  float h=max(.0001,-rd.y),d=(eye.y+2.85)/h;
  vec2 p=eye.xz+rd.xz*d;
  vec2 uv=p*vec2(.25,1.);
  float swell=.38*sin(uv.y*1.35+uv.x*.59+t*1.18)+.22*sin(uv.x*2.-t*.72);
  vec2 w=uv+vec2(-t*.26,t*.5+swell);
  float rolling=n(w*.49)+.34*n(w*1.54+vec2(t*.46,1.));
  float fleck=n(w*vec2(3.,4.6)+t*.43+rolling);
  float small=n(uv*vec2(6.,12.)+vec2(t*.72,-t*.67)+2.*rolling);
  float shimmer=.58*fleck+.42*small;
  float angle=abs(normalize(rd.xz).x*disk.z-normalize(rd.xz).y*disk.x);
  float reflection=exp(-sq(angle/(.057+.23*h+.062*rolling)))*sat(2.*dot(rd.xz,disk.xz));
  vec3 nearSea=mix(vec3(.006,.048,.132),vec3(.023,.465,.525),day);
  vec3 mid=mix(vec3(.009,.172,.307),vec3(.018,.489,.748),day);
  vec3 edge=mix(vec3(.102,.334,.496),vec3(.269,.69,.846),day);
  mid=mix(mid,vec3(.27,.185,.414),fire);
  edge=mix(edge,vec3(.857,.395,.345),fire);
  vec3 sea=mix(mid,nearSea,smoothstep(.09,.63,h));
  sea=mix(sea,edge,exp(-22.*h));
  sea*=.67+.56*rolling+.18*shimmer;
  vec3 surf=mix(vec3(.095,.72,.83),vec3(.56,.94,1.),day);
  float wave=smoothstep(.766,.861,rolling*.57+.43*shimmer);
  sea+=surf*(.43*wave+.07*shimmer+.064*smoothstep(.53,.57,shimmer));
  float sparkle=smoothstep(.585,.876,shimmer+.103*rolling);
  sea+=lamp*reflection*(.17+sparkle*1.68+.4*wave)*(.91+.36*fire);
  sea+=lamp*(.11+.28*fire)*exp(-sq(angle*2.89))*exp(-4.7*h)*sat(dot(rd.xz,disk.xz));
  sea+=surf*pow(sat((small-.835)*6.1),4.)*(.5+.5*sin(t+uv.y*.72));
  // Narrow lines of luminous foam around the base of the promontory.
  float shore=max(abs(p.x)-10.,-p.y-20.);
  float lace=sin(shore*3.4+t*1.85+rolling*3.);
  sea+=surf*smoothstep(.68,1.,lace)*exp(-abs(shore)*.29)*(.18+.74*shimmer);
  return sea;
}
void main(){
  vec3 rd=normalize(ray);
  float phase=smoothstep(.12,.42,sun.x);
  float elevation=mix(.372+.025*sin(t*.018),sun.w,phase);
  float az=mix(-.21,-.33*sun.z,phase);
  vec3 disk=normalize(vec3(-az,elevation,-1.));
  vec3 lamp=mix(vec3(.397,.846,1.),mix(vec3(.96,.976,1.),vec3(1.45,.729,.247),sun.y),phase);
  vec3 result=rd.y>=0.?sky(rd,disk,lamp,phase):water(rd,disk,lamp,phase);
  gl_FragColor=vec4(result,1.);
}`;

export function createOcean(gl){
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,horizonVertex],[gl.FRAGMENT_SHADER,horizonFragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program,0,'corner');gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  const loc=Object.fromEntries(['look','lens','eye','sun','grain','t'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const mesh=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  let seed=10539;
  const bytes=Uint8Array.from({length:256*256*4},()=>{
    seed=seed*16807%2147483647;
    return seed%256;
  });
  gl.activeTexture(gl.TEXTURE1);
  const noise=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,noise);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  return (cam,time,sun,lens)=>{
    gl.useProgram(program);
    gl.uniform1i(loc.grain,1);gl.uniform1f(loc.t,time);
    gl.uniform4fv(loc.sun,sun);gl.uniform2fv(loc.lens,lens);
    gl.uniform3f(loc.eye,cam.x,cam.y,cam.z);
    gl.uniform4f(loc.look,Math.sin(cam.yaw),Math.cos(cam.yaw),Math.sin(cam.pitch),Math.cos(cam.pitch));
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
