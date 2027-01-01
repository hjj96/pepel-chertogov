G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",3580);
const s=northR(),T=G.taken;
const pack=G.foes.filter(f=>f.x>3690&&f.x<4850&&!f.boss);
function chase(target,now=false){
 let shot=0;
 I.kr=true;
 for(let j=0;j<1750&&P.x<target-3;j++){
   I.down.roll=P.x>3662&&P.st>20&&P.x<3970||P.x>4390&&P.st>23;
   if(PITS.some(p=>P.x<p.x0&&P.x>=p.x0-9)&&P.state==='move'&&!P.air){
     console.log("разбег",P.x,P.st,P.vx);
     I.press("jump");I.release("jump");
   }
   if(!shot&&s.avalanche>0&&P.x-s.avalanche<148){stillShot('pass-run');shot=1;}
   testStep();if(j%28===0)drawFrame(.028);
 }
 I.kr=I.down.roll=false;testStep(16);
 console.log('конец',P.x,s.avalanche,P.st,s.swept?.size);
 check('прошёл '+target,Math.abs(P.x-target)<17&&!P.air);
}
stride(3650);use('зарубки');
chase(PASS_WING);use('капкан');stillShot('pass-wing');testStep(17);
chase(4984);
check("успел к фонарю",s.once.slide&&!s.swept.has(P));
check("остановилась",waitFor(()=>!s.avalanche,480));stillShot("pass-safe");
check("лавина прошла сквозь дозор",pack.length===2&&pack.every(f=>f.dead)&&!G.foes.some(f=>!f.dead&&f.x>4900&&f.x<5300));
stride(5172);const n=northRelics();use('кольцо');check("дар Белыша",T.snowGift&&northRelics()===1+n);
testStep(125);stillShot('pass-bird');
stride(5220);use('Вороний двор');
clickText('позвать');check("Вороний двор",T['house-raven']);sagaClose();
