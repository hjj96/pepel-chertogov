/* Освобождаем пленника до входа. На арене проверяем прицел, нить,
   уход с линии удара, урон под спицей и выход паука из кокона. */
await testPlace('web',170);
const f=G.foes.find(v=>v.saga==='spinner'),s=northR();
G.foes=[f];G.seen.rally=1;
const pod=northPrizes('web').find(v=>v.k==='captive');
hereAt(pod.x-16,pod.h);use('разрезать');testStep(160);
check('Пленник на свободе',G.taken.silkSaved===1);
hereAt(FOGX-26);use('войти');
check('Вошли к Пряхе',waitFor(()=>G.inBoss));
check('Помогает спасённый стрелок',waitFor(()=>s.bolts.some(b=>b.friend&&b.target===f&&b.kind==='arrow')));
check('Стрела попала в Пряху',waitFor(()=>f.hp<f.hpMax));
const shot=name=>stillShot('spinner-'+name);
const at=(state,t=.01,n=220)=>waitFor(()=>f.state===state&&f.anim>=t,n);
function stage(beat,d=1,x=4010,dist=121){
  G.god=true;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;s.allyT=6;
  s.marks=[];s.bolts=[];s.snare=0;f.begin('recover',1);
  Object.assign(f,{x,y:ground(x),face:d,beat,lift:0});
  hereAt(x+d*dist);P.face=-d;I.clear();f.pick();
  drawFrame(1/60); // разворот к герою в начале замаха
}
stage(0);
G.god=false;
const needle=s.marks[0],target=P.x;
check('Спица привязана к исходной цели',needle.x===target&&!needle.eggs&&at('wind',.51));
shot('pull');
I.kr=true;testStep(27);I.kr=false;
check('Алая нить остаётся на месте',P.x-target>needle.r+6&&needle.x===target);
shot('avoid');
check('Падение',waitFor(()=>needle.t>=needle.delay-.09));
shot('needle');
check('Промах без урона',waitFor(()=>needle.done)&&P.hp===maxHp());
check('Остриё дошло до земли',silkKnot(needle)[1]+42===ground(target));shot('miss');
stage(0,-1,4150);
G.god=false;
check('Оставшись под спицей, получаем урон',waitFor(()=>P.hp<maxHp(),100));
for(const [action,d,dist] of [['swing',1,75],['rush',-1,151]]){
  stage(1,d,4075-d*75,dist);
  G.god=false;
  check('Поднимает спицы · '+action,f.action===action&&at('wind',.68)&&f.g1&&P.hp===maxHp());
  shot(action+'-wind');
  check('Урон в момент прокола · '+action,waitFor(()=>f.state==='attack'&&f.hit,60)&&P.hp<maxHp());
  shot(action);
}
stage(2,-1,4160);
check('Ткань на веретене',at('wind',.88));shot('web');
check('Сеть полетела',waitFor(()=>s.bolts.some(b=>b.src===f&&b.kind==='web'&&b.vx<0)));testStep(16);shot('net');
for(const d of [1,-1]){
  const bank=d<0?ARENA.x0:ARENA.x1;
  stage(3,d,bank-160*d,139);
  check('Готовится к прыжку '+d,at('wind',.88));shot('ready-'+d);
  check('Поджала лапы '+d,waitFor(()=>f.lift<-52));shot('leap-'+d);
  check('Лапы не ушли за ворота '+d,at('attack',.35)&&Math.abs(f.y-ground(f.x))<.1&&Math.abs(bank-f.x)>=78);
  shot('land-'+d);
}
stage(3,-1,4125,115);
check('Взлёт перед выстрелом',waitFor(()=>f.lift<-48));
f.poise=1;
northBolt(null,'arrow',f.x-2,f.y-f.mid,212,0,9,{friend:true,target:f});
check('Стрела сбила Пряху',at('kneel')&&f.y<-22);
check('Упала на землю до конца оглушения',waitFor(()=>f.lift===0,22)&&Math.abs(f.y-ground(f.x))<.1&&f.stunned());
shot('ground');
stage(0,1,4050,113);s.marks=[];
f.hurt({dmg:520,poise:0});check('Вторая фаза',f.phase===2&&at('change',.52));shot('change');
stage(0,1,4050,113);
const egg=s.marks[0];
check('Вместо спицы на нити кокон',egg.eggs&&at('wind',.58));shot('cocoon');
I.kr=true;testStep(25);I.kr=false;
check('Падение кокона',waitFor(()=>egg.t>=egg.delay-.08));shot('drop');
check('За коконом летит сеть',waitFor(()=>s.bolts.some(b=>b.src===f&&b.kind==='web'&&b.vx>0),24));
check('Из кокона вышел паук',waitFor(()=>egg.done)&&G.foes.some(v=>v.minion&&Math.abs(v.x-egg.x)<2));
testStep(9);shot('hatch');
f.hurt({dmg:900,poise:0});
check('Награда и очистка арены',f.dead&&owns('fangs')&&!G.foes.some(v=>v.minion&&!v.dead)&&!s.marks.length&&!s.bolts.length);
check('Пряха опустилась на землю',waitFor(()=>f.anim>.47)&&f.y===ground(f.x));
shot('fall');
