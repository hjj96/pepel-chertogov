/* Последний рейс. Ладья кусает, метёт по земле, дышит огнём и хлещет
   хвостом; во второй половине встаёт на вёсла. У каждого приёма проверяем
   место, где рыцарь цел, и место, где ему достаётся. */
await testPlace('barrows',5421);
const f=G.foes.find(v=>v.saga==='ferryman'),s=northR(),W=DUEL.ferryman;
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
f.rouse();G.taken.jump=1;
const mid=(ARENA.x0+ARENA.x1)/2;
/* ставит обоих и просит приём: dist считаем от середины ладьи к носу */
function go(key,d,dist,x=mid-120*d){
  duelClear();
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:dist>0?-d:d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);
  asked=key;f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=0;
}
/* ждём конца самого приёма: продолжение связки — уже другой разговор */
let asked='';
const pass=n=>waitFor(()=>f.action!==asked||f.state==='recover'||f.state==='move'||f.state==='aground',n);
const hurt=()=>P.hp<maxHp();

/* Таран: стоя получаешь, вовремя прыгнув — пропускаешь под собой. */
for(const d of [1,-1]){
  go('ram',d,150);pass(240);
  check('Таран сбивает стоящего '+d,hurt());
  let clean=0,best=0;
  for(let k=0;k<44;k+=4){
    go('ram',d,150);
    waitFor(()=>f.state==='attack',120);testStep(k);
    I.kl=d>0;I.kr=d<0;I.press('jump');testStep(3);I.release('jump');
    pass(160);I.clear();
    clean=!hurt()&&(f.x-P.x)*d>0?clean+1:0;best=Math.max(best,clean);
  }
  check('Ладью можно перепрыгнуть '+d,best>=2);
}
/* Укус и хвост: у каждого своя сторона. */
for(const d of [1,-1]){
  go('bite',d,96);pass(160);check('Укус достаёт перед носом '+d,hurt());
  go('bite',d,-96);f.face=d;pass(160);check('За кормой от укуса цел '+d,!hurt());
  go('tail',d,-110);check('Хвост не разворачивает ладью '+d,f.face===d);
  waitFor(()=>f.state==='attack',90);stillShot('ferry-tail-'+d);pass(160);
  check('Хвост достаёт за кормой '+d,hurt());
  go('tail',d,96);pass(160);check('Перед носом от хвоста цел '+d,!hurt());
}
/* Метла: по земле не пройти, в прыжке проходит под ногами. */
go('sweep',1,120);pass(180);check('Череп метёт по земле',hurt());
go('sweep',1,120);waitFor(()=>f.state==='attack',90);I.press('jump');testStep(2);I.release('jump');
waitFor(()=>f.state!=='attack',90);check('Метлу перепрыгивают',!hurt());
/* Огонь бьёт вдаль, под самым бортом пусто. */
go('breath',1,72);pass(260);check('Под бортом огонь не достаёт',!hurt());
go('breath',1,180);waitFor(()=>f.state==='attack'&&f.anim>.4,140);stillShot('ferry-breath');
pass(200);check('Струя накрывает вдали',hurt());
check('На земле остались языки огня',(s.things||[]).some(q=>q.tag==='flame'));
/* Рёбра встают одно за другим, от ладьи к рыцарю. */
go('spikes',1,210);waitFor(()=>f.state==='attack'&&f.anim>.4,120);
const ribs=(s.things||[]).filter(q=>q.tag==='spike');
check('Рёбер целый ряд',ribs.length>5&&ribs.every(q=>q.x>=ARENA.x0&&q.x<=ARENA.x1));
const order=[];waitFor(()=>{for(const q of ribs)if(q.out&&!order.includes(q))order.push(q);return order.length===ribs.length;},120);
check('Встают по очереди от борта',order.length===ribs.length&&order.every((q,i)=>!i||q.x>order[i-1].x));
check('Ребро бьёт стоящего',hurt());
stillShot('ferry-ribs');
/* Тяжёлая ладья разворачивается, а не перещёлкивается. */
go('bite',1,96);f.begin('move',1);f.cd=9;f.turned=false;
P.x=f.x-130;f.begin('turn',W.slow);
testStep(8);check('В начале разворота нос ещё там',f.face===1);
check('Развернулась',waitFor(()=>f.state==='move',50)&&f.face===-1);

/* Звон: гребцы встают, во второй половине только из своих черепов. */
duelClear();G.god=true;
go('toll',-1,103,5476);
check('Звон',waitFor(()=>f.action==='toll'&&f.state==='attack'&&f.anim>.42));
const crew=()=>G.foes.filter(q=>q.minion&&!q.dead);
check('Поднялись два гребца',crew().length===2);
check('От звона в обе стороны идёт огонь',(s.things||[]).filter(q=>q.tag==='wave').length===2);
stillShot('ferry-toll');
testStep(56);f.begin('move',3);f.cd=9;
for(const q of crew())q.die({dir:1,dmg:9999});
testStep(31);
const heads=s.bones.filter(q=>q.minion).sort((a,b)=>a.x-b.x);
check('Два черепа на земле',heads.length===2);
f.cd=9;duelClear();hereAt(heads[0].x-24);press('light');
check('Один разбит',waitFor(()=>{f.cd=9;return heads[0].broken;},28)&&!heads[1].broken);
f.begin('move',3);f.hurt({dmg:f.hp-f.hpMax*.5+1,poise:0});testStep(13);
check('Встал только гребец с уцелевшим черепом',f.phase===2&&crew().length===1&&crew()[0].returning>0);
stillShot('ferry-return');
f.toll();testStep(60);
check('Во второй фазе нет подкрепления',crew().length===1);
check('Ладья встала на вёсла',waitFor(()=>f.hull>28&&f.oars.every(o=>o.k>.98),160));
stillShot('ferry-oars');
for(const q of crew())q.die({dir:1,dmg:9999});
/* Вёсла бьют от носа к корме, потом обратно. */
G.god=false;go('oars',1,90);
const row=[];for(let i=0;i<260&&f.state!=='recover';i++){const n=f.struck;testStep();if(f.state==='attack'&&f.struck>n)row.push(W.moves.oars.hits[n].i);}
check('И раз, и два',row.length===12&&row.slice(0,6).every((v,i)=>v===i)&&row.slice(6).every((v,i)=>v===5-i));
check('Между вёслами можно устоять',!hurt());
go('oars',1,76);pass(260);check('Весло достаёт стоящего у борта',hurt());
go('leap',1,200);
check('Прыжок всей ладьёй',waitFor(()=>f.lift<-60,160));stillShot('ferry-leap');
check('Упала и пустила огонь по земле',waitFor(()=>f.lift===0&&(s.things||[]).filter(q=>q.tag==='wave').length===2,80));
/* После рейса. */
G.god=true;testStep(60);f.begin('move',3);f.cd=9;
f.hurt({dmg:f.hpMax,poise:0});
check('Колокол в награду',f.dead&&owns('bell')&&!crew().length&&!s.bones.some(q=>q.minion)&&!(s.things||[]).length);
check('Ладья уходит в землю',waitFor(()=>f.anim>.53));
stillShot('ferry-sink');
