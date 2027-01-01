'use strict';
/* Диса и двор разливки. Плечи крана опираются на камень по
   сторонам пролёта. Задний противовес тянет пустой ковш вверх. */
function shopLantern(b,l,x,y,n){
  const u=y+n,r=SMELT.plate,c=SMELT.bronze;
  l.lanterns.push({x,y:u+13-WORLD_UP});
  linkUp(b,x,y,u);
  b.rect(x-3,y-2,7,4,r[0]);b.rect(x-2,y-2,5,3,r[3]);b.rect(x-2,y-2,5,1,r[5]);b.set(x,y-1,c[6]);
  b.rect(x-1,u-6,3,4,r[1]);b.rect(x,u-6,1,3,c[4]);
  b.rect(x-5,u+2,11,14,r[0]);b.rect(x-4,u+3,9,12,c[4]);
  b.rect(x-3,u+4,7,10,c[2]);b.rect(x-2,u+4,5,10,SMELT.seam[3]);
  b.poly([x-7,u+3,x,u-4,x+7,u+3],c[2]);b.line(x,u-4,x+5,u+1,c[4]);
  b.rect(x-6,u+2,13,2,c[4]);b.rect(x-5,u+15,11,1,c[5]);
  b.rect(x-2,u+13,5,2,c[3]);b.set(x,u+13,SMELT.soot[1]);
  for(const d of [-1,1])b.rect(x+d*3,u+4,1,10,c[d>0?5:3]);
  b.rect(x-2,u+16,5,2,c[2]);b.set(x,u+18,c[6]);
}
// Раздвоенные устои. Полоса отливки охватывает подкос и уходит
// под рельс. На консолях остаётся место для подвески фонаря.
function shopPortal(b,x,d,rail,v){
  const r=SMELT.basalt,m=SMELT.plate,n=SMELT.bronze;
  const u=k=>x+d*k;
  facedPost(b,x,v+1,25,v-rail,5010+x,{r,lo:3,belts:[.48,.72]});
  for(const a of [-1,1]){
    const z=x+a*11;
    beam(b,z,rail+8,z,v-11,6,x+a,{r:m,k:a<0?2:3});
    beam(b,z,v-43,z+a*9,v-10,7,x+a,{r:m,k:3});
  }
  for(const [w,y] of [[43,v-11],[35,v-17],[33,rail+52],[39,rail+13]])slagBand(b,x,y,w);
  const y=rail-41;
  b.poly([u(-28),rail-9,u(0),y-6,u(8),y-6,u(75),rail-18,u(56),rail-11],
    (x,y)=>m[x%8?1:0]);
  for(const a of [-1,1]){
    beam(b,u(a*29),rail-9,x,y,10,x+a,{r:m,k:3});
    b.line(u(a*31),rail-12,x,y-6,n[5],2);
  }
  beam(b,x,y,u(116),rail-7,10,x+22,{r:m,k:3});
  b.line(x,y-6,u(117),rail-12,n[4],2);
  beam(b,u(6),y+3,u(44),rail-10,7,x+5);
  beam(b,u(45),rail-10,u(67),rail-21,6,x+8);
  b.rect(x-8,y-7,17,44,m[0]);upright(b,x,y-6,rail-8,12,x,3);
  slagBand(b,x,y-8,20,n);
  b.ellipse(x,y+8,10,10,m[0]);b.ellipse(x,y+8,8,8,n[3]);b.ellipse(x,y+8,6,6,m[2]);
  b.rect(x-3,y+5,7,6,n[4]);b.rect(x-2,y+5,5,1,n[6]);
  beam(b,u(5),rail+47,u(66),rail,14,x,{k:3});
  beam(b,u(13),rail+31,u(27),rail+2,9,x,{r:m,k:3});
  beam(b,u(4),rail+53,u(72),rail,5,x,{r:n,k:3});
  b.poly([u(-15),rail+7,u(30),rail+7,u(14),rail+28,u(-12),rail+28],m[1]);
  slagBand(b,x,rail+24,33,n);
  hammerSign(b,x,rail+16,1.3,n);
}

// Кровля по рядам гонта. Впереди двускатный щипец, за ним
// медный скат. Нижний край щипца опирается на косяки конторы.
function shopRoof(b,h){
  const m=SMELT.plate,r=SMELT.soot,n=SMELT.bronze,x=1565;
  for(let j=0;j<5;j++){
    const y=h-104+6*j,a=1545-j*10,z=1589+j*10;
    b.rect(a,y,z-a,9,r[0]);
    for(let i=a+1;i<z;i+=11){
      const w=Math.min(10,z-i-1);
      const k=2+(hash2(i,j,86)>.5?1:0)+(i>x?1:0);
      b.rect(i,y+1,w,6,r[k]);b.rect(i,y+6,w,1,r[k+2]);b.rect(i,y+3,1,3,n[4]);
    }
  }
  for(const [a,d] of [[1498,1],[1635,-1]]){
    beam(b,a,h-74,a+d*49,h-104,6,a,{r:n,k:3});
    beam(b,a+d*22,h-55,a+d*7,h-72,6,a,{k:3});
    cramp(b,a+d*21-5,h-58,11,6);
  }
  beam(b,1544,h-104,1592,h-104,6,6,{r:n,k:4});
  beam(b,1496,h-73,1636,h-73,9,74,{k:3});
  for(let i=1503;i<=1630;i+=14){
    b.rect(i-4,h-71,9,7,m[0]);b.rect(i-3,h-71,7,5,TIMB[3]);b.rect(i-2,h-70,5,1,TIMB[5]);
  }
  for(const d of [-1,1]){
    const u=d<0?1502:1628;
    b.path([u-d*12,h-77,u,h-77,u+d*6,h-80],m[0],6);
    b.path([u-d*12,h-78,u,h-78,u+d*6,h-81],n[4],3);
    b.line(u,h-79,u+d*6,h-82,n[6]);
    slagBand(b,u,h-77,11,n);
  }
  b.poly([x-33,h-70,x,h-106,x+33,h-70],(i,j)=>TIMB[i%6?2+((i>>2)&1):1]);
  for(const d of [-1,1]){
    beam(b,x+35*d,h-70,x,h-104,7,x+d,{r:m,k:3});
    b.line(x+36*d,h-73,x,h-106,n[5],2);
  }
  b.ellipse(x,h-84,12,12,m[0]);b.ellipse(x,h-84,11,11,n[4]);
  b.ellipse(x,h-84,9,9,m[1]);hammerSign(b,x,h-84,1.3,n.slice(2));
  slagBand(b,x,h-107,9,n);
}
function shopGallery(b,at,l){
  const r=SMELT.basalt,m=SMELT.plate,n=SMELT.bronze,U=WORLD_UP;
  const R=rng(616);
  // Кран у первой печи. Сбоку виден язык домны за сеткой.
  const rail=U-151;
  for(const [x,d] of [[986,1],[1235,-1]])shopPortal(b,x,d,rail,at(x));
  beam(b,952,rail+8,1268,rail+8,5,439,{r:m,k:3});
  beam(b,946,rail,1273,rail,15,438,{k:4});
  beam(b,945,rail-11,1275,rail-11,7,2192,{k:3});
  for(const u of [954,986,1021,1050,1146,1176,1202,1235,1264])slagBand(b,u,rail-5,11);
  for(const u of [974,998,1223,1247]){
    b.rect(u-3,rail-14,7,22,m[1]);b.rect(u-2,rail-13,5,20,m[3]);
    b.rect(u+2,rail-13,1,20,m[5]);
    for(const dy of [-10,2]){b.rect(u-1,rail+dy,3,3,m[0]);b.set(u,rail+dy,m[6]);}
  }
  shopLantern(b,l,964,rail+6,25);shopLantern(b,l,1257,rail+6,32);
  for(const u of [1082,1114]){
    b.ellipse(u,rail,17,17,m[0]);b.ellipse(u,rail,14,14,m[3]);
    b.ellipse(u,rail,10,10,n[1]);b.ellipse(u,rail,8,8,n[4]);
    b.ellipse(u,rail,5,5,n[2]);b.rect(u-1,rail-1,3,3,n[6]);
  }
  // У ограждения за ковшом нет ног перед ящиками. Оба торца
  // вставлены в консоли каменных устоев, скосы доходят до обойм.
  for(const [x,p] of [[1007,986],[1208,1235]]){
    const y=U-45,a=at(p)-11;
    beam(b,p,a,x,y,6,p,{r:m,k:3});
    beam(b,p,y,x,y,6,x,{r:m,k:3});
    slagBand(b,p,a,22,m);slagBand(b,p,y,22,m);
    b.rect(x-2,U-83,5,39,m[0]);b.rect(x-1,U-82,3,37,m[3]);
    cramp(b,x-4,y-3,9,6);cramp(b,x-3,U-84,7,5);
  }
  for(const dy of [0,23]){
    const y=U-57-dy;
    for(let i=1008;i<=1207;i++){
      const n=(i-1008)/199,v=y+rn(17*n*(1-n));
      b.rect(i,v,1,3,m[0]);b.set(i,v,m[3]);
      if(i%7===0)b.set(i,v+2,m[4]);
      if(!dy&&i%18===4)b.rect(i,v-22,2,23,m[1]);
    }
  }
  for(const x of [866,1048,1128,1213])oreHeap(b,x,at(x),R.int(25,41),R.int(8,15),x);
  // Приёмный жёлоб у ног. Из-за клина справа от ковша
  // остаётся видно яркий канат. Его срезают с земли.
  const f=at(1097);
  // Натяжная чека входит в скобу у пола. Красная обвязка срезается.
  b.rect(1058,at(1061)-17,7,19,m[0]);b.rect(1060,at(1061)-16,4,15,m[3]);
  cramp(b,1056,at(1061)-5,11,5);slagBand(b,1061,at(1061)-17,9,n);
  for(let i=-23;i<=23;i++){
    const u=f-11+rn(4*Math.sin((i+23)/46*Math.PI));
    b.rect(1097+i,u,1,f-u+2,i%7?m[2]:m[0]);b.set(1097+i,u,m[5]);
  }
  b.rect(1072,f-6,50,5,m[1]);b.rect(1072,f-6,50,1,m[4]);
  // Литейная контора над тёплым огнём. Крепёж приходит ровно
  // в пятки деревянного настила и не висит над склоном.
  const h=U-SMELT.loft;
  for(const [a,d] of [[1464,1],[1567,1],[1711,-1]]){
    const v=at(a);
    facedPost(b,a,v+2,22,32,511+a,{r,lo:3});
    beam(b,a,v-20,a,h+2,14,411+a,{k:3});
    // Слева раскос упирается в балку перед лестницей.
    const short=a===1464,seat=h+(short?30:45);
    beam(b,a,seat,a+(short?21:48)*d,h+6,9,592+a,{k:3});
    if(a===1567)beam(b,a,h+45,a-43,h+4,9,593+a,{k:4});
    if(a!==1464){
      beam(b,a,h+56,a+61*d,h+7,6,a,{r:m,k:3});
      beam(b,a,h+37,a+16*d,h+5,8,a+1,{k:3});
    }
    b.rect(a-6,h+9,13,v-h-41,m[1]);
    b.rect(a-5,h+9,10,v-h-41,TIMB[3]);b.rect(a+4,h+10,1,v-h-43,TIMB[5]);
    for(const i of [-4,1])b.rect(a+i,h+17,1,v-h-52,TIMB[2]);
    for(const u of [-2,3])b.set(a+u,seat+8,n[5]);
    slagBand(b,a,v-32,24,n);
    for(const z of [seat,h+13,v-14])slagBand(b,a,z,14);
  }
  beam(b,1459,h+12,1718,h+12,6,714,{r:m,k:3});
  // У основания формы диагональ доходит до опорной пластины.
  beam(b,1711,h+55,1663,h+14,9,1663,{r:m,k:3});
  for(const u of [1464,1567,1663,1711]){
    b.poly([u-20,h+10,u+20,h+10,u+10,h+20,u-10,h+20],m[1]);
    slagBand(b,u,h+14,21,n);
  }
  beam(b,1458,h+5,1720,h+5,11,713);
  for(let u=1460;u<1718;u+=13){
    b.rect(u,h,12,4,TIMB[3]);b.rect(u,h,12,1,TIMB[6]);
    b.rect(u+6,h+1,2,2,m[1]);
  }
  const ladder=1500,low=at(ladder);
  for(let v=h+5;v<low-1;v+=8){
    b.rect(ladder-6,v,13,4,TIMB[2]);b.rect(ladder-6,v,13,1,TIMB[5]);
  }
  for(const a of [ladder-8,ladder+7]){
    b.rect(a-1,h-7,4,low-h+8,TIMB[1]);b.rect(a,h-7,2,low-h+7,TIMB[4]);
    slagBand(b,a+1,h-6,6);slagBand(b,a+1,low-6,6);
  }
  // За лестницей пролёт до стены уже стойки. Ограда возобновляется
  // за правым углом сруба, над крайними опорами балки.
  for(const [x,z] of [[1464,1485],[1608,1711]]){
    const n=rn((z-x)/21);
    for(let i=0;i<=n;i++){
      const u=rn(lerp(x,z,i/n));
      b.rect(u-1,h-25,3,26,m[1]);b.rect(u,h-25,2,26,m[3]);
      if(!i||i===n){
        b.rect(u-2,h-27,5,28,m[1]);b.rect(u-1,h-25,3,23,m[3]);
        cramp(b,u-3,h-4,7,4);
      }
    }
    for(const y of [h-24,h-12])beam(b,x-2,y,z+2,y,4,x+y);
    for(const u of [x,z]){
      cramp(b,u-3,h-27,7,5);
      b.rect(u-1,h-13,3,3,m[1]);b.set(u,h-13,m[5]);
    }
  }
  for(const u of [1464,1485,1493,1508,1567,1711])cramp(b,u-3,h+4,7,5);
  // Вертикальные доски и медная кровля. Окно справа открыто
  // на далёкую воронку, у печатной формы место на свету.
  const a=1521,z=1608;
  b.rect(a,h-77,z-a,77,TIMB[1]);
  for(let x=a;x<z;x+=8){
    b.rect(x,h-77,7,77,(u,y)=>TIMB[clamp(2+rn(2*vnoise(u/4,y/23,x))-(u===x),0,7)]);
    b.set(x+4,h-4,m[1]);
  }
  for(const y of [h-72,h-23,h-52])beam(b,a-2,y,z+1,y,6,y+1222,{k:3});
  for(const x of [a-2,z+2]){
    beam(b,x,h,x,h-80,8,x-76);
    for(const y of [h-63,h-9])slagBand(b,x,y,10);
  }
  // Резные косяки вокруг двух окошек. Между ними дверь с навесами.
  for(const u of [1542,1587]){
    b.rect(u-14,h-48,29,25,m[0]);b.ellipse(u,h-48,14,14,m[0]);
    b.rect(u-12,h-48,25,24,n[3]);b.ellipse(u,h-48,12,12,n[4]);
    b.ellipse(u,h-48,10,10,n[6]);b.rect(u-10,h-48,21,23,n[6]);
    for(const k of [-4,3])b.rect(u+k,h-58,2,34,n[2]);
    for(const j of [48,37])b.rect(u-11,h-j,23,2,n[2]);
    b.rect(u-15,h-26,31,5,m[1]);b.rect(u-15,h-26,31,2,n[4]);
    for(const d of [-1,1])beam(b,u+d*7,h-6,u+d*12,h-21,5,u+d);
  }
  b.rect(1556,h-63,17,63,TIMB[0]);
  for(const k of [1558,1563,1568])b.rect(k,h-59,4,58,TIMB[2]);
  for(const k of [52,12])slagBand(b,1565,h-k,17);
  for(const u of [1519,1610]){
    upright(b,u,h-72,h-3,11,u,3);
    for(const j of [65,34,8])slagBand(b,u,h-j,14,n);
  }
  shopRoof(b,h);
  shopLantern(b,l,1502,h-72,12);
  shopLantern(b,l,1520,h+9,17);
  // Заводной постамент. Край ложа под задними копытами
  // не доходит до свеса крыши. Нижняя скоба сквозь настил.
  const x=SMELT.drum,t=h-SMELT.stand;
  b.rect(x-13,t+2,27,h-t-3,m[0]);b.rect(x-11,t+3,23,h-t-4,m[3]);
  b.rect(x-8,t+6,17,h-t-12,n[0]);b.rect(x-6,t+9,13,h-t-15,m[1]);
  for(const d of [-1,1]){
    const a=x+d*12;
    b.rect(a-2,t+3,5,h-t-6,n[1]);b.rect(a-1,t+3,2,h-t-7,n[4]);
    b.rect(a,t+4,1,h-t-9,n[5]);
    beam(b,x+d*18,t+3,a,t+12,4,70+d,{r:n,k:4});
    for(const y of [t+13,h-11])cramp(b,a-3,y-2,7,5);
    cramp(b,a-3,h+4,7,6);
  }
  b.rect(x-18,h-4,37,4,m[1]);slagBand(b,x,h-7,37,n);
  b.rect(x-21,t,43,5,n[0]);b.rect(x-19,t+1,39,2,n[3]);b.rect(x-21,t,43,1,n[6]);
  b.rect(x-8,t+2,17,5,n[1]);b.rect(x-7,t+2,15,3,n[4]);
  for(const u of [-15,-5,5,15])b.set(x+u,t+2,n[6]);
  b.ellipse(x,t+24,12,12,m[0]);b.ellipse(x,t+24,11,11,n[3]);
  b.ellipse(x,t+24,10,10,n[0]);
  b.rect(x-5,t+36,11,10,m[0]);b.rect(x-3,t+37,7,8,n[2]);
  b.rect(x-1,t+38,3,6,n[6]);b.rect(x,t+37,1,7,n[7]);
}
function shopStart(s){
  s.poured=false;s.iron=0;s.castTime=0;s.keeper=postKeeper();
}
function shopPour(s){
  if(s.poured)return;
  s.poured=true;s.iron=3.75;
  snd('chain',1061,.71);FX.sparks(1061,ground(1061)-34,1,7);
}
function shopTime(s,dt,active){
  postWelcome(s,dt,SMELT.tender,SMELT.loft);
  if(s.iron>0){
    const t=s.iron;
    s.iron=Math.max(0,t-dt);
    if(t>3.32&&s.iron<=3.32)snd('bellOut',1090,.9);
    if(t>3.01&&s.iron<=3.01){
      const x=1096,y=ground(x);
      snd('hiss',x,.88);snd('crumble',x,.66);
      lamp(x,y-16,89,'#ffb438',.58);shake(2.6);
      FX.embers(x,y-13,18,74);FX.sparks(x,y-12,-1,12);
      for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-x)<61&&Math.abs(f.y-y)<69){
        if(['hit','kill'].includes(northWound(f,192,{heavy:true,over:true,poise:101,dir:f.x<x?-1:1})))s.caughtIron=true;
        if(f.dead)s.caughtIron=true;
      }
      if(Math.abs(P.x-x)<24&&Math.abs(P.y-y)<38)
        northDamage('fire',{x,dmg:17,unblock:true,parry:false,push:62});
      for(const p of G.props)if(p.s==='ok'&&!p.K.heroOnly&&Math.abs(p.y-y)<21&&Math.abs(p.x-x)<53)
        batter(p,p.x<x?-1:1,2.4,{foe:true,blast:true,x:p.x,y:p.y-11});
    }
    if(t>1.17&&s.iron<=1.17)snd('chain',1096,.36);
  }
  if(s.castTime>0){
    const v=s.castTime;s.castTime=Math.max(0,v-dt);
    if(v>4.33&&s.castTime<=4.33){
      snd('neigh',SMELT.drum,.52);
      const q=shopFlight(.77);
      FX.ring(q.x,q.y-15,28,'#fcedbb',.33);
    }
    if(v>3.4&&s.castTime<=3.4)snd('skyHorn',SMELT.drum,.43);
    if(v>.18&&s.castTime<=.18&&Math.abs(P.x-SMELT.drum)<156){
      snd('tapIron',SMELT.drum,.44);
      if(s.firstFlight&&Math.abs(P.y+SMELT.loft)<37){
        northWhisper(SMELT.tender,'Дар ворону');
        northTell(northTaleDone('forge')?'«Узнал напев горна! Теперь он услышит тебя даже в сердце горы».':
          'У Дисы дрожат руки. «Искра… Ему бы ещё услышать, как поёт пар».',6.2);
      }
    }
    if(!s.castTime)s.firstFlight=false;
  }
  if(active&&!s.poured&&!s.once.crane&&P.x>880&&P.x<1030){
    s.once.crane=true;
    northTell('На цепи ковша красный узел. Переруби его, когда страж будет у жёлоба.',4.5);
  }
}
function shopBucket(empty=false){
  const b=new Buf(80,72),z=SMELT.plate,c=SMELT.bronze,m=SMELT.seam;
  // Наклонный носик, каменная футеровка и кованый обруч.
  for(let i=0;i<27;i++){
    const r=rn(22-i*.17),v=33+i;
    b.rect(40-r,v,2*r+1,1,z[0]);
    for(let j=-r+1;j<r;j++){
      const n=(j<-11?1:j<-8?2:j<7?3:j<14?4:2)+Number(vnoise(j/4,i/8,281)>.7);
      b.set(40+j,v,pal(z,n-(i>21)));
    }
  }
  b.poly([13,32,28,34,22,44],z[0]);b.poly([14,33,23,34,22,40],z[4]);
  b.ellipse(40,33,23,5,z[0]);b.ellipse(40,33,21,4,m[empty?1:3]);
  b.ellipse(40,34,19,3,m[empty?0:5]);b.ellipse(40,35,16,2,m[empty?1:6]);
  slagBand(b,40,38,44,c);slagBand(b,40,53,40,c);
  for(const d of [1,-1]){
    const x=40+d*21;
    b.ellipse(x,45,4,4,c[1]);b.ellipse(x,45,3,3,c[4]);b.ellipse(x,45,1.8,1.8,c[2]);
  }
  hammerSign(b,39,48,.84,c);
  return b.canvas();
}
// Кольца висят на двух блоках. Обойма не опрокидывается,
// ковш вращается внутри неё на сквозном пальце.
function shopRig(s){
  const u=s.poured?3.75-s.iron:0,dx=1096,z=ground(dx),t=G.calm?0:G.ft;
  const tilt=smooth((u-.04)/.49)*(1-smooth((u-1.42)/.92));
  const lift=rn(5*Math.sin(u*2)*tilt+12*smooth((u-2.21)/1.44));
  const a=-1.38*tilt+.026*Math.sin(t*1.41),cos=Math.cos(a),sin=Math.sin(a);
  return {u,dx,z,lift,a,cos,sin,cyc:t};
}
function shopSpill(s,X,Y){
  const {u,dx,z,lift,a,cos,sin,cyc}=shopRig(s);
  const x=X(dx),y=Y(z),top=y-71-lift;
  const at=(u,v)=>[rn(x+cos*u-sin*v),rn(top+cos*v+sin*u)];
  const u0=x,v0=top-31;
  const iron=(a,b,c,d)=>{
    northLine(a-2,b-2,c-2,d-2,'#170f14',5);
    northLine(a-1,b-1,c-1,d-1,'#53413a',3);
    northLine(a,b,c,d,'#9b7955');
  };
  for(const i of [-1,1]){
    const a=X(1098+i*16),b=Y(-151);
    const k=lift*i/10;
    northLine(a-1,b,u0-1,v0,'#1b1417',3);northLine(a,b,u0,v0,'#806750');
    for(let v=b+2;v<v0;v+=5)northPixel(lerp(a,u0,(v-b)/(v0-b))-2,v,5,2,'#432d24');
    const J=rn(8*Math.cos(k)),K=rn(8*Math.sin(k));
    for(const dir of [-1,1])northPixel(a-1+J*dir,b-1+K*dir,2,2,'#e1b068');
    const j=x+i*28;
    iron(x,v0+3,j,top-18);iron(j,top-18,j,top+2);
  }
  northPixel(u0-3,v0-2,7,9,'#231719');northPixel(u0-2,v0-1,5,7,'#ad743e');
  northPixel(u0-1,v0,3,4,'#352129');northPixel(u0-2,v0-1,3,1,'#ffc677');
  const [keyX,keyY]=at(-21,0);
  if(!s.poured){
    const q=X(1061);
    northLine(keyX-1,keyY,q-1,y-16,'#25161a',3);northLine(keyX,keyY,q,y-16,'#cb782e');
    northPixel(q-2,y-35,7,23,'#481c14');
    for(let i=0;i<4;i++)northLine(q-2,y-29+i*4,q+6,y-32+i*4,'#db3d1c',3);
    northLine(q-1,y-33,q+6,y-35,'#ffd680',1);
    northLine(q+3,y-32,q+11,y-26,'#db341b',2);
    if(Math.abs(P.x-1061)<129&&Math.sin(7*cyc)>.33){
      northPixel(q-5,y-28,14,1,'#ffdf91');northPixel(q+1,y-34,1,13,'#fffada');
    }
  }
  if(s.poured&&u<.57){
    const t=u/.57,A=X(1061),B=Y(ground(1061))-16;
    const r=rn(17*Math.sin(t*1.6));
    northLine(A,B,A-r,B-17+rn(17*t*t),'#762f21',2);
    northLine(A-r,B-17+rn(17*t*t),A-r+4,B-18+rn(17*t*t),'#db341b',2);
  }
  if(u>.39&&u<2){
    const [a,b]=at(-26,-12),k=smooth((u-.39)/.33);
    const f=smooth((u-1.36)/.64),c=lerp(a,x,k),v=lerp(b,y-7,k);
    for(let j=rn(f*21);j<22;j++){
      const t=j/21;
      const xi=lerp(a,c,Math.sqrt(t)),yi=lerp(b,v,t);
      northPixel(xi-3,yi,7,5,'#ff8624');northPixel(xi-1,yi,3,5,'#ffff94');
    }
    const q=(1+f)*.5;
    addLight(dx+lerp(a,c,Math.sqrt(q))-x,rn(z)+lerp(b,v,q)-y+2,49,'#ff912c',.48*k*(1-f),.22);
    if(u>.61){
      for(let j=0;j<21;j++){
        const a=(hash2(j,1,311)+cyc*1.9)%1,d=(hash2(j,19,62)-.5)*103;
        northPixel(x+d*a,y-7-11*a-(1-a)*a*71,2,2,j%2?'#ff8b14':'#ffeba0');
      }
    }
  }
  g.save();g.translate(x,top);g.rotate(a);
  const full=1-smooth((u-1.08)/.31);
  const q=W.north.bucket??=shopBucket();g.drawImage(q,-40,-45);
  if(full<1){
    const empty=W.north.emptyBucket??=shopBucket(true);
    g.globalAlpha=1-full;g.drawImage(empty,-40,-45);g.globalAlpha=1;
  }
  if(full>0){
    g.globalAlpha=full;
    northPixel(-10+5*Math.sin(cyc*2.7),-11,6,1,'#ffef9a');
    northPixel(5+3*Math.cos(cyc*3.1),-12,4,1,'#ffe67d');
  }
  g.restore();
  // Обойма перекрывает только два края ковша. Через узел
  // виден носик, с которого стекает струя в каменный приёмник.
  for(const d of [-1,1]){
    const j=x+d*28;
    iron(j,top+1,x+d*17,top+6);
    iron(x+d*17,top+6,x,top);
    northPixel(j-2,top-1,5,4,'#221620');northPixel(j-1,top-1,3,2,'#be874c');
  }
  northPixel(x-4,top-4,9,9,'#211821');northPixel(x-3,top-3,7,7,'#754629');
  northPixel(x-2,top-3,5,2,'#e0a668');northPixel(x-1,top-1,3,3,'#211b23');
  northPixel(x-1,top-1,1,1,'#f5c070');
  // Отблеск поворачивается вместе с зеркалом расплава. После разливки
  // свет остаётся у жёлоба и гаснет по мере остывания.
  if(full>0){
    const [u,v]=at(0,-11);
    addLight(dx+u-x,rn(z)+v-y,69,'#ff7220',full*(.5+.04*Math.sin(cyc*6)),.17);
  }
  if(u>0&&u<3.75){
    const d=Math.min(1,Math.max(0,u-.6)*11,s.iron*.64);
    g.save();g.globalAlpha=d;
    northPixel(x-21,y-9,43,3,'#da5617');northPixel(x-16,y-9,33,1,'#ffeb87');
    if(d)addLight(dx,rn(z)-8,56,'#ff7b32',.61*d,.22);
    g.restore();
  }
}
function shopAlive(s,X,Y,w){
  if(X(1096)>-110&&X(1096)<w+110)shopSpill(s,X,Y);
  for(const [i,{x,y}] of W.north.lanterns.entries()){
    if(X(x)<-64||X(x)>w+64)continue;
    fireWax.put(X(x),Y(y),i/7,.92);
    addLight(x,y-4,59,'#ffb449',.6+.055*Math.sin(x+4*G.ft),.22);
  }
  if(X(1564)>-173&&X(1564)<w+126){
    refugeFolk('disa',SMELT.tender+s.keeper.offset,-SMELT.loft,s.keeper.face);
    shopFoal(s,X,Y);
  }
}
function shopPrompt(s){
  if(northNear(SMELT.tender,SMELT.loft,23))return {x:SMELT.tender+s.keeper.offset,s:'Диса',run:()=>shopTalk(s)};
  if(northNear(SMELT.drum,SMELT.loft,25)&&s.castTime<=0){
    const T=G.taken;
    return {x:SMELT.drum,s:T.slagCast?'Завести конька':T.slagSeed?'Вставить серебряное перо':'Осмотреть форму',run:()=>{
      if(s.castTime>0)return;
      if(!T.slagSeed){
        northTell('На форме крылатый конь. Вместо одного из перьев пустая прорезь.',5);snd('tapIron',P.x);return;
      }
      snd('bellIn',P.x);s.castTime=5.1;s.legendT=0;
      if(T.slagCast)return;
      T.slagCast=1;T.offerings=northRelics()+1;
      // Во время полёта верх кадра свободен. Дар уже в сохранении.
      s.firstFlight=true;
      saveGame();
    }};
  }
  if(!s.poured&&northNear(1061,0,15))return {x:1061,s:'Осмотреть чеку',run:()=>northTell('Ударь по красному шнуру. Ковш опрокинется на стражу у жёлоба.',5)};
}
function shopTalk(s,line){
  const T=G.taken,voice=northTaleDone('forge');
  const msg=line||(T.slagCast?voice?'Узнал, значит, мою песню. Слышал, как он ржёт? Маленький, а все цепи в кузне дрожат.':
    'Ну-ка, крылышко сюда… Двигается! На востоке поёт пар. Дай Искре услышать его, и он тебя не бросит.':
    T.slagSeed?'Дай глянуть. Перо! Годится. Положи его в форму справа, я сама открою горн.':'Так и знала, что молот опять бросили на ходу. Слышь, как колотит? Двенадцать зим на одной заготовке.');
  const q=[el('h2','','Диса'),sagaNode('north-summary','Литейщица · Ученица Брокка'),sagaNode('',msg)];
  if(!T.slagCast)q.push(sagaBtn('Что за конь на форме?',()=>shopTalk(s,'Игрушка. Хозяин велел переплавить на заклёпки. Одно перо только осталось на старой наковальне у Кромки льда. Дождись, пока молот выбьет искры, и закали его Клыком.')));
  q.push(sagaBtn('Песня горна',()=>shopTalk(s,'За следующим разломом торчат три трубки. Отведи заслонку Зимним клыком. Прежде по их свисту Брокк звал меня ужинать.')));
  q.push(sagaBtn('Сурт',()=>shopTalk(s,T.slagCast&&voice?'Когда у великана вспыхнет вторая корона, Искра собьёт его с ног. Бей, пока он на колене.':
    'Рассмотри его грудь. От морозной волны там надолго остаётся иней. Даже исполину нужно время, чтобы отогреться. Обычная сталь его не берёт.')));
  q.push(sagaBtn('Как перейти каналы?',()=>shopTalk(s,'Даже если помост уже поплыл, есть время его закалить. Зажми сильный удар и дождись звона. Если пролёт упадёт в реку, наморозь поверху лёд и беги.')));
  q.push(sagaBtn('Проститься',sagaClose));sagaOpen('north-vow',q,'play');
}
/* Маленький конь Дисы. Один скелет с белым конём Топей,
   но латунная обшивка, медные перья на штифтах и хвост из проволоки.
   Литейная модель и помощник в бою строятся в разном разрешении. */
function shopHorse(fr,run,large,winged){
  const k=large?.94:.43,n=large?182:90,v=large?126:62;
  const buf=new Buf(n,v),body=new Buf(n,v),x=n>>1,y=v-4,ph=fr*TAU/14;
  const p=wpose({...H_STAND,hd:run?22:47,ear:.67,lid:1});
  if(run)steedGait(p,ph,157);
  else{p.hd+=Math.sin(ph)*5;p.na+=Math.sin(ph)*2.1;p.cy+=.6*Math.sin(ph);}
  const q=drawSteed(body,x,y,p,null,{k});
  const copper=SMELT.bronze,z=SMELT.frost;
  body.map((c,a,b)=>{
    const l=rn(((c&255)*.26+(c>>8&255)*.57+(c>>16&255)*.17)/33);
    if(b>y-k*11)return z[clamp(l,0,6)];
    const light=large&&l>3&&body.get(a,b-1)&&!body.get(a,b-3);
    const edge=large&&l>2&&body.get(a+1,b)&&!body.get(a+3,b+1);
    const band=large&&l>2&&((a+b+fr*6)%86<4);
    return copper[clamp(l-1+Number(a<x&&l>5)+Number(light||edge)+Number(band),0,7)];
  });
  const [hip,h]=q.hip,[chest,r]=q.chest,[a,d]=q.head;
  const feather=(foreground)=>{
    const col=foreground?(winged?z:copper):SMELT.plate;
    const px=chest-6*k,py=r-7*k;
    const angle=(run?.58+.52*Math.cos(ph):.22+.12*Math.sin(ph))+(foreground?0:.18);
    for(let i=0;i<6;i++){
      const len=(46-i*4)*k,t=angle-i*.14;
      const ex=px-len*Math.cos(t),ey=py-len*Math.sin(t);
      const ox=px-16*k*Math.cos(angle-.34*i*.21),oy=py-16*k*Math.sin(angle+.24)+2*k*i;
      if(!winged&&foreground&&i===0)continue;
      buf.path([px,py,ox,oy,ex,ey],col[0],rn(7*k));
      buf.path([px,py,ox,oy,ex,ey],col[foreground?4:2],rn(5*k));
      buf.line(ox,oy-1,ex,ey-1,col[foreground?6:4],rn(1.7*k));
      buf.line(ox,oy+1,ex,ey+1,col[foreground?3:2]);
    }
    buf.ellipse(px,py,8*k,8*k,copper[1]);buf.ellipse(px,py,6*k,6*k,copper[4]);
    buf.ellipse(px,py,3*k,3*k,copper[2]);buf.set(px,py,copper[7]);
  };
  if(winged)feather(false);
  for(let i=0;i<5;i++){
    const dx=run?-36:-21,dy=run?6:21;
    const t=Math.sin(ph+i*.34);
    const ex=hip+(dx-i*1.6)*k,ey=h+(dy+5*t)*k;
    const points=[hip-5*k,h-6*k,hip-15*k,h-(11-i)*k,hip-21*k,h-(8-i)*k,
      lerp(hip-21*k,ex,.66)+t*k,h+(run?-3:13)*k,ex,ey];
    buf.path(points,copper[1],rn(4*k));buf.path(points,copper[3+i%3],rn(2*k));
    buf.set(ex,ey,copper[6]);
  }
  buf.blit(body,0,0);
  if(large){
    // Стёганая сбруя и шарнир. Дуга следует за плечом при выносе ноги.
    const n=rn(chest),t=rn(r);
    const strap=[n-6,t-9,n+1,t-6,n+8,t+2,n+9,t+8];
    buf.path(strap,copper[1],5);buf.path(strap,copper[4],3);
    buf.path([n-4,t-8,n,t-7,n+7,t,n+9,t+6],copper[6]);
    for(const [dx,dy] of [[4,-2],[8,4]]){
      const X=n+dx,Y=t+dy;
      buf.ellipse(X,Y,2,2,copper[1]);buf.ellipse(X,Y,1,1,z[4]);buf.set(X,Y-1,z[7]);
    }
    const a=rn(hip+1),v=rn(h-8);
    buf.line(a-6,v,a-1,v-3,copper[7]);buf.line(a-1,v-3,a+7,v-2,copper[6]);
  }
  feather(true);
  buf.ellipse(hip,h,5*k,5*k,copper[2]);buf.ellipse(hip,h,3*k,3*k,copper[5]);
  buf.ellipse(hip,h,1.3*k,1.3*k,copper[1]);
  buf.ellipse(a+3*k,d-1*k,2.4*k,2.4*k,z[2]);buf.set(a+3*k,d-1*k,z[7]);
  return buf.outline(rgb(27,17,26,202)).canvas();
}
function wheelHorse(x,y,t,run,large,face,winged){
  const frames=W.north.ponies??=new Map(),i=Math.floor(t*(run?23:5))%14,key=i+14*(Number(run)+2*large+4*winged);
  if(!frames.has(key))frames.set(key,shopHorse(i,run,large,winged));
  const cv=frames.get(key);
  g.save();g.translate(rn(x),rn(y));g.scale(face,1);g.drawImage(cv,-(cv.width>>1),-cv.height+4);
  g.restore();
}
// Копыта проходят над коньком литейной. Сначала Искра набирает
// высоту со стороны кратера, разворачивается, пикирует у фонаря,
// отталкивается крылом и садится на обе железные полозины.
function shopFlight(u){
  const x=SMELT.drum,y=-SMELT.loft-SMELT.stand;
  const t=u-.55,run=t>0&&t<4.3;
  if(!run)return {x,y,face:1,run};
  const curve=(a,b,c,d,p)=>{
    const q=1-p;
    return a*q*q*q+3*b*q*q*p+3*c*q*p*p+d*p*p*p;
  };
  const arc=(a,b,x1,y1,x2,y2,x3,y3,x4,y4,face)=>{
    const p=(t-a)/(b-a);
    // На самом низком экране Искра проходит ближе к крыше.
    // Высота плавно меняется только над верхним ярусом. При взлёте
    // и посадке копыта снова точно на направляющих.
    const z=curve(y1,y2,y3,y4,p),d=Math.max(0,-z-220),k=clamp((170-V.h)/10,0,1);
    return {x:rn(curve(x1,x2,x3,x4,p)),y:rn(z+k*d*d/(4+d)),face,run};
  };
  if(t<.54)return arc(0,.54,x,y,x+13,y-10,1709,-187,1709,-206,1);
  if(t<1.53)return arc(.54,1.53,1709,-206,1709,-242,1628,-230,1572,-229,-1);
  if(t<2.35)return arc(1.53,2.35,1572,-229,1526,-228,1483,-194,1483,-208,-1);
  if(t<3.19)return arc(2.35,3.19,1483,-208,1483,-223,1527,-235,1578,-232,1);
  if(t<4.01)return arc(3.19,4.01,1578,-232,1628,-229,1668,-210,1668,-188,1);
  return arc(4.01,4.3,1668,-188,1668,-180,x+2,y-6,x,y,1);
}
function shopFoal(s,X,Y){
  const u=5.1-s.castTime,f=shopFlight(u),x=X(f.x),y=Y(f.y),T=G.taken;
  const k=X(SMELT.drum),v=Y(-SMELT.loft-SMELT.stand)+24;
  const angle=TAU*(smooth(u/.56)+smooth((u-4.23)/.81));
  // Чека входит в обод, ручка сидит на эксцентрике.
  whirl(cogWheel(7,8,1),k+.5,v+.5,angle);
  const a=rn(k+7*Math.cos(angle+.66)),z=rn(v+7*Math.sin(angle+.66));
  northLine(k-1,v-1,a-1,z-1,'#24151b',4);northLine(k,v,a,z,'#d38b4e',2);
  northPixel(k-1,v-1,3,3,'#754029');northPixel(k,v-1,1,1,'#ffd978');
  northPixel(a-2,z-2,5,5,'#301618');northPixel(a-1,z-1,3,3,'#9b6946');northPixel(a-1,z-1,2,1,'#dec090');
  if(f.run&&!G.calm){
    // Искорки срываются с пята, след не перескакивает перед
    // мордочкой при развороте. У полозин он исчезает.
    g.save();
    for(let i=0;i<17;i++){
      const p=(G.ft*2.7+i*.49)%1,at=shopFlight(u-p*.39);
      if(!at.run)continue;
      g.globalAlpha=(1-p)*smooth((4.9-u)/.3);
      northPixel(X(at.x)-at.face*(10+rn(hash2(i,76,151)*8)),Y(at.y)-10+p*p*19+5*Math.sin(i),1+i%2,1,i%3?'#ffe092':'#a7f1ff');
    }
    g.restore();
  }
  wheelHorse(x,y,G.ft,f.run,false,f.face,!!T.slagCast);
  if(!T.slagCast&&T.slagSeed){
    const c=rn(Math.cos(G.ft*3)*2.7);
    northPixel(x-14,y-28+c,7,1,'#e3fcff');northPixel(x-11,y-31+c,1,7,'#e3fcff');
  }
}
