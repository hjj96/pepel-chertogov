G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;G.fires.fill(true);
await testPlace("forge",1033);G.foes=[];
const s=northR(),T=G.taken,ore=northOre(),rime=BAG.goods.rime|0;
for(const x of [1033,2730]){
  hereAt(x);use('Поднять руду');testStep(49);
}
check('две жилы',northOre()===ore+2);
hereAt(2109);use('Открыть сундук');testStep(131);stillShot('forge-kiln-hoard');
check('четыре морозные бомбы',T['forge-chest1']&&BAG.goods.rime===rime+4);
stride(2221);use('Открыть заслонку');testStep(19);check('жар не пускает',!northTaleDone('forge'));
T.slagCast=1;
G.roam=true;hereAt(2880);check('без меча',!owns('winter'));use('Взять «Зимний');testStep(99);check('у последнего костра',BAG.arm==='winter'&&owns('winter'));
G.roam=false;hereAt(2223);stillShot('forge-kiln-red');
use('Открыть заслонку');
for(const [i,n] of [15,53,29,25,38,72].entries()){
  testStep(n);stillShot('forge-choir-'+i);
  if(i===2)check('взгляд на трубы',LAND.focusHeight()>=27);
}
check('песня горна',northTaleDone('forge')&&s.steam===0&&LAND.focusHeight()===0&&northOre()===ore+3);
use('Дать гудок');testStep(211);check('гудок без повторной награды',s.steam===0&&northOre()===ore+3);
spawnFoes();G.foes=[];hereAt(2219);
use('Дать гудок');testStep(50);check('горн помнит',northR().steam>1);
