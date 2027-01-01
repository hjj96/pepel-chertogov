// Из tools/qa запустить FRAMES=1 node run.cjs props-wild-lookout wild props-decks
// Узкий экран проверяется отдельно с WIDTH=390 HEIGHT=844.
await testPlace("wild",165);
const fire=northFires('wild')[2];
G.fires[fire.i]=true;G.god=false;
warp(fire.i);await travelTo("wild");
const calm=()=>{
  testStep(190);
  return P.hp===maxHp()&&Math.abs(P.x-fire.x-SEAT)<3&&!P.held&&!P.air&&
    G.foes.every(f=>!f.aware||f.dead||Math.abs(f.x-P.x)>230);
};
check('тихо у костра перед логовом',calm());
killPlayer(1);check('встал у очага',waitFor(()=>P.state==='move'&&!G.trans,500));
check('после возрождения здоров',calm());
stillShot('props-lookout-fire');
const roof=G.props.find(p=>p.id==='wild-deck5'),l=ledge(roof.id);
const ladder=LADDERS.find(q=>q.deck===l.id),lamp=G.props.find(p=>p.k==='lamp'&&Math.abs(p.x-l.x0)<50);
const pack=G.foes.filter(f=>f.type==='warg'&&f.x>fire.x&&f.x<4550);
const onTop=G.props.filter(p=>p.on===l.h&&p.x>l.x0&&p.x<l.x1);
const raven=RAVENS.find(r=>r.perch===roof);
const loot=()=>G.chests.map(c=>[c.id,c.x,c.h]).join();
const before=loot();
check('два белых, один бурый',pack.length===3&&pack.filter(f=>f.k>1).length===2&&pack.some(f=>f.look==='brown'));
check('дозор со светильником и вороном',onTop.length===3&&raven&&lamp&&ladder.h1===l.h);
check('сундуков четыре',G.chests.length===4);
G.cam.x=roof.x;G.cam.h=45;G.prompt=null;stillShot('props-lookout-pack');
G.foes=[];G.god=true;
for(const d of [1,-1]){
  hereAt(ladder.x-d*32);
  stride(ladder.x);
  stillShot('props-lookout-start'+d);
  check('огонь на стойке',lamp.lit&&Math.abs(lamp.propLight?.x-lamp.x-lamp.dir*13)<1&&
    Math.abs(lamp.propLight.y-lamp.y+46)<1);
  use('подняться');
  check('середина пути',waitFor(()=>-P.y>l.h*.55));
  stillShot('props-lookout-stair'+d);
  check('вышел на настил',waitFor(()=>P.state==='move'&&Math.abs(P.y+l.h)<1));
  stride(l.x1-26);stillShot('props-lookout-end'+d);
  I.press('jump');testStep(2);I.release('jump');
  check('прыжок на настиле',P.air&&waitFor(()=>!P.air)&&Math.abs(P.y+l.h)<1);
  stride(ladder.x);use('спуститься');
  check('спустился',waitFor(()=>P.state==='move'&&Math.abs(P.y-ground(P.x))<2));
}
hereAt(roof.x,l.h);
I.kr=true;testStep(10);
check('под весом героя',!P.air&&P.y===-l.h);
smash(roof,1,1.3);
for(let i=1;i<=95;i++){
  if(i===14)I.kr=false;
  testStep();
  if([1,9,17,25,48,95].includes(i))stillShot('props-lookout-fall'+i);
}
check('падение на тропу',!P.air&&Math.abs(P.y-ground(P.x))<2&&ladder.off&&!ledge(l.id));
check('поклажа упала',onTop.every(p=>p.s==='gone'&&Math.abs(p.y-ground(p.x))<2));
check('остальные сундуки на месте',loot()===before);
check('птица взлетела',raven.gone||raven.s==='fly');
hereAt(ladder.x);
check('лестница исчезла',!G.prompt?.s.includes('Подняться'));
