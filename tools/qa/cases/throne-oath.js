G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

G.roam=true;G.foes=G.foes.filter(f=>f.line!=null);
hereAt(A.trap);use("Спуститься");
check('в подклете',waitFor(()=>P.y===A.low&&P.state==='move'));testStep(56);
check("открыта нижняя дорога",T.watchFound);
stride(1409);
stillShot("throne-axe");
stride(1124);use("Кари");testStep(40);
check("не та смена",v.count===0&&!T.watchRest);stillShot("throne-miss");
for(const [n,i] of N.order.entries()){
  stride(N.marks[i]-20);
  if(n===0){P.face=1;press("light");testStep(45);}
  else use(N.names[i]);
  check("щит "+n,v.count===n+1);testStep(35);stillShot("throne-emblem"+i);
}
check("меч в руках",BAG.arms.includes('dawn')&&T.watchRest);
stride(1283);use("Подняться");check('вышел',waitFor(()=>P.y===0&&P.state==='move'));testStep(158);
check('отпустили стражу',!G.foes.length);
stride(911);stillShot("throne-cinders");
stride(382);use("Проститься");testStep(48);stillShot("throne-farewell");
hereAt(1704);check('в пазы ляжет только Рассвет',BAG.arm!=='dawn');
use("Опустить меч");testStep(26);check('пазы пусты',!T['tale-throne']);
wield('dawn');testStep(38);use("Опустить меч");testStep(69);check("зарубка",T['tale-throne']);stillShot("throne-vow");
const mine=BAG.arms.length,ore=northOre();
spawnFoes();testStep(270);
check("при отдыхе караул не возвращён",!G.foes.some(f=>f.line!=null)&&mine===BAG.arms.length&&ore===northOre());
