// The pad owns one pointer. Separate fingers may pan the scene or jump
// without taking that pointer away, including when crossing a doorway.
export function padVector(x,y){
  const dir=v=>Math.abs(v)<.31?0:Math.sign(v);
  return {x:dir(x),z:dir(-y)};
}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
export function walkControls(win,{cancel,blocked,resize}){
  const doc=win.document,$=id=>doc.getElementById(id),root=doc.documentElement,app=$('app');
  const pad=$('stride'),panel=$('room-ui'),footer=panel.querySelector('.room-footer'),settings=doc.querySelector('.settings');
  const make=(id,text,glyph)=>{
    const el=doc.createElement('button');el.type='button';el.id=id;
    el.setAttribute('aria-label',text);el.title=text;el.innerHTML=icon(glyph);
    return el;
  };
  pad.replaceChildren();
  pad.removeAttribute('aria-hidden');pad.setAttribute('role','group');pad.setAttribute('aria-label','Movement');
  const directions=[];
  for(const [key,label,x,z] of [['up','Walk forward',0,1],['left','Step left',-1,0],['right','Step right',1,0],['down','Walk backward',0,-1]]){
    const el=make('pad-'+key,label,'M12 4 21 16 12 13 3 16Z');
    el.style.gridArea=key;pad.append(el);directions.push({el,x,z});
  }
  const low=make('crouch','Crouch','m5 7 7 6 7-6M5 17h14');
  low.setAttribute('aria-pressed','false');pad.append(low);
  const jump=make('leap','Jump','m4 12 8-8 8 8M12 5v11M6 20h12');
  panel.append(jump);
  const expand=make('full-view','Full screen','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
  expand.setAttribute('aria-pressed','false');
  $('menu-control').before(expand);
  const message=doc.createElement('div');
  message.id='focus-tip';message.setAttribute('role','status');message.hidden=true;panel.append(message);
  const bar=doc.createElement('nav');bar.id='touch-tools';bar.setAttribute('aria-label','Castle controls');
  panel.append(bar);
  let stick=null,slow=false,hop=0,tipTimer,attached=false,focus=false;
  const hold=(x,z)=>{
    stick.x=x;stick.z=z;
    for(const key of directions)key.el.classList.toggle('held',key.x*x+key.z*z>0);
  };
  function slide(e){
    if(!stick||e.pointerId!==stick.id)return;
    const a=pad.getBoundingClientRect();
    const {x,z}=padVector(2*(e.clientX-a.left)/a.width-1,2*(e.clientY-a.top)/a.height-1);
    if(x||z)stick.moved=true;
    hold(x,z);
  }
  function release(){
    if(stick)hold(0,0);
    stick=null;
  }
  function crouch(value){
    slow=value;low.setAttribute('aria-pressed',String(slow));
  }
  pad.addEventListener('pointerdown',e=>{
    if(stick||blocked()||e.button!==0)return;
    e.preventDefault();cancel();
    stick={id:e.pointerId,moved:false,center:low.contains(e.target)};
    pad.setPointerCapture(e.pointerId);slide(e);
  });
  pad.addEventListener('pointermove',slide);
  pad.addEventListener('pointerup',e=>{
    if(stick?.id!==e.pointerId)return;
    if(stick.center&&!stick.moved)crouch(!slow);
    release();
  });
  for(const type of ['pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{
    if(stick?.id===e.pointerId)release();
  });
  low.addEventListener('click',e=>{if(!e.detail)crouch(!slow)});
  for(const {el,x,z} of directions){
    el.addEventListener('keydown',e=>{
      if(!stick&&['Enter',' '].includes(e.key)){
        e.preventDefault();cancel();stick={id:'key'};hold(x,z);
      }
    });
    for(const type of ['keyup','blur'])el.addEventListener(type,()=>{if(stick?.id==='key')release()});
  }
  function leap(){
    if(!blocked()&&!hop){crouch(false);hop=.56}
  }
  jump.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();leap()}});
  jump.addEventListener('click',e=>{if(!e.detail)leap()});
  function step(dt){
    hop=Math.max(0,hop-dt);
    return 5.35*hop*(.56-hop);
  }
  const native=()=>doc.fullscreenElement||doc.webkitFullscreenElement;
  const installed=win.navigator.standalone||win.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  const safari=/iPhone|iPod|iPad/.test(win.navigator.userAgent)&&/Safari/.test(win.navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS/.test(win.navigator.userAgent);
  const zh=/^zh/i.test(win.navigator.language);
  let startInstalled=installed,requesting=false;
  const showTools=icon('M3 5h18v14H3z M3 14h18 M9 14v5 M15 14v5');
  const enterIcon=expand.innerHTML;
  const exitIcon=icon('M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6');
  const available=()=>!!((root.requestFullscreen&&doc.fullscreenEnabled!==false)||
    (root.webkitRequestFullscreen&&doc.webkitFullscreenEnabled!==false));
  function reflect(){
    const full=native()===root;
    expand.innerHTML=full?exitIcon:focus?showTools:enterIcon;
    expand.title=full?'Exit full screen':focus?'Show castle controls':
      installed||!available()?'Immersive view':'Full screen';
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-pressed',String(focus));
  }
  reflect();
  const swipe=make('safari-swipe',zh?'在此上滑收起工具栏':'Swipe up here to collapse the toolbar','M5 12l7-7 7 7M5 19l7-7 7 7');
  const dismiss=make('dismiss-tip',zh?'关闭提示':'Dismiss tip','M6 6l12 12M18 6 6 18');
  const label=doc.createElement('span');
  swipe.append(label);
  const viewport=win.visualViewport;
  let origin;
  function hideTip(){
    message.hidden=true;
    win.clearTimeout(tipTimer);
  }
  function guide(){
    if(message.hidden)return;
    label.textContent=zh?'地址栏左侧菜单 → 隐藏工具栏':'Safari page menu → Hide Toolbar';
    tipTimer=win.setTimeout(hideTip,6500);
  }
  dismiss.addEventListener('click',hideTip);
  swipe.addEventListener('click',guide);
  swipe.addEventListener('touchend',()=>{
    if(message.hidden)return;
    win.clearTimeout(tipTimer);
    tipTimer=win.setTimeout(guide,850);
  },{passive:true});
  function size(){
    if(!attached)return;
    if(root.classList.contains('safari-pan')&&viewport&&viewport.scale===1){
      app.style.setProperty('--view-height',viewport.height+'px');
      if(origin&&Math.abs(viewport.width-origin.width)<4&&viewport.height>origin.height+18)hideTip();
    }
    resize();
  }
  function focusMode(active){
    focus=active;
    hideTip();
    app.classList.toggle('immersive',active);
    const pan=active&&!native()&&!installed&&safari;
    root.classList.toggle('safari-pan',pan);
    if(!pan)app.style.removeProperty('--view-height');
    reflect();
    if(pan){
      origin={width:win.innerWidth,height:viewport?.height||win.innerHeight};
      label.textContent=zh?'从这里上滑收起 Safari 工具栏':'Swipe up here to tuck away Safari’s bars';
      message.replaceChildren(swipe,dismiss);
      message.hidden=false;
    }else if(active&&!native()&&!installed){
      message.textContent=zh?'浏览器未允许全屏，已收起站内菜单。':'Full screen unavailable. Castle controls hidden.';
      message.hidden=false;tipTimer=win.setTimeout(hideTip,3600);
    }
    win.requestAnimationFrame(size);
  }
  function sync(){
    requesting=false;
    focusMode(attached&&native()===root);
  }
  function denied(){
    if(!requesting)return;
    requesting=false;
    if(attached)focusMode(true);
  }
  for(const type of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(type,sync);
  for(const type of ['fullscreenerror','webkitfullscreenerror'])doc.addEventListener(type,denied);
  async function leave(){
    requesting=false;
    if(native()===root){
      try{await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)}catch{sync()}
    }else focusMode(false);
  }
  expand.addEventListener('click',async()=>{
    if(focus||native()===root){await leave();return}
    if(installed||!available()){focusMode(true);return}
    if(requesting)return;
    requesting=true;
    try{
      if(root.requestFullscreen&&doc.fullscreenEnabled!==false){
        await root.requestFullscreen({navigationUI:'hide'});
        if(requesting&&native()===root)sync();
        else denied();
      }else{
        root.webkitRequestFullscreen();
        win.setTimeout(denied,1500);
      }
    }catch{denied()}
  });
  doc.addEventListener('keydown',e=>{
    if(focus&&!native()&&e.key==='Escape'&&!blocked())focusMode(false);
  });
  viewport?.addEventListener('resize',size);
  win.addEventListener('resize',()=>{
    if(root.classList.contains('safari-pan'))win.requestAnimationFrame(size);
  });
  function layout(active){
    attached=active;
    const touch=active&&win.matchMedia('(pointer:coarse)').matches;
    if(touch&&!bar.contains(footer))bar.append(footer,settings);
    if(!touch&&bar.contains(footer)){panel.append(footer);panel.before(settings)}
    bar.hidden=!touch;
    expand.hidden=!active;
    if(active&&startInstalled){startInstalled=false;focusMode(true)}
    if(!active){if(focus||requesting)leave();release();hop=0;crouch(false)}
  }
  return {get stick(){return stick},get slow(){return slow},step,leap,release,layout};
}
