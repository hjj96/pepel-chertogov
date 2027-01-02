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
/* Лавопад. Лента вязкой лавы в один оборот: края с наплывами, на них тёмная корка, середина светлее.
   core — быстрая жила посередине. Накал m: 0 — дремлет под коркой, 1 — разгорелась, 2 — остыла после победы. */
const LAVATILE={};
function lavaTile(k,core,m){
  const id=k*8+m*2+(core?1:0),cool=m===2;
  if(LAVATILE[id])return LAVATILE[id];
  const w=k*2+9,h=192,b=new Buf(w,h),mid=(w-1)/2;
  const pal=(['#1d0e12 #341215 #541a14 #792613 #9c3a14 #bd5519 #da7a2a #f2a948','#291013 #4a1613 #742213 #a03615 #c9531a #e77e29 #f9ad4b #ffdb92','#1c171f #241d27 #2d2530 #382e38 #443741 #51424a #5f4d54 #6b5860'][m]).split(' ').map(hex);
  /* шум, который сходится сам с собой по высоте ленты */
  const n=(x,y,per,z)=>{const a=Math.floor(x),c=Math.floor(y),u=smooth(x-a),v=smooth(y-c),q=(i,j)=>hash2(i,((j%per)+per)%per,z);return lerp(lerp(q(a,c),q(a+1,c),u),lerp(q(a,c+1),q(a+1,c+1),u),v);};
  for(let y=0;y<h;y++){
    const l=k*(.8+.3*n(0,y/16,12,k+5))*(core?.5:1),r=k*(.8+.3*n(9,y/16,12,k+6))*(core?.5:1);
    for(let x=0;x<w;x++){
      const d=x-mid,e=Math.abs(d)/(d<0?l:r);
      if(e>1)continue;
      if(core){
        const f=n(x/1.5+.5,y/24,8,k+31)*.75+n(x/1.1,y/12,16,k+32)*.25;
        if(f>.56+e*.2)b.set(x,y,pal[f>.72+e*.12?(cool?5:7):cool?4:6]);
        continue;
      }
      /* плиты корки держатся у краёв, между ними светится разлом */
      const c=n(x/3.2,y/12,16,k+11)*.62+n(x/1.7,y/6,32,k+12)*.38,v=1-e*e;
      const crust=c<(m===1?.36:.44)+.3*e*e,heat=crust?.16+.18*v:.3+.5*v+.3*(c-.5);
      b.set(x,y,pal[clamp(rn(heat*(cool?6:7)),e>.86?0:1,cool?6:6)]);
    }
  }
  return LAVATILE[id]=b.canvas();
}
/* y0 — кромка, y1 — подножие, k — половина ширины, v — скорость; cut — где струю перехватили, [y, сила] */
function lavaRun(u,y0,y1,k,t,o={}){
  const w=k*2+9,x=rn(u)-(w>>1),low=o.cut?Math.min(y1,o.cut[0]):y1;
  /* сдвиг целый: с дробным остаток мог стать меньше точности числа, и цикл не кончался */
  const run=(cv,v,a,b,ww=w,sx=0)=>{const q=Math.floor(((t*v)%192+192)%192);for(let y=a;y<b;){const s=((y-a-q)%192+192)%192,n=Math.min(192-s,b-y);g.drawImage(cv,sx,s,ww,n,x+sx,y,ww,n);y+=n;}};
  const two=(a,b)=>{const q=o.hot||0;if(q<1){run(lavaTile(k,false,0),31,a,b);if(!o.cut||a===y0)run(lavaTile(k,true,0),58,a,b);}if(q>0){g.globalAlpha=q;run(lavaTile(k,false,1),31,a,b);if(!o.cut||a===y0)run(lavaTile(k,true,1),58,a,b);g.globalAlpha=1;}};
  if(o.cold<1)two(y0,low);
  if(o.cold>0){g.globalAlpha=o.cold;run(lavaTile(k,false,2),31,y0,y1);run(lavaTile(k,true,2),58,y0,y1);g.globalAlpha=1;return;}
  if(low<y1){ /* под чужим клинком остаются две тонкие струйки по краям */
    const q=Math.max(1,rn((k+1)*(1-o.cut[1]*.72)));g.save();g.beginPath();g.rect(x,low,q+3,y1-low);g.rect(x+w-q-3,low,q+3,y1-low);g.clip();two(low,y1);g.restore();
  }
}
function slagStreams(X,Y,w){
  if(X(3038)>w)return;
  /* после победы лава стынет на глазах; кто зайдёт позже, увидит уже камень */
  const s=northR(),cold=G.won.forge?s.lavaCold??1:0,cool=cold>=1,t=s.flowT||0,f=G.inBoss&&G.foes.find(z=>z.saga==='surt'),hot=s.lava||0;
  for(const [x,h,k] of HOT_WALL.leaks){
    const u=rn(X(x)),v=rn(Y(0)-h+3),e=rn(Y(-19));
    if(u< -k-40||u>w+k+40)continue;
    const cut=f&&f.flow>.05&&f.dip===x?[rn(Y(0)-69),f.flow]:null;
    lavaRun(u,v,e,k,t,{cold,cut,hot});
    const c=cold>.5?['#2d2530','#443741','#51424a']:hot>.5?['#742213','#c9531a','#f9ad4b']:['#541a14','#9c3a14','#da7a2a'];
    /* кромка: лава переваливает через порог щели */
    g.fillStyle=c[0];g.fillRect(u-k-1,v-1,k*2+3,3);g.fillStyle=c[1];g.fillRect(u-k,v-1,k*2+1,2);g.fillStyle=c[2];g.fillRect(u-rn(k*.6),v-1,rn(k*1.2)+1,1);
    /* подножие кипит: бугор, кольца и брызги, ниже — парапет */
    const r=k+6;
    for(let i=-r;i<=r;i++){
      const a=1-(i/r)**2,n=cool?.4:.5+.5*Math.sin(t*3.1+i*.9+x)*Math.sin(t*1.9-i*.5),y=rn(a*(3+n*3));
      if(y<1)continue;
      g.fillStyle=c[0];g.fillRect(u+i,e-y,1,y);if(a>.2){g.fillStyle=c[1];g.fillRect(u+i,e-y+1,1,Math.max(1,y-1));}if(a>.45&&n>.42){g.fillStyle=c[2];g.fillRect(u+i,e-y+1,1,1);}
    }
    if(cool)continue;
    for(let i=0;i<7;i++){
      const a=hash2(i,rn(x),17),n=(t*(.7+.5*a)+i*.37)%1,s=i%2?1:-1,p=rn(s*n*(k+5+a*11)),q=rn(n*(1-n)*(34+a*40));
      if(n>.86)continue;
      g.fillStyle=n<.4?c[2]:c[1];g.fillRect(u+p,e-3-q,n<.3?2:1,n<.55?2:1);
    }
    const z=.5+.5*Math.sin(x+t*2.3);
    glowAt(g,u,rn(lerp(v,e,.34)),40+k*3,'238,84,24',(.09+.08*hot)*(1-cold));glowAt(g,u,e-8,52+k*3,'255,104,34',(.13+.03*z+.12*hot)*(1-cold));
  }
}
