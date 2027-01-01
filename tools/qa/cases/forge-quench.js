/* Уходящий в пол холод возвращается к раскрытой ладони Сурта.
   Повторяем издали и в пределах досягаемости самой волны. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.roam=true;G.god=false;await testPlace('forge',2922);
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');use('Войти');
check('Горнило',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
for(const [face,dist] of [[-1,304],[1,304],[-1,174]]){
  I.clear();s.marks=[];s.bolts=[];
  f.begin('recover',10);
  const x=3300-face*130;
  Object.assign(f,{x,y:ground(x),face,phase:face<0?1:2,beat:2});
  hereAt(x+face*dist);P.face=-face;P.st=maxSt();P.inv=0;
  const hp=f.hp,prev=f.quenchedAt;
  f.pick();
  check('Жерла не закрыть щитом',f.action==='cast'&&f.unblock);
  testStep(15);I.press('heavy');
  check('Заряд к началу извержения',waitFor(()=>s.marks.length>0,100)&&P.charge>.54);
  I.release('heavy');
  const row=s.marks.slice();
  check('Одного жерла мало',waitFor(()=>row.some(m=>m.cold),35)&&f.quenchedAt===prev);
  check('Второе жерло сковало руку',waitFor(()=>f.quenchedAt!==prev,25)&&
    row.filter(m=>m.cold).length===2&&f.state==='hurt');
  const at=f.quenchedAt;
  for(const [i,n] of [8,10,14,15].entries()){
    testStep(n);testShot('forge-quench-'+(dist<200?'near':face)+'-'+i);
  }
  check('Один рывок',f.state==='hurt'&&f.quenchedAt===at);
  check('Урон только в пределах волны',dist<200?f.hp<hp:f.hp===hp);
  check('Остальные жерла не погасли',row.some(m=>!m.safe)&&waitFor(()=>row.every(m=>m.done),86));
  check('Снова в бою',waitFor(()=>f.state==='move'||f.state==='wind',46));
  f.beat=4;f.pick();
  check('Вал огня не закрыть щитом',f.action==='shot'&&f.unblock);
}
