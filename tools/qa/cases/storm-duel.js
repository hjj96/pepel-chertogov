/* Ответ грому. Бой идёт своим ходом, приёмы владыка выбирает сам, а рыцарь только ждёт молнию:
   прыгает навстречу и рубит её в воздухе. Рано или поздно гром возвращается к хозяину. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.fires.fill(true);
G.lv={hp:9,st:5,str:8};
await testPlace("storm",2593);G.god=true;P.inv=0;P.hp=P.chip=maxHp();
const s=northR(),f=G.foes.find(q=>q.boss);G.foes=[f];testStep(16);
use('Войти');check("хозяин",waitFor(()=>G.inBoss&&f.state==='move',520));
const seen=new Set();let bolts=0,old=null,wound=0;
for(let j=0;j<3600&&!wound;j++){
  const m=s.marks.filter(m=>m.kind==='storm'&&!m.done&&Math.abs(m.x-P.x)<m.r+9).sort((a,b)=>a.delay-a.t-b.delay+b.t)[0];
  if(m&&m!==old){old=m;bolts++;}
  if(m&&P.state==='move'&&!P.air&&m.delay-m.t<.34&&P.st>20)I.press('jump'),I.release('jump');
  if(m&&P.air&&P.state==='jump'&&m.delay-m.t<.14)I.press('light'),I.release('light');
  const hp=f.hp;testStep();
  if(j%6===0)drawFrame(.1);
  if(f.action)seen.add(f.action);
  if(f.hp<hp&&f.reboundUntil>G.ft)wound=hp-f.hp;
}
stillShot('storm-duel-answer');
console.log([...seen].join(' '),'· молний над рыцарем',bolts,'· рана',wound);
check('приёмы разные',seen.size>=4);
check('гром попал во всадника',wound>40&&f.hp<f.hpMax);
check('змей или всадник оглушён',['stun','hurt','kneel'].includes(f.state)||f.crashing>0);
