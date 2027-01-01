'use strict';
/* Два берега. Осенью вода до колена. Справа видны красные щиты
   конунга, слева синие щиты двора. Течение уносит щепу влево. */
const FORD={
  horn:258, camp:312, left:337, right:652, marsh:695, bridge:800,
  water:ramp('#0b1118 #121d25 #1a2a32 #283c44 #3a555e #556d70 #798b88 #abb09b #d5cca9'),
  pale:ramp('#36343a #414047 #4a474b #595152 #655a56 #7e695b #967862 #b89472'),
  blue:ramp('#0d1118 #151d25 #273441 #364958 #4b6269 #698087 #8a9c9b #bdc5b0'),
  red:ramp('#160e0f #301318 #4d1f1d #6e2b23 #8e3b2b #b15030 #d0763c #e19c58'),
  rim:ramp('#120f0b #2b231b #463625 #684d31 #86623c #af8550 #dfb871 #ffe898')
};
function fordShield(b,x,y,r,o={}){
  const k=o.red?FORD.red:FORD.blue,metal=o.bronze?FORD.rim:HUE.iron,m=metal.length-1,wood=HOLM.char;
  const n=Math.max(2,r*.18),pattern=o.mark||0;
  b.ellipse(x,y,r+1,r+1,wood[0]);
  b.ellipse(x,y,r,r,(u,v)=>metal[clamp(rn(3.1+(u-x+y-v)*.09),1,m)]);
  b.ellipse(x,y,r-2,r-2,(u,v)=>{
    const a=rn((u-x)/n),h=(v-y)/r,w=(u-x)/r;
    const bar=pattern===1?Math.abs(h+w)<.25||Math.abs(h-w)<.25:
      pattern===2?Math.abs(h)<.17||Math.abs(w)<.14:w*h<0;
    const s=hash2(a,y,x), seam=(u-x+28*r)%Math.ceil(n)===0;
    const val=clamp(rn(3.4+.9*(w-h)+s-(seam?1:0)),1,7);
    return bar?(o.gold?FORD.rim[val]:mix(HOLM.ash[val],k[4],.28)):k[val];
  });
  const a=rn(r*.32);
  b.ellipse(x,y,a+1,a+1,wood[0]);b.ellipse(x,y,a,a,(u,v)=>metal[clamp(rn(3+(u-x+y-v)*.56),1,m)]);
  b.set(x+1,y-a+1,metal[m]);b.rect(x-a+2,y+a,Math.max(1,2*a-3),1,metal[1]);
  if(r>8)for(let i=0;i<8;i++){
    const u=x+rn((r-1)*Math.cos(i*TAU/8)),v=y+rn((r-1)*Math.sin(i*TAU/8));
    b.set(u,v+1,metal[1]);b.set(u,v,metal[m]);
  }
}
// За бродом тёмная кромка ельника спускается в седловину под солнцем.
// Горы, дальний берег и тёмные островки в воде движутся порознь.
function fordRidge(){
  const q=new Buf(920,330),base=296;
  const rock=ramp('#655463 #775f67 #866767 #bd8969');
  const trees=ramp('#554d56 #66595e #726163 #796768');
  roadDistance.divide(q,base,612,rock,310,78);
  const shore=x=>base-rn(12*fbm(x/72,4,43)+5);
  for(const x of [36,94,189,267,387,488,557,684,823,901]){
    roadDistance.copse(q,x,shore,trees,23+x%21,x,9);
  }
  for(let i=0;i<q.w;i++){const y=shore(i);q.rect(i,y,1,base-y,trees[2]);}
  return q;
}
// У комлей и стен один урез с их отражением. Печные оголовки
// нарисованы на тех же отметках, откуда fordHaze поднимает дым.
const FORD_FLUES=[[73,46],[294,30],[460,18],[663,36]];
function fordDistance(){
  const q=new Buf(1060,378),v=334,r=FORD.pale,R=rng(521);
  const c=hex('#ad7d56'),d=hex('#dc9657');
  for(const [x,h] of [[15,56],[39,86],[141,58],[352,61],[379,55],[410,72],[551,75],[564,94],[750,65],[808,81]]){
    pine(q,x,v+1,h,x+150,r.slice(0,4),.22);
  }
  farLong(q,85,v-5,33,R,r,c);farSweep(q,175,v,23,R,r);
  roadDistance.steading(q,241,v-3,36,r,d);
  farStakes(q,200,v+2,29,17,R,r);
  farRibs(q,445,v,27,R,r);
  roadDistance.steading(q,491,v-3,42,r,c);
  farLong(q,638,v,25,R,r,d);farStakes(q,588,v+3,24,17,R,r);
  for(const [x,h] of FORD_FLUES){
    const t=v-h;
    q.rect(x-3,t,7,h,r[1]);q.rect(x+2,t,2,h,r[3]);
    q.rect(x-4,t,9,3,r[3]);q.rect(x-3,t,7,1,r[0]);
    if(x===294){
      // Печь под открытым небом: тёмный свод, в устье угли.
      q.poly([x-10,v+2,x-9,v-9,x-4,v-16,x+5,v-16,x+10,v-9,x+11,v+2],r[0]);
      q.path([x-9,v-9,x-4,v-16,x+5,v-16,x+10,v-9],r[2]);
      q.rect(x-2,v-6,5,5,hex('#2a1710'));q.rect(x-1,v-7,3,1,hex('#2a1710'));
      q.rect(x-1,v-3,3,2,mix(d,hex('#7a3318'),.45));
    }
  }
  for(let x=0;x<q.w;x++){
    const h=rn(5*vnoise(x/51,2,538)+3*vnoise(x/10,3,111));
    q.rect(x,v-h,1,h+1,r[1]);q.set(x,v-h,r[4]);
  }
  q.blit(stillWater(q.w,q.h-v,0,[{b:q,up:v,ax:0,m:.58}],{r:FORD.water.map(u=>mix(u,r[5],.55)),k0:6,k1:3.2,span:42,seed:884}),0,v);
  return calm(q);
}
/* Сигнальные костры горят у дальних домов. Дым сдувает по руслу. */
function fordHaze(ex,eh,w,gy){
  const [rate,offset]=LAND.lays[1],u=farX(-ex*rate),v=farY(gy+offset+eh*rate);
  const X=x=>u+rn(x),Y=y=>v+rn(y);
  for(const [x,h] of FORD_FLUES){
    if(X(x)<-90||X(x)>w+110)continue;
    smokeAt(X,Y,x,-h,11,101,.27);
    glowAt(g,X(x),Y(-h+5),14,'255,140,68',.18+.04*Math.sin(G.t*5+x));
  }
  hostDraw(northR(),ex,eh,w,gy);
  siegeBank(northR(),ex,eh,w,gy);
  hostCloud(northR(),ex,eh,w,gy,G.mode==='play'?1/60:0);
}
function fordTrunks(b,v){
  const c=hex('#765d4e'),r=HOLM.char.map(a=>mix(a,c,.44));
  for(const [x,h] of [[34,181],[86,152],[193,209],[236,78],[732,140],[811,194],[1208,160],[1430,207]]){
    if(x===732||x===193||x===1208)deadFir(b,x,v,h,1203+x,{r,moss:r,lean:x===732?-.16:.06});
    else fir(b,x,v,h,175+x,{r:WOODS.needle.map(a=>mix(a,c,.39)),bark:r,wide:.23,k:3,bare:.13,sprigs:true});
  }
  for(const [x,w] of [[110,98],[283,36],[580,37],[694,43],[957,82],[1291,113]]){
    const R=rng(635+x);
    for(let i=0;i<w;i++){
      const n=(1-Math.pow(i*2/w-1,2))*(3+6*vnoise(i/16,6,x));
      const y=v-rn(n);b.rect(x+i,y,1,rn(n)+3,r[1]);b.set(x+i,y,r[4]);
    }
    for(let i=6;i<w;i+=R.int(11,28))reedClump(b,x+i,v-1,15,R.int(7,22),1301+i,{r,dense:.43,tails:0,lean:-.18});
  }
  for(const [x,h] of [[297,46],[336,19],[517,17],[542,9],[589,27],[604,22],[923,28],[969,49],[985,37],[1331,21]]){
    stanchion(b,x,v+1,v-h,6,4121+x,{r});b.rect(x-3,v-h,6,1,r[6]);
    if(h>15)for(let i=0;i<4;i++)b.rect(x-4,v-h+i+3,8,1,r[i%2?3:5]);
  }
  // Свободный конец идёт в обвязку своей сваи, даже если стойки
  // разной высоты. На длинной линии уцелели поплавки из коры.
  for(const [x,z,h,k,sag] of [[297,336,41,14,12],[517,542,12,6,6],[589,604,22,17,5],
    [923,969,23,44,12],[969,985,44,32,8]]){
    for(let i=x;i<=z;i++){
      const t=(i-x)/(z-x),j=v+rn(4*t*(1-t)*sag-lerp(h,k,t));
      b.set(i,j,r[1]);b.set(i,j+1,r[2]);
      if(i%13===4&&i>x+6&&i<z-6){
        b.rect(i-2,j-1,5,4,r[1]);b.rect(i-1,j-1,3,3,r[5]);
      }
    }
  }
  // Остаток частокола на том берегу, уже не прикрывает брод.
  farStakes(b,704,v-3,53,18,rng(298),r);
  farRibs(b,1397,v,57,rng(812),r);
}
// Потемневший железный хомут. Край ловит свет со стороны отмели.
function fordStrap(b,x,y,w){
  const m=HUE.iron,c=FORD.rim;
  b.rect(x-w,y-3,w*2+1,7,m[0]);b.rect(x-w,y-3,2*w+1,1,m[4]);
  b.rect(x-w+1,y-2,2*w-1,4,m[2]);b.rect(x+w-2,y-2,2,4,m[3]);
  b.rect(x-1,y-1,3,3,c[2]);b.rect(x-1,y-1,2,2,c[6]);
}
// На жердях натянута полоса промасленного синего холста.
// Под ней шов между шкурами и кожаные петли для растяжек.
function fordTent(b,F){
  const c=FORD.rim,r=HOLM.char,l=FORD.blue;
  hideTent(b,137,F);
  for(const [x,h] of [[160,46],[198,49]]){
    const t=F-h;
    for(const d of [-1,1]){
      brace(b,x,t,x+d*11,t-12,3,x+d,{r});
      b.line(x,t-2,x+d*10,t-13,r[6]);
    }
    for(let j=0;j<3;j++){
      b.rect(x-5,t-5+2*j,11,2,r[1]);b.rect(x-5,t-5+2*j,11,1,c[4]);
    }
  }
  for(let i=0;i<43;i++){
    const u=157+i,v=F-46-rn(3*i/42),h=8+rn(1.7*Math.sin(i/2.5));
    b.rect(u,v,1,h,l[3+(i%9<3)]);b.set(u,v,l[6]);b.set(u,v+h-1,c[5]);
  }
  b.path([157,F-45,198,F-48,205,F-33],l[1],2);
  for(const [x,y,t,v] of [[160,F-47,125,F-3],[198,F-50,231,F-3]]){
    b.line(x,y,t,v,c[5]);
    brace(b,t,v+5,t+(t<160?-2:2),v-4,3,x,{r});
    b.rect(t-2,v,5,2,c[4]);
    b.ellipse(x,y,3,3,r[1]);b.ellipse(x,y,2,2,c[5]);
  }
  // Нахлёст на входе подчёркнут светлым швом и двумя завязками.
  b.path([188,F-7,198,F-36,213,F-4],r[2],3);
  b.path([189,F-8,198,F-35,212,F-5],c[6]);
  for(const u of [192,206]){
    b.rect(u-2,F-16,5,3,r[1]);b.rect(u-2,F-16,5,1,c[5]);
  }
  for(let j=0;j<8;j++){
    const u=155+2*j,v=F-4-j*4;
    b.line(u-1,v,u+1,v+1,c[5]);
  }
}
// Голова помоста по-прежнему на высоте 71. Подкосы вынесены
// к краям, стрелкам остаётся место для замаха с любой стороны.
const FORD_LAMP={x:212,h:98};
function fordWatch(b,y){
  const r=HOLM.char,c=FORD.rim,l=FORD.blue,m=HUE.iron;
  const eave=u=>y-58+rn((u-260)*.095);
  // Дальний ряд стоек, щели под притолокой и невысокие перила.
  boards(b,231,289,y-41,y-66,5811,{r,k:-2,w:8,
    miss:(u,v)=>v>eave(u)+10+rn(Math.abs(u-260)*.31)});
  joist(b,226,294,y-19,4,5812,{k:-1});
  for(let u=232;u<=289;u+=10)stanchion(b,u,y,y-16,4,u,{r,k:-1});
  for(const [u,d] of [[227,1],[288,-1]]){
    const t=eave(u);
    brace(b,u,y+4,u+9*d,y+24,6,5815+u,{r});
    stanchion(b,u,y+6,t-5,8,5816+u,{r});
    brace(b,u,t+22,u+d*19,eave(u+d*19),6,5817+u,{r});
    for(const v of [t+5,t+21,y-7])fordStrap(b,u,v,5);
    for(const i of [0,2])b.rect(u-4,y-15+i,9,1,c[4]);
  }
  // Дранка поверх чернового настила. Две крайние доски закрывают торцы.
  const pal=r.map((a,i)=>mix(a,l[i],.4));
  shingles(b,u=>u,{x0:210,x1:307,top:u=>eave(u)-27,low:eave,
    L0:t=>213-6*t,L1:t=>302+7*t,seed:5819,row:9,pw:8,r:pal});
  for(let u=205;u<=311;u++){
    const t=eave(u);
    b.rect(u,t-2,1,8,(_,v)=>r[[6,5,4,4,3,3,1,0][v-t+2]]);
    if(u>=210&&u<=305)b.rect(u,t-29,1,5,(_,v)=>r[[7,5,4,3,1][v-t+29]]);
  }
  for(const [u,d] of [[209,-1],[307,1]]){
    const v=eave(u);
    bargeboard(b,rn,t=>u+d*(t*7-5),v-30,v+4,5824+u);
    for(const i of [7,26]){
      const x=u-i*d;
      b.ellipse(x,eave(x)+2,5,5,r[1]);b.ellipse(x,eave(x)+1,4,4,r[4]);
      b.rect(x-1,eave(x),3,3,c[2]);b.rect(x-1,eave(x),2,2,c[6]);
    }
  }
  // Низ фонаря выше растяжек палатки. Под ним виден задний берег.
  const {x,h}=FORD_LAMP,t=WORLD_UP-h;
  fordStrap(b,x,eave(x)+4,4);
  b.rect(x-1,eave(x)+6,3,t-20-eave(x),m[0]);
  linkUp(b,x,eave(x)+6,t-15);
  b.poly([x-7,t-9,x,t-17,x+8,t-9],r[1]);
  b.path([x-6,t-10,x,t-16,x+6,t-10],c[5]);
  b.rect(x-5,t-10,11,13,m[1]);b.rect(x-3,t-9,7,9,FORD.red[3]);
  b.rect(x-6,t-11,13,2,c[4]);b.rect(x-6,t+1,13,2,c[5]);
  for(const d of [-1,1])b.rect(x+4*d,t-9,1,10,c[4]);
  b.rect(x-2,t,5,1,c[2]);b.rect(x-1,t-1,2,1,c[5]);
}
function fordCamp(b,Y){
  const F=Y(111),M=HUE.iron;
  northernPine(b,16,F,34,0,842,{r:WOODS.bark,moss:.37,boughs:[[82,-1,69],[172,1,112],[235,1,83],[304,1,141]]});
  stakes(b,47,153,Y,43,922,{miss:.88});
  // Под частоколом лаз в норы. Каркас обшит кожей в тех же местах,
  // где из-под земли видны гвозди.
  const w=HOLM.char;
  b.poly([71,F,72,F-21,75,F-34,89,F-38,107,F-31,110,F],w[0]);
  for(let i=0;i<5;i++){
    const u=rn(5-i*.45),v=F-i*3;
    b.rect(90-u,v-3,2*u+1,3,w[1]);b.rect(90-u,v-3,2*u+1,1,w[3]);
  }
  for(const a of [-1,1]){
    const x=90+15*a;
    brace(b,x,F,x-2*a,F-31,6,x);
    brace(b,x+4*a,F-26,90-a*2,F-39,7,x-16);
    for(const z of [-2,1])b.set(x+z,F-28,M[5]);
  }
  joist(b,74,107,F-31,5,170);
  for(const a of [-1,0,1]){
    const x=88+a*4;
    b.rect(x,F-35,3,7,FORD.rim[4-a]);
    b.rect(x,F-35,3,1,FORD.rim[6]);b.set(x+1,F-30,w[1]);
  }
  b.path([84,F-22,90,F-16,96,F-22],FORD.rim[5],2);
  b.path([90,F-27,90,F-18],FORD.rim[6],1);
  // Дёрн держится на двух рядах валунов по бокам входа.
  for(const d of [-1,1]){
    const a=90+15*d;
    for(const [h,u] of [[0,7],[11,6],[20,5]]){
      boulderOf(b,a+u*d,F-h,15,14,a+h,{moss:.69});
    }
    fordStrap(b,a,F-26,4);
    fordStrap(b,a,F-9,4);
  }
  staves(b,69,111,F-47,F-33,5772,{r:w,k:2,w:6,
    miss:(u,v)=>v<F-48+rn(.68*Math.abs(90-u))});
  for(const d of [-1,1]){
    brace(b,90,F-49,90+d*24,F-34,6,5780+d);
    b.line(90,F-52,90+d*24,F-37,HUE.moss[3],2);
    b.line(90,F-51,90+d*24,F-36,HUE.moss[2]);
  }
  joist(b,69,112,F-36,5,5773,{k:-1});
  fordStrap(b,90,F-35,6);
  fordTent(b,F);
  // Низкая плошка в проёме. Когда приходит торговец, он заслоняет её.
  const a=199,v=F-12;
  b.rect(a-5,v+6,11,6,w[1]);b.rect(a-5,v+6,11,1,w[4]);
  b.rect(a-4,v,9,3,M[1]);b.rect(a-4,v,9,1,FORD.rim[5]);
  b.rect(a-2,v+3,5,3,M[2]);b.rect(a-3,v+5,7,1,FORD.rim[3]);b.set(a+2,v+2,FORD.rim[4]);
  b.rect(a-2,v-1,5,1,FORD.red[3]);b.set(a,v-1,FORD.rim[6]);
  // Под навесом хранят стрелы. С настила Эгиль держит под прицелом отмель.
  const y=F-57,r=HOLM.char;
  fordWatch(b,y);
  for(const x of [236,292]){
    stanchion(b,x,Y(x)+3,y-9,9,x,{r});brace(b,x,y+32,x+(x===236?30:-30),y,6,39+x,{r});
    for(let j=0;j<5;j++)b.rect(x-6,y-6+j,12,1,FORD.rim[j%2?2:5]);
  }
  joist(b,226,307,y,7,231);joist(b,230,301,y+8,4,236);
  for(let x=229;x<305;x+=9){b.rect(x,y,1,4,r[1]);b.set(x+4,y+2,M[4]);}
  // Задник упирается в землю одним концом и в обвязку вторым.
  // Стрельчатый просвет между подкосами оставляем открытым.
  joist(b,238,293,F-29,6,236,{r});
  for(let j=0;j<5;j++){
    const a=245+j*9;
    for(let i=0;i<8;i++){
      const n=a+i;
      b.rect(n,F-27,1,Y(n)-F+29,r[i===0?1:i===1?3:j%2?2:1]);
    }
    b.set(a+2,F-26,r[4]);
  }
  joist(b,239,293,F-12,4,142,{r});
  for(const a of [238,290]){
    b.rect(a-3,F-30,7,9,M[1]);b.rect(a-2,F-29,5,6,M[3]);
    b.rect(a-1,F-28,2,2,M[5]);
  }
  // Две косынки и втулка рога навешены на передний брус.
  for(const x of [236,292]){b.rect(x-5,y+5,10,5,M[1]);b.rect(x-5,y+5,10,1,M[4]);b.set(x-1,y+7,M[5]);}
  joist(b,257,312,y+8,2,923);stanchion(b,305,Y(305)+2,y-31,5,305);
  joist(b,287,323,y-28,3,193);
  // Проушина под полотнище и укос, врезанный в край дозорного помоста.
  brace(b,291,y-2,305,y-17,4,305,{r});
  for(const [a,z] of [[292,y-2],[305,y-17],[305,y-27],[305,y+9]]){
    b.rect(a-3,z-2,7,5,M[1]);b.rect(a-3,z-2,7,1,M[4]);b.set(a,z,M[6]);
  }
  for(const dx of [-16,16])b.ellipse(305+dx,y-27,2,2,FORD.rim[6]);
  // Короткая лестница стоит на камнях у тыльной сваи.
  for(const a of [276,287]){
    stanchion(b,a,Y(a)+1,y+7,3,a,{r});
    b.rect(a-2,y+7,5,6,M[1]);b.rect(a-1,y+8,2,2,M[5]);
  }
  for(let i=0;i<5;i++)joist(b,275,289,y+16+10*i,3,5841+i,{k:-1});
  for(const x of [236,292,305]){
    footing2(b,x-8,x+9,Y(x)+3,13,5829+x);
    fordStrap(b,x,Y(x)-11,x===305?4:6);
  }
  // У левой стойки привязан запасной колчан.
  for(const [a,d] of [[237,-3],[240,0],[242,2]]){
    const t=y-26+(a%3)*2;
    b.line(a,y-3,a+d,t,r[1],2);
    b.line(a,y-3,a+d,t,FORD.rim[5]);
    b.line(a+d-1,t+1,a+d-1,t+5,FORD.blue[6]);
    b.line(a+d+1,t,a+d+1,t+3,HOLM.ash[6]);
  }
  b.rect(234,y-14,12,16,r[1]);b.rect(236,y-13,8,14,r[3]);
  b.rect(233,y-14,14,2,FORD.rim[4]);
  b.rect(232,y-6,16,2,FORD.rim[3]);
  fordShield(b,232,y+5,10,{mark:2,bronze:true});
  // Подставка рога стоит горизонтально даже на уклоне.
  joist(b,240,279,Y(FORD.horn)-3,7,5850);
  const top=F-109;
  stanchion(b,113,F+1,top,5,932);
  for(const [a,q] of [[-1,3],[1,5]])b.poly([113,top-12,113+4*a,top-3,113,top+3],M[q]);
  for(const j of [3,16]){
    b.rect(109,top+j,9,4,FORD.rim[1]);
    for(const i of [0,2])b.rect(109,top+j+i,9,1,FORD.rim[5]);
  }
  for(const x of [63,71,109,221,311,324])reedClump(b,x,Y(x),14,(x%17)+9,124+x,{tails:0,lean:-.07});
}
// Разобранный тын за воротами. К нижней слеге ещё привязана
// секция, выломанная тараном. Часть острия осталась в стяжке.
function fordStockade(b,Y){
  const r=HOLM.burnt,c=FORD.rim;
  const ash={r,k:-1};
  const v=Y(850);
  // Слева от счётной доски, за разбиваемым щитом.
  for(const x of [710,728]){
    stanchion(b,x,Y(x)+2,Y(x)-(x===710?50:66),9,x,ash);
    const t=Y(x)-(x===710?50:66);
    b.poly([x-4,t+2,x+1,t-11,x+4,t+1],r[4]);
    b.line(x-4,t,x+1,t-11,r[6]);
  }
  brace(b,697,v-42,745,v-64,5,754,ash);
  brace(b,679,v-24,743,v-31,5,759,ash);
  for(const [x,h] of [[710,48],[728,56],[710,27],[728,29]])fordStrap(b,x,v-h,5);
  // Справа от ворот сохранился полный ряд обвязки.
  for(const [x,h] of [[844,72],[854,67],[864,58],[875,45],[886,47],[896,31],[908,24]]){
    stanchion(b,x,v+1,v-h,10,x,ash);
    b.poly([x-5,v-h,x-2,v-h-8,x,v-h-4,x+4,v-h-12,x+4,v-h+1],r[2]);
    b.line(x-4,v-h,x-2,v-h-8,r[4]);
    b.line(x,v-h-4,x+4,v-h-12,r[5]);
  }
  brace(b,838,v-53,880,v-37,6,5232,ash);
  joist(b,831,901,v-23,6,5235,ash);
  for(const x of [844,876]){
    stanchion(b,x,v,v-(x===844?68:47),11,5237+x,{r});
    for(const h of [x===844?51:39,20])fordStrap(b,x,v-h,6);
    footing2(b,x-9,x+10,v+1,12,x);
  }
  // Верёвка и трофей зацепились за скобу верхней слеги.
  b.path([845,v-51,854,v-44,867,v-44],c[2],3);
  b.path([845,v-51,854,v-44,867,v-44],c[4]);
  fordShield(b,860,v-36,11,{red:true,mark:1});
  b.path([854,v-46,858,v-40,856,v-37,861,v-31,860,v-25],r[1],2);
  b.line(865,v-34,873,v-38,r[2]);
  brace(b,884,v-33,931,v-5,6,5239,{r});
  brace(b,905,v-6,915,v-33,5,5240,ash);
  fordStrap(b,911,v-17,4);
  // Обломки стрел в частоколе.
  for(const [x,h,k] of [[845,56,13],[882,29,11],[904,20,16]]){
    b.line(x,v-h,x+k,v-h-10,r[0],2);b.line(x,v-h,x+k,v-h-10,r[5]);
    b.line(x+k-4,v-h-9,x+k,v-h-12,FORD.red[3],2);
  }
}
// Навес дружины конунга уцелел со стороны дерева. Крайний пролёт
// провалился. От него на стропиле остались обрывок стяга и цепь.
function fordRuin(b,Y){
  const v=Y(1270),r=HOLM.burnt,m=HUE.iron,c=FORD.red;
  const ash={r,k:-1},eave=x=>v-76+rn(Math.max(0,1328-x)*.24);
  stakes(b,1318,1371,Y,53,6220,{burnt:x=>x<1342?.92:.6,miss:.91});
  for(const x of [1264,1347]){
    const d=x===1264?1:-1,t=eave(x);
    stanchion(b,x,v+6,t-6,12,x,{r});
    footing2(b,x-11,x+12,v+2,14,x);
    brace(b,x,t+28,x+d*25,eave(x+d*25)+1,7,x,ash);
    for(const z of [t+3,t+26,v-13])fordStrap(b,x,z,7);
  }
  // Проём за стойкой остался сквозным.
  joist(b,1257,1356,v-19,6,6219,ash);
  for(let i=1273;i<1345;i+=11)stanchion(b,i,v-17,v-31,5,i,ash);
  joist(b,1261,1355,v-34,5,6225,{r});
  // Утопленный в тени ряд стропил и уцелевшая дранка.
  for(const x of [1245,1262,1280,1298,1316,1334,1352]){
    const t=eave(x);
    brace(b,x,t,x+4,t-(x<1300?12+x%15:25),5,x,{r});
  }
  brace(b,1260,eave(1260)-11,1328,eave(1328)-14,4,6218,ash);
  shingles(b,u=>u,{x0:1283,x1:1360,top:u=>eave(u)-23,low:eave,
    L0:t=>1307-18*t+3*Math.sin(t*21),L1:()=>1368,seed:6231,row:8,pw:10,r,
    burn:x=>x<1320?.62:.35});
  brace(b,1306,eave(1306)-24,1369,eave(1369)-24,5,6234,ash);
  brace(b,1228,eave(1228),1328,eave(1328),8,6236,{r});
  joist(b,1328,1370,eave(1328)-4,8,6238,{r});
  for(const x of [1245,1264,1298,1328,1347])fordStrap(b,x,eave(x),4);
  brace(b,1244,v-5,1264,v-42,7,6237,{r});
  // Ткань рвётся между двумя зажимами. Опалённый край темнее складок.
  for(let i=0;i<24;i++){
    const u=1271+i,t=eave(u)+2,h=rn(7+Math.sin(i*.65)*2+(25-i)*.94)+i%4;
    for(let j=0;j<h;j++){
      const n=u-rn(j*j/186);
      b.set(n,t+j,j>=h-2?r[1]:i===2||i===20?c[5]:tn(c,2.4+Math.sin(i*.67)));
    }
  }
  for(const x of [1273,1291])fordStrap(b,x,eave(x)+2,3);
  b.line(1244,eave(1244)+3,1244,v-28,m[0],2);
  linkUp(b,1244,eave(1244)+3,v-29);
  b.path([1244,v-30,1241,v-26,1244,v-22,1248,v-25],m[1],3);
  b.path([1244,v-30,1241,v-26,1244,v-23,1247,v-25],m[4]);
}
function fordBank(b,Y){
  const r=HOLM.burnt,R=rng(842);
  // Погнутые колья, прямо за местом второго огня. Со стороны брода
  // гладкая дорожка, из-под пепла проступает старая каменная кладка.
  stakes(b,673,766,Y,47,815,{burnt:x=>x>721?.91:.42,miss:.83});
  brace(b,679,Y(679)-14,738,Y(738)-5,6,731,{r});
  brace(b,673,Y(673),651,Y(651)-24,6,642,{r});
  fordStockade(b,Y);fordRuin(b,Y);
  // Вдали над пустой площадкой остаётся небо. Мачта и дерево
  // обрамляют площадку, не растут из головы великана.
  for(const [x,w,h] of [[880,15,32],[901,11,17],[1243,11,22],[1209,13,16]]){
    stanchion(b,x,Y(x)+4,Y(x)-h,w,67+x,{r});b.rect(x-w/2,Y(x)-h,w,2,r[5]);
  }
  brace(b,880,Y(880)-22,914,Y(914)+6,9,127,{r});
  brace(b,1220,Y(1220)+4,1244,Y(1244)-8,6,623,{r});
  for(const [x,n,w,h] of [[889,9,32,14],[986,6,21,10],[1150,5,14,6],[1210,3,25,11],[1247,7,19,10],[1449,8,28,17]]){
    for(let i=0;i<n;i++){
      const a=x+R.int(-w,w);
      boulderOf(b,a,Y(a)+3,R.int(8,w),R.int(5,h),i+x,{moss:.05,r:HOLM.burnt});
    }
  }
  northernPine(b,1380,Y(1380),31,0,457,{r,lean:-.06,moss:0,stubs:4,boughs:[[68,1,48],[129,-1,68],[198,-1,101],[260,1,137]]});
  stakes(b,1419,1480,Y,76,2814,{burnt:x=>.6+Math.sin(x*.065)*.3,miss:.87});
  for(const x of [662,677,750,842,935,1141,1255,1339,1456]){
    reedClump(b,x,Math.max(Y(x-10),Y(x),Y(x+10))+1,19,R.int(8,21),x,{r:HOLM.thatch,tails:0,lean:-.08});
  }
  ashBand(b,747,LEVEL_W,Y,482,{h:4});sphagnum(b,0,329,Y,62);sphagnum(b,655,751,Y,81);
}
function fordPlaque(red,helm=false){
  return made('ford-shield-'+red+'-'+helm,()=>{
    const b=new Buf(35,35),r=HOLM.burnt,R=rng(842);
    fordShield(b,17,17,12,{red,mark:red?1:2,bronze:!red,gold:helm});
    if(red)for(let i=0;i<7;i++){
      const x=11+R.int(-6,8),v=32-R.int(9,21),m=R.int(6,12);
      b.line(x,v,x+m,v-m*.42,r[2]);b.line(x+m,v-m*.42,x+m-4,v-m*.42-2,r[4]);
    }
    if(helm){
      const a=FORD.rim;
      b.ellipse(17,16,6,6,a[1]);b.ellipse(17,16,5,5,(u,v)=>a[clamp(7-rn((v-10)/3)-rn((u-13)/3),3,7)]);
      b.rect(11,16,13,6,a[1]);b.rect(11,16,13,1,a[5]);
      for(const d of [12,16,21])b.rect(d,17,2,5,a[5]);
      b.rect(15,18,4,2,a[5]);
    }
    return b.canvas();
  });
}
function fordMemory(X,Y,done){
  if(done)return;
  const x=X(NORTH_TALES.ford[0]),t=G.t,y=Y(-3+rn(1.25*Math.sin(t*2.7)));
  g.save();g.translate(x,y);g.rotate(-.43+.06*Math.sin(t*2));g.scale(1,.83);
  g.drawImage(fordPlaque(false),-17,-17);g.restore();
  for(let i=0;i<3;i++){
    const u=(i*.31+t*.54)%1;
    g.globalAlpha=1-u;northPixel(x-14-u*6+i*5,y+4+i,6+i*3,1,'#c7c9a7');
  }
  if(G.taken.fordHeld){
    g.globalAlpha=.6+.4*Math.sin(t*4);
    northPixel(x-2,y-14,6,1,'#ffe392');northPixel(x,y-16,1,6,'#ffd28c');
  }
  g.globalAlpha=1;
}
function fordSplit(x0,x1,y1,w,o,y0,dir,seen){
  const s=northR(),x=662,y=ground(x);
  if(!s||s.shards||s.battle?.active||o.foe||o.soft||x0>x+12||x1<x-12||y0>y-3||y1<y-28)return 0;
  s.shards=true;FX.sparks(x,y-16,dir,6);snd('crack',x);
  for(let i=0;i<19;i++)part(x+rnd(-9,9),y-13,rnd(-85,91),rnd(-145,-15),rnd(.4,.8),
    pick(i%2?FORD.red:FORD.rim),{g:354,s:2+i%2});
  if(!G.won.ford)northTell('На обороте нацарапано «Как затянутся канаты, лезь на башню. Руби по скобам!»',6.9);
  return 1;
}
function fordDepth(x){
  const h=heightAt(x);if(h< -1)return 0;
  const u=clamp(x<420?(341-x)/143:(x-644)/93,0,1);
  return h+4+319*Math.pow(u,1.66)+(vnoise(x/5,2,8)-.5)*4+(vnoise(x/19,3,9)-.5)*12*u;
}
async function buildFord(step){
  const W={},U=WORLD_UP,Y=x=>U-rn(heightAt(x)),FY=x=>FRONT_UP-rn(heightAt(x));
  const sky=ramp('#171b26 #242934 #363745 #555362 #816864 #b1846b #db9f70 #efc38b');
  northernSky(W,91,sky,ramp('#30303c #494757 #726165 #a5725f'),1.25);
  await step(.07);
  W.far=soften(fordRidge().canvas(),1.42);W.far.base=296;
  await step(.15);
  W.near=soften(fordDistance().canvas(),1.11);W.near.base=334;
  await step(.23);
  W.hill=soften(mireRow(1260,420,374,694,{t:.53,step:[49,106],pw:121,hill:14,th:[51,129],reeds:.024,rs:.72,live:.61,m:.5,haze:hex('#987a71'),
    gap:x=>x>235&&x<456||x>537&&x<762}).canvas(),1.07);W.hill.base=374;
  await step(.36);
  W.mid=mireRow(1550,420,374,765,{t:.31,step:[88,147],pw:145,hill:13,th:[68,205],reeds:.021,rs:.91,live:.78,m:.52,haze:hex('#977568'),
    gap:x=>x>263&&x<543||x>769&&x<1020}).canvas();W.mid.base=374;
  await step(.47);
  const A=new Buf(LEVEL_W,U+100),B=new Buf(LEVEL_W,U+100),f=new Buf(LEVEL_W,FRONT_H);
  fordTrunks(A,U+FARY);
  A.blit(stillWater(LEVEL_W,38,FARY,[{b:A,up:U,ax:FARY,m:.5}],
    {r:FORD.water,seed:178,k0:7.3,k1:4.7,shore:FARY,span:62,sq:1.04}),0,U+FARY);
  await step(.59);
  fordCamp(B,Y);fordBank(B,Y);calm(B);perch(B,Y);await step(.71);
  W.water=stillWater(LEVEL_W,FRONT_H-FRONT_UP+8,0,[{b:A,up:U,ax:FARY,m:.46},{b:B,up:U,ax:-3,m:.65}],
    {r:FORD.water,seed:181,k0:5.2,k1:.6,shore:FARY,span:250,sq:1.05}).canvas();
  A.blit(B,0,0);W.back=A.canvas();await step(.81);
  frontMire(f,FY,fordDepth);nearWater(f,FRONT_UP,fordDepth);
  // Под воротами дёрн заходит в швы кладки. Верхняя плита
  // начинается на прежней отметке перехода с травы на камень.
  const bank=new Buf(24,f.h);
  bank.rect(0,0,bank.w,bank.h,(i,y)=>f.get(755+i,y));
  frontFlags(f,755,LEVEL_W,FY,58);
  for(let d=1;d+FY(755)<f.h;d++){
    const lip=d<9?d*.6:d<12?9:d<27?4:d<40?13:d<57?6:11;
    const edge=rn(lip+(vnoise(d/6,1,716)-.5)*8+vnoise(d/3,2,41)*3);
    for(let i=0;i<edge;i++){
      const x=755+i,y=FY(x)+d;
      f.set(x,y,mix(bank.get(i,y),MIRE.peat[0],i===edge-1?.79:i>edge-5?.4:.06));
    }
  }
  W.front=calm(f).canvas();await step(.93);
  darkGrass(W);W.dark2=W.dark;W.fog=mistArt();foreReeds();
  if(!fallArt)buildFall();
  return W;
}
function fordSpawn(){
  const foes=sagaSpawn('ford'),s=northR();
  RIPPLES.length=0;P.mud=0;P.wasWet=false;
  s.stream=0;s.chips=[];s.shards=false;s.cloud=s.line=s.honor=null;fordMuster(s);hostMuster(s);
  return foes;
}
function fordStep(s,dt){
  hostStep(s,dt);hostFire.step(dt);blueStep(s,dt);
  if((s.stream-=dt)<0){
    s.stream=.71+Math.random();
    s.chips.push({x:662,y:rnd(16,87),v:rnd(7,19),i:rnd(0,8)});
  }
  for(const chip of s.chips)chip.x-=dt*chip.v;
  s.chips=s.chips.filter(q=>q.x>250);
  if(!G.roam&&!G.taken.fordHeld&&!s.battle&&P.x>315&&P.state==='move')northStartBattle(10);
}
function fordBack(X,Y,w,dt,SX,SY){
  const x=FORD.horn,y=ground(x);
  if(X(113)>-40){
    const l=X(113),u=Y(-120);
    for(let i=0;i<41;i++){
      const p=i/41,z=rn((Math.sin(G.t*2.7-p*7)*3+3)*p);
      const n=18-rn(p*4)-rn(8*smooth((i-29)/13));
      const a=l-3-i,v=u+z;
      northPixel(a,v,1,n,Math.sin(G.t*2.7-p*7+.72)>.22?'#364e67':'#233247');
      northPixel(a,v,1,1,'#ac996d');northPixel(a,v+n-1,1,1,'#171722');
      if(i>=6&&i<21){
        const d=rn(6-Math.abs(13-i)*.8);
        northPixel(a,v+8-d,1,2,'#e6c682');northPixel(a,v+8+d,1,2,'#af874a');
        if(i===13)northPixel(a,v+4,1,10,'#fff6b8');
      }
    }
    const open=G.roam||G.won.burrow,v=Y(-14);
    if(open)addLight(90,-19,21,'#e57234',.6,.33);
    else {
      // Обе доски прибиты к косякам лаза. Верхняя бросает тень на нижнюю.
      const boards=made('ford-burrow',()=>{
        const b=new Buf(40,34),m=HUE.iron;
        brace(b,6,6,35,29,6,79,{k:-1});
        b.line(4,30,35,7,HOLM.char[0],5);
        brace(b,4,29,34,5,6,98);
        for(const [a,d] of [[6,6],[34,29],[5,28],[33,6]]){
          b.rect(a-1,d-1,3,3,m[1]);b.rect(a-1,d-1,2,1,m[5]);
        }
        return b.canvas();
      });
      g.drawImage(boards,X(90)-20,v-33);
    }
  }
  if(X(x)>-40){
    g.drawImage(northHornArt(),X(x)-24,Y(y)-57);
    addLight(x,y-31,42,'#ffba47',.52,.23);
    const l=FORD_LAMP;
    fireWax.put(X(l.x),Y(-l.h),.52,.88);
    addLight(l.x,-l.h-4,44,'#ffa941',.57+.05*Math.sin(G.ft*6),.2);
    const v=ground(199)-12;
    fireWax.put(X(199),Y(v),.21,.81);
    addLight(199,v-4,38,'#ff9329',.48+.05*Math.sin(G.ft*7),.21);
  }
  if(northTaleDone('ford')&&X(113)>-18)
    g.drawImage(fordPlaque(false,true),X(113)-17,Y(-75)-17);
  if(X(662)<w+22&&X(662)>-22){
    if(northR().shards){
      const u=X(662),v=Y(ground(662));
      for(const i of [-9,-3,8])northLine(u+i-3,v-1,u+i+1,v-5,'#613a22',3);
      northLine(u+3,v-1,u+11,v-3,'#9b7955',2);
    }else g.drawImage(fordPlaque(true),X(662)-17,Y(ground(662))-32);
  }
  fordRear(northR(),X,Y,w);
  sagaBehind(X,Y,w,dt,SX,SY);
}
function fordMid(X,Y,w,dt,SX,SY){
  if(X(784)<-6)return;
  drawMire(X,Y,w);
  const y=Y(0);mirrorOf(P,SX,SY,y);
  for(const f of G.foes)if(!f.saga&&X(f.x)>-60&&X(f.x)<w+60&&!f.apart)mirrorOf(f,SX,SY,y,.44);
  for(const q of northR().chips)if(X(q.x)>-20&&X(q.x)<w+18){
    const x=X(q.x),v=Y(q.y)+rn(Math.sin(G.t*2+q.i)),a=q.i|0;
    g.globalAlpha=.35;northPixel(x+2,v+2,7+a,1,'#a5b6b9');g.globalAlpha=1;
    northPixel(x,v,4+a,2,'#121b1c');northPixel(x+1,v,2+a,1,a%3?'#5e4d3e':'#8c5440');
  }
  drawRipples(X,Y,w,dt);drawGlints(X,Y,w,x=>wetAt(clamp(x|0,0,LEVEL_W-1)),{L:161});
}
function fordPrompt(){
  const b=northR()?.battle;
  if(!P.air&&!G.trans&&blueReady(b))return {s:'Позвать синий строй',x:P.x,up:60,run:blueCall};
  if(b?.active||P.air||G.trans)return null;
  if(!G.inBoss&&northNear(FORD.horn,0,27)&&(!G.taken.fordHeld||G.roam))
    return {s:G.taken.fordHeld?'Повторить битву':'Трубить в рог',x:FORD.horn,run:northHorn};
  if(!G.inBoss&&W.jamb?.ford&&northNear(W.jamb.ford.x-23,0,15.5))
    return {s:G.taken.fordHeld?'Послушать щит':'Осмотреть зарубки',x:W.jamb.ford.x-23,run:()=>fordKnock(1)};
  return sagaPrompt();
}
(function theShallows(){
  const d=LANDS.ford,T=d.tables;
  REFUGE_PATHS.ford=[202];
  const e=northTrail('ford',91,'burrow',NORTH.burrow.w-113,-1);
  e.when=()=>!!G.won.burrow||!!G.roam;
  e.s=()=>e.when()?LANDS.burrow.name:'Завал · Тролльи норы';
  e.arch=e.down=true;e.shut='С той стороны навалены валуны';e.r=15;
  LANDS.burrow.exits.find(q=>q.to==='ford').at=91;
  const air=(x,sun,rain,dark)=>({...northAir(x,rain,dark,false),mul:'#e2dad1',low:'#8f8c88',sun});
  Object.assign(T,{
    AIR:[air(0,'#1c120d',.13,.53),air(468,'#21160f',.09,.57),air(846,'#1a100c',0,.66),air(1480,'#160d08',.05,.7)],
    RAVENS:[[300,100],[687,55],[1299,114]],SHAFTS:[],GLOWS:[],
    MISTS:[[287,674,-6,32,.32,-8,68],[1060,1397,3,33,.24,-8,81]],
    FORE:[[116,'fern',0],[371,'fern',0],[609,'fern',1],[874,'post',0],[1430,'post',0]],
    PUDDLES:[[182,11],[956,14],[1190,43]]
  });
  belowThings({id:'ford',tables:T},0,'sack:21 fence:943 blade:984,1094,1305 bones:1018,1277 rack:1341');
  T.PLACES.push(['banner',305,{top:97}]);
  Object.assign(d.nums,{WORLD_UP:550,FRONT_UP:212,FRONT_H:488,surfaceAt:x=>x<755?'grass':'stone'});
  Object.assign(d,{...MIREHOOKS,hold:northHold,lays:[[.06,-53],[.18,-48],[.36,-34],[.61,-26]],indoor:false,
    water:[336,655],rays:[],sunArt:holmSun,sun:[.5,1180],hush:()=>.65,dusk:()=>1,dark:()=>1,
    fall:x=>x>853?ASHFALL:null,gold:NONE,dust:NONE,
    build:buildFord,spawn:fordSpawn,far:fordHaze,back:fordBack,mid:fordMid,
    // В бою видны луки над плечом, под пятками остаются настил и шкала.
    focusHeight:()=>G.inBoss?clamp(164-V.gy,0,Math.max(0,V.h-V.gy-39)):0,
    // Число углей плавно отступает, когда за ним проходят стрелки
    // или остриё флагштока. Границы считаем от текущего борта башни.
    purseAlpha(left,right,y){
      const f=G.foes.find(v=>v.saga==='siege'&&!v.dead),m=f?.towerMount;
      if(!m)return 1;
      const x=f.x-V.ex+m.dx-18*f.face,h=f.y+V.gy+V.eh+m.dy;
      return 1-.91*smooth((76-Math.max(left-x,x-right))/20)*smooth((66+y-h)/18);
    },
    front(X,Y,w,dt,SX,SY,show,vis){blueDraw(northR(),SX,SY,w);fordAction(northR(),X,Y,w);drawFloes(SX,SY);sagaFront(X,Y,w,dt,SX,SY,show,vis);},
    upd(dt){updMire(dt,[]);sagaUpdate(dt);},prompt:fordPrompt,
    smite(...a){return sagaSmite(...a)+fordBreak(...a)+fordSplit(...a)+fordShieldStrike(...a);},
    sow(R,put,free){
      for(let x=4;x<750;x+=R.range(7,16))if(free(x)&&!wetAt(x)){
        put(0,x,R.int(6,8));if(R()<.46)put(1,x+1,11);
      }
    }
  });
})();
/* Летопись щитов. На броде остаются только голоса тех, кто действительно
   вышел на воду в последнем бою. У карты своя отметка для каждого имени. */
const FORD_ECHO={
  una:'До рассвета чинила рубахи. После рассвета — тех, кто их носил.',
  helga:'Под щитом три пучка зверобоя. Воду вскипяти, я сейчас.',
  snorri:'Мне вернули все рога до единого. Хоть бы в одном глоток оставили.',
  gudrun:'Вон там я чертила молнию. Видишь, песок стал стеклом?',
  alvis:'Бей в обод. Колесо само отдаст тебе все спицы.',
  yorunn:'И зачем мне секира? Этой лопатой я закопала их таран.',
  dice:'Брат, тебя не задело? Ты мне ещё две кости должен!',
  leiv:'Снял с колеса одну чеку. Повариха бы и не заметила.',
  raven:'Кар-р! Знакомый свист. За мгновение до первой стрелы.',
  ferrier:'Самых лёгких к носу! Тогда ещё одного возьмём.',
  astrid:'Греби ровно, не разбуди раненых.',
  tumi:'Железо задрожало, и тучи стрел рассыпались в реку.',
  ranveig:'У всякой песни есть конец. У этой вместо конца пришла подмога.',
  silkRagna:'Смотри под ноги. Канат из паучьей нити тоньше волоса.',
  silkGeir:'Ишь, на горечь жалуешься. Ещё час назад и слова сказать не мог.',
  silkAslaug:'Первую пустила в мачту. Вторую в узел. Парус накрыл весь борт.',
  egil:'До того берега — один полёт. В каземате каждую ночь его видел.',
  signe:'Вот клин из нашей двери. Теперь он держит таран.',
  torir:'Пятеро на воде, шестой под щитом. Все шестеро дышат.'
};
const fordHeard=key=>!!G.taken['witness-'+key];
function fordWitnesses(){
  const T=G.taken;
  return T.fordHeld&&Array.isArray(T.fordLads)?[...new Set(T.fordLads.filter(key=>Object.hasOwn(FORD_ECHO,key)))]:[];
}
function fordSwing(s){
  const q=W.jamb.ford,t=s.time-(s.knock??-20);
  const a=G.calm||t>=2?0:Math.exp(-t*1.94)*smooth(4-2*t)*
    (s.swingFrom*Math.cos(t*12.7)-s.kick*.57*Math.sin(t*12.7));
  return {x:q.x-rn(Math.sin(a)*17),y:q.y+rn(Math.cos(a)*17),a};
}
function fordHangShield(q,x0,y0){
  const s=northR();
  if(!s)return;
  const cv=made('ford-hanging-shield',()=>{
    const b=new Buf(29,34),r=FORD.rim;
    for(const d of [-1,1]){
      b.line(14,3,14+d*5,12,r[0],3);
      b.line(14,3,14+d*5,12,r[4]);
    }
    fordShield(b,14,20,11,{red:true,mark:1});
    return b.outline(EDGE).canvas();
  });
  const a=fordSwing(s).a,u=x0+q.u,v=y0+q.pin;
  g.save();g.translate(u,v);g.rotate(a);g.drawImage(cv,-14,-3);g.restore();
  northPixel(u-1,v-1,3,3,'#21191a');northPixel(u-1,v-1,2,1,'#e1c592');
}
function fordKnock(dir){
  const s=northR();
  if(s.time-(s.knock??-20)<.54)return 0;
  s.swingFrom=fordSwing(s).a;s.knock=s.time;s.kick=dir||1;
  const {x,y}=fordSwing(s);
  snd('clang',x,.51);snd('knock',x,.62);FX.sparks(x-5*s.kick,y,s.kick,4);
  const keys=fordWitnesses();
  if(!G.taken.fordHeld){
    northTell('На притолоке десять пустых гнёзд. «Удержишь брод — набей их медью». Рог на левом берегу.',5.2);
  }else if(!keys.length){
    northTell('За десятой заклёпкой вырезано одно слово. «Выстояли».',3.7);
  }else{
    const first=keys.findIndex(key=>!fordHeard(key)),j=first<0?(s.recall||0)%keys.length:first;
    const key=keys[j];
    s.recall=(j+1)%keys.length;
    if(!fordHeard(key)){
      G.taken['witness-'+key]=1;
      if(keys.every(fordHeard)){snd('fordCall',x,.34);s.chorus=s.time;}
      else snd(['gem2','gem1','glint'][j%3],x,.56);
      FX.ring(x,y,24,'#f2d896',.45);
      saveGame();
    }
    northTell(FORD_ROLL[key][0]+' · '+FORD_ECHO[key],5.3);
  }
  return 1;
}
function fordShieldStrike(x0,x1,y1,w,o,y0,dir,seen){
  const s=northR(),q=W.jamb?.ford;
  if(!q||!s||o.foe||o.soft||G.inBoss||s.battle?.active||x1<q.x-23||seen?.has(q))return 0;
  const {x,y}=fordSwing(s);
  if(x1<x-11||x0>x+11||y1<y-11||y0>y+11)return 0;
  seen?.add(q);return fordKnock(dir);
}
