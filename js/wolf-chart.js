'use strict';
/* Дозор на верхней дороге. Наверху видны охотничьи переходы,
   под ними зарубки смолокуров. Следы щенка меняются по ходу поисков. */
const WOLF_LEAF=northSurfaceSheet('wild',884,174,128);
CHSIGN.resin=chSign(['...#...','..#o#..','..#Y#..','..###..','#yyyyy#','#NYooN#','.#nNn#.','..###..']);
const wolfPresent=()=>LAND.id==='wild'?northR():null;
const wolfResinMark=x=>x===2037?9:4;
function wolfRouteNotes(here,put){
  const t=G.taken;
  if(here(WATCH_HOME,0))put(t.pupSafe&&!t.pupThanks?'trail':'roof',WATCH_HOME,0,35);
  if(t.metTova||t.hornlet||t.sawCub||t.hornShown){
    if(!t.hornlet&&here(WATCH_CALL,0))put('trail',WATCH_CALL,0,40);
    if(here(WATCH_DEN,0))put(t.pupSafe?'tale':'trail',WATCH_DEN,0,25);
  }
  if(tapCount()>0)for(const [i,x] of SYRUP.entries()){
    if(!here(x,0)||t['resin'+i]||!wolfCupFull(x))continue;
    put('resin',x,0,wolfResinMark(x));
  }
}
function wolfCupFull(x){
  return LAND.id!=='wild'||G.props.some(p=>p.k==='pitch'&&p.x===x&&p.s==='ok');
}
function wolfRouteFollow(key){
  const o=northPrizes('wild').find(a=>a.key===key);
  if(o)return {x:o.x,h:o.h||0};
}
function wolfLeafPick(u,v){
  const {item,hit,pick,ladder}=trackPick('wild',u,v);
  if(item)return item;
  const t=G.taken,s=wolfPresent();
  if(hit(WATCH_HOME,19,8,24)||hit(WATCH_HOME,23,10,7)){
    if(t.pupSafe&&hit(WATCH_HOME-40,4,3,4))return pick(WATCH_HOME-40,'Почесать за ухом');
    return pick(WATCH_HOME,t.pupSafe&&!t.pupThanks?'Това · Забрать свёрток':'Това · Смолокурка');
  }
  if(hit(WATCH_CALL,22,9,28)||hit(WATCH_CALL-86,23,5,11)){
    if(t.hornlet)return pick(WATCH_CALL,'Старый дом · Свистулька найдена');
    if(t.hornShown)return pick(WATCH_CALL,'Зола · Поднять свистульку');
    if(t.metTova||t.sawCub)return pick(3382,'Бадья над углями · Перерезать верёвку');
    return pick(WATCH_CALL,'Горелый дом');
  }
  if(hit(WATCH_DEN,15,9,20)){
    if(s?.buddy)return pick(WATCH_DEN-14,'Щенок · Отцепить ремешок');
    if(t.pupSafe)return pick(WATCH_DEN,'Логово опустело · Щенок у Товы');
    return pick(WATCH_DEN,t.hornlet?'Логово · Свистнуть':'Логово белых волков');
  }
  if(!s?.webs?.[0]?.cut&&hit(6040,15,3.8,13))return pick(6040,
    s?.webs?.[0]?.rang?'Сигнальная нить · Паук проснулся':'Сигнальная нить · Перерезать издали');
  if(hit(4523,15,5,21))return pick(4523,northTaleDone('wild')?'Лисёнок · Гладкий камень':
    northTaleSeen('wild')?'Чужие следы · Присесть рядом':'Дупло у волчьей ямы');
  for(const [j,x] of SYRUP.entries()){
    const dy=wolfResinMark(x);
    if(!hit(x,dy+3,3.8,5)&&!hit(x,5,3.6,5))continue;
    if(!wolfCupFull(x))return pick(x,'Зарубка · Чашка разбита');
    return pick(x,(t['resin'+j]?'Смола у знакомой зарубки':'Чашка со смолой')+' · '+tapCount()+' из '+SYRUP.length);
  }
  const rung=ladder();if(rung)return rung;
  const m=WOLF_LEAF.M;
  for(const l of WOLF_LEAF.lists.LEDGES){
    if(LAND.id==='wild'&&l.off)continue;
    const px=rn(m.x0+u*m.s);
    if(px<l.x0-3||px>l.x1+3||Math.abs(m.y-v-l.h/m.k)>5)continue;
    return pick(clamp(px,l.x0+6,l.x1-6),l.x0===5720?'Поваленная сосна':'Дозорный настил',l.h);
  }
}
function wolfLeafHut(b,x,y){
  const c=CHPAL;
  b.rect(x-8,y-18,17,18,TUSH);
  for(let i=1;i<=16;i+=3){
    b.rect(x-7,y-i-1,15,2,c.n);b.rect(x-8,y-i-1,1,1,c.N);
  }
  b.rect(x-7,y-14,6,8,TUSH);b.rect(x-6,y-13,4,6,c.y);
  b.rect(x-6,y-11,4,1,c.n);b.rect(x-4,y-13,1,6,c.n);
  b.rect(x,y-13,7,13,TUSH);b.rect(x+1,y-12,5,12,c.n);b.set(x+4,y-6,c.y);
  chShape(b,[x-10,y-17,x,y-30,x+10,y-17],c.g);
  for(const k of [-1,1]){
    b.line(x-2*k,y-32,x+k*10,y-16,TUSH,3);
    b.line(x-2*k,y-32,x+k*10,y-16,c.N);
    b.rect(x+k*7,y-17,1,17,TUSH);
  }
  b.rect(x-9,y-18,19,3,TUSH);b.rect(x-8,y-17,17,1,c.N);
  b.line(x,y-28,x,y-22,TUSH);b.ellipse(x,y-21,2,2,TUSH);b.set(x,y-21,c.Y);
  if(G.taken.pupSafe)wolfSmallPup(b,x-5,y,false);
}
function wolfSmallPup(b,x,y,fox){
  const c=CHPAL;
  b.line(x,y-3,x+4,y-1,TUSH,3);b.line(x+3,y-1,x+6,y-5,TUSH,2);
  b.line(x+2,y-2,x+5,y-3,fox?c.R:c.S);
  b.rect(x-3,y-6,6,6,TUSH);b.rect(x-2,y-5,4,3,fox?c.o:c.s);
  b.set(x-1,y-4,c.k);b.set(x-2,y-3,c.p);b.set(x+2,y-7,TUSH);b.set(x-2,y-7,TUSH);
  b.rect(x-4,y-3,3,2,TUSH);b.set(x-3,y-3,c.S);
}
function wolfLeafDen(b,x,y){
  const c=CHPAL;
  for(const i of [-10,-8,8,11]){
    const h=14+(i+11)%9;
    b.rect(x+i-1,y-h,3,h+1,TUSH2);b.rect(x+i,y-h,1,h,c.S);
  }
  chShape(b,[x-11,y,x-9,y-11,x-4,y-17,x+5,y-18,x+11,y-9,x+12,y],c.s);
  b.path([x-9,y-10,x-5,y-16,x+4,y-17,x+9,y-11],c.G,3);
  b.path([x-9,y-10,x-5,y-16,x+4,y-17,x+9,y-11],c.l);
  chArch(b,x,y,13,11,TUSH);
  if(wolfPresent()?.buddy)wolfSmallPup(b,x+1,y,false);
  else if(!G.taken.pupSafe){b.set(x-2,y-4,c.y);b.set(x+1,y-4,c.y);}
}
function wolfLeafAsh(b,x,y){
  const c=CHPAL,s=wolfPresent();
  // Обломок конька висит на левом столбе, остаток правого
  // ската держится на перевязке. Бадья под уцелевшей балкой.
  for(let n=0;n<8;n++){
    const w=rn(7-n*.48),v=y-3-n*3;
    for(const a of [x-12,x+6-w]){
      b.rect(a,v,w,3,TUSH);b.rect(a,v,w,1,c.d);b.set(a+1,v+1,c.n);
    }
  }
  b.rect(x-11,y-29,3,29,TUSH);b.rect(x-10,y-28,1,26,c.n);
  b.path([x-14,y-24,x-5,y-36,x-2,y-42],TUSH,3);
  b.path([x-14,y-25,x-5,y-37,x-2,y-43],c.n);
  b.rect(x+3,y-31,3,21,TUSH);
  b.line(x+5,y-26,x+1,y-36,TUSH,3);b.line(x+5,y-28,x+1,y-37,c.d);
  for(const z of [-29,-25])b.rect(x+3,y+z,3,1,c.N);
  for(let i=0;i<4;i++){
    const a=x-7+i*2,v=y-21-i*3;
    b.line(a,v,a+6,y-1,TUSH2,2);
    b.line(a+1,v+1,a+7,y-1,c.d);
  }
  const a=rn(chX(WOLF_LEAF.M,3382));
  b.path([a-5,y-1,a-5,y-22,a+3,y-22],TUSH,2);
  b.line(a-5,y-17,a,y-22,c.n,2);
  if(!s?.tub){
    b.line(a,y-22,a-3,y-17,c.N);b.line(a,y-22,a+3,y-17,c.N);
    b.rect(a-3,y-17,7,6,TUSH);b.rect(a-2,y-16,5,4,c.N);b.rect(a-2,y-16,5,1,c.c);
    b.line(a-3,y-13,a+3,y-13,c.d);
  }else b.path([a,y-21,a+1,y-19,a+1,y-17],c.N);
  if(G.taken.hornShown&&!G.taken.hornlet){
    b.line(x-2,y-2,x+3,y-5,TUSH,4);b.line(x-2,y-2,x+3,y-5,c.Y,2);b.set(x,y-3,c.n);
  }
}
function wolfLeafPine(b,x,y,h,n,far){
  const c=CHPAL,d=n%2===1?-1:1,tip=y-h;
  const w=far?1:3,u=x+d*2;
  b.path([x,y,x,tip+20,u,tip+4],far?VEL[3]:TUSH,w);
  if(!far){
    b.path([x-1,y-2,x-1,tip+20,u-1,tip+6],c.n);
    for(const z of [-1,1])b.line(x,y-7,x+z*4,y,TUSH2,2);
  }
  const shade=far?VEL[4]:c.G,lit=far?VEL[5]:c.g;
  for(let i=0;i<6;i++){
    const a=tip+i*5+5,p=i<3?u:x;
    for(const s of [-1,1]){
      const r=rn(1.7*i+2+hash2(n,i,s+5)*3),k=s*r;
      b.path([p,a-4,p+k,a+5],far?VEL[3]:TUSH2,2);
      b.poly([p,a-5,p+k,a+5,p+rn(k*.6),a+3,p,a+2],shade);
      b.path([p,a-5,p+rn(k*.6),a,p+k,a+2],lit);
      for(let j=2;j<r;j+=3)b.rect(p+s*j,a+rn(6*j/r),1,2,shade);
    }
  }
  b.rect(u,tip-1,1,6,lit);
}
function wolfLeafCrossings({b,c,m,X,Y,t,path,open}){
  for(const l of t.LEDGES.filter(open)){
    const a=X(l.x0),z=X(l.x1),v=Y(l.h),r=t.LADDERS.find(o=>o.x>=l.x0&&o.x<=l.x1&&o.h1===l.h&&open(o));
    if(l.x0===5720){
      // Подъём вырублен в лежащей сосне. Здесь нет разрушаемых ног.
      for(let i=a;i<=z;i++){
        b.rect(i,v,1,path[i]-v+1,TUSH);
        for(let j=v+2;j<path[i]-1;j+=3)b.rect(i,j,1,1+(i%3===0),j%2?c.n:TUSH2);
        b.set(i,v+1,c.g);
      }
      b.ellipse(z-1,v+10,3,10,TUSH);b.ellipse(z-1,v+10,2,9,c.N);
      b.ellipse(z-1,v+10,1,7,c.n);
    }else{
      const k=rn((z-a)*.22),span=l.x1-l.x0>=168;
      for(const d of [-1,1]){
        // Ставим пяту на землю у самого обрыва. У костра над
        // смолой справа настил заведен на живой ствол под чашкой.
        const i=d<0?(r&&r.x-l.x0<50?X(r.x)-2:a+1):l.x1===2068?X(2037):z-2,f=path[i];
        b.rect(i-1,v-5,2,f-v+6,TUSH);b.rect(i,v-4,1,f-v+3,c.n);
        b.rect(i-2,v-5,4,1,TUSH);b.rect(i-2,f-1,4,2,TUSH);b.rect(i-1,f-1,2,1,c.s);
        const j=(d<0?a:z)-k*d;
        b.path([i,v+9,j,v+1],TUSH,2);b.line(i,v+9,j,v+1,c.n);
        if(!span)continue;
        b.rect(j,v-7,1,8,TUSH);b.rect(j-1,v-7,3,1,c.N);
      }
      if(span){
        const left=a+k,right=z-k;
        for(let i=left;i<=right;i++){
          const t=(i-left)/(right-left),s=rn(7*t*(1-t));
          if((i-left)%4===0)b.rect(i,v-6+s,1,7,TUSH2);
          b.set(i,v-6+s,TUSH);
          b.set(i,v+2+s,TUSH2);
        }
      }
      b.rect(a,v,z-a+1,2,TUSH);
      for(let i=a;i<=z;i++)if(i%3)b.set(i,v+1,c.N);
    }
    if(r){
      const i=X(r.x);
      b.rect(i-1,v+1,2,path[i]-v,VEL[5]);chLadder(b,i,v+1,path[i]+1);
    }
  }
}
function wolfLeaf(){
  const q=trackSurvey('wild'),{b,c,m,X,path,base}=q,s=wolfPresent();
  // Небо просвечивает между деревьями там же, где на дороге
  // кончается роща. У тёмных силуэтов края оставлены резкими.
  for(const [a,h] of [[99,46],[247,38],[383,58],[597,39],[792,44],[997,62],[1225,55],[1380,65],
    [1699,50],[1906,69],[2281,43],[2524,45],[2684,53],[2950,42],[3820,62],[3960,51],
    [4179,38],[4345,56],[4975,49],[5150,42],[5355,57],[5547,48],[5675,69],[6088,51]]){
    wolfLeafPine(b,X(a),base(a),h,a,true);
  }
  for(const [a,h] of [[301,53],[505,51],[707,78],[914,68],[1176,53],[1293,80],[1489,68],[1627,61],
    [2037,48],[2387,76],[2598,57],[2791,65],[3019,51],[3759,59],[4038,73],[4209,54],
    [4388,62],[4529,75],[5102,58],[5260,76],[5431,46],[5658,65],[5818,65],[5933,57],[6061,72],[6205,61]]){
    wolfLeafPine(b,X(a),base(a),h,a,false);
  }
  for(const a of [3146,3218,3294,3606,3686]){
    const x=X(a),y=base(a),h=29+a%20;
    b.path([x,y,x-1,y-18,x+1,y-h],TUSH,3);
    b.path([x-1,y,x-2,y-18,x,y-h],c.d);
    b.path([x-1,y-17,x+5,y-24,x+6,y-29],TUSH2,2);
  }
  wolfLeafAsh(b,X(WATCH_CALL),base(WATCH_CALL));
  for(let a=3178;a<3691;a+=23){
    if(a>3499&&a<3572)continue;
    const i=X(a),y=path[i];
    b.line(i-1,y-1,i+1,y-1,c.d);
    if(s?.ash>0)b.set(i,y-1,c.c);
    else if(Math.abs(a-WATCH_CALL)>41){
      b.rect(i,y-3,1,2,c.r);b.set(i,y-4,c.o);
    }
  }
  for(const a of [4529,5102,6061]){
    const x=X(a),y=base(a);
    b.path([x,y,x,y-46],TUSH,6);
    b.path([x-1,y,x-1,y-45],c.n,2);
    b.ellipse(x,y-12,4,8,TUSH);
    b.path([x-3,y-8,x-3,y-14,x-2,y-17,x,y-18],c.N);
    if(a===4529&&!northTaleDone('wild'))wolfSmallPup(b,x,y,true);
  }
  // Нити между соседними стволами, слабая растяжка под ними.
  // Срезав её на тропе, видим место разрыва и на карте.
  for(const [a,d] of [[5818,5933],[5933,6061],[6061,6205]]){
    const u=X(a),v=X(d),y=base(a),r=rn((u+v)/2);
    const top=y-43+(a===5818?-3:1),bottom=y-(d===6205?27:33);
    b.path([u,top,r,top+4,v,top+1],c.S);
    b.path([u,bottom,r,bottom-4,v,bottom+1],VEL[5]);
    b.path([u,top+6,r,bottom-4,v,top+4],c.S);
    b.line(r,top+4,r,bottom-4,VEL[5]);
  }
  {
    const i=X(6040),y=path[i];
    b.line(i-1,y-37,i,y-23,c.S);
    if(!s?.webs?.[0]?.cut){
      b.line(i,y-23,i,y-1,c.S);b.rect(i-1,y-16,3,2,s?.webs?.[0]?.rang?c.r:c.o);
    }
  }
  wolfLeafCrossings(q);
  for(const [j,a] of SYRUP.entries()){
    if(!wolfCupFull(a)||tapCount()>0&&!G.taken['resin'+j])continue;
    const i=X(a),y=path[i];
    b.path([i-2,y-11,i,y-9,i+2,y-11],c.N);
    b.line(i,y-9,i,y-6,c.o);
    b.rect(i-2,y-7,5,4,TUSH);b.rect(i-1,y-6,3,2,c.N);b.rect(i-1,y-6,3,1,c.o);
  }
  for(const [k,x] of refugeVisitors('wild'))if(k==='snorri')trackTrader(b,X(x),base(x));
  wolfLeafHut(b,X(WATCH_HOME),base(WATCH_HOME));wolfLeafDen(b,X(WATCH_DEN),base(WATCH_DEN));
  const ax=X(3230),ay=36;
  b.ellipse(ax,ay,14,14,VEL[4]);b.ellipse(ax,ay,12,12,c.p);
  if(s?.wolf)b.ellipse(ax+4,ay-3,11,11,TUSH2);
  for(const [x,z,r] of [[ax-39,ay+2,37],[ax-27,ay+5,35],[ax-21,ay+8,55],[ax+4,ay+11,34]])b.rect(x,z,r,2,VEL[4]);
  for(const [x,z] of [[ax+29,39],[ax+38,31],[ax+49,38]])b.path([x-4,z-2,x,z,x+3,z-3],TUSH2);
  return b;
}
Object.assign(WOLF_LEAF,{art:wolfLeaf,tap:wolfLeafPick,follow:wolfRouteFollow});
