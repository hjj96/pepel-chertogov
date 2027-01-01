// От воды до тумана. Голоса, которые можно услышать и потом прочитать на бирке.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
G.fires.fill(true);
await testPlace("ford",737);
const T=G.taken,s=northR(),rim=W.jamb.ford;
G.foes=[];G.bossDead=G.inBoss=false;G.passK=1;
G.known.ford=1;G.walk.ford=[0,1480];
for(const x of [695,721,722,725,738,750,752,753,772]){
  hereAt(x);
  const mark=x<722?'Отдохнуть':x<753?'зарубки':'туман';
  check('подсказка '+x+' · '+G.prompt?.s,G.prompt?.s.includes(mark));
}
hereAt(737);use("зарубки");testStep(80);
check("щит ещё пуст",!T.fordHeld&&!fordWitnesses().length&&s.legend.includes('на левом'));
for(let i=1;i<=10;i++){
  const q=s.battle={active:true,n:i,ford:true,rest:false};
  if(fordTally()!==i-1)throw Error('аванс за натиск '+i);
  q.rest=true;
  if(fordTally()!==i)throw Error('пропущен натиск '+i);
}
s.battle=null;
for(const k of Object.keys(REFUGE_FOLK).concat(['tumi','ranveig']))T['house-'+k]=1;
for(const a of GAOL_GUESTS)T['find-prison-'+a.id]=1;
for(const a of SPINDLES)T['find-web-'+a.n]=1;
T.saltWidow=1;T.silkSaved=3;T.freed=3;
T.fordHeld=1;T.fordLads=['una','egil','una','lost','raven'];
check("не называем запасных",fordWitnesses().join()==='una,egil,raven');
hereAt(729);P.face=1;
press('light');
check('удар по подвесному щиту',waitFor(()=>fordHeard('una'),52));
let prev=0,max=0;
for(let i=0;i<123;i++){
  const q=fordSwing(s),r=Math.hypot(q.x-rim.x,q.y-rim.y);
  if(Math.abs(r-17)>.72||Math.abs(q.a-prev)>.135)throw Error('рывок '+i+' '+q.a);
  max=Math.max(max,Math.abs(q.a));
  if([1,7,22,44,121].includes(i))stillShot('ford-shield-'+i);
  prev=q.a;testStep();
}
check("размах и покой",max>.32&&prev===0);
hereAt(739);
for(const key of ['egil','raven','una']){
  use('Послушать');testStep(48);
  check(key,fordHeard(key)&&s.legend.includes(FORD_ROLL[key][0]));
}
check('ответ рога',s.chorus>0);
const dict=fordTokens();
const foe=chMarks('ford').find(m=>m.s==='foe');
check("метка башни под шнуром бирок",foe&&foe.y-CHSIGN.foe.h>=Math.max(...dict.map(q=>q.v))+12);
check("по знаку башни нельзя выбрать союзника",!fordTap(foe.x,foe.y-CHSIGN.foe.h/2));
check('всем по реплике',dict.length===19&&dict.every(q=>!!FORD_ECHO[q.id]));
T.fordLads=dict.map(q=>q.id);
for(const q of dict.filter(q=>!fordHeard(q.id))){
  use('Послушать');testStep(35);
  check('в строю '+q.name,fordHeard(q.id));
}
check('запись',dict.every(q=>readSave(null,ROAM_KEY).taken['witness-'+q.id]));
hereAt(777);check("беспрепятственный вход",G.prompt.s.includes('туман'));
for(const q of dict){
  const u=fordTap(q.u,q.v);
  check(q.id+' на бирке',u?.target?.label.includes(FORD_ECHO[q.id]));
}
northChartTap('ford',740,0,chPlace('ford',740,0));
check('точка ведёт к щиту',CHART.selected?.x===740);
hereAt(696);stillShot('ford-shield-return');
Object.defineProperty($id("chart").parentElement,'clientWidth',{value:850,configurable:true});
showChart('ford');drawChart(.05);__save($id('chart'),'ford-voices');
