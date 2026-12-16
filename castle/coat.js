// Smooth black shorthair and glassy eyes. Unit 1 holds the repeating
// noise used by the ocean, so no photograph or extra texture is loaded.
export const companionShader=`
uniform sampler2D coatGrain;
float spot(vec2 p){return dot(p,p);}
vec3 companion(){
  vec3 n=normalize(colour);
  vec3 view=normalize(eye-wp);
  float coast=1.-smoothstep(-4.6,-3.7,wp.z);
  float day=solar.x*coast;
  float dusk=solar.y*coast;
  float nv=clamp(dot(n,view),0.,1.);
  vec3 sky=mix(vec3(.57,.72,1.),vec3(.91,.956,1.),day);
  vec3 key=mix(vec3(1.,.78,.52),vec3(1.,.91,.79),day);
  vec3 light=normalize(vec3(-.51,.81,.32));
  float top=max(0.,dot(n,light));
  float side=max(0.,dot(n,normalize(vec3(.72,.42,-.54))));
  float rim=pow(1.-nv,2.8);
  if(mode< -4.5)return mix(vec3(.094,.087,.101),vec3(.52,.51,.55),depth);
  if(mode< -3.5){
    float shine=pow(max(0.,dot(n,normalize(light+view))),22.);
    return (vec3(.044,.036,.044)+vec3(.141,.13,.13)*top+.15*shine)*depth;
  }
  if(mode< -2.5){
    // Amber iris, radial striations, a shaded upper lid and two window reflections.
    vec2 p=uv;
    float r=length(p);
    float az=atan(p.y,p.x+.00001);
    float fibres=texture2D(coatGrain,vec2(az*.159155,r*.014)).r;
    vec3 amber=mix(vec3(.68,.374,.077),vec3(.956,.731,.27),smoothstep(.35,.85,r));
    amber*=.84+fibres*.29;
    amber*=1.-.66*smoothstep(-.13,.84,p.y);
    amber*=1.-.86*smoothstep(.87,1.,r);
    vec2 pupil=(p-vec2(0.,.086))/vec2(depth,.674-.052*day);
    float pupilMask=1.-smoothstep(.93,1.04,length(pupil));
    vec3 eyeCol=mix(amber,vec3(.009,.011,.018),pupilMask);
    eyeCol+=sky*vec3(.065,.076,.112)*smoothstep(.04,.55,p.y);
    eyeCol+=vec3(.119,.132,.144)*exp(-9.*spot(p-vec2(-.08,.455)));
    eyeCol+=vec3(1.,1.,.97)*(1.-smoothstep(.088,.17,length(p-vec2(-.285,.325))));
    eyeCol+=vec3(.58,.76,.84)*(1.-smoothstep(.035,.089,length(p-vec2(-.065,.365))));
    eyeCol+=vec3(.39,.29,.15)*exp(-65.*spot(p-vec2(.29,-.58)));
    return eyeCol;
  }
  float nap=texture2D(coatGrain,uv*vec2(1.,.20)).g-.5;
  nap+=.46*(texture2D(coatGrain,uv*vec2(2.,.49)).b-.5);
  float gloss=pow(max(0.,dot(n,normalize(view+light))),12.);
  float fill=.44+.56*max(0.,n.y);
  vec3 base=vec3(.029,.028,.035)+vec3(.026,.027,.035)*fill;
  vec3 coat=base+sky*(.112*top*top+.068*gloss)+key*(.092*side*side);
  coat+=rim*(sky*(.133+.107*top)+key*(.061+.119*side));
  coat+=dusk*rim*vec3(.16,.066,.017);
  if(mode< -1.5)coat=mix(coat,vec3(.219,.123,.103)+.075*top,.65);
  return coat*(1.+.19*day+.4*nap)*depth;
}
`;
