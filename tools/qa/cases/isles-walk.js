G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
G.roam=true;G.god=false;
await testPlace("isles",AERIE.west);
const s=northR();
for(let i=0;i<2;i++){
  const x=i?AERIE.east:AERIE.west;
  hereAt(x);use('К Стрижиной почте');
  check('почта в свободной игре',waitFor(()=>!s.skiff&&P.state==='move'&&!P.air,400)&&P.y===-AERIE.loft);
  check('прогулка не закрывает сказание',!G.taken['tale-isles']);
  stride(AERIE.keeper+4);stillShot('isles-walk-'+i);
  check('Вигдис у двери',G.prompt?.s==='Вигдис');
  stride(AERIE.docks[1-i]);use(i?'западный':'колоколу');
  check('вернулся на землю',waitFor(()=>!s.skiff&&P.state==='move'&&!P.air,400)&&Math.abs(P.y-ground(P.x))<.5);
  check('в пути цел и невредим',P.hp===maxHp()&&!s.fell);
}
check('восточный звон',G.taken.skyCall);
