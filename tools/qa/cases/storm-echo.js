/* Молнию с седла отбивают в прыжке: цепь рвётся, змей падает к ногам.
   Кто помнит колыбельную гнезда, тому первая молния отвечает дважды. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=G.taken.stormVoice=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace("storm",2593);
const s=northR(),f=G.foes.find(q=>q.boss);G.foes=[f];testStep(16);
use('Войти');check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move',420));
check('Грозовая песня готова',!s.once.echo);
const w=f.serpent,mid=(ARENA.x0+ARENA.x1)/2,fresh=()=>{pSet('move');P.vx=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;};
/* три молнии из дальних облаков */
const sky=()=>{s.marks=[];s.bolts=[];fresh();hereAt(mid);f.begin('move',1);duelGo(f,'soar');f.surge=9;check('Ушёл к дальним облакам',waitFor(()=>f.state==='soar',120));check('Первая метка',waitFor(()=>s.marks.some(m=>m.chain),300));return s.marks.find(m=>m.chain);};
const back=m=>{const hp=P.hp;waitFor(()=>m.delay-m.t<.35,77);hereAt(m.x);press('jump');testStep(8);press('light');check('Молния вернулась',waitFor(()=>s.bolts.some(q=>q.returned),22));check('Рыцарь цел',P.hp>=hp);};
let m=sky();stillShot('storm-sky-marks');
let hp=f.hp;back(m);testStep(8);stillShot('storm-split');
check('Двойной ответ',waitFor(()=>s.once.echo,90)&&waitFor(()=>hp-f.hp>250,160));
check('Ряд молний погас',!s.marks.some(q=>q.chain===m.chain&&!q.done));
check('Змей рухнул к ногам',waitFor(()=>f.state==='stun',160)&&waitFor(()=>!f.crashing&&w.on&&w.h<46&&w.h>12,160));
testStep(20);testShot('storm-fallen');
{fresh();const q=f.hp;hereAt(clamp(w.x+w.dir*72,ARENA.x0+6,ARENA.x1-6));P.face=Math.sign(w.x-P.x);press('light');testStep(20);check('Открыт для удара',f.hp<q);}
check('Поднял голову',waitFor(()=>f.state!=='stun',200));
/* во второй раз отвечает одна */
const calm=()=>{f.poise=f.poiseMax;f.begin('move',1);for(let i=0;i<60;i++){f.cd=9;testStep();}};
calm();m=sky();hp=f.hp;back(m);check('Теперь один ответ',waitFor(()=>f.state==='stun',160)&&hp-f.hp>100&&hp-f.hp<240);
/* отбитое с седла копьё-молния: щит возвращает её богу */
calm();fresh();hereAt(mid);s.bolts=[];f.begin('move',1);duelGo(f,'bolt');f.surge=9;
check('Метнул с седла',waitFor(()=>s.bolts.length,120));
{const b=s.bolts[0];check('От седока',Math.abs(b.x-w.seat[0])<60&&b.y<-50);}
/* под тучей его не достать; рубится только то, что ещё видно над ней */
calm();fresh();P.inv=99;hereAt(mid);f.begin('move',1);duelGo(f,'dive');f.surge=9;
check('Нырнул',waitFor(()=>f.state==='deep'&&f.dive.s==='hunt',160));
{const clear=()=>{for(const d of [-1,1])for(let x=mid-250;x<mid+250;x+=20)if(x>ARENA.x0+20&&x<ARENA.x1-20&&!w.near(x)&&!w.near(x+d*50)&&!w.near(x+d*90)&&Math.abs(w.x-x)>130)return[x,d];return null;};
const c=clear();check('Есть чистая туча',!!c);hereAt(c[0]);P.face=c[1];const q=f.hp;pSet('move');press('light');testStep(12);check('Под тучей клинок не берёт',f.hp===q);}
/* смена половины: первая половина бросает всё */
calm();m=sky();northWound(f,rn(f.hp-f.hpMax*.5)+3);check('Метки погасли',f.phase===2&&!s.marks.some(q=>q.src===f&&!q.done));
check('Бог на земле',waitFor(()=>f.landed&&f.state==='move',200));
