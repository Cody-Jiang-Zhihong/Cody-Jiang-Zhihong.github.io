import {pieces,places} from './keepsakes.js?v=paw1';
import {plate} from './plates.js?v=paw1';

const $=id=>document.getElementById(id);
const app=$('app'),book=$('trail-dialog'),page=$('trail-page'),toc=$('trail-toc');
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>';
const paw=icon('paw-print'),key='castle.trail.v1',total=pieces.length;
let saved;
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
const found=new Set(pieces.filter(p=>saved?.found?.includes?.(p.id)).map(p=>p.id));
let lang=[0,1].includes(saved?.lang)?saved.lang:Number(/^zh/i.test(navigator.language));
let index=-1,turn=0;
const copy=(en,zh)=>lang?zh:en;
const number=i=>String(i+1).padStart(2,'0');
const emit=(event,detail)=>document.dispatchEvent(new CustomEvent('castle:'+event,{detail}));
const save=()=>{try{localStorage.setItem(key,JSON.stringify({found:[...found],lang}))}catch{}};
const finished=()=>found.size===total;
const unlock=()=>copy('See JiJi’s constellation','看 JiJi 的星座');
function update(){
  const count=found.size+' / '+total;
  toc.querySelector('span').textContent=copy('JiJi’s trail','JiJi 的足迹');
  toc.querySelector('b').textContent=count;
  document.querySelector('.trail-on-map span').textContent=count;
  $('trail-language').textContent=lang?'EN':'中文';
  $('trail-close').setAttribute('aria-label',copy('Close trail','合上收集册'));
  book.lang=lang?'zh-Hans':'en';
}
function catalogue(){
  const intro=copy('Try each illustration to collect its paw print. All ten reveal a secret in the stars.','点一点插画上的机关，就能收下一枚爪印。集齐十枚，星空里会多一个秘密。');
  return `<section class="trail-list"><h2 id="trail-title" tabindex="-1">${copy('Ten things I’d keep','想留在城堡里的十件东西')}</h2>
    <p>${intro}</p>
    <div class="trail-shelves">${pieces.map((p,i)=>`<button data-story="${i}" class="${found.has(p.id)?'earned':''}">
      <small>${number(i)}</small><span>${p.name[lang]}<small>${places[p.zone][lang]}</small></span>
      ${found.has(p.id)?paw+'<span class="sr-only">'+copy('Collected','已收集')+'</span>':'<i aria-hidden="true">✧</i>'}</button>`).join('')}</div>
    ${finished()?`<button class="trail-action" data-story="${total}">✦ &nbsp;${unlock()}</button>`:
      '<small>'+copy('Your paw prints stay in this browser.','爪印只保存在当前浏览器。')+'</small>'}</section>`;
}
const reverse={
  sprue:['Lay out the parts','拆下机翼'],supper:['Replace the lid','盖上锅盖'],sail:['Dim the lantern','熄灭潮汐灯'],
  scouts:['Return to round one','回到第一回合'],cards:['Close the drawer','合上抽屉'],river:['Send it back','让纸船返航']
};
const finale={
  id:'finale',name:['The quietest star','最安静的那颗星'],
  story:['When I get close to JiJi, he starts to purr. You’ve walked all the way from my keyboard to the edge of the sea with him. I thought he deserved a place in the sky, too. Thanks for coming by.','平时只要我一靠近，JiJi 就开始打呼噜。你陪他从我的键盘一路走到了海边，我想，也该在天上给他留个位置。谢谢你来家里玩。'],
  verb:['Trace the stars again','再连一次星星']
};
function message(p){
  if(!turn||p===finale)return '';
  if(p.id==='paint'&&turn%3===0)return copy('Back to Ultramarines blue.','又回到了极限战士蓝。');
  if(p.alt&&(p.id==='paint'?turn%3===2:turn%2===0))return p.alt[lang];
  if(reverse[p.id]&&turn%2===0&&p.id!=='river')return '';
  if(p.id==='keys'&&turn%3===0)return copy('Back to normal. For now.','字号恢复了。暂时。');
  return p.result[lang];
}
function label(p){return ((turn%2&&reverse[p.id])||p.verb)[lang]}
function endLink(p){
  if(finished()&&p!==finale)return `<button class="trail-secret" data-story="${total}">✦ ${unlock()}</button>`;
  return p.link?`<a href="#${p.link}">${copy('Read more','读相关展览')} →</a>`:'';
}
function story(p){
  const last=p===finale;
  return `<article class="trail-leaf">
    <button class="trail-art" tabindex="-1" aria-label="${label(p)}">${plate(p.id,turn)}</button>
    <div class="trail-words">
      <div class="trail-rubric"><span>${last?copy('Epilogue','尾声'):number(index)+' &nbsp;·&nbsp; '+places[p.zone][lang]}</span>
      <span class="trail-earned" ${last||found.has(p.id)?'':'hidden'}>${paw}</span></div>
      <h2 id="trail-title" tabindex="-1">${p.name[lang]}</h2>
      <p>${p.story[lang]}</p>
      ${last?'<div class="trail-sign">— Cody</div>':''}
      <button class="trail-action"><i aria-hidden="true">✦</i><span>${label(p)}</span></button>
      <div class="trail-result" role="status">${message(p)}</div>
    </div>
  </article>
  <div class="trail-foot">
    <button data-story="${index-1}" aria-label="${copy('Previous story','上一页')}">←</button>
    ${!last&&app.classList.contains('walking')?`<button class="trail-seek">${icon('compass')}${copy('Walk here','带我去这里')}</button>`:''}
    <span class="trail-extra">${endLink(p)}</span>
    <button data-story="${!last&&index<total-1?index+1:-1}" aria-label="${copy('Next story','下一页')}">${last||index===total-1?icon('list'):'→'}</button>
  </div>`;
}
function motion(){
  if(document.documentElement.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const svg=page.querySelector('.trail-art svg');
  if(svg){svg.pauseAnimations?.();svg.setCurrentTime?.(2)}
}
function draw(i,reset=true){
  index=(i===total&&finished()||pieces[i])?i:-1;
  if(reset)turn=0;
  update();
  page.innerHTML=index<0?catalogue():story(pieces[index]||finale);
  if(!book.open)book.showModal();
  book.scrollTop=0;
  $('trail-title').focus({preventScroll:true});
  motion();
}
function play(){
  const p=pieces[index]||finale;
  turn++;
  if(p!==finale&&!found.has(p.id)){
    found.add(p.id);save();update();
    page.querySelector('.trail-earned').hidden=false;
    if(finished())page.querySelector('.trail-extra').innerHTML=endLink(p);
  }
  const art=page.querySelector('.trail-art');
  art.innerHTML=plate(p.id,turn);motion();
  art.setAttribute('aria-label',label(p));
  page.querySelector('.trail-action span').textContent=label(p);
  page.querySelector('.trail-result').textContent=message(p);
  emit('sound',p.id==='keys'?'purr':p===finale?'eclipse':'page');
}
function open(id){
  if(app.matches('.touring,.is-opening')||document.querySelector('dialog[open]'))return;
  draw(pieces.findIndex(p=>p.id===id));
  emit('sound','page');
}
page.addEventListener('click',e=>{
  const target=e.target.closest('button,a');
  if(!target)return;
  if(target.dataset.story!==undefined){
    draw(Number(target.dataset.story));emit('sound',index===total?'eclipse':'page');
  }else if(target.matches('.trail-seek')){
    book.close();emit('seek',pieces[index].id);
  }else if(target.matches('a'))book.close();
  else play();
});
$('trail-language').onclick=()=>{lang=1-lang;save();draw(index,false)};
$('trail-close').onclick=()=>book.close();
toc.onclick=()=>draw(-1);
document.querySelectorAll('.trail-entry').forEach(node=>node.addEventListener('click',()=>{
  node.closest('dialog')?.close();open();
}));
document.addEventListener('castle:find',e=>open(e.detail));
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(e.key?.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
    e.preventDefault();open();
  }else if(book.open&&index>=0&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();draw(index+(e.key==='ArrowRight'?1:-1));
  }
});
book.addEventListener('click',e=>{
  const r=book.getBoundingClientRect();
  if(e.target===book&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))book.close();
});
book.addEventListener('close',()=>{
  if(book.open)return;
  page.replaceChildren();
  const url=new URL(location.href);
  if(url.searchParams.has('trail')){
    url.searchParams.delete('trail');history.replaceState(history.state,'',url);
  }
});
window.addEventListener('hashchange',()=>{if(book.open)book.close()});
update();
const query=new URLSearchParams(location.search);
if(query.has('trail')&&!query.has('guestbook')){
  const ready=()=>{
    if(!app.querySelector('.scene-layer.is-visible'))return;
    observer.disconnect();open(query.get('trail'));
  };
  const observer=new MutationObserver(ready);
  observer.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});ready();
}
