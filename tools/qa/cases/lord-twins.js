/* Бой вдвоём: полдень, полночь, мяч, ножницы. Приёмы заказаны, герой стоит, где сказано. */
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);G.lv={hp:8,st:5,str:7};
await testPlace("twins",486);
const s=northR(),S=G.foes.find(v=>v.saga==="sol"),M=G.foes.find(v=>v.saga==="mani");
use('туман');check('близнецы',waitFor(()=>G.inBoss&&S.state==='move'&&M.state==='move',415));testStep();
const hush=o=>Object.assign(s.duo,{rest:99,at:999,left:9,did:0,want:null,cue:null,main:null,game:null,bag:['']},o);
function stage(turn,sx,mx,hero,o){
  s.things=[];s.skyfire=[];s.day=0;s.turn=s.track=turn;s.speech=null;hush(o);
  for(const [f,x] of [[S,sx],[M,mx]]){f.begin('move',1);f.x=x;f.y=ground(x);f.cd=9;f.lift=0;f.fly=false;f.hp=f.hpMax;f.poise=f.poiseMax;f.ache=null;}
  hereAt(hero);pSet('move');P.vx=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;P.might=0;s.sigil=null;
}
G.god=false;
/* ---------- полдень: тень Мани ---------- */
const shade=(name,turn,sx,mx,hero,shield,safe)=>{
  const noon=turn===0,f=noon?S:M,o=noon?M:S;
  stage(turn,sx,mx,hero,{at:0});
  check(name+': начался',waitFor(()=>s.duo.main&&f.action===(noon?'noon':'night'),20));
  const m=s.duo.main;if(shield==='far')hereAt(clamp(o.x-m.d*150,ARENA.x0+12,ARENA.x1-18));
  waitFor(()=>f.anim>.6,160);stillShot('twins-'+name);
  const x=P.x;if(shield)I.press('block');
  waitFor(()=>f.state==='attack',160);P.x=x;let hurt=0;const hp=P.hp;
  waitFor(()=>{hurt=Math.max(hurt,hp-P.hp);return f.state==='recover';},80);I.release('block');
  check(name+': '+(safe?'укрытие спасло':'вне укрытия больно · '+rn(hurt)),safe?hurt===0:hurt>20);
  check(name+': напарнику досталось',o.state==='hurt'&&o.ache===(noon?'scorch':'spent')&&o.hp===o.hpMax);
  check(name+': оба свободны',waitFor(()=>S.state==='move'&&M.state==='move',160));
};
shade('полдень-тень',0,960,820,858,null,true);
shade('полдень-щит',0,960,820,700,'far',false);
shade('полночь-меч',1,860,980,884,null,true);
shade('полночь-щит',1,860,980,1000,'far',false);
/* у края двора Мани сперва перелетает туда, где поместятся и тень, и солнце */
stage(0,900,592,700,{at:0});
check('Мани ищет место',waitFor(()=>M.state==='vault',20)&&waitFor(()=>s.duo.main,120));
check('тень и солнце во дворе',M.x>ARENA.x0+130&&s.duo.main.to>ARENA.x0+26&&Math.abs(s.duo.main.to-M.x)>90);
/* сбитая с высоты Соль не бьёт, Мани не опалён */
const m0=s.duo.main;waitFor(()=>S.anim>.5,150);check('Соль высоко',S.fly&&S.lift<-30);
G.god=true;S.hurt({dmg:5,poise:999,heavy:true});testStep(3);
check('полдень сорван',S.state==='kneel'&&waitFor(()=>!s.duo.main,20)&&M.state==='move'&&!m0.hit&&s.speech?.key==='foiled');
waitFor(()=>S.state==='move',260);check('и снова на земле',!S.fly&&S.y===ground(S.x));
/* ---------- мяч ---------- */
G.god=false;
for(const [turn,sx,mx,giver] of [[0,770,1010,S],[1,1010,770,M]]){
  stage(turn,sx,mx,890,{rest:0,want:'ball'});
  check('мяч · бросает '+giver.saga,waitFor(()=>s.duo.game&&giver.action==='serve',30)&&s.duo.game.a===giver);
  const ball=waitFor(()=>s.things.some(q=>q.tag==='ball'),90)&&s.things.find(q=>q.tag==='ball');
  check('летит к рыцарю',ball&&ball.day===(giver===S)&&Math.sign(ball.d)===Math.sign(890-giver.x));
  /* клинок встречает мяч */
  P.face=-ball.d;waitFor(()=>Math.abs(ball.x-P.x)<78,90);pSet('move');P.face=-ball.d;press('light');
  check('отбит · '+giver.saga,waitFor(()=>ball.home,24));stillShot('twins-ball-'+giver.saga);
  check('свой же мяч',waitFor(()=>giver.state==='kneel',90)&&Math.abs(giver.hpMax-giver.hp-giver.hpMax*.045*(giver.res?.fire&&1))<giver.hpMax*.02);
  check('игра окончена',waitFor(()=>!s.duo.game,40)&&P.hp===maxHp());
  waitFor(()=>S.state==='move'&&M.state==='move',260);
}
/* ---------- ножницы и ритм касаний ---------- */
const hit=strikePlayer,log=[];
strikePlayer=o=>{if(o.src?.dual)log.push([s.duo.clock,o.src.saga,o.src.action]);return 'hit';};
stage(0,770,1010,890,{rest:0,want:'cut'});
check('ножницы',waitFor(()=>log.some(q=>q[1]==='sol')&&log.some(q=>q[1]==='mani'),240));
const gap=Math.abs(log.find(q=>q[1]==='sol')[0]-log.find(q=>q[1]==='mani')[0]);
check('второе лезвие через полшага · '+gap.toFixed(2),gap>.38&&gap<.9);
/* сорок секунд рядом с ближним: касания двоих не сливаются в одно */
log.length=0;stage(0,815,981,890,{rest:0,at:7,left:3,bag:['ball','cut']});let together=0;
for(let i=0;i<2400;i++){
  testStep();P.hp=maxHp();
  const d=[S,M].sort((a,b)=>a.dist()-b.dist())[0].x-P.x;
  I.kl=P.state==='move'&&d<-50;I.kr=P.state==='move'&&d>50;
}
I.kl=I.kr=false;strikePlayer=hit;
for(const a of log)for(const b of log)if(a[1]==='sol'&&b[1]==='mani'&&Math.abs(a[0]-b[0])<.3)together++;
check('бьют оба · '+log.length,new Set(log.map(q=>q[1])).size===2&&log.length>14);
check('касания двоих не сливаются · '+together,together<=2);
