G.taken.jump=G.taken.parry=G.taken['guide-inn']=1;
await testPlace("inn",1300);
G.god=true;G.seen.fend=G.seen.foil=true;
const enter=(kind,d,range)=>{
  G.foes=[];G.shots=[];G.stop=G.slow=0;hereAt(1300+d*range);P.face=-d;
  const f=sagaFoe(kind,1300,{face:d});
  f.aware=true;f.cool=2;G.foes=[f];return f;
};
for(const d of [-1,1]){
  for(const quick of [false,true]){
    const f=enter('bow',d,120);
    f.set('draw');f.quick=quick;
    let x,y;
    for(let i=0;i<220&&f.state==='draw';i++){
      f.draw();x=f.wx(f.tip[0]);y=f.wy(f.tip[1]);testStep();
    }
    const s=G.shots.find(v=>v.src===f);
    check('Стрела сходит с лука без скачка '+d+' '+quick,s&&s.vx===d*270&&
      Math.hypot(x-f.x-d*20,y-f.y+24)<1.5);
  }
  for(const a of [LV.jab,LV.low,LV.gore]){
    const f=enter('spear',d,105);
    f.begin(a);
    let far=0;
    for(let i=0;i<140&&f.state==='atk'&&f.t<a.to;i++){
      testStep();f.draw();
      if(f.t>=a.from)far=Math.max(far,d*(f.wx(f.tip[0])-f.x));
    }
    check('Острие целиком видно на дальности укола '+d+' '+a.anim,
      Math.abs(far-a.reach)<4&&far+f.ox<f.buf.w-4);
  }
  for(const kind of ['soldier','axe','berserk']){
    const f=enter(kind,d,32);
    if(kind==='axe')f.raged=f.bareArm=true;
    f.fend(.9,true);waitFor(()=>f.t>.205,60);f.draw();
    check('Поднял оружие для парирования '+d+' '+kind,f.state==='fend'&&
      f.wy(f.tip[1])<f.wy(f.hand[1])-12);
    const hp=f.hp;
    f.hurt({blade:true,dmg:12,w:1,poise:0,dir:-d});waitFor(()=>f.t>.08,40);f.draw();
    check('Отвёл клинок со следом '+d+' '+kind,f.state==='foil'&&f.hp===hp&&!!f.lastP.smear);
  }
}
await testPlace("mine2",1530,"move",-LOWER_PIT.A);
const copper=northR().copper,smith=G.foes.find(v=>v instanceof Dvergr);
for(const d of [-1,1]){
  for(const [f,a,t] of [[copper,CGA.smash,CGA.smash.slam],[smith,DG.low,DG.low.from]]){
    f.face=d;f.aware=true;f.set('atk');f.atk=a;
    let low=-Infinity;
    for(let i=0;i<60*t+1;i++){
      f.t=i/60;G.ft+=1/60;f.draw();
      low=Math.max(low,f.wy(f.tip[1])-f.y);
    }
    check('Оружие не проходит сквозь настил '+d+' '+a.anim,low<3);
    if(f===copper)check('Молот на стыке двух волн '+d,
      Math.abs(d*(f.wx(f.tip[0])-f.x)-66)<6);
  }
}
