G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
await testPlace('isles',212);
G.foes=[];G.god=false;P.hp=P.chip=maxHp();
const s=northR();
function lose(){
  hereAt(264);P.st=maxSt();I.kr=true;
  press('jump');testStep(17);I.kr=false;
  check('сорвался',waitFor(()=>P.y>28,110));
}
const hp=P.hp;
lose();check('жив на своём берегу',waitFor(()=>P.state==='move'&&P.x<305&&!P.air&&!inPit(P.x))&&hp-P.hp===rn(.26*maxHp()));
G.taken.skyChick=G.taken.skyNest=1;
P.hp=P.chip=maxHp();s.fell=0;
lose();check('подхвачен',waitFor(()=>s.skiff?.birds));testStep(36);stillShot('isles-caught');
check('птицы отнесли к безопасному краю',waitFor(()=>P.state==='move'&&!P.air&&P.x<305)&&P.hp===hp&&s.caught&&!s.fell);
testStep(146);lose();check('второй раз рана',waitFor(()=>P.state==='move'&&!P.air&&P.x<305)&&P.hp<hp&&s.fell);
spawnFoes();check('после отдыха',!northR().caught);
