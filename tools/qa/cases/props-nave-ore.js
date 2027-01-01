// Из tools/qa запустить FRAMES=1 AREAS=bone node run.cjs props-nave-ore props-nave-floor bone-links
const id='bone',{A,B,C}=NAVE;
G.taken.jump=G.taken['guide-bone']=1;
await testPlace(id,1880,'move',-C);
const f=G.foes.find(o=>o.northKind==='enchanted'&&o.y===-C),prizes=northPrizes(id),q=prizes[2],exit=LAND.exits.find(e=>e.to==='prison');
check('сохранены страж, руда и выход',f.enchant==='fire'&&f.sight===66&&q.key==='find-bone-2'&&q.k==='ore'&&q.x+18<=exit.x-exit.r);
const area=paper(88,80),c=area.getContext('2d'),read=()=>c.getImageData(0,0,88,80).data;
c.drawImage(northCacheArt(q.k),56,29);
const loot=read();
for(const d of [-1,1]){
  f.face=d;c.clearRect(0,0,88,80);
  for(let n=0;n<68;n++){
    f.t=G.t=n/21;f.draw();
    c.save();c.translate(rn(f.x)-q.x+72,72);c.scale(d,1);c.drawImage(f.cv,-f.rx,-f.ry);c.restore();
  }
  const pixels=read();
  for(let j=0;j<80;j++)for(let i=3;i<88;i++){
    const u=(88*j+i)*4+3;
    if(loot[u]>100)for(let k=0;k<=3;k++)if(pixels[u-4*k]>100)throw Error('Клинок и руда · '+[d,i,j]);
  }
  G.cam.x=camAt(2000);G.cam.h=C+29;
  P.x=2010;P.y=-C;
  air=roomAir(6);updRooms(.45);
  P.x=800;G.mode='load';drawFrame(.035);
  testShot('props-nave-ore-'+d);G.mode='play';
}
G.foes=[];
function pick(x,h){
  northChartTap(id,x,h,chPlace(id,x,h));
  return CHART.selected;
}
function tap(s,u,x){
  const m=CHLAND[id].M,t=chMarks(id).find(q=>(q.s||q.way)===s&&Math.abs(q.x-chX(m,x))<.2);
  if(!t)return null;
  const a=rn(t.x)*m.s+m.x0,b=m.top-rn(t.y-u)*m.sy;
  return pick(a,b);
}
for(const o of prizes){
  hereAt(o.x,o.h);
  check('подбор '+o.x,G.prompt?.x===o.x&&G.prompt.s===NORTH_LOOT[o.k]);
  check('находка на карте '+o.x,tap('wink',3,o.x)?.x===o.x);
}
hereAt(1943,C);
Object.defineProperty($id('chart').parentElement,'clientWidth',{value:850,configurable:true});
showChart(id);drawChart(.05);__save($id('chart'),'props-nave-ore-map');setMode('play');
for(let x=q.x-17;x<exit.x+exit.r;x++){
  hereAt(x,C);
  if(x<q.x+18&&G.prompt?.x!==q.x)throw Error('Не взять руду · '+x);
  if(x>exit.x-exit.r&&G.prompt?.x!==exit.x)throw Error('Не выйти · '+x);
}
const door=pick(exit.x,C);
check('выход на карте',door?.x===exit.x&&door.label==='Путь · '+LANDS[exit.to].name);
const fire=northFires(id)[2];G.lastFire=fire.i;G.fires[fire.i]=true;
const ore=northOre();
hereAt(q.x,C);use('руду');testStep(15);
check('руда взята',G.taken[q.key]&&northOre()===ore+1&&!tap('wink',3,q.x));
const save=JSON.parse(JSON.stringify(readSave()));
check('руда в записи',save.taken[q.key]);
await begin(save);G.foes=[];testStep(18);
hereAt(q.x,C);
check('руда не вернулась',!G.prompt&&!tap('wink',3,q.x)&&northOre()===ore+1);
stride(exit.x);check('остался проход',G.prompt?.x===exit.x);
