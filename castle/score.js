// "Far Shore". Two eight-bar phrases in D minor. A sustained bass and
// moving inner lines carry a horn call, answered by the distant choir.
// Each measure is scheduled against audio time, not the render loop.
const bars=[
  // bass, lower strings, upper strings, choir, answering horn, swell
  [38,45,53,57,[62,69],.9],
  [34,46,53,58,[70,69],1],
  [41,48,53,57,[65],.94],
  [36,43,52,55,[67,64],.87],
  [31,46,50,58,[62,65],.92],
  [34,41,53,62,[70],1.12],
  [33,45,52,62,[69,67],1],
  [33,45,52,61,[64],.76],
  [38,45,53,62,[69,74],1.08],
  [36,43,52,60,[76,72],1.02],
  [34,41,53,62,[74,77],1.24],
  [29,45,53,60,[72],1.12],
  [31,43,50,58,[70,69],.97],
  [34,46,53,62,[65,62],1.08],
  [36,43,52,60,[67],.96],
  [38,45,53,57,[62],.71]
];
const measure=5.4;
function space(ctx){
  const ir=ctx.createBuffer(2,Math.ceil(5.7*ctx.sampleRate),ctx.sampleRate);
  for(let side=0;side<2;side++){
    const track=ir.getChannelData(side);
    let last=0,energy=0;
    for(let i=0;i<track.length;i++){
      const t=i/ctx.sampleRate-.046;
      if(t<0)continue;
      // A diffuse tail with a short initial build-up and softer high end.
      last+=(Math.random()*2-1-last)*(.39/(1+t));
      const sample=last*Math.min(1,t*11)*Math.exp(-1.18*t);
      track[i]=sample;
      energy+=sample*sample;
    }
    const normal=.45/Math.sqrt(energy);
    for(let i=0;i<track.length;i++)track[i]*=normal;
    for(const [delay,g] of [[.051,.19],[.083,-.13],[.113,.11],[.154,-.09]]){
      track[Math.floor(ctx.sampleRate*(delay+side*.005))]+=g;
    }
  }
  const echo=ctx.createConvolver();
  echo.normalize=false;echo.buffer=ir;
  return echo;
}
export function createScore(ctx,master){
  const wash=space(ctx),mix=ctx.createGain(),dry=ctx.createGain(),haze=ctx.createBiquadFilter();
  haze.type='lowpass';haze.frequency.value=2450;haze.Q.value=.28;
  dry.gain.value=.39;
  mix.connect(dry).connect(haze);
  mix.connect(wash).connect(haze);
  haze.connect(master);
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length+1),Float32Array.of(0,...partials));
  const organ=wave([1,.48,.11,.067,.023,.018,.01]);
  const cello=wave([1,.58,.42,.18,.223,.143,.062,.04,.031,.023,.011]);
  const voice=wave([1,.32,.45,.28,.063,.031,.019,.051,.026,.01]);
  const horn=wave([1,.72,.64,.29,.132,.051,.041,.018,.01]);
  const pad=wave([1,.43,.17,.15,.105,.064,.044,.026,.019,.011]);
  const sources=new Set();
  function layer(midi,t,len,level,shape,attack,pan,cents=0){
    const voice=ctx.createOscillator(),env=ctx.createGain(),amp=env.gain;
    const f=440*2**((midi-69)/12);
    voice.setPeriodicWave(shape);
    voice.frequency.value=f;
    voice.detune.setValueAtTime(cents-2.6,t);
    voice.detune.linearRampToValueAtTime(cents+1.8,t+len*.54);
    voice.detune.linearRampToValueAtTime(cents,t+len);
    amp.setValueAtTime(0,t);
    amp.linearRampToValueAtTime(level*.38,t+attack*.43);
    amp.linearRampToValueAtTime(level,t+attack);
    amp.linearRampToValueAtTime(level*.79,t+len*.65);
    amp.linearRampToValueAtTime(0,t+len);
    voice.connect(env);
    if(ctx.createStereoPanner){
      const stage=ctx.createStereoPanner();
      stage.pan.value=pan;
      env.connect(stage).connect(mix);
    }else env.connect(mix);
    sources.add(voice);
    voice.onended=()=>sources.delete(voice);
    voice.start(t);voice.stop(t+len+.04);
  }
  function bar(number,t){
    const [bass,low,mid,high,call,sw]=bars[number%bars.length];
    const gain=number>=8&&number<13?sw*1.09:sw;
    layer(bass,t,7.45,.103*gain,organ,1.61,0);
    layer(bass+12,t+.05,6.94,.047*gain,cello,1.88,-.18,3.6);
    for(const s of [-1,1]){
      layer(low,t+.09+s*.039,7.47,.041*gain,cello,1.82,s*.64,s*5.7);
      layer(mid,t+.22+s*.09,7.38,.035*gain,pad,2.03,s*.71,s*4.2);
      layer(high,t+.48+s*.153,7.7,.032*gain,voice,2.17,s*.49,s*6.4);
      if(number>7||number===5)layer(mid+12,t+.67,7.21,.021*gain,pad,2.6,s*.84,s*4.3);
    }
    const span=measure/call.length;
    call.forEach((key,i)=>{
      const onset=t+.31+i*span;
      layer(key,onset,span+.96,.054*gain,horn,.81,-.24,-1.8);
      layer(key-12,onset+.11,span+1.29,.041*gain,horn,1.12,.28,3.2);
    });
  }
  let next,index=0;
  function pump(){
    if(next<ctx.currentTime)next=ctx.currentTime+.04;
    while(next<ctx.currentTime+1.35){
      bar(index,next);
      index=(index+1)%bars.length;
      next+=measure;
    }
  }
  function begin(){
    next=ctx.currentTime+.056;
    pump();
  }
  function end(){
    for(const src of sources)src.stop(ctx.currentTime+.32);
    sources.clear();
  }
  return {begin,end,pump,bar};
}

// Each step is an independent short contact, not a pitched oscillator.
// Different grains under the heel and toe, with a soft roll-off on carpet.
export function footfall(ctx,out,surface,side){
  const t=ctx.currentTime;
  const rug=surface==='carpet',steel=surface==='deck';
  const duration=rug?.217:.26;
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate);
  const samples=buffer.getChannelData(0),variation=.82+.3*Math.random();
  const slow=1-Math.exp(-2*Math.PI*(rug?142:steel?252:194)*variation/ctx.sampleRate);
  const fast=1-Math.exp(-2*Math.PI*(rug?475:steel?1130:927)/ctx.sampleRate);
  let base=0,grain=0,dc=0;
  const toe=.058+.024*Math.random();
  for(let i=0;i<samples.length;i++){
    const x=i/ctx.sampleRate,v=Math.random()*2-1;
    base+=(v-base)*slow;
    grain+=(v-grain)*fast;
    dc+=(base-dc)*slow*.28;
    const cushion=Math.min(1,x/.017)*Math.exp(-25*x);
    const scuff=Math.max(0,(x-toe)*41)*Math.exp(-Math.max(0,x-toe)*42);
    samples[i]=((base-dc)*cushion*.39+(grain-base)*scuff*.108)*Math.min(1,(duration-x)*80);
  }
  const src=ctx.createBufferSource(),amp=ctx.createGain();
  amp.gain.value=(rug?.36:steel?.72:.66)*variation;
  src.buffer=buffer;
  src.connect(amp);
  if(ctx.createStereoPanner){
    const p=ctx.createStereoPanner();p.pan.value=side*.092;amp.connect(p).connect(out);
  }else amp.connect(out);
  src.start(t);
}
