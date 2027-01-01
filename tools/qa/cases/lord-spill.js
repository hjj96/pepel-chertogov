// Три исхода подхвата. Прыжок над чашей, с её края и уже в полёте.
G.taken.jump=G.taken.parry=1;
await testPlace('burrow',3141,'move',-LARDER.C);
const s=northR(),f=G.foes.find(v=>v.saga==='cook');
use('туман');check('На кухне',waitFor(()=>G.inBoss&&f.state==='move',350));
G.foes=[f];G.god=false;
function scoop(d){
  f.begin('recover',5);hereAt(3420+d*67,LARDER.C);
  Object.assign(f,{x:3420,y:-LARDER.C,face:d,beat:3});
  P.face=-d;P.hp=P.chip=maxHp();P.inv=0;P.st=maxSt();f.pick();
  check('Черпак у пола',f.action==='cast'&&waitFor(()=>f.anim>.77,80));
}
scoop(1);press('jump');
check('Рыцарь над чашей',waitFor(()=>f.hit,40)&&!s.dunk&&P.y<f.y-29&&P.hp===maxHp());
stillShot('spill-over');
for(const early of [true,false]){
  scoop(early?-1:1);
  check('Подхват',waitFor(()=>s.dunk,46));
  const hp=P.hp;
  check('Пора прыгать',waitFor(()=>s.dunk.t>(early?.12:.49),50));
  testShot('spill-before-'+early);press('jump');
  check('Вырвался',!s.dunk&&P.air&&P.hp===hp&&f.splashed===early);
  if(early){
    testStep(5);testShot('spill-flight');
  }
  check('Реакция',waitFor(()=>f.duelT-f.escapeAt>.24,38)&&kettleBlind(f)===early);
  stillShot('spill-face-'+early);
  check('Успел с ответным ударом',waitFor(()=>f.duelT-f.escapeAt>.65,45));
  testShot('spill-recover-'+early);
  const base=f.hp;f.hurt({dmg:16,poise:0});
  check('Бонус только за ранний прыжок',base-f.hp===(early?22:16));
  check('Протёрла глаза',waitFor(()=>f.duelT-f.escapeAt>1.41,80)&&!kettleBlind(f));
  check('Без ожогов',P.hp===hp);
}
