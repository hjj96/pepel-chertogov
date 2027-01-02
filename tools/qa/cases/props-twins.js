// Ночью герои меняются сторонами ещё до первого взмаха.
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
for(const day of [0,1]){
  G.won.twins=false;G.taken['tale-twins']=day;
  await testPlace('twins',486);
  const s=northR();
  use('туман');check('заря '+day,waitFor(()=>G.inBoss&&s.pair?.every(f=>f.state==='wake'),330));
  const urns=G.props.filter(p=>p.k==='hourUrn');
  const lead=s.pair.find(f=>f.saga===s.leader),mate=s.pair.find(f=>f!==lead);
  check('право на первый удар',lead.saga===(day?'mani':'sol')&&lead.x<LAND.axis);
  check('видны обе чаши',urns.length===2&&urns.every(p=>s.pair.every(f=>Math.abs(p.x-f.x)>80)));
  const x=G.cam.x;G.cam.x=LAND.axis;
  stillShot('props-twins-wake-'+day);G.cam.x=x;
  check('начинают вместе',waitFor(()=>s.pair.every(f=>f.state==='move'),330));testStep();
  /* первым замахивается тот, чьё сейчас время: герой рядом с обоими */
  hereAt((lead.x+mate.x)/2);
  check('первый удар ведущего',waitFor(()=>s.pair.some(f=>f.state==='wind'),240)&&s.pair.find(f=>f.state==='wind')===lead);
}
