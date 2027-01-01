'use strict';
/* Большой лист. В основе — рисунок из альбома. Новые дороги и селения
   вписаны между старыми горами, поверх движутся тени и бегут огни. */
function atlasInlay(map) {
  const b=map.b,p=WM,{ink,rock,wood,red,gold,snow,sea}=p,r=rng(391),
    shadow=hex('#12120e'),aqua=hex('#7bada0'),ice=hex('#9dbec3');
  const under=(x,y,w)=>b.ellipse(x,y,w,Math.max(1,w*.26),(u,v,c)=>mix(c,shadow,.65));
  const beam=(x,y,u,v)=>{b.line(x,y,u,v,ink,3);b.line(x,y,u,v,wood[3]);};
  const fir=(x,y,h,rime=false)=>{
    under(x,y,h*.33);b.rect(x,y-h+1,1,h,wood[0]);
    for(let i=0;i<3;i++) {
      const t=y-h+i*h*.23,w=rn((i+2)*h/16);
      b.poly([x-w,t+h*.45,x,t,x+w+1,t+h*.45],(u,v)=>p.pine[u<x?1:v-t<h*.34?4:2]);
      if(rime)b.line(x,t,x+w,t+h*.4,snow[2]);
    }
  };
  const tile=(x,y,w,h,top=red)=>{
    under(x,y,w*.76);
    b.rect(x-(w>>1),y-h,w,h,(u,v)=>wood[u>x?(v&1?2:3):1]);
    b.rect(x-1,y-4,2,4,ink);b.rect(x+2,y-4,2,2,gold[3]);
    const e=y-h,j=w>>1;
    b.poly([x-j-2,e,x,e-j,x+j+2,e],(u,v)=>top[u<x?1:((u+v)%4?2:3)]);
    b.path([x-j-2,e,x,e-j,x+j+2,e],ink);b.line(x,e-j+1,x+j,e,wood[4]);
    b.line(x-j-1,e,x+j+1,e,ink);
  };
  const banner=(x,y,w,h,c)=>{
    b.line(x,y,x,y-h-1,ink,2);b.line(x,y,x,y-h,wood[4]);
    b.poly([x+1,y-h,x+w,y-h+1,x+w-2,y-h+3,x+w,y-h+5,x+1,y-h+4],c);
    b.rect(x+2,y-h+1,2,2,gold[3]);b.set(x,y-h-1,gold[4]);
  };
  const arch=(x,y,s,c=rock)=>{
    under(x,y,s+3);b.rect(x-s,y-s-1,s*2+1,s+1,ink);
    for(const d of [-1,1]) {
      b.rect(x+d*s-1,y-s-3,3,s+4,d<0?c[2]:c[4]);
      for(let j=2;j<s;j+=3)b.rect(x+d*s-1,y-j,3,1,c[1]);
      b.rect(x+d*s-2,y-s-3,5,2,c[4]);
    }
    b.rect(x-s-2,y-s-6,s*2+5,3,c[2]);b.rect(x-s-2,y-s-6,s*2+5,1,c[5]);
  };
  /* Обрывистый берег и блики на реке. */
  for(let y=42;y<MAPH-4;y++)for(let x=5;x<MAPW-5;x++) {
    const c=b.get(x,y),q=hash2(x,y,45);
    if(c===sea[5]&&q>.66)b.set(x,y,hex('#95a693'));
    if(c===sea[3]&&q>.94)b.rect(x,y,q>.98?3:1,1,sea[4]);
    if(c===p.gr[3]&&q>.989) {
      b.rect(x,y,3,1,p.gr[1]);b.set(x+1,y-1,p.gr[5]);b.set(x+2,y-2,p.gr[4]);
    }
  }
  /* Над гребнем — полярный свет. Рисуем только по небу. */
  const sky=ramp('#171d1d #1f2625 #2a302b #3b3a2d #574c33 #7a673f');
  for(let x=5;x<265;x++) {
    const y0=9+10*Math.sin(x/35+1)+4*Math.sin(x/14),k=Math.abs(139-x)/149;
    for(let y=5;y<39;y++){
      const c=b.get(x,y);if(!sky.includes(c))continue;
      const d=y-y0-.8*Math.sin(x/3);
      if(d<1&&d>-17)b.set(x,y,mix(c,hex('#83d4ba'),k*(d<0?.45:.61)*Math.pow(1+d/18,2)*(.6+r()*.4)));
      if(r()>.985)b.set(x,y,mix(c,gold[4],r.range(.22,.82)));
    }
  }
  /* Полумесяц. */
  for(let y=9;y<27;y++)for(let x=206;x<224;x++)
    if(Math.hypot(x-215,y-18)<8&&Math.hypot(x-218,y-15)>=7)b.set(x,y,Math.hypot(x-215,y-18)<7?hex('#ead59f'):hex('#b2a57a'));
  for(const [x,y] of [[48,13],[71,24],[96,14],[181,13],[238,17]]) {
    b.rect(x-1,y,3,1,hex('#a9a487'));b.rect(x,y-1,1,3,hex('#a9a487'));b.set(x,y,hex('#fff1aa'));
  }
  /* Перелески, межи и старые межевые камни. */
  for(const [x,y,w,n,cold] of [[82,148,19,9,1],[190,104,11,8,1],[251,154,14,9,1],[198,177,13,6,1],[163,213,18,8],[110,223,13,8],[244,243,18,11],[131,308,16,6],[66,363,20,7],[211,378,18,7],[156,373,9,5]]) {
    for(let i=0;i<n;i++)fir(x+r.int(-w,w),y+r.int(-3,6),r.int(6,14),cold);
  }
  for(const [x,y] of [[248,266],[251,271],[245,273],[195,221],[55,193],[121,205],[140,319],[148,328],[78,242]]) {
    under(x,y,3);b.rect(x-1,y-6,3,6,rock[2]);b.rect(x+1,y-5,1,5,rock[4]);
    b.rect(x-1,y-7,3,1,rock[4]);b.set(x,y-4,gold[2]);
  }
  /* Осколки неба. Камни висят над водой, на большом — звонница. */
  for(const [x,y,w] of [[17,107,5],[42,104,6],[23,129,5],[33,116,10],[51,120,4]]) {
    b.poly([x-w,y,x-1,y+w*1.6,x+w,y],(u,v)=>rock[u<x?(v%5?1:2):u>x+2?4:2]);
    b.rect(x-w,y-1,2*w,2,rock[1]);b.rect(x-w+1,y-2,2*w-2,2,p.gr[5]);
    b.rect(x-w+2,y-2,w-1,1,snow[2]);
    if(w>5)for(let i=0;i<9;i+=2)b.set(x+w-2,y+i,wood[4]);
    if(w===6)fir(x,y-2,9);
  }
  arch(31,113,5,wood.concat(gold[3]));
  b.rect(29,105,5,4,gold[2]);b.rect(28,108,7,1,gold[4]);b.set(31,109,gold[3]);
  /* Белый перевал. Две заснеженные заставы, настил через ледник. */
  for(const x of [211,242]) {
    tile(x,139,9,6,rock);b.path([x-6,133,x,128,x+6,133],snow[3]);
    fir(x+7,138,12,true);
  }
  for(let x=215;x<239;x++){
    const y=138+rn(Math.sin((x-215)/24*Math.PI)*4);
    b.rect(x,y,1,3,x%3?wood[3]:ink);b.set(x,y-4,wood[4]);
    if(!(x%4))b.rect(x,y-4,1,5,wood[1]);
  }
  for(let i=0;i<3;i++)fir(221+i*7,166-r.int(0,6),r.int(8,15),true);
  /* Солнечный круг. Эмалевое солнце и серп на колоннаде. */
  for(let i=0;i<8;i++){
    const a=TAU*i/8;b.line(140+Math.cos(a)*5,99+Math.sin(a)*5,140+Math.cos(a)*6,99+Math.sin(a)*6,gold[3]);
  }
  b.ellipse(140.5,99.5,3.8,3.8,gold[3]);b.ellipse(140.5,99.5,2.4,2.4,p.fire[4]);
  b.ellipse(159,99,4,4,(x,y,c)=>Math.hypot(x-160,y-97)<3.5?c:ice);
  /* Хрустальный разлом. Верхушки отражают свет колеса. */
  for(const [x,y,h] of [[139,154,10],[145,155,17],[150,157,8],[155,155,11]]) {
    b.poly([x-3,y,x-3,y+4-h,x+1,y-h,x+3,y-h+4,x+2,y],(u,v)=>u<x?hex('#25414d'):sea[4]);
    b.path([x-3,y+4-h,x+1,y-h,x+3,y+4-h],ice);b.line(x+1,y-h,x,y-2,aqua);
  }
  for(let j=0;j<4;j++)b.rect(122+j*3,161+j,2,2,wood[2]);
  /* Дозор в кронах. */
  fir(58,176,25);fir(76,176,24);
  for(const x of [58,76]){
    b.rect(x-4,158,9,3,wood[2]);b.rect(x-4,158,9,1,wood[4]);tile(x,158,6,4);
  }
  for(let i=0;i<=12;i++) {
    const y=rn(Math.sin(i/12*Math.PI)*3);
    b.set(61+i,159+y,ink);b.set(61+i,156+y,wood[4]);
    if(i%2)b.set(61+i,158+y,wood[3]);
  }
  for(const j of [0,1,2]) {
    const x=22+j*11,y=146+j%2*4;
    b.line(x,y-4,x,y+5,hex('#a17d77'));b.ellipse(x,y+5,1.3,2.2,hex('#c7b9ae'));
  }
  /* Первые ступени в топь и плавучие дома. */
  for(let j=0;j<8;j++){
    const x=86-j*2,y=195+j*2;
    b.rect(x,y,6,2,wood[1]);b.rect(x,y,5,1,wood[4]);b.set(x+5,y,sea[4]);
  }
  for(const [x,y] of [[57,209],[70,215],[53,229]]){
    b.ellipse(x,y+3,8,2,sea[2]);b.rect(x-6,y,13,2,wood[3]);
    b.rect(x-4,y,1,4,wood[1]);b.rect(x+4,y,1,4,wood[1]);tile(x,y,8,5,p.mire);
  }
  /* Мост на тракте и две башни. */
  for(let j=0;j<20;j++){
    const x=180+j,y=rn(233-j*.24);
    b.rect(x,y-2,1,6,(u,v)=>v===y-2||v===y+2?rock[4]:(u%4?wood[2]:wood[1]));
  }
  for(const [x,y] of [[179,235],[200,230]]) {
    b.rect(x-2,y-10,5,11,rock[2]);b.rect(x+1,y-10,2,10,rock[4]);b.rect(x,y-7,1,3,ink);
    b.poly([x-4,y-10,x,y-17,x+5,y-10],red[1]);b.line(x,y-17,x+4,y-10,red[3]);
  }
  /* Медный круг, стойки копейщиков. */
  under(58,261,15);
  for(const [w,h,c] of [[14,7,wood[1]],[13,6,wood[4]],[11,5,gold[2]],[10,4,wood[1]]])b.ellipse(58,260,w,h,c);
  for(let j=0;j<7;j++){
    const a=Math.PI*j/6,u=rn(58+Math.cos(a)*13),v=rn(260-Math.sin(a)*6);
    b.rect(u-1,v-5,3,5,wood[2]);b.rect(u-1,v-5,3,1,gold[3]);
  }
  banner(45,259,7,13,red[2]);banner(71,259,7,13,red[2]);
  /* У главного огня растут шатры. От корчмы к подвальной арке идут ступени. */
  for(const x of [84,102])tile(x,271,10,6);
  for(const x of [108,124])tile(x,287,8,6);
  tile(116,282,14,9);b.rect(110,265,3,9,rock[2]);b.rect(109,264,5,2,rock[4]);
  for(let j=0;j<4;j++)b.rect(84-j,274+j*2,5,1,rock[4]);
  /* Западный причал. */
  for(const [x,y] of [[39,292],[54,295]]) {
    beam(x,y,x,y+7);b.line(x-2,y-2,x+2,y-2,wood[4]);
    b.path([x,y-8,x-4,y-6,x-5,y-2],ink);b.rect(x-6,y-2,3,3,p.fire[3]);
  }
  beam(32,295,58,298);
  for(let y=300;y<305;y+=2)b.rect(25,y,10,1,sea[4]);
  /* Нижний неф. Синий огонь горит по обе стороны провала. */
  arch(202,317,7);
  for(const x of [192,212]) {
    under(x,319,4);b.rect(x-1,312,3,7,rock[3]);b.rect(x-2,312,5,1,rock[5]);
    b.ellipse(x,310,1.6,2.1,aqua);b.set(x,309,ice);
  }
  /* Мельничный двор, изгороди в стерне, чучело у колодца. */
  tile(85,326,10,7,wood);tile(136,341,9,5,wood);
  for(const [x,y,w] of [[50,344,23],[102,360,38],[130,322,24],[59,333,26]]) {
    for(let i=0;i<w;i++){
      const v=y+rn(Math.sin(i/9)*3);
      b.set(x+i,v,wood[2]);if(i%5===0)b.rect(x+i,v-2,1,4,wood[1]);
    }
  }
  beam(134,360,134,348);b.rect(130,350,10,1,wood[1]);b.rect(132,346,5,5,wood[3]);
  b.rect(130,346,9,1,ink);b.rect(132,344,5,2,wood[1]);b.rect(132,351,5,4,red[2]);
  /* Дозорные костры на берегу брода. */
  for(const [x,y] of [[158,276],[187,283]]) {
    b.line(x-2,y,x+2,y-1,ink,2);b.set(x,y-2,p.fire[3]);b.set(x+1,y-3,gold[3]);
  }
  /* Впадина между бором и дорогой. Ряд камней повторяет изгиб
     берега. След лодки теряется в тени старой сторожки. */
  for(let i=8;i>=0;i--){
    const u=rn(112+Math.cos(i*.55)*13),v=201+rn(Math.sin(i*.55)*5);
    under(u,v,3);
    b.rect(u-1,v-4,2,4,rock[2]);b.rect(u+1,v-4,1,4,rock[3]);
    b.set(u,v-5,rock[4]);b.set(u+1,v-4,rock[5]);
  }
  for(const [x,y,w] of [[126,216,7],[135,206,9],[128,222,6],[212,291,5],[212,226,8],[110,362,7]]) {
    b.ellipse(x,y,w,2,(u,v,c)=>mix(c,p.gr[1],.52));
    b.line(x-w,y,x-1,y-2,p.gr[4]);b.line(x-1,y-2,x+w,y,p.gr[3]);
    for(let i=0;i<5;i++){
      const a=x+r.int(-w,w);b.rect(a,y+2,1,r.int(1,3),p.gr[1]);b.set(a,y+1,p.gr[5]);
    }
  }
  for(const [x,y] of [[139,228],[132,231],[150,225]]){
    under(x,y,5);b.rect(x-4,y-4,8,4,wood[2]);b.rect(x-4,y-4,2,4,wood[1]);
    b.poly([x-5,y-3,x-3,y-9,x+5,y-5,x+5,y-3],(u,v)=>wood[(u+v)%2?1:3]);
    b.line(x-4,y-8,x+4,y-4,ink);b.set(x+2,y-2,gold[3]);
  }
  b.line(134,219,135,212,wood[2]);b.rect(134,213,3,2,p.gr[5]);b.line(135,212,139,216,p.gr[2]);
  /* Сваленные сосны и караул над водопадом. */
  for(let j=0;j<3;j++)beam(210+j*2,209-j,219+j*2,207-j);
  b.rect(198,190,2,12,wood[1]);b.rect(205,190,2,12,wood[2]);
  b.path([198,191,206,201,206,191,198,200],wood[2]);
  b.rect(195,190,15,2,wood[1]);b.rect(195,189,15,1,wood[4]);
  tile(202,189,9,6);banner(209,191,7,10,red[1]);
  for(let j=0;j<4;j++)fir(203+j*5,177+r.int(-4,4),r.int(9,14),j<2);
  /* Старая верфь южнее мельницы и пара шестов для невода. */
  beam(94,377,96,389);beam(89,387,101,387);
  b.rect(90,385,10,3,(u,v)=>v===386?wood[1]:u%3?wood[2]:ink);tile(91,379,11,6,rock);
  for(const [x,y] of [[115,384],[122,385],[139,384]]){
    b.line(x,y,x-1,y-8,wood[1],2);b.set(x-1,y-8,wood[4]);b.rect(x-2,y+2,6,1,sea[4]);
  }
  b.path([115,380,118,382,122,381,129,384,139,380],wood[3]);
  b.canvas(map.base);
  map.scribbles=new Set();
  map.rim=atlasBorder();
  map.cellar=layer(MAPW,MAPH,b=>{
    for(const [x,y] of [[81,292],[243,363]]) {
      b.ellipse(x,y,10,4,shadow);b.rect(x-6,y-7,13,7,ink);
      for(const d of [-1,1]){
        b.rect(x+d*5-1,y-7,3,7,rock[d<0?2:3]);
        b.rect(x+d*5-1,y-3,3,1,rock[1]);b.rect(x+d*5-2,y-8,5,2,rock[4]);
      }
      b.rect(x-8,y-10,17,2,rock[2]);b.rect(x-7,y-10,15,1,rock[4]);
      b.set(x,y-9,gold[3]);b.rect(x-9,y,18,1,rock[3]);
    }
  });
  /* На южной кромке после последней записи показывается спина кита. */
  map.whale=layer(51,19,b=>{
    const c=ramp('#0b1114 #182328 #24373d #406069 #699194 #9bc0b9 #c7d7bc');
    b.poly([29,13,38,10,42,6,40,4,36,3,33,1,39,1,43,3,46,1,50,1,49,3,45,5,43,10,39,14],ink);
    b.path([30,13,38,11,43,6,43,4,39,2,35,2],c[3],2);
    b.path([43,4,47,2,49,2],c[4]);b.path([44,5,42,10,38,13,34,13],c[2],2);
    b.poly([1,11,3,8,7,6,12,6,15,4,19,4,24,5,29,8,33,11,40,12,38,15,5,15,1,13],c[0]);
    b.poly([2,10,6,7,12,7,15,5,19,5,24,6,31,11,36,12,28,14,7,14,2,13],c[2]);
    b.path([2,10,6,7,13,7,16,5,21,5,26,8,30,10],c[3],2);
    b.path([4,8,7,7,12,7,15,5,20,5,23,6],c[4]);
    b.poly([2,11,8,13,13,12,17,14,7,14,2,13],c[5]);
    for(let i=4;i<13;i+=3)b.line(i,13,i+1,14,c[3]);
    b.path([12,10,17,11,21,15,15,14,12,12],c[0]);
    b.line(14,11,19,14,c[3],2);b.line(14,11,17,12,c[4]);
    b.rect(8,9,3,3,c[0]);b.set(9,10,gold[4]);
    b.rect(19,7,2,1,c[4]);b.set(22,8,c[4]);
    for(const [x,y,w] of [[0,14,7],[9,15,5],[19,15,4],[25,14,7],[39,13,5],[35,16,5],[7,17,3]]){
      b.rect(x,y,w,1,c[4]);b.rect(x,y,2,1,c[5]);
    }
  });
  map.wings=layer(16,12,b=>{
    b.path([0,5,3,4,6,6,9,6,11,4,14,4],ink,2);b.path([4,3,7,6,10,3],wood[0]);
    b.rect(7,7,2,1,ink);
  });
}

/* Переплёт из двух лент, стёртые кромки, медные углы и роза ветров. */
function atlasBorder() {
  const w=MAPW,h=MAPH,r=rng(1234),{ink,gold}=WM;
  return layer(w,h,b=>{
    for(let i=0;i<4;i++){
      const n=i&1?h:w;
      const set=(s,v,c)=>{
        const x=i===0?s:i===1?w-v-1:i===2?w-s-1:v;
        const y=i===0?v:i===1?s:i===2?h-v-1:h-s-1;
        b.set(x,y,c);
      };
      for(let s=0;s<n;s++){
        const d=rn(vnoise(s/6,i,991)*2+vnoise(s/12,i,42));
        for(let v=0;v<=5+d;v++)set(s,v,v<4?ink:rgb(17,11,5,122-(v-4)*23));
        set(s,1,r()>.36?VEL[3]:VEL[2]);set(s,2,VEL[1]);set(s,3,r()>.56?VEL[3]:VEL[2]);
        if(s%10===5)set(s,2,gold[3]);
        if(s%20===5){set(s,4,gold[2]);set(s,5,gold[1]);}
      }
    }
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const x=dx>0?1:w-2,y=dy>0?1:h-2;
      const line=(q,c,t=1)=>b.path(q.map((v,i)=>i%2?y+dy*v:x+dx*v),c,t);
      for(let i=0;i<16;i++)b.line(x+dx*i,y,x,y+dy*i,i>13?ink:gold[i===12?2:0]);
      for(const z of [0,1]){
        const stroke=(q,c)=>line(z?q.map((_,i)=>q[i^1]):q,c);
        stroke([0,0,20,0],gold[3]);stroke([2,4,7,9,14,2,20,2],gold[3]);
        stroke([2,7,6,11,10,7,5,2],gold[2]);
      }
      line([4,2,6,4,4,6,2,4,4,2],gold[3]);b.set(x+4*dx,y+4*dy,gold[4]);
    }
    const a=24,v=26;
    b.ellipse(a+.5,v+.5,12,12,rgb(10,10,7,165));
    for(let j=0;j<80;j++){
      const t=j/80*TAU;b.set(a+rn(11*Math.cos(t)),v+rn(11*Math.sin(t)),gold[j%5?1:3]);
    }
    for(let j=0;j<8;j++){
      const t=j/8*TAU,u=rn(Math.cos(t)),q=rn(Math.sin(t)),s=j%2?6:j===6?15:13;
      const x=a+u*s,y=v+q*s;
      b.poly([a-u*2+q*2,v-q*2-u*2,x,y,a-u*2-q*2,v-q*2+u*2],gold[j%2?2:1]);
      b.poly([a,v,x,y,a+q*2,v-u*2],gold[j%2?3:4]);
    }
    b.ellipse(a+.5,v+.5,3,3,ink);b.ellipse(a+.5,v+.5,2,2,WM.red[3]);b.set(a,v-1,gold[4]);
  });
}

/* Нитки огибают горы. Порядок в этом списке задаёт изгибы, а не
   возможность перехода. Шаги в обе стороны берём из выходов игры. */
const ATLAS_WAYS={
  'road:forest':[[130,238],[98,243],[94,226],[90,207]],
  'road:tomb':[[188,231],[201,236],[210,257],[222,282]],
  'road:bog':[[126,239],[101,243],[78,239],[54,234]],
  'road:holm':[[126,239],[98,243],[71,244],[43,249],[32,262]],
  'road:refuge':[[127,240],[102,245]],
  'road:inn':[[150,245],[143,265],[133,275]],
  'road:throne':[[190,230],[231,210],[255,204],[260,174],[258,106],[247,85],[225,49],[177,65]],
  'refuge:ring':[[75,266]],
  'refuge:harvest':[[96,283],[92,306],[94,320]],
  'refuge:isles':[[74,271],[51,268],[29,256],[15,233],[11,167],[13,136]],
  'refuge:undercroft':[[91,279]],
  'inn:harvest':[[114,303],[107,316]],
  'harvest:barrows':[[134,344],[160,350],[186,346]],
  'barrows:shipcrypt':[[229,355]],
  'barrows:bone':[[212,331]],
  'forest:wild':[[77,177]],
  'forest:mine':[[105,174],[111,169]],
  'forest:delta':[[83,196]],
  'wild:web':[[53,166]],
  'web:mine2':[[48,140],[73,138],[89,142],[109,127],[128,130],[144,142]],
  'mine:mine2':[[126,163],[135,164]],
  'mine2:burrow':[[148,170]],
  'delta:bog':[[59,219]],
  'bog:holm':[[39,250]],
  'holm:holm2':[[42,292]],
  'holm2:prison':[[67,282],[95,276],[108,271]],
  'tomb:bone':[[217,306]],
  'bone:prison':[[181,303],[161,293],[140,279]],
  'prison:ford':[[142,260],[157,266]],
  'burrow:ford':[[171,195],[177,213],[166,239],[169,254]],
  'ford:pass':[[191,232],[230,210],[232,181]],
  'pass:twins':[[206,149],[189,138],[176,130]],
  'twins:isles':[[111,117],[88,128],[54,126]],
  'isles:storm':[[46,112]],
  'storm:forge':[[90,90],[107,83],[131,87],[162,83],[186,88]],
  'forge:throne':[[186,88],[170,78],[152,66]]
};
function atlasThread(from,to) {
  const turns=ATLAS_WAYS[from+':'+to]||ATLAS_WAYS[to+':'+from]?.slice().reverse()||[];
  const p=[NORTH_PINS[from],...turns,NORTH_PINS[to]],out=[];
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(u-a,v-b));
    for(let j=0;j<n;j++){
      const s=out.length,x=lerp(a,u,j/n),y=lerp(b,v,j/n);
      out.push([rn(x+1.6*vnoise(s/5,1,671)-.8),rn(y+1.6*vnoise(s/5,2,671)-.8)]);
    }
  }
  return out;
}
function atlasLines(map,graph) {
  map.trails=layer(MAPW,MAPH,b=>{
    for(const [id,steps] of graph)for(const e of steps) {
      const back=graph.get(e.to).find(s=>s.to===id);
      if(back?.points){e.points=back.points.slice().reverse();continue;}
      const points=e.points=atlasThread(id,e.to);
      for(let j=10;j<points.length-10;j++) {
        const [x,y]=points[j];
        if(j%6<3) {
          b.rect(x,y+1,2,1,WM.ink);
          b.rect(x,y,2,1,e.why?hex('#70604c'):hex('#a38f63'));
        }
      }
      if(!back&&points.length>=48) {
        const j=points.length>>1,[x,y]=points[j],[a,c]=points[j-4],d=Math.atan2(c-y,a-x);
        for(const z of [-.7,.7])b.line(x,y,x+Math.cos(d+z)*3,y+Math.sin(d+z)*3,WM.gold[3]);
      }
    }
  });
}
function atlasTrace(map,path) {
  map.thread=path.flatMap(e=>e.points);
  const closed=G.roam?null:path.find(e=>e.why);
  const stop=closed?.points[closed.points.length>>1];
  map.limit=stop?map.thread.indexOf(stop):map.thread.length;
  const b=map.ink||(map.ink=new Buf(MAPW,MAPH));
  b.clear();
  for(const [x,y] of map.thread)b.rect(x-1,y-1,3,3,rgb(37,17,7,176));
  for(const [j,[x,y]] of map.thread.entries()){
    if(j<map.limit)b.set(x,y,j%6<4?hex('#f6cb75'):hex('#ad7138'));
    else if(j%6<3)b.set(x,y,hex('#ac8061'));
  }
  if(stop)b.blit(CHSIGN.lock,stop[0]-4,stop[1]-5);
  map.threadInk=b.canvas(map.threadInk);
}
function atlasScript(label,hover=false) {
  const w=textWidth(label)+17,h=16,mid=w>>1;
  const cv=layer(w,h,b=>{
    const fg=hover?VEL[4]:WM.gold[3];
    for(let i=0;i<4;i++){
      const c=[WM.ink,fg,WM.ink,hex('#292219')][i];
      const a=i,z=w-1-i,v=14-i;
      b.poly([a,7,a+5,i,z-5,i,z+1,7,z-5,v,a+5,v],c);
    }
    for(const x of [3,w-4])b.set(x,7,fg);
    b.rect(mid-1,1,3,1,WM.gold[4]);
  });
  cv.getContext('2d').drawImage(textSprite(label,hover?CREAM:hex('#ffe89e'),INK),8,2);
  return cv;
}
function atlasCaption(map,id,hover=false) {
  const key=id+(hover?'*':'');
  if(!map.ribbons)map.ribbons={};
  if(!map.ribbons[key])map.ribbons[key]=atlasScript(northTitle(id),hover);
  const a=map.ribbons[key],[x,y]=NORTH_PINS[id];
  const positions=SAGA_SHEET.captions;
  if(positions[id])return map.g.drawImage(a,...positions[id]);
  /* У длинных имён сдвигаем ленту вдоль дороги, пока из-под неё
     не покажутся все огни. Результат живёт до закрытия атласа. */
  const w=a.width,h=a.height,q=SAGA_SHEET;
  const pins=q.ids.map(k=>[...NORTH_PINS[k],k===id?13:10]);
  if(q.from!=='title') {
    const [u,v]=NORTH_PINS[LAND.id];pins.push([u,v-17,8]);
  }
  for(const [u,v] of ATLAS_NOTES)pins.push([u,v,6]);
  let best=Infinity,box;
  function fit(x0,y0) {
    const u=clamp(rn(x0),6,MAPW-6-w),v=clamp(rn(y0),6,MAPH-6-h);
    const dist=(x,y)=>{
      const dx=Math.max(0,u-x,x-u-w),dy=Math.max(0,v-y,y-v-h);
      return Math.sqrt(dx*dx+dy*dy);
    };
    let rank=dist(x,y)+Math.abs(u+w/2-x)*.12+Math.abs(v+h/2-y)*.06;
    if(rank>=best)return;
    for(const [a,b,d] of pins){
      rank+=Math.max(0,d-dist(a,b))**2*5;
      if(rank>=best)return;
    }
    best=rank;box=[u,v];
  }
  for(let d=0;d<=54;d+=3){
    for(const a of [0,.18,-.18,.34,-.34,.5,-.5]){
      fit(x-w/2+w*a,y+12+d);
      fit(x-w/2+w*a,y-12-d-h);
    }
    for(const a of [-1,1]){
      fit(x+13,y-h/2+a*d);
      fit(x-13-w,y-h/2+a*d);
    }
    if(best<d+12)break;
  }
  positions[id]=box;map.g.drawImage(a,...box);
}

const ATLAS_UNKNOWN=chSign(['.....k.....','....kpk....','...kpvpk...','..kpk#kpk..','.kpk###kvk.','kpv##Y##vvk','.kvk###kvk.','..kvk#kvk..','...kvvvk...','....kvk....','.....k.....']);
const ATLAS_LOCK=new Buf(11,12),ATLAS_HELM=new Buf(14,14);
ATLAS_LOCK.blit(CHSIGN.lock,2,2);ATLAS_LOCK.outline(CHPAL.k);
ATLAS_HELM.blit(CHSIGN.hero,2,2);ATLAS_HELM.outline(CHPAL.k);
const ATLAS_WAX=chSign(['..#####..','.#oooyR#.','#oRRRRRr#','#oRRRyRr#','#RyRyRRr#','#rRyRRrr#','.#rrrrr#.','..#####..','..#R#r#..','..##.##..']);
function atlasSymbol(g,b,x,y) {
  const c=b.cv||(b.cv=b.canvas());
  g.drawImage(c,rn(x-c.width/2),rn(y-c.height));
}
function atlasSkies(map) {
  const {g,t}=map;
  const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(rn(x),rn(y),w,h);};
  /* Дым из трубы корчмы. По ночам огонёк с постоялого двора
     перекликается с дальним караулом. */
  for(let j=0;j<6;j++){
    const u=(t*.24+j/6)%1;
    g.globalAlpha=(1-u)*.55;
    const w=2+rn(3*u);
    dot(110-10*u-Math.sin(u*6)*2,264-19*u,w,w,'#9b9983');
  }
  g.globalAlpha=1;
  for(const [x,y] of [[118,278],[204,185],[144,225],[24,291],[93,375]]) {
    glowAt(g,x,y,8,'255,161,49',.25+.13*Math.cos(t*2+x));
  }
  /* Вьюга проходит полосой через мост. */
  for(let j=0;j<42;j++){
    const a=hash2(j,0,9),u=(t*(.09+.06*a)+a)%1;
    const x=258-67*u,y=111+hash2(j,1,9)*35+16*u+Math.sin(j+t*1.6);
    g.globalAlpha=Math.sin(u*Math.PI)*.74;
    dot(x,y,a>.72?2:1,1,'#e1f4ef');
  }
  g.globalAlpha=1;
  /* У воронов то поднимаются, то опускаются маховые перья. */
  for(let j=0;j<3;j++){
    const x=(t*8+27-j*9)%(MAPW+55),y=rn(29+Math.sin(x*.038+j*.22)*8+(j===2?6:j*3));
    const flap=Math.sin(t*5+j*3);
    g.globalAlpha=.88;
    g.drawImage(map.wings,0,0,16,12,rn(x)-7,y-3,9,6);
    for(const d of [-1,1]){
      dot(x-3+d*3,y-1-flap,2,1,'#11120f');
      dot(x-3+d*4,y-1-flap*2,2,1,'#11120f');
    }
  }
  g.globalAlpha=1;
}
function atlasLights(m) {
  const q=SAGA_SHEET,{g,t}=m;
  const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(rn(x),rn(y),w,h);};
  atlasSkies(m);
  dot(0,0,MAPW,MAPH,'#0c100f26');
  g.drawImage(m.trails,0,0);
  g.drawImage(m.threadInk,0,0);
  /* Скрытые входы появляются на рисунке лишь после первой зацепки. */
  for(const k of ['undercroft','shipcrypt'])if(q.ids.includes(k)) {
    const [x,y]=NORTH_PINS[k];g.drawImage(m.cellar,x-12,y-11,24,16,x-12,y-11,24,16);
  }
  for(let i=0;i<m.limit;i+=28) {
    const [x,y]=m.thread[(i+Math.floor(t*14))%m.limit];
    glowAt(g,x,y,6,'255,161,49',.42);dot(x,y,2,1,'#fff2b0');
  }
  for(const id of q.ids) {
    const [x,y]=NORTH_PINS[id],{fires,n,known,lock}=q.places[id];
    const select=id===q.selected,k=G.won[id],flick=Math.sin(x+t*6);
    if(n)glowAt(g,x,y,select?24:16,'255,119,30',.73+.08*flick);
    if(select||q.hover===id) {
      const d=select?11:10;
      for(const s of [-1,1])for(const v of [-1,1]){
        const u=x+d*s,z=y+d*v,c=select?'#fff5b0':'#dfce96';
        dot(u-(s>0?6:1),z-1,8,4,'#170c08');dot(u-1,z-(v>0?6:1),4,8,'#170c08');
        dot(u,z-(v>0?5:0),2,7,c);dot(u-(s>0?5:0),z,7,2,c);
      }
    }
    if(n) {
      atlasSymbol(g,CH_FLAME,x,y+9);
      if(flick>.05)dot(x-1,y-4,1,1,'#ffb759');
      if(flick>-.7)dot(x+Math.sin(t*3+y),y-8-(t*4+x)%4,1,1,'#ffc752');
    } else atlasSymbol(g,known?CH_CINDERS:lock?ATLAS_LOCK:ATLAS_UNKNOWN,x,y+(known?9:6));
    if((n&&n<fires.length)||select||id===q.hover){
      const u=x-rn((fires.length-1)*1.5);
      dot(u-1,y+7,fires.length*3+1,4,'#140c07');
      for(const [j,f] of fires.entries())dot(u+j*3,y+8,2,2,G.fires[f.i]?'#ffbd55':'#85837a');
    }
    if(k)atlasSymbol(g,ATLAS_WAX,x+8,y-4);
    if(northTaleSeen(id))atlasSymbol(g,northTaleDone(id)?CHSIGN.tale:CHSIGN.trail,x-10,y+3);
    if(G.stain?.land===id) {
      glowAt(g,x+8,y-1,10,'255,65,21',.65);
      atlasSymbol(g,CHSIGN.skull,x+10,y+4);
    }
    if(northPin()?.id===id)atlasSymbol(g,CHSIGN.marker,x-8,y-5);
  }
  if(q.from==='title'&&q.origin!==q.selected){
    const [x,y]=NORTH_PINS[q.origin];
    for(let i=0;i<4;i++)dot(x-3+i,y-13+i,7-i*2,1,i?'#ffda78':'#fff3b1');
  }
  if(q.from!=='title') {
    const [x,y]=NORTH_PINS[LAND.id];
    atlasSymbol(g,ATLAS_HELM,x,y-9-Math.sin(t*3));
  }
  if(atlasWhale()){
    const [x,y]=atlasNoteSpot(ATLAS_NOTES.length);
    g.drawImage(m.whale,x-22,y-9);
    const pulse=.5+.5*Math.cos(t*2.7),high=6+pulse*8;
    for(let k=0;k<16;k++){
      const p=(t*1.1+k*.11)%1,a=k%2?-1:1;
      dot(x-10+a*p*p*(2+k%5),y-3-high*Math.sin(p*2.2),1,1,k%3?'#97c3c0':'#ede7b4');
    }
    if(q.note===ATLAS_NOTES.length)glowAt(g,x-13,y+1,11,'200,237,204',.55+pulse*.25);
  }
  g.drawImage(m.rim,0,0);
  for(let i=0;i<ATLAS_NOTES.length;i++){
    const [x,y]=atlasNoteSpot(i),f=Math.cos(t*1.7-i*4);
    if(q.note===i)ringAt(g,x,y,11,'#ffdea0',.85,.9);
    if(f<.25&&!q.legend&&!G.calm)continue;
    const s=q.note===i||f>.87?2:1;
    glowAt(g,x,y,7,'254,216,104',.35+.3*f);
    dot(x-s,y,s*2+1,1,'#d7ad60');dot(x,y-s,1,s*2+1,'#d7ad60');dot(x,y,1,1,'#fff8c6');
  }
  if(q.note==null||q.hover)atlasCaption(m,q.hover||q.selected,!!q.hover&&q.hover!==q.selected);
}
