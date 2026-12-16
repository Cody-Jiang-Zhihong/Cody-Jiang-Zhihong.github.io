// Small paper theatres. Coordinates are in a 560 × 520 printing frame.
// Only authored paths and numeric animation states enter the SVG markup.
const ink='#071423',navy='#102a42',night='#0c2136',sea='#2a6a79',turq='#8cdbcc',wine='#822f32',red='#ce5236',gold='#edaf5c',pale='#ffe1a1',paper='#fff0cc',black='#08101e',fur='#22344a';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(body,move='',style='')=>'<g transform="'+move+'" '+style+'>'+body+'</g>';
const xy=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')';
const path=(d,f='none',s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(d,s=gold,w=1)=>path(d,'none',s,w);
const dot=(x,y,r,c,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const oval=(x,y,a,b,c,stroke='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const box=(x,y,w,h,c,b='none',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+b+'" rx="'+r+'"/>';
const text=(x,y,str,size,c=paper)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle" font-family="Cormorant,Georgia,serif">'+str+'</text>';
const spark=(x,y,r,c=pale)=>g(path('M0 -12L2 -2L10 0L2 2L0 12L-2 2L-10 0L-2 -2Z',c),xy(x,y,r/12));
const rot=(a,x=0,y=0)=>'rotate('+a+' '+x+' '+y+')';
const pair=fn=>fn(1)+g(fn(-1),'translate(560 0) scale(-1 1)');
const repeat=(n,a,b,s=gold)=>times(n,i=>g(line('M0 -'+a+'V-'+(i%6===0?b:b-6),s,i%6===0?2:1),rot(i*360/n)));
const slide=(x,y,str,amount=1)=>g(str,xy(x,y,amount),'class="drift"');
function wheel(x,y,r){
  return g(dot(0,0,r,night,gold,2)+dot(0,0,r*.96,'none',gold)+repeat(96,r*.86,r*.95)+dot(0,0,r*.83,'none',gold),xy(x,y));
}
const arch=path('M22 525V264Q22 79 280 10Q538 79 538 264V525', 'url(#vellum)',gold,2)+
  line('M30 520V265Q30 85 280 19Q530 85 530 265V520',pale)+
  pair(()=>line('M14 435V183L50 109L119 57L179 32H93L40 76L14 132V11H193L97 50L50 91L13 162M24 101V21H134L55 57Z',gold,1.1)+spark(46,43,13)+spark(110,34,4)+line('M43 392V245Q43 153 112 108',gold,1));
function field(content,stars=true){
  const flecks=times(88,i=>{
    const x=55+((i*137.51)%450),y=39+((i*71.22)%360);
    if(y<39+Math.abs(280-x)*.47)return '';
    return g(i%6?dot(x,y,1+i%3*.28,paper):spark(x,y,5+i%8), '', 'class="flick" style="animation-delay:-'+(i%27)*.245+'s"');
  });
  return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 520" stroke-linejoin="round" stroke-linecap="round">'+
    '<defs><linearGradient id="vellum" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0a1931"/><stop offset=".63" stop-color="#275a70"/><stop offset="1" stop-color="#071523"/></linearGradient>'+
    '<linearGradient id="coin"><stop stop-color="#ae592f"/><stop offset=".44" stop-color="#ffdf8c"/><stop offset="1" stop-color="#e39246"/></linearGradient>'+
    '<radialGradient id="wax"><stop stop-color="#fff4c2"/><stop offset="1" stop-color="#ed9f54"/></radialGradient>'+
    '<pattern id="hatch" height="6" width="6" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M0 0V6" stroke="#08152c" stroke-opacity=".32" stroke-width="2"/></pattern>'+
    '<pattern id="ray" height="8" width="8" patternUnits="userSpaceOnUse"><path d="M0 0H8" stroke="#ffe8a4" stroke-opacity=".19"/></pattern></defs>'+
    arch+(stars?flecks:'')+content+line('M17 490h180l18 9h130l18-9h180',gold)+spark(280,499,12)+pair(()=>spark(18,489,8)+line('M213 498h52',gold))+ '</svg>';
}
const moon=(x,y,r)=>g(dot(0,0,r,'url(#wax)')+dot(0,0,r,'url(#ray)')+dot(0,0,r+7,'none',pale)+repeat(96,r+10,r+22,pale),xy(x,y));
function cat(state){
  const side=pair(s=>
    path('M274 176Q221 116 160 103Q152 131 167 208Q128 283 196 327L268 346',black,'#7c8493',2.5)+
    path('M165 115Q173 161 184 184L212 160Z','#4e3641')+
    line('M170 128l22 46m-18-40 23 37m-15-37 22 32','#87635b',1.4));
  const face=path('M163 241Q160 154 280 149Q400 154 397 241Q398 323 280 358Q162 323 163 241',black)+
    path('M175 222Q181 157 277 154L251 181L258 166L206 192L213 179Z',fur)+
    pair(s=>g(dot(222,243,35,ink,'#493326',4)+dot(222,243,32,'url(#coin)',pale,2)+
      dot(224+s*state*2,242,21+state,black)+dot(235,229,6,paper)+dot(216,255,2,paper)+
      line('M183 233Q197 191 241 206',fur,6), '', 'class="blink"'))+
    path('M265 282Q280 274 295 282L280 295Z','#4b4551')+
    line('M280 294q-5 15-21 8m21-8q5 15 21 8','#655365',2.7)+
    pair(()=>times(4,i=>line('M246 '+(282+i*5)+' Q181 '+(261+i*12)+' 99 '+(264+i*22),'#9da7a9',1.3)));
  return g(side+face,rot(state===1?-6:state===2?6:0,280,295),'class="head"');
}
function keys(n){
  const num=n%3;
  return moon(280,212,141)+path('M113 419Q153 237 280 311Q409 237 447 419Z',black,fur,2)+cat(num)+
    box(100,349,360,75,ink,gold,3)+box(94,355,372,22,sea,gold,7)+
    pair(()=>box(72,353,25,26,black,gold,3)+dot(114,373,20,tealColor(),gold,2)+dot(114,373,9,ink,gold))+
    path('M150 311Q280 305 410 311V396H150Z',paper,gold,2)+
    text(280,369,'JiJi',[23,49,74][num],ink)+
    path('M114 389H446L487 456V478H73V456Z',sea,gold,3)+box(80,457,400,14,black,gold)+
    times(3,j=>times(11,i=>dot(114+32*i+(j%2)*9,404+19*j,8,ink,pale,1.6)+dot(114+32*i+(j%2)*9,404+19*j,2.5,(i+j+n)%7?paper:gold)))+
    pair(s=>g(path('M104 341Q113 312 147 317Q198 323 195 382Q192 418 164 417Q137 424 122 406Q103 407 99 384Z',black,fur,3)+line('M127 402q-3-13 5-21m20 31q-3-20 1-28','#475464',3),xy(0,n&&s===(num===1?1:-1)?19:-13),'class="press-paw"'));
}
function tealColor(){return '#215460'}
const hills=(y,fill)=>path('M21 '+y+'l46-22 43-38 69 28 43-59 71 50 34-13 41-48 72 47 53 6 46 44V437H21Z',fill,gold,.7);
const water=(y)=>box(20,y,520,476-y,navy)+times(45,i=>{
  const x=27+(i*89%471),h=y+i*(469-y)/46;
  return line('M'+x+' '+h+'h'+(5+i*31%34),i%4?sea:gold,i%3===1?2.3:1.5);
})+times(10,i=>line('M'+(256+i%3*6-i*2)+' '+(y+i*8)+'h'+(20+i%3*9+i*3),pale,1.65));
const ship=(x,y,s=1)=>g(path('M-48 -11L42 -11L27 2H-32Z',red,pale,1.6)+path('M-32 -17L-6 -51V-17ZM0 -61L27 -17H0Z',paper,gold,1.3)+line('M-3 -65V-10',gold,2)+path('M-3 -67L14 -63L-3 -59Z',red),xy(x,y,s));
function river(n){
 const pagoda=times(5,i=>{
   const r=60-i*6,h=305-i*37;
   return g(box(-r*.52,0,r*1.04,35,wine,gold)+times(3,j=>box((j-1)*r*.30-3,7,6,19,pale))+
     path('M-'+r+' -11Q-'+r*.65+' 12 0 -34Q'+r*.65+' 12 '+r+' -11L'+(r-7)+' 0H-'+(r-7)+'Z',ink,gold,2.2),xy(125,h));
 });
 const city=times(8,i=>{
   const h=[53,116,102,195,87,141,55,77][i];
   return g(box(0,0,24,h,ink,gold)+times(Math.floor(h/14),j=>line('M5 '+(7+j*14)+'h4m5 0h4',(i+j)%3?gold:sea,3)),xy(320+i*25,345-h));
 });
 return moon(271,195,94)+hills(314,sea)+hills(349,navy)+city+path('M399 150V134H403V117H406V80H409V117H412V134H416V150',ink,pale,2)+
  line('M125 102v39',gold,3)+pagoda+line('M22 343H540',pale,2)+
  path('M153 346Q246 234 343 346L314 346Q247 276 182 346Z',night,gold,3)+water(347)+
  g(ship(n%2?414:115,409,1.16),'','class="boat" style="--from:'+(n?(n%2?-299:299):0)+'px"')+
  g(text(125,459,'Wuhu',22)+text(414,459,'New York',22));
}
const brass='url(#coin)';
function sprue(n){
 const open=n%2;
 return wheel(280,252,187)+g(repeat(26,127,145,turq),xy(280,252),'class="slow-wheel"')+
   pair(()=>g(path('M255 225L90 113L62 109L146 256L217 298L248 286Z',paper,gold,2)+
    path('M241 233L86 129L150 238L238 273Z',blueTone(),ink,2)+
    path('M95 147L146 235L164 246L119 175Z',red)+path('M211 285L118 308L191 340L243 317Z',navy,gold,2)+
    line('M136 184L213 238L193 213M128 314L193 330',turq,3)+
    path('M244 323L183 411L227 390L253 355Z',paper,gold,2)+
    dot(227,256,12,ink,gold,3)+dot(227,256,5,skyTone()),xy(open?6:-45,open?0:24),'class="part"'))+
   g(path('M280 68L303 195L321 312L301 293L297 349H263L259 293L239 312L257 195Z',brass,ink,3)+
    path('M280 84V336H268L265 263L251 291L267 187Z',paper)+
    path('M280 150Q316 235 280 248Q244 235 280 150',navy,gold,3)+line('M280 163Q263 211 275 228',turq,3)+
    box(265,343,30,16,ink,gold)+path('M268 360L280 415L292 360Z',open?turq:navy,gold),
   xy(0,open?-9:5),'class="drift"')+spark(280,55,12);
}
function blueTone(){return '#2559a7'}
function skyTone(){return '#9ce7db'}
function turn(n){
 const long=n%2;
 const spots=times(25,i=>{
  const x=i%5,y=Math.floor(i/5);
  return box(124+x*63,106+y*63,59,59,(x+y)%2?navy:sea,'#9ab5a5',4)+dot(153+x*63,135+y*63,1.7,pale);
 });
 const route=long?'M153 261V135H279V387H405V261':'M153 261H405';
 return wheel(280,261,211)+g(spots+path('M122 244H437V277H122Z',wine,gold,2)+
  times(26,i=>line('M'+(127+12*i)+' 246v29',gold,1))+
  path(route,'none',ink,8)+'<path d="'+route+'" fill="none" stroke="'+paper+'" stroke-width="3.2" stroke-dasharray="7 7" class="dotted"/>'+
  spark(216,135,20)+spark(342,387,20)+
  path('M391 232H419L425 246V257H412V272H398V257H384V246Z',gold,ink,2)+
  '<g>'+dot(0,0,18,ink,pale,2)+spark(0,0,11,turq)+
  '<animateMotion path="'+route+'" dur="'+(long?5:3.7)+'s" repeatCount="indefinite"/></g>',rot(-6,280,261));
}
function paint(n){
 const i=n%3,tint=[blueTone(),'#bc762b','#e1d9bb'][i],rim=[gold,paper,'#ecb75e'][i],cloth=[red,wine,blueTone()][i];
 const crest=i===1?path('M247 169Q180 65 327 73L391 124Q321 104 317 179Z',red,gold,2)+line('M254 135Q256 57 365 108M263 130Q279 71 349 100',gold,2):
 i===0?path('M263 157L253 79L279 54L306 79L297 157Z',red,gold,2)+line('M270 145L270 81M290 145L290 81',gold,3):
 pair(()=>path('M262 168Q174 137 190 69L256 122L204 102L263 153Z',paper,gold,2));
 const visor=g(crest+path('M212 177Q223 121 280 124Q337 121 348 177L338 222L300 265H260L222 222Z',tint,rim,3)+
  path('M213 180L280 198L347 180L338 216L280 244L222 216Z',ink,rim,2)+
  pair(()=>line('M233 196l32 10',turq,5)+line('M225 167q12-27 40-30',rim,3))+
  path('M280 125L291 201L280 247L269 201Z',brass,rim,2),xy(i===1?-7:i===2?9:0,0),'class="swap"');
 return moon(280,230,151)+path('M182 273Q280 218 378 273L421 421H139Z',cloth,rim,3)+
  pair(()=>path('M252 244Q181 215 147 284L133 384L195 400L211 310L243 326Z',tint,rim,3)+
    path('M244 231Q135 200 111 316L184 345Z',tint,rim,3)+
    line('M127 300L188 326M132 279L202 311M142 259L214 295',rim,3)+dot(169,259,9,brass,ink,2))+
  path('M203 249L280 271L357 249L328 352L302 365H260L232 352Z',tint,rim,3)+
  pair(()=>path('M202 250L278 301V317L225 282Z',brass,rim)+line('M230 313L278 341',rim,3))+
  dot(280,305,26,ink,rim,3)+spark(280,305,20)+
  path('M233 354H327L348 421H212Z',tint,rim,3)+times(3,j=>line('M229 '+(371+j*15)+'h102',rim,2))+visor+
  oval(280,423,164,17,ink,gold,2)+box(111,423,338,21,night,gold,5)+
  times(3,j=>g(box(0,0,43,44,finishesForPaint(j),gold,7)+box(-3,-8,49,14,ink,gold,2)+spark(22,24,10),xy(206+j*54,424)));
}
function finishesForPaint(j){return [blueTone(),'#bc762b',paper][j]}

function scouts(n){
  const last=n%2;
  const pieces=times(9,i=>{
    const x=(i%3-1)*111,y=Math.floor(i/3)*77;
    const survivor=[1,3,8].includes(i);
    const pawn=path('M-27 -7Q-11 -16 -12 -37L-21 -50L-12 -62H12L21 -50L12 -37Q11 -16 27 -7V1H-27Z',blueTone(),gold,2)+
      oval(0,-6,27,6,navy,gold,2)+dot(0,-65,17,navy,gold,2)+line('M-14 -65H14',turq,4)+
      line('M-11 -34H11M-13 -28H13',pale,3)+spark(0,-47,9)+
      (survivor&&last?g(times(3,j=>dot((j-1)*13,-99,4,turq)), '', 'class="rise"'):'');
    return g(oval(0,0,39,14,night,sea,2)+
      (last&&!survivor?line('M-8 -5L8 5M8 -5L-8 5',sea,2):g(pawn,'','class="rise" style="animation-delay:'+i*.052+'s"')),xy(280+x,238+y));
  });
  return moon(280,176,99)+hills(270,navy)+pair(()=>path('M54 186H74V204H92V186H110V204H128V186H145V303H54Z',night,gold,2)+path('M82 228l12-10 12 10v37H82Z',brass))+
    path('M102 213H458L532 431V448H28V431Z',tealColor(),gold,3)+
    path('M102 213H458L532 431H28Z','url(#hatch)',gold,2)+pieces+
    text(280,478,last?'III   /   IX':'IX   /   IX',23);
}
function cards(n){
  const open=n%2;
  return moon(280,190,107)+
    box(70,181,420,248,wine,gold,3)+box(70,181,420,248,'url(#hatch)')+
    times(9,i=>{
      const x=80+i%3*135,y=193+Math.floor(i/3)*77;
      return g(box(0,0,129,72,'#502731',gold,2)+box(4,4,121,64,'#85422f','#b5753c',3)+
        box(28,10,73,28,brass,ink,4)+box(33,14,63,19,paper)+
        text(64,29,['A–C','D–F','G–I','J–L','M–O','P–R','S–U','V–X','Y–Z'][i],15,ink)+
        line('M47 50Q64 68 82 50',ink,7)+line('M47 48Q64 66 82 48',gold,4)+
        dot(46,47,3,pale)+dot(83,47,3,pale),xy(x,y));
    })+box(62,172,436,13,brass,ink,3)+box(62,423,436,14,brass,ink,3)+
    text(280,152,'27,386',47,ink)+times(2,i=>box(82+353*i,438,43,18,wine,gold))+
    (open?g(times(3,j=>g(box(-124,-80,248,160,paper,wine,4)+
      box(-115,-71,230,141,'none',gold)+dot(0,54,6,wine)+
      text(0,-34,'NYU   ✦   FDA',17,ink)+line('M-96 -24H96M-96 32H96',wine)+text(0,18,'21,196',49,ink),rot((j-1)*-14,0,185))),xy(280,264),'class="drawer"'):'');
}
function orbit(n){
  const k=n%12,angle=k*Math.PI/6;
  const guide=wheel(280,261,197)+dot(280,261,141,'none',turq,1.55)+dot(280,261,105,'none',sea,2)+
    times(12,i=>g(dot(280,120,6,night,pale),rot(i*30,280,261)));
  const point=i=>[280+141*Math.sin(angle+i*Math.PI/6),261-141*Math.cos(angle+i*Math.PI/6)];
  const [x,y]=point(1);
  return guide+g(repeat(72,58,88,gold),xy(280,261),'class="slow-wheel"')+
    moon(280,261,45)+
    times(3,i=>dot(...point(-i-1),12-i*3,tealColor(),turq))+
    '<circle cx="'+x+'" cy="'+y+'" r="28" fill="none" stroke="'+pale+'" stroke-width="2" stroke-dasharray="4 6"/>'+
    g(g(line('M280 209L280 120',gold,4)+dot(280,120,25,sea,paper,2)+
      path('M275 97Q248 124 282 144Q233 121 275 97',turq)+
      g(oval(280,120,43,8,'none',gold,3),rot(-25,280,120)),rot(k*30,280,261)),
      '',n?'class="tick-star"':'')+
    text(280,486,'t + '+n,21);
}
function supper(n){
 const open=n%2, lid=path('M125 280Q135 190 280 190Q425 190 435 280Q280 336 125 280Z',red,gold,3)+
   line('M153 266Q280 301 407 266M173 231Q280 248 387 231',gold,3)+
   oval(280,191,31,12,ink,gold,2)+box(263,175,34,18,ink,gold,5)+oval(280,173,23,9,brass);
 const steam=times(6,i=>g(line('M0 0q-18 -26 0 -55T0 -112',paper,4-i%3),xy(187+37*i,267),'class="steam" style="animation-delay:-'+i*.49+'s"'));
 return moon(282,139,77)+times(15,i=>{
   const h=40+Math.floor(90*Math.abs(Math.sin(i*2.3)));
   return g(box(0,0,33,h,ink,tealColor())+times(Math.floor(h/18),j=>line('M7 '+(9+j*18)+'h5m7 0h6',j%3===0?gold:sea,3)),xy(32+33*i,303-h));
 })+oval(280,377,256,83,'#642935',gold,2)+oval(280,377,250,73,'url(#hatch)',gold)+
   oval(280,390,128,38,ink,gold,3)+oval(280,389,95,22,red)+
   path('M123 271Q132 393 280 389Q428 393 437 271Z',wine,gold,3)+
   path('M128 284Q280 358 432 284L411 335Q280 394 149 335Z',red,gold,2)+
   oval(280,266,157,52,brass,gold,3)+oval(280,266,145,45,'#9a2c20',ink,1.5)+
   times(18,i=>{
     const a=i*2.4,r=35+(i%5)*19;
     return g(oval(0,0,18,10,[paper,'#dd8e3a','#86b370'][i%3],ink,1.5)+line('M-9 0H9',wine,1.4),
       xy(280+r*Math.sin(a),264+r*.29*Math.cos(a))+' '+rot(i*29));
   })+pair(()=>line('M162 325Q79 328 97 275Q107 251 133 269',brass,9)+
     path('M42 386Q66 484 154 427L170 386Z',paper,ink,2)+oval(106,386,64,15,navy,pale,4)+
     line('M100 391L45 287M111 391L65 278',gold,5)+line('M59 419Q93 443 156 420',blueTone(),4))+
   spark(280,350,18)+
   g(lid,open?'translate(42 -123) rotate(11 280 200)':'',open?'class="lid-up"':'')+(open?steam:'');
}
function sail(n){
 const on=n%2;
 return moon(387,134,45)+hills(325,tealColor())+hills(375,navy)+water(350)+
   path('M38 409L72 344L127 324L224 329L285 447L69 473Z',ink,gold,2)+
   path('M95 341L127 197H186L214 341Z',paper,gold,2)+
   path('M104 293L196 253L204 294L95 331ZM119 223L180 198H186L189 222L109 261Z',red)+
   path('M163 341L172 197H186L214 341Z','url(#hatch)')+
   box(113,186,87,18,navy,gold)+box(125,128,63,57,on?pale:night,gold)+
   path('M111 128L156 86L202 128Z',wine,gold,2)+line('M156 88V67',gold,2)+spark(156,64,8)+
   (on?g(path('M155 160L529 111V266Z',pale), '', 'class="beam-wake"')+dot(156,160,15,paper)+spark(156,160,39):dot(156,160,8,sea))+
   times(3,j=>line('M'+(139+4*j)+' 129v53',ink,1.7))+
   slide(390,382,ship(0,0,1.36))+
   (on?times(11,i=>g(spark(219+26*i,326-45*Math.sin(i*.73)-10*i,6+i%4*2), '', 'class="rise" style="animation-delay:'+i*.092+'s"')):'');
}
function finale(n){
  const pts=[[100,267],[105,90],[203,160],[286,147],[366,151],[459,87],[445,260],[411,327],[281,394],[141,324]];
  const d='M'+pts.map(p=>p.join(' ')).join('L')+'Z';
  return g(repeat(144,192,202,sea),xy(280,269),'class="slow-wheel"')+
    g(path(d,black,gold,2.5),'','class="join-stars"')+
    g(cat(n%3),xy(-41,-39,1.15),'class="appear-cat"')+
    times(10,i=>g(spark(...pts[i],i%2?13:9), '', 'class="rise" style="animation-delay:'+i*.34+'s"'))+
    g(text(280,451,'JiJi',43,pale),'','class="appear-cat"');
}
const plates={keys,river,sprue,turn,paint,scouts,cards,orbit,supper,sail,finale};
export function plate(id,n=0){
  return field(plates[id](n));
}
