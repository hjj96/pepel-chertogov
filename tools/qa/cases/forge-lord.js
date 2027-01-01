G.taken.jump=G.taken.parry=G.taken['guide-forge']=G.taken.slagCast=G.taken['tale-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",2880);G.god=false;G.roam=true;P.inv=0;
P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),f=G.foes.find(q=>q.boss);use('Взять «Зимний');testStep(90);stride(2936);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
let a=0,prev='',last=0,count=0,rolls=0,waves=0,hold=false;
function tap(k){I.press(k);I.release(k);}
for(let i=0;i<6900&&!f.dead&&P.hp>0;i++){
  const m=s.marks.find(m=>!m.done&&!m.safe&&Math.abs(m.x-P.x)<m.r+7);
  const ball=s.bolts.find(b=>(P.x-b.x)*b.vx>0&&Math.abs(b.x-P.x)<55);
  const d=Math.sign(f.x-P.x),range=Math.abs(f.x-P.x),pre=f.state==='wind';
  const big=f.action==='leap'||f.action==='rush',near=range<(big?297:151);
  const move=P.state==='move'&&!P.air, ready=f.state!=='wake'&&!hold;
  I.kr=d>0&&range>39&&ready;I.kl=d<0&&range>39&&ready;
  if(move&&!hold)P.face=d||1;
  if(hold){
    if(P.charge>.71||!['charge','move'].includes(P.state)){I.release('heavy');hold=false;}
  }else if(move&&P.st>1&&(m&&m.delay-m.t<.17||ball||pre&&f.anim>(f.action==='leap'?.96:.92)&&f.action!=='cast'&&near)){
    I.kr=d>0;I.kl=d<0;tap('roll');rolls++;
  }
  else if(move&&P.hp<maxHp()*.56&&P.flasks&&(f.state==='recover'||f.state==='change'||f.state==='kneel'||range>140))tap('heal');
  else if(move&&P.st>59&&(pre&&f.action==='cast'&&f.anim<.33||f.state==='change'&&f.anim>.38&&f.anim<.58)){
    I.press('heavy');hold=true;waves++;
  }
  else if((move||/^atk/.test(P.state))&&!f.immune()&&range<59&&i%6===0&&P.st>(f.state==='kneel'?15:65)&&(!pre||f.action==='cast'&&f.anim<.62||f.anim<.26)){tap('light');count++;}
  testStep();
  if(i%26===0)drawFrame(.045);
  if(f.state==='attack'&&f.anim>.26&&f.anim<.38&&prev!==f.action){
    stillShot('forge-hit-'+f.action);prev=f.action;
  }
  if(i%180===0)console.log(i,P.hp|0,P.st|0,P.flasks,P.state,rn(P.x),f.hp,f.phase,f.state,f.action,rn(f.x));
}
I.kl=I.kr=false;I.release('heavy');
console.log(count,'взмахов,',waves,'зарядов,',s.stopped,'огней погашено,',rolls,'перекатов,',P.flasks,'глотков осталось');
check('конь помог',f.phase===2&&f.stumbled);
check('оба этапа боя без бессмертия',!G.god&&f.dead&&P.hp>0);
testStep(190);stillShot('forge-prize');
check('победа',!G.inBoss&&G.won.forge&&G.taken['slain-surt']&&owns('shield:ember'));
check('огонь погас',!s.marks.length&&!s.bolts.length);
stride(3613);use('Чертог');await travelTo("throne");
hereAt(51);use('Горнило');await travelTo("forge");
check('пройденный путь',G.won.forge&&!G.foes.some(f=>f.boss));
