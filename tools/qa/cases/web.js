await testPlace("web",170);
const s=northR(),T=G.taken,foes=G.foes;
G.foes=[];T.jump=T.parry=1;G.banner=null;
for(const a of SPINDLES){
  const o=northPrizes('web').find(v=>v.x===a.x);
  hereAt(a.x-15,o.h);stillShot('web-pod'+a.n);
  if(a.n===2){hereAt(a.x-34,o.h);press('light');testStep(32);}
  else use('разрезать');
  check('освободить '+a.name,silkHome(a));
  testStep(19);stillShot('web-free'+a.n);
  testStep(48);stillShot('web-out'+a.n);testStep(114);
  hereAt(a.home-23);testStep(23);stillShot('web-camp'+a.n);
  use(a.name);clickText(a.take);
  check('помощь '+a.name,G.mode==='play'&&(a.gift?T['bundle-'+a.id]:s.once['bundle-'+a.id]));
  use(a.name);clickText(a.n===3?'колодец':'остальные');
  check('метка',northPin().x===({0:2356,2:3100,3:1912})[a.n]);
}
check('трое спасены',T.silkSaved===3);
hereAt(1898);use('перебрать');check('песня',T['tale-web']);testStep(22);stillShot('web-harp');
showChart('web');__save(CHART.cv,'web-folk');
check('те, кто выжил',CHART.marks.filter(a=>a.s==='roof').length===3);
