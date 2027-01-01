G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

hereAt(A.horn);use('Трубить');clickText("Отойти");
await testPlace("tomb",CUPX-15,"move",-F2);G.foes=[];
hereAt(CUPX-15,F2);stillShot('tomb-cup');
use("Взять кубок");testStep(88);
check("Кубок золотого короля",G.taken.cup&&P.state==='move'&&!G.taken.cleanRing);
await testPlace("ring",A.horn);hereAt(A.horn);
use("Трубить");clickText("Испытание");
check("После кубка доступно испытание",waitFor(()=>!!northR().battle?.entry,325)&&G.taken.cup);
