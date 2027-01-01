G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.fires.fill(true);
G.lv={hp:7,st:5,str:4};
await testPlace("storm",135);
G.god=false;G.roam=true;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const s=northR(),start=G.foes.filter(f=>!f.boss);
function tap(k){I.press(k);I.release(k);}
let pit=0,last=0,stuck=0,swings=0,jumps=0,repel=0,expose=0;
for(let i=0;i<8500&&P.x<2586&&P.hp>0;i++){
 const list=G.foes.filter(f=>!f.boss&&foeAlive(f)&&!f.split()&&Math.abs(f.y-P.y)<53&&Math.abs(f.x-P.x)<192);
 const f=closest(list),range=f?Math.abs(f.x-P.x):1e3,d=f?Math.sign(f.x-P.x):1;
 const m=s.marks.find(z=>!z.done&&z.kind==='storm'&&Math.abs(z.x-P.x)<z.r+4);
 const edge=PITS.find(p=>P.x>=p.x0-10&&P.x<p.x0);
 I.kr=range>35&&d>0;I.kl=range>35&&d<0;
 if(P.state==='move'&&!P.air&&!P.drag){
   P.face=d||1;
   if(m&&m.delay-m.t<.37&&P.st>20&&!nearPit(P.x,51)){tap('jump');repel++;}
   else if(P.hp<maxHp()*.62&&P.flasks>0&&!f&&!m)tap('heal');
   else if(f&&range<51&&f.guarding?.()&&P.st>=28){tap('heavy');swings++;}
   else if(f&&range<49&&P.st>19&&i%3===0){tap('light');swings++;}
   else if(!f&&edge&&P.st>=18){tap('jump');jumps++;}
 }else if(P.air&&P.state==='jump'){
   if(nearPit(P.x,28)){I.kr=true;I.kl=false;}
   else if(m&&m.delay-m.t<.19){I.kr=I.kl=false;if(!P.slashed)tap('light');}
   else if(f&&d>0&&range<53&&P.vy>5&&!P.slashed)tap('light');
 }else if(!P.air&&f&&range<46&&/^atk/.test(P.state)&&P.st>23&&i%18===0){tap('light');swings++;}
 testStep();if(i%25===0)drawFrame(.035);
 if(P.x>last+60){last=P.x;stuck=0;}
 if(++stuck>1600)break;
 if(m)expose++;
 if(s.fell){console.log('падение',i,rn(P.x),P.hp);s.fell=0;pit++;}
 if(i%300===0)console.log(i,P.x|0,P.hp,P.state,f?.type,f?.state,range|0);
}
I.kr=I.kl=false;
stillShot('storm-path');
console.log('прыжки',jumps,'возвраты',repel,'атаки',swings,'падения',pit,'побеждено',start.filter(f=>f.dead).length,'здоровье',P.hp,'фляги',P.flasks);
check('дошёл живым до тумана',P.hp>0&&P.x>2580&&jumps===2&&!pit);
check('каждая встреча',start.length===9&&start.every(f=>f.dead));
testStep(45);use('Войти');check('начался бой',waitFor(()=>G.inBoss));
stillShot('storm-boss-face');
