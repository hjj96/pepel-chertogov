/* Ладья в обе стороны. Сравниваем прыжки с неудачной попыткой на земле.
   После звона до второй фазы убираем только один череп взмахом героя. */
await testPlace('barrows',5421);
const f=G.foes.find(v=>v.saga==='ferryman'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();G.taken.jump=1;
function place(d,dist,beat=0,x=5476-134*d){
  Object.assign(f,{x,y:ground(x),face:d,beat,t:0,aware:true});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:-d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();f.pick();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);
}
for(const d of [1,-1])for(const dist of [78,146,212]){
  place(d,dist);
  const at=rn((f.dur+(dist===78?-.2:dist===146?.03:.18))*60);
  for(let i=0;i<200&&f.state!=='recover';i++){
    if(i===at){I.kl=d>0;I.kr=d<0;I.press('jump');}
    if(i===at+2)I.release('jump');
    testStep();
    if(d===1&&dist===146&&[at-7,at+11,at+20,at+34].includes(i))stillShot('ferry-jump-'+(i-at));
  }
  I.clear();
  check('Перепрыгнули ладью '+d+' / '+dist,f.rammed&&P.hp===maxHp()&&(f.x-P.x)*d>0);
}
place(1,146);
check('Оставшись на земле, получаем урон от тарана',waitFor(()=>f.rammed&&P.hp<maxHp(),150));
place(-1,157,4);drawFrame(1/60); // разворот к герою в начале замаха
check('Заряд в ладони',f.action==='shot'&&waitFor(()=>f.state==='wind'&&f.g1&&f.anim>.72));
stillShot('ferry-wave-wind');
check('Низкая волна идёт в сторону рыцаря',waitFor(()=>s.bolts.some(b=>
  b.src===f&&b.kind==='dark'&&b.low&&b.vx<0&&Math.abs(b.y-ground(b.x)+6)<1),80));
testStep(17);stillShot('ferry-wave');
check('Волна достигла рыцаря',waitFor(()=>P.hp<maxHp(),35));
G.god=true;
for(const d of [1,-1]){
  const bank=d<0?ARENA.x0:ARENA.x1;
  place(d,110,1,bank-d*118);
  check('Замах на краю арены '+d,waitFor(()=>f.state==='wind'&&f.anim>.8,130));
  stillShot('ferry-bank-wind-'+d);
  check('Укус на краю арены '+d,waitFor(()=>f.state==='attack'&&f.anim>.3,130)&&Math.abs(bank-f.x)>=118);
  stillShot('ferry-bank-bite-'+d);
}
place(-1,103,2,5476);
check('Первый звон',waitFor(()=>f.action==='cast'&&f.state==='attack'&&f.anim>.42));
const crew=()=>G.foes.filter(q=>q.minion&&!q.dead);
check('Поднялись два гребца',crew().length===2);
stillShot('ferry-toll');
testStep(56);f.begin('recover',3);
for(const q of crew())q.die({dir:1,dmg:9999});
testStep(31);
const heads=s.bones.filter(q=>q.minion).sort((a,b)=>a.x-b.x);
check('Два черепа на земле',heads.length===2);
hereAt(heads[0].x-24);press('light');
check('Один разбит',waitFor(()=>heads[0].broken,28)&&!heads[1].broken);
f.hurt({dmg:480,poise:0});testStep(13);
check('Встал только гребец с уцелевшим черепом',f.phase===2&&crew().length===1&&crew()[0].returning>0);
stillShot('ferry-return');
f.toll();testStep(60);
check('Во второй фазе нет подкрепления',crew().length===1);
f.hurt({dmg:900,poise:0});
check('Колокол в награду',f.dead&&owns('bell')&&!crew().length&&!s.bones.some(q=>q.minion));
check('Ладья уходит в землю',waitFor(()=>f.anim>.53));
stillShot('ferry-sink');
