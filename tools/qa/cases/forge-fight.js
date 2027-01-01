G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",2922);G.roam=true;P.inv=0;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter','moon');P.st=maxSt();P.hp=P.chip=maxHp();
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
f.x=3276;f.face=-1;
f.begin('move',2);f.cd=20;hereAt(3227);
const hp=f.hp;
press('light');testStep(63);
check('сталь не берёт',f.hp===hp);wield('winter');
northWound(f,222);elHurt(f,333);check('взрыв или отравление не заменят меч',f.hp===hp);
hereAt(f.x-161);f.cd=20;
for(const p of [ARENA.x0,ARENA.x1,3300]){
  s.marks=[];f.targetX=p;surtCrown(f);
  check('нет сдвоенных столбов '+p,s.marks.every((m,i,a)=>m.x>=ARENA.x0+17&&m.x<=ARENA.x1-17&&(!i||m.x-a[i-1].x>65)));
}
f.targetX=P.x;s.marks=[];
I.press('heavy');testStep(32);surtCrown(f);testStep(29);check('заряжен',P.charge>.54);I.release('heavy');
for(let i=0;i<7;i++){testStep(9);stillShot('forge-cinders-'+i);}
check('волна гасит жерла',s.stopped>=2&&f.hp<hp);
testStep(103);hereAt(f.x-171);P.st=maxSt();f.cd=15;
const before=s.stopped;I.press('heavy');testStep(61);surtFire(f,-1,true);I.release('heavy');
check('волна гасит огонь',waitFor(()=>s.stopped>before,90));testStep(139);
f.targetX=P.x;surtCrown(f);testStep(63);stillShot('forge-column');
testStep(127);s.marks=[];s.bolts=[];
G.taken.slagCast=1;G.taken['tale-forge']=1;
f.x=3326;hereAt(f.x-134);f.nextPhase();const start=f.hp;
for(const [i,n] of [19,26,19,12,11,12,10,9,17,18,23].entries()){
  testStep(n);stillShot('forge-ally-'+i);
}
check('конёк сбил хозяина',f.crowned&&f.stumbled&&s.once.foal&&f.state==='kneel'&&f.hp===start);
testStep(55);check('пронёсся и ушёл',!s.runFoal);
f.phase=1;f.crowned=false;f.stumbled=false;f.nextPhase();
testStep(80);stillShot('forge-twin-crown');
check('вторая попытка без коня',!s.runFoal&&!f.stumbled&&s.bolts.filter(b=>b.slag).length===2);
