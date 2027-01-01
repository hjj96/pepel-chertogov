G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

const k=G.foes.find(f=>f.boss);
function tap(key){I.press(key);I.release(key);}
hereAt(FOGX-38);
check('сам король',k instanceof RuneKing&&!KF.k&&!KF.on&&k.state==='back');
use("Войти");check("вошёл",waitFor(()=>G.inBoss));

G.god=true;
testStep(80);drawFrame(.045);
check("ждёт",waitFor(()=>k.state==='idle'&&k.aware,390));
const book={
 sword:[KRA.cutA,.639],spear:[KRA.thrust,.72],maul:[KRA.slam,1.02],
 road:[KRA.wave,.71],bow:[KRA.bow,.57],need:[KRA.chain,.68],
 ice:[KRA.stance,.76],hail:[KRA.hail,.78],seed:[KRA.sow,.64],
 ward:[KRA.ward,.49],dawn:[null,2.4]
};
for(const [type, [a,t]] of Object.entries(book)){
 clearKing();k.x=2712;k.face=-1;k.vx=0;k.phase=3;k.wr=k.stored=k.queue=null;k.plan=[];
 k.fade=1;k.t=0;k.lift=0;k.g=k.gTo=0;k.arm=null;k.returning=false;k.first3=false;
 hereAt(2561);k.write({k:type,plan:a?[a]:[]});
 check('руна '+type,waitFor(()=>k.state==='write'&&k.wr?.u>.77,67));
 stillShot('throne-pen-'+type);
 check('свет '+type,Number.isFinite(k.hx+k.hy+k.gz)&&k.hand?.every(Number.isFinite));
 check('форма '+type,waitFor(()=>k.state===(a?'atk':'soar')&&k.t>=t,280));
 stillShot('throne-form-'+type);
 if(type==='hail'){
   check("копьё ушло вверх",k.arm===null&&KFX.arr.some(q=>q.up));
   check("льдины",waitFor(()=>KFX.hail.length>=5,90));stillShot("throne-rain");
   testStep(155);
   check('последняя льдина',KFX.hail.some(q=>q.big>1.3));
 }else check('оружие '+type,k.arm===KRN[type].arm);
 if(type==='dawn')check("столпы без Кари",KFX.pil.length>0&&!k.aid);
}
check("прочитаны все одиннадцать",Object.keys(k.reads).length===11);
