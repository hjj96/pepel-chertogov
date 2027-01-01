// Из tools/qa запустить FRAMES=1 AREAS=mine2 node run.cjs props-pit-wall pit-drill fire-auger pit-map
const id='mine2',{C,rooms}=LOWER_PIT,x=PIT_SHAFT,fire=northFires(id)[2];
G.taken.jump=G.taken['guide-mine2']=1;
await testPlace(id,x+126,'move',-C);
const s=northR(),wall=wallBy('pit-veil'),h=wall.h1-C;
G.foes=[];G.lastFire=fire.i;G.fires[fire.i]=true;
const cc=$id('chart');
Object.defineProperty(cc.parentElement,'clientWidth',{value:850,configurable:true});
function page(name){
  showChart(id);drawChart(.05);__save(cc,'props-pit-wall-map-'+name);setMode('play');
}
function shot(name,d=0){
  northR().legendT=0;
  G.cam.x=camAt(x+d)+.3;G.cam.h=C+17.7;G.shake=0;
  stillShot('props-pit-wall-'+name);
}
function stop(){
  return blocked(x-64,x+64,-C)===wall.x0-8&&blocked(x+64,x-64,-C)===wall.x1+8;
}
function mark(u){
  const [a,v]=chSpot(id,u,C);
  return CHLAND.mine2.tap(a,v-16)?.target;
}
function hit(u,v,w=2,o={}){
  return smite(u,u,-C-v,-C-v,1,w,null,o);
}
check('полоса камня',h===74&&wall.x1-wall.x0===16&&stop());
const ink=new Set();
for(let n=0;n<6;n++){
  const cv=pitCrag(wall,n),w=cv.width;
  if(w!==wall.x1-wall.x0||cv.height!==h)throw Error('размер '+n);
  const a=cv.getContext('2d').getImageData(0,0,w,h).data;
  for(let i=3;i<a.length;i+=4)if(!a[i])throw Error('просвет '+[n,i]);
  ink.add(a.toString());
}
check('шесть стадий до пролома',ink.size===6);
for(let u=x;u<x+20;u++)for(let v=0;v<=h+1;v++){
  if(rockAt(u,C+v)!==(v===0||v===h+1))throw Error('срез породы '+[u,v]);
}
hereAt(x+98,C);testStep(12);shot('cellar',41);
check('только погреб',been(rooms[12])&&!been(rooms[11])&&mark(x+18)?.x===x+18);
page('east');
northMark(id,x-14,C,'Завал');testStep(4);
check('старая метка с востока',northPin()?.x===x+18);
I.kl=true;testStep(87);I.kl=false;testStep(5);shot('east');
check('правый упор',!northPin()&&P.x===x+16&&P.face===-1&&stop());
use('завал');check('рычаг ещё не виден',!northPin());
check('защита косяков',!hit(x-9,24)&&!hit(x+8,26)&&!hit(x,0)&&!hit(x,h+1));
check('мягкие и чужие удары',!hit(x,24,2,{soft:true})&&!hit(x,25,2,{foe:true})&&!s.cracks);
check('край у свода',hit(x+7,h)&&s.cracks===1&&s.impact===4-wall.h1);
check('тот же замах',!hit(x,32)&&s.cracks===1&&stop());testStep(26);shot('top',-31);
press('heavy');testStep(22);shot('right-strike');testStep(63);
check('справа',s.cracks===2&&stop());
hereAt(x-96,C);testStep(16);shot('gallery',-37);
check('поворот метки',been(rooms[11])&&mark(x-14)?.x===x-14);
page('west');
northMark(id,x-14,C,'Завал');I.kr=true;testStep(74);I.kr=false;testStep(5);shot('west');
check('левый упор',!northPin()&&P.x===x-16&&P.face===1&&stop());
use('завал');check('подсказка ведёт к пуску',northPin()?.x===PIT_RUN);
press('light');testStep(16);shot('light');testStep(40);
check('слабый удар звенит без скола',s.cracks===2&&stop());
check('удар у земли',hit(x-8,1)&&s.cracks===3&&s.impact===-C-4&&stop());testStep(26);
press('jump');testStep(11);check('в воздухе',P.air);press('heavy');testStep(18);shot('plunge');testStep(43);
check('четвёртый скол',s.cracks===4&&stop());
P.st=maxSt();press('heavy');testStep(44);shot('five');testStep(31);
check('после пяти ударов держится',s.cracks===5&&stop());
hereAt(x-52,C);northMark(id,x-14,C,'Завал');I.kr=true;testStep(8);press('heavy');
check('подошёл и разбил',waitFor(()=>wall.off,57)&&s.cracks===6&&G.taken.digThrough);
testStep(6);shot('breach');testStep(52);I.kr=false;testStep(12);shot('open',-26);
check('перешёл в погреб',P.x>x+24&&!stop()&&!pitOldPrompt(s)&&!hit(x,20)&&!northPin());
stride(x-92);stride(x+112);shot('back',42);
const save=JSON.parse(JSON.stringify(readSave()));
check('проход записан',save.taken.digThrough&&!save.taken.routeMark);
await begin(save);G.god=true;G.foes=[];testStep(23);
check('привал в погребе',Math.abs(P.x-fire.x)<60&&wallBy('pit-veil').off);
stride(x-73);stride(x+56);shot('return');
check('открытый проход',!LOWER_PIT.places().some(m=>m[3]==='lock')&&!hit(x,22));
page('open');
