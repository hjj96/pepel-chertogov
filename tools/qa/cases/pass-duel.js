/* Дуэль на льду: сколько масок разбито, столько волков и не придёт. Охотница держит расстояние:
   вблизи откатывается и тянет тетиву, прицел ведёт до последней четверти, в прыжок целит выше. */
for(let j=0;j<5;j++)G.taken['mask'+j]=1;
G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",6213);
const s=northR();
const f=G.foes.find(v=>v.saga==="skadi");
use("туман");check('угодья',waitFor(()=>G.inBoss&&f.state==='move',390));
check("одни на льду",passBindings()===0&&f.litter===0&&!G.foes.some(a=>a.minion));
function draw(key,x,to,phase=1){duelClear();s.bolts=[];s.marks=[];Object.assign(f,{x,y:ground(x),lift:0,phase,cd:9,surge:9,melt:0,prowl:null,hp:f.hpMax*(phase>1?.48:1)});hereAt(to);f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=f.wait0=0;}
draw('shot',6587,6537);
check('откатилась',f.slideV>0);
testStep(16);stillShot('skadi-backstep');
check('лыжи на льду, расстояние растёт',f.x>6602&&Math.abs(f.lift)<2);
waitFor(()=>f.anim>.5,40);press("jump");testStep(11);stillShot('skadi-point');
check('цель в воздухе',f.aim<-.07);
waitFor(()=>f.anim>.76,30);const aim=f.aim;testStep(5);
check('наклон сохранился',Math.abs(aim-f.aim)<.015);
check('выстрел',waitFor(()=>s.bolts.some(q=>q.hunt),60));stillShot("skadi-slip");
draw('shot',6420,6600,2);f.pair=true;
check("две стрелы",waitFor(()=>s.bolts.length===2,146));stillShot("skadi-two");
draw('cast',6700,6500,2);
check("осыпь",waitFor(()=>s.marks.filter(m=>m.hail).length===5,136));testStep(39);stillShot("skadi-rain");
check("нет волков после перемены",!G.foes.some(a=>a.minion));
check("смена тактики",passPack(5)===3&&passPack(4)===3&&passPack(3)===2&&passPack(2)===2&&passPack(1)===1);
