/* Возвращённая с прыжка первая молния гасит соседние метки ряда.
   Молнии вне ряда и проходящий под ними рыцарь живут по своим часам. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
await testPlace("storm",2593);G.god=false;P.inv=0;
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей вышел',waitFor(()=>G.inBoss&&f.state==='move'));
northWound(f,rn(f.hp*.56));check('Пеший',waitFor(()=>f.landed&&f.state==='move'));
const mid=(ARENA.x0+ARENA.x1)/2;
function strike(){
  hereAt(mid-24);P.st=maxSt();P.inv=0;
  Object.assign(f,{x:P.x+124,face:-1,phase:2,beat:0,poise:f.poiseMax});
  f.pick();
  const a=s.marks.filter(m=>m.chain);
  check('Три зубца',a.length===3&&a.every(q=>q.chain===a[0].chain)&&a.filter(m=>m.nextX).length===2);
  return a;
}
const old=strike(),hp=P.hp;
testStep(23);f.breakGuard();
check('Удар сорван на замахе',old.every(q=>q.done&&q.earth));
testStep(106);check('Рыцарь цел',hp===P.hp&&!s.marks.length);
const row=strike(),other=northOmen('storm',ARENA.x1-50,3,14,{src:f,dmg:2});
check('Замах',waitFor(()=>row[0].delay-row[0].t<.35,77));stillShot('storm-link');
press('jump');testStep(8);press('light');
check('Молния вернулась',waitFor(()=>s.bolts.some(q=>q.returned),22));
check('Разрыв',row[0].reflectedY!=null&&row.slice(1).every(q=>q.done&&q.earth)&&!other.done);
testStep(9);stillShot('storm-split');
check('Слышит щелчок',s.speech?.key==='ground');
testStep(41);stillShot('storm-answer');
check('Осталась чужая метка',!other.done&&s.marks.includes(other)&&P.hp===hp&&f.reboundUntil);
