G.taken.jump=G.taken.parry=1;
await testPlace("road",835);
function trial(onTime){
  G.foes=[];G.stop=G.slow=0;I.clear();P.st=maxSt();P.might=0;
  hereAt(835);P.guarded=P.rollT=P.ranT=9;
  const f=new Berserk(874,{hpMax:999,poiseMax:990,staMax:900});
  f.aware=true;f.update=()=>{};f.face=-1;G.foes=[f];
  press('light');
  if(!onTime)press('light');
  check('Кромка достала',waitFor(()=>f.hp<999,28));
  const hp=f.hp;
  check('Стоп-кадр',G.stop>.03&&G.stop<.068);
  if(onTime)press('light');
  check('Второй замах',waitFor(()=>P.state==='atk2',35));
  check('Момент нажатия',!!P.inStep===onTime);
  check('Попал',waitFor(()=>f.hp<hp,24));stillShot('tempo-'+onTime);
  return [P.st,f.sta,f.hp];
}
const [slow,plain,h]=trial(false),[fast,clean,k]=trial(true);
check('Вернул три единицы выносливости',Math.abs(fast-slow-3)<.01);
check('Нажим на стойку, урон тот же',clean>plain&&h===k);
G.foes=[];testStep(60);P.st=maxSt();I.clear();
press('light');testStep(8);press('light');
check('Пустой замах не даёт темп',waitFor(()=>P.state==='atk2',18)&&!P.inStep);
