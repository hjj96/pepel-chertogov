/* Разогналась мимо рыцаря — села на мель у берега. На открытом месте
   или после удачного тарана Мертвовод не теряет управление. */
await testPlace('barrows',5400);
const f=G.foes.find(v=>v.saga==='ferryman'),s=northR();
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();G.taken.jump=1;
function sail(d,gap,dist=146,phase=1,key='ram'){
  const x=(d>0?ARENA.x1:ARENA.x0)-gap*d;
  duelClear();f.begin('move',2);
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,phase,cd:9,surge:9,puff:0,poise:f.poiseMax});
  I.clear();hereAt(x+dist*d);P.face=-d;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;
  duelGo(f,key);f.wait=0;f.surge=9;
}
for(const d of [1,-1]){
  const phase=d===1?1:2;
  sail(d,330,146,phase);
  check('Таран',waitFor(()=>f.state==='wind'&&f.anim>.8));stillShot('keel-'+d);
  check('На разгоне',waitFor(()=>f.state==='attack',40));
  P.inv=3;
  check('Ладья врезалась в берег',waitFor(()=>f.state==='aground',90)&&
    f.x===(d>0?ARENA.x1:ARENA.x0)-d*FERRY_BANK&&f.feeling==='miss'&&P.hp===maxHp());
  const stamp=f.agroundAt;
  testStep(9);stillShot('shoal-'+d);
  testStep(14);stillShot('shoal-brace-'+d);
  check('Стоит на мели, открытая',f.state==='aground'&&f.dur>1.5);
  check('Не повторяет столкновение',waitFor(()=>f.state==='move',150)&&f.agroundAt===stamp);
  sail(d,330,146,phase);
  check('После попадания нет заминки',waitFor(()=>f.state==='recover'||f.state==='aground',180)&&f.state==='recover'&&P.hp<maxHp()&&f.agroundAt===stamp);
  check('Без разбега таран не выбирает',(()=>{const x=(d>0?ARENA.x1:ARENA.x0)-140*d;f.x=x;f.face=d;return !DUEL.ferryman.moves.ram.when(f);})());
}
const stamp=f.agroundAt;
sail(1,520,146);P.inv=3;
check('Вдали от берега промах без мели',waitFor(()=>f.state==='recover'||f.state==='aground',180)&&f.state==='recover'&&f.agroundAt===stamp);
/* Сел на мель — рыцарь добирает урон, пока весло не нащупало дно. */
sail(1,330);P.inv=3;waitFor(()=>f.state==='aground',220);P.inv=0;
hereAt(f.x-70);P.face=1;const hp=f.hp;press('light');
check('На мели ладью рубят',waitFor(()=>f.hp<hp,40));
sail(-1,310,200,2,'toll');
check('Колоколу некому ответить',waitFor(()=>f.state==='attack'&&f.anim>.5,160)&&f.emptyBellAt>0&&!s.bones.length);
stillShot('shoal-silence');
