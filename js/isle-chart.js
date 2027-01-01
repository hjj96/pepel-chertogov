'use strict';
/* Две записи на одном листе. Внизу видны даже малые уступы,
   над ними — путь почты, который открывают два голоса колоколов. */
const SWIFT_SEAL=chSign([
  '......#..........','.....#p#.........','....#ppp#.......#','...#pwwp#....###.',
  '..#pwwwp#..##pp#.','#.##pppp###ppp#..','.##bbbbbbbppp#...','#bbbbbccccbb#....',
  '###bbcccccbb#....','...##bbbbbbb#....','.....##bb#bbb#...','.......##.###b#..','............##b#.','..............##.'
]);
const islesOpen=()=>G.roam||G.taken.skyPost||G.taken.skyCall&&northTaleDone('isles');
function swiftNotes(){
  const T=G.taken;
  return [[556,0,'Зубья · второй шаг с самой кромки'],
    [AERIE.west,0,northTaleDone('isles')?T.skyCall?'Западный причал · Стрижиная почта':'Западный колокол звучит':'Западный колокол · нет языка'],
    [1570,0,'Арка · '+(T['isles-chest0']?'опустевший ларец':'тайник под фонарём')],
    [AERIE.catch,0,T.skyChick?'Разбитая ладья · клетка пуста':'Разбитая ладья · стриж в клетке'],
    [AERIE.nest,0,T.skyNest?'Гнездо · стая спасает после отдыха':T.skyChick?'Гнездо · верни стрижонка':'Гнездо · искать у паруса'],
    [AERIE.east,0,T.skyCall?'Восточный причал · путь к почте':'Восточный колокол · дёрни за шнур']];
}
function swiftSpot(x,h=0){
  const m=CHLAND.isles.M,H=chLow(m,x);
  return [chX(m,x),m.y-(h>H+55?h:H)/m.k];
}
function swiftSymbols(){
  const T=G.taken,m=CHLAND.isles.M;
  const marks=swiftNotes().map(([x,h,label],i)=>{
    const [u,v]=swiftSpot(x,h);
    return {x,h,u:rn(u)+(i===5?5:0),v:rn(v)-[11,14,9,10,26,13][i],r:[7,9,7,10,10,8][i],label};
  });
  const a=rn(chX(m,AERIE.keeper)),v=rn(m.y-AERIE.loft/m.k);
  marks.push({x:AERIE.keeper,h:AERIE.loft,u:a-3,v:v-11,r:14,label:'Вигдис · '+(T.skyInk?'письмо отнесено в лагерь':'Стрижиная почта')},
    {x:1753,h:AERIE.loft,u:rn(chX(m,1753)),v:v-3,r:7,label:'Сундук Вигдис · '+(T['isles-chest2']?'пуст':'янтарь')});
  return marks;
}
function swiftChartTap(u,v){
  const d=q=>Math.hypot(u-q.u,v-q.v),q=swiftSymbols().filter(q=>d(q)<=q.r).sort((a,b)=>d(a)-d(b))[0];
  if(q){
    const {x,h,label}=q;
    if(h&&!islesOpen()||!chPlace('isles',x,h).on)return {on:false};
    return {on:true,s:label,target:{x,h,label}};
  }
  const m=CHLAND.isles.M,x=m.x0+u*m.s;
  const pit=LANDS.isles.tables.PITS.find(p=>p.x0+4<x&&x<p.x1-4);
  if(pit&&v>m.y-12){
    const X=Math.abs(x-pit.x0)<Math.abs(x-pit.x1)?pit.x0-9:pit.x1+9;
    if(!chPlace('isles',X,0).on)return {on:false};
    const label='Обрыв '+(LANDS.isles.tables.PITS.indexOf(pit)+1)+' · '+(pit.x1-pit.x0>51?'прыгай от края':'прыгай с разбега');
    return {on:true,s:label,target:{x:X,h:0,label}};
  }
}
function chSunsea(){
  const {M:m,lists}=CHLAND.isles,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(881);
  const X=x=>rn(chX(m,x)),Y=x=>rn(swiftSpot(x)[1]),m0=swiftSymbols(),post=rn(m.y-AERIE.loft/m.k);
  // Солнечный компас вычерчен той же тушью, что и затенённые скаты.
  // Два цвета тропы соответствуют вымпелам верхнего причала.
  const rose=(x,y)=>{
    for(let i=0;i<64;i++){
      const a=i/64*TAU,r=i%4?14:15;
      const arm=u=>[x+rn(u*Math.cos(a)),y+rn(u*Math.sin(a))];
      b.line(...arm(13),...arm(r),i%4?VEL[3]:VEL[2]);
      if(i%8===0){
        const len=i%16?12:19,p=arm(len);
        const q=[rn(2.5*Math.sin(a)),rn(2.5*Math.cos(a))];
        b.poly([x-q[0],y+q[1],...p,x,y],TUSH2);b.poly([x,y,...p,x+q[0],y-q[1]],VEL[7]);
        b.line(x,y,...p,i%16?VEL[3]:c.r);
      }
    }
    b.ellipse(x,y,7,7,c.n);b.ellipse(x,y,6,6,c.o);b.ellipse(x,y,4.7,4.7,c.y);
    b.line(x-2,y-2,x,y-4,c.Y);b.set(x+1,y-4,c.Y);
  };
  for(let i=9;i<m.w-10;i++){
    const crest=rn(74-18*fbm(i/35,3,179)+7*Math.abs(Math.sin(i/23))+2*vnoise(i/3,1,71));
    const h=rn(Math.abs(94-i)*.024);
    if(i>136&&i<306)continue;
    b.set(i,crest,VEL[4]);b.set(i,crest+1,VEL[6]);
    if(i%4===0)b.line(i,crest+3,i-3,crest+5+h%4,VEL[4]);
  }
  rose(65,32);
  for(const [x,y,a] of [[98,22,4],[110,27,3],[121,21,3],[130,25,2],[383,23,4],[392,19,3],[406,24,2],[215,66,2],[224,63,3]]){
    b.path([x-a,y-1,x-2,y-1,x,y+1,x+2,y-1,x+a,y-2],TUSH2);
  }
  function mist(u,v,n,seed){
    for(let i=0;i<n;i++){
      const x=u+R.int(-11,11),y=v+R.int(0,7),r=R.int(6,17);
      const h=rn((n-i)*1.25);
      for(let j=-r;j<=r;j++){
        const a=y-rn(Math.max(0,1-(j/r)**2)*h)-rn(vnoise((x+j)/3,1,seed)*2);
        b.set(x+j,a,VEL[4]);b.set(x+j,a+1,VEL[6]);
        if(j%3===0)b.set(x+j,a+2,VEL[5]);
      }
    }
  }
  for(const [u,v,n] of [[26,48,4],[109,46,6],[292,26,5],[401,49,6],[198,76,3],
      [79,140,4],[156,132,5],[236,139,3],[331,135,6],[381,130,3]])mist(u,v,n,15+u);
  const rock=(lo,hi,y0)=>{
    const mid=rn((lo+hi)/2),w=hi-lo,d=R.int(-2,3);
    for(let x=lo;x<=hi;x++){
      const y=y0(x),t=(x-lo)/w;
      const h=rn(5+Math.pow(Math.sin(t*Math.PI),.78)*Math.min(16,w*.53)+R.int(0,2));
      for(let j=0;j<h;j++){
        const z=rn(lerp(x,mid+d,(j/h)**1.37*.66));
        const cut=rn(vnoise((x+j*.33)/4,j/8,w)*3);
        b.rect(z,y+j,2,1,j===h-1||x===lo||x===hi?TUSH:(t<.42?[c.n,VEL[1],VEL[2],c.s]:[c.s,VEL[3],VEL[4],c.S])[cut]);
      }
      b.rect(x,y,1,4,c.G);b.set(x,y,TUSH);b.set(x,y+1,c.l);
      if(x%4===0)b.set(x,y+4,c.g);
    }
    for(let j=0;j<2;j++)b.set(mid+R.int(-3,3),y0(mid)+Math.min(22,rn(w*.54)+7)+j*2,TUSH2);
  };
  const pits=lists.PITS;
  for(let i=0;i<=pits.length;i++){
    const a=i?pits[i-1].x1:0,z=i<pits.length?pits[i].x0:LANDS.isles.nums.LEVEL_W;
    rock(X(a),X(z),u=>Y(m.x0+u*m.s));
  }
  for(const p of pits){
    const l=X(p.x0),r=X(p.x1),ya=Y(p.x0),yz=Y(p.x1);
    // Вершина дуги отмечает место прыжка. Пропуски не спутаешь с мостом.
    for(let i=1;i<=5;i+=2){
      const t=i/6,x=rn(lerp(l-1,r+1,t)),y=rn(lerp(ya,yz,t)-1-5.3*Math.sin(t*Math.PI));
      b.set(x,y-1,VEL[7]);b.set(x,y,c.n);
    }
  }
  for(const [i,x] of [215,413,1367,1821,2737].entries())chFir(b,X(x),Y(x),[19,14,26,19,15][i],i%3);
  const hut=(x,v,w)=>{
    b.rect(x-w,v-10,2*w,10,TUSH);b.rect(x-w+1,v-9,2*w-2,9,c.n);
    chShape(b,[x-w-3,v-8,x,v-18,x+w+3,v-8],c.r);
    for(let i=-w+1;i<w;i+=3)b.rect(x+i,v-8,1,8,c.N);
    b.line(x-w-3,v-8,x+w+3,v-8,TUSH);
    b.path([x-w-3,v-7,x,v-17,x+w+3,v-7],c.o);
    b.path([x-3,v-19,x+1,v-16,x+4,v-19],TUSH2);
    b.rect(x-1,v-6,3,6,TUSH);b.rect(x-5,v-6,2,3,c.y);b.rect(x+3,v-6,2,3,c.Y);
    b.line(x-w-1,v,x+w+1,v,TUSH);
  };
  for(const d of [-1,1])b.rect(X(94)+d*5,Y(94)-5,1,6,TUSH);
  hut(X(94),Y(94)-5,6);
  const brace=(u,v)=>{
    chPillar(b,u-7,v,3,15);chPillar(b,u+7,v,3,15);
    b.rect(u-9,v-17,19,4,TUSH);b.rect(u-9,v-16,19,2,c.N);
  };
  for(const i of [1,5]){
    const q=m0[i],u=X(q.x),v=Y(q.x),on=i===5?T.skyCall:northTaleDone('isles');
    brace(u,v);
    if(i===5)chShape(b,[u-10,v-17,u,v-25,u+10,v-17],c.r);
    else b.path([u-11,v-20,u-7,v-17,u+7,v-17,u+11,v-20],TUSH,2);
    b.rect(u-2,v-13,5,8,TUSH);b.rect(u-1,v-12,3,6,on?c.y:c.o);b.rect(u-4,v-6,9,2,TUSH);
    if(on){b.line(u-4,v-8,u-5,v-9,c.y);b.line(u+4,v-8,u+5,v-9,c.y);}
  }
  const a=X(1570),v=Y(1570);
  b.path([a-6,v,a-6,v-10,a,v-16,a+6,v-10,a+6,v],TUSH,3);
  b.path([a-6,v,a-6,v-10,a,v-16,a+6,v-10,a+6,v],c.s,1);
  chShip(b,X(AERIE.catch),Y(AERIE.catch)-1,28,{sail:1,tilt:9});
  const nest=m0[4];chAt(b,SWIFT_SEAL,nest.u,nest.v+5);
  b.line(nest.u,nest.v+8,nest.u,nest.v+18,TUSH2);
  b.ellipse(nest.u,Y(nest.x)-3,5,3,TUSH);b.rect(nest.u-3,Y(nest.x)-5,6,2,T.skyNest?c.c:c.N);
  if(islesOpen()){
    const k=lists.LEDGES[0],x=X(AERIE.keeper);
    for(let j=0;j<2;j++){
      const p=m0[j?5:1],u=X(AERIE.docks[j]);
      for(let i=0;i<=38;i++){
        const t=i/38;
        const a=rn(lerp(p.u,u,t)),v=rn(lerp(p.v-16,post,t)-Math.sin(t*Math.PI)*21);
        if(i%2)b.rect(a,v,2,1,j?c.r:c.b);
      }
    }
    chShip(b,X(1370),post+5,22,{sail:1,tilt:-12});
    b.line(X(1370)-2,post-7,X(1370)+3,post-8,c.b);
    rock(X(k.x0),X(k.x1),()=>post);
    b.rect(X(k.x0),post-1,X(k.x1)-X(k.x0)+1,2,TUSH);
    hut(x-5,post-1,8);
    for(const d of [1,-1]){
      const u=x+d*16;
      b.rect(u,post-16,1,16,TUSH);b.poly([u,post-16,u+d*7,post-15,u,post-11],d===1?c.r:c.b);
    }
    for(const d of [-1,1]){
      b.line(x+d*20,post,x+d*12,post+6,TUSH2);
      b.line(x+d*16,post-6,x+d*20,post,TUSH2);
    }
    if(T.skyInk)chAt(b,SWIFT_SEAL,x+28,post-6);
  }else if(northTaleDone('isles')||T.skyCall)chAt(b,CHSIGN.ask,X(AERIE.keeper),post);
  return b;
}
{
  const c=CHLAND.isles,m=c.M;
  Object.assign(m,{y:114,k:3.74,h:157});
  Object.assign(c,{art:chSunsea,tap:swiftChartTap,spot:swiftSpot,notes:swiftNotes,
    place:(x,h)=>h>185&&x>=1545&&x<1858?{s:'Стрижиная почта',on:!!islesOpen()}:null});
  c.chests['isles-chest2']=rn(m.y-chLow(m,1753)/m.k)-rn(m.y-AERIE.loft/m.k);
}
