'use strict';
/* Три иллюстрации для конца пути. Ширина одного стежка совпадает
   с пикселем оружия. Вместо отдельной сцены по кругу меняются
   только огонь, снег, капли и отдалённые огоньки в окнах. */
const TAILPIECE={w:292,h:122,art:null,time:0,tag:''};
function sagaSun(b,x,y,r){
  const q=ramp('#f99960 #ffc16a #ffe399 #fffad8');
  b.ellipse(x,y,r,r,(u,v)=>tn(q,3-(v-y+r)/(r*.91)));
  for(let i=0;i<5;i++){
    const dx=Math.cos(Math.PI*.5*(i/6)),w=rn(dx*r);
    b.line(x-w,y+3+i*3,x+w,y+3+i*3,q[3-i%2]);
  }
}
function taleSky(b,colors,seed){
  const p=ramp(colors),R=rng(seed);
  b.rect(0,0,b.w,b.h,(x,y)=>tn(p,y/(b.h*.69)*(p.length-1)+vnoise(x/56,y/5,seed)*.35));
  for(let i=0;i<49;i++){
    const x=R.int(-19,b.w+16),y=R.int(2,69),w=R.int(4,36);
    for(let j=0;j<w;j++)if(vnoise(j/5,y,seed)>.24){
      const o=x+j-w/2,h=rn(1.7*Math.sin(j/w*Math.PI));
      for(let d=0;d<=h;d++)b.set(o,y+d,tn(p,(y+1)/(b.h*.69)*(p.length-1)+(i%3?-1:1)));
    }
  }
}
function taleAlps(b,layer,pan){
  const a=ramp(pan),R=rng(8704+layer);
  const mid=layer?68:50,v=layer?16:31;
  for(let x=-30;x<b.w+38;){
    const w=R.int(32,76),h=R.int(8,v),y=mid+9-h;
    for(let i=-w;i<=w;i++){
      const u=x+i,top=rn(y+Math.abs(i)*.67+(vnoise(u/9,layer,39)-.5)*7+R.range(-1,1));
      const ice=top<y+7+vnoise(u/4,381,9)*9;
      for(let j=top;j<105;j++){
        const t=j-top,n=vnoise((u-t*.22)/5,u/28,layer);
        let k=i<0?.3+1.6*n:1.04+1.8*n;
        if(ice&&t<1+n*7)k+=1.3;
        b.set(u,j,tn(a,k));
      }
    }
    x+=w+R.int(-7,18);
  }
}
function talePine(b,x,y,h,c){
  h=rn(h);
  b.line(x,y,x,y-h,c,1);
  for(let i=0;i<7;i++){
    const u=i/7,v=y-h+rn(u*h*.85),w=rn((.038+.18*u)*h);
    b.poly([x,v-4,x-w,v+h*.19,x+1,v+h*.13,x+w,v+h*.21],c);
  }
}
// Реликвия стоит там, где прежде лежала рука короля.
// Одна и та же миниатюра видна в Чертоге и на листе сказания.
function taleRelic(b,x,y,mode){
  const c=FALL.gold,r=FALL.wood,s=LASTHALL.steel;
  b.ellipse(x,y,15,2,r[0]);
  if(mode==='keep'){
    const p=ramp('#11101a #222130 #3b3948 #585764 #8c9097 #c8c0ae #ffefc2');
    // Начать с гребня. Концы волос выбиваются по ветру.
    for(const [j,l] of [[3,21],[0,29],[-1,25],[-3,22]]){
      const f=FALL.red[3+(j<0)];
      b.path([x-3,y-17,x+5,y-21+j,x+14,y-20+j,x+l-4,y-15+j,x+l,y-14+j],f,2);
    }
    b.rect(x-3,y-19,7,5,c[2]);b.rect(x-3,y-19,6,2,c[4]);
    for(let i=-11;i<=11;i++){
      const n=6+rn(Math.sqrt(121-i*i));
      for(let j=0;j<=n;j++){
        const a=i/11,k=.9+Math.pow(Math.cos((a+.35)*1.76),4)*3.2;
        b.set(x+i,y-j,tn(p,j===n?1:j===n-1?5:k+(j>10?.9:0)));
      }
    }
    b.poly([x-9,y-8,x+9,y-8,x+8,y-5,x+4,y-5,x+6,y-1,x-5,y-1,x-4,y-5,x-8,y-5],p[0]);
    b.path([x-11,y-8,x-2,y-9,x+3,y-9,x+11,y-8],c[2],3);
    b.path([x-11,y-9,x-2,y-10,x+3,y-10,x+11,y-9],c[5]);
    for(let i=-9;i<=9;i+=3)b.set(x+i,y-8,c[4]);
    b.rect(x-2,y-17,4,16,c[2]);b.rect(x-1,y-17,2,14,c[4]);b.rect(x-1,y-13,1,7,c[6]);
    b.path([x+6,y-15,x+5,y-13,x+7,y-12,x+5,y-9,x+6,y-8],p[0]);
    b.set(x+4,y-13,p[5]);b.set(x+5,y-15,p[6]);
  }else if(mode==='dawn'){
    // Зубцы венца продолжаются одной дугой. В самой высокой точке
    // сквозь обе стороны идёт излом.
    for(const d of [-1,1]){
      const u=i=>x+i*d;
      const band=[u(2),y-17,u(10),y-9,u(16),y-14,u(19),y-8,u(27),y-13,u(24),y-2,u(4),y,u(5),y-5,u(2),y-8,u(4),y-11];
      b.poly(band,(a,v)=>tn(c,1+Math.sin((a-x+19)*.32)+Math.abs(v-y)*.17));
      b.path(band.slice(0,12),c[5]);
      b.path([u(24),y-6,u(14),y-5,u(5),y-4],c[3],4);
      b.path([u(24),y-8,u(14),y-7,u(5),y-6],c[6]);
      b.path([u(24),y-3,u(14),y-2,u(5),y-1],c[5]);
      b.path([u(3),y-17,u(4),y-11,u(2),y-8,u(5),y-5,u(4),y],c[6]);
      b.ellipse(u(15),y-5,3,3,c[2]);b.ellipse(u(15),y-5,2,2,c[6]);
      b.set(u(15),y-5,FALL.red[4]);
    }
    b.poly([x-1,y-9,x+2,y-5,x,y-2],c[5]);
    b.rect(x-1,y,3,1,c[6]);
  }else{
    const a=new Buf(44,40);seatRaven(a,21,30,-1);
    a.map((v,u,j)=>u===14&&j===13?FALL.gold[6]:tn(s,.33+(v&255)/81));
    a.path([11,14,16,11,19,10],s[5]);a.path([23,18,31,23,36,29],s[4]);
    a.path([21,22,27,26,34,30],s[3]);a.set(14,13,c[6]);a.set(15,13,c[0]);
    b.blit(a,x-20,y-34);
  }
}
function taleKeep(b,pledge){
  const w=b.w,h=b.h,x=w/2,y=h-10;
  taleSky(b,'#0e111f #211c35 #42304a #75435b #ab5051 #dd7447 #f9ba6c',436);
  const c=FALL.gold,r=FALL.wood;
  for(const [a,d,i] of [[27,13,12],[13,16,19],[4,25,26]]){
    const q=fallCity(w,h,y,5119+a,{lo:a,amp:d,step:[i-5,i+7],s:i,hot:0,
      r:a>20?ramp('#482437 #372237 #643444 #bc6449'):ramp('#221621 #1a1424 #39222a #805339')});
    b.blit(q,0,0);
  }
  if(pledge){
    TAILPIECE.windows=[];
    // Только в стенах домов, не выше коньков и не за троном.
    for(let i=32;i<w-36;i+=4){
      if(Math.abs(i-w/2)<52||hash2(155,i,12)<.5)continue;
      const wall=hex('#1a1424'),v=rn(75+hash2(i,28,5)*22);
      if([0,2].every(dx=>[0,4].every(dy=>b.get(i+dx,v+dy)===wall)))
        TAILPIECE.windows.push([i,v]);
    }
  }
  for(const u of [16,w-16]){
    hallColumn(b,u,y,19,h,900+u,{bands:[[14,7],[72,13]]});
    hallCap(b,u,y-83,19,.4);goldSnake(b,u,y-72,y-21,19,32,u,{dim:.3});
  }
  for(let j=0;j<12;j++){
    const o=j*27;
    b.rect(o,y-8,27,9,r[1]);b.rect(o+1,y-7,25,7,r[3]);b.rect(o+2,y-7,24,1,r[6]);
  }
  for(let j=0;j<11;j++)b.rect(0,y+j,w,1,j===0?c[3]:j===2?c[1]:j===10?r[0]:r[2]);
  kingSeat(b,x,y);seatWax(b,x,y);
  for(const d of [-1,1])fireBowl(b,x+d*88,y);
  if(pledge)taleRelic(b,x,y-44,'keep');
}
function taleWinter(b){
  const R=rng(7709),f=LASTHALL.floor,p=LASTHALL.steel;
  taleSky(b,'#1c243d #283f58 #465674 #606f85 #9a93a3 #d2b2a1 #f2cfa0',7785);
  b.ellipse(82,39,19,19,hex('#fff1bd'));
  taleAlps(b,0,'#3d4d67 #495978 #657892 #a4b2b9 #eef4ed');
  taleAlps(b,1,'#21334b #30425d #425879 #607b96 #b5c6cb');
  for(let x=0;x<b.w;x+=R.int(4,10))talePine(b,x,96,10+R.int(8,29)+Math.abs(x-90)/8,p[2]);
  for(let i=0;i<31;i++){
    const x=R.int(0,b.w),y=97+R.int(-4,6);
    b.ellipse(x,y,39,5,p[3]);
  }
  for(let x=0;x<b.w;x++){
    const y=95+rn(12*Math.sin(x/58)+3*vnoise(x/11,9,934));
    b.rect(x,y,1,37,f[2]);b.rect(x,y,1,2,p[5]);b.set(x,y,p[7]);
    if(R()<.25)b.rect(x,y-2,1,2,p[6]);
  }
  // Никакой позолоты на камнях прогоревшей чаши.
  const a=new Buf(b.w,b.h),x=209,y=103;
  fireBowl(a,x,y);hallWreck(a,165,99,36,13,6621);
  a.map(c=>hallCoal(c,.88));b.blit(a,0,0);
  b.rect(x-13,y-44,26,2,p[6]);b.rect(x-10,y-45,17,1,p[7]);
  b.path([x-6,y-41,x-3,y-38,x-4,y-33,x,y-29],p[0],2);
  // Один ворон остался на месте. Второй, далеко, летит над тропой.
  taleRelic(b,x,y-44,'ash');
  for(const [u,v,k] of [[54,31,7],[98,23,5]])b.path([u-k,v-2,u-3,v-1,u,v+2,u+2,v-1,u+k,v-2],p[1],1);
  for(const d of [-1,1]){
    const x=d<0?8:b.w-21;
    talePine(b,x,103,103,f[0]);talePine(b,x+12*d,108,99,f[1]);
  }
  for(let i=0;i<21;i++){
    const u=R.int(0,58),t=R.int(2,11);
    b.line(u,3,u,t+3,p[5]);b.line(u,3,u,t+2,p[7]);
  }
  b.line(0,0,62,0,f[0],5);
}
function taleDawn(b){
  const c=FALL.gold,f=FALL.wood,x=146,y=110;
  taleSky(b,'#314055 #625979 #996774 #c68067 #eea467 #ffc97e #ffe6aa',4732);
  sagaSun(b,185,42,30);
  taleAlps(b,0,'#866074 #a56268 #c0765f #ea9969 #ffd39a');
  taleAlps(b,1,'#54344a #6b4050 #864559 #b85b4e #e68d5a');
  const C=fallCity(b.w,b.h,112,441,{lo:3,amp:19,step:[12,23],s:19,hot:.13,r:ramp('#382238 #261d31 #47283a #ffb264')});
  b.blit(C,0,0);
  for(const d of [-1,1]){
    hallColumn(b,x+123*d,y,42,139,9344+d,{bands:[[12,10],[66,10]]});
    goldSnake(b,x+123*d,22,82,42,38,190+d,{dim:.2});
    for(let i=0;i<4;i++)runeStroke(b,x+d*90,12+i*20,(i+2+4*(d>0))%9,4,c[5]);
  }
  for(let i=0;i<3;i++){
    const n=86-i*16;
    b.rect(x-n,y-i*5,n*2,8,f[1]);b.rect(x-n,y-i*5,n*2,1,c[4]);
  }
  const q=new Buf(116,109);worldTree(q,59,101,93,FALL.stone);
  q.map(a=>mix(a,c[0],.46));b.blit(q,x-59,0);
  taleRelic(b,x,y-11,'dawn');
  for(const d of [-1,1])b.path([x,y-11,x+d*10,y-8,x+d*31,y+4,x+d*72,y+12],c[5],2);
}
function talePicture(mode){
  const {w,h}=TAILPIECE,b=new Buf(w,h);
  if(mode==='ash')taleWinter(b);
  else if(mode==='dawn')taleDawn(b);
  else taleKeep(b,mode==='keep');
  b.map((c,x,y)=>{
    const cold=mode==='choose'?.76:mode==='ash'?.18:0;
    const edge=smooth((Math.abs(x-w/2)-104)/55)*.76+smooth((y-102)/28)*.42;
    return mix(cold?hallCoal(c,cold):c,hex('#100d15'),Math.min(.9,edge));
  });
  return b.canvas();
}
function taleImage(mode){
  const s=TAILPIECE;
  s.tag=mode;s.art=talePicture(mode);s.time=0;s.canvas=paper(s.w,s.h);
  const c=s.canvas;c.className='afterword';
  c.setAttribute('role','img');
  c.setAttribute('aria-label',({choose:'Пустой трон',keep:'Шлем у очага',ash:'Ворон на погасшей чаше',dawn:'Разомкнутый венец под древом'})[mode]);
  taleFrame(0);
  return c;
}
function taleFrame(dt){
  const s=TAILPIECE;
  if(!s.canvas||G.calm&&dt)return;
  s.time+=dt;
  const g=s.canvas.getContext('2d'),t=s.time,w=s.w,h=s.h;
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.drawImage(s.art,0,0);
  if(s.tag==='keep'||s.tag==='choose'){
    const hot=s.tag==='keep';
    if(dt)(hot?fireBig:fireSm).step(dt);
    if(hot)for(let i=0;i<s.windows.length;i++){
      const [x,y]=s.windows[i];
      if(G.calm||t>=i*.22){
        g.fillStyle='#f9b359';g.fillRect(x,y,2,3);
        glowAt(g,x+1,y+1,7,'246,124,39',.36+.07*Math.sin(t*5+i*2));
      }
    }
    for(const [d,z] of [[-1,0],[1,.72]]){
      const x=w/2+d*88,k=hot?.91:.37;
      const F=(hot?fireBig:fireSm).at(z,k);
      g.drawImage(F,x-(F.width>>1),h-51-F.height);
      glowAt(g,x,h-57,hot?76:38,'255,119,38',k*(.59+.04*Math.sin(t*7)));
    }
    if(hot)glowAt(g,w/2,h-61,68,'255,170,54',.36+.031*Math.sin(t*6));
    for(let j=0;j<22;j++){
      const x=rn(14+(j*119%263)),y=rn(97-((t*(j%3+4)+j*31)%73));
      g.fillStyle=j%3?'#ae7146':'#dfaa60';g.fillRect(x+rn(Math.sin(j+t*2)*4),y,1,1);
    }
  }else if(s.tag==='ash'){
    for(let i=0;i<59;i++){
      const x=rn((i*71+t*(19+i%13))%w),y=rn((i*93+t*(8+i%17))%h);
      g.fillStyle=i%3?'#8397ab':'#c3d6dc';g.fillRect(x,y,1,1);
    }
    g.fillStyle='#cef1ff';
    for(let j=0;j<3;j++){
      const v=(j*.437+t*.63)%1;
      if(v<.7)g.fillRect(22+j*11,11+rn(92*v*v*2),1,3);
    }
  }else{
    glowAt(g,183,43,69,'255,153,29',.5+.08*Math.sin(t*1.6));
    for(let j=0;j<8;j++){
      const u=(t*.33+j*.123)%1,x=146+(j%2?1:-1)*rn(74*u),y=88-rn((j+2)*12*u);
      g.fillStyle=j%3?'#ffde82':'#fffbd0';g.fillRect(x,y,2,1);
    }
  }
}
