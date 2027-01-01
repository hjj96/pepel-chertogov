// Из tools/qa запустить FRAMES=1 node run.cjs props-nave-watch bone bone-map bone-links
const id='bone',{C,watch:{x,h},rooms}=NAVE,fire=northFires(id)[2];
G.god=true;G.taken.jump=G.taken['guide-'+id]=1;
await testPlace(id,232,'move',-C);
G.lastFire=fire.i;G.fires[fire.i]=true;G.foes=[];
const wall=wallBy('silent-wall'),p=G.props.find(o=>o.once==='oldWatch');
const hit=(u,v)=>smite(u,u,-C-v,-C-v,-1,1);
function mark(u,v=C+15){
  northChartTap(id,u,v,chPlace(id,u,v));
  return CHART.selected;
}
function shot(name,d=0){
  northR().legendT=0;
  G.cam.x=camAt(x+d)+.3;G.cam.h=C+17.7;
  stillShot('props-nave-watch-'+name);
}
function blockedBoth(){
  return blocked(x-64,x+64,-C)===wall.x0-8&&blocked(x+64,x-64,-C)===wall.x1+8;
}
check('перегородка',p.s==='ok'&&!p.loot&&p.hp===4&&p.K.hp===KIND.wall.hp&&p.K.mat==='stone'&&blockedBoth());
check('рост стены',p.x===x&&p.y===-C&&p.h===h&&h===wall.h1-C);
const a=W.front.getContext('2d').getImageData(x-28,FRONT_UP-wall.h1-24,56,h+24).data;
for(let u=x-28;u<x+28;u++)for(let v=1;v<=h+24;v++){
  const solid=rockAt(u,C+v),i=h+24-v;
  if(!!a[(i*56+u-x+28)*4+3]!==solid||solid!==(v>rn(rooms[10].hi(u))-C))throw Error('Кромка свода · '+[u,v]);
  if(u>=wall.x0&&u<=wall.x1){
    if(solid!==(v>h))throw Error('Высота свода · '+[u,v]);
    if(v<=h&&!p.raw.get(p.ax+u-x,p.ay-v))throw Error('Щель в кладке · '+[u,v]);
  }
}
hereAt(232,C);stride(x+30);shot('quiet',58);
check('тайник не отмечается',!mark(92)&&!mark(x)&&mark(232)?.x===232);
__save(chBake(id),'props-nave-watch-map-hidden');
stride(399);use('приказ');
for(const u of [x,x+10,x+26]){
  const q=mark(u);
  check('подход '+u,q?.x===186&&q.h===C&&q.label==='Непрочная перегородка');
}
check('секрет за преградой',!mark(92)&&!mark(123));
__save(chBake(id),'props-nave-watch-map-order');
northMark(id,186,C,'Непрочная перегородка');
stride(x+32);I.kl=true;testStep(22);I.kl=false;testStep(6);
check('упор',P.x===x+16&&P.face===-1&&blockedBoth()&&!northTaleSeen(id));
shot('against');
check('защита косяков',!hit(x,h+1)&&!hit(x-10,23)&&!hit(x+10,59)&&p.hp===4);
check('скол у основания',hit(x+7,1)&&p.hp===3&&blockedBoth());testStep(23);shot('base',74);
check('скол у свода',hit(x-7,h)&&p.hp===2&&blockedBoth());testStep(23);shot('top',85);
I.kl=true;press('jump');testStep(8);
check('рубит в прыжке',P.air&&P.y<-C-24);
press('light');
for(let j=0;j<38;j++){
  testStep();
  if(j===6||j===16)shot('air-'+j,95-j*.7);
  if(!wall.off&&P.x<=wall.x1)throw Error('Ранний проход');
}
I.kl=false;testStep(34);
check('пробил на лету',p.hp<=0&&p.s==='gone'&&wall.off&&P.x<x);
shot('open');
check('открытый проход',mark(x)?.x===x&&mark(92)?.x===92);
__save(chBake(id),'props-nave-watch-map-open');
const save=JSON.parse(JSON.stringify(readSave()));
check('пролом сохранён',save.taken.oldWatch&&!save.taken.routeMark);
await begin(save);G.god=true;G.foes=[];testStep(24);
check('возврат к огню',Math.abs(P.x-fire.x)<60&&rn(P.y)===-C);
check('пролом остался',wallBy('silent-wall').off&&!G.props.some(o=>o.once==='oldWatch')&&mark(x)?.x===x);
hereAt(343,C);use('зажечь');stride(92);use('поднести');testStep(115);shot('captain',99);
check('на посту',G.taken['tale-bone']&&northR().duty>0);
stride(249);stride(94);shot('back');
