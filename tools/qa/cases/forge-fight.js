/* Сурта ранит только «Зимний клык»: ни сталь, ни взрыв, ни отрава его не берут. На переломе полоса
   разбивается о плиты, и дальше он бьётся чистым огнём. Отлитый конь сбивает хозяина один раз;
   во вторую попытку Сурт поднимает огонь без помех. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace("forge",2922);G.roam=true;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter','moon');P.st=maxSt();P.hp=P.chip=maxHp();
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
const still=x=>{f.x=x;f.y=ground(x);f.face=-1;f.begin('recover',30);hereAt(x-46);P.face=1;P.st=maxSt();P.inv=99;};
still(3276);
let hp=f.hp;
press('light');testStep(60);
check('сталь не берёт',f.hp===hp);
northWound(f,222);elHurt(f,333);check('взрыв или отрава не заменят меч',f.hp===hp);
wield('winter');still(3276);press('light');testStep(60);
check('клык ранит',f.hp<hp);
check('ростом с рыцаря',f.tall<=62&&f.r<=16);

/* перелом без коня */
still(3276);f.begin('move',1);f.nextPhase();
check('ревёт',f.state==='change'&&!f.snapped);
for(const [i,n] of [20,26,10,18,24,24].entries()){testStep(n);stillShot('forge-half-'+i);}
check('полоса разбита, горит огонь',f.snapped&&waitFor(()=>f.state==='move'&&f.flame>0,120));
const keys=new Set();for(let i=0;i<300;i++)keys.add(duelPick(f,DUEL.surt,40+i%260));
check('новые приёмы',!['chop','sweep','drag','forge','dip'].some(k=>keys.has(k))&&['cutA','wheel','crown','reap'].every(k=>keys.has(k)));

/* конь приходит один раз */
G.taken.slagCast=1;G.taken['tale-forge']=1;s.once.foal=false;
const again=()=>{f.phase=1;f.snapped=false;f.b1=f.burst=f.crowned=f.stumbled=false;f.temp=.4;f.flame=f.brand=0;f.begin('move',1);f.nextPhase();};
still(3276);again();const start=f.hp;
check('конь сбил хозяина',waitFor(()=>f.state==='kneel',150)&&s.once.foal&&f.hp===start);
for(let i=0;i<4;i++){testStep(9);stillShot('forge-ally-'+i);}
check('пронёсся и ушёл',waitFor(()=>!s.runFoal,200));
still(3276);again();
check('вторая попытка без коня',waitFor(()=>f.state==='move',200)&&!s.runFoal&&f.snapped);
