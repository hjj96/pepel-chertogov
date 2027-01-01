'use strict';
/* Дорога Трёх воронов. Каменная арка у осыпи, сруб со щитом у лагеря.
   Из четырёх стягов медный оберег спрятан под вторым. */
const INN_LEAF=northSurfaceSheet('inn',706,167,119);
function innChartNight(){
  const s=LAND.id==='inn'?northR():null;
  return {a:s?.ambush,n:northTaleDone('inn')?3:s?.lamps||0};
}
function innChartPick(u,v){
  const {item,hit,pick,ladder}=trackPick('inn',u,v);
  if(item)return item;
  const T=G.taken,{a,n}=innChartNight(),lit=northTaleSeen('inn');
  if(hit(INN_HOST,12,4,13)&&!a)
    return pick(INN_HOST,T.sonHome?'Халль · Второе место у огня':T.sonToken?'Халль · Вернуть оберег':'Халль · Корчмарь');
  if(hit(525,22,12,23)||lit&&hit(557,51,5,6)){
    if(a)return pick(557,'Ночная дружина · '+a.wave+' из 3');
    if(n===3)return pick(557,'Третий ворон · Корчма в безопасности');
    return pick(557,lit?'Зажжено свечей · '+n+' из 3':'Три ворона · Зал со свечами');
  }
  if(hit(INN_SWORD,18,6,24)){
    if(!T.sonToken&&(T.sonTold||T.sonFound))return pick(INN_SWORD,T.sonFound?'Медный оберег Вига':'Второй стяг · Осмотреть кости');
    return pick(INN_SWORD,T.sonToken?'Знамя Вига':'Тысяча мечей · Второй стяг');
  }
  if(hit(2022,14,7,14)){
    const shelter=LAND.id!=='inn'||!INN_LEAF.lists.LEDGES[1].off;
    return pick(2022,shelter?'Укрытие под настилом':'Открытая осыпь · Настил разрушен');
  }
  if(hit(912,6,5,6)&&!T.innWagon)return pick(912,'Телега у корчмы');
  if(hit(7000,13,6,14))return pick(7000,'Курган знаменосца · Святилище');
  for(const x of [1740,3740])if(hit(x,12,6,13))return pick(x,x===1740?'Ворота распадка':'Ворота дружины');
  return ladder();
}
function innChartHouse(b,x,y){
  const c=CHPAL,{a,n}=innChartNight();
  const tile=a?c.d:c.r;
  // Нижние концы скатов прибиты к наружным столбам.
  b.rect(x-11,y-22,23,22,TUSH);b.rect(x-10,y-21,21,21,c.n);
  for(let i=3;i<21;i+=3)b.rect(x-10,y-i,21,1,TUSH2);
  b.rect(x-8,y-35,4,12,TUSH);b.rect(x-7,y-34,2,10,c.s);
  b.rect(x-9,y-36,6,2,TUSH);b.set(x-6,y-33,c.S);
  chShape(b,[x-13,y-21,x,y-35,x+13,y-21],tile);
  for(const s of [-1,1]){
    b.path([x,y-35,x+s*12,y-22,x+s*14,y-23],TUSH,3);
    b.path([x,y-35,x+s*12,y-22,x+s*14,y-23],c.N);
    b.line(x+s*9,y-1,x+s*9,y-20,TUSH,2);
    b.line(x+s*9,y-20,x+s*3,y-14,TUSH2);
    b.rect(x+s*7-2,y-14,4,6,TUSH);
    b.rect(x+s*7-1,y-13,2,4,a?c.b:c.y);
    b.rect(x+s*7-1,y-12,2,1,c.n);
  }
  b.rect(x-13,y-22,27,3,TUSH);b.rect(x-11,y-21,23,1,c.N);
  chArch(b,x,y,8,15,TUSH);
  if(!a){b.rect(x-2,y-11,5,11,c.n);b.line(x,y-11,x,y-1,TUSH);b.set(x+1,y-6,c.y);}
  b.ellipse(x,y-26,3,3,TUSH);b.ellipse(x,y-26,2,2,c.r);b.set(x,y-26,c.y);
  for(let i=0;i<3;i++){
    const u=x+3+i*2;
    b.rect(u,y-5,1,5,c.p);b.set(u,y-6,TUSH);
    if(n>i){b.rect(u,y-7,1,2,c.y);b.set(u,y-7,c.w);}
  }
  b.rect(x+2,y-2,7,2,TUSH);
  if(!a){
    b.rect(x-7,y-9,4,9,TUSH);b.rect(x-6,y-8,2,6,c.r);
    b.rect(x-6,y-12,3,4,TUSH);b.rect(x-5,y-11,2,3,c.Y);
    b.rect(x-6,y-13,3,2,c.R);
  }
  if(G.taken.sonHome){b.line(x-3,y-19,x-3,y-15,c.N);b.ellipse(x-3,y-15,2,2,TUSH);b.ellipse(x-3,y-15,1,1,c.y);}
  // Следим за порядком отлёта, а не только за концом рассказа.
  for(const [i,[p,h,s]] of [[-12,24,-1],[11,25,1],[0,36,1]].entries()){
    if(i<n)continue;
    const k=x+p,v=y-h;
    b.line(k,v,k,y-(i===2?34:22),TUSH);
    b.rect(k-1,v-3,3,4,TUSH);b.rect(k+s-1,v-6,3,3,TUSH);
    b.set(k+s,v-5,c.Y);b.set(k+s*3,v-5,TUSH);b.line(k,v-2,k-s*3,v-1,TUSH);
  }
}
function innChartGate(b,x,y,path,camp){
  const c=CHPAL;
  for(let i=-7;i<=7;i++){
    const u=x+i,w=Math.abs(i),v=path[u];
    const top=camp?y-18:y-13-Math.round(Math.sqrt(49-i*i));
    b.rect(u,top,1,v-top+1,TUSH);
    if(w<=4){
      const door=camp?top+2:y-13-Math.round(Math.sqrt(16-i*i));
      if(w)b.rect(u,door,1,v-door,i%3?c.n:TUSH2);
      if(!camp)b.rect(u,top+1,1,door-top-2,w===0?c.S:c.s);
    }else if(w===6)b.rect(u,top+1,1,v-top-1,camp?c.N:c.s);
  }
  if(camp){
    chShape(b,[x-9,y-17,x,y-22,x+9,y-17],c.n);
    b.rect(x-8,y-18,17,1,c.N);
    b.ellipse(x,y-18,3,3,TUSH);b.ellipse(x,y-18,2,2,c.r);b.set(x,y-18,c.y);
  }
  for(const d of [-1,1]){
    for(const z of [-11,-4])b.line(x+5*d,y+z,x+2*d,y+z,c.d);
    b.set(x+2*d,y-8,c.y);
    b.rect(x+8*d,y-13,1,3,c.Y);
    b.line(x+6*d,y-14,x+9*d,y-14,TUSH);
  }
}
function innChart(){
  const {b,c,X,path,base,decks}=trackSurvey('inn'),R=rng(904),T=G.taken;
  // Над распадком видны гряды камня. Нижний край следует за склоном,
  // не доходя до рвов. Через него не проведено ни одной опоры.
  for(const [x,w,h] of [[1811,9,24],[1893,12,39],[2054,11,26],[2179,13,38],[2260,12,54],[2371,9,31],[2535,10,38],[2591,8,24]]){
    const u=X(x),y=base(x),a=y-h;
    for(let i=-w;i<=w;i++){
      const v=a+rn((Math.sin(i*.33)+2.5)*1.5+Math.pow(Math.abs(i)/w,2.1)*h*.86);
      const n=path[u+i]-v-1;
      if(n<0)continue;
      b.rect(u+i,v,1,n,i<-w*.38?VEL[5]:i<w*.33?VEL[4]:VEL[3]);
      b.set(u+i,v,VEL[2]);if(i<1)b.set(u+i,v+1,c.p);
      if(i%3===0&&n>8)b.set(u+i,v+3+R.int(0,n-5),VEL[3]);
    }
  }
  for(const [x,h] of [[342,24],[976,29],[1446,34],[2883,22],[3236,44],[4510,42],[5084,24],[5315,25],[6110,32],[6867,16]]){
    const u=X(x),y=base(x),a=y-h;
    if(x===3236||x===4510){
      for(let i=-6;i<6;i++)b.rect(u+i,a+6,1,path[u+i]-a-6,i<0&&i!==-6?VEL[4]:VEL[3]);
      for(let j=11;j<h-3;j+=6)b.line(u-6,a+j,u+5,a+j,VEL[3]);
      chShape(b,[u-9,a+7,u,a-2,u+8,a+7],VEL[2],VEL[3]);
      b.rect(u-3,a+9,6,6,VEL[2]);b.rect(u,a+10,1,4,c.y);
      b.rect(u,a-9,1,10,VEL[2]);b.rect(u+1,a-9,7,3,c.r);
    }else if(x===6110){
      b.rect(u-10,a+8,21,h-8,VEL[3]);
      chShape(b,[u-12,a+9,u,a,u+13,a+9],VEL[2],VEL[3]);
      for(let i=-7;i<8;i+=5)b.rect(u+i,a+12,2,6,VEL[4]);
    }else if(x===976||x===342||x===2883){
      b.line(u,y-1,u,a+4,c.n,2);chCrown(b,u,a+5,9,['n','r','o'],x);
    }else yardPine(b,u,y,h,x);
  }
  for(const a of [1106,1164,1407,4644,5006,5211])chFir(b,X(a),base(a),24+a%12,1);
  // Осадный лагерь. Ряды частокола заканчиваются у ног помостов.
  for(const [a,z] of [[320,385],[1403,1656],[3288,3380],[4015,4210],[4408,4492],[4610,4784]]){
    for(let u=X(a);u<=X(z);u+=3){
      const y=path[u],h=10+u%4;
      b.rect(u-1,y-h,3,h,TUSH2);b.rect(u,y-h,1,h-1,c.N);
      b.set(u,y-h-1,TUSH2);b.rect(u-1,y-6,3,2,TUSH);
    }
  }
  for(const x of [3506,4110,4277,4707]){
    const u=X(x),y=base(x),v=y-(x===3506?14:21);
    for(let i=-9;i<=9;i++)if(path[u+i]>y)b.rect(u+i,y,1,path[u+i]-y,TUSH2);
    chShape(b,[u-10,y,u,v,u+10,y],c.S);
    chShape(b,[u-1,v+2,u+8,y,u+1,y],c.s,TUSH2);
    b.line(u,v-3,u,v,TUSH2,2);
    chShape(b,[u-4,y,u,v+9,u+3,y],c.d,TUSH);
    b.line(u-1,v+2,u-9,y,TUSH2);
  }
  for(const x of [1740,3740])innChartGate(b,X(x),base(x),path,x===3740);
  innChartHouse(b,X(525),base(525));
  if(!T.innWagon){
    const u=X(912),v=base(912);
    b.rect(u-5,v-9,11,6,TUSH);b.rect(u-4,v-8,9,4,c.n);
    b.rect(u-5,v-6,11,1,c.N);b.line(u+5,v-5,u+9,v-2,TUSH2);
    for(const k of [-3,3]){b.ellipse(u+k,v-2,2,2,TUSH);b.set(u+k,v-2,c.S);}
  }
  for(const [key,x] of refugeVisitors('inn'))if(key==='snorri')trackTrader(b,X(x),base(x));
  for(let u=X(5420);u<X(6853);u+=R.int(3,5)){
    if([5850,6022,6550,6800].some(a=>Math.abs(X(a)-u)<5)||u>X(6188)&&u<X(6362))continue;
    const y=path[u],v=y-R.int(7,17),s=R.int(-3,3);
    b.line(u,y,u+s,v,TUSH2,2);b.line(u,y-1,u+s,v,c.S);
    b.line(u+s-2,v+2,u+s+2,v+2,TUSH);b.set(u+s,v-1,TUSH);
  }
  for(const a of [5579,5993,6401,6742]){
    const x=X(a),y=base(a);
    b.rect(x,y-32,2,32,TUSH);b.rect(x-4,y-32,10,2,TUSH);b.rect(x-3,y-30,7,14,c.r);
    b.rect(x-2,y-30,1,13,c.R);b.line(x-2,y-20,x+2,y-26,c.y);
    b.rect(x-3,y-16,2,2,c.r);b.rect(x+2,y-16,2,3,c.r);
  }
  if(!T.sonToken){
    const u=X(INN_SWORD),y=base(INN_SWORD);
    if(T.sonFound){b.ellipse(u,y-3,3,3,TUSH);b.ellipse(u,y-3,2,2,c.y);b.set(u,y-3,c.r);}
    else chAt(b,CHSIGN.skull,u,y);
  }
  decks();
  const x=X(7000),y=base(7000);
  for(const s of [-1,1]){
    const e=path[x+s*6];
    b.rect(x+s*6-1,y-21,2,e-y+22,TUSH);b.rect(x+s*6,y-19,1,e-y+19,c.n);
    b.rect(x+s*6-2,e-2,4,2,TUSH);
    b.line(x+s*6,y-14,x+s*2,y-20,TUSH,2);
    b.rect(x+s*6-1,y-13,2,3,c.y);
  }
  b.path([x-9,y-22,x-7,y-21,x,y-23,x+7,y-21,x+9,y-22],TUSH,3);
  b.path([x-8,y-22,x,y-24,x+8,y-22],c.N);
  b.rect(x-6,y-4,12,2,TUSH);b.rect(x-3,y-2,6,2,c.d);
  for(let a=-4;a<=4;a+=2)b.rect(x+a,y-17+rn(Math.cos(a*.5)),1,3,a%4===0?c.r:c.Y);
  b.path([x-5,y-18,x,y-16,x+5,y-18],TUSH2);
  // Дождь над трактом переходит в закат за вторым древком.
  const west=X(780);
  for(let i=0;i<32;i++){
    const u=west+R.int(0,157),v=R.int(31,67);
    b.line(u,v,u-2,v+5,VEL[4]);
  }
  const w=X(5668),v=48;
  b.ellipse(w,v,17,17,VEL[4]);b.ellipse(w,v,16,16,c.p);
  for(let i=0;i<5;i++){
    const u=w-36+R.int(-6,24),a=v+9+i*3;
    b.rect(u,a,R.int(37,52),2,VEL[4]);b.rect(u+10,a,30,1,VEL[5]);
  }
  for(const [u,z] of [[w-41,44],[w-54,52],[w-29,52]])b.path([u-4,z-1,u-2,z-1,u,z+1,u+2,z-1,u+5,z-2],TUSH2);
  return b;
}
Object.assign(INN_LEAF,{art:innChart,tap:innChartPick});
