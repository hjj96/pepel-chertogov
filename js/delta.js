'use strict';
/* Лестница мхов. Вода идёт от скалы до самого омута. У берега дно
   твёрдое. Зелёные островки за священной рощей держатся на корнях. */
const MOSS_ISLES=[[1062,1176,29],[1472,1609,38],[1984,2124,26],
  [2156,2360,31],[2493,2660,32],[2660,2972,22],[2972,3094,28],[3094,3278,24],[3278,3412,31]];
const MOSS_WALKS=[
  [812,933,18],[977,1098,18],[1144,1320,18],[1320,1419,18,24],[1453,1519,24],
  [1561,1781,24],[1829,1906,20,10],[1906,2016,10,16],[2088,2187,16,12],
  [2325,2380,12],[2430,2529,10],[3381,3557,14,16]
].map(([x0,x1,h,h1],i)=>({x0,x1,h,h1,id:'moss'+i,on:[]}));
const MOSS_MARKS=[[2717,2761],[2812,2866],[2921,2965],[3124,3177],[3228,3273]];
const MOSS_WICKS=[[2839,3],[3151,3]];
const MOSS_LAMPS=[[279,166],[655,82],[1083,88],[1376,86],[1786,89],[2017,82],[3368,81]];
function mossDepth(x){
  const h=heightAt(x);if(h< -1)return 0;
  const n=4*(vnoise(x/5,2,8)-.5);
  if(x<=884||x>=3500){
    const u=clamp(x<=884?(874-x)/193:(x-3507)/107,0,1);
    return h+4+Math.pow(u,1.55)*320+n+(vnoise(x/19,4,9)-.5)*15*u;
  }
  const bank=MOSS_ISLES.find(([a,z])=>x>a&&x<z);
  if(!bank)return h+3;
  const [a,z,d]=bank,v=Math.abs((x-a)/(z-a)*2-1);
  return h+3+d*Math.pow(1-Math.pow(v,2.8),.6)*(.8+.4*vnoise(x/23,1,7))+n*(1-v);
}
function mossTreads(B,f,Y,FY,x0,x1,n){
  const r=HUE.rock,w=PLANKC;
  // Верхний камень выступает над подступёнком. На кромке
  // оставляем мох только в углах кладки.
  for(let i=0;i<n;i++){
    const a=rn(lerp(x0,x1,i/n)),z=rn(lerp(x0,x1,(i+1)/n)),y=FY(rn((a+z)/2))-1;
    const d=9+hash2(i,12,513)*5;
    for(let x=a;x<z;x++)for(let j=5;j<d;j++){
      if(j>d-3&&vnoise(x/5,j/6,15)<.36)continue;
      const e=x===a||x===z-1;
      f.set(x,y+j,r[e||j>d-3?1:vnoise(x/6,j/5,353)>.56?4:3]);
    }
    f.rect(a-1,y+1,z-a+2,4,r[2]);
    f.rect(a-1,y,z-a+2,3,r[5]);f.rect(a,y,z-a,1,r[6]);
    f.rect(a+1,y+4,2,4,r[2]);
    if(i%3!==1)f.rect(z-3,y+1,3,2,MIRE.moss[4]);
  }
  const pts=[];
  for(let i=0;i<=3;i++){
    const x=rn(lerp(x0+3,x1-4,i/3)),y=Y(x);
    B.rect(x-3,y-31,6,36,(xx,yy)=>w[yy===y-31?7:xx<x-1?2:xx>x?5:3]);
    B.rect(x-3,y-30,6,1,w[2]);pts.push([x,y-24]);
  }
  for(const [i,[x,y]] of pts.entries()){
    if(i>0){
      const [u,v]=pts[i-1];
      B.line(u,v+1,x,y+1,w[0],4);B.line(u,v,x,y,w[3],3);B.line(u,v-1,x,y-1,w[6]);
      raftCord(B,u,v+9,x,y+9,4);
    }
    B.rect(x-5,y-8,11,3,w[1]);B.rect(x-4,y-9,9,3,w[5]);
    B.rect(x-3,y-9,7,1,w[7]);
    for(let j=0;j<6;j++)B.rect(x-4,y-2+j,9,1,w[j%2?3:5]);
  }
}
function mossWood(A,B,Y){
  const U=WORLD_UP;
  backPine(24,355,505);backPine(123,316,506);backPine(254,310,507);backPine(381,272,508);
  backPine(493,238,509);backPine(648,208,510);pineAt(715,133,511);
  for(const [x,w,k,s] of [[-8,68,1,1],[144,38,-1,2],[263,32,1,3],[471,47,-1,4],[601,28,1,5]]){
    northernPine(B,x,Y(x)+2,w,0,9512+s,{moss:.6,stubs:4,roots:[[1,29,25],[-1,39,26]],
      boughs:[[105+s*6,k,47],[151,-k,65,'front'],[190,k,72,'front'],[239,-k,70],[285,k,89,'front'],[343,-k,79]]});
  }
  tree(394,157,411,{kind:'birch',r:HUE.olive,lean:.06});
  tree(741,101,412,{kind:'dead',lean:.15});
  rstone(B,106,Y(106)+2,25,48,341,{runes:RUNES});
  fallenGiant(B,450,557,U-83,Y(548)+3,7776);
  for(const [i,x] of [19,78,173,244,418,443,640,712,842,1086,1165,2016,2178,2536,2630,2998,3055,3302,3408,3640].entries()){
    const H=9+rn(hash2(i,x,86)*11);
    boulderOf(B,x,Y(x)+4,H*1.9,H,1362+i,{moss:.74});
    if(i%3!==1)fernArt(B,x-10,Y(x-10)+1,13+i%5,365+i);
  }
  for(const x of [165,430,577,723,817,1152,2238,2563,3070,3359,3610])capsArt(B,x,Y(x)+1,3,x);
  // Промоина. Лицо идола видно с правого края разбитого мостка.
  for(const [x,y,w,h] of [[834,7,138,63],[879,3,118,92],[971,4,111,58],[898,61,97,54],
      [941,39,64,43],[842,74,68,42],[971,62,70,43],[919,91,92,46],[957,87,72,43]]){
    boulderOf(B,x,U-y,w,h,x*5+12,{moss:.77});
  }
  hulk(B,821,Y(821),21,150,912,{stubs:4,beards:6,slope:.6});
  bogIdol(B,{x:955,H:63,lean:-.015,k:.82,cap:1,seed:8902},U+2);
  for(const [x,y,w,h] of [[876,44,55,34],[1001,22,44,32],[858,1,64,42],[919,0,47,38],[991,0,55,26],[952,124,71,18]]){
    boulderOf(B,x,U-y,w,h,x+25,{moss:.72});
  }
  for(const x of [903,921,977])fernArt(B,x,U-127,13+x%5,x);
  for(const x of [902,929,977,988]){
    const y=U-127, R=rng(x);
    for(let j=0;j<6;j++){
      const a=x+R.int(-11,5),h=R.int(6,27);
      for(let d=0;d<h;d++)B.rect(a+Math.sin(d*.31),y+d,d<h-3?2:1,1,MIRE.moss[R.int(2,5)]);
    }
  }
  for(const x of [856,896,1017,1076])reedClump(A,x,U+FARY,23,37,x);
}
function mossEnds(A,B,Y){
  const U=WORLD_UP;
  for(const [x,h,s] of [[2194,212,1],[2343,250,2],[2460,245,3],[2556,227,4],[2641,244,5],
      [2952,183,6],[3044,278,7],[3130,216,8],[3272,219,9]]){
    deadFir(A,x,U+FARY,h,514+s,{r:MIRE.bark,lean:(s%3-1)*.056});
  }
  tree(2090,173,61,{kind:'birch',r:HUE.olive,lean:.06});
  tree(3024,104,62,{kind:'dead',lean:-.12});
  for(const x of [1991,2118,2262,2366,2476,2654,2685,2984,3076,3261,3378,3500])withy(B,x,Y(x),35+x%13,x);
  for(const [x,h,s,stubs] of [[2683,91,5,1],[2789,128,6,5],[3085,127,7,6],[3282,157,8,2]]){
    hulk(B,x,Y(x),20+s,h,321+s,{slope:s%2?.28:-.3,stubs,beards:7,hole:s===6||s===8?84:0});
  }
  for(const [x,h] of [[2677,48],[2740,38],[2819,43],[2922,34],[2980,56],[3088,42],[3158,33],[3227,62],[3295,45]])
    reedClump(A,x,U+FARY,52,h,x+555);
  // Два утопленника над обманной гатью. Обломки венчают голый
  // ствол, верхние сучья остались далеко от пути рыцаря.
  for(const [x,w,h,seed,d] of [[2983,35,327,514,-1],[3227,28,364,454,1]]){
    const y=Y(x)-h;
    hulk(B,x,Y(x),w,h,seed,{moss:.45,slope:d*.52,stubs:d<0?1:6,beards:0,hole:d===1?136:0});
    // На высоте ствол уже, лишайник растёт от самой кромки коры.
    const R=rng(seed+5),li=ramp('#3a4232 #56614a #7b8768');
    for(let i=0;i<11;i++){
      const v=Y(x)-R.range(h*.3,h*.9),s=R()<.5?-1:1;
      let u=x+rn(s*w*.42);
      while(u!==x&&!B.get(u,v))u-=s;
      for(let e=0;e<5;e++)for(let j=0,l=R.range(6,18);j<l;j++)
        B.set(u+s*e*.8,v+j,li[j<2?2:j<l*.6?1:0]);
    }
    timber(B,[
      bough([[x,y+69,8],[x+d*18,y+47,6],[x+d*36,y+41,4],[x+d*41,y+21,3],[x+d*57,y-10,1]]),
      bough([[x+d*38,y+34,3],[x+d*53,y+29,2],[x+d*74,y+12,1]]),
      bough([[x,y+132,10],[x-d*31,y+80,7],[x-d*58,y+57,4],[x-d*62,y+47,1]]),
      bough([[x-d*41,y+72,4],[x-d*63,y+68,2],[x-d*83,y+75,1]])
    ],MIRE.bark.slice(1),seed,{moss:(u,v,a)=>a<2&&vnoise(u/6,v/4,x)>.43&&MIRE.moss[3]});
    for(const [i,j,z] of [[22,45,19],[38,39,23],[-57,68,31],[-49,69,26]]){
      const u=x+d*i,v=y+j;
      for(let k=0;k<z;k++)B.rect(u+rn(Math.sin(k/6)),v+k,k<7?2:1,1,MIRE.moss[k<5?3:k<z-7?2:1]);
    }
  }
  for(const x of [2670,3048,3104]){
    skullPole(B,x,Y(x),35,x);
    for(const d of [5,8])B.rect(x+d,Y(x)-26,1,3,RAFT_NET[2]);
  }
  // У сходней оставляем просвет под клювом ладьи. Прежняя дальняя
  // ель уходила с берега в воду при сдвиге камеры, ближняя дублировала ствол.
  tree(3554,183,628,{kind:'birch',r:HUE.olive,lean:.11,haze:.24});
  fernArt(B,3628,Y(3628),17,623);
  northernPine(B,3651,Y(3651)+3,57,0,840,{lean:-.007,moss:.55,roots:[[-1,47,31]],boughs:[[126,-1,83,'front'],[178,-1,76],[238,-1,104,'front']]});
}
// Низкий берег на той стороне протоки. Тень под сваями и отражение
// должны двигаться с домом, а не с ближним плотом под ногами героя.
function mossInlets(b,base,t,seed){
  const tone=pal=>pal.map(c=>mix(c,MIRE.haze,t));
  const r=tone(ramp('#161e20 #222b28 #374136 #4d5540 #68704e #978768 #deb06d')),
    firs=tone(WOODS.needle),R=rng(seed+852);
  function bank(x,w){
    for(let i=-w;i<=w;i++){
      const n=1-(i/w)**2,h=rn(n*(6+9*vnoise(i/17,3,x)));
      b.rect(x+i,base-h,1,h+1,r[1]);b.rect(x+i,base-h,1,1,r[4]);
      if(h>1&&R()<.25)b.rect(x+i,base-h-R.int(0,4),1,4,r[3]);
    }
  }
  function piles(x,z,y){
    for(let i=x+3;i<z;i+=24){
      b.rect(i-2,y-5,5,base-y+6,r[0]);b.rect(i+1,y-4,1,base-y+3,r[3]);
      b.rect(i-3,y-5,7,2,r[4]);
      if(i+23<z)b.line(i,y+17,i+19,y,r[1],3);
    }
    b.rect(x,y,z-x,5,r[1]);b.rect(x,y,z-x,1,r[4]);
  }
  function weir(x,y){
    // Торец сушильни, за ним открытые козлы для сетей.
    piles(x-86,x+72,y);
    b.rect(x-31,y-27,65,27,r[1]);
    b.rect(x-23,y-21,17,21,r[0]);b.rect(x+10,y-19,13,9,r[0]);
    b.rect(x+11,y-18,11,7,r[5]);b.rect(x+16,y-18,1,7,r[1]);
    b.poly([x-41,y-25,x-16,y-51,x+12,y-51,x+41,y-25],r[0]);
    b.poly([x-13,y-49,x+11,y-49,x+37,y-27,x+10,y-27],r[2]);
    for(let j=0;j<3;j++)b.line(x-12+8*j,y-49,x+11+8*j,y-27,r[3]);
    b.path([x-40,y-26,x-16,y-51,x+12,y-51,x+41,y-26],r[4],2);
    b.line(x-33,y-26,x-16,y-44,r[2],3);b.line(x-16,y-44,x+3,y-26,r[2],3);
    for(const i of [-79,-38])b.rect(x+i-1,y-25,3,25,r[0]);
    b.poly([x-78,y-22,x-60,y-17,x-39,y-21,x-44,y-13,x-61,y-5,x-75,y-9],r[2]);
    b.path([x-79,y-23,x-61,y-18,x-38,y-22],r[0],2);
    for(let i=0;i<5;i++)b.rect(x-77+i*9,y-22+rn(Math.sin(i*.8)*4),2,2,r[4]);
  }
  if(t>.3){
    for(const [x,w,k] of [[342,70,102],[579,57,79],[884,68,124],[1234,80,108]]){
      bank(x,w);
      for(const d of [1,-1,0])fir(b,x+d*25,base-3,k*(d?R.range(.48,.83):1),x+21*d,{r:firs,bark:r,wide:.245,k:3});
    }
  }else{
    bank(940,61);bank(1234,52);bank(1938,48);
    fir(b,934,base-2,156,813,{r:firs,bark:r,wide:.27,k:2});
    fir(b,961,base-1,102,815,{r:firs,bark:r,wide:.24,k:2});
    weir(1017,base-24);
    // В глубине осталась одна сорванная прядь моста. Доски уходят
    // прямо в воду, а следующие сваи обломаны на разной высоте.
    const x=1851,y=base-27;
    piles(x+48,x+119,y);
    b.line(x-7,base+1,x+49,y+2,r[0],5);
    for(let i=-5;i<49;i+=7)b.line(x+i,base-rn((i+5)*.49),x+i+5,base-rn((i+10)*.49),r[3],2);
    for(const [i,h] of [[-60,47],[-23,13],[15,26],[51,61],[113,39]])b.rect(x+i-2,base-h,5,h+1,r[1]);
    b.path([x-60,base-42,x-45,base-23,x-23,base-8],r[2],2);
    b.path([x+51,base-55,x+78,base-40,x+113,base-34],r[2],2);
    fir(b,x+91,base-3,121,819,{r:firs,bark:r,wide:.26,k:3});
  }
  // Передний край воды отрезает все выступающие концы столбов.
  const h=b.h-base;
  b.blit(stillWater(b.w,h,0,[{b,up:base,ax:0,m:.43}],
    {r:MIRE.water.map(c=>mix(c,MIRE.haze,t*.8)),seed:seed+20,k0:7.4,k1:3.4,span:h,sq:1.1}),0,base);
}
async function buildMoss(step){
  const W={},U=WORLD_UP, Y=x=>U-rn(heightAt(x)),FY=x=>FRONT_UP-rn(heightAt(x));
  const sky=ramp('#1c2429 #243032 #31413d #47554d #53695a #6b826e #869575 #abb288');
  northernSky(W,56,sky,ramp('#2b3839 #3f4d4a #5a685c #7b8670'),1.7);
  await step(.1);
  const woods=[
    ['far',910,330,296,.72,[9,19],80,16,[97,210],.5,.58,1.95],
    ['near',1240,420,372,.53,[23,57],119,14,[109,261],.76,.36,1.7],
    ['hill',1820,440,390,.39,[50,109],183,15,[135,305],.97,.23,1.47],
    ['mid',2860,460,414,.25,[110,201],233,13,[144,345],1.2,.19,1.25]
  ];
  for(const [j,[name,w,h,base,t,span,pw,hill,th,rs,live,soft]] of woods.entries()){
    const gap=x=>j===2?x>570&&x<700:j===3&&(x>601&&x<778||x>997&&x<1370||x>1797&&x<1943);
    const b=mireRow(w,h,base,129+j,{t,step:span,pw,hill,th,reeds:.03,rs,live,m:.43,gap});
    if(j>=2)mossInlets(b,base,t,129+j);
    W[name]=soften(b.canvas(),soft);W[name].base=base;await step(.17+j*.1);
  }
  const A=new Buf(LEVEL_W,U+100),B=new Buf(LEVEL_W,U+100),f=new Buf(LEVEL_W,FRONT_H);
  farShore(A,U+FARY,[[1130,1960],[2740,2880],[3098,3272]]);
  mossWood(A,B,Y);mossEnds(A,B,Y);
  raftHomes(A,B,Y);mossBoughs(A,B,Y);await step(.58);
  const wd=MIRE.water;
  A.blit(stillWater(LEVEL_W,36,FARY,[{b:A,up:U,ax:FARY,m:.5}],
    {r:wd,seed:86,k0:7.2,k1:4,shore:FARY,span:60,sq:1.1}),0,U+FARY);
  for(const q of MOSS_WALKS)mossPiles(B,q,U,false,58);
  for(const a of LADDERS)ladderIn(B,a.x,U-a.h0,U-a.h1,PLANKC);
  for(const [x,h] of MOSS_LAMPS)raftLamp(B,x,h);
  sphagnum(B,0,859,Y,28);for(const [a,z] of MOSS_ISLES)sphagnum(B,a,z,Y,a);
  sphagnum(B,3521,LEVEL_W,Y,54);
  for(const p of PITS)mireBack(B,p,Y);
  calm(B);perch(B,Y);await step(.66);
  const B2=new Buf(B.w,B.h);B2.d.set(B.d);B2.blit(MOSS_SHED.buf,1140,U-73);
  for(const q of MOSS_WALKS)for(let x=q.x0;x<q.x1;x++)
    B2.rect(x,U-rn(walkBase(q,x)),1,7,PLANKC[x%PLANKW?3:1]);
  W.water=stillWater(LEVEL_W,FRONT_H-FRONT_UP+8,0,[{b:A,up:U,ax:FARY,m:.46},{b:B2,up:U,ax:-3,m:.62}],
    {r:wd,seed:87,k0:5.2,k1:.6,shore:FARY,span:250,sq:1.05}).canvas();
  await step(.78);
  frontMire(f,FY,mossDepth);
  const Q=new Buf(881,FRONT_H);frontWoods(Q,0,866,FY,[150,320]);
  for(let x=0;x<858;x++)for(let y=FY(x)-5,d=mossDepth(x)-8;y<FRONT_H&&y<FY(x)+d;y++)if(Q.get(x,y))f.set(x,y,Q.get(x,y));
  mossTreads(B,f,Y,FY,297,424,10);mossTreads(B,f,Y,FY,560,659,7);
  A.blit(B,0,0);W.back=A.canvas();
  for(const p of PITS)mireFront(f,p,FY);
  for(const q of MOSS_WALKS)mossPiles(f,q,FRONT_UP,true,5);
  nearWater(f,FRONT_UP,mossDepth);W.front=calm(f).canvas();await step(.9);
  darkGrass(W);W.dark2=W.dark;W.fog=mistArt();foreReeds();
  SPR.glade=SPR.glade||gladeLight('#dfe8b8');if(!fallArt)buildFall();
  return W;
}


// Угли из кошеля героя остаются в клюве вора, даже когда
// он улетает в тень. Добычу по-прежнему возвращает сам Corbie.
class MossRaven extends Corbie{
  tone(b){
    if(this.bag&&!this.dead&&this.tip){
      const x=rn(this.tip[0])-1,y=rn(this.tip[1])+1;
      b.ellipse(x,y,3,2.4,C.ember[0]);b.rect(x-1,y-1,3,3,C.ember[1]);
      b.set(x,y,C.ember[2]);b.set(x+1,y-1,C.ember[2]);
    }
    super.tone(b);
  }
  update(dt){
    const bag=this.bag||0;
    super.update(dt);
    if(this.bag>bag){
      this.cool=Math.max(this.cool,2.42);
      snd('caw',this.x,.59);
    }
  }
}
class MossWisp extends Wisp{
  set(s){
    this.spentDart=s==='chase'&&this.state==='dart';
    super.set(s);
  }
  update(dt){
    super.update(dt);
    if(this.spentDart&&this.t<.7){
      // Проскочил мимо. Вместо исчезновения провисает на
      // цепочке и медленно надувается до обычных размеров.
      const k=smooth(this.t/.16)*(1-smooth((this.t-.29)/.41));
      this.wide-=k*.68;this.vy+=k*dt*144;
    }
  }
}
class MossGrabber extends Bog{
  trim(p,s){
    if(s!=='atk'||this.atk!==BG.grab||this.done||this.t<=BG.grab.to)return;
    const k=smooth((this.t-.88)/.16)*(1-smooth((this.t-1.11)/.34));
    p.ln+=k*8;p.hy+=k*3;p.nod+=k*26;p.jaw+=k*.57;
    p.ax=lerp(p.ax,9,k);p.ay=lerp(p.ay,10,k);p.bx=lerp(p.bx,6,k);p.by=lerp(p.by,11,k);
  }
  attackTick(a){
    super.attackTick(a);
    if(a===BG.grab&&!this.done&&this.t>=1.02&&!this.scooped){
      this.scooped=true;FX.splash(this.x+this.face*24);snd('plash',this.x,.6);
    }
  }
  start(a){this.scooped=false;super.start(a);}
}
class MossMourner extends Wail{
  trim(p,s){
    if(s!=='scream'||this.bit||this.t<1.5)return;
    // От последнего кольца герой ушёл. Прячет лицо в ладонях.
    const k=Math.sin(Math.PI*smooth((this.t-1.5)/.5));
    p.nod+=27*k;p.ln+=k*6;p.lid=1-k;p.jaw*=1-k;
    p.ax=lerp(p.ax,8,k);p.ay=lerp(p.ay,0,k);p.bx=lerp(p.bx,7,k);p.by=lerp(p.by,-2,k);
  }
}
NORTH_KINDS.mud=MossGrabber;
NORTH_KINDS.shade=MossMourner;
function mossSpawn(){
  const foes=sagaSpawn('delta'),s=northR();
  RIPPLES.length=0;MUD.bub.length=0;P.mud=0;P.wasWet=false;
  for(const q of MOSS_WALKS)q.on.length=0;
  MOSS_SHED.k=0;
  const foe=(k,x,o={})=>{const f=sagaFoe(k,x,o);foes.push(f);return f;};
  foe('wolf',490);foe('spear',742);foes.push(new MossRaven(836,{high:69}));
  foe('mud',1023);foe('bow',1161,{ledge:ledge('delta-deck1'),sight:166});
  foe('mud',1419,{sight:65});foe('mud',1860,{sight:85});
  foe('guard',2237,{sight:134});foe('shade',2346);
  foe('bow',2456,{ledge:ledge('delta-deck3')});foe('mud',2483);
  foe('mirror',2608,{sight:169});foes.push(new MossWisp(2746));
  foe('mud',2797);
  foe('mud',3082);
  s.singers=[foe('seer',2987,{title:'Сейдкона'}),foe('seer',3196,{title:'Сейдкона'})];
  reedInit(s);
  return foes;
}
function mossBack(X,Y,w,dt,SX,SY){
  const s=northR();if(!s)return;
  if(X(952)>-75&&X(952)<w+70){
    const v=Y(-133),b=Y(-1);
    waterStrip(X(921),v+1,b,26,106,.57);
    waterStrip(X(967),v,b,22,121,.71);
    if(s.mouth<1)waterStrip(X(942),v+1,b,26,142,.84*(1-s.mouth));
    if(s.mouth){for(const x of [951,959]){northPixel(X(x)-1,Y(-64),3,2,'#e1ffac');addLight(x,-64,21,'#c7e9ad',.71,.29);}}
    foam(X(950),b,36,42,16);
  }
  if(X(1699)>-91&&X(1699)<w+80)smokeAt(X,Y,1699,-121,11,96,.31);
  drawWalks(X,Y,w,MOSS_WALKS);reedDraw(s,X,Y,w);
  for(const [i,[x,h]] of MOSS_LAMPS.entries())if(X(x)>-86&&X(x)<w+90){
    fireWax.put(X(x),Y(-h)+5,i/14,.75);
    addLight(x,2-h,59,'#ffb45a',.6+.06*Math.sin(G.t*6+x),.25);
  }
  // Передняя стена сетного сарая со своим окном тает при входе.
  const inside=smooth(MOSS_SHED.k||0);
  for(const [x,h,k] of [[1190,46,1-inside],[1266,54,inside],[1189,105,1],[1690,53,1]])if(k&&X(x)>-86&&X(x)<w+90){
    addLight(x,-h,59,'#ffb45a',k*(.6+.06*Math.sin(G.t*6+x)),.25);
  }
  sagaBehind(X,Y,w,dt,SX,SY);
}
function mossMid(X,Y,w,dt,SX,SY){
  drawHomes(X,Y,w);
  const y=Y(0);
  drawMire(X,Y,w);mirrorOf(P,SX,SY,y);
  for(const f of G.foes)if(X(f.x)>-60&&X(f.x)<w+60&&!f.apart)mirrorOf(f,SX,SY,y,.44);
  for(const f of northFires('delta'))if(G.fires[f.i]&&Math.abs(X(f.x)-w/2)<w/2+56)glowPath(X,Y,f.x,'#ffb45a',.9,{w:9,n:18});
  drawRipples(X,Y,w,dt);drawGlints(X,Y,w,x=>wetAt(clamp(x|0,0,LEVEL_W-1)),{L:133});
}
(function mossGround(){
  const d=LANDS.delta,T=d.tables,old=LANDS.bog;
  for(const [i,q] of MOSS_WALKS.entries()){
    const l=walkLedge(q),next=MOSS_WALKS[i+1];
    if(next&&q.x1===next.x0){
      q.joint=next.joint=q.x1;
      // Обе границы уступов открыты. Включаем ось сваи в левый пролёт.
      l.x1+=.5;
    }
    T.LEDGES.push(l);
  }
  T.PITS=MOSS_MARKS.map(([x0,x1],i)=>({id:'moss-mud'+i,x0,x1,mire:true,deep:60}));
  const air=(i,x)=>({...old.tables.AIR[i],x});
  Object.assign(T,{
    AIR:[air(0,0),air(1,556),air(2,980),air(5,1170),air(6,1530),air(0,1820),air(3,2222),
      air(4,2650),air(7,2944),air(7,3200),air(1,3440),air(0,3650)],
    MISTS:[[489,884,9,38,.44,-6,77],[919,1121,4,38,.4,7,60],[1324,2033,1,35,.44,-7,109],
      [2201,2610,1,43,.48,-6,90],[2706,3316,0,50,.67,7,73],[3409,3660,6,36,.48,6,93]],
    SHAFTS:[[210,.76,90,'glade'],[444,.7,72,'glade'],[805,.63,22,'glade'],[1166,.67,47,'glade'],[1634,.72,22,'glade'],
      [2000,.74,12,'glade'],[2250,.66,30,'glade'],[3043,.26,7,'glade'],[3364,.62,14,'glade']],
    FORE:[[72,'fern',0],[534,'fern',1],[870,'reed',0],[1055,'reed',1],[1461,'reed',0],
      [2196,'reed',0],[2478,'reed',1],[2747,'reed',0],[3055,'reed',0],[3294,'reed',1],[3524,'reed',1]],
    GLOWS:[],RAVENS:[[81,116],[533,84],[1347,124],[2789,128],[3597,64]],
    FLIES:Array.from({length:34},(_,i)=>({x:[783,2248,2687,2974][i%4]+hash2(i,1,30)*351,h:8+hash2(i,2,31)*61,
      a:.36+hash2(i,3,35)*.56,b:1+hash2(i,4,35),p:hash2(i,5,39)*8,dx:0,dy:0}))
  });
  const a={id:'delta',tables:T};
  belowThings(a,0,'puff:539,682,2308,2573,3570 jar:774 sack:800 bones:2198,3024');
  belowThings(a,18,'sack:1250 jar:1279');
  belowThings(a,24,'jar:1732');
  belowThings(a,76,'hangFish:1327');
  belowThings(a,16,'barrel:2081');
  Object.assign(d.nums,{WORLD_UP:550,FRONT_UP:212,FRONT_H:488,surfaceAt:()=> 'grass'});
  Object.assign(d,{...MIREHOOKS,lays:old.lays,indoor:false,water:[820,3562],rays:[219,644,1242,1835,2942],
    sun:[.7,3000],hush:()=>.5,dusk:()=>0,dark:()=>0,fall:x=>x<721?WOODFALL:null,gold:NONE,dust:NONE,
    build:buildMoss,spawn:mossSpawn,sow:old.sow,after:null,far:null,
    back:mossBack,mid:mossMid,
    // В деревне ведём взгляд вдоль мостков. Дно под ними на три
    // десятка клеток ниже. В воде мягко возвращаемся к высоте дна.
    cameraFloor(){
      const x=P.x,floor=heightAt(x);
      if(x<=970||x>=1830)return floor;
      const deck=lerp(18,24,smooth((x-1320)/99));
      const w=smooth((x-970)/140)*smooth((1830-x)/92)*smooth((8-P.y)/20);
      return lerp(floor,deck,w);
    },
    focusHeight(){
      // Оставляем место под ногами. У травницы над коньком должна
      // помещаться и полная полоска здоровья на узком экране.
      const room=Math.max(0,V.h-V.gy-32);
      const loft=smooth((224-Math.abs(P.x-1208))/120)*clamp(168-V.gy,0,room);
      const hut=smooth((216-Math.abs(P.x-1668))/127)*clamp(157-V.gy,0,room);
      return Math.max(loft,hut)*smooth((8-P.y)/20);
    },
    front(X,Y,w,dt,SX,SY,show,vis){drawMud(X,Y,w);drawFloes(SX,SY);reedFront(northR(),X,Y,w);sagaFront(X,Y,w,dt,SX,SY,show,vis);},
    upd(dt){fireWax.step(dt);updMire(dt,MOSS_WALKS);updMud(dt);stepHomes(dt);sagaUpdate(dt);reedTick(northR(),dt);},
    broke:reedBroke,
    smite(x0,x1,y1,w,o,y0,dir,seen){
      return sagaSmite(x0,x1,y1,w,o,y0,dir,seen)+reedSword(northR(),x0,x1,y0,y1,w,o,dir,seen);
    },
    prompt:()=>reedPrompt(northR())||sagaPrompt()
  });
})();
