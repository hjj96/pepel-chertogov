await testPlace("delta",2660);
const s=northR();
for(const [i,v] of s.decoys.entries()){
  const x=v.x,d=i===0?-1:1;
  G.foes=[v.singer];
  hereAt(x+d*43);P.face=-d;drawFrame(.045);
  G.foes=[];s.legendT=0;
  check('голос сейдконы',waitFor(()=>v.voice>0&&v.voice<2.77,210));stillShot('moss-bait'+i);
  check('последняя нота',waitFor(()=>v.voice<.93,130));stillShot('moss-mask'+i);
  check('огонёк показал лицо',v.cv&&v.voice>.8);
  hereAt(x+d*7);
  check('в ловушке',waitFor(()=>v.out,60));
  const f=G.foes.find(f=>f.type==='wisp');
  check('вылетел из поленьев',f&&Math.abs(f.x-x)<2&&Math.abs(f.y+v.h+15)<3&&f.cool>1.5);
  check('имя не закрывает шлем',f.noname);stillShot('moss-rush'+i);
  testStep(22);stillShot('moss-risen'+i);
  check('истинный огонёк',!f.noname&&f.y< -31&&f.vx*d<0&&f.state==='chase');
  G.foes=[];hereAt(2678);
}
check('оба голоса стихли',G.taken.snuff0&&G.taken.snuff1);
