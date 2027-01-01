G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("forge",144);
G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),start=G.foes.filter(f=>!f.boss);
function tap(k){I.press(k);I.release(k);}
stride(282);use('Открыть сундук');testStep(160);use('Взять в руку');testStep(64);
let fall=0,last=0,stuck=0,swings=0,ice=0,jumps=0,casting=false;
for(let i=0;i<8000&&P.x<2919&&P.hp>0;i++){
 const list=G.foes.filter(f=>!f.boss&&foeAlive(f)&&!f.split()&&Math.abs(f.y-P.y)<53&&Math.abs(f.x-P.x)<196&&
   !PITS.some(p=>P.x<p.x0&&f.x>p.x1&&!p.ice&&!p.tempered));
 const f=closest(list),range=f?Math.abs(f.x-P.x):1e3,d=f?Math.sign(f.x-P.x):1;
 const edge=PITS.find(p=>P.x>=p.x0-69&&P.x<p.x0&&!p.ice&&!p.tempered),stop=!!edge&&(!f||range>86&&d===1);
 I.kr=range>35&&d>0&&!stop;I.kl=range>35&&d<0&&!stop;
 // На уступе рядом с третьим жёлобом есть смоляная бочка. После
 // удара по ней отойти с края и не ставить в очередь второй выпад.
 const fuse=G.props.find(p=>p.s==='ok'&&p.k==='tar'&&p.fuse>0&&Math.abs(P.x-p.x)<91);
 if(fuse&&!casting){
   const left=!PITS.some(p=>fuse.x>=p.x1&&fuse.x-p.x1<90);
   I.kl=left&&P.x>fuse.x-63;I.kr=!left&&P.x<fuse.x+63;
   if(!P.air&&P.state==='move'&&fuse.fuse<.46&&Math.abs(P.x-fuse.x)<45)tap('jump');
 }else if(casting){
   I.kr=I.kl=false;
   if(P.charge>.76||P.state!=='charge'&&P.state!=='move'){
     I.release('heavy');casting=false;
   }
 }else if(P.state==='move'&&!P.air&&!P.drag){
   if(P.hp<maxHp()*.65&&P.flasks>0&&!f&&!nearPit(P.x,44))tap('heal');
   else if(stop&&P.st>42){I.kr=true;I.kl=false;I.press('heavy');casting=true;ice++;}
   else if(f&&range<52&&f.guarding?.()&&P.st>=28){I.kr=d>0;I.kl=d<0;tap('heavy');swings++;}
   else if(f&&range<52&&P.st>19&&i%3===0){I.kr=d>0;I.kl=d<0;tap('light');swings++;}
 }else if(!P.air&&f&&range<46&&/^atk/.test(P.state)&&P.st>24&&i%16===0){tap('light');swings++;}
 const airborne=P.air;
 testStep();if(!airborne&&P.state==='jump'&&P.air)jumps++;
 if(i%25===0)drawFrame(.035);
 if(P.x>last+60){last=P.x;stuck=0;}
 if(++stuck>1600)break;
 if(s.fell){console.log('падение',i,rn(P.x),P.hp);s.fell=0;fall++;}
 if(i%300===0)console.log(i,P.x|0,P.hp,P.state,f?.type,f?.state,range|0,P.st|0);
}
I.kr=I.kl=false;
console.log('ледяных волн',ice,'прыжков',jumps,'атак',swings,'падений',fall,'побеждено',start.filter(f=>f.dead).length,'здоровье',P.hp,'фляги',P.flasks);
stillShot('forge-path');
check('четыре переправы без падения',P.hp>0&&P.x>2910&&ice>=4&&!fall&&!G.god);
check('каждая встреча',start.length===11&&start.every(f=>f.dead));
testStep(45);use('Войти');check('начался бой',waitFor(()=>G.inBoss));
stillShot('forge-boss-face');
