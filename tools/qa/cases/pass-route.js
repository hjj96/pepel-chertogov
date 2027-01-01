G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",155);
const s=northR(),T=G.taken;
G.foes=G.foes.filter(v=>v.boss);for(const q of s.watch)q.reload=1e5;
let gaps=0;
function runTo(x){
 const dir=Math.sign(x-P.x);I.kr=dir>0;I.kl=dir<0;
 for(let j=0;j<1750&&dir*(x-P.x)>3;j++){
   const takeoff=PITS.some(p=>dir>0?P.x>p.x0-9&&P.x<p.x0:P.x>p.x1&&P.x<p.x1+9);
   if(takeoff&&P.state==='move'&&!P.air){
     gaps++;I.press('jump');I.release('jump');
   }
   I.down.roll=P.x>3675&&P.x<4921&&P.st>22;
   testStep();if(j%32===0)drawFrame(.045);
   if(s.fell)throw Error('пропасть '+gaps);
 }
 I.kr=I.kl=I.down.roll=false;testStep(17);
 check('прошёл к '+x,Math.abs(P.x-x)<12&&!P.air&&P.state==='move');
}
function tower(i,x){
 const l=LADDERS[i];
 runTo(l.x);use('подняться');
 check('наверх '+i,waitFor(()=>P.state==='move'&&!P.air&&Math.abs(P.y+l.h1)<1));
 runTo(x);
 if(i===1){use('Обломок');testStep(73);check("заря",T.shard3);}
 else{use('Открыть сундук');testStep(144);check('вещи',G.chests[i===2?1:0].open);}
 stillShot('pass-post'+i);
 runTo(l.x);use("спуститься");
 check('вниз '+i,waitFor(()=>P.state==='move'&&!P.air&&Math.abs(P.y-ground(P.x))<2));
}
tower(0,561);
runTo(1986);use('Согреть');testStep(38);
tower(1,2580);
runTo(3560);testStep(143);
runTo(5134);testStep(224);check('за обвалом',!s.avalanche&&s.once.slide);
tower(2,5740);runTo(6230);
check('туман за седьмой трещиной',gaps===7&&G.chests.every(a=>a.open)&&!s.fell);
use('туман');check('босс',waitFor(()=>G.inBoss,285));
