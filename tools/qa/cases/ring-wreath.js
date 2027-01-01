G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

hereAt(A.horn-23);use('Трубить');clickText("Дружина");
const b=s.battle;
check('край зоны рога',waitFor(()=>b.inside&&P.state==='move'&&P.x>=300,238));
I.kl=true;testStep(56);I.kl=false;check("не выйти из круга",P.x>=A.stops[0]+14&&a.shut===1);
let scratched=false;
for(let i=0;i<1800;i++){
  if(b.n===1&&!scratched){
    P.hp-=11;testStep(3);P.hp=maxHp();scratched=true;
  }
  for(const f of G.foes)if(!f.dead){
    f.hurt({w:4,heavy:true,crit:true,dmg:9999,poise:999,dir:1,over:true});
  }
  testStep();
  if(b.n===1&&b.rest&&b.next<4.2)break;
}
check('лечение не стирает рану',b.n===1&&b.rest&&b.slain===3&&!b.clear&&!T.cleanRing);
use('Передышка');check('бой стоит',G.mode==='saga');const t=b.next;testStep(76);check("время для выбора",t===b.next);
clickText('Продолжить');check("вторая волна",waitFor(()=>b.n===2&&!!b.entry,95));
hereAt(A.bell-53);check("два врага",waitFor(()=>G.foes.filter(f=>!f.dead).length>=2,240));
for(const [i,f] of G.foes.filter(f=>!f.dead).entries())f.x=A.bell+25+31*i;
P.face=1;press("light");
check("удар в гонг",waitFor(()=>b.gong,35));stillShot("ring-chime");
check("удар сбил противника",G.foes.some(f=>!f.dead&&f.stunned?.()));
check("второго звона не будет",!cupHit(s,A.bell-15,A.bell+15,-42,0));
for(let i=0;i<1200;i++){
  for(const f of G.foes)if(!f.dead)f.hurt({w:4,heavy:true,crit:true,dmg:9999,poise:999,dir:1,over:true});
  testStep();if(b.n===2&&b.rest&&b.next<4.3)break;
}
check("вторая без раны",b.rest&&T.cleanRing&&b.clear===1);
use('Передышка');const sum=G.embers;clickText("Уйти с добычей");testStep(143);
check("заработанное сохранилось",G.embers>=sum&&sum>0&&T.ringBest===2&&!b.active&&b.retired&&!a.shut&&!T.ringRuns&&!northOre());
stride(A.wreath-16);use("Поклониться");testStep(61);check('рыцарь поклонился',P.act==='heroBow');stillShot('ring-wreath');
check('распрямился',waitFor(()=>P.state==='move'));
check("отдали венок",T['tale-ring']);
stride(A.hatch);use("Спуститься");
check("спустился",waitFor(()=>P.y===A.depth&&P.state==='move'));
stride(A.plaque+12);use("Осмотреть");stride(A.elder-18);use("Хальв");
const k='shield:clapper';check("щит от судьи",hasWear(k));
use("Хальв");check("в единственном числе",BAG.gear.shield.filter(q=>q==='clapper').length===1);
const oldGuard=MOD.guard,oldParry=MOD.parry;dress(k);testStep(62);
check("свойства",wears(k)&&Math.abs(MOD.guard-oldGuard+.2)<1e-4&&Math.abs(MOD.parry-oldParry-.035)<1e-4);
stride(A.elder-58);I.press("block");testStep(35);stillShot("ring-clapper");I.release("block");testStep(30);
stride(A.hatch);use("Подняться");check("вверх",waitFor(()=>P.y===0&&P.state==='move'));
stride(A.horn);use("Трубить");clickText("Испытание");
check("начал заново",waitFor(()=>s.battle.n===1,350)&&s.battle!==b&&!s.battle.slain&&T.ringBest===2);
