// Из tools/qa запустить FRAMES=1 node run.cjs props-gaol-cell gaol-cell gaol-map
// gaol-cell проверяет целую стену, здесь герой успел открыть Копильню.
G.taken.jump=G.taken.parry=G.taken.coinWall=G.taken['guide-prison']=1;
const {D,cell,coinX}=GAOL,{gate,h,left,right}=cell;
G.taken.sluicePin=GAOL.C;
await testPlace("prison",1943,"move",-D);
const blade=BAG.arm,hearth=northFires('prison')[2];
G.lastFire=hearth.i;G.fires[hearth.i]=true;
for(const wide of [true,false])check('замок держит обе ветви',testParts(gaolBonds(wide)).all.length===1);
function shot(name,x=P.x){
  G.cam.x=camAt(x)+.33;G.cam.h=D+13.67;
  air=roomAir(6);updRooms(.45);northR().legendT=0;
  stillShot('props-cell-'+name);
}
function mark(x){
  const q=chPlace('prison',x,D);
  northChartTap('prison',x,D,q);
  return CHART.selected?.x===x?CHART.selected.label:'';
}
function taken(){
  return G.taken.inCell&&P.L.weapon==='bareHand'&&P.y===-D;
}
function ready(){
  return !G.taken.inCell&&P.L.weapon!=='bareHand'&&BAG.arm===blade&&
    wallBy('coin-wall').off&&wallBy('cell-door').off&&mark(coinX)==='Ход в Копильню'&&
    mark(892)==='Оружейная'&&!mark(right+10).includes('Цепь')&&
    northHold(left-32)===left-32&&northHold(right+32)===right+32;
}
function spawn(tag){
  check('чистое место в камере '+tag,taken()&&G.props.every(p=>p.y!==P.y||Math.abs(p.x-P.x)>=p.w/2+9));
  check('на карте цепь '+tag,mark(coinX).includes('на цепи')&&mark(right+10).includes('Цепь'));
  shot(tag);
}
async function reload(save=readSave()){
  await begin(JSON.parse(JSON.stringify(save)));G.god=true;testStep(47);
}
function walk(dir,n=30){
  I.kl=dir<0;I.kr=dir>0;testStep(n);I.kl=I.kr=false;
}
for(const r of ROOMS)G.taken['r.'+r.id]=1;
use("туман");check('пришёл на суд',waitFor(()=>G.inBoss&&P.state==='move',360));testStep(98);
G.god=false;P.hp=1;P.inv=0;
const boss=G.foes.find(v=>v.saga==="jailer");strikePlayer({x:boss.x,src:boss,dmg:12,stam:14});
check('пленение',G.taken.jailed&&G.trans&&waitFor(()=>!G.trans&&P.state==='move',360));
testStep(25);spawn('a');
await reload();spawn('b');
stride(left+3);walk(-1);check('цепь у пролома',P.x===left&&wallBy('coin-wall').off);
shot('left');stride(711);shot('rat',737);use('крысе');testStep(32);shot('run',688);
await reload();spawn('c');
stride(gate-24);walk(1);
check('решётка опущена',P.x===gate-17&&!wallBy('cell-door').off&&mark(gate).includes('Замок'));
shot('gate-0',gate);use('поддеть');
const save=JSON.parse(JSON.stringify(readSave()));
check('запись при отпирании',save.taken.cellOpen);
I.kr=true;
let rise=0,passed=false;
for(let i=1;i<=47;i++){
  testStep();
  const deck=gaolClearance(northR());
  if(deck<rise||deck>h)throw Error('ход решётки '+deck);
  if(deck<44&&(P.x>gate-17||wallBy('cell-door').off))throw Error('ранний проход '+deck);
  if(P.x>=gate)passed=true;
  rise=deck;
  if([10,18,24,30,40].includes(i))shot('gate-'+i,gate);
}
I.kr=false;check('свободный ход',passed&&rise===h&&wallBy('cell-door').off);
await reload(save);spawn('d');
check('решётка поднята',wallBy('cell-door').off&&gaolClearance(northR())===h&&!mark(gate).includes('Замок'));
stride(right-4);walk(1);
check('цепь у лестницы',P.x===right&&taken());shot('right');
stride(892);use('оружие');testStep(22);
check('обе цепи сняты',ready());shot('steel');
stride(976);stride(399);shot('coin',coinX);
await reload();check('вещи после загрузки',ready());
G.foes=G.foes.filter(o=>o.boss);
for(const [x,y] of [[148,GAOL.C],[950,D]]){
  stride(x);use('спуститься');
  check('спустился на '+y,waitFor(()=>P.state==='move'&&rn(P.y)===-y,420));
}
stride(1936);use('туман');check('повторный бой',waitFor(()=>G.inBoss&&P.state==='move',360));
killPlayer(1,false);
check('поднялся после поражения',P.state==='die'&&waitFor(()=>P.state==='move'&&!G.trans,540));
check('цепи не вернулись',ready());
