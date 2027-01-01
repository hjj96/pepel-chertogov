/* Башня на плечах. У каждого приёма великана проверяем место, где рыцарю достаётся,
   и место, где он цел. О чужой валун великан спотыкается, тараном шлёт его обратно;
   щит с борта можно вернуть, смола вяжет ноги и горит. Обе скобы сбиты — стража прыгает
   в реку, башня горит, и настил больше не место для отдыха. */
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;G.taken.fordHeld=1;
await testPlace('ford',1065);
const f=G.foes.find(v=>v.saga==='siege'),s=northR(),W=DUEL.siege,T=sagaLordArt.tools.siege;
G.foes=[f];G.seen.rally=1;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(110);drawFrame(1/60);G.god=false;
const tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone),mid=(ARENA.x0+ARENA.x1)/2;
let asked='';
function ready(d=1,dist=80,x=mid-50*d,phase=1){
  duelClear();s.bolts=[];s.marks=[];G.foes=[f];G.spots=[];
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,hp:f.hpMax,poise:f.poiseMax,ropeT:0,towerFall:0,haul:null,bows:null,bowT:9,
    lashes:phase>1?2:0,crewGone:phase>1,burning:phase>1,burn:phase>1?1:0,hurled:null,ramStone:null,pinned:0,kneeling:false,hitRun:false,pourT:9});
  Object.assign(P,{x:clamp(x+d*dist,ARENA.x0+4,ARENA.x1-8),y:ground(x+d*dist),face:dist>0?-d:d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);G.slow=G.stop=0;f.begin('move',1);
}
function go(key,d=1,dist=80,x=mid-50*d,phase=1){ready(d,dist,x,phase);asked=key;duelGo(f,key);f.surge=9;f.wait=f.wait0=0;}
const over=()=>f.action!==asked||['recover','move','stuck'].includes(f.state),pass=n=>waitFor(over,n),hurt=()=>P.hp<maxHp();
const hold=(n,fn)=>{for(let i=0;i<n&&!fn?.();i++){f.cd=9;testStep(1);}};
const rest=()=>{f.begin('recover',99);f.action='rise';};
const blow=()=>{const h=f.hp;f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});return h-f.hp;};

for(const d of [1,-1]){
  /* «И раз! И два!» */
  go('swing',d,84);waitFor(()=>f.struck===1,140);testStep(2);stillShot('siege-swing-'+d);check('Первый толчок '+d,hurt());
  go('swing',d,84);P.inv=9;waitFor(()=>f.struck===1,140);hereAt(f.x+d*96);P.inv=0;waitFor(()=>f.struck===2,120);check('Второй толчок '+d,hurt());
  go('swing',d,-46);f.face=d;f.targetX=P.x;pass(260);check('За спиной таран не достал '+d,!hurt());
  go('tusk',d,70);waitFor(()=>f.struck===1,120);stillShot('siege-tusk-'+d);check('Клык подцепил '+d,hurt());
  go('tusk',d,150);pass(160);check('Поодаль клык не страшен '+d,!hurt());
  /* Плиты. Стоял — подбросило, подпрыгнул — прошли под ногами. */
  go('stomp',d,120);waitFor(()=>f.struck===1,90);check('Плиты пошли в обе стороны '+d,tags('wave').length===2);testStep(9);stillShot('siege-slabs-'+d);check('Плита подбросила '+d,waitFor(hurt,60));
  go('stomp',d,128);waitFor(()=>f.struck===1,90);{const q=tags('wave').find(v=>(P.x-v.x)*v.d>0);waitFor(()=>Math.abs(P.x-q.x)<46,60);press('jump');waitFor(()=>!P.air&&P.state==='move',90);check('Перепрыгнул плиту '+d,!hurt());}
  /* Разбег. */
  go('rush',d,260,d>0?ARENA.x0+70:ARENA.x1-70);check('Сбил на разбеге '+d,waitFor(hurt,240)&&f.state==='run');stillShot('siege-run-'+d);
  check('И не протащил за собой '+d,Math.abs(P.x-f.x)<230);
  /* Пяткой. */
  go('heel',d,-50);f.face=d;waitFor(()=>f.struck===1,90);stillShot('siege-heel-'+d);check('Пяткой по тому, кто сзади '+d,hurt());
  go('heel',d,70);pass(90);check('Спереди пятка не достаёт '+d,!hurt());
  /* Прыжок вместе с башней. */
  go('leap',d,190,d>0?ARENA.x0+90:ARENA.x1-90);waitFor(()=>f.struck===1,140);testStep(3);stillShot('siege-leap-'+d);check('Прыгнул на рыцаря '+d,hurt());
}
/* С ног валит, щит не спасает; обычный толчок тарана щит держит. */
go('swing',1,84);P.st=maxSt();testStep(30);I.press('block');waitFor(()=>f.struck===1,90);I.release('block');check('Щит держит первый толчок',P.hp>maxHp()-8);

/* Валун: лежит, о него спотыкаются, его шлют обратно. */
ready(1,420,ARENA.x0+70);T.boulder(f,f.x+190,.5,{});check('Валун упал и лежит',waitFor(()=>T.lying(f).length===1,60));
asked='rush';duelGo(f,'rush');f.surge=9;f.wait=0;check('Споткнулся о валун',waitFor(()=>f.state==='trip',240));check('Камень рассыпался',!T.lying(f).length);
testStep(50);stillShot('siege-trip');check('Лежит долго и рыцаря не задел',!hurt()&&f.dur>=2.1);check('Лежачему больнее, чем стоящему',blow()>=125);
ready(1,80);const plain=blow();check('Латы держат удар',plain>=30&&plain<=42);f.phase=2;check('На огне латы мягче',blow()>plain+8);
ready(1,110);T.boulder(f,f.x+74,.4,{});waitFor(()=>T.lying(f).length,60);hereAt(f.x+190);asked='swing';duelGo(f,'swing');f.surge=9;f.wait=0;
check('Таран послал валун',waitFor(()=>tags('boulder').some(q=>q.v>150),140));testStep(6);stillShot('siege-roll');check('Валун догнал',waitFor(hurt,90));
ready(1,110);T.boulder(f,f.x+74,.4,{});waitFor(()=>T.lying(f).length,60);hereAt(f.x+230);{const q=tags('boulder')[0];q.v=240;rest();waitFor(()=>P.x-q.x<44,90);press('jump');waitFor(()=>!P.air&&P.state==='move',90);check('Валун перепрыгнул',!hurt());}
ready(1,220);for(let i=0;i<5;i++){T.boulder(f,f.x+60+i*40,.3,{});testStep(24);}check('Больше трёх валунов не копится',T.lying(f).length<=3);

/* Камни с того берега. Во второй половине — горящие. */
go('cast',1,200);check('По удару в плиты отвечают двое у ворота',waitFor(()=>s.engines?.[0].t<1,120));waitFor(()=>tags('boulder').length===2,90);stillShot('siege-volley');check('Камней два',tags('boulder').length===2);check('В стоящего попали',waitFor(hurt,120));
go('cast',1,200,mid-120,2);check('Во второй половине камней четыре, три горят',waitFor(()=>tags('boulder').length===4,140)&&tags('boulder').filter(q=>q.fire).length===3);waitFor(()=>tags('flame').length,160);stillShot('siege-fire-rocks');check('Вокруг горящего камня огонь',tags('flame').length>0);

/* Смола: кто за спиной, тому на голову. */
go('pitch',1,-70);f.face=1;check('Плеснули смолой',waitFor(()=>tags('pitch').length,120));check('Обожгло',waitFor(hurt,40));stillShot('siege-pitch');check('Осталась лужа',waitFor(()=>tags('tar').length,40));
{const q=tags('tar')[0];rest();hereAt(q.x);testStep(12);check('В смоле вязнут сапоги',LAND.slog(P.x)<.6&&LAND.slog(q.x+60)>LAND.slog(P.x)+.3);
f.phase=2;f.crewGone=true;const flames=tags('flame').length;T.plank(f,q.x,.3);check('От огня смола вспыхнула',waitFor(()=>tags('flame').length>=flames+3,90));stillShot('siege-tar-fire');}
go('pitch',1,80);pass(140);check('Спереди смола не страшна',!hurt());

/* Отряхнулся: сверху летят горящие доски. */
go('shake',1,130,mid-60,2);check('Посыпались доски',waitFor(()=>tags('drop').length>=4,120));stillShot('siege-shake');check('И горят на земле',waitFor(()=>tags('flame').length>=3,140));
/* Щит с борта: низко, можно перепрыгнуть или вернуть хозяину. */
go('disc',1,170,mid-90,2);check('Сорвал щит',waitFor(()=>tags('shield').length===1,110)&&f.hurled?.filter(Boolean).length===1);testStep(8);stillShot('siege-disc');check('Щит достал',waitFor(hurt,60));
go('disc',1,170,mid-90,2);waitFor(()=>tags('shield').length,110);{const q=tags('shield')[0];waitFor(()=>P.x-q.x<50,60);press('jump');waitFor(()=>!P.air&&P.state==='move',90);check('Щит перепрыгнул',!hurt());}
go('disc',1,170,mid-90,2);waitFor(()=>tags('shield').length,110);{const q=tags('shield')[0],h=f.hp;waitFor(()=>P.x-q.x<30,60);press('block');check('Отбил щит обратно',waitFor(()=>q.home,20));I.release('block');check('Хозяин получил своё',waitFor(()=>f.hp<h-60,120));}
go('disc',1,170,mid-90,2);f.hurled=[true,true,false];waitFor(()=>f.state==='recover'||f.state==='move',160);check('Щитов больше нет — и приёма нет',f.hurled.every(Boolean)&&!W.moves.disc.w(f,170));

/* Колено, лестница, скобы, вторая половина. */
ready(-1,60);f.begin('hurt',1);f.ropeT=10;f.towerFall=.98;testStep(2);check('На колене',f.kneeling&&f.stair);hereAt(f.stair.x,SIEGE_POST.h);
{const h=f.hp;P.face=Math.sign(f.x-P.x)||1;press('light');check('Сбита первая скоба',waitFor(()=>f.lashes===1,40));check('Сверху лат нет',h-f.hp>=40);}
check('Первый лучник ушёл',!siegeBowman(f,1)&&siegeBowman(f,0));f.t=f.dur;testStep(4);hereAt(f.x-90);
f.hp=f.hpMax;f.begin('hurt',1);f.ropeT=10;f.towerFall=.98;testStep(2);hereAt(f.stair.x,SIEGE_POST.h);P.face=Math.sign(f.x-P.x)||1;press('light');waitFor(()=>f.lashes===2,40);f.t=f.dur;hereAt(f.x-96);
check('Обе скобы сбиты — башня горит',waitFor(()=>f.phase===2&&f.burning,200)&&f.crewGone);check('Прыгать уже некому',!f.leapers);
/* Скобы целы, а половины жизни нет: оба лучника прыгают в воду сами. */
ready(1,150);f.hp=f.hpMax*.5+5;blow();check('Половина жизни — и башня горит',f.phase===2&&f.burning&&f.leapers===2);testStep(34);stillShot('siege-crew-leap');check('Стража прыгнула в реку',waitFor(()=>f.wetN===3,140)&&tags('drip').length>0);check('Башня разгорелась',waitFor(()=>f.burn>=1,160));
/* Настил жжёт того, кто стоит на месте. */
f.hp=f.hpMax*.5;f.begin('hurt',1);f.ropeT=10;f.towerFall=.98;testStep(2);hereAt(f.stair.x,SIEGE_POST.h);P.hp=maxHp();P.inv=0;
check('Сквозь настил пробился огонь',waitFor(()=>tags('flame').some(q=>q.deck),120));check('И обжёг стоящего',waitFor(hurt,220));stillShot('siege-sear');
f.unseatTower();f.begin('recover',.4);testStep(40);

/* Конец: башня уходит в реку сама, он выпрямляется. */
ready(1,90,mid-20,2);drawFrame(1/60);f.hp=5;f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});check('Сражён',f.dead&&G.bossDead);check('Башня сорвалась',tags('ruin').length===1);
testStep(50);stillShot('siege-fall');waitFor(()=>tags('ruin')[0]?.wet,120);testStep(8);stillShot('siege-river');check('Упала в реку',!!tags('ruin')[0]?.wet);check('Рыцаря не задела',!hurt());
testStep(70);stillShot('siege-rest');check('Башня утонула',waitFor(()=>!tags('ruin').length,260));

/* Музыка играет в обеих половинах и на колене. */
{const calls=[],a={o:q=>calls.push(q),n:q=>calls.push(q),mus:1},f2={saga:'siege',phase:1,ropeT:0};G.foes=[f2];let bad=0;
for(const st of [{phase:1,ropeT:1},{phase:1,ropeT:9},{phase:1,ropeT:10,kneeling:true},{phase:2,ropeT:5,kneeling:false}]){Object.assign(f2,st);for(let i=0;i<128;i++){const dt=MUSIC.siege(a,1+i*.3,i);if(!(dt>.1&&dt<.5))bad++;}}
for(const q of calls)for(const k of ['at','f','f2','d','v','a'])if(q[k]!==undefined&&!Number.isFinite(q[k]))bad++;check('Припевка без сбоев',!bad&&calls.length>900);}
