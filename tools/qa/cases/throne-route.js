G.taken.jump=G.taken.parry=G.taken['guide-throne']=G.taken['house-snorri']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=LASTHALL,T=G.taken,s=northR(),v=s.watch,N=NIGHTWATCH;

const start=G.foes.filter(f=>!f.boss);
function tap(k){I.press(k);I.release(k);}
let last=0,stuck=0,swings=0,cut=false,count=0;
for(let i=0;i<7600&&P.x<FOGX-35&&P.hp>0;i++){
 const list=start.filter(f=>foeAlive(f)&&Math.abs(f.y-P.y)<53&&Math.abs(f.x-P.x)<143);
 const f=closest(list),range=f?Math.abs(f.x-P.x):1e3,d=f?Math.sign(f.x-P.x):1;
 const rope=P.x>N.rope-42&&P.x<N.rope-21&&d===1&&v.lamp.s==='hang';
 I.kr=range>35&&d>0&&!rope;I.kl=range>35&&d<0&&!rope;
 if(P.state==='move'&&!P.air&&!P.drag){
   P.face=d||1;
   if(P.hp<maxHp()*.72&&P.flasks>0&&(!f||range>126&&!f.aware))tap('heal');
   else if(rope){tap('light');cut=true;}
   else if(f&&range<52&&f.guarding?.()&&P.st>=31){tap('heavy');swings++;}
   else if(f&&range<52&&P.st>19&&i%3===0){tap('light');swings++;}
 }else if(!P.air&&f&&range<46&&/^atk/.test(P.state)&&P.st>24&&i%16===0){tap('light');swings++;}
 testStep();if(i%25===0)drawFrame(.035);
 if(P.x>last+60){last=P.x;stuck=0;}
 if(++stuck>1600)break;
 const at=[255,684,820,1035,1215,1490,1810,2040];
 if(P.x>at[count])stillShot('throne-way'+count++);
 if(i%300===0)console.log(i,P.x|0,P.hp,P.state,f?.home,f?.state,range|0,P.st|0);
}
I.kr=I.kl=false;
console.log('атак',swings,'канат',v.lamp.s,'побеждено',start.filter(f=>f.dead).length,'здоровье',P.hp,'фляги',P.flasks);
check('добрался до тумана',P.hp>0&&P.x>FOGX-55&&!G.god);
// Канат может задеть и обычный удар по врагу рядом.
check('обвалил люстру',v.lamp.s==='down');
check('весь караул',start.length===10&&start.every(f=>f.dead));
testStep(45);use('Войти');check('начался бой',waitFor(()=>G.inBoss));
stillShot('throne-face');
