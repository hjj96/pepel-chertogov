// Подставляем под град льдину, на которой стоит охотница. В первой половине стрелы наст не пробьют,
// во второй одна тяжёлая колет голубой лёд — и хозяйка проваливается сама.
for(let i=0;i<5;i++)G.taken['mask'+i]=1;
G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;
await testPlace('pass',6213);
const s=northR(),f=G.foes.find(v=>v.saga==='skadi');
use('туман');check('Угодья',waitFor(()=>G.inBoss&&f.state==='move',390));
G.foes=[f];G.god=false;
function bait(x,phase){
  duelClear();s.marks=[];s.bolts=[];
  Object.assign(f,{x:x-120,y:ground(x),phase,poise:60,cd:9,surge:9,melt:0,prowl:null,face:1});
  hereAt(x);P.inv=0;P.hp=P.chip=maxHp();
  f.begin('move',1);duelGo(f,'cast');f.surge=9;f.wait=f.wait0=0;
  check('Град',f.action==='cast'&&waitFor(()=>s.marks.some(m=>m.hail),130));
  const rain=s.marks.filter(m=>m.hail),over=rain.reduce((a,m)=>Math.abs(m.x-x)<Math.abs(a.x-x)?m:a);
  check('Стрел '+(phase+3),rain.length===phase+3);
  // охотница сама выехала на льдину, рыцарь отошёл
  f.begin('recover',99);f.action='rise';f.x=x-18;f.y=ground(f.x);hereAt(x+(phase===1?85:88));
  return {rain,over};
}
const q=s.ice.find(v=>v.x===6400);
const cold=bait(q.x,1);
check('Первые стрелы не расколют наст',cold.rain.every(m=>!m.floe));
testStep(92);check('Лёд цел',!q.t&&cold.rain.every(m=>m.done));
const hot=bait(q.x,2),hp=f.hp;
check('Только одна стрела пробьёт лёд',hot.over.floe===q&&hot.rain.filter(m=>m.floe).length===1);
testStep(21);stillShot('hail-mark');
testStep(23);stillShot('hail-red');
check('Сначала трещина',!q.t&&waitFor(()=>q.t>0,60)&&hot.over.done);
testStep(12);stillShot('hail-warning');
check('Успел отойти',q.t<.63&&f.hp===hp);
check('Скади попалась',waitFor(()=>f.floeAt,35)&&f.hp===hp-112&&f.state==='kneel');
testStep(7);stillShot('hail-duck');
testStep(17);stillShot('hail-look');
check('Один взрыв на залп',f.hp===hp-112);
const last=bait(6640,2);
check('Вторая льдина',waitFor(()=>last.over.floe?.t,90));
const life=P.hp;f.hurt({dmg:1e4});testStep(52);
check('После победы лёд не взрывается',!last.over.floe.t&&f.dead&&P.hp===life);
