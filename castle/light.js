// Moving ink, in the same coordinate systems as scripts/press.mjs.
// Every plate shares the explorer's clock, so a dialog pauses the story.
const {PI,cos,sin,abs,pow}=Math, tau=2*PI;
const frac=n=>n-Math.floor(n), rand=i=>frac(13451.7*sin(i*158.117+7.66));
const clamp=n=>Math.max(0,Math.min(1,n)), ease=n=>n*n*(3-2*n);
const black='#081721',ink='#102737',blue='#285568',jade='#7cc2af',gold='#ffbe5c',paper='#fff0bd',red='#ed5033';
const dust=Array.from({length:78},(_,i)=>[rand(i),rand(i+93),rand(i+171),rand(i+51)*tau]);
export function illuminate(world,room,dpr){
  const doc=world.ownerDocument, canvas=doc.createElement('canvas'), c=canvas.getContext('2d');
  if(!c) return null;
  canvas.className='illumination';
  canvas.setAttribute('aria-hidden','true');
  world.querySelector('img').after(canvas);
  const wide=room==='gate', w=wide?1600:1200, h=wide?1000:800;
  let t=0, lastMoon, eclipse=-30, former, wake=[];
  function resize(width,height){
    const ratio=Math.min(dpr,Math.sqrt(1860000/(width*height)));
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.lineJoin=c.lineCap='round';
  }
  function at(x,y,angle,k,fn){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(k,k); fn(); c.restore();
  }
  function stroke(color,n=1){
    c.strokeStyle=color;c.lineWidth=n;c.stroke();
  }
  function path(pts,col,n){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(n)stroke(col,n);
    else {c.fillStyle=col;c.fill()}
  }
  function disk(x,y,r,col,n=0){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(n)stroke(col,n);
    else {c.fillStyle=col;c.fill()}
  }
  function star(x,y,r,col=paper){
    path([x,y-r,x+r*.17,y-r*.19,x+r*.76,y,x+r*.16,y+r*.21,x,y+r,x-r*.15,y+r*.18,x-r*.76,y,x-r*.15,y-r*.15],col);
  }
  const glowBrush=doc.createElement('canvas');
  glowBrush.width=glowBrush.height=96;
  const b=glowBrush.getContext('2d'),g=b.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#fff3b9ec');g.addColorStop(.19,'#ffba5277');g.addColorStop(.55,'#ff812a22');g.addColorStop(1,'#ff892800');
  b.fillStyle=g;b.fillRect(0,0,96,96);
  function glow(x,y,r,a=1){
    const prev=c.globalAlpha;
    c.globalAlpha*=clamp(a);
    c.drawImage(glowBrush,x-r,y-r,r*2,r*2);
    c.globalAlpha=prev;
  }
  function flame(x,y,k=1){
    const m=sin(x+t*4)+.4*sin(y+t*11)+.2*sin(t*23);
    glow(x,y,k*(64+6*m),.81+.1*m);
    at(x,y,.12*m,k,()=>{
      path([-5,4,-6,-3,1+m*3,-18-m*3,5,1,0,6],gold);
      path([-3,4,-1,-8,3,4,0,6],paper);
    });
  }
  function ribbon(x,y,len,width,phase){
    const curve=(u)=>u*len*.08+sin(phase-u*6.4)*u*len*.11+sin(phase*1.36-u*11.8)*u*len*.035;
    const strip=(a,b,col)=>{
      const pts=[];
      for(let i=0;i<=25;i++){
        const u=i/25;
        pts.push(u*len,curve(u)+a*(1-.8*u*u));
      }
      for(let i=25;i>=0;i--){
        const u=i/25;
        pts.push(u*len,curve(u)+b*(1-.8*u*u));
      }
      path(pts,col);
    };
    at(x,y,0,1,()=>{strip(0,width,red);strip(0,width*.13,'#f99352');strip(width*.76,width,'#a03027')});
  }
  function companion(x,y,k,awake){
    at(x,y,0,k,()=>{
      const blink=awake?1:clamp(18*abs(frac(t/5.7)-.21));
      for(const j of [-12.6,-.5]){
        disk(j,-52.5,4.55,'#06141e');
        if(blink>.04){
          c.save();
          c.translate(j,-52.5);
          c.scale(1,blink);
          const gaze=.48*sin(t);
          disk(0,0,3.6,gold);
          disk(gaze,-.19,awake?2.66:2.32,black);
          disk(gaze-.93,-1.2,.74,paper);
          c.restore();
        }
      }
      if(awake||t%14>10){
        const a=awake?frac(t):frac(t%14-10);
        star(1+12*sin(a*3),-75-22*a,6*sin(a*PI),gold);
      }
    });
  }
  function comet(x,y,dx,dy,u){
    if(u<=0||u>=1)return;
    const k=sin(u*PI);
    c.save(); c.globalAlpha*=k;
    for(let j=0;j<14;j++){
      const v=u-j*.016;
      c.globalAlpha=k*(1-j/14)*.8;
      path([x+dx*v,y+dy*v,x+dx*(v-.016),y+dy*(v-.016)],paper,2.7-j*.16);
    }
    c.globalAlpha=k;star(x+dx*u,y+dy*u,10);c.restore();
  }
  function bird(x,y,size,beat,bank=0,col=black){
    // Two articulated wing joints fold on the upstroke and extend into a glide.
    const flap=sin(beat), wrist=-6*flap, tip=wrist-6*sin(beat-.9)-2;
    at(x,y,bank,size,()=>{
      for(const s of [-1,1])path([0,0,6*s,wrist-2,15*s,tip,8*s,wrist+.8,1*s,2.6],col);
      path([-2,0,1,-1,5,1,0,3,-5,4],col);
    });
  }
  function airship(u){
    const x=420+u*1320, y=182-74*sin(PI*u)+20*sin(t*.57);
    at(x,y,.045*sin(t*.85),.86+.27*sin(PI*u),()=>{
      path([-36,8,-22,46,21,46,41,9],ink,1.7);
      path([-13,0,-9,43,10,43,15,1],gold,1);
      path([-65,-3,-80,-27,-61,-26,-42,-6,-68,20,-84,18],red);
      c.beginPath();c.ellipse(0,0,64,25,0,0,tau);c.fillStyle='#b8432b';c.fill();stroke(black,2);
      for(const sign of [-1,1]){
        c.beginPath();c.moveTo(-62,0);c.quadraticCurveTo(0,sign*24,62,0);stroke(gold,2);
        c.beginPath();c.moveTo(0,-24);c.quadraticCurveTo(sign*55,0,0,24);stroke(ink,1.5);
      }
      star(0,0,18,paper);
      path([-28,40,28,40,14,53,-12,53],black);
      for(let i=-13;i<=13;i+=6)disk(i,45,1.6,gold);
      path([-20,51,-20,67],black,1);glow(-20,68,13);disk(-20,68,3,gold);
      at(-38,45,0,1,()=>{c.scale(1,cos(t*19));path([-2,-13,2,-13,0,13,-4,13],black)});
    });
  }
  function exterior(view){
    // The moon is a cut-out, registered to the empty part of its printed disc.
    if(world.dataset.eclipse!==lastMoon){
      lastMoon=world.dataset.eclipse;
      if(lastMoon) eclipse=t;
    }
    const u=(t-eclipse)/11;
    if(u>=0&&u<1){
      c.save();
      // Hold the rooftops and the cloud banks in front of the moving shadow.
      const edge=[[808,80],[1176,80],[1176,125],[1150,210],[1147,192],[1118,275],
        [1102,259],[1086,338],[1062,269],[1032,361],[1007,337],[990,388],
        [967,355],[946,420],[917,414],[873,414],[850,400],[931,381],
        [900,362],[875,361],[850,343],[843,330],[808,316]];
      c.beginPath();for(const [x,y] of edge)c.lineTo(x,y);c.clip();
      c.beginPath();c.arc(1040,318,196,0,tau);c.clip();
      const x=1040+(ease(u)-.5)*796;
      disk(x,317,186,ink);
      for(let i=0;i<77;i++){
        const a=rand(i+5)*tau,r=rand(i+83)*181;
        star(x+cos(a)*r,317+sin(a)*r,rand(i)*4,iceColor(i));
      }
      c.restore();
      for(let i=0;i<48;i++){
        const a=t*.2+i*tau/48;
        star(1040+cos(a)*211,318+sin(a)*211,pow(sin(PI*u),8)*(4+9*rand(i)),gold);
      }
    }
    comet(865,32,-389,181,(t%13)/2.25);
    comet(1569,43,-190,100,((t+11)%17)/1.45);
    const journey=(t+8)%47/47;
    if(journey<.65)airship(journey/.65);
    const phase=frac(t/24+.054);
    for(let i=0;i<13;i++){
      const f=phase*1.7-i*.023;
      if(f<0||f>1)continue;
      const x=684+(f*947),y=331-180*sin(f*PI)+sin(i*8)*35+19*sin(t+i*11);
      bird(x,y,(.43+rand(i)*.65)*sin(f*PI)**.45,t*6.1+i*34,.3*sin(f*tau+i),i%4?black:paper);
    }
    ribbon(1176,90,134,25,t*3.5);
    for(const [x,y] of [[1102,255],[1289,288],[967,350],[1381,315],[917,408]])ribbon(x,y,56,13,t*3.35+x);
    for(let i=0;i<29;i++){
      const q=frac(t*.69+rand(i)),x=926+rand(i+67)*32-20*Math.sqrt(q);
      if(x<942&&q<.88)path([x,588+q*118,x-2,599+q*118],i%3?'#95ccbd99':'#e1e9bbaa',1.3);
    }
    for(let i=0;i<49;i++){
      const q=frac(rand(i)+t*.061),x=635+rand(98+i)*205;
      if(x<773)path([x,735+q*107,x+7*sin(q*PI),735+q*107],'#ffcd8066',1.1);
    }
    for(const q of [.95,.61,.36,.19,.08,.03]){
      const k=.15+q*1.5;
      const y=578+q*280-72*k;
      glow(1184-468*q,y,64*k,.56+.23*cos(t*3+q*8));
      if(q<.36)glow(1248+397*q,y,52*k,.76);
    }
    glow(1216,552,view.door?185:98,.82+.13*sin(t*3));
    star(1185,375,13+4*sin(t*2),paper);
    companion(1410,721,1.46,world.dataset.aim==='jiji');
    // A procession of paper lanterns ascends from the lake.
    for(let i=0;i<14;i++){
      const f=frac(t/(21+rand(i+13)*14)+rand(i+11));
      const x=626+rand(i)*233+f*187+26*sin(4*f+i);
      const y=758-786*f;
      c.save();c.globalAlpha=sin(f*PI)**.7;
      at(x,y,.16*sin(t+i),(.56+rand(i+23))*(1-f*.65),()=>{
        glow(0,0,25);path([-5,-8,5,-8,7,0,4,8,-4,8,-7,0],red);
        path([-3,-6,3,-6,2,6,-2,6],gold);disk(0,5,2,paper);
      });c.restore();
    }
  }
  function iceColor(i){return i%2?paper:jade}
  function hall(){
    for(const x of [0,323,574,876,1199])glow(x,359,87,.9+.09*sin(t*6+x));
    for(let i=0;i<2;i++){
      at(703,75,t*(i?.34:-.21),1,()=>{
        path([-4,0,0,-46-i*13,4,0,0,11],paper);
        disk(0,-56,5,gold);
      });
    }
    // The carpet carries a running pattern into the four doors in turn.
    const cycle=t/5.5, idx=Math.floor(cycle)%4, x=[719,1044,157,450][idx],y=[399,527,512,470][idx];
    for(let i=0;i<42;i++){
      const p=frac(cycle)*1.42-i*.01;
      if(p<0||p>1)continue;
      const f=ease(clamp((p-.24)/.76));
      const a=600+(x-600)*f+42*sin(p*10-i*.09)*(1-f);
      const b=815+(y-815)*p-57*sin(p*PI)+7*cos(i*.47+t*4);
      star(a,b,(1-i/43)*(4+rand(i)*10)*sin(PI*p));
    }
    glow(x,y,130,sin(PI*frac(cycle))**3*.6);
    // Pendulum censer with an engraved brass bail.
    for(const anchor of [262,931]){
      const a=sin(t*.83+anchor)*.16;
      at(anchor,-22,a,1,()=>{
        path([0,0,0,208],gold,1.2);disk(0,217,10,gold,2);
        path([0,223,20,244,12,281,-12,281,-20,244],ink);
        stroke(gold,2);
        path([0,231,14,246,8,276,-8,276,-14,246],gold);
        flame(0,269,.76);
        star(0,290,9,gold);
      });
    }
  }
  function card(x,y,k,a,angle,i){
    at(x,y,angle,k,()=>{
      c.scale(.04+.96*abs(cos(a)),1);
      const back=cos(a)<0;
      path([-29,-43,29,-43,29,43,-29,43],back?ink:paper);
      path([-25,-39,25,-39,25,39,-25,39,-25,-39],back?gold:'#ac5033',1.8);
      if(back){star(0,0,29,gold);disk(0,0,17,gold,1)}
      else{
        const col=[red,ink,blue][i];
        if(i===0) {disk(0,0,16,red);star(0,0,12,paper)}
        if(i===1) {disk(-2,0,16,ink);disk(4,-6,14,paper)}
        if(i===2)star(0,0,24,col);
        star(-16,-30,5,col);star(16,30,5,col);
      }
    });
  }
  function gallery(){
    flame(83,464);flame(476,470);
    for(let i=0;i<3;i++){
      const u=frac(t/12-i*.051),v=ease(clamp(u*5))*ease(clamp((1-u)*6));
      card(277+v*(i-1)*82,518-v*(156-23*abs(i-1))+7*sin(t+i),.8+.72*v,
        PI*ease(clamp((u-.31)*5))+PI*ease(clamp((u-.63)*6)),v*(i-1)*.23,i);
    }
    // Rotate a solid octahedron in camera space. Paint distant faces first.
    const ax=.57*sin(t*.54),ay=t*.76;
    const pts=[[0,-125,0],[0,125,0],[-89,0,0],[0,0,-89],[89,0,0],[0,0,89]].map(([x,y,z])=>{
      const a=x*cos(ay)+z*sin(ay),b=z*cos(ay)-x*sin(ay),d=y*sin(ax)+b*cos(ax),k=504/(504-d);
      return [684+a*k,307+12*sin(t*1.3)+(y*cos(ax)-b*sin(ax))*k,d];
    });
    const faces=[];
    for(let i=0;i<4;i++) for(let j=0;j<2;j++){
      const p=[pts[j],pts[i+2],pts[(i+1)%4+2]];
      faces.push([p.reduce((s,v)=>s+v[2],0),p.flatMap(v=>v.slice(0,2)),i+j*4]);
    }
    for(const [,p,i] of faces.sort((a,b)=>a[0]-b[0])){
      path(p,['#73b8ac','#efd289','#338790','#18495c','#338790','#21586c','#8dc0b7','#133a54'][i]);
      path([...p,p[0],p[1]],paper,1.8);
    }
    for(let i=0;i<3;i++){
      const a=t*1.1+tau*i/3;
      star(684+146*cos(a),313+49*sin(a),10,gold);
    }
    at(974,402,0,1,()=>{
      for(let i=0;i<30;i++){
        const a=t*.7-i*.028;
        path([0,0,77*cos(a),77*sin(a)],'#92d7af33',2);
      }
      for(let i=0;i<9;i++){
        const a=i*3.53,b=15+rand(i)*53;
        disk(b*cos(a),b*sin(a),1+4*pow(.5+.5*cos(a-t*.7),12),gold);
      }
    });
  }
  function observatory(){
    flame(106,465);
    comet(773,13,-412,188,t%8/2.7);
    comet(545,44,-194,156,(t+1)%8/2.3);
    for(let i=0;i<4;i++){
      const radius=60+i*22,angle=t*(.97-.193*i)+i*2.31;
      at(600,330,.21*i-.28,1,()=>{
        c.beginPath();c.ellipse(0,0,radius,radius*.79,0,0,tau);stroke('#edc58799',1.6);
        at(radius*cos(angle),radius*.79*sin(angle),-.42,1,()=>{
          disk(0,0,8+i*2,[jade,red,gold,'#75b3ce'][i]);
          disk(-3,-3,3,paper);
          if(i===2){
            c.beginPath();c.ellipse(0,0,25,5,0,-.33,PI+.33);stroke(paper,2);
          }
          if(i===3)disk(24*cos(t*2),24*sin(t*2),3,paper);
        });
      });
    }
    glow(600,330,92,.6+.27*sin(t*1.55));
    star(1109,250,4+10*pow(.5+.5*cos(t*2),4));
  }
  function study(view){
    flame(114,437);flame(182,491);
    for(const x of [120,583,1106])glow(x,202,87,.71);
    const u=t%16, row=Math.min(4,Math.floor(u/2.2)), f=clamp((u-row*2.2)/1.7);
    for(let i=0;i<5;i++){
      const end=clamp((u-i*2.2)/1.7)*clamp((16-u)/1.8);
      const p=[];
      for(let j=0;j<=end*72;j++)p.push(424+j*1.16,531+11.4*i-j*.19+2*sin(j*.96)+sin(j*2.71));
      if(p.length>2)path(p,ink,1.7);
    }
    const dip=ease(clamp((u-10.85)/1.74))*ease(clamp((16-u)/2.42));
    const x=424+84*f,y=531+row*11.4-14*f+2*sin(f*68);
    at(x*(1-dip)+779*dip,y*(1-dip)+573*dip-89*sin(PI*dip),
      .1*sin(t*4)-.94*dip,1,()=>{
      path([0,0,32,-74,67,-127,138,-168,113,-122,92,-110,107,-111,66,-60,45,-54,55,-48,21,-28],paper);
      path([0,0,21,-28,65,-85,138,-168,68,-104],gold);
      path([0,0,82,-109],brassInk,2);
      for(let i=1;i<8;i++)path([22+i*9,-30-i*12,23+i*10,-51-i*13],brassInk,1);
    });
    glow(967,552,43,.62+.35*sin(2*t));
    const p=frac((t+12)/19);
    if(!view.shot && p<.49){
      const q=p/.49;
      bird(979-784*q,488-326*sin(PI*q)-124*q,3*sin(q*PI),t*5.7,.47*cos(q*PI),paper);
    }
  }
  const brassInk='#a16836';
  function workshop(view){
    companion(1037,552,2.68,view.aim?.detail==='jiji');
    glow(771,225,142,.72+.13*sin(t*3.11));
    // JiJi's tiny platform game. Piecewise ballistic arcs between ledges.
    const u=frac(t/9), x=194+300*u;
    let base=473;
    for(const ledge of [249,354,443]){
      if(x>=ledge-35&&x<ledge+54){
        const a=(x-ledge+35)/89;
        base=473-40*Math.min(1,a*2,(1-a)*3)-37*abs(sin(a*tau));
      }
      if(x<ledge+20)star(ledge+20,406+5*sin(t*3+ledge),8,gold);
    }
    const y=Math.round(base/4)*4;
    at(Math.round(x/4)*4,y,0,4,()=>{
      c.fillStyle=black;
      c.fillRect(-3,-3,5,3); c.fillRect(-4,-5,1,3); c.fillRect(0,-6,4,4);
      c.fillRect(0,-7,1,2);c.fillRect(3,-7,1,2);
      c.fillRect(-3+(t*6%2|0),0,1,1);c.fillRect(1-(t*6%2|0),0,1,1);
      c.fillStyle=red;c.fillRect(0,-3,4,1);c.fillStyle=paper;c.fillRect(3,-5,1,1);
    });
    const phase=t%14;
    for(let i=0;i<6;i++){
      const f=clamp((phase-i*1.2)/4);
      const a=587+i*54+21,b=581+(i%2)*12;
      const x=a+(764-a)*f,y=b-88*f-153*sin(f*PI);
      if(f>0&&f<1){
        disk(x,y,6*sin(f*PI),[gold,red,blue,jade,red,jade][i]);
        star(x-5,y-13,7*sin(f*PI));
      }
    }
    if(phase>9) {
      const k=(phase-9)/5;
      for(let i=0;i<14;i++){
        const a=i*tau/14+t*.48;
        star(764+sin(a)*(42+74*k),473+cos(a)*(58+75*k),10*sin(PI*k),gold);
      }
    }
  }
  function lostStar({shot:{index,progress,curve},x:pan,scale,visible}){
    // Preserve the centre of each trajectory. Ease the wide arcs back into
    // the live camera frame on narrow phones, including during a pan.
    const middle=w*(.5-pan/scale),halfWidth=.5*w*visible/scale;
    const safe=halfWidth*.68, rim=Math.max(1,halfWidth-safe-18);
    function frameX(x){
      const dx=x-middle;
      if(halfWidth>w*.48 || abs(dx)<=safe)return x;
      return middle+Math.sign(dx)*(safe+rim*Math.tanh((abs(dx)-safe)/rim));
    }
    const final=index===13;
    const u=clamp(progress*(final?1.42:1));
    function sample(p){
      const a=p<.5?0:6,b=2*p-a/6,v=1-b;
      const coord=i=>curve[i]*v*v*v+3*curve[i+2]*v*v*b+3*curve[i+4]*v*b*b+curve[i+6]*b*b*b;
      return [frameX(coord(a)),coord(a+1)];
    }
    const [x,y]=sample(u);
    // Two trails of gold ink stream from the moving point.
    for(let i=1;i<=26;i++){
      const lag=i/26, [a,b]=sample(clamp(u-lag*.115));
      const spread=sin(lag*PI)*sin(t*6-lag*10)*11;
      const r=(1-lag)*Math.min(4,Math.hypot(x-a,y-b)/4);
      if(r>.1){
        disk(a,b+spread,r,gold);
        if(i%3===0) star(a,b-spread*1.8,r*2,paper);
      }
    }
    if(index===10) bird(x+5,y-17,2.7*sin(PI*u),t*6,-.2,paper);
    const radius=(final?1-.43*ease(clamp((u-.8)*5)):1)*(21+3*sin(t*5));
    glow(x,y,84);
    at(x,y,.28*sin(t*3)+3*PI*ease(u),1,()=>{
      star(0,0,radius*1.32,ink);
      star(0,0,radius*1.17,gold);
      star(0,0,radius*.82,paper);
    });
    if(final && u===1){
      const f=clamp((progress-1/1.42)*3.4);
      for(let i=0;i<20;i++){
        const a=i*tau/20, d=22+(72+81*rand(i))*Math.sqrt(f);
        star(x+d*cos(a),y+d*sin(a)+f*f*41,sin(f*PI)*8,i%2?gold:paper);
      }
    }
  }
  const scene={gate:exterior,hall,'great-hall':gallery,observatory,study,workshop}[room];
  function draw(time,dt,view){
    t=time;c.clearRect(0,0,w,h);
    if(room!=='hall'||view.shot)scene(view);
    if(view.shot) lostStar(view);
    // Small paper flecks occupy three depth ranges and move with the camera.
    for(const [a,b,z,p] of dust){
      const x=frac(a+.011*sin(p+t*.37)+view.x*z*.31)*w;
      const y=frac(b-(.007+.013*z)*t+view.y*z*.31)*h;
      const k=.5+.5*sin(p+t*1.71);
      c.globalAlpha=.15+.66*k;
      if(z<.7)disk(x,y,.7+z*2,gold);
      else star(x,y,2+4*k,paper);
    }
    c.globalAlpha=1;
    const cursor=view.cursor;
    if(cursor&&former&&Math.hypot((cursor[0]-former[0])*w,(cursor[1]-former[1])*h)>3){
      wake.push([t,cursor[0]*w,cursor[1]*h,t*92]);
    }
    former=cursor;
    wake=wake.filter(([born])=>t-born<.87);
    for(const [born,x,y,p] of wake){
      const age=(t-born)/.87;
      star(x+11*sin(p)*age,y-36*age,5*(1-age),gold);
    }
    if(view.aim){
      const [a,b]=view.aim.anchor;
      for(let i=0;i<7;i++){
        const phase=i*tau/7+time;
        star(a*w+31*cos(phase),b*h+31*sin(phase),3+i%3);
      }
    }
  }
  return {draw,resize,remove:()=>canvas.remove()};
}
