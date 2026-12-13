// Coordinates are in the illustrator's space, independent of CSS size or DPR.
const TAU = 2*Math.PI, {cos,sin,PI} = Math;
const gold = '#ffb657', ice = '#81beff', white = '#fff3d9';
const frac = n=>n-Math.floor(n);
const noise = i=>frac(Math.sin(i*123.4567+8)*43085.69);
const pulse = a=>.5+.5*sin(a);
const gems = [[269,202],[309,161],[356,147],[428,142],[437,176],[468,215],
  [447,229],[432,274],[399,242],[356,266],[330,254],[309,220],[372,223]];
const destinations = {'great-hall':[104,284],study:[299,274],observatory:[492,147],workshop:[675,264]};
const particles = Array.from({length:110},(_,i)=>({
  x:noise(i), y:noise(i+321), z:.45+.55*noise(i+654), phase:TAU*noise(250-i)
}));

export function illuminate(world,room,dpr) {
  const doc = world.ownerDocument;
  const canvas = doc.createElement('canvas');
  const c = canvas.getContext('2d');
  if(!c) return null;
  canvas.className = 'illumination'; canvas.setAttribute('aria-hidden','true');
  world.querySelector('img').after(canvas);
  const outside = room==='gate';
  const w = outside?1152:768, h = outside?648:512;
  let time = 0, needle = -PI/2, power = 0, previous = null;
  const sparks = [];
  // Cache the soft light textures once. No CSS blur pass per particle.
  const sprites = new Map();
  for(const color of [ice,gold,white]) {
    const tile = doc.createElement('canvas'); tile.width = tile.height = 128;
    const brush = tile.getContext('2d'), gradient = brush.createRadialGradient(64,64,0,64,64,64);
    for(const [distance,alpha] of [[0,'ff'],[.14,'c5'],[.37,'64'],[.68,'1c'],[1,'00']]) {
      gradient.addColorStop(distance,color+alpha);
    }
    brush.fillStyle = gradient; brush.fillRect(0,0,128,128); sprites.set(color,tile);
  }
  function resize(width,height) {
    const ratio = Math.min(dpr,Math.sqrt(1450000/(width*height)),1840/width);
    canvas.width = Math.round(width*ratio); canvas.height = Math.round(height*ratio);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  }
  function glow(x,y,r,color,alpha,ry=r) {
    if(alpha<=0) return;
    c.globalAlpha = Math.min(1,alpha);
    c.drawImage(sprites.get(color),x-r,y-ry,r*2,ry*2);
  }
  function stroke(color,alpha,width) {
    c.globalAlpha = Math.max(0,Math.min(alpha,1));
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function ray(x,y,u,v,color,alpha,width=.7) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); stroke(color,alpha,width);
  }
  function spark(x,y,r,color,alpha) {
    glow(x,y,r*4,color,alpha*.55);
    glow(x,y,r,white,alpha);
    if(r>1.6) {
      ray(x-r*1.9,y,x+r*1.9,y,white,alpha*.7,.55);
      ray(x,y-r*2.8,x,y+r*2.8,white,alpha*.75,.55);
    }
  }
  function lamp(x,y,r) {
    const flicker = .72+sin(5*time+x)*.09+sin(9*time+y)*.05+sin(time+x)*.14;
    glow(x,y,r,gold,flicker*.51);
    glow(x,y,r*.26,white,flicker*.42,r*.44);
  }
  function sky(x,y,width,height,n) {
    for(let i=0;i<n;i++) {
      const p=particles[i], a=pulse(p.phase+time*(.8+p.z))**3;
      spark(x+p.x*width,y+p.y*height,.6+a*(i%6?1.05:2.35),ice,.28+.7*a);
    }
  }
  function exterior({door}) {
    sky(35,4,630,214,83);
    glow(651,119,102,ice,.23+.12*sin(time));
    glow(651,119,51,white,.23);
    // One short meteor across the clearing, with a tapered tail.
    const u = (time+8.6)%10;
    if(u<1.65) {
      const k=u/1.65, a=sin(k*PI)**1.1;
      const x=708-296*k, y=3+148*k;
      for(let i=0;i<27;i++) ray(x+i*3,y-i*1.5,x+i*3+3,y-i*1.5-1.5,ice,(1-i/27)**2*a,1.65-i*.045);
      spark(x,y,3.6,white,a);
    }
    for(const [x,y,r] of [[740,425,60],[1041,409,65],[856,407,26],[804,430,15],
      [978,415,24],[821,264,54],[875,136,28],[652,306,36],[761,291,22],[968,207,22]]) lamp(x,y,r);
    glow(889,397,door?100:65,gold,(door ? .58 : .3)+.12*sin(time*2.4),door?128:86);
    // Roll the mist along the lake and send glints down the falls.
    for(let i=0;i<9;i++) {
      const x=200+400*frac(.123*i+time*.01);
      glow(x,457+31*sin(i*3+time*.18),132,ice,.07,14+12*pulse(i*13));
    }
    for(let i=0;i<32;i++) {
      const f=frac(time*(.47+noise(i)*.27)+i*.151);
      glow(682-22*f+noise(i+90)*14,385+85*f*f,.7,ice,.39*sin(PI*f),3+8*f);
    }
    for(let i=0;i<54;i++) {
      const a=pulse(time*(2+noise(i)*2.1)+i*29)**3;
      const f=noise(100+i);
      if(i<20) glow(206+noise(i)*195,517+35*f,3+6*f,gold,.48*a,.9);
      else {
        const left=i%2===0;
        glow((left?932-84*f:972+17*f)+16*sin(i),458+f*186,5+7*f,gold,.47*a,1+1.4*f);
      }
    }
    // Lantern sparks travel away from the viewer along the curve of the bridge.
    for(let i=0;i<36;i++) {
      const q=frac(i*.127+time*.092), r=1-q;
      const x=894+65*sin(PI*r)-48*r*r+(noise(i)-.5)*(28+170*r);
      spark(x,426+220*r*r-14*sin(time*1.4+i),1+2*r,gold,sin(q*PI)*(.65+.27*sin(i+time*3)));
    }
    spark(890,395,4+1.6*sin(time*2),gold,.95);
  }

  function hall({aim},dt) {
    for(const [x,y,r] of [[350,93,45],[226,236,40],[555,241,39],[547,202,24],[297,280,26],[687,263,29],[104,284,43]]) lamp(x,y,r);
    const to = destinations[aim?.room];
    const theta = to ? Math.atan2(to[1]-405,to[0]-384) : -PI/2+Math.sin(time*.6)*.4;
    needle+=Math.atan2(sin(theta-needle),cos(theta-needle))*(1-Math.exp(-dt*6));
    const x=384,y=405;
    for(let i=0;i<48;i++) {
      const a=i*TAU/48, bright=pulse(a-needle+PI/2)**8;
      ray(x+98*cos(a),y+26*sin(a),x+108*cos(a),y+28.6*sin(a),gold,.15+bright*.62,.86);
    }
    for(const sign of [1,-1]) {
      const xx=x+sign*96*cos(needle), yy=y+sign*25*sin(needle);
      c.beginPath(); c.moveTo(xx,yy);
      c.lineTo(x+9*sin(needle),y-3*cos(needle)); c.lineTo(x-9*sin(needle),y+3*cos(needle)); c.closePath();
      c.fillStyle = gold; c.globalAlpha=sign>0?.64:.23; c.fill();
      if(sign>0) spark(xx,yy,3,gold,1);
    }
    glow(x,y,36,gold,.5,12);
    // A chain of travelling lights follows the floor and rises to the doorway.
    if(to) {
      for(let i=0;i<45;i++) {
        const f=frac(i/45+time*.39);
        const px=x+(to[0]-x)*f, py=y+(to[1]-y)*f**1.7;
        const a=sin(f*PI)**.5*power;
        spark(px,py+4*sin(f*24+time*3),i%9?1:2.9,gold,a*.92);
      }
      glow(...to,67,gold,power*.35,92);
    }
    for(let i=0;i<11;i++) {
      const f=frac(time*.35+i*.091);
      glow(455+54*f,344-f*116,67-35*f,gold,.26*pulse(i+time*2),2);
    }
  }

  // Inclined 3D orbits around the two suspended installations.
  function orbits(cx,cy,radius,color) {
    for(let j=0;j<3;j++) {
      const a=j*PI/3+.18*sin(time*.4);
      const b=.25+.13*sin(j+time*.31);
      for(let i=0;i<85;i++) {
        const f=i/85, angle=f*TAU+time*(.49+j*.19);
        const z=sin(angle)*Math.sqrt(1-b*b), perspective=4/(4-z);
        const u=cos(angle)*radius*perspective, v=sin(angle)*radius*b*perspective;
        const x=cx+u*cos(a)-v*sin(a), y=cy+v*cos(a)+u*sin(a);
        if(!i) { c.beginPath(); c.moveTo(x,y); } else c.lineTo(x,y);
        if(i%17===0) glow(x,y,1.7*perspective,color,.85);
        if(i===0) glow(x,y,7*perspective,white,.93);
      }
      c.closePath(); stroke(color,.26+power*.13,.48);
    }
  }
  function gallery() {
    lamp(435,143,54); lamp(181,324,36); lamp(444,333,42);
    orbits(438,247,68,gold);
    glow(440,247,63,gold,.24);
    for(let i=0;i<25;i++) {
      const a=time*.87-i*.024;
      ray(643,269,643+68*cos(a),269+74*sin(a),ice,.5*(1-i/25),1.75);
    }
    spark(643+68*cos(time*.87),269+74*sin(time*.87),3,ice,1);
    for(let i=0;i<3;i++) {
      const f=frac(time*.29+i/3);
      c.beginPath(); c.ellipse(182,338,91*f,22*f,0,0,TAU); stroke(gold,(1-f)*.82,.95);
    }
  }
  function observatory() {
    lamp(122,268,38); lamp(386,309,40); sky(465,0,186,46,26);
    orbits(371,214,78,ice);
    for(let i=0;i<gems.length;i++) {
      const [x,y]=gems[i], [tx,ty]=gems[(i+1)%gems.length];
      const f=frac(time*.47+i*.21);
      const a=pulse(i*4+time*2.2);
      glow(x,y,13+10*a,ice,.2+a*.49);
      ray(x,y,tx,ty,ice,.19,.5);
      spark(x+(tx-x)*f,y+(ty-y)*f,1.8,ice,sin(PI*f));
    }
    glow(263,337,33,ice,.36+.16*sin(2*time));
    spark(695,170,2.6,white,pulse(time*1.4)**4);
  }
  function study() {
    lamp(162,278,62); sky(678,44,66,95,21);
    for(const [x,y] of [[596,231],[608,221],[283,228],[290,235]]) {
      const drift=sin(x+time*6)*.6;
      glow(x+drift,y,1.65,white,1,4.6+drift); lamp(x,y,23);
    }
    // Light writes a compass drawing in the perspective of the open folio.
    c.save(); c.transform(1,-.095,.75,.56,302,370);
    const progress=frac(time*.105);
    for(let i=0;i<9;i++) {
      const f=clamp01((progress*12-i)/2);
      if(!f) continue;
      c.beginPath();
      if(i===0) c.arc(0,0,28,0,TAU*f);
      else {
        c.moveTo(0,0);
        const angle=i*PI/4;
        c.lineTo(f*26*cos(angle),f*26*sin(angle));
        c.lineTo(5*cos(angle+.8)*f,5*sin(angle+.8)*f);
      }
      stroke(white,Math.min(1,(1-progress)*7),1.35);
    }
    c.restore();
    for(let i=0;i<6;i++) {
      const f=clamp01(progress*8-i);
      const x=171+i*4,y=364+i*6,end=x+(48+16*noise(i))*f;
      ray(x,y,end,y-(end-x)*.09,white,(1-progress)*.83,1.2);
      if(f>0 && f<1) spark(end,y-(end-x)*.09,3,white,.95);
    }
    spark(649,321,3,gold,pulse(time*1.9));
    const a = time*.55;
    spark(489+49*cos(a),151+48*sin(a),3,gold,.96);
  }
  function workshop() {
    lamp(444,141,58); lamp(103,329,31); lamp(282,234,32);
    // The screen is a skewed quadrilateral on the desk.
    c.save(); c.transform(1,-.03,.23,1,137,244);
    const cycle=(time*3.3)%15;
    for(let i=0;i<11;i++) {
      const start=7+(i%4)*6, len=18+noise(i)*39, f=clamp01(cycle-i), y=i*7+3;
      if(f<=0) continue;
      ray(start,y,start+len*f,y,i%3?ice:gold,Math.min(.74,(15-cycle)*.4),1);
      if(f<1) glow(start+len*f,y,1.8,white,1,4);
    }
    c.restore();
    for(let i=0;i<4;i++) spark(361+i*14,240+7*sin(i*5),2.2,gold,pulse(i+time*2.4)**5);
    // A tiny, rising dream constellation over JiJi's chair.
    for(let i=0;i<4;i++) {
      const q=frac(time*.165+i*.25);
      spark(636+36*q+5*sin(time+q*3),266-63*q,1+2.5*q,gold,sin(q*PI));
    }
  }
  const scene={gate:exterior,hall,'great-hall':gallery,observatory,study,workshop}[room];
  const clamp01 = n=>Math.max(0,Math.min(1,n));
  function draw(t,dt,view) {
    time=t;
    c.clearRect(0,0,w,h);
    power+=((view.aim?1:0)-power)*(1-Math.exp(-dt*6));
    scene(view,dt);
    if(view.aim) {
      const [px,py]=view.aim.anchor;
      glow(px*w,py*h,39,gold,.31*power);
      for(let i=0;i<14;i++) {
        const f=frac(i/14+t*.33);
        spark(px*w+(13+9*f)*sin(i*18+t*2),py*h-52*f,1.65,gold,power*sin(f*PI));
      }
    }

    // A pinhole projection relative to the room plane. Points nearer the eye
    // move faster with a turn, and pass out of frame when stepping forward.
    const forward=1-1/view.scale;
    for(const p of particles) {
      const depth=p.z-forward;
      if(depth<.08) continue;
      const parallax=1-p.z, drift=t*.15+p.phase;
      const x=.5+((p.x-.5)*p.z + .026*sin(drift) + view.x*parallax)/depth/view.scale;
      const y=.5+((1-frac(p.y+t*(.012+.009*p.z))-.5)*p.z + view.y*parallax)/depth/view.scale;
      if(x<0 || y<0 || x>1 || y>1) continue;
      const a=Math.min(1,y*8,(1-y)*8)*pulse(drift*5)*.84;
      const color=outside && y<.55 || room==='observatory' && p.x>.3 ? ice : gold;
      glow(x*w,y*h,2.7/depth,color,a*.55);
      glow(x*w,y*h,.92/depth,white,a);
    }
    // Short-lived embers respond to hand movement, without replacing the cursor.
    const cursor=view.cursor;
    if(cursor && previous && Math.hypot((cursor[0]-previous[0])*w,(cursor[1]-previous[1])*h)>2) {
      if(sparks.length<28) sparks.push({x:cursor[0]*w,y:cursor[1]*h,born:t,angle:t*71});
    }
    previous=cursor;
    while(sparks.length && t-sparks[0].born>.64) sparks.shift();
    for(const p of sparks) {
      const f=(t-p.born)/.64;
      spark(p.x+11*f*cos(p.angle),p.y-18*f+5*f*sin(p.angle),2.1-f,gold,(1-f)**2);
    }
  }
  return {draw,resize,remove:()=>canvas.remove()};
}
