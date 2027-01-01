// Последний привал между сломанным стволом и сигнальной паутиной.
await testPlace('wild',88);
const f=northFires('wild').at(-1),start=LANDS.web.exits.find(e=>e.to==='wild'),end=LAND.exits.find(e=>e.to==='web');
G.fires[f.i]=true;G.god=false;
const safe=()=>{
  testStep(190);
  return P.hp===maxHp()&&!P.held&&P.state==='move'&&!northR().snare&&!G.foes.some(o=>o.aware&&!o.dead&&Math.abs(o.x-P.x)<160);
};
warp(f.i);await travelTo('wild');
check('тихо у костра после перехода',safe()&&Math.abs(P.x-f.x-SEAT)<3);
stillShot('props-wild-arrival');
killPlayer(1);check('встал у очага',waitFor(()=>P.state==='move'&&!G.trans,500));
check('после возрождения здоров',safe()&&Math.abs(P.x-f.x-SEAT)<3);
const entrance=start.at+start.face*start.walk;
hereAt(entrance);
check('тихо при возвращении из Лога',safe());
stillShot('props-wild-trail');
const thread=northR().webs[0],trap=G.traps.at(-1);
hereAt(thread.x);testStep(6);
check('паук откликнулся на нить',thread.rang&&G.foes.some(o=>o.aware&&o.home>thread.x));
G.foes=[];hereAt(entrance);testStep(90);
for(const [x,dir] of [[trap.x,-1],[thread.x,-1]]){
  stride(x-dir*35);P.face=dir;press('light');testStep(56);
}
check('путь назад открыт',trap.s==='shut'&&thread.cut&&!P.held);
stride(f.x);stillShot('props-wild-hearth');
stride(end.x);check('тропа туда',exitAt()===end);
stride(f.x);check('тропа обратно',G.prompt?.x===f.x&&!P.held&&!P.air);
