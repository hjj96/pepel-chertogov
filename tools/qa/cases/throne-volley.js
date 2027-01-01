/* Лук, цепь и копьё Короля в Чертоге. Точка выпуска и натяжение в обе стороны. */
G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();

const k=G.foes.find(f=>f.boss);
hereAt(FOGX-38);
check('сам король',k instanceof RuneKing&&!KF.k&&!KF.on&&k.state==='back');
use("Войти");check("вошёл",waitFor(()=>G.inBoss));

testStep(80);drawFrame(.045);
check("ждёт",waitFor(()=>k.state==='idle'&&k.aware,390));

const startKing=(face,phase,rune='bow',action=KRA.bow)=>{
 clearKing();k.x=(ARENA.x0+ARENA.x1)/2;k.face=face;k.vx=0;k.phase=phase;k.wr=k.stored=k.queue=null;k.plan=[];
 k.fade=1;k.t=0;k.lift=0;k.g=k.gTo=0;k.arm=null;k.returning=false;k.first3=false;
 k.cool=2;k.dawnT=28;k.set('idle');
 hereAt(k.x+face*151);P.face=-face;testStep(22);
 P.inv=0;P.hp=P.chip=maxHp();P.st=maxSt();G.cards=[];G.banner=G.tip=G.hint=null;
 k.write({k:rune,plan:[action]});
 check('Форма '+rune,waitFor(()=>k.state==='atk'&&k.atk===action&&k.t>=.21,280));
};

const bow=kgBow;
let grip;
kgBow=function(b,h,o,a,d,q,on){
 if(b===k.buf)grip={x:k.wx(o[0]+.5),y:k.wy(o[1]+.5),a,d,on};
 return bow.apply(this,arguments);
};
for(const face of [-1,1]){
  startKing(face,face<0?2:3);drawFrame(1/60);
  for(const [j,t] of [.66,1.3,2.225].entries()){
    check('Натяжение',waitFor(()=>k.t>=t-.11,144));
    let nocked=0,arrow=null;
    for(let i=0;i<12&&!arrow;i++){
      testStep();grip=null;drawFrame(1/60);
      if(grip&&grip.on&&grip.d>.98)nocked++;
      arrow=KFX.arr.find(q=>q.t<.026&&!q.up);
    }
    const key=face+'-'+j;
    check('Один спуск '+key,nocked>=3&&arrow&&grip&&!grip.on&&!grip.d);
    const dx=(arrow.x-grip.x)*face,dy=arrow.y-grip.y;
    check('Вышла из лука '+key,Math.abs(dx*Math.sin(grip.a)-dy*Math.cos(grip.a))<1.6&&
      dx>=15&&dx<=24&&Math.abs(arrow.vx)===(j===2?430:372));
    __save(cv,'throne-release-'+key);
    const hp=P.hp;
    check('Попадание '+key,waitFor(()=>P.hp<hp,36));
  }
}
kgBow=bow;

const show=drawKFX;
let tether;
drawKFX=function(...args){
  tether=KFX.chain;
  return show.apply(this,args);
};
for(const face of [-1,1]){
  startKing(face,face<0?2:3,'need',KRA.chain);
  check('Цепь',waitFor(()=>k.t>.48));
  const hp=P.hp,start=P.x;
  let flight=0,pull=0,gap=0,end=0,front=99,down=99;
  // Один рисунок на два шага боя.
  for(let i=0;i<38;i++){
    testStep(2);
    const sim=KFX.chain;
    tether=null;drawFrame(1/30);
    if(!sim||sim.s==='fade')continue;
    if(!tether||sim!==KFX.chain)throw Error('Потеряна цепь');
    const c=tether;
    gap=Math.max(gap,Math.hypot(c.x0-k.wx(k.hand2[0]),c.y-k.wy(k.hand2[1])));
    // Пока ладонь ещё опережает первое звено, руна светится в ней.
    const tip=c.s==='got'?P.x:sim.x0+sim.dir*sim.len;
    if((tip-c.x0)*face>=0)end=Math.max(end,Math.abs(c.x0+c.dir*c.len-tip));
    else if(c.len!==0)throw Error('Обратный бросок');
    if(c.s==='fly')flight++;
    if(c.s==='got'){
      pull++;
      front=Math.min(front,(c.x0-k.wx(k.head[0]))*face);
      down=Math.min(down,c.y-k.wy(k.head[1]));
      if(pull===9)__save(cv,'throne-tether-'+face);
    }
  }
  check('От кисти к цели '+face,flight>=3&&pull>=15&&gap<.1&&end<.1);
  check('Вытянута перед собой '+face,front>6&&down>5);
  check('Захват и рывок '+face,P.hp<hp&&(start-P.x)*face>45);
}
drawKFX=show;

// Копьё Града. В одну сторону пишем 60 кадров в секунду,
// в другую пропускаем три рисунка из четырёх, включая миг броска.
for(const face of [-1,1]){
  startKing(face,face<0?2:3,'hail',KRA.hail);
  check('Град',waitFor(()=>k.t>.37));
  const n=face<0?4:1;
  let q,peak=999,shade=0;
  for(let i=0;i<24&&!q;i++){
    testStep(n);drawFrame(n/60);
    q=KFX.arr.find(a=>a.up);
    if(k.arm==='rkspear'){
      peak=Math.min(peak,k.wy(k.tip[1])+V.gy+V.eh);
      shade=Math.max(shade,k.stoneShade);
      if(k.t>.61)__save(cv,'throne-hail-lift-'+face);
    }
  }
  check('Вершина броска '+face,peak>2&&q&&q.light&&q.vx===face*120&&q.vy===-900);
  if(V.w===320&&V.h===160)check('Камень и остриё '+face,face>0?shade>.7:shade<.35);
  const a=Math.atan2(q.vy,q.vx),s=KGARMS.rkspear.len*q.scale;
  const x=k.wx(k.hand[0])+Math.cos(a)*s,y=k.wy(k.hand[1])+Math.sin(a)*s;
  check('Копьё с ладони '+face,Math.hypot(x+q.vx*q.t-q.x,y+q.vy*q.t-q.y)<2);
  __save(cv,'throne-hail-cast-'+face);
  const hp=P.hp;
  check('Дождь с неба '+face,waitFor(()=>KFX.hail.length>=5,90));
  check('Попадание Града '+face,waitFor(()=>P.hp<hp,65)&&P.hp>0);
  // Считаем первое попадание. До следующего опыта дожидаемся всех копий.
  if(face<0){P.inv=3;testStep(155);}
}
