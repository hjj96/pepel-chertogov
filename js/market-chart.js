'use strict';
/* Двор на обороте листа. У мастера своя вывеска. В пути остаётся
   пустой ромб, такой же, как возле сложенных инструментов. */
const courtPresent=k=>courtGathered()||refugeHere(k);
const COURT_PINS={
  ferrier:[45,0],helga:[52,1],una:[48,2],snorri:[57,3],gudrun:[48,4],
  ranveig:[36,5],alvis:[56,6],tumi:[41,7],yorunn:[60,8],dice:[48,9],leiv:[48,10],raven:[64,11]
};
function courtNotes(){
  const m=CHLAND.refuge.M,T=G.taken;
  const place=(x,h,s,r=9,k='')=>({x,u:rn(chX(m,x)),v:rn(m.y-chLow(m,x)/m.k)-h,label:s,r,k});
  const all=courtAddresses().map(([k,x,name])=>{
    const f=REFUGE_FOLK[k],role=f?.role||(k==='tumi'?'Звонарь':'Свечница');
    const hint=f?.find||(k==='tumi'?'Ладейный склеп':'Подклеть');
    return place(x,COURT_PINS[k][0],courtPresent(k)?name+' · '+role:name+' · '+hint,10,k);
  });
  const door=(x,id)=>all.push(place(x,16,'Путь · '+northTitle(id),8));
  door(70,'road');door(682,'harvest');door(1523,'isles');door(2100,'ring');
  if(T.courtHatch)door(283,'undercroft');
  if(courtPresent('ferrier'))all.push(place(PIER_TONGUE,-12,T.courtSong?'Семь огней на озере':T.pierCut&&!T.pierTongue?'Язычок на досках':'Сеть паромщика',8));
  if(northTaleSeen('refuge'))all.push(place(986,15,T['tale-refuge']?'Мурлык · пряжка найдена':'Мурлык у огня',7));
  if(T.skyInk&&!T.skyAnswer)all.push(place(1151,-11,'Письмо с островов',8));
  all.push(place(1190,19,'Путевой камень · карта мира',8));
  if(courtPresent('leiv'))all.push(place(LEIV_BOX,6,T.forgive?'Сундук Лейва':'Алая пломба',7));
  return all;
}
function courtChartTap(u,v){
  const [a,y]=chSpot('refuge',1090,0);
  if(Math.hypot(u-a,v-y+4)<7)return;
  // Пустой и занятый участок имеют разные подписи. За туманом ничего не выдаём.
  const d=q=>Math.hypot(u-q.u,v-q.v),rank=q=>Math.min(d(q),q.k?Math.hypot((u-q.u)*1.12,(v-y+16)*.79)+3:Infinity);
  const mark=courtNotes().filter(q=>rank(q)<=q.r).sort((a,b)=>rank(a)-rank(b))[0];
  if(!mark)return;
  const {x,label}=mark;
  return chPlace('refuge',x,0).on?{s:label,on:true,target:{x,h:0,label}}:{on:false};
}
function chMarket(){
  const m=CHLAND.refuge.M,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(7744);
  const X=x=>rn(chX(m,x)),top=chGround(b,m,{gap:x=>x<303,stone:()=>true});
  const Y=x=>top[X(x)];
  const line=(x,y,w,h,t=c.n)=>{b.rect(x,y,w,h,TUSH);if(w>2&&h>2)b.rect(x+1,y+1,w-2,h-2,t);};
  const dot=(x,y,r,d,f)=>{b.ellipse(x,y,r,d,TUSH);b.ellipse(x,y,r-1,d-1,f);};
  const kite=(x,y,d,t)=>chShape(b,[x,y-d,x+d,y,x,y+d,x-d,y],t);
  const firs=[[16,21],[80,25],[108,31],[114,18],[140,34],[175,27],[186,19],[235,15],[274,22],[301,33],[333,23],[354,24],[383,21],[414,27],[421,17]];
  for(const [x,h] of firs)chFir(b,x,top[x],h,R.int(0,2));
  // Причал лежит на сваях. Под ним виден проход, если найден люк.
  const deck=Y(210),end=X(303);
  for(let i=0;i<5;i++){
    const y=deck+7+i*3;
    for(let x=14;x<end;x+=R.int(4,8))b.line(x,y,x+R.int(2,5),y,c[i%2?'b':'s']);
  }
  for(let x=17;x<end-4;x+=12){
    line(x-1,deck,3,14);b.line(x+1,deck+8,x+6,deck+3,TUSH);
  }
  line(14,deck,end-13,4,c.N);
  for(let a=15;a<end;a+=5)b.set(a,deck+1,c.y);
  if(T.courtHatch){
    const u=X(283);line(u-3,deck,7,5,TUSH);chLadder(b,u,deck+1,deck+18);
  }
  if(T.courtSong)for(let i=0;i<7;i++){
    const x=17+i*7,y=deck+18+i%2*4;
    b.rect(x-2,y,5,1,TUSH);b.set(x,y-1,c.R);b.set(x,y-2,c.y);
  }
  for(const q of [70,2100]){
    const x=X(q),v=Y(q);
    for(const d of [-1,1]){
      const z=x+10*d;
      line(z-2,v-32,5,32);chShape(b,[z-3,v-32,z,v-38,z+3,v-32],c.n);
      dot(z,v-17,4,4,q===70?c.b:c.R);b.rect(z-1,v-18,2,2,c.y);
    }
    line(x-14,v-29,29,5,c.n);b.line(x-12,v-28,x+12,v-28,c.N);
    for(let a=-9;a<13;a+=6)b.rect(x+a,v-27,2,1,c.y);
  }
  for(const q of [682,1523]){
    const x=X(q),v=Y(q);
    line(x-1,v-25,3,26);kite(x,v-24,4,q===682?c.o:c.c);
  }
  // Ясень и огни. Число фонариков совпадает с числом открытых дворов.
  const root=X(995),v=Y(995);
  for(const [p,w] of [[[root+5,v-2,root-4,v-26,root-6,v-47,root-1,v-61],6],
    [[root-4,v-25,root+9,v-44,root+29,v-51],4],[[root-4,v-34,root-17,v-50,root-16,v-61],3],
    [[root+7,v-43,root+12,v-56,root+24,v-67],3]]){
    b.path(p,TUSH,w);b.path(p,c.n,w-2);
  }
  for(const [a,d,r] of [[-13,55,10],[2,62,15],[22,65,11],[29,55,8],[6,52,10],[-5,72,8]]){
    for(let i=0;i<15;i++){
      const dx=R.int(-r,r),h=R.int(3,6),u=root+a+dx,y=v-d+R.int(-h,h);
      dot(u,y,h,h-1,R.pick([c.r,c.R,c.o,c.o]));
      b.rect(u-h+2,y-2,2,1,c.y);
    }
  }
  let i=0;
  for(const k of Object.keys(REFUGE_FOLK)){
    const a=208+i*3,y=v-46+rn(5*Math.sin(i/9*Math.PI));
    b.line(a,y,a+3,v-46+rn(5*Math.sin((i+1)/9*Math.PI)),TUSH);
    b.line(a,y,a,y+4,TUSH);b.rect(a-1,y+3,3,4,TUSH);b.rect(a,y+4,1,2,courtPresent(k)?c.Y:c.s);i++;
  }
  const hearth=X(1090),hy=Y(1090);
  for(const d of [-1,1])chPillar(b,hearth+d*7,hy,4,4);
  line(hearth-13,hy,27,5,c.s);kite(hearth,hy+4,4,c.y);b.set(hearth,hy+4,TUSH);
  const sx=X(1190),sy=Y(1190);
  chPillar(b,sx,sy,8,19);dot(sx,sy-19,7,7,c.b);kite(sx,sy-19,4,c.y);b.set(sx,sy-19,c.Y);
  if(T.skyInk&&!T.skyAnswer){
    const x=X(1151);line(x-5,sy+8,11,7,c.Y);b.path([x-4,sy+9,x,sy+12,x+4,sy+9],c.r);
  }
  const shop=(x,y,color)=>{
    line(x-9,y-14,19,15,c.N);
    for(let a=x-7;a<x+9;a+=3)b.rect(a,y-12,1,11,c.n);
    line(x-3,y-10,7,11,c.n);b.rect(x+5,y-9,3,4,c.y);
    chShape(b,[x-12,y-14,x,y-24,x+12,y-14],color);b.line(x-8,y-15,x,y-22,c.p);
  };
  const signs=courtNotes().filter(a=>a.k);
  for(const q of signs){
    const x=q.u,y=Y(q.x),k=q.k;
    if(!courtPresent(k)){
      line(x-1,y-12,3,12,c.s);kite(x,y-13,4,c.N);b.set(x,y-13,c.y);
      if(k==='ferrier')b.path([x-7,y-4,x-2,y-2,x+7,y-6],TUSH,2);
      continue;
    }
    switch(k){
      case 'ferrier':chShip(b,x+1,y-1,21,{sail:0});
        line(x+3,y-27,3,23);b.line(x,y-25,x+11,y-25,TUSH);
        chShape(b,[x+3,y-27,x-4,y-30,x+3,y-32],c.r);
        for(let i=0;i<3;i++)b.line(x+6+2*i,y-24,x+9-i,y-17,c.n);
        break;
      case 'helga':
        shop(x,y,c.g);
        for(let i=0;i<10;i++)b.set(x+R.int(-9,9),y-R.int(1,6),R.pick([c.G,c.o,c.y]));
        b.line(x+6,y-19,x+6,y-27,TUSH,2);b.line(x+6,y-27,x+9,y-32,c.s);
        break;
      case 'una':
        line(x-10,y-24,3,24);line(x+8,y-24,3,24);line(x-11,y-23,23,4,c.N);
        line(x-7,y-20,15,16,c.b);
        b.path([x-6,y-17,x,y-13,x+6,y-17],c.Y);b.rect(x-6,y-8,13,1,c.c);
        for(let i=-6;i<7;i+=3)b.line(x+i,y-4,x+i,y-1,c.n);
        break;
      case 'snorri':
        line(x-10,y-24,21,19,c.n);
        chShape(b,[x-12,y-17,x-8,y-29,x+9,y-29,x+13,y-17],c.r);
        for(let i=-9;i<11;i+=5)b.line(x+i,y-18,x+i*.8,y-28,c.Y,2);
        for(const a of [-7,7])dot(x+a,y-4,4,4,c.N);
        break;
      case 'gudrun':
        chPillar(b,x,y,10,25);kite(x,y-24,6,c.b);b.path([x,y-9,x,y-20,x+3,y-17,x,y-14],c.c);break;
      case 'ranveig':for(const a of [-2,1]){b.rect(x+a,y-7,2,7,c.Y);b.rect(x+a,y-10,1,3,c.R);}break;
      case 'alvis':
        line(x-9,y-25,18,26,c.n);line(x-11,y-27,22,6,c.r);line(x+1,y-36,6,26,c.s);
        line(x,y-37,8,4,c.d);line(x-6,y-15,13,11,c.o);b.rect(x-4,y-11,7,6,c.y);
        b.line(x+4,y-38,x+10,y-43,c.d);
        break;
      case 'tumi':line(x-5,y-24,2,24);line(x-6,y-25,12,3,c.n);
        for(const a of [-2,1,4]){b.line(x+a,y-22,x+a,y-17,TUSH);b.rect(x+a-1,y-17,3,2,c.o);b.set(x+a,y-16,c.y);}break;
      case 'yorunn':
        line(x-1,y-23,3,22,c.S);b.rect(x-5,y-19,11,2,TUSH);dot(x-4,y-7,4,5,c.d);
        chPillar(b,x+5,y,5,9);break;
      case 'dice':
        shop(x,y,c.r);b.path([x-10,y-17,x-1,y-26,x+3,y-29],TUSH,2);b.path([x+10,y-17,x+1,y-26,x-3,y-29],TUSH,2);
        for(const a of [-4,3]){line(x+a-2,y-19,5,5,c.Y);b.set(x+a,y-17,TUSH);}break;
      case 'leiv':
        chShape(b,[x-10,y,x,y-21,x+13,y],c.n);chShape(b,[x-6,y,x,y-18,x+3,y],TUSH);
        b.rect(x-4,y-14,3,2,c.o);line(x+4,y-6,9,6,c.N);b.rect(x+7,y-6,2,2,T.forgive?c.y:c.r);break;
      case 'raven':
        b.path([x+1,y,x-2,y-18,x+1,y-39,x+5,y-44],TUSH,3);
        b.path([x-10,y-40,x-8,y-26,x,y-18,x+8,y-23,x+11,y-33],TUSH,2);
        dot(x,y-19,9,3,c.N);b.rect(x-4,y-21,8,1,c.y);
        b.ellipse(x-2,y-25,4,3,c.k);b.rect(x,y-30,4,5,c.k);b.set(x+3,y-29,c.c);b.set(x+4,y-28,c.y);
    }
  }
  for(const q of signs)if(courtPresent(q.k))courtEmblem(b,q.u,q.v,COURT_PINS[q.k][1]);
  return b;
}


// Метки вырезаны как печатки. У каждой свой знак и своя точка перехода.
function courtEmblem(b,x,y,i){
  const c=CHPAL;
  const line=(q,v=c.Y,w=1)=>b.path(q.map((d,k)=>d+(k%2?y:x)),v,w);
  const dot=(a,h,v=c.o)=>b.set(x+a,y+h,v);
  b.ellipse(x,y,7.8,7.8,TUSH);b.ellipse(x,y,6.6,6.6,c.N);b.ellipse(x,y,5.9,5.9,TUSH);
  b.ellipse(x,y,5.2,5.2,i===1||i===11?c.G:i===2||i===4?hex('#3b5961'):hex('#583326'));
  line([-2,-6,2,-6],c.y);b.rect(x-1,y+7,3,2,TUSH);b.set(x,y+7,c.y);
  switch(i){
    case 0:line([-4,1,-2,3,0,4,3,2,4,1]);line([0,4,0,-4]);line([-2,-2,2,-2]);break;
    case 1:line([-3,4,2,-3]);line([-1,1,-2,-3,-1,-1]);line([0,1,3,1,2,2]);line([2,-2,1,-4,4,-4,3,-2,2,-2],c.o);break;
    case 2:line([-3,3,3,-3]);line([1,-3,3,-4,4,-3,3,-1]);line([-4,-2,-2,-1,-2,2,1,3,4,1],c.y);break;
    case 3:line([0,-4,0,3,-2,3,2,3]);line([-4,-2,4,-2]);for(const a of [-3,3])line([a,-1,a-1,1,a+1,1,a,-1],c.y);break;
    case 4:line([-2,4,-2,-4,3,-1,-2,2],c.c);line([3,-4,3,4],c.Y);break;
    case 5:line([-3,3,3,3]);line([0,2,0,-1],c.Y,2);line([0,-2,-1,-3,1,-5,1,-3,0,-2],c.o);break;
    case 6:line([-3,4,2,-2],c.o,2);line([-1,-4,4,0],c.Y,3);line([0,-4,4,-1]);break;
    case 7:line([-4,2,-2,0,-2,-2,0,-4,2,-2,2,0,4,2,-4,2]);line([0,3,0,4],c.y);break;
    case 8:line([2,-4,0,3],c.Y,2);line([-2,-2,4,0],c.y);line([-3,4,3,4]);break;
    case 9:b.rect(x-3,y-3,7,7,c.Y);for(const d of [-2,2])for(const a of [-2,2])dot(d,a,TUSH);dot(0,0,TUSH);break;
    case 10:line([-1,-2,-3,1,-2,3,2,3,3,1,1,-2,-1,-4,2,-4,0,-2]);line([-2,-2,2,-2],c.y);dot(0,1,c.o);break;
    case 11:line([-3,4,3,-4]);line([-2,1,-2,-2,3,-4,2,0,0,2,-1,2],c.c);break;
  }
}
Object.assign(CHLAND.refuge,{art:chMarket,tap:courtChartTap});
