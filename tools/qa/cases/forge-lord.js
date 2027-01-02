/* Весь бой с Суртом честно, без бессмертия: полоса, перелом, конь, огонь, горящий зал, прощание и награда.
   Рыцарь простой: уходит от того, что видит, бьёт, когда можно достать, и не трогает раскрытую ладонь. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=G.taken.slagCast=G.taken['tale-forge']=1;
G.fires.fill(true);G.lv={hp:16,st:9,str:10};
await testPlace("forge",2880);G.god=false;G.roam=true;P.inv=0;
P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),f=G.foes.find(q=>q.boss);use('Взять «Зимний');testStep(90);stride(2936);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
let count=0,rolls=0,jumps=0,half=false,off=0,hall=false;
const tap=k=>{I.press(k);I.release(k);};
for(let i=0;i<9000&&!f.dead&&P.hp>0;i++){
  const free=P.state==='move'&&!P.air,d=Math.sign(f.x-P.x)||1,range=Math.abs(f.x-P.x);
  let t=null;for(const q of s.things||[]){t=q.threat?.(q);if(t)break;}
  const wind=f.state==='wind'&&f.anim>.84&&range<160&&f.action!=='palm',palm=f.action==='palm'&&['wind','attack'].includes(f.state);
  I.kl=I.kr=false;if(free)P.face=d;
  if(t&&free){const go=t.dir||-d;if(t.how==='jump'){tap('jump');jumps++;}else if(t.how==='walk'){I.kl=go<0;I.kr=go>0;}else if(P.st>18){I.kl=go<0;I.kr=go>0;testStep();tap('roll');rolls++;}}
  else if(free&&wind&&P.st>22){I.kl=d<0;I.kr=d>0;testStep();tap('roll');rolls++;}
  else if(free&&P.hp<maxHp()*.55&&P.flasks&&['recover','kneel','change','hurt','forge'].includes(f.state))tap('heal');
  else if((free||/^atk/.test(P.state))&&!palm&&!f.immune()&&range<62&&i%11===0&&P.st>28&&(f.state!=='wind'||f.anim<.4)){tap('light');count++;}
  else if(free&&!palm&&range>46&&f.state!=='wake'){I.kr=d>0;I.kl=d<0;}
  testStep();
  if(i%6===0)drawFrame(.1);
  if(f.phase===2)half=true;if(f.barehand)hall=true;
  if(f.state==='change'&&f.anim>=[.05,.3,.5,.8,.95][off])stillShot('forge-off-'+off++);
  if(i%600===0)console.log(i,P.hp|0,P.st|0,P.flasks,P.state,rn(P.x),f.hp|0,f.phase,f.state,f.action,rn(f.x));
}
I.kl=I.kr=false;
console.log(count,'взмахов,',rolls,'перекатов,',jumps,'прыжков,',P.flasks,'глотков осталось, зал горел:',hall);
check('перелом и конь',half&&f.stumbled&&s.once.foal);
check('победа без бессмертия',!G.god&&f.dead&&P.hp>0);
testStep(150);stillShot('forge-farewell');
check('праздник после прощания',waitFor(()=>!G.inBoss,900));
testStep(60);stillShot('forge-prize');
check('победа',G.won.forge&&G.taken['slain-surt']&&owns('shield:ember'));
check('огонь погас',!s.marks.length&&!s.bolts.length&&!s.things.some(q=>q.threat));
check('остыл в камень',G.taken.surtStone>ARENA.x0&&s.lavaCold===1);
testStep(190);stride(3613);use('Чертог');await travelTo("throne");
hereAt(51);use('Горнило');await travelTo("forge");
check('пройденный путь',G.won.forge&&!G.foes.some(f=>f.boss)&&(northR().lavaCold??1)===1);
hereAt(G.taken.surtStone-60);testStep(20);stillShot('forge-statue');
