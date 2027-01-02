/* Жар полосы. Удары о плиты её греют, белая раскалывает пол; отбитая белая сталь и морозная волна её закаляют.
   Огненный клинок гаснет от парирования и от волны, прикурить от бороды можно помешать один раз. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};G.roam=true;G.god=false;
await testPlace('forge',2922);
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');use('Войти');
check('Горнило',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));wield('winter');
const place=(d,temp,hot)=>{I.clear();duelClear();pSet('move');Object.assign(f,{x:3330,y:ground(3330),face:-1,phase:hot?2:1,snapped:!!hot,flame:hot?1:0,brand:hot?1:0,barehand:false,temp,rimeUntil:0,poise:f.poiseMax,steadfast:false});f.begin('move',1);hereAt(3330-d);P.face=1;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;f.cd=9;f.wait=f.wait0=0;};
const go=k=>{duelGo(f,k);f.surge=9;f.wait=f.wait0=0;};
const wave=()=>{pSet('move');P.face=1;P.charge=1;ARMS.winter.mv.smash.wave();};
place(150,.2);P.inv=99;go('chop');waitFor(()=>f.state==='attack'&&f.anim>.5,90);
check('чёрная полоса бьёт без огня',!s.things.some(q=>q.tag==='wave')&&f.temp>.25);
place(150,.6);P.inv=99;go('chop');check('вишнёвая пускает вал',waitFor(()=>s.things.some(q=>q.tag==='wave'),90));
place(150,1);P.inv=99;go('chop');check('белая раскалывает плиты',waitFor(()=>s.things.some(q=>q.tag==='vent'),90)&&f.temp<.85);
/* парирование белой стали */
for(const how of ['щит','волна']){
  place(64,1);
  if(how==='щит'){go('sweep');waitFor(()=>f.state==='attack',60);I.press('block');check('отбил',waitFor(()=>f.state==='hurt',60));I.release('block');}
  else{f.x=3390;wave();check('волна дошла',waitFor(()=>f.state==='hurt',60));}
  check('закалена: '+how,f.ache==='temper'&&f.temp<.1);
  testStep(40);testShot('forge-temper-'+(how==='щит'?0:1));
  check('стоит без дела',f.state==='hurt'&&waitFor(()=>f.state==='move',160));
}
/* огонь гаснет */
place(70,.3,true);go('cutA');waitFor(()=>f.state==='attack',60);I.press('block');
check('парирование сбило огонь',waitFor(()=>!(f.flame>0),40));I.release('block');
place(120,.3,true);wave();check('волна сбила огонь',waitFor(()=>!(f.flame>0),60));
/* прикуривает: помешать можно один раз */
place(46,.3,true);f.flame=0;f.outAt=-9;testStep(20);f.cd=9;P.inv=99;P.face=1;go('relight');testStep(14);press('light');
check('сбит',waitFor(()=>f.state==='hurt',50)&&!(f.flame>0));
check('поднялся',waitFor(()=>f.state==='move',120));f.cd=9;hereAt(f.x-46);P.face=1;P.inv=99;P.st=maxSt();go('relight');testStep(14);press('light');
check('во второй раз прикурил',waitFor(()=>f.flame>0,120));
testShot('forge-relight');
