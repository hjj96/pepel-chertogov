/* Званый ужин. У каждого приёма Поварихи проверяем место, где рыцарю достаётся,
   и место, где он цел. Перец заставляет чихать обоих, облако рубится клинком,
   окорок с балки съедобен, а под руку во время пробы её можно обжечь.
   Во второй половине котёл накреняется и пускает по полу волну. */
await testPlace('burrow',3230,'move',-LARDER.C);
const f=G.foes.find(v=>v.saga==='cook'),s=northR(),W=DUEL.cook;
G.foes=[f];G.seen.rally=1;G.taken.jump=G.taken.parry=1;G.inBoss=true;G.bossDead=false;f.tasted=true;
f.rouse();testStep(110);G.god=false;
const mid=(ARENA.x0+ARENA.x1)/2+100,tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone);
let asked='';
function go(key,d=1,dist=72,x=mid-50*d,phase=1){
  duelClear();s.dunk=null;s.tip=null;s.tilt=0;s.bolts=[];s.dishes.length=0;G.foes=[f];G.spots=[];
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,hp:f.hpMax,poise:f.poiseMax,sniff:0,sips:0,scooped:false});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:dist>0?-d:d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);
  G.slow=G.stop=0;asked=key;f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=f.wait0=0;
}
const over=()=>f.action!==asked||f.state==='recover'||f.state==='move';
const pass=n=>waitFor(over,n),hurt=()=>P.hp<maxHp();
const hold=(n,fn)=>{for(let i=0;i<n&&!fn?.();i++){f.cd=9;testStep(1);}};

/* Черпак, отбивная, живот, «Кыш!». */
for(const d of [1,-1]){
  go('ladle',d,84);waitFor(()=>f.state==='attack'&&f.anim>.3,140);stillShot('cook-ladle-'+d);pass(140);check('Черпак сверху '+d,hurt());
  go('ladle',d,-40);f.face=d;f.targetX=P.x;pass(160);check('За спиной черпак не достал '+d,!hurt());
  go('pound',d,70);waitFor(()=>f.struck===1,120);check('Отбивная: раз '+d,hurt());
  for(const k of [2,3]){go('pound',d,70);P.inv=9;waitFor(()=>f.struck===k-1,200);hereAt(f.x+d*72);P.inv=0;waitFor(()=>f.struck===k,90);check('Отбивная: удар '+k+' '+d,hurt());}
  go('pound',d,170);pass(200);check('Поодаль отбивная не страшна '+d,!hurt());
  go('hip',d,40);waitFor(()=>f.state==='attack'&&f.anim>.26,90);stillShot('cook-hip-'+d);pass(90);check('Животом достаёт '+d,hurt());
  go('hip',d,112);pass(90);check('В трёх шагах живот не достал '+d,!hurt());
  go('shove',d,150);waitFor(()=>f.state==='attack'&&f.anim>.24,90);stillShot('cook-shove-'+d);pass(120);check('Выставила из кухни '+d,hurt());
  go('shove',d,-50);f.face=d;f.targetX=P.x;pass(120);check('За спиной «Кыш» не страшен '+d,!hurt());
  /* Садится на того, кто за спиной. */
  go('sit',d,-46);f.face=d;waitFor(()=>f.state==='attack'&&f.struck,120);testStep(4);stillShot('cook-sit-'+d);check('Села на того, кто за спиной '+d,hurt());
  go('sit',d,70);pass(120);check('Спереди не задела '+d,!hurt());
}
/* Живот мечом не отбить, щитом можно. */
go('hip',1,40);P.st=maxSt();I.press('block');pass(90);I.release('block');check('Щит держит живот',P.hp>maxHp()-8);

/* Плеснула: три комка, под каждым лужа. */
go('fling',1,130);check('Три комка варева',waitFor(()=>tags('glob').length===3,90));testStep(14);stillShot('cook-fling');
check('Обожгло',waitFor(hurt,60));check('Остались лужи',waitFor(()=>tags('flame').length>=2,80)&&tags('flame').every(q=>!q.fire));
const lake=tags('flame')[0];hold(20);P.hp=maxHp();P.inv=0;hereAt(lake.x);pSet('move');hold(20,hurt);check('Лужа жжёт ноги',hurt());stillShot('cook-pool');
check('Лужа остыла',waitFor(()=>!tags('flame').length,400));
go('fling',1,130,mid-50,2);check('Во второй половине комков четыре',waitFor(()=>tags('glob').length===4,90));

/* Зачерпнула. Оттолкнулся вовремя — суп на ней. */
go('cast',1,72);check('Поддела в черпак',waitFor(()=>s.dunk,120));testStep(10);press('jump');testStep(2);
check('Оттолкнулся от чаши',!s.dunk&&f.splashed&&P.state==='jump');waitFor(()=>kettleBlind(f),60);
const h0=f.hp;f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});const plain=h0-f.hp;check('Ослеплена супом — больнее',plain>=137);
go('cast',1,140);pass(140);check('Из черпака легко уйти шагом',!s.dunk);

/* Перец. */
go('pepper',1,110);check('Над рыцарем висит облако',waitFor(()=>tags('cloud').length===1,90));const q=tags('cloud')[0];
f.begin('recover',9);hold(40);stillShot('cook-pepper');hereAt(q.x);P.face=1;P.hp=maxHp();P.inv=0;hold(60,hurt);
check('Рыцарь расчихался',hurt()&&P.hp>maxHp()-14);
hereAt(q.x-10);pSet('move');P.face=1;P.inv=0;hold(20);press('light');hold(40,()=>q.v);check('Клинок разогнал облако',q.v>0);check('Растаяло',waitFor(()=>q.gone,60));
go('pepper',1,110);waitFor(()=>tags('cloud').length,90);const z=tags('cloud')[0];f.begin('recover',9);hold(75);hereAt(ARENA.x0+30);f.begin('move',1);f.cd=9;f.x=z.x;
check('И сама не удержалась',waitFor(()=>f.state==='sneeze',60));testStep(30);stillShot('cook-sneeze-in');
const h1=f.hp;f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});check('Пока чихает, открыта',h1-f.hp>=137);
Object.assign(P,{hp:maxHp(),inv:0});hereAt(f.x+f.face*70);check('Апчхи! Облако снесло',waitFor(()=>f.blown,80)&&waitFor(()=>!tags('cloud').length,60));stillShot('cook-sneeze');
check('Отчихалась',waitFor(()=>f.state==='move',90));

/* Прыжок: с балок сыплется утварь. Окорок съедобен. */
go('leap',1,150);check('Оторвалась от пола',waitFor(()=>f.lift<-40,90));stillShot('cook-leap');
pass(120);check('Накрыла собой',hurt());check('С балок летят три вещи',tags('drop').length===3);const heap=tags('drop');
hereAt(ARENA.x0+20);P.inv=0;P.hp=maxHp();f.begin('recover',9);hold(40);stillShot('cook-drop');
check('Все упали внутри кухни',waitFor(()=>heap.every(q=>q.down||q.gone),90)&&heap.every(q=>q.x>ARENA.x0&&q.x<ARENA.x1));
duelClear();sagaLordArt.tools.supper.drop(f,mid,.9,'pan');hereAt(mid);P.hp=maxHp();P.inv=0;f.x=ARENA.x0+40;f.begin('recover',9);hold(90,hurt);check('Сковорода по шлему',hurt());
duelClear();sagaLordArt.tools.supper.drop(f,mid,.9,'pan');hereAt(mid+40);P.hp=maxHp();P.inv=0;hold(70);check('Шаг в сторону — и цел',!hurt());
duelClear();sagaLordArt.tools.supper.drop(f,mid,.9,'ham');hereAt(mid+60);hold(95);P.hp=40;hereAt(mid);hold(12);check('Упало — значит, моё',P.hp>50&&!tags('drop').length);

/* Проба: лечится, но под руку обжигается. */
go('proba',1,190,mid-130);f.hp=f.hpMax*.7;f.sipHp=f.hp;const low=f.hp;waitFor(()=>f.struck===2,150);stillShot('cook-proba');check('Каждый глоток лечит',f.hp>low+f.hpMax*.03);
waitFor(over,120);
go('proba',1,190,mid-130);f.hp=f.sipHp=f.hpMax*.7;waitFor(()=>f.state==='attack'&&f.struck===1,150);f.hurt({dmg:30,dir:1,src:P,kind:'light',stam:2});
check('Обожглась',waitFor(()=>f.state==='scald',10));const h2=f.hp;testStep(12);stillShot('cook-scald');f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});check('И открыта',h2-f.hp>=137);
check('Опомнилась',waitFor(()=>f.state==='move',120));

/* Котёл набок: варево бежит волной от хозяйки. Через волну можно перепрыгнуть. */
for(const d of [1,-1]){
  const x=KETTLE_X-d*76;go('boil',d,76+d*0+160,x,2);P.hp=P.chip=maxHp();
  check('Котёл накренился '+d,waitFor(()=>s.tip&&s.tilt*d>.1||s.tip&&Math.abs(s.tilt)>.1,120));testStep(10);stillShot('cook-boil-'+d);
  check('Побежала волна '+d,waitFor(()=>tags('wave').length===1,60));const w=tags('wave')[0];check('Волна бежит от неё '+d,w.d===d);
  f.begin('recover',9);check('Волна сбивает '+d,waitFor(hurt,140));waitFor(()=>!s.tip,120);check('Котёл встал на место '+d,Math.abs(s.tilt||0)<.02);
}
go('boil',1,210,KETTLE_X-76,2);P.hp=P.chip=maxHp();waitFor(()=>tags('wave').length,140);const wv=tags('wave')[0];f.begin('recover',9);
hold(140,()=>P.x-wv.x<44);press('jump');stillShot('cook-wave');hold(60);check('Перепрыгнул волну',!hurt());

/* Перелом и победа. */
duelClear();W.end(f);Object.assign(f,{phase:1,hp:f.hpMax*.5+1,flamed:false,x:mid});hereAt(mid+120);f.begin('move',1);f.hurt({dmg:20,dir:1,src:P,kind:'light',stam:2});
check('Подбросила дров',f.phase===2&&f.state==='change'&&s.heat>0);testStep(70);stillShot('cook-half');check('Черпак горит',f.flamed);
waitFor(()=>f.state!=='change',160);P.inv=99;G.god=true;f.hp=5;f.begin('move',1);f.hurt({dmg:60,dir:1,src:P,kind:'light',stam:2});testStep(50);stillShot('cook-fall');
check('Побеждена, на полу и в воздухе пусто',f.dead&&waitFor(()=>f.gone||f.state==='die'&&f.anim>.9,300)&&!tags('cloud').length&&!tags('wave').length&&!tags('glob').length&&!s.tip);
