'use strict';
/* Дорога в жерло. Снаружи литейный двор, дальше тёмные грани
   застывших столбов. Между ними огонь попадает в поддон под полом. */
const HOT_WALL={
  r:ramp('#110f19 #1b1721 #231e29 #2f2732 #45303a #60363a #834337 #a75b39'),
  post:ramp('#16151d #1c1821 #24202b #342a33 #47343d #5b4448 #81554b #94694f'),
  leaks:[[3069,126,9],[3227,197,6],[3406,212,11],[3437,104,4],[3542,148,5]],
  steps:[2586,2669,2838,2920,3041,3120,3501,3568,3652]
};
// Каменный склад со сводчатой медной кровлей. На карнизе справа
// есть плоская площадка для ворона, общая с отметкой в таблице птиц.
function slagStoreRoof(b,y){
  const c=SMELT.bronze,m=SMELT.plate,r=SMELT.basalt;
  const x=2627,lip=y-109;
  const sky=i=>lip-6-rn(25*Math.sqrt(Math.max(0,1-(i/64)**2)));
  for(let i=-66;i<=66;i++){
    const u=x+i,top=sky(i),k=i<-30?1:i<18?2:3;
    b.rect(u,top,1,lip-top+3,r[0]);b.rect(u,top+3,1,lip-top-2,m[k]);
    b.set(u,top+1,c[i<0?4:6]);b.set(u,top+3,m[5]);
    if((i+96)%12===0){
      b.rect(u,top+4,2,lip-top-4,m[1]);b.set(u+1,top+5,c[5]);
    }
    if(Math.abs(i)>28)b.set(u,lip-4,r[1]);
  }
  for(const d of [-1,1]){
    for(const i of [35,51,61]){
      const u=x+d*i,top=sky(i);
      b.rect(u-1,top-1,3,lip-top+4,m[0]);b.rect(u,top-1,2,lip-top+3,c[d<0?2:3]);
      b.set(u,top-1,c[6]);b.set(u,lip-4,c[5]);
    }
    const u=x+50*d;
    beam(b,u-12*d,lip+12,u+16*d,lip-5,6,u,{r:m,k:3});
    cramp(b,u-6*d-4,lip+4,9,7);
    slagBand(b,x+64*d,lip-8,11,c);
  }
  // Низкая вентиляционная решётка, заглублённая под обод свода.
  b.rect(x-23,lip-25,47,24,m[0]);
  for(let dy=-22;dy<=-10;dy+=4){
    b.rect(x-20,lip+dy,41,3,SMELT.soot[3]);
    b.rect(x-19,lip+dy+1,39,1,c[4]);
  }
  for(const dx of [-21,-13,-5,5,13,21]){
    b.rect(x+dx-2,lip-24,4,22,m[1]);b.rect(x+dx,lip-23,1,20,m[4]);
  }
  slagBand(b,x,lip-28,48,c);slagBand(b,x,lip-9,48,m);
  const perch=WORLD_UP-143;
  for(let i=-33;i<=33;i++){
    const u=x+i,dy=Math.max(0,Math.abs(i)-28);
    b.rect(u,perch+dy,1,sky(i)-perch+3-dy,m[1]);
    b.set(u,perch+dy,c[i>0?6:5]);b.rect(u,perch+dy+1,1,3,c[3]);
    if(i%11===0)b.set(u,perch+dy+2,c[6]);
  }
  b.rect(x-70,lip-2,141,5,m[1]);b.rect(x-70,lip-2,141,1,c[5]);
  for(const u of [2586,2612,2638,2669]){
    slagBand(b,u,lip-3,11,c);
    if(u===2586||u===2669){
      slagBand(b,u,y-95,23,m);slagBand(b,u,y-53,18);
      slagBand(b,u,y-18,19,c);
    }
  }
}
function slagStorage(b,at,l){
  const r=SMELT.basalt,c=SMELT.bronze,m=SMELT.plate,y=at(2605),t=at(2860);
  // Грузовые салазки. Под крышей остался последний заказ.
  facedWall(b,2582,2678,y+7,y-59,2661,{h:14,lo:1});
  for(const x of HOT_WALL.steps.slice(0,2)){
    const h=at(x)-y+104;
    facedPost(b,x,at(x)+1,13,h,2*x,{r,lo:2});
    const d=x<2600?1:-1;
    beam(b,x,y-64,x+d*33,y-95,8,2*x,{k:3});
    slagBand(b,x,y-76,19,m);
  }
  zigBelt(b,2568,2687,y-108,14,316);
  slagStoreRoof(b,y);
  for(const x of [2612,2638]){
    cramp(b,x-4,y-99,9,7);linkUp(b,x,y-94,y-74);
  }
  const a=2625;
  b.rect(a-25,y-78,50,21,c[0]);b.rect(a-24,y-77,48,18,c[3]);
  b.rect(a-22,y-76,44,16,r[1]);hammerSign(b,a,y-68,1.4,c.slice(2));
  for(const u of [2612,2638])slagBand(b,u,y-80,8,c);
  for(const d of [-1,1]){
    b.line(a+d*20,y-69,a+d*11,y-69,c[4]);
    b.set(a+d*17,y-68,c[6]);
  }
  // Наковальня и место для заточки в тени старой перепускной арки.
  b.rect(2838,t-155,90,155,r[1]);
  inTone(r,()=>{
    facedWall(b,2830,2978,t+2,t-164,881,{lo:2,h:17});
    stepArch(b,2879,t+1,68,98,1593,{t:12,kw:11,fill:()=>r[1]});
    zigBelt(b,2829,2970,t-130,13,521);
  });
  // Балка входит в откосы по обе стороны арки. Знак между лампами
  // выбит на узком литье, подвешенном к двум железным скобам.
  beam(b,2841,t-85,2917,t-85,5,871,{r:m,k:3});
  for(const u of [2841,2917])cramp(b,u-4,t-88,9,7);
  for(const u of [2875,2887]){
    b.rect(u-1,t-85,3,7,c[2]);b.set(u,t-85,c[5]);
  }
  b.poly([2872,t-81,2893,t-81,2893,t-52,2882,t-47,2872,t-52],m[2]);
  b.poly([2873,t-81,2892,t-81,2892,t-53,2882,t-48,2873,t-53],m[0]);
  for(const x of HOT_WALL.steps.slice(2,4)){
    if(x===2838)facedPost(b,x,t+1,13,121,x,{r,lo:3});
    shopLantern(b,l,x+(x<2880?19:-19),t-83,13);
  }
  b.line(2878,t-53,2878,t-79,c[2],3);
  b.path([2878,t-79,2888,t-71,2878,t-64,2888,t-53],c[3],3);
  b.line(2878,t-53,2878,t-79,c[5]);
  b.path([2879,t-78,2887,t-71,2879,t-64,2887,t-54],c[4]);
}
function slagCrag(b,x,y,w,h,top,R,pal,depth){
  const l=x-rn(w/2),a=rn(w*.23),u=rn(w*.32),d=rn(w*.14),p=y-h;
  const px=i=>pal[clamp(i+depth,0,7)];
  for(let j=0;j<w;j++){
    const k=j===0||j===w-1?0:j<a?1:j<a+u?2:j<w-d?3:2;
    const z=rn(j<a?(a-j)*.46:j<w-d?-Math.min(j-a,w-j-d)*.27:(j-(w-d))*.55);
    const v=p+z,X=l+j;
    b.rect(X,v,1,h-z+12,(r,t)=>{
      const slice=Math.floor((t+(j<a?-j*.54:j*.29))/33);
      const h=hash2(slice,j<a?1:j<a+u?2:3,x);
      const edge=j===a||j===w-d;
      return px(k+Number(h>.88)-Number(h<.2||edge));
    });
    if(top){
      b.rect(X,v-7-z,1,7+z,px(3));
      b.set(X,v,px(k+1));b.set(X,v+1,px(k+1));
    }
  }
  for(let i=0;i<4;i++){
    const v=R.int(p+16,y-13),z=R.int(4,17);
    b.path([l,v,l+a,v-4,l+a+z,v-4+rn(z*.19)],px(0));
    b.line(l+a+4,v-3,l+a+z,v-3+rn(z*.19),px(3));
  }
}
// Каменные клинья. У каждого есть два радиальных шва и узкое тёмное
// поднутрение снизу. Размеры пят заданы по ширине подушек на столбах.
function slagVault(b,l,z,base,span,rise,thick,count,seal=false){
  const r=HOT_WALL.post,m=HOT_WALL.r,mid=(l+z)/2;
  const point=(k,rim=0)=>{
    const a=k*Math.PI/count;
    return [rn(mid-(span+rim)*Math.cos(a)),rn(base-(rise+rim)*Math.sin(a))];
  };
  const arc=(from,to,rim)=>{
    const ps=[];
    for(let i=0;i<5;i++)ps.push(...point(lerp(from,to,i/4),rim));
    return ps;
  };
  for(let i=0;i<count;i++){
    const d=hash2(i,41,l),t=thick+(d>.85?1:0);
    const k=2+Number(i>count/2)+Number(d>.7);
    b.poly([...arc(i,i+1,-1),...arc(i+1,i,t)],r[0]);
    b.poly([...arc(i+.035,i+.965,3),...arc(i+.965,i+.035,t-1)],r[k]);
    b.path(arc(i+.04,i+.95,3),r[k+2]);
    b.path(arc(i+.02,i+.98,t-3),r[k+1]);
    b.path(arc(i+.02,i+.98,t-1),r[1]);
    b.line(...point(i+.035,3),...point(i+.035,t-3),r[1]);
    if(i>0&&i<count-1&&d>.53){
      const a=i+.36+d*.16;
      b.path([...point(a,4),...point(a+.06,7),...point(a,10)],r[k-1]);
    }
  }
  const u=rn(mid),v=base-rise;
  const a=seal?23:11,d=seal?13:7,h=seal?11:6;
  b.poly([u-a-1,v-thick-6,u+a+1,v-thick-6,u+d,v+h,u-d,v+h],r[0]);
  b.poly([u-a+1,v-thick-4,u+a-1,v-thick-4,u+d-1,v+h-3,u-d+1,v+h-3],r[4]);
  b.poly([u-a+1,v-thick-4,u-4,v-thick-4,u-d+4,v+h-3,u-d+1,v+h-3],r[2]);
  b.rect(u-a,v-thick-5,2*a+1,3,m[2]);b.rect(u-a,v-thick-5,2*a+1,1,r[6]);
  if(seal){
    b.poly([u,v-thick-3,u+15,v-16,u+10,v-2,u,v+5,u-10,v-2,u-15,v-16],m[1]);
    b.path([u-14,v-15,u-9,v-3,u,v+3,u+9,v-3,u+14,v-15],r[6]);
    hammerSign(b,u,v-14,1.63,SMELT.bronze);
  }else b.rect(u-1,v-12,3,13,r[2]);
}
// Срез в скале открывает вторую штольню. Её своды уходят в
// красную дымку глубже трёх струй и опор боевого зала.
function slagGallery(b,y,l){
  const u=3120,z=3501,middle=3310;
  const r=ramp('#221923 #31212a #43282b #58302c #773a30 #975036 #a65c3a #c67842');
  const q=new Buf(828,286),Y=246;
  for(let i=0;i<q.w;i++){
    const falloff=rn(5*vnoise(i/54,21,601))+rn(9*Math.cos(i/73));
    for(let j=0;j<=Y+10;j++){
      const n=(j+falloff)/Y,a=clamp(1.7+n*3.1+.65*vnoise(i/54,j/36,311),1,6);
      q.set(i,j,mix(r[a|0],r[(a|0)+1],a%1));
    }
  }
  // Низкие проёмы за дымом остаются темнее атак. Огни открыты
  // только наверху, на линии прохода нет ярких точек.
  for(let i=0;i<q.w;i++){
    const top=rn(112+22*Math.sin(i/61)+18*vnoise(i/36,2,670)+7*vnoise(i/8,5,85));
    q.rect(i,top,1,Y-top,r[2]);
    for(let j=top;j<Y;j++){
      const glow=.08+.49*smooth((j-top)/72);
      q.set(i,j,mix(r[2],r[4],glow));
    }
  }
  slagAqueduct(q,12,817,Y-91,74,r);
  for(let x=28;x<815;x+=73){
    q.rect(x,Y-118,8,24,r[1]);q.rect(x-1,Y-120,10,3,r[3]);
    q.rect(x+2,Y-114,3,8,r[5]);
  }
  for(let i=0;i<q.w;i++){
    const top=Y-41-rn(vnoise(i/61,22,123)*32);
    q.rect(i,top,1,Y+12-top,r[1]);
    for(let j=top-118;j<=top;j++){
      const a=smooth((j-top+118)/118);
      q.set(i,j,mix(q.get(i,j),r[2],.08+.68*a));
    }
  }
  l.gallery={cv:q.canvas(),x:middle,y:y-WORLD_UP-Y};
  // Контур проёма вырезан в неподвижной породе. Ближний ряд
  // базальта и потоки кладутся поверх выреза последними.
  for(let x=u;x<=z;x++){
    const k=(x-middle)/191,h=133+rn(64*Math.sqrt(Math.max(0,1-k*k)));
    b.rect(x,y-h,1,h-8,0);
    b.rect(x,y-h-5,1,5,HOT_WALL.r[1]);
    if(x%21)b.rect(x,y-h-3,1,2,HOT_WALL.r[3]);
  }
}
function slagGalleryView(ex,eh,w,gy){
  const p=W.north?.gallery;
  if(!p||ex+w<3116)return;
  // Привязываем центр к середине зала, а обрез — к проёму.
  const x=rn(p.x-ex),k=.53;
  g.save();g.beginPath();g.rect(x-192,0,386,V.h);g.clip();
  const drift=rn(clamp((w/2-x)*(1-k),-210,210));
  g.drawImage(p.cv,x+drift-p.cv.width/2,rn(gy+p.y+eh*k));
  g.restore();
}
function slagHall(b,at,l){
  const y=at(3018),R=rng(6132),r=HOT_WALL.r,m=HOT_WALL.post;
  // Дальний склон. Широкая средняя часть оставлена под силуэт меча.
  b.rect(2924,y-200,LEVEL_W-2924,212,r[0]);
  for(let j=0;j<3;j++){
    if(j===2)slagGallery(b,y,l);
    let x=j===0?2895:2948;
    while(x<LEVEL_W){
      const w=R.int(27,65),v=x+rn(w/2);
      // От входной арки поднимается ступенчатый венец. На высокой
      // камере видны верхушки отдельных столбов и редкие просветы дыма.
      const crest=218+rn(97*smooth((v-2887)/245)+46*(vnoise(v/145,2,486)-.32)+37*hash2(v,17,109));
      const h=j===0?crest:j===1?R.int(78,159):R.int(30,77);
      slagCrag(b,v,y,w+4,h,true,R,r,j===1?1:0);
      x+=w;
    }
  }
  for(const [x,h,w] of HOT_WALL.leaks){
    const t=y-h;
    b.rect(x-w-2,t,2*w+5,h,r[0]);
    b.rect(x-w,t,w*2+1,h,r[4]);
    b.rect(x-w-1,t,2,Math.floor(h*.8),r[6]);
    b.rect(x+w,t+3,1,h-3,r[6]);
    b.poly([x-9,t,x-3,t-11,x+13,t-8,x+13,t-3,x+4,t+2,x-9,t+2],r[2]);
    b.rect(x-w-3,t-5,2*w+7,7,r[0]);b.rect(x-w-2,t-4,2*w+5,4,r[3]);
    b.rect(x-w-1,t-2,2*w+3,4,r[1]);b.rect(x-w,t,2*w+1,3,r[4]);
    b.line(x-w,t+3,x+w,t+3,r[6]);
  }
  // Кладка под ногами и чёрный жаровенный жёлоб.
  for(let i=2960;i<LEVEL_W;i+=25){
    b.rect(i,y-19,25,22,m[0]);b.rect(i+1,y-17,23,15,m[2]);
    b.rect(i,y-19,24,1,m[5]);
    for(let n=0;n<3;n++)b.rect(i+3+7*n,y-14,4,8,r[0]);
  }
  for(let i=0;i<58;i++){
    const u=R.int(2946,3669),t=y-R.int(0,8),n=R.int(3,14);
    b.poly([u-n,t+8,u-5,t-3,u+1,t-6,u+6,t-3,u+n,t+8],m[R.int(1,3)]);
    b.line(u-4,t-3,u+1,t-6,m[4]);
  }
  // Шлемы великанов подхватывают свод. На каждой плите есть
  // закладная скоба для цепи. Под крюком — место для замаха.
  const ledge=y-176;
  slagVault(b,3120,3501,ledge,171,69,37,19,true);
  for(const [x,f] of [[3120,1],[3501,-1]]){
    beardPost(b,x,y,40,164,x,{r:m,c:r,eye:SMELT.seam});
    b.rect(x-28,ledge-4,56,6,r[0]);b.rect(x-27,ledge-3,54,4,m[3]);
    b.rect(x-26,ledge-3,52,1,m[5]);
    for(const d of [-1,1]){
      const a=x+d*14;
      b.rect(a-2,ledge+1,5,8,m[1]);b.rect(a-1,ledge+1,3,7,m[4]);
      b.set(a,ledge+3,m[6]);b.line(x+d*20,ledge+8,x+d*14,ledge+13,m[4]);
    }
    b.rect(x-13,ledge+10,27,2,m[4]);b.rect(x-11,ledge+10,22,1,m[5]);
    const v=x+f*36,t=ledge+10;
    b.poly([x+f*10,ledge+1,x+f*18,t+8,x+f*43,t-4,x+f*43,t-9,x+f*15,ledge-1],r[0]);
    b.path([x+f*16,ledge+2,x+f*41,t-7,x+f*19,t+4],m[4],3);
    b.line(x+f*18,t+4,x+f*41,t-7,m[6]);
    linkUp(b,v,t-3,t+61);
    cramp(b,v-4,t-8,9,7);
    b.rect(v-4,t+58,9,9,r[0]);b.rect(v-2,t+59,5,5,m[5]);
    const hook=[v-1,t+64,v+f*3,t+76,v+f*8,t+76,v+f*11,t+70];
    b.path(hook,r[0],5);b.path(hook,m[4],3);
    b.path(hook.map((a,i)=>i%2?a-1:a+1),m[6]);
  }
  slagStorage(b,at,l);
  for(let i=0;i<4;i++){
    const x=2836+i*17,t=y-155-i*12;
    b.rect(x-9,t,128-i*17,14,r[1]);
    b.rect(x-9,t,128-i*17,4,r[4]);
  }
  slagVault(b,2920,3041,y-202,50,37,21,11);
  for(const x of [2920,3041]){
    facedPost(b,x,y+1,20,205,x,{r:m,lo:3,belts:[.31,.61,.82]});
    slagBand(b,x,y-15,28);
  }
  for(const x of [3568,3652])facedPost(b,x,y+1,27,178,x,{r:m,lo:3});
  inTone(SMELT.basalt,()=>{
    stepArch(b,3613,y+1,61,126,1352,{fill:()=>SMELT.basalt[0],t:13});
    zigBelt(b,3549,LEVEL_W,y-161,16,382,{lo:2});
  });
  b.rect(3551,y-187,118,12,r[0]);b.rect(3552,y-185,117,6,m[3]);
  b.rect(3556,y-187,109,1,m[5]);
  for(const x of [3568,3652])cramp(b,x-6,y-186,13,8);
  // Подвесы держатся на общей железной балке под сводом.
  b.rect(3579,y-96,69,6,SMELT.plate[0]);b.rect(3580,y-95,67,3,SMELT.plate[3]);
  b.rect(3580,y-95,67,1,SMELT.plate[5]);
  for(const x of [3582,3644])b.rect(x-1,y-94,3,2,SMELT.bronze[4]);
  for(const x of [3592,3634])shopLantern(b,l,x,y-91,21);
}
function slagStreams(X,Y,w){
  if(X(3038)>w)return;
  const t=G.ft;
  for(const [x,h,k] of HOT_WALL.leaks){
    const u=X(x),v=Y(0)-h+3;
    if(u< -k-27||u>w+k+27)continue;
    g.save();
    const cool=G.won.forge,f=G.inBoss&&G.foes.some(z=>z.saga==='surt'&&z.phase>1);
    const colors=cool?['#322939','#3c3240','#4b4d60','#726269']:['#792920','#b9441e','#ea7926','#ffb844'];
    g.globalAlpha=cool?.7:f?.84:.68;
    for(let i=-k+1;i<k;i+=2){
      const c=Math.abs(i)/k,j=i+k;
      const a=hash2(j,h,93),len=h-22;
      const speed=(.44+a*.26)*(cool?.25:1);
      const d=rn(len*((t*speed+a*2)%1));
      northPixel(u+i,v,2,len,colors[c<.3?1:0]);
      const n=1+rn(k*(1.9-a));
      northPixel(u+i,v+d,1,Math.min(len-d,n),colors[c<.42&&a<.73?3:2]);
      if(d+n>len)northPixel(u+i,v,1,d+n-len,colors[2]);
    }
    for(let i=0;i<9;i++){
      const n=(t*(.68+hash2(i,1,x))+.132*i)%1;
      const a=rn((i%2?1:-1)*n*(9+hash2(i,h,x)*13));
      g.globalAlpha=.73*(1-n);
      northPixel(u+a,Y(-20)-rn(n*(1-n)*75),2,2,colors[i%3+1]);
    }
    g.restore();
    if(!G.calm&&!cool){
      glowAt(g,u,v+24,44,'246,80,18',.14);
      glowAt(g,u,Y(-21),66,'255,71,29',.16+.036*Math.sin(x+t*6));
    }
  }
}
