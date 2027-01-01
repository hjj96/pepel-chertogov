// Три одинаковых удара в колокол в одном кадре. Раньше все три воина
// появлялись в x2727 с одинаковой задержкой и одним и тем же движением.
G.taken.jump=G.taken.parry=G.taken['guide-barrows']=1;
await testPlace("barrows",2800);
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
const s=northR();
s.bands=[];s.legendT=0;G.foes=[];
const monks=[2642,2855,2930].map(x=>sagaCall('clerk',x,{aware:true,face:Math.sign(P.x-x)}));
for(const f of monks)f.cool=0;
testStep();
const marked=monks.map(f=>f.relic);
const apart=(a,n)=>a.every((x,i)=>a.every((y,j)=>i===j||Math.abs(x-y)>=n));
check('трое выбрали разные места',monks.every(f=>f.state==='chant'&&f.relic?.blank)
  &&apart(marked.map(q=>q.x),40)&&marked.every(q=>Math.abs(q.x-P.x)>=46));
testStep(43);stillShot('choir-lift');
testStep(2);stillShot('choir-knock');
check('древко коснулось склона в момент звона',monks.every(f=>{
  const x=f.wx(f.hand[0]-23*Math.cos(f.wa)),y=f.wy(f.hand[1]-23*Math.sin(f.wa));
  return f.tolled&&Math.abs(f.floor(x)-y)<3;
}));
testStep(15);stillShot('choir-toll');
testStep(21);stillShot('choir-coals');
check('из тех же могил',waitFor(()=>monks.every(f=>f.bound?.length===1),6)
  &&monks.every((f,i)=>f.bound[0].x===marked[i].x));
const raised=monks.map(f=>f.bound[0]);
check('без добычи и дальних атак',raised.every(f=>f.noLoot&&f.dry&&f.slaved&&f.state==='rise')&&!s.bolts.length);
check('три начала и три движения',new Set(raised.map(f=>f.bend)).size===3&&apart(raised.map(f=>f.gap-f.t),.06));
let last=0;
for(const n of [6,14,22,32,49,66,85]){
  testStep(n-last);last=n;
  stillShot('choir-rise-'+n);
}
check('вступили в бой',waitFor(()=>raised.every(f=>f.state!=='rise'),60));
check('все трое видимы до первого удара',P.hp===maxHp()&&!G.god);
check('удар наносит урон',waitFor(()=>P.hp<maxHp(),185)&&P.hp>0);

// Голоса не спорят из-за одного спящего или одного целого черепа.
hereAt(2800);G.foes=monks.slice();
for(const f of monks){f.set('idle');f.release();f.bound=[];}
const sleeper=sagaCall('bones',2780,{sleep:true});
const fallen={x:2840,y:ground(2840),t:1,back:9};
s.bones=[fallen];
for(const f of monks){diakChoose(f);f.set('chant');}
check('череп, спящий и свободная могила',monks[0].relic===fallen&&monks[1].relic===sleeper&&monks[2].relic?.blank);
northWound(monks[0],7);
check('сбитый звон освобождает цель',!monks[0].relic&&diakChoose(monks[2])&&monks[2].relic===fallen);

G.foes=[];s.bones=[];
const guard=sagaCall('bones',2702,{sleep:true,birth:0});
stillShot('choir-sleep');
const x=guard.wx(guard.head[0]),y=guard.wy(guard.head[1]);
guard.die({w:1,dir:-1});
const [a,b]=skullFlight(s.bones[0]);
check('череп спящего вылетает с земли',Math.abs(a-x)<1&&Math.abs(b-8-y)<2);
testStep(7);stillShot('choir-skull');
