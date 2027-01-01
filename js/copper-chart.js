'use strict';
/* Зарубки судьи. Перед гонгом над настилом отчеканен лучший
   счёт. Под досками на обороте листа — маленький зал Хальва. */
function cupSeen(){return !!(G.roam||G.taken.cupBelow||G.taken['ring-chest0']||G.taken.cupMet);}
function cupSpot(x,h=0){
  const m=CHLAND.ring.M;
  return [chX(m,x),m.y-clamp(h||chLow(m,x),-COPPER.depth,8)/m.k];
}
function cupPages(){
  const T=G.taken,A=COPPER,s=LAND.id==='ring'?northR():null,b=s?.battle;
  const Q=(x,h,dy,label,r=10)=>{
    const [u,v]=cupSpot(x,h);return{x,h,u:rn(u),v:rn(v)-dy,r,label};
  };
  return [
    Q(A.horn,8,12,'Рог · выбрать три, шесть или девять волн',9),
    Q(A.doors[0],0,28,'Волчьи ворота · левый выход',15),
    Q(A.bell,0,10,b?.active&&b.gong?'Медь молчит до следующей волны':'Гонг · ударь, когда враги рядом',10),
    Q(A.bell,0,29,'Щиты судьи · рекорд '+(T.ringBest||0)+' из 9',11),
    Q(A.wreath,0,12,T['tale-ring']?'Суд зрителей · венок твой':T.cleanRing?'Поклонись зрителям':'Щит зрителей · выстой волну без раны',9),
    Q(A.doors[1],0,28,'Кабаньи ворота · правый выход',15),
    Q(A.hatch,0,2,'Спуск по цепи',10),
    Q(A.plaque,-A.depth,14,T.cupRivet?'Семь зарубок Хальва':'Потёртый щит',9),
    Q(541,-A.depth,4,T['ring-chest0']?'Пустой сундук':'Плата за бой',9),
    Q(A.elder,-A.depth,13,hasWear('shield:clapper')?'Хальв · Медное эхо':'Хальв · старый судья',12),
    Q(A.hatch,-A.depth,5,'Вернуться на трибуны',9)
  ];
}
function cupChartTap(u,v){
  const d=p=>Math.hypot(u-p.u,v-p.v);
  const a=cupPages().filter(p=>d(p)<=p.r).sort((a,b)=>d(a)-d(b))[0];
  const mark=(x,h,label)=>chPlace('ring',x,h).on?{s:label,on:true,target:{x,h,label}}:{on:false};
  if(a)return mark(a.x,a.h,a.label);
  const m=CHLAND.ring.M,x=rn(m.x0+u*m.s);
  if(v>m.y+9&&v<m.y+51&&x>=COPPER.lo&&x<=COPPER.hi)
    return mark(x,-COPPER.depth,'Под трибунами');
}
function chCopper(){
  const {M:m}=CHLAND.ring,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(7547);
  const X=x=>rn(chX(m,x)),y=m.y,Y=rn(cupSpot(0,-COPPER.depth)[1]),A=COPPER;
  const beam=(x,v,w,h=5)=>{
    b.rect(x,v,w,h,TUSH);b.rect(x+1,v+1,w-2,h-2,c.n);
    b.line(x+1,v+1,x+w-2,v+1,c.N);
    for(let i=3;i<w-1;i+=7)b.set(x+i,v+2,c.y);
  };
  const crest=(x,v,k)=>{
    b.ellipse(x,v,4,4,TUSH);b.ellipse(x,v,3,3,k?c.o:c.s);
    b.line(x-2,v-1,x-1,v-2,k?c.Y:c.S);b.rect(x-1,v-1,2,2,k?c.y:TUSH2);
  };
  const banner=(x,v,d)=>{
    b.line(x,v+16,x,v-7,TUSH);b.rect(x-1,v-8,3,3,TUSH);b.set(x,v-7,c.y);
    chShape(b,[x,v-5,x+13*d,v-3,x+9*d,v,x+12*d,v+3,x,v+1],c.r);
    b.line(x+d,v-4,x+d*7,v-2,c.o);
  };
  // Две дуги зрителей. Под каждой стеной — подлинные ворота.
  for(let i=0;i<2;i++){
    const l=115+i*139;
    for(let u=l;u<l+119;u++){
      const n=rn(Math.cos((u-l)*.05)*4),v=y-25+n;
      b.rect(u,v,1,16-n,VEL[4]);
      for(let j=2;j<12;j+=5)b.set(u,v+j,TUSH2);
      if(u%6===0){
        const z=R.int(2,7);
        b.rect(u-1,v-z,3,z,VEL[2]);b.set(u+1,v-z,VEL[5]);
        b.line(u,v-z+4,u+R.int(-3,3),v-z-2,VEL[2]);
      }
    }
  }
  for(const [x,v] of [[121,y-35],[185,y-32],[315,y-32],[375,y-35]])banner(x,v,1);
  // Слева от рога под навесом прилавок, огонь и дорога домой.
  const h=X(A.horn);
  for(const x of [36,92])beam(x,y-27,5,26);
  beam(34,y-30,65);
  chShape(b,[29,y-29,66,y-46,105,y-29],c.n);
  b.path([30,y-31,66,y-48,106,y-31],TUSH,2);
  for(const x of [49,60,71,82])crest(x,y-24,0);
  beam(34,y-3,93,7);
  chShape(b,[h-8,y-16,h-1,y-16,h+4,y-22,h+9,y-18,h+3,y-12,h-7,y-14],c.y);
  b.path([h-3,y-4,h,y-13,h+4,y-4],TUSH,2);b.line(h+3,y-23,h+10,y-18,c.r,2);
  beam(124,y,283,7);
  for(const [k,u] of A.doors.entries()){
    const x=X(u),v=y-28;
    for(const d of [-1,1]){
      const z=x+14*d;
      beam(z-2,v,5,28);
      b.rect(z-1,v+5,3,13,c.r);b.rect(z-1,v+6,3,2,c.y);
    }
    for(let j=-9;j<=10;j+=3)b.line(x+j,y-1,x+j,v+2,TUSH);
    b.rect(x-11,v+7,23,2,c.d);b.rect(x-11,v+16,23,2,c.d);
    beam(x-19,v,39);
    chShape(b,[x-21,v,x,v-11,x+21,v],c.n);
    // Волчьи уши и белые клыки по сторонам пятака.
    for(const d of [-1,1]){
      const l=x+6*d;
      chShape(b,[l,v,l+d*2,v-(k?6:11),x,v-4],c.N);
    }
    b.ellipse(x,v,7,6,TUSH);b.ellipse(x,v,6,5,c.o);
    for(const d of [-1,1]){
      b.line(x+d*5,v-3,x+d*2,v-1,TUSH);b.set(x+d*3,v-1,c.Y);
      if(k)b.path([x+d*3,v+4,x+d*6,v+3,x+d*7,v],c.w,2);
    }
    b.ellipse(x,v+3,k?4:2,k?3:2,c.n);
    for(const d of [-1,1])b.set(x+d*(k?2:1),v+3,c.k);
  }
  const u=X(A.bell);
  for(const d of [-1,1]){
    beam(u+37*d-2,y-36,5,36);banner(u+37*d,y-46,d);
    b.line(u+34*d,y-14,u+22*d,y-27,TUSH,2);
  }
  beam(u-42,y-34,85,11);
  for(let i=-4;i<=4;i++)crest(u+i*9,y-29,i+4<(T.ringBest||0));
  b.ellipse(u,y-11,10,10,TUSH);b.ellipse(u,y-11,9,9,c.o);
  b.ellipse(u,y-11,7,7,c.n);b.ellipse(u,y-11,5,5,c.y);b.ellipse(u,y-11,2,2,c.o);
  b.set(u-2,y-14,c.w);
  const a=X(A.wreath);
  b.ellipse(a,y-10,9,9,TUSH);b.ellipse(a,y-10,8,8,T.cleanRing?c.y:c.g);
  b.ellipse(a,y-10,6,6,c.n);
  for(const d of [-1,1]){
    b.line(a,y-11,a+d*3,y-14,c.Y);b.line(a,y-10,a,y-6,c.Y);
    b.line(a+d*2,y-4,a+d*5,y-1,c.r,2);
  }
  for(const q of A.stops){
    const x=X(q);
    b.rect(x-3,y-3,7,4,TUSH);b.rect(x-2,y-2,5,2,c.s);
  }
  const z=X(A.hatch);
  b.rect(z-4,y-2,9,10,TUSH);chLadder(b,z,y-1,y+14);
  if(!cupSeen()){chAt(b,CHSIGN.ask,z,y+24);return b;}
  for(const q of A.walls){
    const x=X(q);
    beam(x-1,y+7,4,Y-y-7);
    for(const d of [-1,1])b.line(x,y+21,x+7*d,y+7,TUSH,2);
  }
  beam(X(A.lo),Y,X(A.hi)-X(A.lo),7);
  for(const j of A.lamps){
    const x=X(j);
    b.line(x,y+6,x,Y-26,TUSH);chAt(b,CHSIGN.candle,x,Y-19);
  }
  chLadder(b,z,y+2,Y);
  const e=X(A.elder),p=X(A.plaque);
  if(!hasWear('shield:clapper')){
    b.ellipse(p,Y-14,6,6,TUSH);b.ellipse(p,Y-14,5,5,c.b);
    b.path([p-3,Y-17,p,Y-14,p+3,Y-17],c.y);b.line(p,Y-14,p,Y-11,c.y);
    if(!T.cupRivet)b.set(p+2,Y-18,c.w);
  }
  for(let i=0;i<7+(hasWear('shield:clapper')?1:0);i++)b.line(p-4+i,Y-7,p-5+i,Y-4,TUSH2);
  b.ellipse(e,Y-16,4,4,TUSH);b.ellipse(e-1,Y-16,3,3,c.S);
  b.rect(e-2,Y-15,4,5,c.p);b.set(e-3,Y-16,TUSH);
  chShape(b,[e-3,Y-12,e+3,Y-12,e+5,Y-1,e-5,Y-1],c.r);
  b.line(e-3,Y-10,e-7,Y-14,TUSH,2);b.line(e-7,Y-9,e-7,Y-18,c.n);
  b.rect(e-10,Y-18,7,3,TUSH);
  return b;
}
{
  const c=CHLAND.ring;
  Object.assign(c.M,{y:83,k:COPPER.depth/44,h:151});
  c.chests['ring-chest0']=-44;
  Object.assign(c,{art:chCopper,tap:cupChartTap,spot:cupSpot,
    place:(x,h)=>h< -56&&x>=COPPER.lo-9&&x<=COPPER.hi+9?{s:'Под трибунами',on:cupSeen()}:null});
}
