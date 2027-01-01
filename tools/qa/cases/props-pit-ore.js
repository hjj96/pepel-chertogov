// Из tools/qa запустить FRAMES=1 AREAS=mine2 node run.cjs props-pit-ore pit-map pit-glass pit-drill
const id='mine2',{A,C}=LOWER_PIT;
G.taken.jump=G.taken['guide-mine2']=1;
await testPlace(id,185,'move',-A);
const prizes=northPrizes(id),ore=northOre(),T=G.taken,cc=$id('chart');
Object.defineProperty(cc.parentElement,'clientWidth',{value:850,configurable:true});
cc.getBoundingClientRect=()=>({left:11,top:21,width:parseFloat(cc.style.width),height:parseFloat(cc.style.height)});
function pressMark(x,h,dy){
  const [u,v]=chSpot(id,x,h),r=cc.getBoundingClientRect(),m=CHLAND[id].M;
  cc.dispatchEvent(new MouseEvent('click',{clientX:r.left+u*r.width/m.w,clientY:r.top+(v-dy)*r.height/m.h}));
  return CHART.selected;
}
function chart(name){
  showChart(id);drawChart(.05);__save(cc,'props-pit-ore-'+name);
}
const before=prizes.at(-1);
chart('dark');
check('за туманом',!pressMark(before.x,C,8));
for(const r of ROOMS)T['r.'+r.id]=1;
const keepers=G.foes.filter(f=>f.x===612||f.x===2198);
check('оба стража',keepers.length===2);
for(const f of keepers){
  const h=-f.y;
  for(const d of [-1,1]){
    f.face=d;P.x=f.x;P.y=f.y;air=roomAir(6);updRooms(.45);
    P.x=1200;G.cam.x=camAt(f.x);G.cam.h=h+34;G.mode='load';drawFrame(.035);
    testShot('props-pit-guard-'+f.x+'-'+d);G.mode='play';
  }
}
G.foes=[];hereAt(200,A);
chart('full');
for(const c of G.chests){
  const q=pressMark(c.x,c.h,3);
  check('точная крышка '+c.x,q?.x===c.x&&q.h===c.h&&q.chest===c.id);
}
for(const [x,h,dy,label] of [[532,A,0,'Тормоз'],[PIT_SHAFT-14,C,16,'Завал'],[PIT_SHAFT-14,C,2,'Завал'],[1360,A+128,4,'Верхнее'],[1893,A+128,4,'Верхнее']]){
  const p=pressMark(x,h,dy);
  check('соседняя пометка '+x,p?.x===x&&p.h===h&&p.label.includes(label));
}
for(const q of prizes)for(const dy of [6,8.5,11]){
  const p=pressMark(q.x,q.h,dy);
  if(p?.x!==q.x||p.h!==q.h||!p.label.includes('руды'))throw Error('промах '+[q.x,q.h,dy,p?.x,p?.h,p?.label]);
}
setMode('play');
for(const [x,h,r] of [[532,A,22],[PIT_SHAFT,C,31]])for(let u=x-r+1;u<x+r;u++){
  if(x===PIT_SHAFT&&u>x-16)break;
  hereAt(u,h);if(G.prompt?.x!==x)throw Error('вместо механизма '+[x,u,G.prompt?.x]);
}
for(const q of prizes){
  for(let u=q.x-17;u<q.x+18;u++){
    hereAt(u,q.h);
    if(G.prompt?.x!==q.x||G.prompt.s!==NORTH_LOOT.ore||pitPrompt(northR()))throw Error('спор команд '+[q.x,u,G.prompt?.x]);
  }
  hereAt(q.x,q.h);use('руду');testStep(15);
  check('подняли '+q.x,G.taken[q.key]);
}
const fire=northFires(id)[0];G.lastFire=fire.i;G.fires[fire.i]=true;saveGame();
const save=JSON.parse(JSON.stringify(readSave()));
check('все шесть в записи',prizes.length===6&&prizes.every(q=>save.taken[q.key])&&northOre()===ore+6);
await begin(save);G.foes=[];testStep(20);
chart('empty');
check('метки руды не вернулись',prizes.every(q=>pressMark(q.x,q.h,8)?.label!=='Кусок руды')&&northOre()===ore+6);
