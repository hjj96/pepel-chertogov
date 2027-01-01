'use strict';
/* Вырванный лист караульной книги. Между верхней дверью и скамьёй
   уцелел узкий проём. Чернила под полом проступают у спуска. */
const watchSeen=()=>!!(G.roam||G.taken.watchFound||G.taken['throne-chest2']);
function watchSpot(x,h=0){
  const m=CHLAND.throne.M;
  return [chX(m,x),m.y-clamp(h,-LASTHALL.low,0)/m.k];
}
function watchPages(){
  const T=G.taken,s=LAND.id==='throne'?northR():null,low=-LASTHALL.low;
  const Q=(x,h,dy,label,r=10,dx=0)=>{
    const [u,v]=watchSpot(x,h);return{x,h,u:rn(u)+dx,v:rn(v)-dy,r,label};
  };
  return [
    Q(NIGHTWATCH.ka,0,15,T.watchRest?'Кари · смена окончена':'Кари · товарищ по караулу'),
    Q(815,0,12,T.watchRest?'Длинный очаг · огонь вернулся':'Длинный очаг · щит к щиту',13),
    Q(1062,0,10,T['throne-chest0']?'Уголёк · пусто':'Уголёк · сундук',7),
    Q(LASTHALL.trap,0,0,'Спуск через прогар',9),
    Q(NIGHTWATCH.rope,0,39,s?.watch?.lamp?.s==='down'?'Оборванный канат':'Канат держит люстру',11,8),
    Q(1725,0,14,T['tale-throne']?'Клятва исполнена':'Скамья · старая клятва'),
    Q(1870,0,10,T['throne-chest1']?'Остывшая печь · пусто':'Походный запас',8),
    Q(LASTHALL.veil,0,31,G.won.throne?'Пелена рассеялась':
      kariGuard()===1?'Щит Кари · укроет от первого столпа':kariGuard()===2?'Щит Кари · исполнил долг':'Дверь в тронный зал',12),
    Q(LASTHALL.seat,0,50,NORTH_ENDS[T.ending]?.[0]||(G.won.throne?'Трон · реши судьбу Чертога':'Король · прерви руну'),21),
    ...NIGHTWATCH.marks.map((x,i)=>Q(x,low,18,NIGHTWATCH.names[i]+' · '+['копьё','меч','топор'][i],9)),
    Q(1488,low,3,T['throne-chest2']?'Пустой сундук':'Подклеть · лютый иней',7),
    Q(LASTHALL.trap,low,6,'Цепь · наверх',7),
    Q(NIGHTWATCH.rail[2],0,29,T.watchEcho?'Пятый щит · твой пост':'Пустой крюк',8)
  ];
}
function watchChartTap(u,v){
  const dist=p=>p.x===LASTHALL.veil?
    Math.hypot(u-p.u,v-clamp(v,p.v-11,p.v+9)):Math.hypot(u-p.u,v-p.v);
  const a=watchPages().filter(p=>dist(p)<=p.r).sort((a,b)=>dist(a)-dist(b))[0];
  if(a){
    const {x,h,label}=a;
    return chPlace('throne',x,h).on?{s:label,on:true,target:{x,h,label}}:{on:false};
  }
  const m=CHLAND.throne.M,x=rn(m.x0+u*m.s),h=-LASTHALL.low;
  if(v>m.y+9&&v<m.y+51&&x>=LASTHALL.lo&&x<=LASTHALL.hi){
    const q=chPlace('throne',x,h);
    return q.on?{...q,target:{x,h,label:q.s}}:{on:false};
  }
}
function chLastHall(){
  const {M:m}=CHLAND.throne,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(981);
  const X=x=>rn(chX(m,x)),y=m.y,Y=rn(watchSpot(0,-LASTHALL.low)[1]),pages=watchPages();
  const floor=(l,r,v,h)=>{
    for(let x=l;x<=r;x++){
      const n=h+R.int(-1,3);
      for(let j=0;j<n;j++){
        const d=rn((x+(j>6?4:0))%11);
        b.set(x,v+j,j===0||j===n-1?TUSH:j===1?c.S:!d||j%6===0?TUSH2:d===2?c.s:c.d);
      }
    }
  };
  const beam=(x,v,w)=>{
    b.rect(x,v,w,6,TUSH);b.rect(x+1,v+1,w-2,4,c.n);
    b.line(x+2,v+2,x+w-2,v+2,c.N);
    for(let u=x+6;u<x+w-5;u+=10)b.path([u-2,v+3,u,v+1,u+2,v+3],c.y);
  };
  // Город на обрыве, за первой стеной.
  for(const [x,h] of [[14,22],[22,42],[31,30],[39,49],[47,34]]){
    const t=y-h;
    b.rect(x-4,t,9,h,VEL[3]);b.poly([x-7,t,x,t-7,x+7,t],VEL[2]);
    for(let j=t+6;j<y-18;j+=5)b.line(x-1,j,x-1,j+2,VEL[5]);
  }
  for(const [l,r] of [[214,1640],[1640,2270],[2270,2962]]){
    const x0=X(l),x1=X(r),v=l===2270?y-56:y-42;
    for(let x=x0+16;x<x1-9;x+=24){
      chArch(b,x,y,17,y-v-6,VEL[4]);
      b.line(x-3,v+13,x-3,y-9,VEL[3]);b.line(x+1,v+9,x+1,y-12,VEL[6]);
      b.line(x+3,v+14,x+3,y-8,VEL[6]);b.line(x-5,v+18,x+5,v+18,VEL[3]);
    }
    beam(x0,v-3,x1-x0+2);
    for(let j=-1;j<2;j+=2){
      const x=j<0?x0:x1;
      b.path([x-j*5,v-2,x-j*8,v-10,x-j*2,v-10,x-j*2,v-7],TUSH,2);
    }
    for(const x of [x0,x1])chPillar(b,x,y,7,y-v+3);
  }
  for(const j of [652,984,1412,1808,2127,2494,2886]){
    const x=X(j),h=j===984?12:j>2400?53:39;
    chPillar(b,x,y,6,h);
    for(let i=8;i<h-4;i+=11)b.line(x-2,y-i-4,x+2,y-i,c.n,2);
  }
  for(const [j,l] of [[500,15],[1092,20],[1508,12]]){
    const x=X(j),t=y-39;
    if(j===1508&&LAND.id==='throne'&&northR()?.watch?.lamp.s==='down')continue;
    b.line(x,t,x,t+l-6,TUSH);
    for(const d of [-1,1])b.line(x,t+l-6,x+d*8,t+l,TUSH);
    b.ellipse(x,t+l,9,2,TUSH);b.line(x-7,t+l,x+6,t+l,c.y);
    for(let i=-6;i<=6;i+=4)b.line(x+i,t+l-3,x+i,t+l-1,c.R);
  }
  for(const i of [0,5]){
    const {u:x}=pages[i];
    chShape(b,[x-7,y-14,x-6,y-19,x-2,y-22,x+3,y-22,x+6,y-19,x+7,y-12,x+4,y-8,x-5,y-8],T.watchRest?c.S:c.s);
    b.line(x-6,y-14,x+6,y-14,TUSH,2);b.line(x,y-21,x,y-11,c.y,2);
    b.line(x-7,y-16,x+7,y-16,c.N,2);b.line(x-7,y-6,x+8,y-6,TUSH,3);
    b.rect(x-6,y-5,2,5,c.n);b.rect(x+4,y-5,2,5,c.n);
    if(!i){b.path([x-1,y-23,x-3,y-27,x-10,y-28,x-11,y-23],c.R,3);}
  }
  const e=pages[1].u;
  b.rect(e-14,y-6,29,6,TUSH);b.rect(e-13,y-5,27,3,c.S);
  for(const d of [-9,0,9]){
    if(T.watchRest)chShape(b,[e+d-4,y-8,e+d+1,y-22,e+d+4,y-12,e+d+2,y-7],c.o);
    else{b.ellipse(e+d,y-11,6,6,TUSH);b.ellipse(e+d,y-11,5,5,c.b);b.line(e+d,y-15,e+d,y-7,c.c);b.set(e+d,y-11,c.Y);}
  }
  floor(X(0),X(3020),y,10);
  const shaft=pages[3].u,left=X(LASTHALL.lo),right=X(LASTHALL.hi);
  if(watchSeen()){
    for(const i of [9,10,11,13]){
      const {u:x}=pages[i];
      chArch(b,x,Y,21,32,VEL[3]);
      if(i===13)continue;
      b.ellipse(x,Y-18,8,8,TUSH);b.ellipse(x,Y-18,7,7,T.watchRest?c.o:c.s);
      b.line(x-2,Y-13,x-2,Y-23,TUSH,2);
      if(i===9)b.poly([x-5,Y-19,x-2,Y-24,x+1,Y-19],TUSH);
      if(i===10)b.line(x-5,Y-20,x+2,Y-20,TUSH,2);
      if(i===11)b.poly([x-2,Y-22,x+3,Y-23,x+5,Y-18,x-2,Y-18],TUSH);
    }
    floor(left-4,right+5,Y,7);
    for(const u of [left,X(1030),X(1203),X(1358),right])chPillar(b,u,Y,4,34);
    for(const d of [-4,4])b.line(shaft+d,y-1,shaft+d,Y,TUSH,2);
    for(let j=y;j<Y;j+=4)b.line(shaft-3,j,shaft+3,j,TUSH2);
  }else chAt(b,CHSIGN.ask,shaft,y+14);
  const post=pages[14].u;
  b.line(X(1808),y-39,X(2127),y-39,TUSH,2);
  b.line(post,y-39,post,y-35,c.S);
  b.ellipse(post,y-29,6,6,TUSH);
  if(T.watchEcho){
    b.ellipse(post,y-29,5,5,c.o);b.ellipse(post,y-29,4,4,c.b);
    b.line(post,y-32,post,y-26,c.Y);b.line(post-2,y-31,post+2,y-31,c.Y);
  }else b.ellipse(post,y-29,2,2,c.S);
  const door=pages[7].u;
  if(!G.won.throne)chMist(b,door,y,33);
  for(const d of [-7,7])chPillar(b,door+d,y,5,35);
  beam(door-12,y-38,25);
  // Щит на перекрестье копий, обе лапы заведены под перекладину.
  for(const d of [-1,1])b.line(door+9*d,y-49,door-8*d,y-35,TUSH,2);
  b.ellipse(door,y-42,7,7,TUSH);
  const mark=kariGuard();
  b.ellipse(door,y-42,6,6,mark===1?c.o:c.s);
  b.ellipse(door,y-42,5,5,c.n);
  if(mark){
    b.line(door,y-46,door,y-38,mark===1?c.Y:c.S);
    b.line(door-3,y-44,door+3,y-44,mark===1?c.Y:c.S);
  }else b.ellipse(door,y-42,2,2,c.S);
  const u=pages[8].u;
  for(const d of [-1,1]){
    b.path([u,y-34,u+d*13,y-43,u+d*20,y-43,u+d*23,y-49],TUSH2,2);
    b.path([u,y-25,u+d*8,y-32,u+d*22,y-33,u+d*28,y-29],TUSH2,2);
    b.line(u+d*13,y-38,u+d*13,y-15,c.N);
    b.ellipse(u+d*13,y-14,4,4,TUSH);b.ellipse(u+d*13,y-14,3,3,c.y);
    b.line(u+d*13,y-17,u+d*13,y-12,c.r);
  }
  chShape(b,[u-10,y-1,u-10,y-23,u,y-32,u+10,y-23,u+10,y-1],c.n);
  b.rect(u-7,y-23,15,15,TUSH);b.rect(u-12,y-7,25,4,c.N);
  const v=pages[8].v;
  chShape(b,[u-17,v-8,u-7,v-2,u,v-14,u+7,v-2,u+17,v-8,u+12,v+7,u-12,v+7],G.won.throne?c.s:c.y);
  b.line(u-12,v+3,u+12,v+3,c.n,2);
  for(const d of [-8,0,8])b.rect(u+d-1,v+2,3,3,T['tale-throne']?c.c:c.R);
  return b;
}
{
  const c=CHLAND.throne;
  Object.assign(c.M,{y:83,k:148/44,h:151});
  c.chests['throne-chest2']=-44;
  Object.assign(c,{art:chLastHall,tap:watchChartTap,spot:watchSpot,up:17,end:LASTHALL.seat,
    place:(x,h)=>h< -56&&x>=LASTHALL.lo-9&&x<=LASTHALL.hi+9?{s:'Подклеть караула',on:watchSeen()}:null});
}
