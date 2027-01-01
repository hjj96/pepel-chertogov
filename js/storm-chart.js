'use strict';
/* Дозорная грамота. Медная черта показывает, какие из четырёх
   мачт уже отводят удары. Вышка и тайник под ней — разные цели. */
function stormSpot(x,h=0){
  const m=CHLAND.storm.M,v=chLow(m,x);
  return [chX(m,x),m.y-(h>v+49?h:v)/m.k];
}
function stormStamps(){
  const q=(x,h,dy,label,r=10,dx=0)=>{
    const [u,v]=stormSpot(x,h);
    return {x,h,u:rn(u)+dx,v:rn(v)-dy,r,label};
  },T=G.taken;
  const z=STORM.rods.map((x,i)=>q(x,0,[27,39,25,33][i],
    WIRE_NAMES[i]+' · '+(wireOn(i)?'заземлена':'свободная цепь'),13));
  z.push(q(STORM.perch,STORM.loft,13,'Торхильд · '+wireCount()+' из 4 мачт',9),
    q(STORM.bell,STORM.loft,6,'Колесо · '+(T.stormVoice?'гром отзовётся дважды':wireCount()===4?'можно повернуть':'не хватает тока'),7),
    q(1213,STORM.loft,3,'Сундук на вышке · '+(T['storm-chest1']?'пуст':'иней'),6),
    q(1270,0,4,'Под настилом · '+(T['storm-chest0']?'опустевший сундук':'янтарь')),
    q(STORM.scale,0,14,T.stormShed?'Осколки чешуи':'Линька змея · ударь по чешуе',9),
    q(2621,0,21,G.won.storm?'Над облаками · ход в Горнило':T.stormVoice?'Золотая искра · первая молния в каждой фазе ударит дважды':wireOn(3)?'Медный змей · отвод замкнут':'Туман · за ним кончается земля',13),
    q(2976,0,59,G.won.storm?'Гнездо пусто':'Хлоррити · поймай молнию клинком в прыжке',29));
  return z;
}
function stormChartTap(u,v){
  const dist=q=>Math.hypot(u-q.u,v-q.v),p=stormStamps().filter(q=>dist(q)<=q.r).sort((a,b)=>dist(a)-dist(b))[0];
  if(!p)return;
  const {x,h,label}=p;
  return chPlace('storm',x,h).on?{s:label,on:true,target:{x,h,label}}:{on:false};
}
function chSquall(){
  const {M:m,lists}=CHLAND.storm,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(621);
  const X=x=>rn(chX(m,x)),Y=x=>rn(stormSpot(x)[1]),q=stormStamps();
  const mist=(x,y,n)=>{
    for(let i=0;i<n;i++){
      const u=x+i*8+R.int(-3,4),v=y+R.int(-4,3);
      for(let j=0;j<2;j++){
        const a=v-5+j*3;
        b.path([u-12,a+3,u-3,a+3,u,a,u+9,a,u+11,a+2,u+16,a+2],j?VEL[6]:VEL[4]);
      }
    }
  };
  for(const [x,y,z] of [[22,29,6],[114,22,4],[178,39,6],[243,24,7],[306,53,4],[360,38,5],[386,84,5]])mist(x,y,z);
  for(const [x,y,k] of [[38,59,25],[78,76,15],[100,65,21],[128,54,24],[212,63,29],[247,72,16],[282,59,25],[313,72,20]]){
    const L=rn(k*1.14);
    b.path([x-L,y+k,x-4,y+3,x,y,x+L,y+k],VEL[3]);
    chShape(b,[x-9,y+8,x-4,y+3,x,y,x+10,y+9,x+5,y+7,x+4,y+10,x+1,y+6,x-5,y+10],VEL[7],VEL[4]);
    for(let j=10;j<k;j+=4)b.line(x+3,y+j,x+rn(j*1.07),y+k,VEL[4]);
  }
  for(const [i,[start,end]] of [[0,815],[864,1840],[1890,STORM.start],[STORM.end,3370]].entries()){
    const l=X(start),r=X(end);
    for(let x=l;x<=r;x++){
      const v=Y(m.x0+x*m.s),D=Math.min(r-x,x-l);
      const h=rn(Math.min(19,D*2.7)+4+4*vnoise(x/3,i,664));
      for(let j=0;j<h;j++){
        const U=x%7,z=U>2?c.s:c.d;
        const col=j===0||j===h-1||U===0?TUSH:j===1||j===2&&x%3?c.S:
          j===4?TUSH2:U===1?VEL[2]:j>10&&((x+j)%4===0)?VEL[4]:z;
        b.set(x,v+j,col);
      }
    }
  }
  for(let i=0;i<8;i++){
    const u=X(2644+i*93);
    mist(u,m.y+6+(i%2)*4,1);
    b.line(u-4,m.y,u+5,m.y,c.b);
    if(!(i%2))b.line(u,m.y+2,u+9,m.y+2,c.c);
  }
  for(const x of [13,391,647,1580,2145,2561])chFir(b,X(x),Y(x),x===391?13:19,x%2);
  const x0=X(85),x1=X(266),y=Y(185);
  for(const x of [x0,x1])b.rect(x-1,y-18,2,18,TUSH);
  chShape(b,[x0-3,y-17,x0+1,y-26,x1-1,y-26,x1+3,y-17],c.b);
  b.line(x0,y-23,x1,y-23,c.c);b.path([x0+14,y-26,x0+14,y-31,x0+18,y-31],TUSH);
  for(const p of lists.PITS){
    const x=X(m.x0+rn(chX(m,(p.x0+p.x1)*.5))*m.s),v=Y(p.x1);
    b.rect(x-5,v-9,2,9,TUSH);b.rect(x+4,v-10,2,10,TUSH);
    b.path([x-5,v-9,x-1,v-9,x-1,v+8],TUSH2);
    b.path([x+5,v-9,x+2,v-9,x+3,v+4],TUSH2);
  }
  const floor=rn(stormSpot(STORM.perch,STORM.loft)[1]),post=q[4].u;
  const ladder=X(1158),edge=X(1428);
  b.rect(ladder-4,floor,edge-ladder+5,3,TUSH);
  for(const x of [ladder+6,post+13])b.rect(x,floor+1,2,Y(m.x0+x*m.s)-floor, TUSH);
  for(const x of [ladder-2,ladder+2])b.rect(x,floor,1,Y(1158)-floor,c.n);
  for(let j=floor+3;j<Y(1158);j+=3)b.rect(ladder-2,j,5,1,c.n);
  b.rect(post-6,floor-12,13,12,TUSH);b.rect(post-5,floor-11,11,11,c.N);
  chShape(b,[post-10,floor-10,post,floor-20,post+10,floor-10],c.b);
  b.rect(post-1,floor-6,3,6,TUSH);for(const d of [-1,1])b.rect(post+d*4-1,floor-8,2,4,c.y);
  b.ellipse(post,floor-13,2,2,c.y);
  b.ellipse(q[5].u,q[5].v,4,4,TUSH);b.ellipse(q[5].u,q[5].v,3,3,T.stormVoice?c.c:c.o);b.set(q[5].u,q[5].v,TUSH);
  b.rect(edge,floor-19,1,18,TUSH);b.poly([edge,floor-19,edge+8,floor-19,edge+3,floor-15,edge,floor-15],c.r);
  for(let i=0;i<4;i++){
    const {x,u,v}=q[i],on=wireOn(i),gnd=Y(x),k=on?c.b:c.n;
    b.rect(u-2,v,5,gnd-v,TUSH);b.rect(u-1,v,3,gnd-v-1,k);
    for(let j=v+5;j<gnd-2;j+=4)b.line(u-2,j+1,u+2,j-1,on?c.c:c.o);
    b.rect(u-5,gnd-3,11,3,TUSH2);
    for(const d of [-1,1])b.path([u,v+4,u+5*d,v-1,u+(i===0?9:5)*d,v-5],TUSH,2);
    if(i===3){b.ellipse(u,v,8,7,TUSH);b.ellipse(u,v,7,6,c.N);}
    b.ellipse(u,v,4,4,TUSH);b.ellipse(u,v,3,3,on?c.b:c.o);b.set(u,v,on?c.w:c.y);
    if(on)chAt(b,CHSIGN.cold,u,v-6);else chAt(b,CHSIGN.zap,u,v-8);
  }
  const x=q[8].u,y0=Y(STORM.scale);
  for(const d of [-1,1]){
    b.noodle(x+d*5,y0,x+d*13,y0-14,x+d*3,y0-25,2,.8,TUSH2);
    b.rect(x+d*5-2,y0-6,5,6,c.d);
  }
  if(!T.stormShed)chAt(b,CHSIGN.stone,x,y0-1);
  const u=X(2621),v=Y(2621);
  if(!G.won.storm)chMist(b,u,v,26);
  for(const d of [-1,1])chPillar(b,u+d*6,v,4,25);
  b.rect(u-10,v-29,21,5,TUSH);b.rect(u-9,v-28,19,3,c.s);
  b.path([u+7,v-28,u+5,v-34,u-1,v-34,u-3,v-31],TUSH,4);
  b.path([u+7,v-28,u+4,v-34,u,v-34,u-3,v-31],c.o,2);
  b.line(u+4,v-34,u+9,v-37,TUSH,2);b.set(u+3,v-34,c.Y);
  b.rect(u-5,v-33,4,4,TUSH);b.rect(u-4,v-32,2,2,T.stormVoice?c.Y:wireOn(3)?c.w:c.d);
  const dx=q[10].u+1,dy=q[10].v;
  if(!G.won.storm){
    // Отдельно силуэт и чешуя, чтобы каждая следующая чешуйка
    // не перечёркивала контур тела. Пустое поле оставлено под череп.
    const curve=[];
    for(let i=0;i<62;i++){
      const h=i/61,a=dx-21+i,z=dy+rn(5-h*12-9*Math.sin(h*2.35*Math.PI-.58));
      const k=rn(5.1-4.8*h**1.25);
      curve.push([a,z,k]);
      if(i%4===0&&i<49){
        chShape(b,[a-1,z-k+1,a+3,z-k-3,a+3,z-k+2],c.o);
      }
    }
    for(const [x,y,k] of curve)b.ellipse(x,y,k+1,k+1,TUSH);
    for(const [x,y,k] of curve){
      if(k<1)continue;
      b.ellipse(x,y,k,k,c.b);
    }
    for(const [x,y,k] of curve){
      if(k<2)continue;
      b.set(x,y-k+1,c.c);b.set(x,y+k-1,x%4?c.p:c.S);
      if(!(x%4))b.set(x,y,c.c);
      if(k>3&&x%3)b.set(x,y+1,c.d);
    }
    const a=dx-26,z=dy+8;
    chShape(b,[a-2,z-3,a+2,z-10,a+8,z-13,a+4,z-6,a+7,z-5,a+3,z-1],c.y);
    chShape(b,[a-11,z+5,a-10,z+1,a-5,z,a-2,z-4,a+4,z-4,a+9,z-2,a+6,z+5,a+3,z+7,a-6,z+8],c.b);
    b.path([a-10,z+2,a-6,z+2,a-1,z-2,a+5,z-2],c.c);
    b.path([a-10,z+4,a-5,z+4,a,z+3,a-2,z+6,a-8,z+6],TUSH,2);
    for(const i of [-8,-5,-2])b.line(a+i,z+4,a+i,z+5,c.w);
    b.rect(a-3,z-1,4,3,TUSH);b.rect(a-2,z,2,1,c.y);b.set(a-8,z+2,c.d);
    b.path([a+4,z,a+10,z-3,a+7,z+1,a+10,z+3,a+4,z+5],c.o,2);
  }else chAt(b,CHSIGN.raven,dx,dy+5);
  return b;
}
{
  const c=CHLAND.storm,m=c.M;
  Object.assign(m,{k:2.45,y:111,h:157});
  Object.assign(c,{art:chSquall,tap:stormChartTap,spot:stormSpot,up:28,
    place:(x,h)=>h>78&&x>=1128&&x<1429?{s:'Грозовая застава',on:G.roam||x>=(G.walk.storm?.[0]??1e5)-40&&x<=(G.walk.storm?.[1]??0)+40}:null});
  c.chests['storm-chest1']=rn(stormSpot(1213)[1])-rn(stormSpot(1213,STORM.loft)[1]);
}
