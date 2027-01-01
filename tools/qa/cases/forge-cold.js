G.taken.jump=G.taken.parry=G.taken['guide-forge']=G.taken['house-snorri']=1;G.fires.fill(true);
G.lv={hp:7,st:5,str:4};
await testPlace("forge",146);G.foes=[];
const s=northR(),T=G.taken;
check('клык в сундуке',!owns('winter')&&!T['forge-chest0']);stillShot('forge-arrival');
stride(216);use('Торговать');sagaClose();testStep(35);
stride(282);stillShot('forge-vault');use('Открыть сундук');testStep(154);
check('открыли',owns('winter')&&T['forge-chest0']);
use('Взять в руку');testStep(87);
check('взяли меч',BAG.arm==='winter');stillShot('forge-sword');
stride(499);P.face=1;
function waitBeat(t){check('дождались '+t,waitFor(()=>Math.abs((s.time%3.2)-t)<.016,219));}
waitBeat(.81);press('light');testStep(58);check('остыл',!T.slagSeed);
stride(484);P.face=1;waitBeat(1.95);stillShot('forge-press-top');
waitBeat(2.346);stillShot('forge-press-spark');
P.face=1;press('light');testStep(16);stillShot('forge-press-down');testStep(74);
check('выковали перо',T.slagSeed);
hereAt(662);check('первая переправа',voidAt(790));stillShot('forge-brink');
for(const x of SMELT.racks){
  BAG.arm='sword';refit();
  hereAt(x);prompts();check('в походе клинок в сумке',!G.prompt?.s.includes('Зимний'));
  G.roam=true;use('Взять «Зимний');testStep(75);check('смена у огня',BAG.arm==='winter'&&BAG.arms.filter(q=>q==='winter').length===1);G.roam=false;
}
