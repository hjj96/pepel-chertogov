/* Штифт рвётся от взмаха к Тюремщику. Перекат и обратный
   взмах не подменяют удар по цепи. */
await testPlace('prison',2218,'move',-GAOL.D);
G.taken.jump=G.taken.parry=1;
const f=G.foes.find(v=>v.saga==='jailer'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();testStep(96);
function cast(d){
  I.clear();s.bolts=[];f.begin('recover',3);
  Object.assign(f,{x:2218-d*81,y:-GAOL.D,face:d,beat:d>0?0:3,phase:d>0?1:2});
  hereAt(f.x+d*162,GAOL.D);P.face=-d;P.hp=P.chip=maxHp();P.inv=0;P.st=maxSt();f.begin('move',1);duelGo(f,d>0?'shackle':'cast');
  check('Готовит кандалы',waitFor(()=>f.state==='wind'&&f.anim>.86,100));drawFrame(.016);
}
for(const d of [1,-1]){
  cast(d);
  check('Рыцарь пойман',waitFor(()=>s.rope===f&&s.snare>2,90)&&P.hp<maxHp());
  check('Успел поднять меч',waitFor(()=>P.state==='move'&&s.snare<1.92,90)&&s.snare>1.3);
  stillShot('pin-'+d);
  const [x,y]=ironsPin(f);
  smite(x-8,x+8,y-6,y+6,-d,1,null,{soft:1});
  smite(x-8,x+8,y-6,y+6,d,1,null);
  smite(P.x-4,P.x+4,P.y-40,P.y,d,1,null);
  check('Штифт цел',s.rope===f);
  press('light');
  check('Выбили звено',waitFor(()=>!s.rope,22)&&!s.snare&&f.state==='hurt'&&f.duelT-f.linkLostAt<.03);
  stillShot('pin-break-'+d);
  testStep(11);stillShot('pin-recoil-'+d);
  testStep(14);stillShot('pin-glare-'+d);testStep(28);
  cast(d);
  hereAt(f.x-d*67,GAOL.D);
  check('Нет броска сквозь себя',waitFor(()=>s.bolts.some(b=>b.kind==='shackle'&&b.vx*d>0),24));
  testStep(29);
  check('Не зацепил за спиной',!s.snare&&P.hp===maxHp());
}
