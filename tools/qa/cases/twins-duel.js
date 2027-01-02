/* Дуга Соль и волна Мани: под огнём перекат, через лёд прыжок, «Парный шаг» за обе
   половины, чаши со знаками. Приёмы заказаны, распорядок пары стоит. */
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
await testPlace("twins",486);
const s=northR(),T=G.taken,S=G.foes.find(v=>v.saga==="sol"),M=G.foes.find(v=>v.saga==="mani");
use('туман');check('близнецы',waitFor(()=>G.inBoss&&S.state==='move'&&M.state==='move',415));
testStep();
const calm=()=>{Object.assign(s.duo,{rest:99,at:999,left:9,want:null,cue:null});for(const f of [S,M])f.cd=9;};
/* где стоят: рыцарь, заклинатель; второй ждёт поодаль */
function spell(f,hero,x){
  calm();const o=f===S?M:S;s.skyfire=[];
  hereAt(hero);P.face=Math.sign(x-hero)||1;P.st=maxSt();
  f.begin('move',1);f.x=x;f.y=ground(x);f.face=f.toP();
  o.x=x+(f.face>0?-90:90);o.begin('recover',9);
  duelGo(f,'cast');
}
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
const hp=P.hp;
spell(S,650,815);P.inv=0;
check("огненная дуга",waitFor(()=>s.skyfire.some(q=>q.high),90));
const fire=s.skyfire[0];
check("от гарды",fire.kind==='fire'&&Math.abs(fire.x0-S.x-S.face*24)<9&&fire.y0===S.y-20&&fire.dir===-1);stillShot("twins-first-fire");
check("у плеча",waitFor(()=>fire.x-P.x<58,65));
I.kr=true;press("roll");testStep(6);I.kr=false;
check("под огнём",P.state==="roll"&&P.inv>0);stillShot("twins-roll");
testStep(31);
check("перекат",P.hp===hp&&fire.passed&&!s.sigil);
check('Солнечная половина',s.half?.kind==='fire'&&!s.rewardAt);
spell(M,P.x,P.x+190);P.inv=0;
check("лунный след",waitFor(()=>s.skyfire.some(q=>!q.high&&q.x-P.x<=114),150));
const ice=s.skyfire.find(q=>!q.high);
stillShot("twins-first-ice");
check("от ладони",ice.kind==='ice'&&ice.y0===-3&&ice.dir===-1&&ice.x0>P.x);
check("перед кромкой",waitFor(()=>ice.x-P.x<43,58));
P.might=0;P.st=36;
press("jump");testStep(11);stillShot("twins-jump");
check("прыгнул",P.air&&P.hopped&&ice.passed&&P.hp===hp);
check('Парный шаг',s.rewardAt&&s.rewardTurn===s.turn&&!s.half&&P.might>=MIGHT.parry&&P.st>40&&s.duo.rest>.85);
testStep(11);stillShot('twins-eclipse');
check('Ответ Мани',s.speech?.f===M&&s.speech.key==='double');
G.god=true;
check("приземление",waitFor(()=>!P.air,55));
for(const [v,x,kind,arm] of [[S,710,'fire','Соль'],[M,1086,'ice','Мани']]){
  calm();
  for(const f of [S,M]){f.begin('recover',5);f.x=f.saga==='sol'?788:1004;f.face=f.toP();}
  s.skyfire=[];s.day=1;
  hereAt(x+(v===S?-31:31));P.face=v===S?1:-1;P.st=maxSt();P.might=0;
  let p=G.props.find(q=>q.x===x);
  if(p.s!=='ok')throw Error('пропал сосуд');
  press('light');testStep(22);
  check("разбита чаша "+arm,s.sigil===kind&&p.s==="gone");
  stillShot('twins-'+kind+'-vow');testStep(16);
  v.face=v.toP();v.targetX=P.x;twinsCast(v,kind);
  G.god=false;P.inv=0;
  check('чаша спасла',waitFor(()=>!s.sigil,84)&&P.hp===hp&&P.might===1);
  testStep(20);twinsCast(v,kind);check("больше не спасает",waitFor(()=>P.hp<hp,100));
  G.god=true;testStep(55);P.hp=P.chip=hp;
}
