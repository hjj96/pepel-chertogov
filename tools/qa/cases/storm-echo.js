G.taken.jump=G.taken.parry=G.taken['guide-storm']=G.taken.stormVoice=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("storm",2593);G.god=true;P.inv=0;
const s=northR(),f=G.foes.find(q=>q.boss);G.foes=[f];testStep(16);
use('Войти');check("хозяин",waitFor(()=>G.inBoss));
check('над тучей',waitFor(()=>f.state==='move'&&f.aero===1,237));
check('грозовая песня готова',!s.once.echo);
const shot=(face,phase)=>{
  f.face=face;f.action='shot';f.begin('attack',.51);f.anim=.295;f.t=f.anim*f.dur;
  const b=thunderShot(f),x=f.x+face*(phase===1?45:27),y=f.y-(phase===1?27:31);
  check('точка выстрела '+phase+' '+face,b.x===x&&b.y===y);
  stillShot('storm-shot-'+phase+'-'+face);s.bolts=[];
};
const edges=phase=>{
  for(const x of [ARENA.x0,ARENA.x0+9,ARENA.x0+73,ARENA.x1-69,ARENA.x1-10,ARENA.x1]){
    s.marks=[];f.targetX=x;f.dur=.87;thunderAim(f);
    const a=s.marks;
    check('разряды на краю '+x,a.length===phase+1&&a.every((z,i)=>z.x>=ARENA.x0+7&&z.x<=ARENA.x1-7&&a.slice(i+1).every(q=>Math.abs(q.x-z.x)>=50)));
  }
  s.marks=[];
};
const echo=()=>northBolt(null,'storm',P.x,P.y-37,0,0,130,{friend:true,target:f,returned:true});
const cast=()=>{
  f.action="cast";f.face=f.toP();f.targetX=P.x;f.begin('wind',1.03);thunderAim(f);
  check('прицел',waitFor(()=>s.marks[0].delay-s.marks[0].t<.35,77));
  press('jump');testStep(8);press('light');
  check('возврат',waitFor(()=>s.bolts.some(q=>q.returned),22));
};
hereAt(f.x-134);edges(f.phase);
for(const d of [-1,1])shot(d,1);
f.face=-1;
const start=f.hp;
cast();testStep(110);
console.log('разряд',f.hp,start,f.state);
check('двойная отдача',s.once.echo&&start-f.hp===318&&f.reboundUntil);
s.marks=[];s.bolts=[];
const next=f.hp;hereAt(f.x-141);
cast();testStep(94);
check('затем одна',next-f.hp===159);
s.marks=[];s.bolts=[];
f.begin('move',1);f.face=-1;f.bankWait=0;hereAt(f.x+102);
check('разворот',f.state==='bank');
const bolt=echo(),prior=f.hp;
check('нырок',waitFor(()=>f.anim>.48,55));
check('под тучей',f.y>91&&f.immune()&&f.fly&&!bolt.dead&&bolt.y<=0);stillShot('storm-dive');
check('вынырнул',waitFor(()=>!f.immune()&&!f.fly));
check('ответный гром настиг',waitFor(()=>bolt.dead&&f.hp<prior,17));stillShot('storm-emerge');
northWound(f,f.hp-f.hpMax*.47);const hp2=f.hp;
check('спешивается',f.state==='change'&&f.phase===2&&f.immune());
const late=echo();
check('змей в туче',waitFor(()=>f.anim>.65));
check('ответ ждёт',f.hp===hp2&&!late.dead&&s.bolts.includes(late));
check('уязвим от касания',waitFor(()=>f.landed&&!f.immune(),16));
check('возврат сразу прошёл',waitFor(()=>f.hp===hp2-130&&late.dead,12));stillShot('storm-land');
check('снова готов',waitFor(()=>f.state==='move'));
edges(2);
for(const d of [-1,1])shot(d,2);
