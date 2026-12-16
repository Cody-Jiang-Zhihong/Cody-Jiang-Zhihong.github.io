// Statistics never read form fields or send a URL. The random ID lives in
// this tab only, and expires after 30 minutes away from the page.
import {bookOrigin} from './folio.js?v=folio1';
const toggle=document.getElementById('visit-off');
const key='castle.visit.v1',opt='castle.noStats';
const read=(store,key)=>{try{return window[store].getItem(key)}catch{return null}};
const write=(store,key,val)=>{try{if(val===null)window[store].removeItem(key);else window[store].setItem(key,val)}catch{}};
const off=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
const allowed=['codyjiang.com','www.codyjiang.com'].includes(location.hostname)&&!navigator.webdriver&&!!crypto.randomUUID;
const stage=document.getElementById('app');
let disabled=off||read('localStorage',opt)==='1';
let session,elapsed=0,since=0,timer=0,lastRoom='',pending=[],busy=false;
function preference(stop){
  disabled=off||stop;
  if(toggle){toggle.checked=disabled;toggle.disabled=off}
  if(disabled){
    write('sessionStorage',key,null);
    pending=[];session=null;since=elapsed=0;lastRoom='';
    clearTimeout(timer);timer=0;
  }else if(allowed)seeRoom();
}
toggle?.addEventListener('change',()=>{
  write('localStorage',opt,toggle.checked?'1':null);
  preference(toggle.checked);
});
window.addEventListener('storage',e=>{if(e.key===opt)preference(e.newValue==='1')});
function referral(){
  if(!document.referrer)return 'Direct';
  try{
    const host=new URL(document.referrer).hostname;
    if(/(^|\.)codyjiang\.com$/.test(host))return 'Direct';
    if(/(^|\.)github\.com$/.test(host))return 'GitHub';
    if(/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host))return 'LinkedIn';
    if(/(^|\.)(google|bing|baidu|duckduckgo|yahoo)\./.test(host))return 'Search';
    if(/(^|\.)(t\.co|x\.com|instagram\.com|reddit\.com|facebook\.com|bsky\.app)$/.test(host))return 'Social';
  }catch{}
  return 'Other';
}
function ensure(){
  if(!session){
    let cached;
    try{cached=JSON.parse(read('sessionStorage',key))}catch{}
    if(cached?.id&&Date.now()-cached.time<1800000)session=cached;
    else session={id:crypto.randomUUID(),seq:0,active:0,device:Math.min(screen.height,screen.width)<600?'Mobile':matchMedia('(pointer:coarse)').matches?'Tablet':'Desktop',source:referral()};
    elapsed=session.active*1000;
  }
  if(!document.hidden&&!since)since=performance.now();
}
function schedule(){
  if(!timer)timer=window.setTimeout(()=>{timer=0;flush()},1000);
}
function mark(kind,target){
  if(disabled||!allowed)return;
  ensure();
  if(pending.length<72)pending.push([session.seq++,kind,target]);
  schedule();
}
function seeRoom(){
  if(document.hidden||disabled||!allowed||(stage&&!stage.querySelector('.scene-layer.is-visible')))return;
  const room=!stage?'index':stage.classList.contains('by-sea')?'sea':stage.classList.contains('on-terrace')?'terrace':stage.dataset.room;
  // This hidden floor is outside the public rooms accepted by the ledger.
  if(room==='cellar'||room==='bedroom')return;
  if(room&&room!==lastRoom){lastRoom=room;mark('room',room)}
}
async function flush(exit=false){
  if(disabled||!allowed||!session||(busy&&!exit))return;
  const now=performance.now();
  if(since)elapsed+=Math.max(0,now-since);
  since=document.hidden||exit?0:now;
  session.active=Math.round(elapsed/1000);session.time=Date.now();
  write('sessionStorage',key,JSON.stringify(session));
  const {id,device,source,active}=session,marks=pending.slice(0,12);
  busy=true;
  try{
    const r=await fetch(bookOrigin+'/api/visit',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      body:JSON.stringify({id,device,source,active,marks}),keepalive:true,signal:AbortSignal.timeout(10000)});
    if(r.ok&&session?.id===id){
      if(marks.length)pending=pending.filter(([seq])=>seq>marks[marks.length-1][0]);
      if(pending.length&&!document.hidden)schedule();
    }
  }catch{}finally{busy=false}
}
if(allowed){
  if(stage)new MutationObserver(seeRoom).observe(stage,{attributeFilter:['data-room','class']});
  document.addEventListener('castle:action',e=>mark('action',e.detail));
  document.addEventListener('castle:exhibit',e=>mark('exhibit',e.detail));
  document.addEventListener('click',e=>{
    if(e.target.closest('#tour'))return mark('action','tour');
    const a=e.target.closest('a[href]');if(!a)return;
    if(a.protocol==='mailto:')mark('action','email');
    else if(/(^|\.)github\.com$/.test(a.hostname))mark('action','github');
    else if(/(^|\.)linkedin\.com$/.test(a.hostname))mark('action','linkedin');
    else if(a.origin===location.origin&&/^\/myResume\//i.test(a.pathname))mark('action','cv');
  },true);
  function resume(){
    if(disabled||document.hidden)return;
    if(session&&session.time&&Date.now()-session.time>=1800000){session=null;pending=[];lastRoom=''}
    ensure();seeRoom();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?flush(true):resume());
  window.addEventListener('pagehide',()=>{if(since||pending.length)flush(true)});
  window.addEventListener('pageshow',resume);
  setInterval(()=>{if(!document.hidden)flush()},60000);
}
preference(disabled);
