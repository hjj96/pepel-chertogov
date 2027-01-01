// За миской из ледника следует тихая концовка за ужином.
G.taken.jump=G.taken.parry=G.taken['guide-burrow']=1;
const T=G.taken,{A,B,C:low}=LARDER;
await testPlace("burrow",3082,"move",-low);
G.foes=[];G.bossDead=G.inBoss=false;G.passK=1;
const s=northR();
hereAt(3083,low);
use('ужину');testStep(42);
check('без встречи кот спит под крышкой',s.mews==null&&s.clatter>=0&&!T.dinnerPaw);
hereAt(361,B);use('крышку');testStep(200);
check('ледник',northTaleDone('burrow'));
hereAt(3081,low);P.face=1;
stillShot('latch-closed');
press('light');
check('звон при ударе клинка',waitFor(()=>s.mews!=null,64));
let high=0,last;
for(let i=0;i<148;i++){
  const p=galleyPan(s);
  high=Math.max(high,Math.abs(p.a));
  const hinge=W.jamb.pan;
  const r=Math.hypot(p.x-hinge.x,p.y-hinge.y);
  if(Math.abs(r-27)>.72||last!=null&&Math.abs(last-p.a)>.105)throw Error('разрыв рукояти '+i+' '+r);
  if([0,5,21,32,49,71,147].includes(i)){s.legendT=0;stillShot('latch-'+i);}
  last=p.a;testStep();
}
check('маятник вернулся под ось',last===0&&high>.29);
hereAt(3031,low);use('Погладить');testStep(169);s.legendT=0;stillShot('latch-pet');
check('пирога ещё нет',!T.dinnerPaw&&s.mews>0);
for(const k of Object.keys(LARDER_FARE))T['dish-'+k]=1;
hereAt(2821,low);use('Испечь');testStep(72);
check('пирог в печи',T.plumSupper);
hereAt(3031,low);P.face=1;use('Поделиться');
check('отпечаток лапы',T.dinnerPaw);
const saved=readSave(null,G.roam?ROAM_KEY:KEY);
check('угощение сохранилось',saved?.taken.dinnerPaw&&saved.taken.plumSupper);
for(let i=0;i<8;i++){s.legendT=0;stillShot('treat-'+i);testStep(15);}
hereAt(3077,low);s.legendT=0;stillShot('treat-late');
check('к двери',larderSelect(377,55)?.target?.x===SUPPER_PLATE);
check('к столу',larderSelect(358,48)?.target?.x===2821);
hereAt(361,B);check('кот снова дома',s.mews==null);
hereAt(3085,low);use('позвонить');testStep(90);hereAt(3031,low);use('Погладить');
testStep(168);
hereAt(3107,low);check('туман доступен',G.prompt?.s.includes('туман'));
for(const r of ROOMS)T['r.'+r.id]=1;
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
showChart('burrow');drawChart(.05);__save($id('chart'),'burrow-paw');
