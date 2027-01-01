G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

const k=G.foes.find(f=>f.boss);
function tap(key){I.press(key);I.release(key);}
hereAt(FOGX-38);
check('сам король',k instanceof RuneKing&&!KF.k&&!KF.on&&k.state==='back');
use("Войти");check("вошёл",waitFor(()=>G.inBoss));

check("спина",k.state==='turn'&&G.met);
I.kr=true;
check("подойти",waitFor(()=>k.x-P.x<47,320));I.kr=false;
check("ждёт",waitFor(()=>k.state==='write'&&k.wr?.u>.14));
stillShot('throne-writing');tap("light");testStep(17);stillShot("throne-flakes");
check('руна сорвана',k.hp<k.hpMax&&k.breaks>0&&!k.wr&&k.state==='recoil');
check("отзвуки",KFX.shard.length>0&&k.witness>0);
check("герой цел",P.hp===maxHp()&&!G.god);
testStep(52);stillShot("throne-unwritten");
