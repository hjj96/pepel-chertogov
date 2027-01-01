G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",1600);G.god=false;G.roam=true;P.inv=0;P.hp=P.chip=maxHp();
const s=northR(),T=G.taken,crew=G.foes;
testStep(233);check('мирно у костра',!crew.some(f=>!f.boss&&f.aware)&&P.hp===maxHp());
stillShot('forge-rest');
G.foes=[];hereAt(1500);use('Подняться');check('площадка над печью',waitFor(()=>P.state==='move'&&!P.air&&P.y===-112));
stride(1547);stillShot('forge-disa');use('Диса');clickText('что за конь');clickText('Проститься');
stride(SMELT.drum-16);use('осмотреть форму');testStep(35);check('перо ещё не найдено',!T.slagCast);
T.slagSeed=1;
const gifts=northRelics();use('вставить');check('подарок',T.slagCast&&northRelics()===gifts+1);
for(const [i,n] of [16,54,24,21,24,29,60,37,44].entries()){
  testStep(n);stillShot('forge-flight-'+i);
}
check('конёк вернулся',s.castTime===0);
use('Завести');testStep(321);check('подарок лишь раз',northRelics()===gifts+1);
stride(1500);use('Спуститься');check('слез',waitFor(()=>P.state==='move'&&!P.air&&Math.abs(P.y-ground(P.x))<.5));
const f=crew.find(f=>f.x===1134||f.home===1134);G.foes=[f];hereAt(1005);
BAG.arms.push('winter');BAG.arm='winter';refit();
check('ковш вверху',!s.poured);const hp=f.hp;
stillShot('forge-arm');P.face=1;press('light');
check('срезали чеку',waitFor(()=>s.poured,46));const plated=f.hp;
for(const [i,n] of [5,17,7,10,8,16,24,178].entries()){
  testStep(n);stillShot('forge-cup-'+i);
}
console.log(f.home,hp,plated,f.hp,P.hp,s.iron);
check('ковш задел врага',f.hp<plated&&s.caughtIron);
check('опустел',!s.iron);
check('сам рыцарь жив',P.hp>0);
spawnFoes();G.foes=[];hereAt(SMELT.drum,SMELT.loft);
check('перо на месте после отдыха',T.slagCast&&northR().poured===false);
