// Проверка в зале. Возвращаем именно тарелку поварёнка,
// не роняем на него посуду с потолка и не вмешиваемся в спор.
G.taken.jump=G.taken.parry=G.taken.art=G.taken['guide-burrow']=1;
await testPlace('burrow',1895,'move',-LARDER.B);
const s=northR();
s.squabble=true;s.legendT=0;
G.foes=[];G.god=false;
const cook=s.row[1];
hereAt(1866,LARDER.B);
G.foes=[cook];cook.faceOff();cook.set('hurl');P.face=1;P.inv=0;
check('бросок',waitFor(()=>s.dishes.length,90));
const q=s.dishes[0];
check('один летящий обод',q.src===cook&&!q.rival&&waitFor(()=>q.x-P.x<43,100));
// Обычный бой после исчезновения названия зала.
G.banner=null;
press('block');
check('пойман щитом',waitFor(()=>q.back===cook,17)&&P.hp===maxHp());
testStep(17);stillShot('instinct-plate');
check('младший закрыл лицо',cook.lastP.lid<.3);
check('один возглас на возврате',cook.protested&&s.battleWords.has('plate-2'));
check('пауза и для старшего',!northAside(cook,'plate-1'));
check('свой бросок ранил поварёнка',waitFor(()=>q.gone,78)&&cook.hp<cook.hpMax);
G.foes=[];G.god=true;testStep(100);
BAG.arms.push('bell');BAG.arm='bell';refit();
P.st=maxSt();P.might=.5;
I.press('block');testStep(16);press('heavy');I.release('block');
const called=()=>G.fx.find(a=>a.friend?.L===LOOK.oathBone);
check('призван побратим',waitFor(called,90));
const ally=called();testStep(165);stillShot('instinct-oath-watch');
ally.t=ally.d-1.42;testStep(34);stillShot('instinct-oath-farewell');
check('на прощание меч вверх',ally.friend.salute&&ally.friend.lastP.wa< -65);
cook.x=P.x+14;cook.set('chase');G.foes=[cook];testStep(2);
check('угроза прервала поклон',!ally.friend.salute);
