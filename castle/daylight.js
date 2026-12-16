import {places} from './zones.js';

const deg=Math.PI/180,{sin,cos,asin,abs,min,max}=Math;
export const phases=['Live','Sunset','Night','Sunrise','Day'];
const previews=[[0,0],[2,-.72],[-30,0],[2,.72],[47,0]];
const clamp=v=>max(0,min(1,v));
const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};

// UTC plus the meridian gives local solar time without a DST discontinuity.
// Use the time zone's representative city, or the local clock if unknown.
export function solar(date,zone){
  const [lat,lon]=places[zone]||[0,-date.getTimezoneOffset()/4];
  const start=Date.UTC(date.getUTCFullYear(),0,1);
  const year=(Date.UTC(date.getUTCFullYear()+1,0,1)-start)/86400000;
  const gamma=2*Math.PI*((date-start)/86400000-.5)/year;
  const eq=229.18*(.000075+.001868*cos(gamma)-.032077*sin(gamma)
    -.014615*cos(2*gamma)-.040849*sin(2*gamma));
  const decl=.006918-.399912*cos(gamma)+.070257*sin(gamma)-.006758*cos(2*gamma)
    +.000907*sin(2*gamma)-.002697*cos(3*gamma)+.00148*sin(3*gamma);
  const hour=(date.getTime()/240000+lon+eq/4-180)*deg;
  const altitude=asin(max(-1,min(1,sin(lat*deg)*sin(decl)+cos(lat*deg)*cos(decl)*cos(hour))))/deg;
  return [altitude,-sin(hour)];
}

export function lighting(date,zone,preview=0){
  const [altitude,east]=preview?previews[preview]:solar(date,zone);
  const day=smooth(-10,12,altitude);
  const glow=smooth(-12,-1,altitude)*(1-smooth(2,17,altitude));
  const name=altitude<=-9?'Night':altitude>=12?'Day':east>0?'Sunrise':'Sunset';
  return {name,values:[day,glow,east,max(-.54,min(.62,altitude*.014))]};
}

export function coastTime(win,label){
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  let mode=0,changed=0,minute,goal,light;
  function update(dt=0){
    const now=new win.Date();
    if(mode&&now-changed>45000)mode=0;
    const key=Math.floor(+now/60000)+'/'+mode;
    if(key!==minute){
      minute=key;
      const {name,values}=lighting(now,zone,mode);
      goal=values;
      label.textContent=mode?name+' · Preview':clock.format(now)+' · '+name;
      const next=phases[(mode+1)%phases.length];
      const hint=next==='Live'?'Return to local time':'Preview '+next.toLowerCase();
      label.title=hint+' (T)';
      label.setAttribute('aria-label',label.textContent+' — '+hint);
      label.dataset.phase=name.toLowerCase();
      label.dataset.mode=phases[mode].toLowerCase();
    }
    if(!light)light=goal.slice();
    for(let i=0;i<4;i++)light[i]+=(goal[i]-light[i])*(1-Math.exp(-dt*3.3));
    return light;
  }
  function cycle(){mode=(mode+1)%phases.length;changed=win.Date.now();update()}
  function reset(){mode=0;light=null;update()}
  return {update,cycle,reset};
}
