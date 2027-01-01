G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",1283);G.god=false;P.hp=P.chip=maxHp();
const A=LASTHALL,T=G.taken,s=northR();
G.foes=[];hereAt(A.trap);
stillShot("throne-trap");use('Спуститься');testStep(45);stillShot('throne-half');
check('движется вниз',P.y>7&&P.y<A.low);
press('use');check('разворот',waitFor(()=>P.state==='move'&&P.y===0));
use('Спуститься');testStep(42);press('roll');
check('спрыгнул',waitFor(()=>P.state==='move'&&P.y===A.low&&!P.air));testStep(43);stillShot('throne-chain');
stride(925);stillShot('throne-cellar-left');press('jump');testStep(21);
check('под перекрытием',P.air&&P.y>44);testStep(70);check('остался внизу',P.y===A.low);
I.kl=true;testStep(118);I.kl=false;check('левая стена',P.x>=A.lo+9);stride(1481);
stillShot('throne-box');use('Открыть сундук');testStep(138);check('приз',T['throne-chest2']&&BAG.goods.rime>=3);
stillShot('throne-cellar-right');
I.kr=true;testStep(182);I.kr=false;check('правая стена',P.x<A.hi);
stride(A.trap);use('Подняться');testStep(53);stillShot("throne-up");
check('вышел',waitFor(()=>P.y===0&&P.state==='move'));stride(1450);
// От лестницы уже видна вторая притолока. Пол остаётся на нулевой
// отметке, а камера приподнимается на высоту резьбы.
check('над полом',P.y===0&&!P.air&&LAND.cameraFloor()===0);
testStep(64);stillShot('throne-cellar-return');
check('выход к дверям',Math.abs(G.cam.h-LAND.focusHeight())<1&&V.h-V.gy-V.eh>=24);
stride(959);testStep(64);
check('вышел из-под второй притолоки',P.y===0&&!P.air&&Math.abs(G.cam.h)<1);
