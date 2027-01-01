// Один и тот же жест рыцаря видят четверо. Рисуем отдельные кадры
// на одном настиле и сверяем вызванное движением смещение в мире.
await testPlace('web',520);G.god=false;G.taken.jump=G.taken.parry=1;
P.x=596;P.y=ground(P.x);P.face=-1;
const sheet=document.createElement('canvas'),w=100,h=72,z=3;
sheet.width=4*w*z;sheet.height=4*h*z;
const g0=sheet.getContext('2d');g0.imageSmoothingEnabled=false;
const make=(kind,soul,x=520)=>{
  const f=sagaFoe(kind,x,{soul,face:1,aware:true,whole:true});
  f.cool=2;f.set('chase');f.guile={hold:0,feint:0,nerve:0};
  return f;
};
const run=(f,n)=>{
  for(let i=0;i<n;i++){
    G.ft+=1/60;G.t+=1/60;
    f.update(1/60);f.simCloth(1/60);f.draw();
  }
};
for(const [row,[kind,soul,look]] of [
  ['axe','bold','fury'],['spear','wary','grim'],['soldier','coward','fear'],['soldier','cold','keen']
].entries()){
  const f=make(kind,soul),ally=make('soldier','bold',554);
  const witness=make('soldier','cold',459),above=make('soldier','bold',550);
  above.y-=67;G.foes=[f,ally,witness,above];
  f.draw();ally.die({dir:-1,w:1});
  check('Только ближайший на этом ярусе · '+soul,f.reflection&&!witness.reflection&&!above.felt);
  const start=f.x;
  for(const [col,frames] of [1,11,19,18].entries()){
    run(f,frames);
    if(col===1)check('Взгляд на павшего · '+soul,f.lastP.face==='grief'&&f.lastP.nod>6);
    if(col===2)check('Решение · '+soul,f.lastP.face?.startsWith(look));
    const dx=w*z*col,dy=h*z*row;
    g0.save();g0.beginPath();g0.rect(dx,dy,w*z,h*z);g0.clip();
    g0.fillStyle=col%2?'#434956':'#525863';g0.fillRect(dx,dy,w*z,h*z);
    g0.fillStyle='#24282b';g0.fillRect(dx,dy+63*z,w*z,9*z);
    g0.drawImage(f.cv,dx+(37-rn(f.rx))*z,dy+(62-rn(f.ry))*z,f.buf.w*z,f.buf.h*z);
    g0.restore();
  }
  check('Конец жеста · '+soul,!f.reflection&&!canReflect(f));
  if(soul==='bold')check('Подался вперёд',f.x>start+5);
  if(soul==='coward')check('Отступил',f.x<start-12);
}
__save(sheet,'mob-temper');
G.foes=[];P.x=557;P.y=ground(P.x);
function meet(f){
  pSet('block');P.face=-1;P.st=maxSt();P.inv=0;
  f.start(DR.slash);f.t=DR.slash.from;f.attackTick(f.atk);G.stop=0;
  f.set('chase');f.vx=0;
}
const a=make('soldier','bold');
G.foes=[a];meet(a);
check('Один блок не меняет стойку',!a.reflection&&a.heldOff?.times===1);
a.metShield('block');check('Один замах',a.heldOff.times===1);
meet(a);run(a,22);check('Рассмотрел щит',a.reflection?.why==='shield'&&a.lastP.face==='scorn');
clearScene();G.focus=null;G.shake=0;P.t=.6;P.x+=15;G.cam.x=camAt(P.x);
stillShot('mob-shield-read');P.x-=15;
run(a,16);pSet('move');a.plan=[DR.back];a.start(DR.slash);
check('Щит уже опущен, враг всё ещё рубит сверху',a.atk===DR.chop&&!a.plan.length&&!a.trick&&!a.t);
run(a,31);check('Есть время отбить',a.g1&&a.t<DR.chop.from-.28);
a.set('chase');a.start(DR.slash);
check('Решение действует ровно один раз',a.atk===DR.slash);
const b=make('soldier','wary');G.foes=[b];meet(b);meet(b);run(b,8);
b.hurt({dir:-1,dmg:1,w:1,poise:40,heavy:true});
check('Можно прервать тяжёлым ударом',b.state==='hurt'&&!b.reflection&&!b.crushUntil);
const c=make('soldier','wary');c.green=true;G.foes=[c];meet(c);meet(c);
check('Первый ученик не меняет ответ',!c.reflection&&!c.heldOff);
const d=make('soldier','bold');G.foes=[d];
pSet('charge');P.charge=.85;P.face=-1;d.draw();
check('Усмехнулся на поднятый меч',d.lastP.face==='scorn');
P.face=1;d.draw();
check('Меч направлен в другую сторону',d.lastP.face!=='scorn');
