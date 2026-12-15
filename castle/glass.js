// Sixteen tiles painted locally. The atlas keeps all the stone, fabrics and
// illuminated glass on one texture, even on phones with few texture units.
export function paintAtlas(doc){
  const canvas=doc.createElement('canvas');
  canvas.width=canvas.height=2048;
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let seed=8192;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const {PI,cos,sin}=Math, tau=2*PI;
  const ink='#0d2032', navy='#162f44', pale='#fff3c2', gold='#edb056',teal='#69cfbb';
  function box(x,y,w,h,color){ c.fillStyle=color;c.fillRect(x,y,w,h) }
  function at(x,y,a,paint){c.save();c.translate(x,y);c.rotate(a);paint();c.restore()}
  function tile(n,color,paint){
    at(n%4*512,Math.floor(n/4)*512,0,()=>{
      c.beginPath();c.rect(0,0,512,512);c.clip();
      box(0,0,512,512,color);
      paint?.();
    });
  }
  function finish(fill,line,width){
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  }
  function circle(x,y,r,col,line,w){
    c.beginPath();c.arc(x,y,r,0,tau);finish(col,line,w);
  }
  function draw(p,col,line,w){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    if(col)c.closePath();
    finish(col,line,w);
  }
  function star(x,y,r,col=gold,spikes=4,k=.3){
    const p=[];
    for(let i=0;i<spikes*2;i++){
      const d=i%2?k*r:r,a=PI*i/spikes-PI/2;
      p.push(x+d*cos(a),y+d*sin(a));
    }
    draw(p,col);
  }
  function sunburst(x,y,r,inner){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,inner);g.addColorStop(1,'rgba(255,174,74,0)');
    box(x-r,y-r,r*2,r*2,g);
  }
  function stone(x,y,w,h){
    box(x,y,w-1,h-1,'#626874');
    const m=178+random()*45;
    const g=c.createLinearGradient(x,y,x+w*.23,y+h);
    g.addColorStop(0,'rgb('+[m+12,m+10,m+8]+')');
    g.addColorStop(1,'rgb('+[m-37,m-28,m-17]+')');
    box(x+1,y+1,w-3,h-3,g);
    box(x+2,y+1,w-6,2,'#fffadd96');
    box(x+1,y+2,2,h-5,'#f2f1d562');
    for(let i=0;i<38;i++){
      const a=x+random()*(w-15),b=y+random()*h;
      box(a,b,random()*13,random()*3,random()>.48?'#20254418':'#ffffee31');
    }
  }
  tile(0,'white');
  tile(1,'#444451',()=>{
    for(let y=0;y<8;y++)for(let x=-1;x<4;x++)stone(x*128+(y%2)*64,y*64,128,64);
  });
  tile(2,'#383646',()=>{
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){
      at(256*x,256*y,0,()=>{
        stone(0,0,256,256);
        if(x!==y)box(1,1,254,254,'#000c2344');
        c.lineWidth=1.5;c.strokeStyle='#262f4777';c.strokeRect(8,8,240,240);
        for(let i=0;i<4;i++)at(128,128,i*PI/2,()=>{
          draw([-120,-120,-92,-120,-120,-92],'#cfa362');
          draw([-110,-73,-110,-110,-73,-110],null,'#f5cf8d',2);
        });
      });
    }
  });
  tile(3,'#a32831',()=>{
    box(0,0,512,512,'#561b2c66');
    for(let i=-2;i<12;i++)for(let j=0;j<9;j++){
      const x=64*i+(j%2)*32,y=64*j;
      draw([x,y-64,x+32,y,x,y+64,x-32,y],null,'#ffd88814',2);
      star(x,y,6,'#ffc6785a');
    }
    for(let s of [-1,1])at(256,256,0,()=>{
      c.scale(s,1);
      for(const d of [184,190,221,238,244])box(d,-256,d===221?9:3,512,gold);
      for(let i=-4;i<5;i++)star(206,i*64,14,gold);
    });
    for(let i=-1;i<2;i++)at(256,256+i*512,0,()=>{
      draw([0,-198,120,0,0,198,-120,0,0,-198],null,'#ce7742',3);
      star(0,0,87,'#de844a',8);star(0,0,63,'#8c2235',8);star(0,0,49,gold);
      for(const s of [-1,1])star(0,131*s,20,gold);
    });
  });
  function night(){
    const g=c.createLinearGradient(0,0,0,512);
    ['#164565','#2e8aaf','#8ddec7','#ffe395'].forEach((col,i)=>g.addColorStop(i/3,col));
    box(0,0,512,512,g);
    for(let i=0;i<111;i++)star(random()*512,random()*337,random()*6,pale);
    sunburst(292,212,198,'#fff7c8');circle(292,212,74,pale);
    for(let j=0;j<3;j++){
      let p=[-5,512];
      for(let i=0;i<15;i++)p.push(i*38,391+j*51-112*random());
      draw([...p,520,512],['#53a2a6','#275974','#12374b'][j]);
    }
    for(let i=0;i<26;i++){
      const x=random()*512,h=418+55*random();
      draw([x-20,512,x,h-30-random()*55,x+20,512],ink);
    }
  }
  tile(4,ink,()=>{
    night();
    for(let i=-6;i<=7;i++){
      draw([i*78,0,i*78+340,512],null,'#1f31429c',2.5);
      draw([i*78,0,i*78-340,512],null,'#1f31429c',2.5);
    }
    for(let i=0;i<3;i++)at(i*170+86,0,0,()=>{
      for(let j=0;j<2;j++){
        const y=206+j*10,w=84-j*6;
        draw([-w,512,-w,y,-64,y-46,0,y-89,64,y-46,w,y,w,512],null,j?gold:ink,j?3:12);
      }
      star(0,192,15,pale);
    });
    circle(256,75,63,navy,gold,5);
    star(256,75,54,teal,8);star(256,75,44,pale);
    for(const y of [327,461]){box(0,y,512,8,ink);box(0,y,512,2,gold)}
  });
  function dial(light){
    at(256,256,0,()=>{
      for(const r of [253,245,224,196,96,83,74])circle(0,0,r,null,gold,3);
      for(let j=0;j<144;j++)at(0,0,tau*j/144,()=>{
        box(-1.5,228,3,j%6?7:14,j%3?pale:gold);
      });
      for(let i=0;i<16;i++)at(0,0,tau*i/16,()=>{
        star(0,-210,11,pale);
        draw([0,-192,36,-159,19,-102,0,-87,-19,-102,-36,-159],
          light?['#80ebdc','#529dcc','#73e6ea','#4076a5'][i%4]:navy,ink,6);
        draw([0,-185,22,-150,0,-96,-22,-150],light?['#2380a8','#c75839'][i%2]:ink,gold,2);
        star(0,-149,20,pale);
        circle(37,-185,13,i%2?gold:'#eb6c41',ink,4);
      });
      circle(0,0,80,ink,gold,4);
      star(0,0,78,gold,12,.55);star(0,0,63,'#fa7b40',12,.54);
      circle(0,0,36,light?pale:ink,gold,4);
      star(0,0,32,light?'#ffc86c':pale);
    });
  }
  tile(5,ink,()=>dial(true));
  tile(6,'#9b222d',()=>{
    for(let i=0;i<=512;i+=48)for(let j=0;j<=512;j+=48)star(i,j,8,'#fbb45526');
    for(const x of [9,30,478,498])box(x,0,5,512,gold);
    for(const y of [21,35,474,487])box(0,y,512,4,gold);
    at(256,267,0,()=>{
      for(let i=-1;i<2;i+=2)for(let j=0;j<7;j++){
        const a=1.07+j*.218;
        at(i*179*sin(a),-201*cos(a),-i*.74+j*i*.21,()=>{
          draw([0,0,-7,-27,3,-47,10,-26],gold);
        });
      }
      star(0,107,32,pale);
      draw([-127,-104,-57,-61,52,-61,123,-104,101,35,0,92,-106,36],ink,gold,9);
      for(const s of [-1,1])draw([s*24,-12,s*86,-30,s*58,-4],pale);
      star(0,-31,25,gold);
      draw([-83,-179,-33,-144,0,-204,33,-144,83,-179,60,-113,-61,-113],gold);
      star(0,-146,19,ink);
    });
  });
  tile(7,ink,()=>{
    for(let j=0;j<5;j++){
      const y=(j+1)*102;
      for(let x=4;x<490;){
        const h=49+random()*39,w=11+random()*21;
        box(x,y-h-8,w,h,['#30535b','#6d3031','#71422d','#ab6538','#3e3241','#304056'][Math.floor(random()*6)]);
        box(x+1,y-h-7,2,h-3,'#ffa26866');
        for(const l of [16,22,h,h+4])box(x+1,y-l,w-3,2,'#f8bc6294');
        if(random()>.5)star(x+w/2,y-h*.5-9,w*.28,'#f5bd69be');
        x+=w+1;
      }
      box(0,y-8,512,8,'#552e23');box(0,y-8,512,2,'#f69547');
    }
  });
  tile(8,'#762e21',()=>{
    for(let j=0;j<16;j++){box(j*32,0,4,512,ink);box(j*32+4,0,2,512,'#ffc47665')}
    for(const y of [132,415])for(const s of [-1,1])at(256,y,0,()=>{
      c.scale(s,1);box(32,-10,224,20,ink);star(38,0,28,ink);
      for(let i=70;i<256;i+=37)circle(i,0,4,gold);
    });
    box(251,0,10,512,ink);circle(256,274,69,ink,gold,4);star(256,274,66,gold,12);circle(256,274,28,ink);star(256,274,24,pale);
  });
  tile(9,'#253952',()=>{
    for(let i=0;i<125;i++)star(random()*512,random()*512,1+random()*4,'#ffde9bb8');
    for(let i=0;i<4;i++)at(256,256,i*PI*.5,()=>{
      draw([-256,-250,-72,-149,0,-36,72,-149,256,-250],null,'#9c8b6c',1.5);
      star(0,-155,14,gold);
    });
    star(256,256,91,gold,8);star(256,256,78,navy,8);star(256,256,56,pale);
  });
  tile(10,'#713923',()=>{
    for(let i=0;i<512;i++)box(random()*512,random()*512,random()*173,random()*4,i%2?'#32141740':'#ffd18a25');
    for(let y=0;y<512;y+=103){box(0,y,512,4,'#311821');box(0,y+4,512,1,gold)}
  });
  tile(11,'black',()=>{
    const g=c.createRadialGradient(256,256,0,256,256,252);
    for(const [d,f] of [[0,1],[.09,.73],[.22,.38],[.43,.15],[.7,.045],[1,0]])g.addColorStop(d,'rgb('+[f*255,f*255,f*255]+')');
    box(0,0,512,512,g);
  });
  tile(12,navy,()=>{
    circle(256,245,224,'#c08644',gold,10);circle(256,245,194,'#f0bc66',ink,4);
    for(let i=0;i<24;i++)at(256,245,i*tau/24,()=>star(0,-209,7,pale));
    draw([69,433,81,401,206,352,209,316,162,306,142,259,124,253,151,205,161,132,205,94,300,91,358,139,352,223,301,309,311,350,422,405,449,471,179,466],ink);
    draw([145,211,242,214,198,253,166,246,145,211],null,gold,6);
    draw([126,507,146,394,223,341,298,412,326,345,470,425,512,512],ink,gold,4);
    star(300,427,23,gold);
  });
  tile(13,ink,()=>{
    night();
    for(let i=0;i<7;i++){
      const x=i*86,y=325+sin(i*7)*56;box(x,y,81,142,ink);box(x,y,81,8,gold);
      star(x+30,y-31,17,pale);
    }
    box(0,431,512,81,ink);
    for(let j=0;j<4;j++)star(35+j*24,32,10,gold);
  });
  tile(14,'#8c919d',()=>{
    for(let x=0;x<512;x+=32){
      box(x,0,4,512,'#434655');box(x+5,0,5,512,'#bdc1c7');
    }
  });
  tile(15,ink,()=>dial(false));
  // Minute variations stop large masonry planes looking like polished plastic.
  for(const n of [1,2,3,6,9,10,14]){
    const x=n%4*512,y=Math.floor(n/4)*512;
    const pixels=c.getImageData(x,y,512,512),d=pixels.data;
    for(let i=0;i<d.length;i+=4){
      const v=(random()-.5)*21;
      for(let j=0;j<3;j++)d[i+j]+=v;
    }
    c.putImageData(pixels,x,y);
  }
  return canvas;
}
