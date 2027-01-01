G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

hereAt(A.horn);use("Трубить");clickText("Последний рог");
const b=s.battle;
let side=0,old=P.x,saw=new Set(),released=new Set();
for(let i=0;i<16500&&b.active;i++){
  const e=b.entry;
  if(e){
    checkNear(e);
    const k=b.n+'-'+e.i;
    if(e.t>e.span*.71&&!saw.has(k)){
      saw.add(k);
      const u=e.x;
      G.cam.x=camAt(u);
      stillShot("ring-gate-"+e.kind);
    }
    if(i%4===0)drawFrame(.045);
  }
  if(b.inside&&i%60===0){
    side^=1;hereAt(A.doors[side]);
  }
  for(const f of G.foes)if(!f.dead){
    const k=b.n+'-'+b.count;
    if(!released.has(k)){
      released.add(k);console.log(b.n,f.northKind,f.x|0,f.state);
      if(f.northKind==='bones')f.set('idle');
    }
    f.hurt({w:4,heavy:true,crit:true,dmg:9999,poise:999,dir:1,over:true});
  }
  if(i<100)old=P.x;
  testStep();
  if(i<100&&Math.abs(old-P.x)>4)throw Error('рывок у ворот '+P.x+' '+old);
  if(P.act==='copperHorn'&&P.t>.32&&P.t<.34)stillShot('ring-mouth');
  if(i===191)stillShot('ring-latch');
  if(b.rest&&b.n===3&&b.next<5&&b.next>4.9){hereAt(A.bell-80);stillShot("ring-pennies");}
}
function checkNear(e){
  if(e.t===0&&Math.abs(e.x-P.x)<108)throw Error('выход в упор '+e.x+' '+P.x);
}
const all=NORTH_WAVES.reduce((v,row)=>v+row[1].split(' ').length,0);
console.log(all,saw.size,released.size,b.slain,b.total,b.clear);
check('каждому бойцу открыли ворота',!b.active&&b.slain===all&&b.total===all&&saw.size===all);
check('приз',northRelics()===1&&northOre()===3&&owns("spine")&&T.ringRuns===1&&T.ringBest===9);
testStep(130);check("двери разомкнулись",!a.shut&&a.open.every(v=>v===0));
hereAt(A.bell-70);stillShot("ring-all");
