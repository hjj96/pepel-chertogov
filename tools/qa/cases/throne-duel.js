G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

G.god=true;const k=G.foes.find(f=>f.boss);
function tap(key){I.press(key);I.release(key);}
hereAt(FOGX-38);
check('сам король',k instanceof RuneKing&&!KF.k&&!KF.on&&k.state==='back');
use("Войти");check("вошёл",waitFor(()=>G.inBoss));

const snap=(n)=>stillShot('throne-'+n);
testStep(33);snap('turn');
check("пробуждение",waitFor(()=>k.state==='wake'));testStep(105);snap('halo');
check("король пишет",waitFor(()=>k.wr&&k.wr.u>.6&&k.state==='write',440));
snap('first-rune');console.log(k.x,P.x);
check('первая руна меча',k.wr.k==='sword');
check('лезвие',waitFor(()=>k.state==='atk'&&k.t>.51));
snap('drawsword');testStep(8);snap('cutsword');
// После снимка до конца тройного удара остаётся 0,35 + 0,8 + 1,7 × 0,97 с.
// Замах может задержаться на 0,52 с, отдых до 1,15 с, затем 67% от 0,76 с.
// При 60 Гц это до 299 тактов и ещё пять на округление при смене фаз.
check("копьё",waitFor(()=>k.rule===2&&k.wr?.k==='spear'&&k.wr.u>.67,304));snap('writespear');
check("выпад",waitFor(()=>k.state==='atk'&&k.t>.74));snap('spear');
check('молот',waitFor(()=>k.wr?.k==='maul'&&k.wr.u>.74,280));snap('writemaul');
check('замах',waitFor(()=>k.state==='atk'&&k.t>.89));snap('maul');testStep(18);snap('slam');
check('серп',waitFor(()=>k.wr?.k==='road'&&k.wr.u>.78,280));snap('writewave');
check('волна',waitFor(()=>KFX.wave.length>0,260));testStep(11);snap('crescent');
check('вернулся',waitFor(()=>k.state==='idle'));
check('сцена ночи не запущена',!G.fall&&!KF.on&&!KF.over&&!KF.k);
