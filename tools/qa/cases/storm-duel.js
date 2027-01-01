G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.fires.fill(true);
G.lv={hp:7,st:5,str:4};
await testPlace("storm",2593);G.god=true;P.inv=0;P.hp=P.chip=maxHp();
const s=northR(),f=G.foes.find(q=>q.boss);G.foes=[f];testStep(16);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
let a=0,prev='',last=0;
for(let j=0;j<800&&!f.dead;j++){
  const m=s.marks.find(m=>!m.done&&Math.abs(m.x-P.x)<m.r+6);
  if(m&&P.state==='move'&&m.delay-m.t<.34&&P.st>20)I.press('jump'),I.release('jump');
  if(m&&P.air&&P.state==='jump'&&m.delay-m.t<.14)I.press('light'),I.release('light');
  testStep();
  if(j%6===0)drawFrame(.035);
  const state=f.action+'-'+f.state;
  if((state!==prev&&f.anim>.29)||f.reboundUntil>G.ft&&G.ft-last>.43){
    stillShot('storm-duel-'+a);
    console.log(a++,state,f.phase,rn(P.x),rn(f.x),f.face,f.hp);last=G.ft;
    prev=state;
  }
}
check('гром попал во всадника',f.hp<f.hpMax&&f.reboundUntil>0);
