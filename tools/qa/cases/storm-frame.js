/* Кадр боя в грозе: рыцарь всегда в кадре с запасом, голова змея видна, когда
   кусает, бог и остриё видны, когда бьют. Камера идёт без рывков. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace("storm",2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move',420));
const w=f.serpent,mid=(ARENA.x0+ARENA.x1)/2,SX=x=>x-V.ex,SY=h=>V.gy+G.cam.h-h;
let jump=0,last=null,lost={};
const see=(name,x,h,m=6)=>{const a=SX(x),b=SY(h);if(a<m||a>V.w-m||b<2||b>V.h-18)lost[name]=(lost[name]||0)+1;};
const look=(key,n,done)=>{let hero=0,seen=0;
 for(let i=0;i<n&&!done();i++){P.inv=9;G.god=true;testStep();/* камера ходит в шагах, рисунок нужен ради пасти и острия */if(f.state==='attack'||i%4===0)drawFrame(f.state==='attack'?1/60:1/15);
  if(G.shake<.2){if(last!=null)jump=Math.max(jump,Math.abs(G.cam.x-last));last=G.cam.x;}else last=null;
  const a=SX(P.x);if(a<24||a>V.w-24)hero++;
  if(f.state==='attack'){seen++;if(f.serpent.on&&f.phase<2&&['fang','snap','chew'].includes(f.action)&&w.bite)see(key+' пасть',w.bite[0][0],w.bite[0][1]);
   if(f.phase===2&&!f.mounted){const r=sagaLordArt.rig(f);if(r?.tip){see(key+' голова',f.x+f.face*r.head[0],-f.y-r.head[1]);if(f.anim>.2&&f.anim<.5)see(key+' остриё',f.x+f.face*r.tip[0],-f.y-r.tip[1],0);}}}
 }
 check('Рыцарь в кадре: '+key,hero===0);return seen;};
const run=(k,x,n=420)=>{f.poise=f.poiseMax;f.begin('move',1);for(let i=0;i<(f.phase<2?60:6);i++){f.cd=9;P.inv=9;testStep();}s.marks=[];s.bolts=[];hereAt(x);last=null;duelGo(f,k);f.surge=9;f.wait=f.wait0=0;let out=false;look(k+' '+rn(x-mid),n,()=>{if(!['wind','attack'].includes(f.state))out=true;return out&&f.state==='move'&&(f.cd=9);});};
for(const x of [mid-230,mid,mid+230])for(const k of ['fang','plough','bolt'])run(k,x,260);
run('dive',mid);testShot('storm-frame-dive');run('soar',mid,700);run('coil',mid,520);
check('Без рывков верхом '+jump.toFixed(1),jump<7);
f.begin('move',1);northWound(f,rn(f.hp-f.hpMax*.5)+3);last=null;jump=0;
look('соскок',260,()=>f.phase===2&&f.landed&&f.state==='move');
check('На земле',f.landed&&f.state==='move');
check('Камера на соскоке '+jump.toFixed(1),jump<7);jump=0;
for(const x of [mid-200,mid+200])for(const k of ['jab','reap','vault','name']){f.x=x+(x<mid?100:-100);f.face=f.toP();run(k,x,300);}
run('tally',mid,520);testShot('storm-frame-tally');run('brother',mid,620);
check('Без рывков пешим '+jump.toFixed(1),jump<7);
console.log('вышло из кадра',JSON.stringify(lost));
check('Удар всегда виден',Object.values(lost).every(n=>n<4));
