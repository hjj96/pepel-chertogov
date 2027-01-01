'use strict';
/* На зимней грамоте пять личин привязаны к тем самым отрогам, откуда
   стреляет Скади. Прикосновение к кости ставит метку у подножия скалы. */
const PASS_RACK=chSign([
  '..#..#.......#..#..','..#.#+.......+#.#..','#.#+#.#.....#.#+#.#',
  '.##.#.#.....#.#.##.','..##.+.#...#.+.##..','....###.###.###....',
  '......##ppp##......','......#ppYpp#......','......#kpppk#......',
  '.......#kpk#.......','.......#ppp#.......','........#p#........',
  '........#v#........','........###........'
]);
const PASS_BIRD=chSign([
  '...###...','..#wkw#..','..#wwYoo#','..#wwp#..','.#cppw#..','.#+cpv#..',
  '#+cvv#...','#.#+##...','...#.#...','...+.++..'
]);
function passSigils(){
  return PASS_RIDGE.watch.map(([x,h],i)=>({
    x,h,u:rn(chX(CHLAND.pass.M,x)),v:26+(i%2)*6,
    down:!!G.taken['mask'+i],name:['Сосновый зуб','Красный шнур','Обломок','Синяя жила','Последний карниз'][i]
  }));
}
function passTrailText(q){
  return q.name+' · '+(q.down?'личина расколота':G.won.pass?'уцелевшая личина':'личина Скади, разбей её у подножия');
}
function passBowPoint(){
  const m=CHLAND.pass.M,x=LANDS.pass.things.PASS.mid;
  return {x,u:rn(chX(m,x)),v:rn(m.y-chLow(m,x)/m.k)};
}
function passBowHint(){
  const n=passBindings();
  if(!n)return G.won.pass?'Охотничий лук · все шнуры пусты':'Все клыки сняты · Скади одна';
  return 'Клыки на воротах · '+n+' из 5'+(G.won.pass?'':' · волков на зов — '+passPack(n));
}
function passChartTap(u,v){
  const gate=passBowPoint();
  // Соседний костёр выбирается у самой тропы. Выше — только лук.
  if(Math.abs(u-gate.u)<=9&&v>=gate.v-37&&v<=gate.v-12){
    if(!chPlace('pass',gate.x,0).on)return {on:false};
    const q=passSigils().reverse().find(a=>!a.down&&chPlace('pass',a.x,0).on);
    const label=q?'Уцелела личина · '+q.name:passBowHint();
    return {on:true,s:label,target:{x:q?.x??gate.x,h:0,label}};
  }
  const bone=passSigils().find(q=>Math.abs(u-q.u)<13&&Math.abs(q.v-v)<15);
  if(!bone)return;
  if(!chPlace('pass',bone.x,0).on)return {on:false};
  const label=passTrailText(bone);
  return {on:true,s:label,target:{x:bone.x,h:0,label}};
}
function passNotes(){
  const T=G.taken,s=LAND.id==='pass'?northR():null;
  const wards=passBindings(),home=T.snowWing;
  const wind=s?.once.slide;
  const post=i=>s&&LEDGES0[i]?.off;
  return [
    ...passSigils().map(q=>[q.x,0,passTrailText(q)]),
    ...PASS_GLASS.map(x=>[x,0,'Голубая жила · разбей тяжёлым ударом и отойди']),
    [200,0,'Сосновая застава · за стенами тихо'],
    [561,post(0)?0:113,post(0)?'Заснеженные обломки':'Сундук на первой вышке'],
    [1273,0,'Встречный ветер · поверни щит вправо'],
    [1986,0,northTaleDone('pass')?'Ключ · согрей руки ещё раз':'Горячий ключ подо льдом'],
    [2580,post(1)?0:99,T.shard3?'Пустые ножны':'Третий обломок Рассвета'],
    [PASS_BELL,0,wind?'Тихий колокол':'Колокол у спуска · берегись лавины'],
    [4032,0,'Первый прыжок у алого стяга'],
    [PASS_WING,0,home?'На санях пусто':s?.slideBuried?'Крик под снегом · откопай ворона':'У саней белеет крыло'],
    [4712,0,'Второй прыжок · за ним уже видно укрытие'],
    [PASS_LODGE,0,'Проход под скалой · навстречу свету'],
    [5220,0,!home?'Вороний двор · меняет дары на находки':T.snowGift?'Дом Белыша':'У крыльца · Белыш что-то принёс'],
    [5740,post(2)?0:116,'Сундук у последней стремянки'],
    [6260,0,passBowHint()],
    [SKADI_ALTAR,0,G.won.pass?'Кости без звона':wards?'Личин осталось '+wards+' из 5 · на зов придут волки':'Тетива молчит · Скади одна']
  ];
}
function chPass(){
  const {M:m,lists:r}=CHLAND.pass,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken;
  const X=u=>rn(chX(m,u)),Y=u=>rn(m.y-chLow(m,u)/m.k);
  const own=LAND.id==='pass',s=own?northR():null;
  const gap=x=>r.PITS.some(q=>q.x0<=x&&q.x1>x);
  const ice=x=>x>2600&&x<3430||x>6090;
  // Дальний склон на грамоте рисуется только штрихами слева
  // от ребра; между группами вершин остаётся чистая бумага.
  for(const [a,y,w,h] of [[31,45,19,23],[51,50,21,22],[106,47,19,25],[128,32,31,44],
    [145,40,22,25],[172,49,26,27],[206,55,26,20],[225,27,42,45],[241,40,28,30],
    [290,51,24,23],[311,37,29,40],[328,50,26,28],[379,53,24,24],[408,35,29,37]]){
    const R=rng(a);
    for(let i=-w;i<=w;i++){
      const d=Math.abs(i/w),k=rn(h*d+2*vnoise(i/5,0,a));
      const t=y+k,z=y+h,sh=rn((1-d)*(4+h*.22));
      for(let j=t;j<z;j++){
        const d0=rn((j-y)*.21+Math.sin(j*.8));
        if(j-t<sh-2*(Math.abs(i)%3))b.set(a+i,j,i>d0?c.Y:c.p);
        else if(i<d0&&(j-i*2)%5<1&&R()<.82)b.set(a+i,j,VEL[3]);
        else if(i>=d0&&i%7===1&&j-t<h*.4)b.set(a+i,j,VEL[7]);
        if(i===d0&&j-t<h*.56)b.set(a+i,j,VEL[4]);
      }
      if(t<z)b.set(a+i,t,i<0?TUSH2:VEL[4]);
    }
  }
  const path=chGround(b,m,{stone:x=>x>2340&&x<3570||x>5400,gap});
  for(let u=10;u<m.w-10;u++){
    const x=m.x0+(u+.5)*m.s,y=path[u];
    if(gap(x)){
      b.rect(u,y+4,1,16,c.b);b.rect(u,y+3,1,3,c.c);b.set(u,y+4,c.p);
      continue;
    }
    b.rect(u,y-1,1,2,ice(x)?c.c:c.p);
    b.set(u,y+1,ice(x)?c.b:TUSH2);
    if(u%5===1)b.set(u,y,c.w);
  }
  for(const x of [271,351,459,772,855,1104,1369,1594,1778,1838,2168,2271,3377,3778,3919,4141,4398,4541,4831,5353,5528,6000,6815]){
    if(x>=3692&&x<=4895&&s?.snowdrift)continue;
    chFir(b,X(x),Y(x)-1,(x%5)*4+12,x%2);
  }
  for(const [x,w,h] of [[321,7,10],[3560,11,14],[4951,9,13],[5220,8,11]]){
    const u=X(x),v=Y(x),blue=x===5220;
    chShape(b,[u-w,v,u-w,v-h,u+w,v-h,u+w,v],blue?c.b:c.N);
    b.rect(u-w+1,v-h+1,w-1,h-2,blue?c.s:c.n);
    chShape(b,[u-w-2,v-h,u,v-h-7,u+w+2,v-h],blue?c.b:c.r);
    b.path([u-w-2,v-h-1,u,v-h-8,u+w+2,v-h-1],c.p,2);
    chArch(b,u,v,6,h-2,TUSH);
    b.rect(u+w-3,v-8,2,4,c.y);b.set(u+w-3,v-6,c.Y);
    if(blue)chAt(b,T.snowWing?PASS_BIRD:CHSIGN.raven,u,v-h-6);
  }
  for(const [i,l] of r.LEDGES.entries()){
    const x=X(l.x0),z=X(l.x1),v=rn(m.y-l.h/m.k),a=r.LADDERS[i];
    if(own&&LEDGES0[i]?.off){
      for(const u of [x,z])b.line(u,path[u],u-3,path[u]-5,TUSH,2);
      continue;
    }
    for(const u of [x,z]){
      b.line(u,path[u]-1,u,v-2,TUSH,2);
      b.line(u,path[u]-1,u,v-2,c.N);
      b.line(u,v+8,(x+z)/2,v+2,TUSH2);
    }
    b.rect(x-1,v,z-x+3,3,TUSH);b.rect(x-1,v+1,z-x+3,1,c.N);
    chLadder(b,X(a.x),v,Y(a.x));
  }
  for(const q of passSigils()){
    const u=q.u,y=q.v,v=Y(q.x);
    chStones(b,u,v,[-6,0,-5,-8,-2,-12,-1,-17,3,-17,7,-4,7,0]);
    b.poly([u-5,v-1,u-2,v-11,u+1,v-14,u+2,v-1],c.d);
    for(let i=0;i<3;i++)b.line(u+i*2-4,v-4,u+i*2-3,v-9-i,c.s);
    b.path([u-3,v-12,u-1,v-17,u+3,v-17,u+4,v-15],c.p,2);
    if(!q.down){
      b.rect(u-1,v-8,2,7,c.r);b.rect(u-2,v-9,5,3,TUSH);b.rect(u-1,v-9,3,2,c.p);
      for(const d of [1,-1])b.path([u,v-8,u+d*3,v-10,u+d*4,v-13],TUSH,1);
    }
    for(let d=y+14;d<v-16;d+=4)b.set(u,d,TUSH2);
    b.ellipse(u,y,11,11,TUSH2);b.ellipse(u,y,10,10,q.down?VEL[5]:c.y);
    b.ellipse(u,y,9,9,q.down?VEL[6]:c.r);
    if(q.down){
      for(const d of [-1,1]){
        b.path([u+d*2,y+5,u+d*3,y+1,u+d*7,y-1,u+d*7,y-4],TUSH2,2);
        b.path([u+d*3,y+1,u+d*3,y-3,u+d*4,y-5],TUSH2);
      }
      b.path([u+3,y-10,u-1,y-4,u+1,y-1,u-2,y+2,u-1,y+5,u-4,y+10],VEL[2]);
    }else chAt(b,PASS_RACK,u,y+8);
  }
  const pool=X(1986),low=Y(1986);
  b.ellipse(pool,low+2,7,3,TUSH2);b.ellipse(pool,low+1,6,2,c.c);
  b.line(pool-4,low+1,pool+2,low+1,c.b);
  for(const a of [pool,pool+4])b.path([a,low-4,a+1,low-6,a,low-8,a+1,low-11],c.p);
  const post=X(PASS_BELL),v=Y(PASS_BELL);
  b.path([post+1,v,post+1,v-27,post+8,v-27],TUSH,2);
  b.line(post+6,v-26,post+6,v-22,TUSH);
  chShape(b,[post+3,v-17,post+5,v-23,post+7,v-23,post+9,v-17],c.o);
  for(const x of [4007,4688]){
    const u=X(x),y=Y(x);b.line(u,y-1,u,y-15,TUSH);
    chShape(b,[u-1,y-16,u-1,y-11,u-7,y-14],c.r);
  }
  const sleigh=X(PASS_WING),z=Y(PASS_WING);
  b.path([sleigh-5,z-5,sleigh-4,z-2,sleigh+6,z-2,sleigh+8,z-5],TUSH,2);
  b.path([sleigh-7,z-7,sleigh+4,z-6],c.n,2);
  if(!T.snowWing)chAt(b,PASS_BIRD,sleigh,z-6);
  if(s?.slideBuried)b.ellipse(sleigh+2,z-3,8,6,c.p);
  const a=X(SKADI_ALTAR),k=Y(SKADI_ALTAR);
  for(const d of [1,-1])b.path([a+5*d,k,a+5*d,k-12,a+9*d,k-18],TUSH,2);
  b.rect(a-9,k-19,19,2,TUSH);chAt(b,PASS_RACK,a,k-16);
  const {u:g,v:f}=passBowPoint();
  for(const x of [g-7,g+7]){
    b.rect(x-1,f-22,3,23,TUSH);b.rect(x,f-21,1,20,c.b);
    b.rect(x-2,f-2,5,3,TUSH);b.rect(x-1,f-2,3,1,c.c);
  }
  b.rect(g-9,f-24,19,6,TUSH);b.rect(g-8,f-24,17,1,c.p);
  for(let i=0;i<5;i++){
    const x=g-6+i*3;
    b.set(x,f-22,c.o);
    if(!T['mask'+i])b.rect(x,f-21,1,3,c.Y);
  }
  b.line(g-8,f-25,g+8,f-25,TUSH2);
  b.path([g-8,f-25,g-4,f-29,g+4,f-29,g+8,f-25],TUSH,2);
  b.line(g-3,f-29,g+3,f-29,c.r);
  if(!G.won.pass)chMist(b,g,f,17);
  return b;
}
// Сундук на стойках и герой на лестнице пользуются тем же масштабом, что настил.
for(const q of CHLAND.pass.lists.CHESTS)if(q.h){
  const m=CHLAND.pass.M;
  CHLAND.pass.chests[q.id]=rn(m.y-chLow(m,q.x)/m.k)-rn(m.y-q.h/m.k);
}
Object.assign(CHLAND.pass,{art:chPass,tap:passChartTap,notes:passNotes,end:SKADI_ALTAR,up:39});
