/* Суд идёт. У каждого приёма Тюремщика проверяем место, где рыцарю достаётся,
   и место, где он цел. Кандалы ведут к приговору, клетку можно разбить
   изнутри, а сам он может влететь шлемом в стену или сесть в свою клетку. */
await testPlace('prison',2120,'move',-GAOL.D);
const f=G.foes.find(v=>v.saga==='jailer'),s=northR(),W=DUEL.jailer;
G.foes=[f];G.seen.rally=1;G.taken.jump=G.taken.parry=G.taken.jailed=1;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(110);G.god=false;
const mid=(ARENA.x0+ARENA.x1)/2,tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone);
let asked='';
function go(key,d=1,dist=72,x=mid-50*d,phase=1){
  duelClear();s.snare=0;s.rope=null;s.bolts=[];W.end(f);G.foes=[f];G.spots=[];
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,hp:f.hpMax,poise:f.poiseMax});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:dist>0?-d:d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);
  G.slow=G.stop=0;asked=key;f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=f.wait0=0;
}
const over=()=>f.action!==asked||f.state==='recover'||f.state==='move';
const pass=n=>waitFor(over,n),hurt=()=>P.hp<maxHp();
const hold=(n,fn)=>{for(let i=0;i<n&&!fn?.();i++){f.cd=9;testStep(1);}};

/* Связка: сверху, снизу, по полу, вокруг, лбом. */
for(const d of [1,-1]){
  go('keys',d,72);waitFor(()=>f.state==='attack'&&f.anim>.3,140);stillShot('jailer-keys-'+d);pass(140);check('Связка бьёт сверху '+d,hurt());
  go('keys',d,72);waitFor(()=>f.state==='wind'&&f.anim>.93,120);hereAt(f.x-d*60);pass(140);check('За спиной связка не достала '+d,!hurt());
  go('back',d,60);pass(120);check('Связка рвётся вверх '+d,hurt());
  go('low',d,76);waitFor(()=>f.state==='attack'&&f.anim>.3,140);stillShot('jailer-low-'+d);pass(140);check('Подсечка метёт по полу '+d,hurt());
  go('low',d,-44);f.face=d;f.targetX=P.x;pass(160);check('И за спиной метёт '+d,hurt());
  go('round',d,80);pass(200);check('Обход достаёт перед ним '+d,hurt());
  go('round',d,-56);f.face=d;waitFor(()=>f.state==='attack'&&f.anim>.5,160);stillShot('jailer-round-'+d);pass(200);check('Обход достаёт и за спиной '+d,hurt());
  go('round',d,190);pass(200);check('Поодаль от обхода цел '+d,!hurt());
  go('butt',d,30);pass(90);check('Лбом достаёт вплотную '+d,hurt());
  go('butt',d,86);pass(90);check('В двух шагах лоб не страшен '+d,!hurt());
}
/* Через низкую связку можно перепрыгнуть. Щит её не держит. */
go('low',1,76);waitFor(()=>f.state==='attack'&&f.anim>.06,140);press('jump');pass(140);check('Прыжок через подсечку',!hurt());
go('low',1,76);I.press('block');pass(160);I.release('block');check('Щит подсечку не держит',hurt());
/* Блик и касание: связка в самом деле на полу там, где бьёт. */
go('keys',1,72);let low=-99;waitFor(()=>{drawFrame(.016);const q=sagaLordArt.rig(f)?.tip;if(q&&f.state==='attack'&&f.anim>.3&&f.anim<.36)low=Math.max(low,q[1]);return f.state==='recover';},160);
check('Ключи ложатся на плиты',low>-14&&low<=0);

/* Кандалы: поймал, притянул и ведёт к ответу. */
go('shackle',1,130);check('Кандалы поймали',waitFor(()=>s.rope===f&&s.snare>2,120)&&hurt());
check('Зовёт к ответу',waitFor(()=>f.action==='doom'&&f.state==='wind',90));const d0=f.dist();
check('Приговор исполнен',waitFor(()=>f.state==='attack'&&f.struck>0,140)&&f.dist()<d0&&P.hp<maxHp()-40);
go('shackle',1,130);waitFor(()=>f.action==='doom'&&f.state==='wind',160);pSet('move');P.face=-1;press('light');
check('Выбил штифт и сорвал приговор',waitFor(()=>!s.rope&&f.state==='hurt',30));
go('cast',1,130,mid-60,2);check('Вторая скоба летит сверху',waitFor(()=>s.bolts.some(b=>b.kind==='shackle'),90)&&s.bolts[0].y<f.y-36);

/* Засов: бьёт плечом; увернулся — он влетел в стену. */
go('bolt',1,150,mid-90);waitFor(()=>f.state==='attack',90);testStep(14);stillShot('jailer-bolt');pass(120);check('Засов сшибает',hurt());
go('bolt',1,120,ARENA.x1-150);waitFor(()=>f.state==='attack'&&f.anim>.02,90);hereAt(f.x-60);
check('Влетел шлемом в стену',waitFor(()=>f.state==='rung',120)&&!hurt());testStep(20);stillShot('jailer-rung');
f.poise=f.poiseMax;const hp=f.hp;f.hurt({dmg:40,dir:1,src:P,kind:'light',stam:4});check('Пока гудит, бить можно',f.hp<hp);
check('Опомнился',waitFor(()=>f.state==='move',160));

/* Клетка: ползёт над рыцарем, щёлкает, падает. */
go('cage',1,150);check('Клетка вышла из-под свода',waitFor(()=>tags('cage').length===1,90));
const q=tags('cage')[0];hold(44);check('Ползёт над рыцарем',Math.abs(q.x-P.x)<8&&q.y>60);stillShot('jailer-cage');
Object.assign(f,{x:ARENA.x0+30});hold(60,()=>q.land);check('Поймала',q.caught&&hurt()&&f.caged===q);stillShot('jailer-caught');
f.begin('recover',60);I.kr=true;hold(20);I.kr=false;check('Сквозь прутья не выйти',Math.abs(P.x-q.x)<=10.1);
pSet('move');P.face=1;let blows=0;while(!q.gone&&blows<6){blows++;press('light');hold(34);}
check('Прутья разбиты изнутри, с одного удара не поддались',q.gone&&blows>1&&blows<4&&!f.caged);
go('cage',1,90);waitFor(()=>f.state==='recover',120);f.begin('recover',9);waitFor(()=>f.caged,200);f.begin('move',1);check('Пойманного клеткой ведёт к ответу',waitFor(()=>f.action==='doom'||f.action==='bolt',60));check('Его удар разносит клетку',waitFor(()=>!f.caged,200));
go('cage',1,150);waitFor(()=>tags('cage').length===1,90);const z=tags('cage')[0];waitFor(()=>z.locked,90);hereAt(z.x+60);Object.assign(f,{x:ARENA.x0+30});hold(40,()=>z.land);
check('Отскочил после щелчка — клетка пуста',!hurt()&&!z.caught);hold(160);check('Пустую клетку утянуло к своду',z.gone);
go('cage',1,40);waitFor(()=>tags('cage').length===1,90);const own=tags('cage')[0];f.begin('recover',9);waitFor(()=>own.locked,90);f.x=own.x-20;hereAt(own.x+70);
check('Сел в свою клетку',waitFor(()=>own.own,60)&&f.state==='kneel'&&!hurt());testStep(14);stillShot('jailer-own');
check('Выломался сам',waitFor(()=>own.gone,220)&&f.state!=='kneel');
go('cage',1,140,mid-60,2);f.surge=0;check('Во второй половине клетки две',waitFor(()=>tags('cage').length===2,90));

/* Суд: три стука, две решётки, выйти нельзя. */
go('court',1,90,mid-40,2);const knocks=[];waitFor(()=>{if(f.struck>knocks.length)knocks.push(f.anim);return f.state==='recover';},160);
check('Три стука',knocks.length===3);const b=tags('bars')[0];
check('Решётки упали',waitFor(()=>b.land,60)&&f.bars===b&&b.b-b.a>200);stillShot('jailer-court');
I.kr=true;hold(150);I.kr=false;check('Из круга не выйти',P.x<=b.b-16.9);
go0:{Object.assign(f,{x:b.a+40,face:1,cd:0});P.x=b.a+120;duelGo(f,'bolt');waitFor(()=>f.state==='attack',90);P.x=f.x-30;pSet('move');check('Влетел в решётку',waitFor(()=>f.state==='rung',90)&&f.x<b.b);}
b.t=99;check('Решётки поднялись',waitFor(()=>b.gone,200)&&!f.bars);

/* Перелом и победа. */
duelClear();W.end(f);f.phase=1;f.hp=f.hpMax*.5+1;f.begin('move',1);f.hurt({dmg:20,dir:1,src:P,kind:'light',stam:2});
check('Суд идёт',f.phase===2&&f.state==='change'&&tags('hall').length===1);testStep(70);stillShot('jailer-half');
waitFor(()=>f.state!=='change',160);f.hp=5;f.begin('move',1);f.hurt({dmg:60,dir:1,src:P,kind:'light',stam:2});
check('Побеждён, клеток и решёток не осталось',f.dead&&waitFor(()=>f.gone||f.state==='die'&&f.anim>.9,300)&&!tags('cage').length&&!tags('bars').length);
