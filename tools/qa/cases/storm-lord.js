G.taken.jump=G.taken.parry=G.taken['guide-storm']=G.taken.stormVoice=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("storm",2593);G.god=false;G.roam=true;P.inv=0;
P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),f=G.foes.find(q=>q.boss);testStep(16);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
let a=0,prev='',last=0,count=0,fall=false,reflect=0,rolls=0;
function tap(k){I.press(k);I.release(k);}
for(let i=0;i<6300&&!f.dead&&P.hp>0;i++){
  const m=s.marks.find(m=>!m.done&&Math.abs(m.x-P.x)<m.r+7);
  const d=Math.sign(f.x-P.x),range=Math.abs(f.x-P.x),pre=f.state==='wind',attack=f.state==='attack';
  const move=P.state==='move'&&!P.air, ready=f.state!=='wake'&&!m&&(!pre||f.action!=='cast');
  I.kr=d>0&&range>32&&ready;I.kl=d<0&&range>32&&ready;
  if(move)P.face=d||1;
  if(m&&move&&m.delay-m.t<.37&&P.st>20)tap('jump');
  else if(m&&P.air&&P.state==='jump'&&m.delay-m.t<.15){tap('light');reflect++;}
  else if(move&&pre&&f.anim>.88&&f.action!=='cast'&&range<100&&P.st>22){tap('roll');rolls++;}
  else if(move&&P.hp<maxHp()*.58&&P.flasks&&(f.state==='recover'||f.state==='change'||f.state==='kneel'||range>140))tap('heal');
  else if((move||/^atk/.test(P.state))&&!m&&!f.immune()&&range<51&&i%13===0&&P.st>20){tap('light');count++;}
  testStep();
  if(i%8===0)drawFrame(.045);
  if(f.state==='change'&&f.anim>=[.05,.17,.26,.38,.54,.67,.72,.91][a]){
    stillShot('storm-off-'+a++);
    if(f.landed&&!f.immune())fall=true;
  }
  if(i%120===0)console.log(i,P.hp,P.st|0,P.flasks,P.state,rn(P.x),f.hp,f.phase,f.state,f.action,rn(f.x));
}
I.kl=I.kr=false;
console.log(count,'взмахов,',reflect,'отражений,',rolls,'перекатов,',P.flasks,'глотков осталось');
check('сброшен с седла',f.phase>=2&&fall&&f.landed);
check('змей возвращается',f.phase===3&&f.nextDive>0);
check('три этапа боя без бессмертия',!G.god&&f.dead&&P.hp>0);
testStep(190);stillShot('storm-prize');
check('победа',!G.inBoss&&G.won.storm&&G.taken['slain-thunder']&&owns('bolt'));
check('туча утихла',!s.marks.length&&!s.bolts.length);
stride(3310);use('Горнило');await travelTo("forge");
hereAt(51);use('Гнездо змея');await travelTo("storm");
check('пройденный путь',G.won.storm&&!G.foes.some(f=>f.boss));
