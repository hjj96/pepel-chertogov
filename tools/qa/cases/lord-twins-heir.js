/* Один остался: светило павшего торчит из камня, волк гонится за живым, час наследника,
   и только потом небо темнеет, волк глотает и выплёвывает, и появляется надпись. */
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);G.lv={hp:8,st:5,str:7};
for(const [deadId,gift] of [['mani','sun'],['sol','moon']]){
  G.won.twins=false;G.bossDead=false;for(const k of ['slain-sol','slain-mani','lastTwin','tale-twins'])delete G.taken[k];
  await testPlace("twins",486);
  const s=northR(),A=G.foes.find(v=>v.saga===deadId),B=G.foes.find(v=>v.dual&&v!==A),day=B.saga==='sol';
  use('туман');check('близнецы',waitFor(()=>G.inBoss&&A.state==='move'&&B.state==='move',415));testStep();
  s.duo.at=999;B.hp=B.hpMax*.5;A.hp=1;A.hurt({dmg:50,poise:0});
  check('наследник · '+B.saga,waitFor(()=>B.state==='change',40)&&B.inherits===deadId&&B.hp>B.hpMax*.6&&B.hp<B.hpMax);
  check('светило в камне',waitFor(()=>s.things.some(q=>q.tag==='relic'&&q.rest),200));
  const R=s.things.find(q=>q.tag==='relic');
  check('на свободном месте',R.x>ARENA.x0+90&&R.x<ARENA.x1-90);
  check('свободен',waitFor(()=>B.state==='move',300));
  const hush=o=>Object.assign(s.duo,{wolf:99,hour2:99,rest:0,dog:null},o);
  const stage=(x,hero)=>{hush();B.begin('move',1);B.cd=9;B.x=x;B.y=ground(x);B.hp=B.hpMax*.8;B.ache=null;hereAt(hero);pSet('move');P.vx=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;};
  G.god=false;
  /* волк: один раз через него прыгают, один раз стоят на пути */
  for(const jump of [true,false]){
    stage(ARENA.x1-70,LAND.axis);s.duo.wolf=0;
    check('волк бежит',waitFor(()=>s.things.some(q=>q.tag==='wolf'),30));
    const w=s.things.find(q=>q.tag==='wolf'),hp=P.hp;let low=hp,leapt=false;
    if(jump){stillShot('twins-wolf-wait-'+B.saga);}
    for(let i=0;i<330&&s.things.includes(w);i++){
      B.cd=9;testStep();low=Math.min(low,P.hp);
      if(jump&&!leapt&&w.x!==undefined&&(P.x-w.x)*w.d>0&&(P.x-w.x)*w.d<52){press('jump');leapt=true;testStep(6);low=Math.min(low,P.hp);stillShot('twins-wolf-'+B.saga);}
    }
    check(jump?'перепрыгнул волка':'волк сбил с ног · '+rn(hp-low),jump?leapt&&low===hp:low<hp-8);
    waitFor(()=>P.state==='move'&&B.state==='move',200);
  }
  /* час наследника: прячутся за светилом павшего */
  for(const safe of [true,false]){
    stage(R.x>LAND.axis?ARENA.x0+110:ARENA.x1-110,R.x);s.duo.hour2=0;
    check('час наследника',waitFor(()=>s.duo.main&&B.action===(day?'noon':'night'),60));
    const m=s.duo.main;P.x=safe?R.x+(day?m.d*36:20):clamp(R.x-(day?m.d:1)*150,ARENA.x0+14,ARENA.x1-20);const x=P.x;
    waitFor(()=>B.anim>.6,170);stillShot('twins-heir-'+B.saga+(safe?'-safe':'-open'));
    waitFor(()=>B.state==='attack',160);P.x=x;const hp=P.hp;let low=hp;
    waitFor(()=>{low=Math.min(low,P.hp);return B.state==='recover';},80);
    check(safe?'за светилом не больно':'на открытом месте больно · '+rn(hp-low),safe?low===hp:low<hp-20);
    waitFor(()=>P.state==='move'&&B.state==='move',260);
  }
  /* конец: надпись ждёт, пока волк вернёт оба светила */
  G.god=true;stage(LAND.axis+60,LAND.axis-60);B.hp=1;B.hurt({dmg:50,poise:0});
  check('пал',B.state==='die');const t0=G.time;let gulped=false;
  check('надпись после волка',waitFor(()=>{gulped=gulped||s.things.some(q=>q.tag==='gulp'||q.tag==='sky');if(G.banner&&G.time-t0<2)throw Error('надпись раньше волка');return !!G.banner;},700)&&G.time-t0>3);
  stillShot('twins-heir-end-'+B.saga);console.log('надпись через',(G.time-t0).toFixed(1));
  check('оба повержены',waitFor(()=>!G.inBoss,400)&&G.won.twins&&G.taken['slain-sol']&&G.taken['slain-mani']&&G.taken.lastTwin===B.saga);
  check('трофей',waitFor(()=>owns(gift),300));
}
