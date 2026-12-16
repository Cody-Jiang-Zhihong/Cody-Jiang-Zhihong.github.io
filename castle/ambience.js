// Music and effects share one opt-in, local audio context.
import {createScore,footfall} from './score.js?v=harbor1';
const button = document.getElementById('sound');
const label = document.getElementById('sound-label');
const Audio = window.AudioContext || window.webkitAudioContext;
button.hidden = !Audio;
let audio, output, interval, music, side=1;
function setEnabled(enabled) {
  button.setAttribute('aria-pressed',String(enabled));
  label.textContent = enabled ? 'Sound on' : 'Sound off';
  clearInterval(interval);
  if(enabled){
    music??=createScore(audio,output);
    music.begin();interval=setInterval(music.pump,480);
  }else music?.end();
  if(audio)shoreVolume();
  if (audio) output.gain.setTargetAtTime(enabled ? 1 : 0,audio.currentTime,.06);
}
button.addEventListener('click',async()=>{
  if(button.getAttribute('aria-pressed') === 'true') return setEnabled(false);
  try {
    if(!audio) {
      audio = new Audio();
      output = audio.createGain(); output.gain.value=0; output.connect(audio.destination);
    }
    await audio.resume();
    if (!document.hidden) setEnabled(true);
  } catch { button.hidden = true; }
});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) setEnabled(false); });

// Short transients share the existing opt-in output. A filtered noise burst
// supplies the rustles for doors and pages.
let sample, lastStep = -1;
function knock(at,frequency,end,length,level,attack=.007) {
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.setValueAtTime(frequency,at);
  osc.frequency.exponentialRampToValueAtTime(end,at+length);
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(level,at+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(gain).connect(output);
  osc.start(at); osc.stop(at+length);
}
function rustle(at,cutoff,length,level) {
  if(!sample) {
    sample = audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const channel = sample.getChannelData(0);
    for(let i=0;i<channel.length;i++) channel[i] = Math.random()*2-1;
  }
  const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  src.buffer=sample; filter.type='lowpass'; filter.frequency.value=cutoff;
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(level,at+length*.16);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  src.connect(filter).connect(gain).connect(output);
  src.start(at); src.stop(at+length);
}
document.addEventListener('castle:sound',({detail})=>{
  if(!audio || document.hidden || button.getAttribute('aria-pressed')!=='true') return;
  const t=audio.currentTime;
  if(['step','carpet','deck'].includes(detail)&&t-lastStep>.258){
    lastStep=t;
    footfall(audio,output,detail,side=-side);
  } else if(detail==='purr'){
    // A low pulse with soft harmonics and a slower breathing envelope.
    const pulse=audio.createOscillator(),amp=audio.createGain();
    pulse.type='triangle';pulse.frequency.value=25;
    const depth=audio.createGain();
    depth.gain.value=.37;
    amp.gain.value=.55;
    pulse.connect(depth).connect(amp.gain);
    pulse.start(t);pulse.stop(t+2.6);
    const breath=audio.createGain();
    breath.gain.setValueAtTime(0,t);
    for(const [time,gain] of [[.24,.099],[.98,.06],[1.36,.097],[2.05,.064],[2.6,0]]){
      breath.gain.linearRampToValueAtTime(gain,t+time);
    }
    amp.connect(breath).connect(output);
    for(const [f,g] of [[75,1],[100,.46],[150,.18]]){
      const osc=audio.createOscillator(),level=audio.createGain();
      level.gain.value=g;
      osc.frequency.setValueAtTime(f,t);
      osc.frequency.linearRampToValueAtTime(f*.95,t+1.18);
      osc.frequency.linearRampToValueAtTime(f,t+2.6);
      osc.connect(level).connect(amp);
      osc.start(t);osc.stop(t+2.6);
    }
  } else if(detail==='lock' || detail==='eclipse'){
    for(const [i,f] of [293.66,440,587.33,880,1174.66].entries()){
      knock(t+.14*i,f,f,1.4,.023,.024);
    }
  } else if(detail==='door') {
    knock(t,158,58,.29,.12);
    rustle(t+.08,520,.88,.25);
    knock(t+.13,97,52,.95,.062,.18);
    knock(t+.22,185,134,.7,.027,.12);
  } else if(detail==='page') {
    rustle(t,2400,.29,.05);
    rustle(t+.09,1600,.32,.07);
  } else if(detail==='arrive') {
    // Keep the musical phrase intact across a connected threshold.
    rustle(t,405,.51,.018);
  }
});

// Two slowly breathing bands of surf share the visitor's sound switch.
let seaBus,atSea=false;
function shoreVolume(){
  if(!audio)return;
  const on=atSea&&button.getAttribute('aria-pressed')==='true';
  if(on&&!seaBus){
    seaBus=audio.createGain();
    seaBus.gain.value=0;seaBus.connect(output);
    const buffer=audio.createBuffer(1,6*audio.sampleRate,audio.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    for(const [freq,period,level] of [[460,7.6,.066],[1940,5.3,.023]]){
      const tide=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      tide.buffer=buffer;tide.loop=true;filter.type='lowpass';filter.frequency.value=freq;
      const swell=audio.createOscillator(),amp=audio.createGain();
      swell.frequency.value=1/period;amp.gain.value=level*.73;gain.gain.value=level;
      swell.connect(amp).connect(gain.gain);swell.start();
      tide.connect(filter).connect(gain).connect(seaBus);tide.start(0,period%4);
    }
  }
  if(seaBus)seaBus.gain.setTargetAtTime(on?1:0,audio.currentTime,.48);
}
document.addEventListener('castle:shore',e=>{atSea=e.detail;shoreVolume()});
