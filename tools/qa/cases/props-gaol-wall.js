// Из tools/qa запустить FRAMES=1 node run.cjs props-gaol-wall gaol-route gaol-cell
const {D,coinX:x}=GAOL,hearth=northFires('prison')[2];
G.taken.jump=G.taken['guide-prison']=1;
await testPlace('prison',x+42,'move',-D);
G.lastFire=hearth.i;G.fires[hearth.i]=true;
G.foes=[];northR().guards=[];
const wall=wallBy('coin-wall'),p=G.props.find(o=>o.once==='coinWall');
const left=()=>blocked(x+42,x-42,-D);
const mark=()=>GAOL.places().find(([u,h])=>u===x&&h===D)?.[2];
const hit=h=>smite(x-1,x+1,-D-h-1,-D-h,-1,1);
function shot(name){
  G.cam.x=camAt(x)+.4;G.cam.h=D+13.5;
  air=roomAir(6);updRooms(.45);stillShot('props-gaol-wall-'+name);
}
check('перегородка на карте',mark()==='Непрочная перегородка'&&left()===wall.x1+8);
check('прочность и добыча',p.s==='ok'&&!p.loot&&p.hp===4&&p.K.hp===KIND.wall.hp&&p.K.mat==='stone');
check('высота проёма',p.x===x&&p.y===-D&&p.h===wall.h1-D&&!rockAt(x,wall.h1)&&rockAt(x,wall.h1+1));
const face=W.front.getContext('2d').getImageData(x-20,FRONT_UP-wall.h1-10,40,10).data;
for(let i=0;i<400;i++){
  const u=x-20+i%40,h=wall.h1+10-Math.floor(i/40);
  if(!!face[4*i+3]!==rockAt(u,h))throw Error('смещение свода '+[u,h]);
}
for(let h=1;h<=p.h;h++)for(let u=wall.x0;u<=wall.x1;u++){
  if(!p.raw.get(p.ax+u-x,p.ay-h))throw Error('щель в стене '+[u,h]);
}
P.face=-1;testStep(16);shot('0');
check('защита перемычки',hit(p.h+2)===0&&p.hp===4);
for(const [i,h] of [1,p.h-1].entries()){
  const n=G.bits.length;
  check('скол '+h,hit(h)===1&&p.hp===3-i&&p.s==='ok'&&G.bits.slice(n).some(q=>q.prop==='stone'));
  check('не прошёл сквозь скол',!wall.off&&left()>wall.x1);
  testStep(22);shot(String(i+1));
}
P.face=-1;I.kl=true;
press('jump');testStep(8);
check('удар в движении',P.air&&P.y<-D-24);
press('light');
for(let i=0;i<34;i++){
  testStep();
  if(i===8||i===19)shot('air-'+i);
  if(!wall.off&&P.x<=wall.x1)throw Error('ранний проход');
}
I.kl=false;check('пробил на лету',p.hp===0&&P.x<x);testStep(52);shot('3');
check('пролом',wall.off&&p.s==='gone'&&left()===x-42&&mark()==='Ход в Копильню');
const save=JSON.parse(JSON.stringify(readSave()));
check('сохранена Копильня',save.taken.coinWall);
await begin(save);G.god=true;G.foes=[];northR().guards=[];testStep(29);
check('вернулся к огню',Math.abs(P.x-hearth.x)<65&&rn(P.y)===-D);
check('перезагрузка',wallBy('coin-wall').off&&!G.props.some(o=>o.once==='coinWall')&&mark()==='Ход в Копильню');
stride(x+35);shot('4');
stride(374);use('руду');stride(330);use('зарубки');stride(254);use('открыть сундук');testStep(135);
check('добыча за стеной',G.taken['find-prison-7']&&G.taken.oldRansom&&G.chests.some(c=>c.x===254&&c.open));
stride(110);use('подняться');
check('ход в Яму цепников',waitFor(()=>P.state==='move'&&rn(P.y)===-GAOL.C,420));
use('спуститься');check('обратно к стене',waitFor(()=>P.state==='move'&&rn(P.y)===-D,420));
stride(x+64);shot('5');
