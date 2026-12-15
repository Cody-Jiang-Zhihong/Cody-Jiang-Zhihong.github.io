// Night Edition. Draw the printing plates in design coordinates, then rasterize
// at build time. No external illustration files or fonts are needed.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const dest=fileURLToPath(new URL('../castle/assets/press/',import.meta.url));
await mkdir(dest,{recursive:true});
let seed=417, art='', defs='', uid=0;
const r=(n=1)=>n*(seed=seed*16807%2147483647)/2147483647;
const {sin,cos,PI}=Math;
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i)};
const black='#081721',ink='#102737',deep='#183c4b',blue='#2e6272',jade='#56958e',ice='#92c0aa',
  pale='#ffe9b7',gold='#efb962',brass='#ae7545',rust='#983e31',red='#ea5134',none='none';
function push(s){art+=s}
const style=(f,s=none,w=1)=>'fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"';
function path(d,...paint){push('<path d="'+d+'" '+style(...paint)+'/>' )}
function box(x,y,w,h,...paint){push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${style(...paint)}/>`)}
function oval(x,y,a,b,...paint){push(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${style(...paint)}/>`)}
const dot=(x,y,a,...paint)=>oval(x,y,a,a,...paint);
const line=(x,y,a,b,c,w=1)=>path(`M${x} ${y}L${a} ${b}`,none,c,w);
const poly=(p,...paint)=>path('M'+p.join(' ')+'Z',...paint);
function group(attr,fn){push('<g '+attr+'>');fn();push('</g>')}
const pos=(x,y,scale,fn,rot=0)=>group(`transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})"`,fn);
const fade=(a,fn)=>group('opacity="'+a+'"',fn);
function clip(d,fn){
  const id='clip'+uid++;
  defs+='<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';
  group('clip-path="url(#'+id+')"',fn);
}
function grad(...colors){
  const id='tone'+uid++;
  defs+='<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+'</linearGradient>';
  return 'url(#'+id+')';
}
function hatch(x,y,w,h,c,gap=5,dx=-9){
  for(let i=0;i<w;i+=gap) line(x+i,y,x+i+dx,y+h,c,.9);
}
const lance=(x,y,w,h)=>`M${x-w/2} ${y+h}v${w*.62-h}q0 ${-w*.34} ${w/2} ${-w*.62}q${w/2} ${w*.28} ${w/2} ${w*.62}V${y+h}Z`;
function diamond(x,y,a,b,c){poly([x-a,y,x,y-b,x+a,y,x,y+b],c)}
function star(x,y,size,c){
  pos(x,y,size,()=>path('M0 -1Q.05 -.09 .73 0Q.05 .09 0 1Q-.05 .09 -.73 0Q-.05 -.09 0 -1',c));
}
function field(x,y,w,h,n){
  repeat(n,i=>{
    const a=x+r(w),b=y+r(h);
    if(i%13) dot(a,b,.28+r(1.12),i%3?pale:ice);
    else star(a,b,2+r(5),pale);
  });
}
function pine(x,y,h,c){
  pos(x,y,h/100,()=>{
    poly([-1,0,.2,-100,2.5,0],c);
    for(let j=0;j<12;j++){
      const b=-100+6*j,a=2+j*1.33;
      for(const k of [-1,1]){
        const w=k*a*(.65+r(.68)),d=b+8+r(7);
        poly([0,b,w*.5,b+8,w*.4,b+8,w,d,w*.62,d-1,w*.8,d+2,w*.33,d,w*.39,d+2,0,d-1],c);
      }
    }
  },r(6)-3);
}
function forest(x1,x2,y,high,c,step=6){
  let points=[x1,1100];
  for(let x=x1;x<x2;x+=step){
    const base=y(x);points.push(x,base);
    pine(x,base+9,high*(.45+r(.68)),c);
  }
  poly([...points,x2,y(x2),x2,1100],c);
}
// A rolling, split line, cut like a gouge through a block.
function ridge(points,amp,c){
  const result=[];
  function divide(x,y,a,b,m){
    if(a-x<5){result.push(x,y);return}
    const mx=(x+a)*.5,my=(y+b)*.5+(r(1)-.5)*m;
    divide(x,y,mx,my,m*.59);divide(mx,my,a,b,m*.59);
  }
  for(let i=2;i<points.length;i+=2) divide(...points.slice(i-2,i+2),amp);
  poly([...result,...points.slice(-2),points.at(-2),1080,points[0],1080],c);
}
function cloud(x,y,k,c,edge){
  pos(x,y,k,()=>{
    const d='M-219 4L-105 -2Q-86 -19 -56 -13Q-31 -55 10 -30C43 -111 103 -64 106 -36Q133 -44 153 -18Q202 -17 215 -6L300 0L85 0L49 5L-23 5L-157 10L-110 5Z';
    path(d,c);
    path('M-96 -1Q-75 -19 -51 -9Q-28 -47 14 -26C40 -90 100 -66 100 -33M32 -25C39 -52 79 -60 80 -38C81 -19 54 -21 65 -35M104 -23Q129 -37 147 -14M-24 -12Q-6 -26 20 -15',none,edge,1.4);
    repeat(8,()=>{const l=r(420)-215,t=r(19)+3;line(l,t,l+12+r(126),t,c,1+r(2))});
  });
}
function rock(x,y,w,h,lit){
  const tip=x+r(w*.32),end=y+h,shade=lit?blue:deep;
  poly([x,y+12,tip,y,x+w,y+6,x+w*1.02,end,x+w*.16,end],lit?deep:ink);
  poly([x,y+12,tip,y,x+w*.43,y+33,x+w*.27,end],shade);
  poly([tip,y,x+w*.64,y+3,x+w*.43,y+33],lit?jade:blue);
  repeat(11,()=>{
    const l=x+w*.12+r(w*.74),t=y+26+r(h*.54);
    line(l,t,l+r(5),t+r(h*.34),r()>.5?black:shade,.7+r(1.7));
  });
}
function battlement(x,y,w,h,c,light){
  box(x,y,w,h,c);box(x,y,w,5,light);box(x,y+8,w,3,black);
  const n=Math.round(w/14);
  repeat(n,i=>{box(x+i*w/n,y-9,w/n*.57,11,c);box(x+i*w/n,y-9,w/n*.57,2,light)});
}
function tower(x,y,w,h,roof,face=deep,light=jade,tile=rust){
  const start=y+roof;
  pos(x,start,1,()=>{
    box(-w*.45,0,w*.9,h,face);
    box(-w*.45,0,w*.22,h,light);
    box(w*.18,0,w*.27,h,ink);
    box(w*.36,0,w*.08,h,black);
    for(let row=0;row<Math.floor((h-3)/(w*.53));row++){
      const t=row*w*.53+6;
      for(const i of [-1,0,1]){
        const a=i*w*.28;
        path(lance(a,t,w*.13,w*.33),black);
        if(r()>.25){
          path(lance(a-.6,t+1,w*.075,w*.28),r()>.5?gold:pale);
          line(a-4,t+w*.18,a+4,t+w*.18,face,1.4);
        }
        line(a-w*.11,t+w*.36,a+w*.1,t+w*.36,ink,2);
      }
      box(-w*.47,t+w*.41,w*.94,3,black);
      box(-w*.47,t+w*.41,w*.6,1,light);
    }
    box(-w*.49,-2,w*.98,7,black);
    hatch(-w*.42,4,w*.85,6,ink,4,-2);
    poly([0,-roof,-w*.43,-11,-w*.62,0,w*.61,0,w*.4,-10],ink);
    poly([0,-roof,-w*.43,-11,-w*.62,0,w*.12,-2],tile);
    poly([0,-roof,-w*.42,-11,-w*.6,-1,-w*.23,-6],tile===rust?red:brass);
    for(let k=1;k<9;k++){
      const b=roof*k/9;
      line(-w*.42*k/9,-roof+b,w*.08*k/9,-roof+b+2,black,.83);
    }
    line(0,-roof-12,0,-roof+5,ink,2);
    dot(0,-roof-5,2.8,gold);
    line(-w*.6,0,w*.61,0,brass,1.4);
  });
}
function lantern(x,y,k){
  pos(x,y,k,()=>{
    box(-3,-33,6,16,black);
    poly([-18,-12,0,-27,18,-12],black,gold,1.4);
    poly([-14,-11,14,-11,10,22,-10,22],gold,black,3);
    poly([-6,-10,8,-10,4,19,-5,19],pale);
    for(const a of [-7,6])line(a,-12,a*.72,22,ink,1.7);
    box(-14,20,28,5,black);
    box(-8,26,16,3,brass);
    diamond(0,32,4,6,gold);
  });
}
function cat(x,y,k){
  pos(x,y,k,()=>{
    path('M-15 -1Q-19 -7 -12 -9L-12 -41Q-23 -46 -18 -55L-18 -69L-7 -61L2 -62L10 -72L13 -54Q14 -45 8 -40C21 -29 29 -8 18 -2Z','#06141e','#efa658',1.35);
    path('M-16 -57L-16 -65L-11 -59M5 -61L9 -67L10 -59',rust);
    path('M-16 -53Q-14 -48 -10 -53M-4 -53Q0 -48 3 -54',gold,gold,1);
    path('M-11 -36L8 -38L12 -33Q-2 -28 -12 -31Z',red);
    path('M-6 -25Q-7 -12 -5 -5H-10M13 -21Q4 -19 5 -9',none,deep,2);
    dot(-7,-30,2.5,gold);
    path('M16 -6C42 -5 26 28 46 23Q55 21 51 13',none,black,6);
    path('M20 -9C41 -6 31 23 44 20',none,brass,1.4);
  });
}
function gate(){
  box(0,0,1600,1000,grad('#0c2537','#245568','#7cb3a3','#ffda91'));
  field(0,0,1600,530,460);
  const mx=1040,my=318;
  for(const rad of [203,211,232,311])dot(mx,my,rad,none,'#b6c7a784',1);
  repeat(165,i=>pos(mx,my,1,()=>line(0,-217,0,-217-r(15),ice,.9),i*360/165));
  dot(mx,my,197,grad('#fff2c4','#ffdf95','#f69951'));
  clip('M843 318a197 197 0 1 0 394 0a197 197 0 1 0 -394 0',()=>{
    repeat(170,()=>{let a=mx+r(420)-210,b=my+r(399)-195;line(a,b,a+r(68),b,'#c7763b44',.6+r(1.5))});
  });
  cloud(1371,272,1.27,blue,jade);
  cloud(753,379,.91,jade,ice);
  cloud(1422,357,1.1,jade,ice);
  cloud(602,455,.66,blue,jade);
  cloud(1060,437,1.46,ice,pale);
  cloud(1510,462,1.26,ice,pale);
  ridge([0,665,600,579,751,485,800,510,953,411,1130,536,1420,388,1610,539],34,jade);
  ridge([0,713,480,696,772,545,811,568,887,515,1170,637,1322,559,1610,402],46,blue);
  for(let i=0;i<22;i++){const b=580+r(115),a=370+r(1000);line(a,b,a+r(282),b,jade,1.5)}
  ridge([0,376,392,544,623,687,728,590,920,679,1300,776,1610,509],50,deep);
  box(0,728,1600,280,grad(blue,'#143343'));
  repeat(430,()=>{let a=r(1600),b=731+r(260);line(a,b,a+5+r(65),b,r()>.5?deep:jade,.4+r(1.75))});
  for(let i=0;i<26;i++){
    const x=634+r(219),y=693+r(30);
    const a=r(13)+8;
    box(x-a/2,y,a,728-y,ink);
    poly([x-a/2-2,y,x,y-r(25)-7,x+a/2+2,y],deep);
    box(x-2,y+3,3,5,gold);
    repeat(7,()=>{let b=737+r(72);line(x-2,b,x+r(7),b,gold,1)});
  }
  forest(-10,645,x=>465+x*.47,100,ink,8);
  forest(1450,1615,x=>754-(x-1450)*1.26,129,deep,8);
  // The cliff and its high, narrow falls.
  ridge([810,922,908,568,1079,467,1230,523,1420,528,1610,871],32,ink);
  for(let i=0;i<22;i++)rock(857+27*i,543+Math.abs(10-i)*6+r(34),42+r(43),308,i%4===0);
  for(let i=0;i<34;i++){
    const x=929+r(46),y=559+r(40);
    path(`M${x} ${y}q-21 26 -25 183l${r(6)} -2q3 -155 25 -181`,[ice,jade,blue][i%3]);
  }
  // Distant curtain wall, keep, watchtowers and clock.
  battlement(917,479,464,102,deep,ice);
  for(const [x,y,w,t] of [[1062,273,65,104],[1147,195,72,108],[1231,214,67,106],[1326,253,55,124],[1358,362,54,80],[1007,342,64,92]]){
    tower(x,y,w,535-y-t,t,blue,jade,deep);
  }
  tower(1176,127,83,280,153,blue,ice);
  line(1176,86,1176,139,black,2);
  dot(1176,86,3.7,gold);
  for(const [x,y] of [[1133,230],[1218,219]])tower(x,y,29,139,70);
  battlement(1036,428,278,115,blue,jade);
  for(let i=0;i<11;i++)path(lance(1049+i*23,441,11,33),i%2?black:gold);
  tower(1102,266,75,171,107);
  tower(1289,299,80,127,111,deep,blue);
  tower(967,361,54,119,90,blue,jade);
  tower(1381,326,44,121,104);
  box(1135,377,100,148,deep);
  poly([1125,388,1185,310,1245,388,1185,347],red);
  poly([1136,385,1185,328,1235,385],blue);
  for(let i=0;i<7;i++){const h=57-Math.abs(i-3)*11;path(lance(1149+i*12,425-h,7,h),gold,black,1.3)}
  dot(1185,375,23,ink,gold,2);
  dot(1185,375,17,none,brass,1);
  star(1185,375,15,gold);
  battlement(944,502,452,84,ink,blue);
  for(let j=0;j<19;j++)path(lance(960+j*23,520,9,23),j%4?black:gold);
  for(let i=0;i<6;i++){
    const a=896+i*43;
    path(lance(a,534,43,74),none,blue,6);
    box(a-23,554,5,65,deep);
  }
  box(868,523,266,12,deep);
  line(867,524,1134,524,ice,2);
  tower(917,419,34,58,51);
  for(const x of [1057,1329])tower(x,x===1057?386:401,68,103,87,deep,blue,deep);
  battlement(1148,472,138,120,deep,ice);
  for(const x of [1149,1284]) tower(x,390,39,123,78);
  for(let i=0;i<4;i++)path(lance(1216,485+6*i,98-13*i,109-6*i),[black,blue,ink,gold][i]);
  path(lance(1216,510,47,83),pale);
  // Lit windows on the escarpment and black pines along its edge.
  for(let i=0;i<40;i++){
    const x=872+r(616);
    if(x<956 || x>1296)pine(x,610+r(94),35+r(120),r()>.4?black:ink);
  }
  forest(1480,1640,x=>700-(x-1480)*.93,189,ink,11);
  // Bridge. The reflected band follows the path of the torches.
  poly([1188,584,726,1000,1650,1000,1241,584],deep);
  poly([1199,584,1025,1000,1299,1000,1230,584],brass);
  repeat(350,()=>{
    const t=r()**1.72,d=24+398*t;
    const x=1215-t*13+(r()-.5)*d*1.9,y=584+416*t;
    line(x,y,x+(5+r(43))*t+6,y,Math.abs(x-1215)<d*.19?gold:blue,.8+r(2));
  });
  for(let i=1;i<19;i++){let t=(i/19)**2;line(1193-440*t,584+t*416,1243+390*t,584+t*416,ink,1+3*t)}
  for(const side of [-1,1]){
    const x=1216+side*32,end=x+side*(side>0?397:468),outer=end+side*185;
    poly([x,584,end,1000,outer,1000,x+side*6,584],ink);
    poly([x,578,end,858,outer,858,x+side*7,578],blue);
    poly([x,582,end,858,end,1000,x,587],black);
    line(x,578,end,858,brass,3);
    for(const q of [.95,.61,.36,.19,.08,.03]){
      const a=x+(end-x)*q,b=578+q*280,k=.15+q*1.5;
      box(a-22*k,b-15*k,44*k,85*k,ink);
      box(a-22*k,b-13*k,10*k,78*k,deep);
      box(a-25*k,b-18*k,50*k,7*k,black);
      box(a-25*k,b-18*k,50*k,2*k,gold);
      if(side<0||q<.36){
        box(a-3*k,b-53*k,6*k,42*k,black);
        lantern(a,b-72*k,k*.94);
      }
    }
  }
  poly([1366,729,1484,729,1484,930,1366,880],black);
  box(1376,740,92,126,ink);
  hatch(1384,748,79,103,deep,7,0);
  diamond(1421,797,24,47,brass);
  diamond(1421,797,21,42,ink);
  star(1421,797,22,gold);
  box(1359,721,132,14,ink);box(1359,721,132,3,gold);
  cat(1410,721,1.46);
  forest(-20,653,x=>664+.48*x,211,black,14);
  pine(60,1020,555,black);pine(1528,1140,335,black);
  forest(1495,1650,()=>966,265,black,14);
  // Deep midnight ink leaves a negative space for the frontispiece.
  defs+='<linearGradient id="haze"><stop stop-color="#0a1e2d"/><stop offset=".35" stop-color="#0d2334" stop-opacity=".96"/><stop offset=".55" stop-color="#0d2334" stop-opacity="0"/></linearGradient>';
  box(0,0,1600,1000,'url(#haze)');
  field(18,0,821,240,102);
  repeat(73,i=>pine(670-r(691),1014,64+i*1.8,black));
  pine(10,1020,398,black);pine(104,1010,211,black);
}
function plate(name,draw,wide=false){
  seed=417;art='';defs='';uid=0;
  draw();
  const [w,h]=wide?[1600,1000]:[1200,800];
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*2}" height="${h*2}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round"><defs>${defs}</defs>${art}</svg>`);
}
async function print(name,draw,wide=false){
  if(process.argv[2] && process.argv[2]!==name) return;
  const svg=plate(name,draw,wide);
  for(const width of (wide?[1152,1920]:[768,1536])){
    const file=wide?(width===1152?'twilight-small':'twilight'):name+'-'+width;
    const bytes=await sharp(svg).resize(width).webp({quality:88,effort:5}).toFile(dest+file+'.webp');
    console.log(file,bytes.size);
  }
  if(wide) await sharp(svg).extract({left:1312,top:10,width:1888,height:990}).resize(1200,630).jpeg({quality:87}).toFile(dest+'social-castle.jpg');
}
await print('gate',gate,true);

// Interior plates, 1200 x 800. All ornaments follow the same cuts and inks.
function wheel(x,y,z,bg,fg,n=12){
  pos(x,y,z/100,()=>{
    dot(0,0,100,bg,black,6);
    for(const a of [99,94,82,62,31,22]) dot(0,0,a,none,fg,a===82?3:1.2);
    repeat(n,i=>pos(0,0,1,()=>{
      diamond(0,-91,2.5,6,fg);
      path('M0 -81Q-28 -60 0 -31Q28 -60 0 -81Z',none,fg,2);
      diamond(0,-58,6,18,fg);
      dot(0,-29,3,pale);
    },i*360/n));
    star(0,0,23,pale);
  });
}
function post(x,y,h,w,lit=blue){
  pos(x,y,w/40,()=>{
    const a=h*40/w;
    box(-20,0,40,a,black);
    box(-15,0,21,a,deep);
    box(-12,0,6,a,lit);
    line(2,0,2,a,blue,1.3);
    for(const [b,k] of [[0,1],[a,-1]])group(`transform="translate(0 ${b}) scale(1 ${k})"`,()=>{
      poly([-33,0,33,0,18,36,-18,36],ink,black,2);
      hatch(-18,8,40,20,lit,5,-3);
      for(const t of [2,9,32,37]){
        const w=t<30?32:22;box(-w,t,w*2,4,black);line(-w,t,w*.65,t,lit,2);
      }
    });
  });
}
function arch(x,y,w,h,light,detail=jade){
  for(const [i,c] of [black,detail,deep,ink,black,detail,ink,light].entries()){
    const a=w*[0,.014,.018,.041,.051,.066,.07,.09][i];
    path(lance(x,y+a*1.33,w-a*2,h-a*1.33),c);
  }
  for(const side of [-1,1])post(x+side*w*.448,y+w*.6,h-w*.6,w*.1,detail);
  diamond(x,y+12,w*.052,w*.098,brass);
  diamond(x,y+11,w*.026,w*.061,gold);
}
function wall(){
  box(0,0,1200,800,grad(black,deep,ink));
  fade(.6,()=>repeat(31,j=>{
    line(0,j*21,1200,j*21,black,1);
    for(let i=0;i<20;i++){
      const x=i*68+(j%2)*35;
      line(x,j*21,x,j*21+21,black,1);
      if(r()<.34)line(x+5,j*21+2,x+r(55),j*21+2,blue);
    }
  }));
}
function floor(y){
  box(0,y,1200,800-y,grad(deep,ink,black));
  for(let j=-16;j<=16;j++){
    poly([600+j*45,y,600+(j+1)*45,y,600+(j+1)*156,800,600+j*156,800],j%2?'#10273766':none,black,1.5);
  }
  repeat(10,i=>line(0,y+(800-y)*(i/10)**2,1200,y+(800-y)*(i/10)**2,black,2));
  repeat(310,()=>{let a=r(1200),b=y+r(800-y);line(a,b,a+r(65),b,blue,.75)});
}
function fabric(x,y,w,h,c=rust){
  pos(x,y,1,()=>{
    poly([-w/2,0,w/2,0,w/2,h-28,0,h,-w/2,h-28],c,black,2);
    for(const k of [-1,1]){
      poly([k*w*.39,0,k*w*.33,h-29,k*w*.26,h-24],red);
      path(`M${k*(w/2-4)} 0V${h-31}L0 ${h-6}`,none,gold,1.5);
    }
    wheel(0,h*.62,w*.34,c,gold,8);
    diamond(0,h*.3,4,23,gold);
    dot(0,h+3,4,gold);
  });
}
function door(){
  wall();floor(711);
  for(let j=0;j<9;j++){
    const a=1040-j*43;
    path(lance(600,708-a*.86,a,840),[black,ink,blue,deep][j%4],black,4);
  }
  for(let i=0;i<2;i++){
    let a=i?952:248;
    post(a,-40,747,96);
    fabric(i?1088:112,0,123,496);
    box(a-3,374,6,68,black);
    lantern(a,450,2.45);
    wheel(a,270,32,ink,gold,8);
  }
  // Double door and split sun lock. Outer chord matches .gate-opening.
  box(339,160,522,551,ink);
  for(let i=0;i<2;i++){
    const x=339+i*261;
    box(x+4,164,253,543,'#46272a',brass,4);
    repeat(11,j=>{
      const b=x+11+j*22;
      box(b,168,20,534,j%2?'#793931':'#692f2d');
      repeat(12,()=>{let u=b+r(20),v=170+r(400);line(u,v,u+1,v+r(124),rust,1.5)});
    });
    for(const y of [184,214,329,564,652,685]){
      box(x+6,y,249,15,black);
      line(x+6,y,x+255,y,brass,2);
      repeat(8,j=>dot(x+18+j*32,y+7,3,gold));
    }
    wheel(x+130,277,43,ink,gold,8);
    diamond(x+130,615,17,32,brass);
    diamond(x+130,615,9,24,gold);
    for(const j of [18,245])box(x+j,161,6,543,ink);
  }
  for(const [y,w] of [[116,569],[139,553],[151,540],[711,564],[735,625],[771,713]]){
    box(600-w/2,y,w,20,ink,black,3);line(600-w/2,y,600+w/2,y,brass,2);
  }
  wheel(600,445,108,ink,gold,16);
  line(600,161,600,710,black,3);
}
function hall(){
  wall();floor(556);
  for(let i=0;i<6;i++){
    const x=i*240;
    for(let j=0;j<3;j++){
      const t=j*13;
      path(`M${x} 399Q${x} 115 ${600+t} -55`,none,[black,blue,ink][j],10-j*3);
    }
  }
  // Four portals, each with its own painted view.
  const entries=[[157,243,260,332,red],[450,288,184,221,gold],[719,144,254,302,ice],[1044,242,262,346,gold]];
  for(const [i,[x,y,w,h,c]] of entries.entries()){
    const b=y+h;
    arch(x,y,w,h,grad(deep,blue,c),blue);
    clip(lance(x,y+w*.12,w*.81,h-w*.12),()=>{
      field(x-w/2,y,w,h,60);
      if(i===2)dot(x,b-h*.44,w*.212,pale);
      else {
        cloud(x-28,b-h*.49,.34,ice,pale);
        if(i===0) {
          for(const k of [-1,0,1]) tower(x+39*k,b-147+Math.abs(k)*31,38,120,59,deep,blue);
        } else if(i===1) {
          for(const a of [-32,0,32])pine(x+a,b,123-Math.abs(a),deep);
        } else {
          tower(x+35,b-150,53,101,68,ink,blue);
          tower(x-20,b-117,38,75,54,ink,blue);
        }
      }
      if(i===2){
        for(let j=0;j<7;j++){
          const a=x-120+40*j;
          line(a,y,a,b,ink,5);
        }
        line(x-105,b-86,x+105,b-86,ink,6);
        ridge([x-112,b-103,x+17,b-49,x+117,b-140],27,deep);
      } else {
        ridge([x-w*.5,b-81,x,b-25,x+w*.5,b-101],22,deep);
        for(let k=0;k<15;k++){
          const a=r(w)-w/2;pine(x+a,b,32+Math.abs(a)*.87+r(29),ink);
        }
      }
      box(x-w*.5,b-9,w,10,black);
      for(const j of [-1,1]){
        const a=x+w*.38*j;
        poly([a,y,a-j*w*.16,y,a-j*w*.13,b-15,a,b],black);
        line(a-j*w*.15,y,a-j*w*.13,b-15,brass,2);
      }
    });
    fade(.43,()=>poly([x-w*.23,b,x+w*.23,b,x+w*.43+(x-600)*.32,800,x-w*.58+(x-600)*.32,800],i===2?blue:brass));
    for(let j=0;j<3;j++){
      const a=w*(1+j*.055);
      box(x-a/2,b+8*j,a,8,ink);line(x-a/2,b+8*j,x+a/2,b+8*j,gold,1.3);
    }
    if(i!==2) wheel(x,y-48,44,ink,c);
  }
  // The inlaid stairs continue the lines of the central opening.
  for(let i=0;i<12;i++){
    const x=719-i*6.5,w=222+i*15,y=453+12*i;
    box(x-w/2,y,w,14,ink,black,2);
    line(x-w/2,y,x+w/2,y,blue,2);
    box(x-w*.21,y,w*.42,12,rust);line(x-w*.21,y,x+w*.21,y,red,2);
    for(const s of [-1,1])line(x+s*w*.18,y,x+s*(w+13)*.18-6.5,y+12,gold,2);
  }
  for(const s of [-1,1]){
    const a=647+s*79,b=600+s*272;
    if(s===1)poly([726,597,872,805,328,805,568,597],rust,black,4);
    line(a,598,b,800,gold,3);
    line(a-s*7,598,b-s*22,800,gold,1);
  }
  group('transform="translate(622 686) skewX(-12) scale(1 .39)"',()=>wheel(0,0,99,rust,gold));
  for(const x of [0,323,574,876,1199]){
    const h=x===574?473:595;
    post(x,-40,h+40,59);
    fabric(x,-50,85,298);
    line(x,245,x,346,black,3);lantern(x,359,1.35);
  }
  wheel(703,75,78,ink,gold,16);
  for(const x of [108,211,401,491,974,1103]){
    const h=86+r(40);line(x,0,x,h,brass,1.5);lantern(x,h,.75);
  }
}
function windowView(x,y,w,h,night=false){
  arch(x,y,w,h,grad(ink,blue,night?jade:gold),blue);
  clip(lance(x,y+w*.12,w*.81,h-w*.12),()=>{
    field(x-w/2,y,w,h,130);
    if(x===391||x===436||x===440)dot(x-w*.09,y+h*.51,w*.18,pale);
    else{
      for(const k of [0,1,2])tower(x+w*(k-1)*.22,y+h*.5+25*k,43,190,77,deep,blue,ink);
    }
    cloud(x+w*.16,y+h*.63,w/647,jade,ice);
    ridge([x-w*.5,y+h*.6,x+22,y+h*.81,x+w*.5,y+h*.54],54,deep);
    forest(x-w*.5,x+w*.5,()=>y+h-5,100,black,9);
    for(let i=-1;i<=1;i++)box(x+i*w*.208,y,6,h,ink);
    box(x-w/2,y+h*.7,w,6,ink);
    path(lance(x,y+w*.27,w*.44,h-w*.27),none,ink,6);
  });
  box(x-w*.54,y+h,w*1.08,13,black);line(x-w*.54,y+h,x+w*.54,y+h,brass,2);
}
function books(x,y,w,h,rows){
  box(x,y,w,h,black);
  const dy=h/rows;
  repeat(rows,i=>{
    const base=y+dy*(i+1);
    for(let j=x+4;j<x+w-17;){
      const size=8+r(11),a=base-7-dy*(.54+r(.35));
      const c=[rust,deep,blue,brass,ink,jade][Math.floor(r(6))];
      box(j,a,size-2,base-a-8,c);
      for(const t of [a+5,a+9,base-16])line(j,t,j+size-2,t,gold,1);
      if(r()>.5)diamond(j+size/2,a+25,3,7,ink);
      j+=size;
    }
    box(x,base-9,w,9,ink);line(x,base-9,x+w,base-9,brass,2);
  });
  for(const a of [x,x+w])post(a,y,h,27);
}
function table(x,y,w,h){
  const top=y-h;
  poly([x+48,top,x+w-48,top,x+w,y,x,y],grad('#683b30','#ab613b'),black,4);
  repeat(Math.ceil(w/23),()=>{const a=x+52+r(w-176),b=top+r(h);line(a,b,a+r(120),b,brass,1.7)});
  box(x,y,w,198,black);
  box(x,y,w,21,ink,black,4);line(x,y,x+w,y,gold,3);
  repeat(4,i=>{
    const a=x+12+i*(w-20)/4;
    box(a,y+25,(w-24)/4-6,103,ink,brass,2);
    diamond(a+w/8,y+55,14,9,brass);
  });
}
function candle(x,y,h){
  oval(x,y,20,7,ink,gold,2);box(x-9,y-h,18,h,pale);box(x+3,y-h,6,h,gold);
  box(x-1,y-h-7,2,8,black);
  path(`M${x} ${y-h-5}q-14 -4 0 -28q11 23 0 28`,gold);
}
function book(x,y,w,rot=0){
  pos(x,y,w/200,()=>{
    path('M-117 37L-86 -53Q-34 -66 0 -49Q42 -65 87 -55L116 38Q38 23 0 43Q-33 25 -117 37Z',ink,black,7);
    for(const s of [-1,1])group(`transform="scale(${s} 1)"`,()=>{
      path('M0 36V-55Q30 -71 85 -60L112 28Q47 16 0 36',pale,brass,2);
      path('M0 36V-55L7 -59L12 30Z',gold);
      for(let i=0;i<9;i++){
        if(i<2&&s<0) continue;
        const b=i*8-46;
        path(`M16 ${b}q30 -10 ${58+i*2-r(8)} -4`,none,brass,1.5);
      }
    });
    diamond(-55,-46,17,11,red);poly([12,-58,22,-61,35,52,29,46,23,55],red);
  },rot);
}
function plinth(x,y,w,h){
  box(x-w*.46,y,w*.92,h,black);
  box(x-w*.39,y,w*.57,h,deep);
  hatch(x-w*.38,y+10,w*.57,h-12,blue,9,0);
  for(let i=0;i<2;i++){
    const a=y+i*h;
    box(x-w*.53,a-10,w*1.06,17,ink,black,3);box(x-w*.56,a-8,w*1.12,4,brass);
    oval(x,a-9,w*.54,9,i?ink:blue,black,2);
  }
  wheel(x,y+h*.5,Math.min(h,w)*.24,ink,gold,8);
}
function gallery(){
  wall();floor(565);
  for(const x of [140,440,746,1056])windowView(x,34,252,409,true);
  for(const x of [0,287,593,896,1200]){
    post(x,-8,608,50);
    fabric(x,0,90,268);
  }
  for(const x of [264,861]){line(x,0,x,305,brass,2);lantern(x,309,1.32)}
  plinth(684,477,185,165);
  oval(684,461,111,19,black,gold,2);
  oval(684,461,76,12,none,jade,1.7);
  for(const a of [111,124,149])dot(684,313,a,none,brass,1.5);
  star(684,313,90,ice);
  plinth(974,532,155,144);
  wheel(974,402,130,ink,gold,16);
  dot(974,402,79,deep,gold,2);
  for(const rad of [21,42,66,79])dot(974,402,rad,none,blue,1);
  table(24,682,540,195);
  poly([90,507,472,507,505,649,60,649],deep,gold,3);
  repeat(6,i=>repeat(10,j=>{
    const a=101+j*37-i*3,b=515+i*20;
    if((i+j)%2)box(a,b,36,20,blue);
  }));
  candle(83,588,113);candle(476,546,64);
  for(const a of [148,190,367,425]){
    const b=a<260?615:567;
    oval(a,b,16,6,ink,gold,2);
    diamond(a,b-17,10,18,a<260?red:pale);dot(a,b-36,7,a<260?red:pale);
  }
}
function study(){
  wall();floor(555);
  books(-30,0,302,555,6);books(515,0,408,521,5);books(1137,0,170,533,6);
  windowView(391,55,242,411);
  windowView(1031,4,214,451);
  fabric(275,0,102,275);fabric(927,0,87,256);
  for(const x of [120,583,1106]){line(x,0,x,196,brass,2);lantern(x,202,1.42)}
  // Ex libris medallion, drawn as a silhouette.
  wheel(769,279,163,ink,gold,20);
  dot(769,279,115,deep,black,3);
  dot(759,265,83,gold);
  path('M691 363Q699 334 747 326L747 308Q731 296 725 282L712 281L722 259Q705 226 748 204Q781 184 813 213Q847 241 803 300L803 325Q835 334 849 359Q775 425 691 363',black);
  path('M721 243Q705 225 733 208L724 207Q763 175 795 197Q840 206 827 257L814 239L807 262L797 221Q761 242 747 231Z',ink);
  path('M720 260H748M723 260Q722 281 740 274L743 260M748 310L755 328L773 342L810 319',none,brass,3);
  table(32,679,1136,177);
  book(405,586,285,-6);
  candle(114,570,125);candle(182,561,62);
  for(let i=0;i<5;i++){
    box(573+i*4,549-i*19,139,19,i%2?blue:rust,black,2);box(595+i*4,553-i*19,114,10,gold);
  }
  pos(967,543,1,()=>{
    box(-116,-63,232,128,pale,ink,4);
    poly([-113,-61,0,18,113,-61],gold,brass,2);
    line(-113,62,-35,-5,brass,2);line(113,62,35,-5,brass,2);
    dot(0,13,23,rust);dot(0,9,22,red,brass,2);star(0,9,14,pale);
  },8);
  box(752,572,54,43,ink,black,4);box(759,562,40,14,brass);
}
function observatory(){
  wall();
  box(88,0,1024,500,grad('#07172b','#19465c','#3b8183'));
  field(88,0,1024,500,680);
  for(const a of [315,393,465,526])dot(600,360,a,none,blue,1.8);
  for(let i=-3;i<=3;i++)path(`M${600+i*170} 520Q${600+i*168} 134 ${600+i*68} -79`,none,black,14);
  path('M891 107 A94 94 0 1 0 1009 209 A98 98 0 0 1 891 107',pale);
  ridge([85,367,264,308,495,424,689,348,862,430,1120,253],54,deep);
  forest(60,1141,()=>485,90,ink,10);
  for(const x of [75,1125]){post(x,-40,611,95);fabric(x,0,98,300)}
  floor(531);box(30,475,1140,62,black);box(26,473,1148,9,brass);
  plinth(600,502,184,140);
  box(591,312,18,190,brass);line(600,327,600,493,gold,5);
  wheel(600,330,163,ink,brass,24);
  dot(600,330,128,deep,black,4);dot(600,330,40,gold,brass,4);star(600,330,31,pale);
  table(20,650,446,156);book(273,570,223,-9);candle(106,552,79);
  for(const a of [-1,0,1]){
    line(929,417,929+a*106,639+36*(1-Math.abs(a)),black,19);
    line(925,417,925+a*106,639+36*(1-Math.abs(a)),brass,5);
  }
  pos(945,351,1,()=>{
    box(-152,-13,81,26,brass,black,4);
    box(-107,-25,82,50,ink,gold,3);
    poly([-54,-31,181,-55,181,55,-54,31],brass,black,5);
    poly([-54,-24,181,-45,181,-26,-54,-12],gold);
    poly([-54,18,181,24,181,49,-54,28],rust);
    for(const a of [-54,37,144,178]){const h=36+a*.11;box(a,-h,13,h*2,ink,black,2);line(a,-h,a,h,gold,3)}
    oval(191,0,13,56,black,gold,2);oval(194,0,6,43,blue);
  },-31);
  wheel(929,410,45,ink,gold,10);
}
function workshop(){
  wall();floor(607);books(-45,9,293,481,5);
  windowView(436,17,316,424);
  windowView(1010,53,301,398);
  fabric(796,-33,98,255);
  for(const x of [124,792,888,1146]){
    const h=136+r(60);line(x,0,x,h,brass,2);lantern(x,h,1.24);
  }
  // Anglepoise lamp and pool of ochre ink.
  path('M594 514L549 206L744 98L772 176',none,black,27);
  path('M594 514L549 206L744 98L772 176',none,brass,5);
  for(const [a,b] of [[549,206],[744,98]])wheel(a,b,24,ink,gold,8);
  fade(.23,()=>poly([687,221,856,221,965,595,572,595],gold));
  path('M675 224Q686 141 772 149Q854 144 867 224Z',red,black,6);
  oval(771,225,95,13,pale,brass,4);
  table(16,648,1166,156);
  box(155,294,379,232,ink,black,11);
  box(173,312,343,189,black,blue,5);
  clip('M173 312H516V501H173Z',()=>{
    box(173,312,343,189,grad(ink,blue));
    field(173,312,343,170,67);
    dot(395,373,37,pale);
    for(let i=0;i<20;i++){
      let x=173+i*18,y=395+Math.floor(r(18))*4;
      box(x,y,18,130,deep);
      box(x+4,y+4,4,8,gold);
    }
    box(173,480,343,21,black);box(173,480,343,3,jade);
    for(let a of [249,354,443]){box(a,440,42,13,black);box(a,440,42,3,gold)}
  });
  box(310,528,65,38,ink);box(242,550,200,14,black);
  poly([209,578,464,578,490,623,173,623],ink,black,5);
  repeat(4,i=>repeat(16,j=>box(215+j*15.7-i*5,582+i*9,12,6,blue)));
  for(const a of [115,567]){
    for(let i=0;i<7;i++){
      const x=a-40+r(72),b=344+r(100);
      line(a,536,x,b,brass,5);line(x,b,x+(x-a)*.11,b-19,pale,5);
      diamond(x+(x-a)*.16,b-27,4,12,i%2?red:blue);
    }
    box(a-32,480,65,108,blue,black,4);
    box(a-33,483,67,8,gold);
  }
  oval(764,561,109,25,black,gold,3);oval(764,550,105,23,deep,black,3);
  // A little heraldic knight on a round display base.
  pos(764,541,1,()=>{
    poly([-65,0,-33,-106,33,-106,65,0],rust,black,4);
    for(const a of [-1,1]){
      box(a*20-12,-65,24,60,blue,black,4);
      box(a*24-15,-18,30,19,ink,gold,2);
    }
    poly([-37,-87,0,-114,37,-87,24,-44,-24,-44],blue,black,5);
    box(-28,-62,56,10,brass,black,2);
    dot(-35,-92,23,blue,gold,4);dot(35,-92,23,blue,gold,4);
    path('M-24 -103L-24 -134Q0 -163 24 -134V-103L0 -90Z',blue,gold,3);
    path('M0 -145Q-4 -187 43 -183Q-3 -176 6 -145',red);
    path('M-22 -121L0 -116L22 -121',none,black,7);
    diamond(0,-80,13,16,gold);
    path('M13 -82Q44 -92 71 -82Q80 -25 42 -14Q11 -27 13 -82',ink,gold,4);
    star(43,-55,24,pale);
    line(-57,-5,-57,-172,brass,5);
    poly([-57,-174,-112,-174,-100,-148,-112,-124,-57,-124],red);
    star(-80,-149,15,pale);
  });
  for(let i=0;i<6;i++){
    const x=587+i*54,y=581+(i%2)*12;
    box(x,y,42,44,[gold,red,blue,ice,rust,jade][i],black,3);
    box(x-1,y-11,44,16,ink,black,2);box(x+8,y+5,5,23,pale);
  }
  oval(1045,569,116,39,rust,black,7);oval(1045,557,110,35,red,brass,3);
  cat(1037,552,2.68);
}
for(const [name,draw] of Object.entries({'gate-v2':door,'hall-map-v2':hall,'great-hall':gallery,study,workshop,observatory})) await print(name,draw);


// Tile of paper fibres and pinholes. The grain stays still, even on moving ink.
if(!process.argv[2] || process.argv[2]==='grain'){
  seed=451;
  const n=286, texture=Buffer.alloc(n*n);
  for(let i=0;i<n*n;i++) texture[i]=Math.floor((r()+r())*128);
  repeat(1800,()=>{
    const x=Math.floor(r(n)), y=Math.floor(r(n)),v=r(255),len=r(8);
    for(let i=0;i<len;i++)texture[y*n+(x+i)%n]=v;
  });
  await sharp(texture,{raw:{width:n,height:n,channels:1}}).webp({quality:75}).toFile(dest+'fiber.webp');
}
