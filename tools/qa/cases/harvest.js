await testPlace("inn",7323);G.foes=[];
use("Жнивьё");await travelTo("harvest");stride(52);use("Ворона");await travelTo("inn");
hereAt(7323);use("Жнивьё");await travelTo('harvest');G.foes=[];
stride(130);stillShot('rye-fork');stride(232);use("углей");await travelTo('refuge');hereAt(682);use('Жнивьё');await travelTo('harvest');
check("между знаком и костром",Math.abs(P.x-201)<4&&!G.prompt);
hereAt(381);const s=northR(),T=G.taken;
const crew=G.foes,first=crew.find(f=>f.reaper);
check('поворот косцов',first.L.weapon==='scythe'&&first instanceof RyeReaper);
G.foes=[];hereAt(405);
for(let i=0;i<3;i++){press('light');testStep(49);hereAt(413);}
console.log('срезано',s.grain.size);check('вымолотили зерно',T.millGrain&&s.grain.size>9);
hereAt(1256);use('Подняться');testStep(120);stride(1289);use('смолоть');testStep(38);stillShot('rye-flour');
check('мука',T.millFlour&&!T.millGrain);
use('остановить');testStep(158);check('тормоз',s.turnSpeed<.02);
use('отпустить');testStep(71);check('свободный ход',s.turnSpeed>.19);hereAt(1510);use('Снорри');clickText('позвать');sagaClose();check('Снорри во дворе',refugeHere('snorri'));
hereAt(2076);stillShot('rye-watch');press('light');testStep(54);stillShot('rye-cut');hereAt(2100);use('шляпу');check('мышь',T['tale-harvest']);testStep(58);stillShot('rye-mouse');
hereAt(3040);use('Ведро');hereAt(3000);testStep(120);stillShot('rye-well');check('лепёшки',T.ryeBread&&!T.millFlour);
hereAt(1290);smash(G.props.find(p=>p.id==='harvest-deck1'),1,1);testStep(72);use('остановить');check('рычаг уцелел',s.brake&&G.chests[1].h===0);
const w=crew.find(f=>f.rye);G.foes=[w];hereAt(w.x-110);check('волк за рожью',ryeHidden(w));testStep(21);stillShot('rye-hidden');
check('предупреждение о прыжке',waitFor(()=>w.state==='crouch',195));stillShot('rye-crouch');testStep(43);stillShot('rye-leap');check('атака видна',!ryeHidden(w));
G.taken.parry=1;hereAt(461);G.foes=crew.filter(f=>f.reaper&&f.x<600);testStep(30);
check('собственный взмах',waitFor(()=>first.state==='atk'&&first.t>.83,640));stillShot('rye-swing');testStep(11);stillShot('rye-swing2');
const k=Math.floor((first.x+first.face*19)/4);check('коса срезала рожь',s.grain.has(k));
G.foes=[];
for(const p of PITS)for(const d of [1,-1]){
  hereAt(d>0?p.x0-5:p.x1+5);P.face=d;
  I.clear();I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  testStep(55);I.kl=I.kr=false;
  check('прыжок '+p.x0+' / '+d,(d>0?P.x>p.x1:P.x<p.x0)&&!P.air);
}
G.foes=crew.filter(q=>q.boss);hereAt(5400);stillShot('rye-ash');hereAt(5900);use('туман');check('начат бой с Полудницей',waitFor(()=>G.inBoss,272));
