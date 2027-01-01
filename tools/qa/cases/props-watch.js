// Старая запись хранит ключ добычи, без координаты. Загружаем Чертог
// до и после открытия сундука, сверяем подписи на листе караула.
const savedFire=northFires('throne')[0].i;
const old=JSON.parse(JSON.stringify(snap()));
old.fires[savedFire]=true;old.lastFire=savedFire;
old.taken={jump:1,'guide-throne':1,'throne-chest1':1,'find-throne-0':1};
await begin(readSave(old));
check('загрузка Чертога',LAND.id==='throne'&&waitFor(()=>P.state==='move'));
const stock=()=>G.chests.find(q=>q.id==='throne-chest1');
const marked=s=>watchPages().some(q=>q.x===stock().x&&q.h===0&&q.label.includes(s));
check('запас взят',stock().open&&stock().k===1&&marked('пусто'));
check('остальные два заперты',G.chests.filter(c=>!c.open).length===2);
check('дар получен',G.taken[northPrizes('throne')[0].key]);
old.taken={jump:1,'guide-throne':1};
await begin(readSave(old));
check('запас ждёт',waitFor(()=>P.state==='move')&&!stock().open&&marked('Походный запас'));
const axe=G.foes.find(f=>f instanceof LastAxe);
const lampRight=G.props.filter(p=>p.k==='candela'&&p.x>axe.home).sort((a,b)=>a.x-b.x)[0];
check('бойцу хватает места для топора',axe.home-stock().x>65&&lampRight.x-axe.home>53);
for(const face of [-1,1]){
  axe.face=face;G.cam.x=camAt(axe.home);
  stillShot('props-watch-axe-'+(face<0?0:1));
}
G.foes=[];
const prize=northPrizes('throne')[0],pastry=BAG.goods.cake||0;
hereAt(prize.x);use('Поднять дар');
check('дар взят',G.taken['find-throne-0']);
for(const d of [-1,1]){
  hereAt(stock().x+18*d);
  check('подход '+d,G.prompt?.s==='Открыть сундук');
}
use('Открыть сундук');testStep(130);
check('пять лепёшек',G.taken['throne-chest1']&&BAG.goods.cake===pastry+5&&marked('пусто'));
saveGame();await begin(readSave());
check('запас не выдаётся второй раз',waitFor(()=>P.state==='move')&&stock().open&&marked('пусто')&&BAG.goods.cake===pastry+5);
