'use strict';
/* Страница Лога. Ёлки удерживают верхний шнур, он держит
   каждый следующий ярус. Светлая нить всегда ведёт вверх,
   киноварь отмечает растяжку с колокольцем. */
const LOG_PAGE=northSurfaceSheet('web',552,178,132);
LOG_PAGE.M.k=2.65;
const logRungs=()=>LOG_PAGE.lists.LADDERS;
const logThreads=()=>LAND.id==='web'&&northR()?.webs?.length?northR().webs:
  SILK_NESTS.map(([x,h,anchor,px])=>({x,h,anchor,px}));
function logSignals(){
  const live=LAND.id==='web';
  return logThreads().map(q=>{
    const {x,h,px,anchor}=q;
    const floor=h||chLow(LOG_PAGE.M,x);
    const above=LOG_PAGE.lists.LEDGES.find(l=>x>l.x0&&x<l.x1&&l.h>h);
    const rise=q.high??(anchor!=null?SILK_DROP:above?above.h-floor-6:62);
    const [u,v]=chSpot('web',x,h),[z,w]=chSpot('web',px,h);
    const length=rn(rise/LOG_PAGE.M.k),ring=!!(!q.cut&&q.ring>0);
    const burn=live&&northR().burning?.find(a=>a.q===q);
    return {q,x,h,px,anchor,u:rn(u),v,z:rn(z),w,top:v-length,bell:v-rn(length*.54),burn,ring};
  });
}
function logSelect(u,v){
  const {M:m}=LOG_PAGE;
  const x=m.x0+u*m.s,live=LAND.id==='web';
  const choices=[];
  const point=(x,h,label,i,j,r=6,priority=0)=>{
    const d=Math.hypot(u-i,v-j);
    if(d<=r)choices.push({x,h,label,d:d+priority});
  };
  for(const a of SPINDLES){
    if(silkHome(a)){
      const [i,j]=chSpot('web',a.home,0);
      point(a.home,0,a.name+' · '+a.role,i,j-10,6);continue;
    }
    const p=NORTH.web.prizes[a.n],[i,j]=chSpot('web',p[0],p[2]);
    point(p[0],p[2],'Белая люлька · '+a.name,i,j-8,8);
    point(p[0],p[2],'Белая люлька · '+a.name,i,j-20,5);
  }
  for(const {q,x,h,px,u:i,v:j,z,w,bell,ring,burn} of logSignals()){
    if(!q.empty)point(px,h,burn?'Гнездо горит':'Гнездо пауков',z,w-3,4);
    if(!q.cut&&!q.empty)point(x,h,ring?'Тревога · колокольчик':'Сигнальная нить',i,bell,6);
    if(q.cut&&!q.empty&&chPlace('web',x,h)?.on)point(x,h,'Срезанная нить',i,j-2,3,1);
  }
  for(const l of logRungs()){
    const [i,j]=chSpot('web',l.x,l.h0),v0=chSpot('web',l.x,l.h1)[1];
    if(v<v0-2||v>j+2||Math.abs(i-u)>3.5)continue;
    const status=live&&l.off?'Прядь оборвана · срастается':silkWood(l)?'Лестница':'Белая прядь';
    point(l.x,v<(j+v0)/2?l.h1:l.h0,status,i,v,4,1);
  }
  const pluck=1912,spot=chSpot('web',pluck,0);
  point(pluck,0,northTaleDone('web')?'Колодец норн · песня сыграна':'Колодец норн · три струны',spot[0],spot[1]-10,10);
  const mid=SILK_LAND.things.PASS.mid,gate=chSpot('web',mid,0);
  point(mid,0,'Чёрный станок · веретён '+(G.taken.silkSaved||0)+' из 3',gate[0],gate[1]-24,15);
  for(const f of northFires('web')){
    const [i,j]=chSpot('web',f.x,f.h);
    if(Math.hypot(u-i,v-j+4)<4)return null;
  }
  const chest=northChestPick('web',u,v);
  if(chest)return chest;
  if(choices.length){
    const {x,h,label}=choices.sort((a,b)=>a.d-b.d)[0];
    return chPlace('web',x,h)?.on?{on:true,s:label,target:{x,h,label}}:{on:false};
  }
  // Нажатие на верхнюю доску не ставит отметку под ногами
  // и не выбирает жителя у костра двумя этажами ниже.
  for(const l of LOG_PAGE.lists.LEDGES){
    if(x<l.x0||x>l.x1||Math.abs(v-chSpot('web',x,l.h)[1])>4)continue;
    if(!chPlace('web',x,l.h)?.on)return {on:false};
    const label=l.h>100?'Верхний настил':'Средний настил';
    return {on:true,s:label,target:{x:rn(x),h:l.h,label}};
  }
}
function logTree(b,x,y,top,first){
  const bark=first?VEL[3]:VEL[4],r=first?VEL[4]:VEL[5];
  b.rect(x-1,top,3,y-top+1,bark);b.rect(x,top,2,y-top,r);
  b.path([x-3,y,x,y-5,x+3,y],bark,2);
  for(let n=0;n<4;n++){
    const v=top+n*7,w=3+n*2;
    for(const d of [-1,1]){
      const j=x+w*d;
      b.line(x,v,j,v+7,bark);
      b.line(j,v+7,j+1,v+10,r);
      if(n)b.line(x+(w-3)*d,v+5,j-d,v+11,bark);
    }
    if(!n)b.rect(x,v-5,1,7,bark);
  }
}
function logCanopy(b,X,base){
  const rope=new Int16Array(b.w);
  const knots=[[361,53],[598,42],[813,36],[1041,33],[1184,37],[1386,32],[1639,41],
    [1827,38],[2073,32],[2222,26],[2382,30],[2653,35],[2840,32],[3134,42],[3452,51],[3680,46]];
  for(const [x,v] of knots)logTree(b,X(x),base(x),v-10,x===598||x===3452);
  for(let j=1;j<knots.length;j++){
    const [l,h]=knots[j-1],[r,v]=knots[j],a=X(l),z=X(r);
    for(let i=a;i<=z;i++){
      const t=(i-a)/(z-a),k=rn(lerp(h,v,t)+12*t*(1-t));
      if(i>a)b.line(i-1,rope[i-1],i,k,VEL[3]);
      b.set(i,k+1,VEL[6]);rope[i]=k;
    }
    for(const u of [a,z]){b.rect(u-1,rope[u]-1,3,3,VEL[3]);b.set(u,rope[u],VEL[7]);}
  }
  return rope;
}
function logStairs(b,l,X,Y){
  const c=CHPAL,x=X(l.x),a=Y(l.h1),z=Y(l.h0);
  if(silkWood(l)){chLadder(b,x,a+1,z);return;}
  if(l.off&&LAND.id==='web'){
    const n=1-smooth(l.grow/1.82);
    const down=a+3+rn((z-a-5)*n);
    b.line(x-2,a+2,x-1,down,c.p);b.line(x+2,a+2,x+1,down+1,c.p);
    b.set(x-1,z-1,c.p);b.set(x,z-2,c.p);return;
  }
  for(const d of [-1,1]){
    b.rect(x+2*d,a+3,1,z-a-3,c.d);b.rect(x+d,a+3,1,z-a-3,c.w);
  }
  for(let j=a+4;j<z-1;j+=4){
    b.line(x-1,j,x+1,Math.min(j+2,z-1),c.p);
    b.line(x+1,j,x-1,Math.min(j+2,z-1),c.p);
  }
  b.rect(x-2,z-1,5,1,c.S);
}
function logAlarms(b,X,Y){
  const c=CHPAL;
  for(const {q,u,v,z,w,anchor,top,bell,ring,burn} of logSignals()){
    if(q.empty)continue;
    if(anchor!=null)b.path([X(anchor),top-4,u,top,u,top+1],TUSH2,2);
    // Нижняя жила догорает в том же направлении, что и в самом Логу.
    if(!q.cut||burn){
      const t=burn?burn.t/.4:0,i=rn(lerp(u,z,t)),j=rn(lerp(v-4,w-6,t));
      b.line(i,j,z,w-6,c.r);
      if(burn)b.ellipse(i,j,1.8,2.4,c.o);
    }
    if(!q.cut){
      b.line(u,top+1,u,v-1,c.R);
      b.ellipse(u,bell,2,2,TUSH);
      b.rect(u-1,bell-1,3,3,ring?c.y:c.r);b.rect(u-2,bell+1,5,1,c.R);
      b.set(u,bell-1,c.Y);b.set(u,bell+2,TUSH);
      if(ring)for(const d of [-1,1])b.line(u+3*d,bell,u+5*d,bell-2,c.r);
    }else b.rect(u-1,v-2,3,2,VEL[3]);
    b.ellipse(z,w-3,3,3,c.d);b.ellipse(z,w-4,2,3,c.s);
    for(const [dx,dy] of [[0,6],[-1,4],[1,3]])b.set(z+dx,w-dy,c.R);
    b.line(z-2,w-1,z+2,w-1,TUSH2);
  }
}
function logLoom(b,x,y){
  const c=CHPAL;
  for(const d of [-1,1]){
    chPillar(b,x+d*7,y,5,33);
    b.rect(x+d*7-3,y-17,7,3,TUSH);
    b.rect(x+d*7-3,y-17,6,1,c.S);
  }
  if(!G.won.web)chMist(b,x,y,28);
  b.rect(x-11,y-34,23,6,TUSH);b.rect(x-10,y-33,21,4,c.d);
  for(const d of [-1,1])b.rect(x+10*d,y-43,1,10,TUSH);
  b.rect(x-12,y-43,25,2,TUSH);b.rect(x-11,y-43,22,1,c.n);
  for(let i=0;i<3;i++){
    const u=x+6*(i-1),lit=silkHome(SPINDLES[i]);
    b.rect(u,y-42,1,7,TUSH);
    b.rect(u-1,y-40,3,4,lit?[c.o,c.b,c.R][i]:c.n);
    b.set(u,y-39,lit?c.Y:c.N);
  }
}
function logWebbedHall(b,X,Y,base){
  const c=CHPAL,x=X(4107),y=base(4107);
  for(const [u,z,a,v] of SILK_FRAME){
    const l=Y(a),r=Y(v);
    chPillar(b,X(u),base(u),4,base(u)-l);
    chPillar(b,X(z),base(z),4,base(z)-r);
    b.line(X(u),l,X(z),r,TUSH,2);b.line(X(u),l,X(z),r,c.N);
  }
  const ends=[[X(3846),Y(190)],[x,Y(247)],[X(4334),Y(173)],[X(4334),y-13],
    [x,y-8],[X(3846),y-11]];
  for(const [u,h] of ends)b.line(x,y-48,u,h,VEL[4]);
  for(let i=1;i<=3;i++){
    const points=ends.map(([u,h])=>[rn(lerp(x,u,.222*i)),rn(lerp(y-48,h,.222*i))]);
    b.path([...points.flat(),...points[0]],i===2?c.p:VEL[4]);
  }
  if(G.won.web){
    b.path([x-9,y-22,x-2,y-14,x-9,y-5,x+9,y-9,x+5,y-21],VEL[3]);
    chAt(b,CHSIGN.raven,x+7,y-11);
    return;
  }
  for(const d of [-1,1])for(let i=0;i<4;i++){
    const u=x+d*(9+i*3),v=y-7-6*i;
    b.path([x+d*3,y-12,u,v,u+2*d,y-1],TUSH,2);
    b.path([x+d*3,y-12,u,v,u+2*d,y-1],c.d);
    b.set(u,v,c.S);
  }
  b.ellipse(x,y-13,8,7,TUSH);b.ellipse(x-1,y-15,6,4,c.d);
  b.ellipse(x,y-23,5,5,TUSH);b.ellipse(x,y-23,4,4,c.S);
  b.rect(x-3,y-23,7,2,TUSH);b.set(x-1,y-23,c.R);b.set(x+2,y-23,c.R);
  for(const d of [-1,1])b.line(x+d*7,y-13,x+d*12,y-33,c.S,2);
}
function logChart(){
  const {M:m,lists:t}=LOG_PAGE,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken;
  const X=x=>rn(chX(m,x)),Y=h=>rn(m.y-h/m.k),profile=chGround(b,m,{gap:x=>t.PITS.some(l=>x>=l.x0&&x<l.x1)});
  const base=x=>profile[X(x)];
  for(const x of [91,280,470,710,978,1190,1350,1568,1877,2104,2260,2518,2860,3110,3409,3620,3940,4300,4407])
    chFir(b,X(x),base(x),13+x%18,1+(x%2));
  const rope=logCanopy(b,X,base);
  const ceiling=(x,h)=>{
    let v=rope[X(x)];
    for(const l of t.LEDGES)if(x>l.x0&&x<l.x1&&l.h>h)v=Math.max(v,Y(l.h)+1);
    return v;
  };
  // Два узла на пролёт. Если сверху второй мосток,
  // верёвка приходит к нему, не проходит насквозь.
  for(const [i,l] of t.LEDGES.entries()){
    const wood=[0,3,6,7,10].includes(i),y=Y(l.h),a=X(l.x0),z=X(l.x1);
    for(const u of [l.x0+13,l.x1-13]){
      const x=X(u),v=ceiling(u,l.h);
      b.line(x,y-3,x,v,VEL[3]);b.rect(x-1,v,3,1,TUSH2);
      b.path([x-1,y+1,x,y-4,x+2,y+1],TUSH2);
    }
    b.rect(a,y,z-a+1,3,TUSH);b.rect(a+1,y+1,z-a-1,1,wood?c.N:c.S);
    const mid=(a+z)>>1;
    b.path([a,y+2,mid,y+5,z,y+2],wood?c.n:c.p);
  }
  for(const r of logRungs())logStairs(b,r,X,Y);
  for(const p of northPrizes('web')){
    if(p.k!=='captive'||T[p.key])continue;
    const x=X(p.x),v=Y(p.h);
    b.line(x,ceiling(p.x,p.h),x,v-12,c.p);
    b.ellipse(x,v-8,4,8,TUSH);b.ellipse(x,v-8,3,7,c.S);
    for(let i=0;i<3;i++)b.line(x-2,v-5-i*3,x+2,v-3-i*3,c.w);
    b.rect(x-2,v-12,5,2,c.d);b.set(x,v-12,c.y);
  }
  logAlarms(b,X,Y);
  for(const [i,a] of SPINDLES.entries())if(silkHome(a)){
    const x=X(a.home),y=base(a.home);
    b.rect(x-2,y-7,5,7,TUSH);
    b.rect(x-1,y-6,3,5,[c.o,c.b,c.R][i]);b.set(x,y-8,c.y);
  }
  const x=X(1912),y=base(1912);
  b.rect(x-6,y-5,13,6,TUSH);b.rect(x-5,y-4,11,3,c.s);
  b.path([x-6,y-5,x+3,y-23,x+5,y-5],TUSH,2);
  for(let j=0;j<3;j++){
    const i=x-3+3*j;
    b.line(i,y-9-j*6,i,y-5,silkHome(SPINDLES[j])?c.c:c.p);
  }
  const u=X(3477),z=X(3599);
  b.line(u,base(3477),u,base(3477)-23,TUSH);b.line(z,base(3599),z,base(3599)-24,TUSH);
  chShape(b,[u-2,base(3477)-23,z,base(3599)-25,z+2,base(3599)-20,u+1,base(3477)-18],c.n);
  const mid=SILK_LAND.things.PASS.mid;
  logLoom(b,X(mid),base(mid));logWebbedHall(b,X,Y,base);
  return b;
}
Object.assign(LOG_PAGE,{tap:logSelect,art:logChart,end:4107,up:42});
