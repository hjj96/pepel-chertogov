/* Весь бой с Хлоррити честно, без бессмертия: змей, падение с седла, пеший бог, прощание
   и награда. Рыцарь простой: уходит от того, что видит, бьёт, когда можно достать. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=G.taken.stormVoice=1;
G.fires.fill(true);G.lv={hp:16,st:9,str:12};
await testPlace("storm",2593);G.god=false;G.roam=true;P.inv=0;
P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),f=G.foes.find(q=>q.boss);testStep(16);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
let count=0,reflect=0,rolls=0,jumps=0,half=false,fall=false,off=0;
const tap=k=>{I.press(k);I.release(k);};
for(let i=0;i<9000&&!f.dead&&P.hp>0;i++){
  const free=P.state==='move'&&!P.air,m=s.marks.find(m=>!m.done&&Math.abs(m.x-P.x)<m.r+7);
  let t=null;for(const q of s.things){t=q.threat?.(q);if(t)break;}
  const part=f.phase===1?f.serpent:null,goal=part?part.x+part.dir*46:f.x,d=Math.sign(goal-P.x)||1,range=Math.abs(goal-P.x);
  const wind=f.state==='wind'&&f.anim>.86&&Math.abs(f.x-P.x)<150;
  I.kl=I.kr=false;
  if(t&&free){const go=t.dir||Math.sign(P.x-f.x)||1;if(t.how==='jump'){tap('jump');jumps++;}else if(t.how==='walk'){I.kl=go<0;I.kr=go>0;}else if(P.st>18){I.kl=go<0;I.kr=go>0;testStep();tap('roll');rolls++;}}
  else if(m&&free&&m.delay-m.t<.37&&P.st>20)tap('jump');
  else if(m&&P.air&&P.state==='jump'&&m.delay-m.t<.15){tap('light');reflect++;}
  else if(free&&wind&&P.st>22){I.kl=d<0;I.kr=d>0;testStep();tap('roll');rolls++;}
  else if(free&&P.hp<maxHp()*.55&&P.flasks&&['recover','stun','kneel','change'].includes(f.state))tap('heal');
  else if((free||/^atk/.test(P.state))&&!m&&!f.immune()&&range<50&&i%13===0&&P.st>20){P.face=d;tap('light');count++;}
  else if(free&&!m&&range>34&&range<400){I.kr=d>0;I.kl=d<0;}
  testStep();
  if(i%6===0)drawFrame(.1);
  if(f.phase===2)half=true;
  if(f.state==='change'&&f.anim>=[.05,.2,.4,.6,.8,.95][off])stillShot('storm-off-'+off++);
  if(half&&f.state==='move'&&!f.lift&&Math.abs(f.y-ground(f.x))<3)fall=true;
  if(i%600===0)console.log(i,P.hp,P.st|0,P.flasks,P.state,rn(P.x),f.hp,f.phase,f.state,f.action,rn(f.x));
}
I.kl=I.kr=false;
console.log(count,'взмахов,',reflect,'ответов грому,',rolls,'перекатов,',jumps,'прыжков,',P.flasks,'глотков осталось');
check('сброшен с седла',half&&fall&&f.landed);
check('победа без бессмертия',!G.god&&f.dead&&P.hp>0);
testStep(40);stillShot('storm-farewell');
check('праздник после прощания',waitFor(()=>!G.inBoss,900));
testStep(60);stillShot('storm-prize');
check('победа',G.won.storm&&G.taken['slain-thunder']&&owns('bolt'));
check('туча утихла',!s.marks.length&&!s.bolts.length&&!s.things.some(q=>q.threat));
testStep(190);stride(3310);use('Горнило');await travelTo("forge");
hereAt(51);use('Гнездо змея');await travelTo("storm");
check('пройденный путь',G.won.storm&&!G.foes.some(f=>f.boss));
