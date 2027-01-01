/* У самого берега перепрыгиваем киль. На открытом месте или
   после удачного тарана Мертвовод не теряет управление. */
await testPlace('barrows',5400);
const f=G.foes.find(v=>v.saga==='ferryman'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();G.taken.jump=1;
function sail(d,gap,dist=146,beat=0){
  const x=(d>0?ARENA.x1:ARENA.x0)-gap*d;
  f.begin('move',2);f.cd=2;
  Object.assign(f,{x,y:ground(x),face:d,beat,aware:true,phase:d===1?1:2});
  I.clear();hereAt(x+dist*d);P.face=-d;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  f.pick();
}
for(const d of [1,-1]){
  sail(d,330);
  check('Таран',f.action==='rush'&&waitFor(()=>f.anim>.8));stillShot('keel-'+d);
  check('На разгоне',waitFor(()=>f.state==='attack',30));
  I.kl=d>0;I.kr=d<0;I.press('jump');testStep(2);I.release('jump');
  check('Перепрыгнули киль',waitFor(()=>f.rammed,50)&&!f.ramHit&&P.hp===maxHp());
  I.clear();
  check('Ладья врезалась в берег',waitFor(()=>f.duelT-f.agroundAt<.03,40)&&
    f.x===(d>0?ARENA.x1:ARENA.x0)-d*FERRY_BANK&&f.feeling==='miss');
  const stamp=f.agroundAt;
  testStep(9);stillShot('shoal-'+d);
  testStep(14);stillShot('shoal-brace-'+d);
  check('Не повторяет столкновение',waitFor(()=>f.state==='recover')&&f.agroundAt===stamp&&f.dur>.84&&P.hp===maxHp());
  check('Возвращается в строй',waitFor(()=>f.state==='move',80));
  sail(d,330);
  check('После попадания нет заминки',waitFor(()=>f.state==='recover',152)&&f.ramHit&&P.hp<maxHp()&&f.agroundAt===stamp&&f.dur<.6);
  sail(d,162,140,1);
  check('Вместо тарана без разбега волна',f.action==='shot');
}
const stamp=f.agroundAt;
sail(1,440,146);
P.inv=3;
check('Вдали от берега промах без мели',waitFor(()=>f.state==='recover',150)&&
  f.rammed&&!f.ramHit&&f.agroundAt===stamp&&f.dur<.6);
sail(-1,310,116,2);
check('Колоколу некому ответить',waitFor(()=>f.state==='recover',110)&&f.emptyBellAt>0&&f.dur>.84&&!s.bones.length);
stillShot('shoal-silence');
