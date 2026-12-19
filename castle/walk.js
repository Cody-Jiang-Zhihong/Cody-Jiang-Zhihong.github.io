import {onBridge,onDeck,hitsWalker,station} from './bastion.js?v=ignition1';
import {marshal} from './marshal.js?v=breakwater1';
import {walkControls} from './controls.js?v=swipe2';
import {loft,onFlight,mouth,nextFloor,upperClear} from './lofts.js?v=constellation1';
import {dock,gangway,keelZ} from './airship.js?v=ignition1';
import {flightAt,flights,west,east,local,top,atPost,chamberClear,suite} from './levels.js?v=doorposts1';
import {cellar,cellarClear} from './cellar.js?v=doorposts1';
import {pieces,inRoom,occupied} from './furniture.js?v=home3';
import {coastTime} from './daylight.js';
import {createVault,lens,project,pawHeight} from './vault.js?v=ignition1';
import {createJiJi} from './jiji.js?v=constellation1';
import {globalPoint,localPoint,wings,heightAt,fixtures,ledger} from './masonry.js?v=ignition1';

const {sin,cos,PI,min,max,abs,hypot,atan2}=Math;
const clamp=(n,a,b)=>min(b,max(a,n));
const angle=(to,from)=>atan2(sin(to-from),cos(to-from));
// Use the short side for touch. A thumb covers about the same distance
// after rotation, even when the address bar changes the available height.
export function lookRates(width,height,touch){
  if(!touch)return {yaw:3.45/max(490,width),pitch:2.68/height};
  const span=min(width,height);
  return {yaw:3.35/clamp(span,365,680),pitch:2.82/clamp(span,310,680)};
}
const exitNames=['great-hall','study','observatory','workshop','terrace','sea'];
const roomFor=zone=>zone==='terrace'||zone==='sea'?'hall':zone;
export function viewpoint(item){
  const [x,,z]=globalPoint(item.zone,item.x-3.05*sin(item.r),0,item.z-3.05*cos(item.r));
  return [x,z];
}
export function zoneAt(x,z){
  const f=flightAt(x,z);
  if(f)return f===west?'cellar':'bedroom';
  if(z< -4)return 'sea';
  if(z>32)return x>5?'terrace':x< -5?'study':'observatory';
  return abs(x)>14?(x<0?'great-hall':'workshop'):'hall';
}
// A clearance radius is included in each boundary. Both direct movement and
// click-to-walk use these constraints, including the level change at the rail.
export function clear(x,z,upper=false){
  if(upper)return upperClear(x,z);
  if(atPost(x,z))return false;
  const area=zoneAt(x,z);
  if(area==='cellar')return cellarClear(...local(west,x,z));
  if(area==='bedroom')return chamberClear(...local(east,x,z));
  if(area==='hall'){
    if(occupied(area,x,z))return false;
    if(abs(x-ledger.x)<.86&&abs(z-ledger.z)<.67)return false;
    const a=abs(x);
    if(z< -3.35&&a>1.88||z>31.18&&min(a,abs(a-9.5))>1.05)return false;
    if(a>13.18&&abs(z-12)>1.36&&abs(z-(x<0?west.z:east.z))>(x<0?1.32:1.65))return false;
    if(hypot(a-6.17,z-3.29)<.81||hypot(a-12.62,z-6.66)<.99||hypot(a-5.94,z-30.45)<.85)return false;
    if(x>9.36&&x<12.61&&z>17.37&&z<22.43)return false;
    if(z>14.77&&z<24.48&&a>3.76&&a<4.75)return false;
    if(z>23.41&&z<24.63&&a>3.76&&!(z>=loft.foot&&mouth(x)))return false;
    if(hypot(a-7.55,z-Math.round(z/8)*8)<1.46)return false;
    if(hypot(a-6.65,z-6.99)<.71||hypot(a-6.65,z-14.99)<.71||hypot(a-6,z-22.75)<.82)return false;
    if(hypot(a-4.32,z-24.25)<.8)return false;
    if(hypot(a-13.2,abs(z-12)-3.02)<.65)return false;
    if(hypot(abs((a+4.75)%9.5-4.75)-2.83,z-31.18)<.84)return false;
    return true;
  }
  const [u,v]=localPoint(area,x,z);
  if(occupied(area,u,v))return false;
  const [,y,,,w,d]=wings[area];
  if(area==='sea'&&(gangway(v-dock.axis,u)||onBridge(x,z-keelZ)))return true;
  if(abs(u)>w-.93||v>d-.92||area!=='sea'&&v<1.09&&abs(u)>(y?1.05:1.36))return false;
  if(area==='sea'){
    const a=abs(u);
    if(v<3.29&&a>1.88||v<4.58&&a>5.48)return false;
    if(hypot(a-3.61,v-3.75)<.73)return false;
    if(a>5.69)return false;
    return true;
  }
  if(area==='terrace')return hypot(abs(u)-3.37,v-9.7)>.8&&hypot(x-marshal[1],z-marshal[2])>1.36;
  if(hypot(abs(u)-(w-1.41),v-4)<.77)return false;
  for(const [i,[a,,b]] of fixtures[area].entries()){
    const width=i===1?2.03:y?1.5:1.93;
    if(abs(u-a)<width&&abs(v-b)<(i===1?1.7:1.44))return false;
  }
  return true;
}
// Points on the side walks carry a third value. The same x/z can also
// be the hall floor below. Only crossing a stair foot changes floors.
export const segment=([a,b,upper=false],[x,z,to=false])=>{
  const n=Math.ceil(hypot(a-x,b-z)*16);
  let last=b;
  for(let j=1;j<=n;j++){
    const u=a+(x-a)*j/n,v=b+(z-b)*j/n;
    upper=nextFloor(upper,last,u,v);
    if(!clear(u,v,upper))return false;
    last=v;
  }
  return upper===to;
};
// A half-metre grid per floor. Keep the original two-value coordinates
// for room routes and the lower hall.
export function pathTo(start,end){
  if(segment(start,end))return [end];
  const layer=65536,raised=!!(start[2]||end[2]);
  const encode=(x,z,upper)=>(Math.round(x*2)+114)+232*(Math.round(z*2)+50)+(upper?layer:0);
  const decode=i=>{
    const cell=i%layer,x=(cell%232-114)*.5,z=(Math.floor(cell/232)-50)*.5;
    return i>=layer?[x,z,true]:[x,z];
  };
  const queue=[],parents=new Map();
  const home=encode(...start);
  for(const i of [home,home+1,home-1,home+232,home-232]){
    if(segment(start,decode(i))){queue.push(i);parents.set(i,-1)}
  }
  let best,dist=Infinity;
  for(let j=0;j<queue.length;j++){
    const i=queue[j],[x,z,upper=false]=decode(i);
    const d=(x-end[0])**2+(z-end[1])**2;
    if(upper===!!end[2]&&d<dist){best=i;dist=d}
    if(dist<.13)break;
    for(let n of [i+1,i-1,i+232,i-232]){
      if(raised&&mouth(x)){
        if(!upper&&z===loft.foot&&n===i-232)n+=layer;
        if(upper&&z===loft.foot-.5&&n===i+232)n-=layer;
      }
      if(!parents.has(n)&&clear(...decode(n))){parents.set(n,i);queue.push(n)}
    }
  }
  if(best===undefined)return [];
  let path=[];
  if(segment(decode(best),end))path.push(end);
  for(let i=best;i!==-1;i=parents.get(i))path.push(decode(i));
  path.reverse();
  const clean=[];
  for(let i=0;i<path.length;){
    let j=path.length-1;
    while(j>i&&!segment(clean.at(-1)||start,path[j]))j--;
    clean.push(path[j]);i=j+1;
  }
  return clean;
}
function viewRay(cam,u,v,aspect){
  const [a,b]=lens(aspect);
  const dx=u/a,dy=v/b;
  const y=sin(cam.pitch)+dy*cos(cam.pitch),z=cos(cam.pitch)-dy*sin(cam.pitch);
  const vx=dx*cos(cam.yaw)+z*sin(cam.yaw),vz=z*cos(cam.yaw)-dx*sin(cam.yaw);
  return [vx,y,vz];
}
export function aimFloor(cam,[vx,y,vz]){
  const landing=cam.z>=loft.foot&&cam.z<=32&&abs(cam.x)<=14;
  if(y>-.018&&!landing&&!cam.upper)return null;
  for(let d=.1;d<57;d+=.08){
    const x=cam.x+d*vx,f=cam.z+d*vz;
    const h=cam.y+d*y;
    // A tap on the edge of a tread still belongs to the stairs. Keep
    // the destination inside the handrails, including on narrow screens.
    if((landing||cam.upper)&&f<loft.foot&&onFlight(x,f)&&h<=heightAt(x,f,true)){
      const center=Math.sign(x)*loft.axis,margin=loft.half-.45;
      return [clamp(x,center-margin,center+margin),f,true];
    }
    if(cam.upper&&upperClear(x,f)&&h<=loft.deck&&!onFlight(x,f)&&h>loft.deck-.22)return [x,f,true];
    if(h<=heightAt(x,f)&&y<0)return [x,f];
  }
  return null;
}
export function routeToLevel(from,key){
  const f=flights[key],v=key==='bedroom'?suite.stop:cellar.entry;
  if(!f)return pathTo(from,[0,11.98]);
  const s=f.side;
  const end=[s*(14+v),f.z];
  if(flightAt(...from)===f)return pathTo(from,end);
  const path=[];
  if(zoneAt(...from)==='hall'&&(from[1]<14||s>0&&from[1]<24&&abs(from[0])>4.22)){
    const via=s<0?[[0,12.46],[-10.71,12.46],[-10.71,f.z]]:[[0,13.22],[0,26.84]];
    for(const p of via)path.push(...pathTo(path.at(-1)||from,p));
  }
  path.push(...pathTo(path.at(-1)||from,[s*12.55,f.z]));
  path.push([s*14.94,f.z],[s*(14+top(f)),f.z],end);
  return path;
}

// Called in small increments so a fast frame cannot skip a rail.
export function move(cam,dx,dz){
  const x=cam.x+dx,z=cam.z+dz,upper=nextFloor(cam.upper,cam.z,x,z);
  if(!clear(x,z,upper))return false;
  cam.x=x;cam.z=z;cam.upper=upper;
  return true;
}

export function createWalk(win,chime,visit,onError,reduced=()=>false){
  const doc=win.document,$=id=>doc.getElementById(id),app=$('app'),stage=$('stage');
  if(!win.WebGLRenderingContext)return null;
  const canvas=doc.createElement('canvas');
  canvas.className='keep';canvas.setAttribute('aria-hidden','true');
  const vault=createVault(canvas);
  if(!vault)return null;
  const light=coastTime(win,$('sea-clock'));
  let gate=0,splash=null,opening=false;
  const jiji=createJiJi({pathTo,segment});
  const event=detail=>doc.dispatchEvent(new win.CustomEvent('castle:action',{detail}));
  const book=doc.createElement('button');
  book.className='ledger-mark';
  book.type='button';book.hidden=true;
  book.setAttribute('aria-label','Open the guestbook');
  book.innerHTML='<span>Guestbook</span>';
  book.addEventListener('click',()=>{if(walking&&!blocked())$('open-book').click()});
  const pet=doc.createElement('button');
  pet.className='pet-jiji';
  pet.setAttribute('aria-label','Pet JiJi');
  pet.title='Pet JiJi';
  pet.addEventListener('click',()=>{
    if(!walking||blocked())return;
    if(jiji.cat.petTime>.8)chime('purr');
    jiji.pet();event('pet');
    $('scene-announcement').textContent='JiJi leans into your hand and purrs.';
  });
  const cam={x:0,y:1.8,z:-1,yaw:0,pitch:.235};
  const embark=doc.createElement('button');
  embark.type='button';embark.className='berth';embark.hidden=true;
  $('scene-location').after(embark);
  let dockMode='';
  function mooring(){
    const mode=zone!=='sea'?'':cam.x>5.69?'bastion':-cam.x>dock.hatch?'cabin':-cam.x>dock.start?'pier':'court';
    if(dockMode===mode)return;
    dockMode=mode;
    embark.hidden=!mode||mode==='bastion';
    if(!mode)return;
    const caption=mode==='bastion'?'The Iron Watch':mode==='cabin'?'The Starwing':mode==='pier'?'Starwing Pier':'The Sea Court';
    $('scene-location').textContent=caption;
    const label=mode==='cabin'?'Return to the pier':mode==='pier'?'Walk to the flight deck':'Board the Starwing  ↗';
    embark.textContent=label;
    $('scene-announcement').textContent=caption+'. '+(mode==='bastion'?'An armoured walker patrols the outer platform.':mode==='cabin'?'Walk ahead to the windows or back down the ramp.':'The walker patrols the platform on the left. The transport is moored on the right.');
  }
  function visitWalker(){
    keys.clear();
    walkTo(clamp(station.x-2.7-3.64*lens(width/height)[0],6.9,10.38),station.z);
    seeking=[station.x,3.06,station.z];
    $('scene-announcement').textContent='Approaching the armoured walker on the left platform.';
  }
  function board(){
    if(zone!=='sea'||blocked())return;
    keys.clear();
    if(dockMode==='cabin'){
      walkTo(-3.63,keelZ);
      seeking=[0,2.25,-4];
    }else{
      walkTo(-27.47,keelZ);
      seeking=[-40,3.49,keelZ];
    }
  }
  embark.addEventListener('click',board);
  let zone='hall',room,world,nodes=[],targets=[],objects=[],keys=new Set(),seeking,auto=[],yawGoal,pitchGoal;
  let crossing=false,walking=false,drag,selected=-1,hover=-1,hot=-1,locked=false;
  let handle=0,then=0,t=0,travel=0,beat=0,width=0,height=0,abort,lastInput=0,lastPaint=0;
  let budget=vault.software?475000:1870000,slow=0,frames=0;
  const blocked=()=>doc.hidden||!!doc.querySelector('dialog[open]');
  let originals=[];
  const cancel=()=>{auto=[];seeking=null;yawGoal=pitchGoal=undefined;locked=false};
  const controls=walkControls(win,{cancel(){cancel();hover=-1;lastInput=t},blocked,resize});
  let crouchHeight=0;
  function halt(){
    win.cancelAnimationFrame(handle);handle=then=0;
    keys.clear();drag=null;controls.release();
  }
  function dispose(){
    halt();cancel();walking=false;crossing=false;abort?.abort();
    app.classList.remove('walking');
    if(zone==='sea'){coast(false);zone='hall'}
    if(zone==='terrace'&&app.dataset.room==='hall'){
      $('scene-location').textContent='The Hall';
      $('return-hall').hidden=true;
    }
    clearPieces();canvas.remove();rose.remove();book.remove();pet.remove();app.classList.remove('on-terrace','walking-now');
    $('stride').hidden=true;controls.layout(false);
    $('plan-terrace').hidden=$('plan-sea').hidden=$('go-sea').hidden=true;
    $('map-dialog').classList.remove('mapped');
    $('turn-left').disabled=$('turn-right').disabled=false;
    world?.classList.remove('volume');
    for(const [n,css,marker] of originals){
      n.inert=false;
      n.classList.remove('keep-marker','outside','is-aimed');
      n.style.cssText=css;n.querySelector('.region-marker').style.cssText=marker;
    }
    world?.querySelectorAll('[data-target="terrace"],[data-target="sea"]').forEach(n=>n.remove());
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(walking){dispose();onError()}});
  function resize(){
    if(!walking)return;
    controls.layout(true);
    width=stage.clientWidth||1;height=stage.clientHeight||1;
    vault.resize(width,height,win.devicePixelRatio||1,budget);
  }
  function setGaze(i){
    if(selected===i)return;
    selected=i;
    const p=objects[i];
    nodes.forEach((node,j)=>node.classList.toggle('is-aimed',i===j));
    $('gaze').hidden=!p;$('gaze').inert=false;
    doc.querySelector('.room-name').classList.toggle('has-target',!!p);
    if(!p)return;
    $('gaze-label').textContent=p.label;
    $('gaze-action').textContent=p.subtitle;
    $('inspect').setAttribute('aria-label',(p.room?'Enter ':p.item?'Use ':'Open ')+p.label);
    $('turn-left').disabled=$('turn-right').disabled=false;
  }
  let starStart=-50;
  const rose=doc.createElement('button');
  rose.className='rose';rose.title='Ring the stars';
  rose.setAttribute('aria-label','Ring the stars');
  rose.addEventListener('click',()=>{
    starStart=t;chime('eclipse');event('eclipse');
    $('scene-announcement').textContent='Streams of stars are falling from the rose window.';
  });
  function markCat(){
    const cat=jiji.cat;
    const y=pawHeight(cat.x,cat.z,cat.upper);
    const x=cat.x+(.16-.104*cat.sit)*sin(cat.yaw),z=cat.z+(.16-.104*cat.sit)*cos(cat.yaw);
    const [u,v,d]=project([x,y+.648,z],cam,width,height);
    const unit=height*.5*lens(width/height)[1]/d;
    pet.hidden=d<.67||u<0||u>width||v<0||v>height||!segment([cam.x,cam.z,cam.upper],[cat.x,cat.z,cat.upper]);
    if(!pet.hidden){
      const side=abs(sin(cat.yaw-cam.yaw))*(1-cat.sit);
      pet.style.left=Math.round(u)+'px';pet.style.top=Math.round(v)+'px';
      pet.style.width=Math.round(clamp((.73+side*.36)*unit,44,width*.49))+'px';
      pet.style.height=Math.round(clamp((1.22-.16*side)*unit,44,height*.44))+'px';
    }
  }
  let shelfZone,showpieces=[];
  function clearPieces(){
    showpieces.forEach(o=>o.node.remove());showpieces=[];shelfZone=null;
  }
  function markPieces(){
    if(zone!==shelfZone){
      clearPieces();shelfZone=zone;
      for(const item of inRoom[zone]||[]){
        const node=doc.createElement('button');
        node.type='button';node.className='trail-mark';node.dataset.keepsake=item.id;
        node.setAttribute('aria-label','Discover '+item.tag[0]);node.setAttribute('aria-haspopup','dialog');
        node.innerHTML='<span>'+item.tag[0]+'</span><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#paw-print"/></svg>';
        node.onclick=()=>{if(!blocked()&&walking){cancel();doc.dispatchEvent(new win.CustomEvent('castle:find',{detail:item.id}))}};
        world.append(node);
        showpieces.push({item,node,point:globalPoint(zone,item.x,item.y,item.z)});
      }
    }
    for(const {item,node,point} of showpieces){
      const [x,y,d]=project(point,cam,width,height);
      const distance=hypot(point[0]-cam.x,point[2]-cam.z);
      const maxDist=item.id==='sail'?13:11.5;
      let hidden=cam.upper||d<.43||distance>maxDist||x<12||x>width-12||y<80||y>height-48;
      if(!hidden&&zone==='hall'){
        const dx=point[0]-cam.x,dz=point[2]-cam.z;
        for(let v=.04;v<.98-1.18/distance;v+=.06){
          if(!clear(cam.x+dx*v,cam.z+dz*v)){hidden=true;break}
        }
      }
      if(node.hidden!==hidden)node.hidden=hidden;
      if(hidden)continue;
      const scale=height*.5*lens(width/height)[1]/d;
      node.style.left=Math.round(x)+'px';node.style.top=Math.round(y)+'px';
      node.style.width=Math.round(clamp(scale*item.w*1.46,46,width*.37))+'px';
      node.style.height=Math.round(clamp(scale*1.02,42,height*.37))+'px';
      node.classList.toggle('caption',distance<3.6||item.id==='keys'&&distance<8&&width>670);
      node.classList.toggle('far',distance>8.7);
      node.style.setProperty('--offset',Math.round(clamp(width/2-x,-Math.max(0,84-(width-x)),Math.max(0,84-x)))+'px');
    }
  }
  function mark(){
    markPieces();
    if(room==='hall'){
      const [u,v,depth]=project([ledger.x,1.38,ledger.z],cam,width,height);
      book.hidden=cam.upper||zone!=='hall'||u<0||u>width||v<0||v>height||depth<.34||depth>12;
      if(!book.hidden){
        const unit=height*.5*lens(width/height)[1]/depth;
        book.style.left=Math.round(u)+'px';book.style.top=Math.round(v)+'px';
        book.style.width=Math.round(clamp(1.35*unit,58,width*.66))+'px';
        book.style.height=Math.round(clamp(.78*unit,46,height*.48))+'px';
        book.classList.toggle('distant',depth>8||u<52||u>width-52);
      }
      const [x,y,d]=project([0,15.48,31.67],cam,width,height);
      const r=height*lens(width/height)[1]*3.95/d;
      rose.hidden=d<=1||x<0||x>width||y<0||y>height||zone!=='hall';
      if(!rose.hidden){
        rose.style.left=Math.round(x)+'px';rose.style.top=Math.round(y)+'px';
        rose.style.width=Math.round(r)+'px';
      }
    }
    let nearest=-1,best=Infinity;
    const small=width<=height||win.matchMedia('(pointer:coarse)').matches;
    for(const [i,p] of targets.entries()){
      const [x,y,depth]=project(p,cam,width,height);
      const d=hypot(x-width*.5,y-height*.5);
      const button=nodes[i];
      if(room==='cellar')button.style.setProperty('--orb',clamp(height*.78*lens(width/height)[1]/max(.2,depth),52,width*.52)+'px');
      const visible=!cam.upper&&!(zone==='sea'&&cam.x< -dock.start)&&(!flights[room]||room==='cellar'&&cam.x< -14-top(west)+.55||room==='bedroom'&&cam.x>30.51)&&(zone!=='sea'||i===5)&&depth>.24&&x>21&&x<width-21&&y>42&&y<height-63;
      button.inert=!visible;
      if(visible){
        button.style.left=Math.round(x)+'px';button.style.top=Math.round(y)+'px';
        if(d<best){nearest=i;best=d}
      }
      button.classList.toggle('outside',!visible);
    }
    hot=best<min(width,height)*.046?nearest:-1;
    if(cam.upper){setGaze(-1);return}
    if(locked||auto.length)return;
    if(zone==='terrace'||zone==='sea'){setGaze(-1);return}
    // Keep the first view labelled as the hall until the visitor aims.
    if(!small&&room==='hall'&&lastInput===0&&hover<0){setGaze(-1);return}
    const active=hover>=0&&!nodes[hover]?.classList.contains('outside')?hover:hot;
    setGaze(active<0&&small&&zone!=='terrace'?nearest:active);
  }
  function look(i){
    if(!nodes[i])return;
    app.classList.add('has-turned');
    cancel();
    const [x,y,z]=targets[i],dx=x-cam.x,dz=z-cam.z;
    yawGoal=atan2(dx,dz);pitchGoal=atan2(y-cam.y,hypot(dx,dz));
    locked=true;hover=-1;setGaze(i);
  }
  function cycle(dir){
    if(!walking)return;
    const i=selected>=0?selected:dir===1?-1:0;
    look((i+nodes.length+dir)%nodes.length);
  }
  function walkTo(x,z,i=-1,upper=false){
    cancel();hover=-1;setGaze(i);
    auto=pathTo([cam.x,cam.z,cam.upper],upper?[x,z,true]:[x,z]);lastInput=t;
  }
  // Only a direct #cellar or #bedroom link starts at the threshold.
  // Elsewhere the player controls every step along the stairs.
  function enterFlight(name){
    auto=routeToLevel([cam.x,cam.z],name);
    seeking=name==='cellar'?globalPoint(name,cellar.axis,2.42,cellar.well):[46,11.74,east.z];
    app.classList.add('has-turned');
  }
  function approach(i){
    if(room!=='hall'||!nodes[i])return;
    if(i===5){
      if(zone==='sea')returnToHall();
      else walkOutside();
      return;
    }
    const key=exitNames[i];
    const [x,,z]=globalPoint(key,0,0,1.68);
    const [a,,b]=globalPoint(key,0,0,-1.95);
    walkTo(a,b,i);
    auto.push([x,z]);
  }
  function inspect(){
    if(!walking||cam.upper)return;
    for(const {node} of showpieces){
      if(node.hidden)continue;
      if(Math.hypot(parseFloat(node.style.left)-width/2,parseFloat(node.style.top)-height/2)<Math.min(width,height)*.092){node.click();return}
    }
    if(flights[zone]){if(nodes[0]&&!nodes[0].classList.contains('outside'))nodes[0].click();return}
    if(zone==='sea'){
      if(hitsWalker(cam,[sin(cam.yaw),Math.tan(cam.pitch),cos(cam.yaw)]))visitWalker();
      else if(cam.x< -5||sin(cam.yaw)<-.62)board();
      else returnToHall();
      return;
    }
    if(room==='hall'&&abs(angle(cam.yaw,PI))<.68&&cam.z<6){walkOutside();return}
    if(selected>=0){nodes[selected].click();return}
    const options=targets.map(([x,y,z],i)=>[abs(angle(atan2(x-cam.x,z-cam.z),cam.yaw)),i]);
    look(options.sort((a,b)=>a[0]-b[0])[0][1]);
  }
  function callCat(){
    cancel();keys.clear();hover=-1;
    jiji.call(cam,width/height,t);event('call');
    pitchGoal=-.596;yawGoal=cam.yaw;
    $('scene-title').focus({preventScroll:true});
    $('scene-announcement').textContent='JiJi comes when you call.';
  }
  function keyDown(e){
    if(!walking||!e.key||blocked()||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key===' '&&!e.target?.closest?.('button,a,input,textarea,[contenteditable]')){
      e.preventDefault();if(!e.repeat)controls.leap();return;
    }
    if(key==='t'&&zone==='sea'){e.preventDefault();if(!e.repeat)light.cycle();return}
    if(!['a','s','d','w','arrowup','arrowdown','arrowleft','arrowright','q','e','m','j','shift','escape'].includes(key))return;
    if(key==='escape'&&!auto.length)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(key==='j'){if(!e.repeat)callCat();return}
    if(key==='e'){if(!e.repeat)inspect();return}
    if(key==='m'){if(!e.repeat)$('map-control').click();return}
    cancel();hover=-1;lastInput=t;
    keys.add(key);
  }
  function dragBegin(e){
    if(e.button!==0||drag||blocked())return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,rates:lookRates(width,height,e.pointerType==='touch'),moved:false};
    if(e.target===canvas&&e.pointerType==='touch'){
      const touch=drag;
      win.setTimeout(()=>{
        if(drag!==touch||touch.moved||!walking||blocked()||controls.stick)return;
        touch.called=true;callCat();
      },580);
    }
  }
  function dragMove(e){
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&hypot(dx,dy)<5)return;
    if(!drag.moved){world.setPointerCapture(e.pointerId);drag.moved=true}
    cancel();hover=-1;lastInput=t;
    app.classList.add('has-turned');
    // Incremental motion lets a finger reverse immediately at either pitch limit.
    // Match the arrow keys: positive yaw looks right, positive pitch looks up.
    // Pointer Y increases down the screen.
    cam.yaw+=dx*drag.rates.yaw;
    cam.pitch=clamp(cam.pitch-dy*drag.rates.pitch,-1.21,1.31);
    drag.x=e.clientX;drag.y=e.clientY;
  }
  function dragEnd(e){
    if(!drag||e.pointerId!==drag.id)return;
    const slid=drag.moved||drag.called;drag=null;
    if(slid||e.type==='pointercancel'||e.target!==canvas)return;
    const ray=viewRay(cam,e.clientX/width*2-1,1-e.clientY/height*2,width/height);
    const [vx,dy,vz]=ray;
    if(!cam.upper&&room==='hall'&&abs(vz)>.001){
      const d=(-4-cam.z)/vz,y=cam.y+dy*d;
      if(d>0&&d<14&&y>0&&y<6.72&&abs(cam.x+d*vx)<2.75){
        approach(5);return;
      }
    }
    const hit=aimFloor(cam,ray);
    if(zone==='sea'&&hitsWalker(cam,ray)){visitWalker();return}
    if(zone==='sea'&&vx<-.01&&-cam.x<dock.hatch){
      const d=(-dock.hatch-cam.x)/vx,h=cam.y+d*dy;
      if(abs(cam.z+d*vz-keelZ)<3.42&&h>1.42&&h<5.92){board();return}
    }
    if(zone==='sea'&&(!hit||hit[1]< -22.5||Math.abs(hit[0])>10.7)&&!(hit&&(gangway(hit[1]-keelZ,-hit[0])||onDeck(hit[0],hit[1]-keelZ)))){
      if(cam.x< -dock.start)return;
      const [fx]=lens(width/height);
      if(dy>.026){
        const yaw=atan2(vx,vz);
        event('constellation');
        splash={sky:true,start:t,x:-cam.x-34*sin(yaw),z:-cam.z-4-34*cos(yaw),y:1.83+34*max(.27,dy),yaw:yaw-PI,size:min(2.34,5/fx)};
        chime('eclipse');
        $('scene-announcement').textContent='A constellation traces JiJi in the sky.';
        return;
      }
      const x=cam.x+16*vx;
      const z=cam.z+16*vz;
      if(z< -21||Math.abs(x)>10){
        splash={start:t,x:-x,z:max(20,-z-4)};
        chime('eclipse');
        $('scene-announcement').textContent='A shoal of starlight leaps from the waves.';
      }
      return;
    }
    if(hit){
      walkTo(hit[0],hit[1],-1,hit[2]);
      const tap=$('walk-spark');
      tap.style.left=e.clientX+'px';tap.style.top=e.clientY+'px';
      tap.animate?.([{opacity:1,transform:'scale(.35)'},{opacity:0,transform:'scale(2)'}],{duration:640});
    }
  }
  function coast(inside){
    app.classList.toggle('by-sea',inside);
    if(!inside){dockMode='';embark.hidden=true}
    $('sea-clock').hidden=!inside;
    $('return-hall').hidden=!inside;
    $('go-sea').hidden=inside;
    $('scene-location').textContent=inside?'The Sea Court':'The Hall';
    $('room-subtitle').textContent=inside?'Tap the sea to wake the lights.':'WASD to walk · Drag to look · Click the floor to move';
    if(inside)$('plan-sea').setAttribute('aria-current','location');
    else $('plan-sea').removeAttribute('aria-current');
    if(nodes[5]){
      nodes[5].setAttribute('aria-label',inside?'Walk back through the castle gates':'Open the sea gates');
      objects[5]={label:inside?'The Hall':'The Sea Court',subtitle:'THROUGH THE GATES',room:inside?'hall':'sea'};
    }
    if(!inside){splash=null;light.reset()}
    doc.dispatchEvent(new win.CustomEvent('castle:shore',{detail:inside}));
    if(inside)mooring();
  }
  function walkOutside(){
    if(!walking||zone==='sea')return;
    if(cam.z<=-.88&&abs(cam.x)<1.7){walkTo(0,keelZ);return}
    walkTo(0,-1.14);
    auto.push([0,keelZ]);
  }
  function seaside(){
    if(!walking||zone==='sea'||room!=='hall')return;
    cancel();keys.clear();zone='sea';opening=false;gate=0;
    Object.assign(cam,{stride:0,swing:0,upper:false,x:0,z:keelZ,y:1.83,yaw:PI,pitch:.082});
    app.classList.add('has-turned');app.classList.remove('on-terrace');
    coast(true);jiji.place(cam,width/height);setGaze(-1);mark();markCat();
    vault.render(cam,t,zone,-1,jiji.cat,gate,light.update());
  }
  function update(dt){
    const pressed=k=>keys.has(k)?1:0;
    const {stick,slow}=controls;
    const sideways=pressed('d')-pressed('a')+(stick?.x||0);
    const forward=pressed('w')-pressed('s')+(stick?.z||0);
    const speed=(slow?2.55:keys.has('shift')?8.9:5.42)*dt/max(1,hypot(sideways,forward));
    cam.yaw+=(pressed('arrowright')-pressed('arrowleft'))*dt*1.76;
    cam.pitch=clamp(cam.pitch+(pressed('arrowup')-pressed('arrowdown'))*dt*1.15,-1.21,1.31);
    let dx=speed*(forward*sin(cam.yaw)+sideways*cos(cam.yaw));
    let dz=speed*(forward*cos(cam.yaw)-sideways*sin(cam.yaw));
    const inside=cam.z>=-4;
    const near=abs(cam.z+4);
    const facingGate=(inside?-1:1)*cos(cam.yaw)>.35;
    const crossingGate=auto.some(([,z])=>(z>=-4)!==inside);
    const movingToGate=(inside?-1:1)*dz>.001;
    const stay=near<1.56||(!inside&&near<3.58)||opening&&near<5.19;
    const active=abs(cam.x)<4.19&&(stay||near<7.6&&(facingGate||crossingGate||movingToGate));
    if(active!==opening){
      opening=active;
      if(active&&gate<.18)chime('door');

    }
    gate=clamp(gate+(opening?.64:-.51)*dt,0,1);
    const waitForGate=abs(cam.x)<3.9&&gate<.82&&near<(inside?1.64:3.47);
    if(auto.length){
      const [x,z,upper]=auto[0],len=hypot(x-cam.x,z-cam.z);
      const heading=atan2(x-cam.x,z-cam.z),diff=angle(heading,cam.yaw);
      cam.yaw+=diff*(1-Math.exp(-dt*6.9));
      const rising=z>cam.z&&cam.z>12&&cam.z<24.1&&abs(cam.x)<5;
      const flight=flights[zone]||(abs(cam.x)>10&&abs(x)>=14?flights[zoneAt(x,z)]:null);
      const stair=flight&&abs(cam.x)<14+top(flight)+.13;
      const loftStairs=(cam.upper||upper)&&mouth(cam.x)&&cam.z>=loft.top-.6&&cam.z<loft.foot+1.4;
      const pitch=loftStairs?(z<cam.z?.29:-.54):zone==='sea'&&cam.x< -4?(x<cam.x&&cam.x> -18?.19:x>cam.x?-.14:.02):stair?(x>cam.x?.392:-.459):flight?.08:crossingGate&&near<7?.119:rising?.29:cam.z>15&&cam.z<27&&z<cam.z?-.23:.057;
      cam.pitch+=(pitch-cam.pitch)*(1-Math.exp(-dt*3));
      // Slow down at the third-floor landing so both sentries are in
      // frame before walking between them. Manual movement is unrestricted.
      const pace=cam.upper||upper?4.7:zone==='sea'&&cam.x< -4?4.57:stair?4.66:zone==='bedroom'&&cam.x<32?(cam.x<27&&x>cam.x?1.61:2.85):
        zone==='cellar'?3.97:crossingGate&&near<6?4.3:10.8;
      const amt=waitForGate&&crossingGate?0:min(1,dt*min(pace,auto.length===1?2.8+len*2.35:10.8)*max(.22,cos(diff))/max(len,.001));
      dx=(x-cam.x)*amt;dz=(z-cam.z)*amt;
      if(len<.06||amt===1)auto.shift();
      if(!auto.length){
        setGaze(-1);
        const area=zoneAt(x,z);
        if(seeking){
          const [a,h,b]=seeking;
          yawGoal=atan2(a-x,b-z);pitchGoal=atan2(h-heightAt(x,z)-1.83,hypot(a-x,b-z));
          seeking=null;
        }else if(flights[area]){
          pitchGoal=.04;yawGoal=cam.yaw;
        }else if(area!=='hall'&&Math.abs(localPoint(area,x,z)[0])<.01){
          yawGoal=wings[area][3];pitchGoal=area==='sea'?.082:area==='terrace'?.157:.145;
        }
      }
    }else if(yawGoal!=null){
      const w=1-Math.exp(-dt*12);
      cam.yaw+=angle(yawGoal,cam.yaw)*w;
      cam.pitch+=(pitchGoal-cam.pitch)*w;
      if(abs(angle(yawGoal,cam.yaw))+abs(pitchGoal-cam.pitch)<.001){
        cam.yaw=yawGoal;cam.pitch=pitchGoal;yawGoal=pitchGoal=undefined;
      }
    }
    if(cam.upper&&forward>0&&onFlight(cam.x,cam.z)&&abs(cos(cam.yaw))>.7&&
      !drag&&!reduced()&&!pressed('arrowup')&&!pressed('arrowdown')){
      const tilt=cos(cam.yaw)<0?.24:-.53;
      cam.pitch+=(tilt-cam.pitch)*(1-Math.exp(-dt*2.8));
    }
    if(gate<.82&&abs(cam.x)<2.51){
      if(inside&&dz<0)dz=max(dz,min(0,-2.54-cam.z));
      if(!inside&&dz>0)dz=min(dz,max(0,-7.32-cam.z));
    }
    const fromX=cam.x,fromZ=cam.z,wasUpper=cam.upper;
    const steps=Math.max(1,Math.ceil(hypot(dx,dz)/.15));
    for(let i=0;i<steps;i++){
      if(!move(cam,dx/steps,dz/steps)&&!move(cam,dx/steps,0))move(cam,0,dz/steps);
    }
    const dist=hypot(cam.x-fromX,cam.z-fromZ);
    if(dist>.00001){
      travel+=dist;lastInput=t;
      app.classList.add('has-turned');
      if(travel-beat>1.87){
        beat=travel;
        const soft=(abs(cam.x)<2.23&&zone==='hall')||!!flights[zone]||cam.upper&&abs(abs(cam.x)-loft.axis)<1.04;
        chime(soft?'carpet':zone==='sea'&&cam.x< -dock.ramp?'deck':'step');
      }
    }else if(auto.length&&(dx||dz)&&!waitForGate)cancel();
    app.classList.toggle('walking-now',t-lastInput<1.8&&lastInput>0);
    if(!!wasUpper!==!!cam.upper){
      const place=cam.upper?(cam.x<0?'West Gallery':'East Gallery'):'The Hall';
      $('scene-location').textContent=place;
      $('scene-announcement').textContent=cam.upper?place+'. Return by the blue stairs.':'Back on the second-floor landing.';
      $('room-subtitle').textContent=cam.upper?'Return by the blue stairs.':'WASD to move · Drag to look · Click to walk';
      locked=false;hover=-1;
    }
    cam.stride=travel*PI/1.87;
    const speedRatio=clamp(dist/(max(.001,dt)*5.42),0,1.13);
    cam.swing=reduced()?0:(cam.swing||0)+(speedRatio-(cam.swing||0))*(1-Math.exp(-dt*12));
    crouchHeight+=((slow?.49:0)-crouchHeight)*(1-Math.exp(-dt*18));
    const bounce=controls.step(dt);
    cam.y=heightAt(cam.x,cam.z,cam.upper)+1.83-crouchHeight+bounce+(!reduced()&&dist>.001?.026*sin(travel*3.9):0);
    if(!reduced()||dist>.00001)jiji.advance(cam,width/height,t,dt);
    if(zone==='hall'&&dist>.001&&travel>1.17)app.classList.add('learned');
    const next=zoneAt(cam.x,cam.z),dest=roomFor(next);
    if(next!==zone){
      const wasSea=zone==='sea';
      zone=next;
      if(wasSea||zone==='sea')coast(zone==='sea');
      $('go-sea').hidden=zone!=='hall';
      app.classList.toggle('on-terrace',zone==='terrace');
      $('return-hall').hidden=zone==='hall';
      if(zone==='terrace')$('room-subtitle').textContent='Watch the night sky above the city.';
      if(zone==='hall')$('room-subtitle').textContent='WASD to move · Drag to look · Click to walk';
      if(dest==='hall'&&zone!=='sea')$('scene-location').textContent=zone==='terrace'?'The Moon Terrace':'The Hall';
      if(dest!==room&&!crossing){crossing=true;visit(dest)}
    }
    if(zone==='sea')mooring();
  }
  function tick(now){
    handle=0;
    if(!walking||blocked())return;
    if(!then||now-then>=15){
      const dt=then?min(.239,(now-then)/1000):.016;
      if(then&&frames++<55&&dt>.061)slow++;
      if(frames===36&&slow>18&&!vault.software){budget=720000;resize()}
      then=now;t+=dt;
      update(dt);
      const sunlight=light.update(dt);
      if(!vault.software||!lastPaint||now-lastPaint>74){
        const elapsed=t-starStart;
        const effect=flights[zone]?Number(nodes[0]?.getAttribute('aria-pressed')==='true'):elapsed<16?elapsed:reduced()?-1:(t%51)-6;
        vault.render(cam,reduced()?5.9:t,zone,effect,jiji.cat,gate*gate*(3-2*gate),sunlight,splash);markCat();lastPaint=now;
      }
      mark();
    }
    handle=win.requestAnimationFrame(tick);
  }
  function resume(){
    if(!walking)return;
    if(blocked()){
      halt();
      if($('map-dialog').open&&!flights[zone]){
        $('plan-compass').setAttribute('transform','translate('+(340+10*cam.x)+' '+(500-10*cam.z)+') rotate('+(cam.yaw*180/PI)+')');
      }
    }
    else if(!handle)handle=win.requestAnimationFrame(tick);
  }
  function enter(node,name,points){
    abort?.abort();
    abort=new win.AbortController();
    const opt={signal:abort.signal};
    doc.addEventListener('castle:seek',({detail})=>{
      const item=pieces.find(p=>p.id===detail);
      if(!item||!walking)return;
      keys.clear();
      walkTo(...viewpoint(item));
      seeking=globalPoint(item.zone,item.x,item.y,item.z);
      $('scene-title').focus({preventScroll:true});
    },opt);
    const keep=walking&&crossing&&roomFor(zone)===name;
    const flight=flights[name];
    if(!keep){
      if(zone==='sea'&&name!=='hall'){
        $('plan-sea').removeAttribute('aria-current');
        $('sea-clock').hidden=true;app.classList.remove('by-sea');light.reset();dockMode='';embark.hidden=true;
        doc.dispatchEvent(new win.CustomEvent('castle:shore',{detail:false}));
      }
      t=0;starStart=-50;gate=0;opening=false;splash=null;
      cancel();keys.clear();zone=name;lastInput=0;
      const [x,,z]=globalPoint(zone,0,0,flight ? (reduced()?(flight===west?cellar.entry:suite.stop):.16) : zone==='hall'?-1:1.52);
      Object.assign(cam,{stride:0,swing:0,upper:false,x,y:heightAt(x,z)+1.83,z,yaw:flight?flight.side*PI/2:wings[zone]?.[3]??0,pitch:flight?(reduced()?.08:flight===west?-.45:.39):zone==='hall'?.166:.126});
      if(flight===west&&reduced())cam.yaw+=Math.atan2(cellar.axis,cellar.well-cellar.entry);
      if(!walking)app.classList.remove('learned');
    }
    if(!walking)app.classList.remove('has-turned');
    world=node;room=name;walking=true;crossing=false;drag=null;
    app.classList.add('walking');app.classList.toggle('on-terrace',false);
    world.classList.add('volume');if(canvas.parentElement!==world)world.prepend(canvas);
    targets=fixtures[room].map(p=>globalPoint(room,...p));
    objects=[...points];
    nodes=[...world.querySelectorAll('.spatial-region')];
    originals=nodes.map(n=>[n,n.style.cssText,n.querySelector('.region-marker').style.cssText]);
    clearPieces();rose.remove();book.remove();
    if(room==='hall'){
      world.append(rose,book);
      const terrace=nodes[0].cloneNode(true);
      terrace.dataset.target='terrace';terrace.setAttribute('aria-label','Visit the Moon Terrace');
      terrace.addEventListener('click',()=>approach(4),opt);
      nodes.push(terrace);world.append(terrace);
      objects.push({label:'The Moon Terrace',subtitle:'ABOVE THE CITY',room:'terrace'});
      const gateStar=nodes[0].cloneNode(true);
      gateStar.dataset.target='sea';gateStar.setAttribute('aria-label','Open the sea gates');
      gateStar.addEventListener('click',()=>approach(5),opt);
      nodes.push(gateStar);world.append(gateStar);
      targets.push([0,2.31,-4]);
      objects.push({label:'The Sea Court',subtitle:'THROUGH THE GATES',room:'sea'});
    }
    selected=-2;hover=-1;setGaze(-1);
    for(const [i,n] of nodes.entries()){
      n.classList.add('keep-marker');n.removeAttribute('style');
      n.querySelector('.region-marker').removeAttribute('style');
      n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag&&!auto.length){hover=i;locked=false}},opt);
      n.addEventListener('pointerleave',()=>{if(hover===i)hover=-1},opt);
      n.addEventListener('focus',()=>{if(n.matches(':focus-visible'))look(i)},opt);
      if(name==='hall'&&i<4)n.addEventListener('click',e=>{e.stopImmediatePropagation();approach(i)},{...opt,capture:true});
    }
    canvas.addEventListener('contextmenu',e=>e.preventDefault(),opt);
    world.addEventListener('pointerdown',dragBegin,opt);
    world.addEventListener('pointermove',dragMove,opt);
    world.addEventListener('pointerup',dragEnd,opt);
    world.addEventListener('pointercancel',dragEnd,opt);
    doc.addEventListener('keydown',keyDown,{...opt,capture:true});
    doc.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),opt);
    win.addEventListener('blur',halt,opt);
    win.addEventListener('focus',resume,opt);
    $('stride').hidden=false;
    $('map-dialog').classList.add('mapped');
    $('plan-compass').style.display=flight?'none':'';
    $('plan-terrace').hidden=$('plan-sea').hidden=false;
    $('go-sea').hidden=zone!=='hall';
    canvas.after(pet);
    resize();mark();
    if(!keep&&name==='hall'&&win.location.hash==='#sea'){
      seaside();resume();return;
    }
    if(!keep){
      jiji.place(cam,width/height);
      vault.render(cam,t,zone,-1,jiji.cat,gate,light.update());
    }
    if(!keep&&flight&&!reduced())enterFlight(name);
    markCat();resume();
  }
  $('sea-clock').addEventListener('click',light.cycle);
  $('go-sea').addEventListener('click',walkOutside);
  $('plan-sea').addEventListener('click',()=>{
    $('map-dialog').close();walkOutside();resume();
  });
  $('plan-terrace').addEventListener('click',()=>{
    $('map-dialog').close();
    if(!walking)return;
    // Stop just inside the arch, with supper and the marshal in view.
    if(zone!=='terrace')approach(4);
    resume();
  });
  function returnToHall(){
    if(walking&&room==='hall'){
      if(zone==='sea'){
        if(cam.z>=-7.57&&abs(cam.x)<1.7)walkTo(0,3.3);
        else {walkTo(0,-7.57);auto.push([0,3.3])}
      }
      else walkTo(0,12);
    }
  }
  return {enter,dispose,resize,cycle,resume,inspect,look,returnToHall,seaside};
}
