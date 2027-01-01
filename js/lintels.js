'use strict';
/* Все эти ворота стоят поперёк дороги, как на Тракте. Каменщик
   меряет глубину вдоль основания, плотник — вдоль той же перемычки.
   Координаты внутри gateFar / gateNear отсчитываются от PASS. */
const LINTELS={};
function northLintel(id){
  const q=LINTELS[id];if(!q)return;
  return {fit:true,near:q.near,paint:q.paint,stone:q.stone,crown(far,near){
    const {ox,oy,x0,x1,eye,cap}=PASS;
    const X=t=>rn(passX(t))-ox,Y=(t,v)=>rn(passY(t,v))-oy;
    const p={far,near,X,Y,T:x=>passT(x+ox),A:x0-ox,B:x1-ox,cap,
      base:eye+52-oy,r:q.stone,
      // В многоярусном зале текущее положение героя при загрузке
      // может быть ещё на верхнем этаже. Меряем от порога ворот.
      F:x=>rn(DEEP?-tierAt(ox+x,30-(eye+52)):ground(ox+x))-oy};
    lintelFeet(p);
    lintelMasonry(p,id);
    lintelInset(p,id);
    q.build(p);
    // Камера на подходе берёт высоту настоящего навершия. Камень
    // над аркой и лук Скади отличаются почти на два ряда кладки.
    let top=0;
    while(top<near.d.length&&!near.d[top]&&!far.d[top])top++;
    W.jamb.crest=eye+52-oy-Math.floor(top/near.w)+1;
  }};
}
// Высота от дороги до резьбы или снега, а не до низа кровли.
// Для тесно стоящих домов держим один уровень на всём отрезке.
// Так взгляд не ныряет в переулки между двумя соседними фасадами.
const ROAD_ROOFS={
  pass:[[247,247,115],[3560,3560,129],[4951,5220,123]],
  refuge:[[92,1690,162]],
  inn:[[1740,1740,103],[3740,3740,121],[7000,7000,116]],
  harvest:[[1370,1370,166],[5360,5360,116]],
  barrows:[[830,830,133],[3320,3320,151],[4850,4850,133]],
  wild:[[2168,2168,110]],
  isles:[[108,108,162],[1056,1570,150],[2622,2622,156]],
  storm:[[180,180,155]],
  twins:[[231,231,171]]
};
function roofRise(){
  const rows=ROAD_ROOFS[LAND.id];
  if(!rows||G.inBoss||P.state==='lost'||G.mode==='title'||!V.land)return 0;
  // Под шкалами 39 клеток. На совсем низком экране сначала
  // оставляем место ступням, кромке уступа и подсказке действия.
  const room=V.h-V.gy-(LAND.id==='isles'?32:27);
  if(room<=0||V.gy>=213)return 0;
  let amount=0;
  for(const [a,b,peak] of rows){
    const dist=Math.max(a-P.x,P.x-b);
    if(dist>=310)continue;
    const rise=clamp(peak+42-V.gy,0,room);
    amount=Math.max(amount,rise*smooth((310-dist)/175));
  }
  return amount;
}
function lintelRise(){
  const m=W?.jamb;
  if(!m?.crest||m.id!==LAND.id||G.inBoss||DEEP||G.mode==='title')return 0;
  // До появления ворот в кадре начинается небольшой подъём. Снизу
  // оставляем место для отметок опасности и надписи действия.
  const room=Math.max(0,V.h-V.gy-(V.land&&V.h<192?26:38));
  const rise=clamp(m.crest+24-V.gy,0,room);
  if(!rise)return 0;
  const span=V.w*.62+63;
  return rise*smooth((span+112-Math.abs(P.x-PASS.mid))/112);
}
function lintelFeet({far:f,near:n,A,B,Y,T,F,r,cap}){
  // Камни под обеими боковыми плоскостями. Верх уходит в глубину,
  // низ подогнан под рельеф, в том числе под наклон у брода.
  for(let x=A-22;x<=B+cap+2;x++){
    const t=T(x+.5),heel=Y(t,0),floor=F(x);
    const y=Math.min(floor,heel),z=Math.max(floor,heel);
    if(x<A+16){
      const h=Y(Math.min(0,t),0)-5;
      f.rect(x,h,1,Math.max(1,floor-h+2),r[x<A?1:2]);
      f.set(x,h,r[x<A?4:6]);f.set(x,floor,r[0]);
      if(x===A||x===A+15)f.rect(x,h+1,1,floor-h,r[x===A?4:1]);
    }else if(x<B-12){
      const joint=(x-A-16)%11===0;
      f.rect(x,y,1,z-y+1,r[joint?1:3]);
      f.set(x,y,r[joint?2:5]);f.set(x,z,r[1]);
    }
    if(x>=B-16){
      const left=x<B,h=Y(Math.min(1,t),0);
      n.rect(x,h-9,1,10,r[left?2:3]);n.set(x,h-9,r[left?4:6]);
      n.set(x,h-8,r[left?3:4]);n.set(x,h-6,r[1]);n.set(x,h,r[0]);
      n.set(x,h-1,r[1]);if(x===B||x===B+cap)n.rect(x,h-8,1,7,r[x===B?5:2]);
    }
  }
}
/* На тропе видны сразу две грани каждого устоя. Перевязочные
   камни доходят до угла на одной высоте. Плиты цоколя обрезаем
   рельефом по каждой колонке, в том числе у подземных ворот. */
function lintelMasonry(p,id){
  const {far:f,near:b,A,B,Y,T,F,r,cap}=p;
  const wood=id==='ford',ice=id==='pass',jail=id==='prison';
  const ash=id==='forge',yard=id==='barrows';
  const iron=wood?RAM_IRON:ice?FROSTSTONE:jail?GAOL_BAR:ash?SMELT.plate:HUE.iron;
  const rim=ice?FIRN[6]:ash?SMELT.bronze[5]:yard?YARD_GOLD[4]:r[6];
  for(const [slab,u,t,face,deep] of [[f,A,0,15,18],[b,B,1,cap,13]]){
    const edge=u-deep,hi=Y(t,.8),end=u+face;
    // Нижняя ступень с косой боковой гранью, под ней бутовый камень.
    for(let i=edge-5;i<=end+4;i++){
      const side=i<u,z=side?T(i+.5):t,foot=F(i),h=Y(z,0)-11;
      const w=Math.max(edge-i,i-end+1,0),k=side?2:4;
      const top=h+Math.max(0,w-2)*2;
      if(top>=foot)continue;
      slab.rect(i,top,1,foot-top+1,r[0]);
      const seam=i===u-1||w===5||i===u+rn(.68*face);
      if(foot-top>2)slab.rect(i,top+1,1,foot-top-1,r[seam?1:k-1]);
      if(i===u||i===edge-4||i===end+3)slab.rect(i,top+1,1,foot-top-1,r[k+1]);
      slab.set(i,top,r[k+2]);slab.set(i,top+1,r[k]);
      if(w<=2){
        slab.set(i,h+2,r[1]);slab.set(i,h+3,r[k]);
        if(foot>=h+6)slab.set(i,h+5,r[k-1]);
      }
    }
    // Отступы у торцов. Подкосы сходятся к столбу, верхние плиты
    // заходят под балку. Дальняя половина остаётся за героем.
    for(let x=edge-6;x<=end+5;x++){
      const side=x<u,z=side?T(x+.5):t,n=Math.max(0,edge-x,x-end+1);
      const h=Y(z,.8)-1,k=side?2:4;
      const length=(wood?16:12)-Math.max(0,n-1)*(wood?2:1);
      slab.rect(x,h,1,length+1,r[0]);
      slab.rect(x,h+1,1,length-1,r[side?k-1:k-2]);
      if(n<5){
        slab.set(x,h+4,r[k]);slab.set(x,h+5,r[k-1]);
        if(n<2)slab.set(x,h+6,r[k+1]);
      }
      slab.rect(x,h-1,1,5,r[1]);slab.set(x,h-1,r[k+2]);slab.set(x,h,r[k]);
      if(x===u||x===edge-5)slab.rect(x,h-1,1,4,r[k+2]);
      if(n<4&&(x===edge||x===u||x===end-1))slab.rect(x,h+4,1,length-4,r[k]);
    }
    if(!wood){
      // Две кромки, на свету и в тени. В середине оставляем
      // углубление под вырезанный знак, цепь или колчан.
      for(const [x,k] of [[edge,2],[u-2,2],[u,4],[end-3,3]]){
        const z=x<u?T(x+.5):t,head=Y(z,.8)+9,base=Y(z,0)-11;
        slab.rect(x,head,3,base-head,r[k-1]);slab.rect(x+1,head,1,base-head,r[k+1]);
        if(x===u)slab.rect(x,head,1,base-head,r[6]);
      }
      const belt=t?.42:.44;
      for(let x=edge-2;x<end+2;x++){
        const side=x<u,z=side?T(x+.5):t,h=Y(z,belt)-3,k=side?2:4;
        slab.rect(x,h,1,6,r[0]);slab.rect(x,h+1,1,3,r[k]);
        slab.set(x,h,r[k+2]);slab.set(x,h+3,r[k-1]);
        if(x===u||x===edge-1)slab.rect(x,h,1,4,r[k+2]);
      }
    }
    // Чугунные башмаки охватывают края основания.
    for(const x of [edge+2,u+2,end-4]){
      const z=x<u?T(x+.5):t,y=Y(z,0)-9;
      slab.rect(x-2,y-2,5,7,iron[0]);slab.rect(x-1,y-1,3,5,iron[x<u?2:3]);
      slab.rect(x-1,y-1,3,1,iron[4]);slab.set(x,y+1,rim);
    }
    if(ice){
      for(const [y,l] of [[hi-3,face+8],[Y(t,0)-12,face+3]])
        for(let i=0;i<l;i++){
          const h=1+rn(vnoise(i/6,y/12,13)*2),x=u-2+i;
          slab.rect(x,y-h+1,1,h,FIRN[5]);slab.set(x,y-h,FIRN[7]);
        }
    }
  }
  // Передний торец балки больше не оканчивается плоским квадратом.
  const top=Y(1,1)-5,sill=Y(1,.8),right=B+cap;
  for(let i=0;i<cap+12;i++){
    const x=B+i-6,h=x<B?Y(T(x+.5),1)-5:top;
    const k=x<B?2:4,cut=Math.max(0,Math.abs(i-16)-12);
    b.rect(x,h-1,1,8-cut,r[0]);b.set(x,h-1,ice?FIRN[7]:r[k+2]);
    b.rect(x,h,1,4,r[k]);b.set(x,h+2,r[k-1]);
    if(x===B||x===right+4)b.rect(x,h,1,4,r[k+2]);
  }
  if(!wood){
    for(const x of [B,right-3]){
      b.rect(x,top+5,3,sill-top-7,r[1]);
      b.rect(x,top+6,2,sill-top-9,r[x===B?5:3]);b.set(x,top+6,r[6]);
    }
  }
}
// Сквозной паз в опоре не доходит до стального пояса. Внизу
// остаётся каменная пятка. На низких воротах укорачивается только паз.
function lintelInset(p,id){
  const {near:b,B,Y,r,cap}=p;
  const x=B+(cap>>1),foot=Y(1,0),top=Y(1,.42)+5;
  const base=foot-17,mid=(top+base)>>1;
  if(id==='ford')return;
  const fire=id==='burrow'||id==='forge',jail=id==='prison';
  const rim=id==='storm'?STORM.copper:id==='pass'?FIRN:id==='barrows'?YARD_GOLD:
    jail?GAOL_RUST:fire?SMELT.bronze:id==='web'?SILVERWEB:HUE.gold;
  const q=n=>rim[Math.min(rim.length-1,n)];
  const dark=mix(r[0],r[2],.4);
  // Срез в две ступени; наружный кант на освещённой стороне
  // продолжается на скосе, противоположная кромка в тени.
  for(let i=-7;i<=7;i++){
    const a=Math.abs(i),h=top+Math.max(0,2*a-7),z=base-Math.max(0,a-4);
    b.rect(x+i,h,1,z-h+1,a===7?r[i>0?6:1]:a===6?r[1]:dark);
    b.set(x+i,h,r[0]);b.set(x+i,h+1,r[1]);b.set(x+i,z-1,r[3]);b.set(x+i,z,r[6]);
  }
  if(jail||fire){
    // Тюремная бойница светится сквозь скважину, у поваров пламя
    // за двумя прутьями, у литейщиков за тремя литыми рёбрами.
    const cold=jail;
    const c=cold?FIRN:ramp('#461b14 #702318 #aa3b19 #dc5a21 #f68a2a #ffb735 #ffda66 #fff7c0');
    const y=mid+1;
    b.ellipse(x,y-2,6,6,r[0]);b.ellipse(x,y-2,5,5,q(4));b.ellipse(x,y-2,4,4,r[1]);
    if(jail){
      b.ellipse(x,y-2,3,3,c[6]);b.ellipse(x,y-3,2,2,c[7]);
      b.poly([x-1,y-1,x+1,y-1,x+3,y+6,x-3,y+6],c[6]);
      b.rect(x-1,y,2,5,c[7]);b.rect(x-3,y+6,7,1,q(4));
    }else{
      const width=id==='forge'?5:4;
      for(let i=-width;i<=width;i++){
        const d=Math.abs(i),v=y-5+Math.max(0,d-2);
        b.rect(x+i,v,1,y+6-v,c[2]);b.rect(x+i,v+2,1,y+4-v,c[d<3?5:3]);
        b.rect(x+i,y+d-3,1,7-d,c[6]);
      }
      for(const i of id==='forge'?[-4,0,4]:[-2,2]){
        b.rect(x+i-1,y-6,2,13,r[0]);b.rect(x+i,y-5,1,11,c[1]);
      }
      b.rect(x-7,y+6,15,3,r[1]);b.rect(x-6,y+6,13,1,q(5));
    }
    W.jamb.light={x:x+PASS.ox,y:y+PASS.oy,c:cold?'#81d1f6':'#ffa545',deep:id!=='forge'};
    return;
  }
  // Небольшие рельефы повторяют очертания навершия. Каждый
  // помещается целиком между нижними камнями даже у низкой арки.
  function trace(pts,k=4){
    const path=pts.map((v,i)=>v+(i%2?mid:x));
    b.path(path.map((v,i)=>v+(i%2)),r[0],3);
    b.path(path,q(k),2);b.path(path.map((v,i)=>v-(i%2)),q(k+1));
  }
  if(id==='harvest'){
    for(let i=0;i<3;i++)for(const d of [-1,1])trace([0,5-i*4,d*4,1-i*4],i+2);
    b.rect(x,mid-6,1,16,q(5));
    b.ellipse(x,mid-7,1,3,q(4));b.rect(x,mid-9,1,3,q(6));
  }else if(id==='barrows'){
    for(const d of [-1,1]){
      b.line(x-d*4,mid-6,x+d*4,mid+6,q(3),2);
      b.line(x-d*4,mid-7,x+d*4,mid+5,q(5));
      b.line(x+d*3,mid+4,x+d*5,mid+8,q(4),3);
      b.line(x+d*3-1,mid+4,x+d*5-1,mid+8,q(6));
    }
    b.ellipse(x,mid,2,2,r[1]);b.ellipse(x,mid,1,1,q(5));
  }else if(id==='pass'){
    trace([-4,-3,0,-8,4,-3],4);trace([-4,4,0,-1,4,4],3);
    b.rect(x,mid-7,2,16,q(3));b.rect(x,mid-8,1,17,q(6));
  }else if(id==='storm'){
    trace([3,-9,-3,0,3,-1,-3,8],4);
  }
}
function lintelLight(){
  const l=W.jamb.light;
  if(!l)return;
  // Источник остаётся внутри бойницы при движении камеры и при
  // проходе героя за стойкой. Верхний отблеск нужен и без пелены.
  const beat=G.calm?0:.04*Math.sin(G.ft*5)+.028*Math.cos(G.ft*8);
  const first=lights.length;
  addLight(l.x,l.y,74,l.c,.84+beat,.17);
  if(l.deep){
    const {mid,eye}=PASS;
    addLight(mid,eye-8,157,l.c,.54+beat,.025);
    addLight(mid+19,passY(.72,.93),102,l.c,.65,.025);
    // Перед порогом двадцать клеток кладки отделяют палаты.
    const floor=-eye-36,room=roomAt(mid,floor);
    const hall=room&&roomAt(room.x0-24,floor);
    if(hall)for(let i=first;i<lights.length;i++)lights[i].hall=hall;
  }
}
/* Стяжки идут до нижней грани балки. У каждой две головки с бликом. */
function lintelStrap(p,t,r,wide=5){
  const {near:b,X,Y}=p,x=X(t),y=Y(t,1)-5,u=Y(t,.8),a=wide>>1;
  b.rect(x-a,y,wide,u-y+1,r[0]);b.rect(x-a+1,y+1,wide-2,u-y-1,r[2]);
  b.rect(x-a+1,y+2,1,u-y-3,r[3]);b.rect(x-a,y,wide,1,r[4]);
  for(const z of [y+4,u-4]){
    b.rect(x-1,z-1,3,3,r[0]);b.rect(x-1,z-1,2,2,r[4]);b.set(x-1,z-1,r[5]);
  }
}
function lintelSocket(b,x,y,w,r){
  const u=x-(w>>1);
  b.rect(u-1,y-2,w+2,5,r[0]);b.rect(u,y-1,w,3,r[2]);
  b.rect(u,y-2,w,1,r[4]);b.rect(u,y-1,w-1,1,r[3]);b.set(u+1,y,r[5]);
  b.set(u+w-2,y,r[1]);
}
/* Жнивьё. Солнце закрыто чернёным диском. Его держат две
   кованые лапы. В дальней втулке последний сноп с поля. */
LINTELS.harvest={
  stone:ramp('#1e110f #301e17 #432c21 #553827 #6b4931 #815739 #9c7049 #c19359'),
  build(p){
    const {near:b,far:f,X,Y,A,B,r,cap}=p;
    const g=ramp('#2d160b #59331a #864b1c #b7782f #de9e43 #f1c475 #fff1bb');
    const iron=ramp('#160e12 #2e1d20 #4b3027 #75503a #a77a4b #e3b974');
    const y=Y(1,1)-5,x=B+(cap>>1),v=y-15;
    for(const t of [-.16,.19,.76])lintelStrap(p,t,iron);
    // Вдоль солнца стянут светлый торец, на концах ленты — гвозди.
    for(const [a,w,u,z] of [[A,15,f,0],[B,cap,b,1]]){
      const k=z?.42:.44;
      for(const h of [Y(z,k)-2,Y(z,0)-11]){
        u.rect(a-1,h-1,w+2,5,g[0]);u.rect(a,h,w,3,g[z?2:1]);
        u.rect(a,h,w,1,g[z?4:3]);u.rect(a,h+2,w,1,g[1]);
        for(const m of [a+2,a+w-4]){u.rect(m,h,2,2,g[1]);u.set(m,h,g[5]);}
      }
    }
    // Зубья не висят в воздухе. Они уходят на две точки под обод.
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,t=Math.cos(a),s=Math.sin(a);
      const at=(d,k)=>[x+rn(t*d-s*k),v+rn(s*d+t*k)];
      b.poly([...at(8,-2),...at(i%2?12:14,0),...at(8,2)],g[3]);
      b.path([...at(9,-1),...at(i%2?12:14,0)],g[4]);
    }
    for(const d of [-1,1]){
      const left=x+d*10;
      b.line(left,y-2,x+d*6,v+5,iron[0],5);
      b.line(left,y-2,x+d*6,v+5,iron[4],2);
      b.set(left,y,iron[5]);
    }
    for(const [k,c] of [[10,g[0]],[9,g[3]],[8,g[5]],[7,g[1]],[6,iron[1]]])b.ellipse(x,v,k,k,c);
    b.ellipse(x-1,v-1,6,6,iron[0]);
    b.path([x-7,v-2,x-6,v-5,x-3,v-7,x+1,v-8],g[6]);
    lintelSocket(b,x,y,23,iron);
    // Три колоса вплетены в одну перевязь. Их силуэт читается по просветам.
    const ear=(b,u,h,s)=>{
      for(let j=-1;j<2;j++){
        const point=k=>[u+rn(j*(k-2)*s*.4),h-rn(k*s)];
        b.path([...point(0),...point(20)],g[1],3);b.path([...point(0),...point(20)],g[4]);
        for(const k of [9,12,15,18]){
          const [i,l]=point(k);
          for(const d of [-1,1]){
            const [a,c]=point(k+2);
            b.line(i,l,a+d*2,c-1,g[d>0?3:5],2);
            b.set(a+d*2,c-2,g[d>0?4:6]);
          }
        }
        b.path([...point(18),...point(24)],g[5]);
      }
      b.rect(u-5,h-5,11,4,g[0]);b.rect(u-4,h-4,9,2,hex('#90331c'));
      b.line(u+2,h-4,u+6,h+5,hex('#b64120'),2);b.set(u-3,h-4,g[4]);
    };
    const t=-.16,l=X(t),h=Y(t,1)-5;
    ear(b,l,h,.94);lintelSocket(b,l,h,15,iron);
    // Горсть ржи скреплена скобой на самом косяке.
    ear(b,x,Y(1,.42)-3,1);lintelSocket(b,x,Y(1,.42)-2,15,g);
  }
};
/* Ладья на Погосте. Киль опирается на три колодки,
   ушки щитов заходят за борт. В бороздах камня стынет бронза. */
LINTELS.barrows={
  stone:ramp('#0f141b #1d222b #263039 #333f48 #48545b #5d686a #7b8686 #a6b0a2'),
  paint:yardFareDraw,
  build(p){
    const {far:f,near:b,A,B,X,Y,T,r}=p;
    const m=ramp('#111620 #1b2c2d #263f40 #45615a #6e8a77 #a7b49b');
    const g=YARD_GOLD,k=HUE.wood;
    for(const t of [-.17,.54])lintelStrap(p,t,m);
    // Втулка выбита в самой стойке. Центр совпадает с осью маятника.
    const u=A-9,v=PASS.eye+6-PASS.oy;
    f.rect(u-5,v-4,11,8,r[0]);f.rect(u-4,v-3,9,5,m[2]);
    for(const d of [-1,1])f.set(u+d*3,v-2,m[5]);
    // Кладка под носом, восемь штифтов под поясами.
    for(const y of [Y(1,0)-13,Y(1,.42)]){
      b.rect(B-2,y-2,25,5,m[0]);b.rect(B-1,y-1,23,3,m[2]);b.rect(B-1,y-1,23,1,m[4]);
      for(let j=0;j<4;j++){b.rect(B+6*j,y-1,2,3,m[1]);b.set(B+6*j,y-1,g[4]);}
    }
    const ridge=x=>Y(Math.min(T(x),1),1)-5;
    const left=X(-.25),right=B+12,mid=(left+right)>>1;
    const keel=x=>ridge(x)-5-rn(6*Math.abs((x-mid)/(mid-left))**4);
    for(const x of [X(-.16),X(.54),B+8]){
      const y=ridge(x);
      for(let d=-4;d<=4;d++){
        const a=x+d,v=keel(a)-2;
        b.rect(a,v,1,y-v+2,k[Math.abs(d)===4?0:d===2?5:3]);
      }
      lintelSocket(b,x,y,15,m);
    }
    for(let x=left;x<=right;x++){
      const y=keel(x),c=x<mid?2:3;
      b.rect(x,y-8,1,10,k[0]);b.rect(x,y-7,1,7,k[c]);
      b.set(x,y-6,k[4]);b.set(x,y-2,k[1]);b.set(x,y,k[c]);
      if((x-left)%7===0)b.set(x,y-5,m[5]);
      if((x-left)%15<2)b.rect(x,y-7,1,7,m[2]);
    }
    // Резные штевни продолжают обводы днища.
    for(const [x,d] of [[left,-1],[right,1]]){
      const y=keel(x),P=(...a)=>a.map((v,i)=>i%2?y+v:x+d*v);
      b.path(P(-1,-2,3,-8,2,-14,5,-17,9,-14,8,-11),k[0],6);
      b.path(P(-1,-3,3,-9,2,-14,5,-17,9,-15,8,-12),m[2],4);
      b.path(P(0,-5,2,-10,1,-14,4,-18,8,-17),m[4],2);
      b.set(x+d*5,y-16,g[5]);b.set(x+d*6,y-16,g[4]);
      b.line(x+d*3,y-15,x+d*6,y-15,m[1]);b.set(x+d*7,y-14,m[5]);
    }
    W.jamb.shields=[];
    for(const t of [.09,.41,.73]){
      const x=X(t),y=keel(x)-5;
      W.jamb.shields.push([x,y]);
      for(const [v,c] of [[6,r[0]],[5,m[4]],[4,m[1]],[3,m[2]],[2,m[0]],[1,g[2]]])b.ellipse(x,y,v,v,c);
      b.line(x-2,y-4,x+2,y-4,r[7]);b.set(x,y-1,g[4]);
    }
    // Невысокий поминальный столб под седлом ладьи.
    const x=B+10,y=Y(1,.59);
    b.ellipse(x,y,8,8,m[1]);b.ellipse(x,y,7,7,m[3]);b.ellipse(x,y,6,6,r[2]);
    b.path([x-4,y,x-2,y+3,x+3,y+3,x+5,y-1],m[5]);
    b.line(x-1,y-4,x-1,y+2,m[4],2);b.line(x+1,y-4,x+3,y-2,m[5]);
  }
};
LINTELS.web={
  stone:ramp('#15141d #21212b #292a35 #343342 #444151 #5b5562 #787180 #9b9096'),
  build:silkGateBuild,near:silkGateNear
};
/* Суд Цепей. Большой ключ уложен в две вилки на верхней
   плите. Четыре замка на стальном поясе отвечают четырём
   камерам, включая келью рунницы. */
const gaolUnlocks=()=>GAOL_LOCKS.reduce((m,k,i)=>G.taken[k]?m|1<<i:m,0);
function gaolEscutcheon(b,x,y,open){
  const r=GAOL_RUST,m=GAOL_BAR;
  b.rect(x-6,y-9,13,21,m[0]);b.rect(x-5,y-8,11,18,m[2]);
  b.rect(x-4,y-8,9,1,m[4]);b.rect(x+4,y-5,1,13,m[1]);
  // Левая ветвь уходит в гнездо. Правая после отпирания поднята.
  const k=open?-3:0;
  const hoop=[x-3,y+1,x-3,y-4+k,x-2,y-6+k,x+2,y-6+k,x+3,y-4+k,x+3,y+k];
  b.path(hoop,m[0],4);b.path(hoop,m[open?5:3],2);
  b.line(x-2,y-7+k,x+1,y-7+k,m[6]);b.set(x+2,y-6+k,m[5]);
  b.rect(x-5,y,11,9,r[0]);b.rect(x-4,y+1,9,6,r[open?4:2]);
  b.rect(x-4,y+1,9,1,r[open?7:5]);b.rect(x-4,y+2,1,4,r[open?5:3]);
  b.set(x+3,y+6,r[open?3:1]);b.set(x-3,y+2,r[open?7:4]);
  b.rect(x-1,y+3,3,2,r[0]);b.rect(x,y+5,1,2,r[0]);
}
LINTELS.prison={
  stone:ramp('#0b1118 #151e26 #212e37 #2d3d45 #435159 #5d686b #82908b #adb69e'),
  build(p){
    const {near:b,far:f,X,Y,T,A,B,cap}=p;
    const m=GAOL_BAR,g=GAOL_RUST;
    const lip=x=>Y(Math.min(T(x),1),1)-5;
    const x=B+9,y=lip(x)-14,a=X(-.27);
    const shaft=u=>y+rn((x-u)*(lip(a)-lip(x))/(x-a));
    // Опоры стянуты с перемычкой. Кромки вилок закрывают
    // бородку снизу, но не перекрывают её зубья.
    for(const t of [.18,.78]){
      const u=X(t),v=lip(u),h=shaft(u);
      b.rect(u-3,h,7,v-h+1,m[0]);b.rect(u-2,h,5,v-h,m[2]);
      b.rect(u-2,h+1,1,v-h-2,m[4]);
      lintelStrap(p,t,m);lintelSocket(b,u,v,13,m);
    }
    // Кольцо с отверстием. За ним остаётся видна стена зала.
    for(const d of [-1,1]){
      b.line(x+d*5,y+7,x+d*8,lip(x),m[0],4);
      b.line(x+d*5,y+7,x+d*8,lip(x),m[4],2);
    }
    lintelSocket(b,x,lip(x),21,m);
    for(const [u,n] of [[a+3,10],[a+9,6],[a+15,9]]){
      const v=shaft(u);
      b.rect(u-2,v,5,n+1,g[0]);b.rect(u-1,v,3,n,g[3]);
      b.rect(u-1,v+2,1,n-3,g[5]);b.set(u+1,v+n-1,g[2]);
    }
    for(let i=a;i<x-8;i++){
      const v=shaft(i);
      b.rect(i,v-3,1,7,g[0]);b.rect(i,v-2,1,5,g[3]);
      b.set(i,v-2,g[5]);b.set(i,v-1,g[4]);b.set(i,v+2,g[2]);
    }
    for(const u of [X(.18),X(.78)]){
      const v=shaft(u);
      b.rect(u-3,v-4,7,10,m[0]);b.rect(u-2,v-3,5,8,m[2]);
      b.rect(u-2,v-3,1,7,m[4]);b.rect(u-1,v+1,2,2,g[2]);b.set(u-1,v+1,g[6]);
    }
    // Не заливаем отверстие диском. Ширина обода меняется у шейки.
    for(let u=-12;u<=12;u++)for(let v=-12;v<=12;v++){
      const n=Math.hypot(u,v);if(n<6||n>12)continue;
      const k=n>11||n<7?0:n>10?5:n<8?2:u-v>=3?4:3;
      b.set(x+u,y+v,g[k]);
    }
    b.path([x-7,y-8,x-3,y-10,x+3,y-10,x+7,y-8],g[6]);
    b.set(x-4,y-10,g[7]);b.set(x+6,y-9,g[7]);
    for(const [u,v] of [[x-12,y],[x,y-11],[x+10,y],[x,y+10]]){
      b.rect(u-1,v-1,3,3,g[1]);b.set(u-1,v-1,g[6]);b.set(u,v,g[4]);
    }
    // Держатели наручей на обоих столбах привязаны к рядам кладки.
    for(const [c,i,w,t,h] of [[b,B,cap,1,.42],[f,A,15,0,.44]]){
      const v=Y(t,h)-2;
      for(const z of [v,Y(t,0)-13]){
        c.rect(i-1,z-2,w+2,5,m[0]);c.rect(i,z-1,w,3,m[2]);c.rect(i,z-1,w,1,m[4]);
        for(const a of [i+2,i+w-4]){
          c.rect(a,z-1,2,2,m[1]);c.set(a,z-1,g[t?5:4]);
        }
      }
      const a=i+(w>>1);
      const h0=Y(t,.8)+5,e=Math.min(v-10,h0+(t?30:21)),d=t?6:5;
      gaolChain(c,a,e-d,h0);
      c.ellipse(a,h0,4,4,m[0]);c.ellipse(a,h0,3,3,m[3]);c.rect(a-1,h0-2,2,1,m[5]);
      for(const [k,q] of [[d,m[0]],[d-1,g[3]],[d-2,g[4]],[d-3,m[1]]])c.ellipse(a,e,k,k,q);
      c.rect(a+d-2,e-2,3,4,g[1]);c.rect(a+d-2,e-2,2,1,g[5]);
      c.rect(a-2,e-d+1,4,1,g[6]);c.rect(a-d+1,e-2,1,3,g[5]);
      c.rect(a-1,e+d-3,3,1,g[2]);
    }
    const slots=[-.13,.15,.45,.77].map(t=>[X(t),Y(t,.92)]);
    for(const [u,v] of slots)gaolEscutcheon(b,u,v,false);
    W.jamb.lockRail={slots,mask:0};
  },
  near(face){
    const mask=gaolUnlocks();if(!mask)return face;
    const rail=W.jamb.lockRail;if(rail.mask===mask)return rail.layer;
    const overlay=new Buf(PASS.w,PASS.h);
    for(const [i,[x,y]] of rail.slots.entries())if(mask&1<<i)gaolEscutcheon(overlay,x,y,true);
    rail.layer??=paper(PASS.w,PASS.h);rail.mask=mask;
    const q=rail.layer.getContext('2d');
    q.clearRect(0,0,PASS.w,PASS.h);q.drawImage(face,0,0);q.drawImage(overlay.canvas(),0,0);
    return rail.layer;
  }
};
/* Очаг великанов. На притолоке стоит посуда. Вместо герба
   в дубовую колодку врезаны вилка для жаркого и медная ложка. */
LINTELS.burrow={
  stone:ramp('#160e0c #251915 #36231c #462d23 #583b29 #734d32 #926841 #bb905c'),
  paint:galleyCallDraw,
  build(p){
    const {near:b,far:f,A,B,X,Y,T,cap,base}=p;
    const c=KITCH.bronze,m=KITCH.iron,k=KITCH.oak;
    const lip=x=>Y(Math.min(T(x),1),1)-5;
    for(const t of [-.14,.42,.89])lintelStrap(p,t,m);
    // Железный хомут охватывает плиту. Ручки сходятся в нём.
    const u=B+(cap>>1),v=lip(B);
    for(const d of [-1,1]){
      const x=u+9*d;
      b.line(u-8*d,v+1,x,v-18,m[0],5);
      b.line(u-8*d,v,x,v-18,d<0?m[4]:c[4],3);
      b.line(u-8*d-1,v,x-1,v-18,d<0?m[6]:c[6]);
      b.line(u-6*d,v-1,u-2*d,v-6,k[2],4);
      b.line(u-6*d,v-2,u-2*d,v-6,k[6]);
    }
    const a=u-8,z=v-18;
    b.path([a-5,z+2,a-2,z+2,a+2,z-2,a+2,z-5],m[0],4);
    b.line(a-5,z+1,a+1,z-5,m[5],2);
    for(let i=0;i<3;i++){
      const x=a-4+3*i,y=z+1-3*i;
      b.line(x,y,x-5,y-6,m[0],3);b.line(x,y,x-5,y-6,m[7]);
    }
    const x=u+10,y=v-21;
    for(const [w,h,j] of [[6,8,0],[5,7,4],[4,6,6],[3,5,2]]){
      for(let i=-h;i<=h;i++){
        const d=rn(w*Math.sqrt(1-i*i/(h*h))),a=x-rn(.43*i);
        b.rect(a-d,y+i,d*2+1,1,c[j]);
      }
    }
    b.path([x-3,y+1,x-1,y-3,x+2,y-5],c[4],2);
    b.path([x-5,y-1,x-2,y-6,x+2,y-8],c[7]);
    b.rect(u-9,v-6,19,7,k[1]);b.rect(u-8,v-5,17,5,k[4]);b.rect(u-8,v-6,17,1,k[6]);
    lintelSocket(b,u,v,23,m);
    for(const i of [-5,4])b.rect(u+i,v-4,2,2,c[6]);
    // Стопка на выровненной выемке в скате балки.
    const h=X(-.125),s=lip(h)-3;
    b.rect(h-10,s,21,5,k[1]);b.rect(h-10,s,21,1,k[6]);
    kitchenBowl(b,h,s,23,2,KITCH.woad);
    // На ближнем столбе расшитое полотенце заправлено за скобу.
    const n=Y(1,.73),end=Y(1,.42);
    larderCloth(b,u-7,n,14,Math.max(14,end-n-6),true);
    for(const a of [u-9,u+9]){
      b.rect(a-2,n-2,5,7,m[0]);b.rect(a-1,n-1,3,5,m[3]);b.set(a,n,m[6]);
    }
    b.rect(u-10,n,21,4,m[1]);b.rect(u-9,n,19,2,c[4]);b.rect(u-7,n,8,1,c[6]);
    for(const i of [Y(1,.42),Y(1,0)-14]){
      b.rect(B-2,i-3,cap+4,6,m[0]);b.rect(B-1,i-2,cap+2,4,m[3]);
      b.rect(B-1,i-2,cap+2,1,m[5]);
      for(const q of [B+2,B+cap-4]){b.rect(q,i-1,3,3,m[1]);b.rect(q,i-1,2,1,c[6]);}
    }
    // Передняя и задняя щеки оси совпадают с центром ушка.
    const a0=A-8,pin=Math.max(Y(0,.8)+6,base-64);
    f.rect(a0-6,pin-6,13,14,k[0]);f.rect(a0-5,pin-5,11,12,k[3]);
    f.rect(a0-5,pin-5,11,1,k[5]);lintelSocket(f,a0,pin,15,m);
    W.jamb.pan={u:a0,v:pin,x:a0+PASS.ox,y:pin+PASS.oy};
  }
};
/* Брод. Два ряда свай сведены одной дубовой балкой.
   На доске десять сквозных зарубок. По одной за каждый натиск. */
LINTELS.ford={
  stone:ramp('#191517 #292025 #392d29 #49382d #624837 #79583e #987347 #bc9364'),
  build(p){
    const {near:b,far:f,X,Y,T,A,B,cap,r}=p,m=RAM_IRON,c=FORD.rim;
    // Одинаковая высота обоих поясов на освещённой и теневой гранях.
    for(const [u,a,z,w,deep] of [[f,A,0,15,18],[b,B,1,cap,13]]){
      const h=Y(z,.8),end=Y(z,0)-10;
      for(let x=a-deep;x<a+w;x++){
        const side=x<a,t=side?T(x+.5):z,d=side?6:8;
        const j=(x-a+deep*8)%d,k=side?2:4;
        const top=Y(t,.8),low=Y(t,0)-10;
        for(let y=top;y<=low;y++){
          const grain=vnoise(x*.51,y/21,584)+vnoise(x*.35,y/13,589)*.34;
          u.set(x,y,r[j===0?1:j===1?k+1:grain>.94?k+1:grain<.4?k-1:k]);
        }
        if(x===a)u.rect(x,top,1,low-top,r[6]);
        for(const row of [.715,.39,.117]){
          const y=Y(t,row),shade=side?0:1;
          u.rect(x,y-2,1,6,m[0]);u.rect(x,y-1,1,4,m[1+shade]);
          u.set(x,y-2,m[3+shade]);u.set(x,y+1,m[2+shade]);
          if([a-deep+4,a-3,a+3,a+w-4].includes(x)){
            u.rect(x-1,y,2,2,m[0]);u.set(x-1,y,m[4+shade]);
          }
        }
      }
      // Клинья под пятой. Поверх оковки головка стяжного болта.
      const x=a+(w>>1);
      for(const sign of [-1,1]){
        u.line(x+sign*2,end,x+sign*(w>>1),end-10,r[1],3);
        u.line(x+sign*2,end-1,x+sign*(w>>1),end-10,r[5]);
      }
      u.rect(x-3,h,7,10,m[0]);u.rect(x-2,h,5,9,m[3]);
      u.set(x-1,h+6,m[6]);u.set(x,h+6,m[1]);
    }
    for(const t of [-.25,.04,.731,.96])lintelStrap(p,t,m);
    // Паз под счётную доску повторяет наклон балки.
    const a0=X(-.098),z0=X(.785);
    for(let i=0;i<z0-a0+1;i++){
      const x=a0+i,v=Y(T(x+.5),.9);
      b.rect(x,v-5,1,12,r[0]);b.rect(x,v-4,1,10,r[3]);
      b.set(x,v-4,r[5]);b.set(x,v+4,r[2]);
    }
    const marks=[];
    for(let i=0;i<10;i++){
      const x=a0+3+i*5+Number(i>4)*2,y=Y(T(x+.5),.9);
      marks.push([x,y]);b.rect(x-1,y-2,3,6,r[0]);b.set(x,y-1,r[2]);
    }
    const x=B+(cap>>1),v=Y(1,1)-5;
    // Копьё и трофейный топор лежат накрест, под щитом.
    for(const s of [-1,1]){
      const u=x+8*s;
      b.line(x-6*s,v+17,u,v-14,r[0],5);
      b.line(x-6*s,v+15,u,v-14,r[4],3);
      b.line(x-6*s-1,v+15,u-1,v-14,c[5]);
      if(s<0){
        // Обух короткий, лезвие расширяется к нижней бородке.
        const h=v-15;
        b.poly([u-12,h-1,u-2,h-1,u+4,h-4,u+6,h+1,u-2,h+4,u-8,h+12,u-12,h+6],m[0]);
        b.poly([u-11,h,u-2,h,u+3,h-2,u+4,h,u-3,h+3,u-8,h+10,u-10,h+5],m[3]);
        b.path([u-11,h,u-10,h+5,u-8,h+9],m[6],2);
        b.line(u-9,h+1,u-2,h+1,m[5]);
        b.line(u-2,h-4,u+1,h+3,r[1],5);
        b.line(u-2,h-3,u+1,h+3,m[4],3);
        b.set(u-1,h-2,m[6]);b.line(u,h+5,u+4,h+4,c[5]);
        continue;
      }
      const tip=[u+s*5,v-25];
      b.poly([...tip,u-4,v-16,u,v-12,u+4,v-14],m[0]);
      b.poly([tip[0],tip[1]+1,u-2,v-16,u,v-13],m[4]);
      b.poly([tip[0],tip[1]+1,u+3,v-15,u,v-13],m[6]);
      b.line(u-2*s,v-10,u,v-14,m[1],4);
      for(const j of [0,2])b.line(u-2-j*.5*s,v-14+j,u+2-j*.5*s,v-13+j,c[5]);
    }
    lintelSocket(b,x,v,cap+1,m);
    for(const j of [v+43,v+50]){
      const pin=j===v+50?6:5;
      for(const d of [-1,1])b.line(x+d*pin,j,x,j+6,r[1],2);
      for(const d of [-1,1])b.line(x+d*pin,j,x,j+6,c[4]);
    }
    // Щит на нагеле закрывает оба древка.
    const crest=[x,v+12];
    fordShield(b,...crest,15,{red:true,mark:1,bronze:true});
    const base=Y(0,.355),u=A-9;
    for(const z of [-5,5]){
      f.line(u+z,base-12,u+z,base-23,r[0],4);
      f.line(u+z,base-12,u+z,base-23,c[4]);
    }
    f.rect(u-10,base-24,21,5,m[1]);f.rect(u-9,base-24,19,1,m[5]);
    for(const j of [-7,7])f.set(u+j,base-22,c[6]);
    // Сыромятная петля перехлёстывает гвоздь. Дужка качается вместе со щитом.
    const pin=base-22;
    f.ellipse(u,pin,3,3,m[0]);f.ellipse(u,pin,2,2,m[4]);f.set(u-1,pin-1,m[6]);
    W.jamb.ford={marks,crest,u,pin,x:u+PASS.ox,y:pin+PASS.oy};
  },
  paint(front,x0,y0){
    const q=W.jamb.ford;
    if(!front){fordHangShield(q,x0,y0);return;}
    const {marks,crest}=q,k=fordTally();
    const s=northR(),t=G.calm||!s?30:s.time-(s.chorus??-10);
    for(let i=0;i<k;i++){
      const [x,y]=marks[i];
      northPixel(x+x0-1,y+y0-2,3,6,'#936135');
      northPixel(x+x0-1,y+y0-2,2,5,'#c89453');
      northPixel(x+x0-1,y+y0-2,2,1,'#ffe093');
      if(t>i*.08&&t<i*.08+.38)northPixel(x+x0-1,y+y0-2,2,5,'#fff5b4');
    }
    if(k===marks.length){
      const q=made('ford-crest',()=>{
        const b=new Buf(35,35);
        fordShield(b,17,17,15,{mark:2,bronze:true,gold:true});
        return b.canvas();
      });
      g.drawImage(q,x0+crest[0]-17,y0+crest[1]-17);
    }
  }
};
function fordTally(){
  const q=northR()?.battle;
  return q?.active?clamp(q.n-(q.rest?0:1),0,10):G.taken.fordHeld?10:0;
}
/* Охотничьи ворота. Лук держат две скобы, тетива идёт от зарубки
   до зарубки. Личине на каждом утёсе соответствует клык на притолоке. */
LINTELS.pass={
  stone:ramp('#101521 #182235 #27364b #344662 #48617e #657f98 #86a4b9 #c4d9d9'),
  build(p){
    const {near:b,far:f,X,Y,T,A,B,cap,r,F}=p;
    const c=ramp('#211717 #422622 #6c3e2e #995936 #c0834a #d5ab70 #f2e3b2');
    const m=HUE.iron;
    const lip=x=>Y(Math.min(T(x+.5),1),1)-5;
    for(const t of [-.235,.006,.855])lintelStrap(p,t,m);
    // Паз обтянут тёмной кожей, край над каждым крючком подбит медью.
    const sockets=[];
    for(let i=0;i<5;i++){
      const x=X(.115)+i*10,y=Y(T(x),.918);
      for(let j=x-5;j<x+5;j++){
        const v=Y(T(j+.5),.918);
        b.rect(j,v-3,1,16,r[1]);b.set(j,v-3,m[0]);b.set(j,v+12,r[3]);
        b.set(j,v-2,j%4?c[3]:c[4]);
      }
      sockets.push([x,y]);
    }
    for(const [x,y] of sockets){
      b.ellipse(x,y,2,2,c[0]);b.ellipse(x,y,1,1,c[4]);b.set(x,y-1,c[6]);
      b.line(x,y,x-1,y+4,c[1],2);b.line(x,y,x-1,y+3,c[4]);
      b.set(x-2,y+4,c[3]);
    }
    W.jamb.tusks={sockets,layers:new Map()};
    // Иней повторяет наклон камня, наплывает на верх скоб.
    for(let x=6;x<B+cap+3;x++){
      const v=lip(x),k=rn(2+vnoise(x/7,0,13)*3+vnoise(x/18,0,4)*2);
      b.rect(x,v-k+1,1,k+2,FIRN[5]);b.rect(x,v-k,1,2,FIRN[7]);
      if(x%7<3)b.set(x,v-k-1,FIRN[6]);
    }
    for(const [u,k] of [[7,9],[11,15],[16,8],[66,7],[73,6],[101,10],[106,14],[110,7]])
      passTip(b,u,lip(u)+1,k,u>20);
    for(const [x,z] of [[B+4,9],[A+5,7]])passDust(x>B?b:f,x,F(x)+1,z,5,6,x);
    const a=12,z=B+10,mid=(a+z)>>1,base=x=>rn(lerp(lip(a),lip(z),(x-a)/(z-a)));
    for(const x of [a+14,z-14]){
      const v=base(x);
      b.rect(x-2,v-12,5,13,m[0]);b.rect(x-1,v-12,3,11,m[3]);
      b.rect(x,v-10,1,7,m[4]);lintelSocket(b,x,v-3,9,m);
    }
    const arch=[0,3,7,14,24,34,43,52,62,72,80,84,87],lift=[12,10,10,13,19,21,20,21,19,13,10,10,12];
    const limb=arch.flatMap((u,i)=>[a+u,base(a+u)-lift[i]]);
    b.line(a,limb[1],z,limb.at(-1),FIRN[6]);
    b.path(limb,c[0],5);b.path(limb,c[3],3);
    b.path(limb.map((v,i)=>v-(i%2)),c[5]);
    for(const x of [a+1,mid-6,mid+4,z-3]){
      const high=x>mid-9&&x<mid+9,y=base(x)-(high?21:11);
      for(let j=0;j<3;j++)b.line(x+j,y-2,x+j+1,y+2,c[j===1?6:2]);
    }
    for(let x=mid-4;x<mid+5;x++){
      const v=base(x)-20;
      b.rect(x,v-2,1,6,c[1]);b.rect(x,v-2,1,4,HUE.red[x%2?3:2]);b.set(x,v-2,c[4]);
    }
    for(const x of [a+14,z-14]){
      const y=base(x)-13;
      b.line(x-2,y-2,x-1,y+3,m[1],3);b.line(x+2,y-3,x+1,y+2,m[1],3);
      b.line(x-2,y-2,x-1,y+3,m[5]);b.line(x+2,y-3,x+1,y+2,m[5]);
      b.set(x,y+3,c[6]);
    }
    // На торце у самой тропы — берестяной колчан с тремя стрелами.
    const u=B+(cap>>1),h=Y(1,.8)+2;
    for(const d of [-1,1,0]){
      const x=u+6*d,y=h-(d?14:19);
      b.line(u+3*d,h+9,x,y,c[0],3);b.line(u+3*d,h+9,x,y,c[5]);
      b.poly([x-3,y,x,y+2,x+3,y,x+2,y+7,x,y+9,x-2,y+7],r[1]);
      b.path([x-2,y+2,x-1,y+6,x,y+7,x+2,y+4,x+2,y+2],d?FIRN[6]:HUE.red[4],2);
      b.line(x,y,x,y+10,c[6]);
    }
    b.poly([u-8,h+1,u+8,h+1,u+6,h+25,u-5,h+25],c[0]);
    b.poly([u-6,h+2,u+6,h+2,u+4,h+24,u-4,h+24],c[2]);
    b.poly([u-2,h+2,u+5,h+2,u+3,h+23,u-2,h+23],c[3]);
    for(let j=4;j<=21;j+=5)b.line(u-4,h+j+1,u+4,h+j,c[4]);
    for(const [y,w] of [[h+1,16],[h+23,11]])lintelSocket(b,u,y,w,m);
    b.ellipse(u,h+12,4,5,c[1]);b.path([u-2,h+10,u,h+14,u+2,h+10],c[5]);b.set(u,h+10,c[6]);
  },
  near(face){
    const {layers,sockets}=W.jamb.tusks;
    let mask=0;
    for(let i=0;i<sockets.length;i++)if(!G.taken['mask'+i])mask|=1<<i;
    if(!mask)return face;
    if(layers.has(mask))return layers.get(mask);
    const b=new Buf(PASS.w,PASS.h);
    for(const [i,[x,y]] of sockets.entries())if(mask&1<<i){
      const k=i===2?14:i%2?12:11;
      b.poly([x-3,y+3,x+3,y+3,x+3,y+7,x+1,y+k,x-2,y+k+1,x-1,y+8,x-3,y+6],FIRN[0]);
      b.poly([x-2,y+3,x+2,y+3,x+2,y+7,x,y+k,x-1,y+k,x,y+7],HUE.gold[4]);
      b.path([x+1,y+5,x+1,y+7,x-1,y+k-1],FIRN[7],2);
      b.rect(x-2,y+2,5,3,HUE.red[2]);b.rect(x-2,y+2,4,1,HUE.red[4]);
    }
    const cv=paper(PASS.w,PASS.h),ctx=cv.getContext('2d');
    ctx.drawImage(face,0,0);ctx.drawImage(b.canvas(),0,0);
    layers.set(mask,cv);
    return cv;
  }
};
/* С утёса последняя жила приходит в медную пасть. Ввод неподвижен,
   верх трубы подрезан точно под притолоку при любой высоте окна. */
LINTELS.storm={
  stone:STORM.slate,
  build(p){
    const {near:b,far:f,X,Y,T,B,cap}=p,c=STORM.copper,o=STORM.bronze;
    const u=B+(cap>>1),v=Y(1,1)-5;
    for(const t of [-.26,.19,.77])lintelStrap(p,t,c,6);
    const pin=2567-PASS.ox,h=-55-PASS.oy,j=Y(T(pin+7),.87);
    f.path([pin,h,pin+7,h,pin+7,j],o[0],6);
    f.path([pin,h,pin+7,h,pin+7,j],o[4],3);
    f.path([pin,h-1,pin+6,h-1,pin+6,j],o[6]);
    for(let i=h-8;i>=j+2;i-=8)squallBand(f,pin+7,i,11,c);
    f.ellipse(pin,h,5,5,c[0]);f.ellipse(pin,h,4,4,c[3]);
    f.ellipse(pin,h,2,2,o[2]);f.set(pin-1,h-1,o[7]);
    // Та же жила проходит через скобу и вдоль торца плиты.
    const tip=Y(T(pin+7),.87)+1;
    b.rect(pin+4,tip-12,7,16,c[0]);b.rect(pin+5,tip-12,5,15,c[3]);
    swiftRivet(b,pin+7,tip);
    const coil=[pin+7,tip,pin+7,tip-12];
    for(let i=22;i<=88;i+=6)coil.push(i,Y(T(i),.946));
    b.path(coil,o[0],5);b.path(coil,o[3],3);
    b.path(coil.map((n,i)=>n-(i%2)),o[6]);
    for(const x of [30,53,76]){
      const y=Y(T(x),.946);
      b.rect(x-3,y-5,7,12,c[0]);b.rect(x-2,y-4,5,10,c[3]);
      b.rect(x-2,y-4,1,9,c[5]);swiftRivet(b,x,y);
    }
    // Кованая змеиная голова, вывернутая к ветру. Рёбра оттянуты
    // назад и впаяны в хомут на торце. Между клыками — изолятор.
    const path=(...a)=>a.map((n,i)=>n+(i%2?v:u));
    for(let i=0;i<3;i++){
      const x=6+i,y=-13+6*i;
      b.poly(path(x-5,y-3,x+12,y-11,x+7,y-1,x,y+5),c[0]);
      b.poly(path(x-4,y-2,x+10,y-9,x+5,y-1,x,y+4),c[4]);
      b.line(u+x,v+y-1,u+x+10,v+y-9,c[6]);
    }
    b.poly(path(-9,6,-8,-3,-14,-9,-18,-18,-7,-20,4,-12,9,2,9,7),o[0]);
    b.poly(path(-7,4,-6,-5,-14,-10,-14,-17,-5,-17,2,-11,7,4),o[3]);
    b.path(path(-9,2,-8,-4,-14,-11),o[5],3);
    for(let i=0;i<4;i++){
      const x=-1-i,y=1-i*4;
      b.line(u+x-3,v+y,u+x+4,v+y-3,o[1],3);b.line(u+x-3,v+y-1,u+x+4,v+y-4,o[5]);
    }
    b.poly(path(-24,-16,-11,-20,13,-27,4,-16,-6,-11),o[0]);
    b.poly(path(-23,-15,-10,-18,10,-25,2,-17,-7,-12),o[4]);
    b.path(path(-12,-19,10,-25,4,-21),o[6]);
    b.poly(path(-14,-18,-1,-27,-3,-20),o[2]);b.line(u-12,v-19,u-2,v-26,o[6]);
    b.poly(path(-32,-13,-33,-19,-23,-17,-17,-22,-9,-21,-4,-17,-9,-9,-18,-6,-24,-10,-31,-10),o[0]);
    b.poly(path(-31,-14,-32,-17,-23,-15,-17,-20,-10,-20,-6,-16,-10,-10,-18,-8,-22,-12,-30,-12),o[4]);
    b.path(path(-32,-18,-23,-16,-17,-21,-11,-21),o[6]);
    b.path(path(-28,-15,-25,-14,-23,-14),o[1]);
    b.poly(path(-21,-16,-10,-18,-13,-13,-18,-12),c[0]);
    b.line(u-18,v-15,u-14,v-15,o[7],2);b.set(u-16,v-14,c[0]);
    b.poly(path(-28,-11,-25,-11,-26,-6),o[7]);
    b.path(path(-12,-9,-20,-3,-29,-3,-33,-5),o[0],5);
    b.path(path(-12,-10,-20,-4,-28,-4,-33,-6),o[4],3);
    b.path(path(-12,-11,-20,-5,-28,-5,-33,-7),o[6]);
    lintelSocket(b,u,v+3,cap+1,c);lintelSocket(b,u,v+9,cap-1,c);
    const lens=[u-33,v-10];
    b.ellipse(...lens,6,6,o[0]);b.ellipse(...lens,5,5,o[4]);
    b.ellipse(...lens,4,4,c[1]);b.ellipse(lens[0]+1,lens[1]-1,2,2,c[4]);
    b.set(lens[0]+1,lens[1]-2,c[7]);
    // Витая клемма на ближней опоре уходит в медный башмак обрыва.
    const last=Y(1,.8)-1;
    for(let i=v+15;i<last-2;i+=5){
      b.line(u-6,i+1,u+6,i-2,c[0],4);b.line(u-6,i,u+6,i-3,c[4],2);
      b.line(u-5,i-1,u+2,i-3,c[6]);
    }
    lintelSocket(b,u,last,cap,c);
    // Сохраняем путь в координатах рисунка, включая вертикальный
    // участок на дальней опоре. Он меняет длину на низком экране.
    const wire=[pin,h,pin+7,h,...coil,u,v+7,u-4,v-6,u-15,v-13,...lens];
    const turn=[];
    for(let i=2;i<wire.length;i+=2){
      const x=wire[i-2],y=wire[i-1],z=wire[i],w=wire[i+1];
      const n=Math.max(Math.abs(z-x),Math.abs(w-y));
      for(let j=0;j<n;j++)turn.push([rn(lerp(x,z,j/n)),rn(lerp(y,w,j/n)),i>=6]);
    }
    W.jamb.charge={lens,pin:[pin,h],turn};
  },
  paint(front,x0,y0){
    if(!wireOn(3))return;
    const {lens:[u,v],turn}=W.jamb.charge,x=x0+u,y=y0+v;
    const q=northR()?.rods?.[3],t=G.calm?0:q?.hot||0;
    if(t>0&&t<.77){
      const n=rn((.77-t)*turn.length/.36);
      for(let j=Math.max(n-7,0);j<=n&&j<turn.length;j++){
        const [p,d,close]=turn[j];
        if(!!front===close)northPixel(x0+p,y0+d,2,2,n-j<4?'#e7ffff':'#82daf0');
      }
    }
    if(!front)return;
    const full=G.taken.stormVoice,flash=t>0&&t<.41?Math.sin(t*7.66):0;
    const c=full?'#fff5b7':'#9dfbff';
    northPixel(x-2,y-2,5,5,full?'#ef962a':'#2ca6cf');
    northPixel(x-1,y-3,3,6,c);northPixel(x-2,y-1,5,2,c);
    northPixel(x+1,y-2,2,2,'#ffffff');
    if(!G.calm)glowAt(g,x,y,14+rn(flash*19),full?'255,180,51':'92,235,255',.39+flash*.48);
  }
};
/* Литейная. Толстый лоб ворот окован, по обе стороны от
   прохода в перекрытие забиты клинья. Вверху кузнец оставил
   на роге наковальни образец клинка. Видно, чем остудить Сурта. */
LINTELS.forge={
  stone:ramp('#100f16 #19161e #29232b #39303a #503e40 #695049 #8b6656 #ae8771'),
  build(p){
    const {near:b,far:f,Y,X,T,cap,A,B}=p,m=SMELT.plate,c=SMELT.bronze;
    // Уголки на торцах столбов. Стык у башмака прикрыт накладкой.
    for(const [z,t,x,w] of [[f,0,A+7,15],[b,1,B+10,cap]]){
      const h=Y(t,.8),y=Y(t,0)-10;
      for(const d of [-1,1]){
        const a=x+d*(w>>1);
        z.rect(a-1,h,3,y-h+5,m[0]);z.rect(a,h,1,y-h+5,m[d===1?2:4]);
      }
      lintelSocket(z,x,h+3,w+2,c);
      lintelSocket(z,x,y,w+2,m);
    }
    const a=Y(-.17,1)-4,u=X(-.17);
    b.poly([u-7,a,u-4,a-11,u+4,a-11,u+7,a],m[0]);
    b.poly([u-5,a-1,u-3,a-10,u+3,a-10,u+4,a-1],m[3]);
    lintelSocket(b,u,a-10,13,c);lintelSocket(b,u,a,17,m);
    // В тени балки виден медный желоб, перетянутый тремя скобами.
    for(let i=11;i<B+2;i++){
      const t=T(i+.5),y=Y(t,.875);
      b.rect(i,y-1,1,7,m[0]);b.set(i,y,c[4]);b.rect(i,y+1,1,3,c[2]);b.set(i,y+4,c[3]);
    }
    for(const t of [-.04,.44,.89])lintelStrap(p,t,m,7);
    // Рог смотрит в сторону кузницы. Плоскость бойка горизонтальна.
    const x=B+9,y=Y(1,1)-5;
    const P=(...z)=>z.map((v,i)=>v+(i%2?y:x));
    b.poly(P(-14,1,-9,-5,-9,-9,-22,-9,-32,-14,-36,-17,-17,-17,-17,-20,17,-20,17,-10,11,-10,7,-6,13,1),m[0]);
    b.poly(P(-11,0,-6,-5,-6,-9,-3,-12,11,-12,5,-7,10,0),m[3]);
    b.poly(P(-6,-9,4,-10,2,-3,-4,-1),m[2]);
    b.line(x-10,y-2,x-6,y-6,m[5]);
    b.rect(x-16,y-19,32,8,m[3]);b.rect(x-16,y-19,32,2,m[6]);
    b.rect(x-16,y-17,32,2,m[4]);b.rect(x-16,y-12,32,2,m[1]);
    b.poly(P(-33,-16,-16,-16,-16,-10,-22,-10,-30,-14),m[3]);
    b.line(x-33,y-16,x-18,y-16,m[6]);b.rect(x-17,y-15,2,6,m[1]);
    b.rect(x+10,y-16,3,3,m[1]);b.set(x+10,y-13,m[5]);
    lintelSocket(b,x,y,cap+4,c);
    // Литая полоса жёстко лежит на бойке. Хвостовик зажат
    // между двумя медными ушками, острие выступает над рогом.
    b.poly(P(-31,-22,-22,-26,16,-26,16,-19,-22,-19),m[0]);
    b.poly(P(-28,-22,-22,-25,8,-25,8,-20,-22,-20),m[4]);
    b.rect(x+8,y-28,4,10,c[0]);b.rect(x+9,y-27,2,8,c[5]);
    b.rect(x+12,y-23,6,3,m[2]);b.line(x+12,y-23,x+17,y-23,c[4]);
    b.rect(x+17,y-25,3,6,c[2]);b.rect(x+17,y-25,3,2,c[6]);
    // Клеймо Дисы на болтах ближней щеки.
    const v=Y(1,.9);
    b.rect(x-8,v-10,18,21,m[1]);b.rect(x-7,v-9,16,19,c[2]);
    b.rect(x-5,v-8,12,17,m[0]);hammerSign(b,x+1,v,1.08,c);
    for(const d of [-1,1])for(const e of [-1,1])b.set(x+1+d*7,v+8*e,c[6]);
    W.jamb.billet={x,y};
  },
  paint(front,x0,y0){
    if(!front)return;
    const {x,y}=W.jamb.billet,u=x+x0,v=y+y0-22;
    const done=G.won.forge,frost=BAG.arm==='winter';
    const [rim,edge,core]=done?['#544849','#9e8976','#73666a']:
      frost?['#36798e','#caffff','#76d6eb']:['#913825','#ffe187','#ff912e'];
    northPixel(u-22,v-3,30,6,rim);northPixel(u-25,v-2,33,3,core);
    northPixel(u-22,v-3,30,1,edge);northPixel(u-27,v-1,4,1,edge);
    northPixel(u-22,v+1,30,1,core);
    if(!done&&!G.calm)glowAt(g,u-9,v,26,frost?'96,214,254':'255,112,25',.23+.07*Math.sin(G.ft*4));
  }
};
