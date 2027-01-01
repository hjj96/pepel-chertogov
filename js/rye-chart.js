'use strict';
/* На листе Жнивья можно пройти путь зерна от снопа до колодца.
   Вышка, рычаг и крыша нарисованы на разных планах. */
const RYE_LEAF=northSurfaceSheet('harvest',654,168,122);
const RYE_STACKS=[433,2225,4093],RYE_HATS=[2110,3270,5000];
const ryeVisit=()=>LAND.id==='harvest'?northR():null;
const ryeStill=x=>LAND.id!=='harvest'||G.props.some(p=>p.x===x&&p.s==='ok'&&
  (p.k==='watchman'||p.k==='sheaf'||p.k==='wagon'));
function ryeMapPoint(key){
  const s=ryeVisit(),T=G.taken;
  if(key==='brake'){
    const h=s?ryeBrakeHeight(s):RYE_LEAF.lists.LEDGES[1].h;
    const label=T.millGrain?'Мельница · Смолоть зерно':s?.brake?'Мельница · Отпустить тормоз':
      !h?'Рычаг мельницы на земле':'Рычаг мельницы на настиле';
    return {x:RYE_BRAKE,h,label,follow:key};
  }
  if(key==='well'){
    const label=T.millFlour?'Колодец · Вода для теста':s?.winding>0?'Колодец · Ведро поднимается':
      s?.bucket?'Колодец · Зачерпнуть воды':'Колодец жниц · Поднять ведро';
    return {x:RYE_WELL,h:0,label,follow:key};
  }
}
function ryeChartPick(u,v){
  const {item,hit,pick,ladder}=trackPick('harvest',u,v);
  if(item)return item;
  const live=key=>{
    const goal=ryeMapPoint(key),q=pick(goal.x,goal.label,goal.h);
    if(q.on)q.target=goal;
    return q;
  };
  const b=ryeMapPoint('brake');
  if(hit(b.x,5,4,6,b.h)||hit(1370,50,12,29)||hit(1370,10,5,11))return live('brake');
  const [ax,ay]=chSpot('harvest',1370,0);
  if(Math.hypot(ax-u,ay-58-v)<21)return live('brake');
  if(hit(RYE_WELL,12,7,13))return live('well');
  for(const [key,a] of refugeVisitors('harvest'))if(key==='snorri'&&hit(a+80,5,3.8,6))
    return pick(a,'Грохотун · Колокольчик Снорри');
  if(hit(2110,17,5,21)){
    if(northTaleDone('harvest'))return pick(2110,'Мышь · В потайном шве');
    return pick(2110,northTaleSeen('harvest')?'Заглянуть под шляпу':'Пугало на меже');
  }
  for(const a of RYE_STACKS)if(ryeStill(a)&&hit(a,6,4,7))return pick(a,G.taken.ryeBread?'Ржаной сноп':'Ржаной сноп · Зерно');
  const g=ryeLand.things.PASS;
  if(hit(g.mid,18,8,25))return pick(g.x0-9,G.won.harvest?'Солнце над полем':'Ворота Полудницы');
  if(hit(5360,14,6,12))return pick(5360,'Святилище на гари');
  if(hit(ryeLand.axis,18,8,21))return pick(ryeLand.axis,G.won.harvest?'Срезанные колосья':'Полудница · Чёрное солнце');
  return ladder();
}
function ryeMillInk(b,x,y,angle){
  const c=CHPAL;
  // Каменная пятка и сквозной ветряк с четырьмя решётчатыми крыльями.
  for(let i=0;i<60;i++){
    const w=9-Math.floor(i/15);
    b.rect(x-w,y-i,2*w+1,1,TUSH);
    b.rect(x-w+1,y-i,w-1,1,i%4===0?TUSH2:c.N);
    b.rect(x,y-i,w,1,i%4===0?TUSH2:c.n);
  }
  for(const s of [-1,1]){
    b.line(x+s*8,y-1,x+s*5,y-57,TUSH,2);
    b.line(x+s*7,y-1,x+s*4,y-57,c.N);
  }
  chShape(b,[x-9,y-57,x,y-69,x+9,y-57],c.r);
  b.path([x-9,y-57,x,y-69,x+9,y-57],TUSH,2);
  b.rect(x-9,y-58,19,3,TUSH);b.rect(x-7,y-57,15,1,c.N);
  b.rect(x-2,y-36,4,6,TUSH);b.rect(x-1,y-35,2,4,c.y);
  b.rect(x-4,y-12,8,13,TUSH);b.rect(x-3,y-11,6,10,c.n);b.line(x,y-10,x,y,TUSH);
  b.rect(x-10,y-2,20,3,TUSH);b.rect(x-8,y-2,16,1,c.S);
  const a=y-58;
  for(let i=0;i<4;i++){
    const t=angle+i*Math.PI/2,C=Math.cos(t),S=Math.sin(t);
    const p=(u,v)=>[x+rn(u*C-v*S),a+rn(u*S+v*C)];
    b.path([x,a,...p(20,0)],TUSH,2);
    chShape(b,[...p(8,0),...p(20,0),...p(20,4),...p(8,4)],c.N);
    for(let n=9;n<20;n+=3)b.path([...p(n,1),...p(n,4)],n%2?c.y:TUSH2);
    b.path([...p(7,0),...p(20,0)],TUSH);
  }
  b.ellipse(x,a,4,4,TUSH);b.ellipse(x,a,3,3,c.N);b.ellipse(x,a,1,1,c.y);
}
function ryeWellInk(b,x,y,s){
  const c=CHPAL;
  for(const d of [-1,1]){
    b.rect(x+5*d-1,y-22,2,22,TUSH);
    b.rect(x+5*d,y-20,1,17,c.n);
    b.line(x+d*5,y-17,x,y-22,TUSH);
  }
  chShape(b,[x-8,y-21,x,y-27,x+8,y-21],c.n);
  b.path([x-8,y-21,x,y-27,x+8,y-21],TUSH,2);
  b.line(x-6,y-22,x,y-26,c.N);
  b.rect(x-7,y-17,15,3,TUSH);b.rect(x-4,y-16,9,1,c.N);
  for(const i of [-2,0,2])b.rect(x+i,y-17,1,3,c.y);
  b.rect(x+6,y-16,1,5,TUSH);b.rect(x+6,y-12,3,2,TUSH);
  const pull=s?.bucket?1:s?.winding>0?clamp(1-s.winding/1.55,0,1):0,v=y-2-rn(9*pull);
  b.line(x,y-14,x,v-3,c.n);
  b.path([x-2,v,x,v-3,x+2,v],TUSH);b.rect(x-2,v,5,4,TUSH);
  b.rect(x-1,v+1,3,2,c.N);b.rect(x-1,v+1,3,1,c.c);
  b.rect(x-6,y-6,13,7,TUSH);
  for(let j=0;j<2;j++)for(let i=-5;i<5;i+=4)b.rect(x+i+j,y-5+j*3,3,2,j?c.s:c.S);
}
function ryeWatcherInk(b,x,y,high,torn,done){
  const c=CHPAL,v=y-(high?17:13);
  if(!torn){
    b.line(x,y,x,v-2,TUSH,2);b.line(x-6,v+3,x+6,v+3,TUSH,2);
    chShape(b,[x-4,v+3,x+4,v+3,x+3,v+11,x-3,v+10],c.S);
    b.rect(x-3,v+3,7,2,c.r);b.rect(x+3,v+4,3,1,c.r);
    b.ellipse(x,v,3,3,TUSH);b.ellipse(x,v,2,2,c.y);
    b.set(x-1,v,TUSH);b.set(x+1,v,TUSH);
  }
  if(!torn||high){
    const z=torn?y-2:v-2;
    b.rect(x-5,z,11,2,TUSH);b.rect(x-3,z-3,7,3,TUSH);
    b.rect(x-2,z-3,5,2,c.N);b.rect(x-3,z-1,7,1,c.r);
  }
  if(done){
    b.ellipse(x+4,y-2,3,2,TUSH);b.set(x+5,y-3,c.S);
    b.rect(x+2,y-5,2,2,TUSH);b.line(x+3,y-1,x-3,y-1,TUSH);
  }
}
function ryeSheetGate(b,x,y){
  const c=CHPAL;
  if(!G.won.harvest)chMist(b,x,y,32);
  for(const d of [-1,1]){
    const a=x+d*7;
    b.rect(a-2,y-35,5,36,TUSH);b.rect(a-1,y-32,3,31,c.n);b.line(a-1,y-33,a-1,y-3,c.N);
    for(const k of [3,16,30]){
      b.rect(a-3,y-k-2,7,3,TUSH);b.rect(a-2,y-k-1,5,1,c.N);
      b.set(a-1,y-k-1,c.y);
    }
    b.rect(a-3,y-1,7,2,TUSH);
  }
  b.rect(x-10,y-37,21,6,TUSH);b.rect(x-9,y-36,19,3,c.n);
  for(let n=-6;n<=6;n+=3)b.rect(x+n,y-35,2,1,c.N);
  for(const n of [-1,0,1]){
    b.line(x-7,y-37,x-7+n*3,y-44+Math.abs(n)*2,TUSH,2);
    b.line(x-7,y-36,x-7+n*3,y-45+Math.abs(n)*2,c.y);
  }
  for(const d of [-1,1])b.line(x+6+4*d,y-37,x+6,y-42,TUSH,2);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    b.line(x+6,y-42,x+6+rn(7*Math.cos(a)),y-42+rn(7*Math.sin(a)),TUSH);
  }
  b.ellipse(x+6,y-42,5,5,TUSH);b.ellipse(x+6,y-42,4,4,c.y);b.ellipse(x+6,y-42,3,3,G.won.harvest?c.Y:c.d);
}
const RYE_PACK=chSign([
  '..###..','..#R#..','.#####.','..#yy#.','..#pk#.','.####..',
  '##bb##.','#obbb#y','#nbbb##','#n#bb#.','######.','..#.#..','..#.#..'
]);
const RYE_GOAT=chSign([
  '...#...','..s#...','.##.##.','#p#oRR#','#yppoo#','.p#bb##','..#ppp#','..#..#.','..#..#.'
]);
function ryeSheet(){
  const {b,c,m,X,Y,path,base,decks}=trackSurvey('harvest'),R=rng(7310),s=ryeVisit();
  const fires=northFires('harvest');
  // Затмение над гарью. У земли оставляем просвет для костров.
  const sun=X(5100),z=45;
  for(let i=0;i<32;i++){
    const a=i/16*Math.PI,k=R.int(18,23);
    b.line(sun+rn(16*Math.cos(a)),z+rn(16*Math.sin(a)),sun+rn(k*Math.cos(a)),z+rn(k*Math.sin(a)),i%2?c.o:VEL[4]);
  }
  for(const [w,col] of [[17,c.o],[16,c.y],[14,c.Y],[13,TUSH],[11,G.won.harvest?c.y:c.k]])b.ellipse(sun,z,w,w,col);
  for(const [x,n,w] of [[-60,4,26],[-57,7,42],[-41,10,37],[-20,12,26],[18,10,35],[35,7,9]]){
    b.rect(sun+x,z+n,w,1,VEL[4]);b.rect(sun+x+8,z+n+1,w-7,1,VEL[5]);
  }
  for(const a of [809,2320,3993]){
    const x=X(a),y=base(a),v=y-(a===3993?34:22),w=a===3993?7:13;
    for(let i=-w;i<=w;i++)b.rect(x+i,v,1,path[x+i]-v,i%7===0?VEL[3]:VEL[4]);
    chShape(b,[x-w-3,v,x,v-10,x+w+3,v],VEL[3],VEL[2]);
    b.path([x-w-2,v,x,v-9,x+w+2,v],VEL[5]);
    if(a===3993){b.rect(x-4,v+3,8,7,VEL[2]);b.rect(x-2,v+4,2,4,c.y);}
    else b.rect(x-3,v+8,6,y-v-8,VEL[3]);
  }
  for(const [a,h,r] of [[316,36,7],[950,43,12],[1845,47,14],[2690,35,7],[3185,43,7],[3600,35,13],[4068,38,9]]){
    const x=X(a),y=base(a);
    const n=a%2?-1:1,mid=y-rn(h*.53),v=y-h+4;
    b.path([x,y,x+n,mid,x-n,v+4],TUSH,3);
    b.path([x,y-1,x+n,mid,x-n,v+2],c.n,2);
    b.path([x-1,y-2,x+n-1,mid,x-n-1,v+2],c.N);
    for(const dir of [-1,1]){
      const u=x+dir*rn(r*.82);
      b.path([x+n,mid+4,x+dir*rn(r*.42),mid-1,u,v-1],TUSH2,2);
      b.line(x,y-3,x+dir*3,y,TUSH2);
      chCrown(b,u,v+3,r*.61,['n','r','o'],a+dir);
    }
    chCrown(b,x,v-3,r*.86,['n','r','o'],a);
  }
  for(const a of [946,1177,1780,3180,3834,5603]){
    const x=X(a),y=base(a);
    b.rect(x,y-18,1,18,TUSH);b.rect(x+1,y-18,7,3,c.r);
    b.line(x+4,y-15,x+7,y-14,c.R);b.set(x,y-19,c.y);
  }
  for(const a of [842,3671])if(ryeStill(a)){
    const x=X(a),y=base(a);
    b.rect(x-6,y-10,13,7,TUSH);b.rect(x-5,y-9,11,4,c.n);
    b.line(x-5,y-8,x+4,y-8,c.N);b.line(x+4,y-5,x+9,y-2,TUSH);
    for(const i of [-4,4]){b.ellipse(x+i,path[x+i]-2,3,3,TUSH);b.set(x+i,path[x+i]-2,c.S);}
  }
  // Низина, высохшая тропа и срезы берутся с игровой дороги.
  for(let i=X(295);i<X(5790);i++){
    const a=rn(m.x0+i*m.s),v=path[i],ash=a>=4336&&a<=5310;
    if(ryeLand.tables.PITS.some(q=>a>q.x0-23&&a<q.x1+21)||Math.abs(a-RYE_WELL)<72||
      fires.some(f=>Math.abs(a-f.x)<55)||a>1200&&a<1718||
      RYE_HATS.some(x=>Math.abs(a-x)<54)||[601,2866,4812].some(x=>Math.abs(a-x)<42))continue;
    const cut=s?.grain?.has(Math.floor(a/4)),n=ash?R.int(2,7):a>5500?3:R.int(7,15);
    const h=cut?2:rn(n*(RYE_TRAIL[a]??.63));
    if(!h)continue;
    b.line(i,v-1,i+1,v-h,ash?TUSH2:i%3===0?c.N:c.n);
    if(!cut&&h>4)b.rect(i+1,v-h-1,1,3,ash?c.o:i%2?c.y:c.Y);
  }
  for(const a of RYE_FIRES){
    const x=X(a),y=base(a);
    b.line(x,y-1,x,y-5,c.r);b.rect(x,y-6,1,4,c.R);b.set(x+1,y-5,c.o);
    if(a%2===0)b.path([x,y-7,x+2,y-11,x+1,y-14],VEL[4]);
  }
  for(const a of RYE_STACKS)if(ryeStill(a)){
    const x=X(a),y=base(a);
    for(let i=-4;i<=4;i++){
      const n=rn(i*.43);
      b.path([x+i,y,x+n,y-6,x+i,y-13+(i%2)],TUSH2,2);
      b.path([x+i,y-1,x+n,y-6,x+i,y-13+(i%2)],i%2?c.o:c.y);
    }
    b.rect(x-3,y-7,7,2,TUSH);b.set(x-2,y-6,c.r);
  }
  for(const a of RYE_HATS)ryeWatcherInk(b,X(a),base(a),a===2110,!ryeStill(a),a===2110&&northTaleDone('harvest'));
  ryeMillInk(b,X(1370),base(1370),s?.millTurn??.51);
  ryeWellInk(b,X(RYE_WELL),base(RYE_WELL),s);
  decks();
  for(const [key,u] of refugeVisitors('harvest'))if(key==='snorri'){
    const a=X(u),v=base(u),e=X(u+80),w=base(u+80);
    // В просвете между стойками — Снорри и Грохотун. Саквы отведены
    // наружу, иначе голова козы пропадает за коробом хозяина.
    chAt(b,RYE_PACK,a,v);
    chAt(b,RYE_GOAT,e,w);
  }
  const arm=ryeMapPoint('brake'),x=X(arm.x),y=arm.h?Y(arm.h):base(arm.x),v=s?.brake?-3:3;
  b.line(x,y-2,x+v,y-9,TUSH,3);b.line(x,y-2,x+v,y-9,c.y);
  b.rect(x-3,y-3,7,3,TUSH);b.rect(x-2,y-2,5,1,c.N);
  b.ellipse(x+v,y-9,2,2,TUSH);b.ellipse(x+v,y-9,1,1,s?.brake?c.y:c.R);b.set(x+v,y-10,c.Y);
  // Маленькая часовня за гарью. Две лампы под консолями.
  const a=X(5360),e=base(5360);
  for(const n of [-1,1]){
    const i=a+n*5;
    b.rect(i-1,e-19,2,path[i]-e+20,TUSH);
    b.line(i,e-14,a,e-20,TUSH);
    b.line(i+n*2,e-19,i+n*2,e-13,TUSH);
    b.rect(i+n*2-1,e-14,3,4,TUSH);b.rect(i+n*2,e-13,1,2,c.y);
  }
  b.path([a-8,e-19,a,e-22,a+8,e-19],TUSH,3);b.line(a-8,e-20,a+7,e-20,c.N);
  b.path([a-4,e-16,a,e-13,a+4,e-16],TUSH2);
  for(const j of [-3,0,3])b.rect(a+j,e-14-(!!j*2),1,3,j?c.r:c.y);
  ryeSheetGate(b,X(ryeLand.things.PASS.mid),base(ryeLand.things.PASS.mid));
  // Венок, белая рубаха и коса на конце поля. После жатвы остаются маки.
  const k=X(ryeLand.axis),v0=base(ryeLand.axis);
  for(const off of [-6,-4,1,6,8]){
    const h=3+Math.abs(off%3);
    b.line(k+off,v0,k+off+1,v0-h,c.G);
    b.rect(k+off,v0-h,2,2,off%2?c.b:c.r);
  }
  if(!G.won.harvest){
    chShape(b,[k-3,v0-16,k+2,v0-16,k+3,v0-9,k+6,v0-1,k-6,v0-1,k-3,v0-10],c.p);
    b.path([k+1,v0-14,k-1,v0-8,k-2,v0-4],c.S,2);
    b.rect(k-3,v0-11,6,2,c.r);b.rect(k-5,v0-4,9,1,c.r);
    b.ellipse(k,v0-19,4,4,TUSH);b.ellipse(k,v0-19,3,3,c.Y);
    b.rect(k-3,v0-20,1,2,TUSH);b.rect(k,v0-20,1,2,TUSH);
    for(let i=-4;i<=4;i++)b.rect(k+i,v0-24+i%2,1,3,i%3===0?c.r:c.o);
    b.path([k+3,v0-20,k+6,v0-16,k+8,v0-18],c.y,2);
    b.line(k-4,v0-1,k+7,v0-21,TUSH,2);
    b.line(k-4,v0-1,k+7,v0-21,c.N);
    b.path([k+6,v0-19,k+9,v0-13,k+8,v0-9,k+6,v0-6],TUSH,3);
    b.path([k+6,v0-19,k+9,v0-13,k+8,v0-9,k+6,v0-6],c.S);
    b.line(k-2,v0-15,k+3,v0-14,TUSH,2);b.set(k+3,v0-15,c.Y);
  }
  return b;
}
Object.assign(RYE_LEAF,{art:ryeSheet,tap:ryeChartPick,follow:ryeMapPoint,end:ryeLand.axis,up:31});
