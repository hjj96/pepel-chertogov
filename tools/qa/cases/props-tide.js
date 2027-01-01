// Из tools/qa запустить FRAMES=1 node run.cjs props-tide props-burials shipcrypt
const id='shipcrypt',{A,B,tide:{x,h},rooms,doors}=GRAVES,fire=northFires(id)[1];
G.god=true;G.taken.jump=G.taken['guide-'+id]=1;
await testPlace(id,326,'move',-B);
G.lastFire=fire.i;G.fires[fire.i]=true;G.foes=[];
const wall=wallBy('jar-breach'),p=G.props.find(o=>o.once==='tideBreach');
const hit=(u,v)=>smite(u,u,-B-v,-B-v,1,1);
const mark=(u,v)=>{
  northChartTap(id,u,v,chPlace(id,u,v));
  return CHART.selected;
};
function shot(name,d=0){
  northR().legendT=0;
  G.cam.x=camAt(x+d)+.4;G.cam.h=B+15.3;
  stillShot('props-tide-'+name);
}
function blockedBoth(){
  return blocked(x-64,x+64,-B)===wall.x0-8&&blocked(x+64,x-64,-B)===wall.x1+8;
}
check('преграда и добыча',p.s==='ok'&&!p.loot&&p.hp===4&&p.K.hp===KIND.wall.hp&&p.K.mat==='stone'&&blockedBoth());
check('рост стены',p.x===x&&p.y===-B&&p.h===h&&h===wall.h1-B);
const a=W.front.getContext('2d').getImageData(x-42,FRONT_UP-wall.h1-14,64,h+14).data;
for(let u=x-42;u<x+22;u++)for(let v=1;v<=h+14;v++){
  const i=h+14-v,solid=rockAt(u,B+v);
  if(!!a[(i*64+u-x+42)*4+3]!==solid)throw Error('Кромка свода · '+[u,v]);
  if(u>=wall.x0&&u<=wall.x1){
    if(solid!==(v>h))throw Error('Высота свода · '+[u,v]);
    if(v<=h&&!p.raw.get(p.ax+u-x,p.ay-v))throw Error('Щель в кладке · '+[u,v]);
  }
}
check('защита косяков',!hit(x,h+1)&&!hit(x-11,23)&&!hit(x+11,59)&&p.hp===4);
for(const d of [1,-1]){
  hereAt(x-d*80,B);
  air=roomAir(6);updRooms(.45);
  stride(x-d*25);use('камни');
  const q=mark(x,B+22);
  check('подход '+d,q?.x===x-d*25&&q.h===B&&q.label==='Неплотная кладка');
  if(d===1){
    check('зал за стеной скрыт',!chSeen(rooms[7]));
    __save(chBake(id),'props-tide-map-left');
  }
  I.kr=d>0;I.kl=d<0;testStep(17);I.kr=I.kl=false;testStep(5);
  check('упор '+d,P.x===x-d*16&&P.face===d&&blockedBoth());
  if(d===1)check('плечо не открывает зал',!chSeen(rooms[7]));
  shot(d>0?'west':'east',-d*40);
  if(d===1){
    check('скол у основания',hit(x-7,1)&&p.hp===3&&blockedBoth());
    testStep(22);shot('base',-24);
  }
}
check('скол у свода',hit(x+7,h)&&p.hp===2&&blockedBoth());
testStep(22);shot('top',38);
__save(chBake(id),'props-tide-map-both');
northMark(id,x-25,B,'Неплотная кладка');
I.kl=true;press('jump');testStep(8);
check('рубит в прыжке',P.air&&P.y<-B-24);
press('light');
for(let j=0;j<38;j++){
  testStep();
  if(j===6||j===16)shot('air-'+j,41-j*.7);
  if(!wall.off&&P.x<=wall.x1)throw Error('Ранний проход');
}
I.kl=false;testStep(34);
check('пробил на лету',p.hp===0&&p.s==='gone'&&wall.off&&P.x<x);
shot('open');
check('проход на карте',mark(x,B+22)?.label==='Проход к ладье');
__save(chBake(id),'props-tide-map-open');
const save=JSON.parse(JSON.stringify(readSave()));
check('пролом сохранён',save.taken.tideBreach&&!save.taken.routeMark);
await begin(save);G.god=true;G.foes=[];testStep(24);
check('возврат к огню',Math.abs(P.x-fire.x)<60&&rn(P.y)===-B);
check('пролом остался',wallBy('jar-breach').off&&!G.props.some(o=>o.once==='tideBreach')&&mark(x,B+22)?.x===x);
stride(x+22);shot('back',59);stride(x-80);stride(x+80);
hereAt(2024,A);
check('замок в середине прохода',mark(2049,A+18)?.x===2024);
for(const r of rooms)hereAt((r.x0+r.x1)/2,r.bot);
for(const [a,z,u,v] of doors){
  if(!mark((a+z)/2,(u+v)/2))throw Error('Не выбрать проём · '+[a,z]);
}
__save(chBake(id),'props-tide-map-all');
