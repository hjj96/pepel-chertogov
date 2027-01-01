/* Красная нить. Освобождаем пленника до входа, его стрела помогает в бою.
   У каждого приёма Пряхи проверяем место, где рыцарь цел, и место,
   где ему достаётся; нить, сеть и кокон можно разрубить. */
await testPlace('web',170);
const f=G.foes.find(v=>v.saga==='spinner'),s=northR(),W=DUEL.spinner;
G.foes=[f];G.seen.rally=1;
const pod=northPrizes('web').find(v=>v.k==='captive');
hereAt(pod.x-16,pod.h);use('разрезать');testStep(160);
check('Пленник на свободе',G.taken.silkSaved===1);
hereAt(FOGX-26);use('войти');
check('Вошли к Пряхе',waitFor(()=>G.inBoss));
check('Помогает спасённый стрелок',waitFor(()=>s.bolts.some(b=>b.friend&&b.target===f&&b.kind==='arrow')));
check('Стрела попала в Пряху',waitFor(()=>f.hp<f.hpMax));
const mid=(ARENA.x0+ARENA.x1)/2,tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone);
let asked='';
/* ставит обоих и просит приём; dist — от Пряхи в ту сторону, куда она смотрит */
function go(key,d=1,dist=80,x=mid-60*d,phase=1){
  duelClear();s.snare=0;s.bolts=[];s.allyT=1e3;W.end(f);G.foes=[f];
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,poise:f.poiseMax});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:dist>0?-d:d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);
  asked=key;f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=0;
}
const over=()=>f.action!==asked||f.state==='recover'||f.state==='move';
const pass=n=>waitFor(over,n),hurt=()=>P.hp<maxHp(),hold=(n,fn)=>{for(let i=0;i<n&&!fn?.();i++){f.cd=9;testStep(1);}};
G.god=false;

/* Лапы и ножницы. */
for(const d of [1,-1]){
  go('stab',d,80);pass(150);check('Укол достаёт перед ней '+d,hurt());
  go('stab',d,80);waitFor(()=>f.state==='wind'&&f.anim>.93,90);hereAt(f.x-d*84);pass(150);check('Ушёл за спину — от укола цел '+d,!hurt());
  go('stabs',d,80,mid-60*d,2);waitFor(()=>f.state==='attack',80);stillShot('spinner-stabs-'+d);pass(160);check('Тройной укол достаёт '+d,hurt());
  go('whirl',d,-44);f.face=d;pass(160);check('Вихрь достаёт и за спиной '+d,hurt());
  go('whirl',d,120);pass(160);check('В стороне от вихря цел '+d,!hurt());
}
go('shears',1,80);I.press('block');hold(200,()=>hurt()||over());I.release('block');
check('Ножницы проходят сквозь щит',hurt());
go('shears',1,80);waitFor(()=>f.state==='attack',120);hereAt(f.x+124);pass(200);check('Отскочил — ножницы щёлкнули впустую',!hurt());

/* Веретено: попало — тащит к себе, отбито — нить лопнула. */
go('dart',1,150);waitFor(()=>f.state==='attack',90);
check('Веретено в полёте',!!f.dart&&f.armless);testStep(8);stillShot('spinner-dart');
check('Попало и держит',waitFor(()=>f.dart?.grip,40)&&hurt());
const far=P.x-f.x;check('Тащит к себе',waitFor(()=>!f.dart,90)&&P.x-f.x<far-50&&!f.armless);
check('Сразу бьёт лапой',['stab','stabs'].includes(f.action)&&f.state==='wind');
let cut=0;
for(let k=0;k<12&&!cut;k++){
  go('dart',1,150);waitFor(()=>f.state==='attack',90);testStep(k);P.face=-1;I.press('block');
  waitFor(()=>f.state!=='attack'||P.state==='hurt',40);I.release('block');cut=f.state==='hurt'&&!hurt();
}
check('Отбитое веретено обрывает нить',cut&&!f.dart&&!f.armless&&f.duelT-f.frayAt<1);

/* Сеть: в руках запутывает, на земле ждёт; клинок её рвёт. */
go('net',1,150);waitFor(()=>f.state==='attack',90);
check('Две сети в первой половине',waitFor(()=>tags('net').length===2,40));
hereAt(P.x+120);hold(70);check('Сети легли на землю',tags('net').every(q=>q.on)&&!hurt());stillShot('spinner-net');
const [web,last]=tags('net');Object.assign(f,{x:ARENA.x0+90,y:ground(ARENA.x0+90)});
hereAt(last.x-32);pSet('move');P.face=1;press('light');
check('Сеть разрубили',waitFor(()=>!tags('net').includes(last),40)&&s.snare<=0);
hereAt(web.x-4);pSet('move');hold(3);check('Наступил и запутался',s.snare>1&&!tags('net').includes(web));

/* Иглы: шов идёт от неё через рыцаря, во второй половине возвращается. */
go('needles',1,110);waitFor(()=>tags('needle').length>0,120);
const row=tags('needle');check('Семь стежков по порядку',row.length===7&&row.every((q,i)=>!i||q.x>row[i-1].x&&q.T>row[i-1].T));
waitFor(()=>row[3].t>row[3].T,140);stillShot('spinner-needles');check('Стоящего под швом колет',hurt());
go('needles',1,110);waitFor(()=>tags('needle').length>0,120);hereAt(tags('needle').at(-1).x+40);hold(140);check('За краем шва цел',!hurt());
go('needles',1,110,mid-60,2);waitFor(()=>tags('needle').length>0,120);check('Во второй половине шов двойной',tags('needle').length===14);

/* Бег: проскакивает сквозь рыцаря, во второй половине тянет низкую нить. */
for(const d of [1,-1]){
  go('rush',d,150,mid-150*d);pass(220);
  check('Бег сбивает '+d,hurt());check('Оказалась по другую сторону '+d,(f.x-P.x)*d>0||Math.abs(f.x-P.x)>40);
}
go('rush',1,150,mid-150,2);waitFor(()=>f.state==='recover',220);
const low=tags('wire')[0];check('За собой оставила нить над травой',!!low&&low.threat!==undefined);

/* Под потолок и вниз: наверху не достать, под ней опасно, потом увязла. */
go('climb',1,90);check('Поднялась',waitFor(()=>f.state==='aloft'&&f.lift<-80,90)&&f.immune());
const hp=f.hp;f.hurt({dmg:50,src:P,kind:'light',dir:1,stam:5});check('Под потолком не ранить',f.hp===hp);stillShot('spinner-aloft');
check('Падает на рыцаря',waitFor(()=>f.state==='stuck',260)&&hurt());
check('Увязла на земле',f.lift===0&&Math.abs(f.y-ground(f.x))<.1&&!f.immune());stillShot('spinner-stuck');
go('climb',1,90);waitFor(()=>f.state==='plunge'&&f.t>.3,300);hereAt(clamp(f.x+(f.x<mid?96:-96),ARENA.x0+12,ARENA.x1-12));waitFor(()=>f.state==='stuck',60);check('В стороне от падения цел',!hurt());
go('climb',1,90,mid-60,2);waitFor(()=>f.state==='crouch',300);check('Во второй половине взлетает дважды',waitFor(()=>f.state==='aloft',90)&&waitFor(()=>f.state==='stuck',300));

/* Кладка: срубил кокон — паучков нет, не успел — двое. */
go('brood',1,150);waitFor(()=>tags('egg').length>0,90);
const egg=tags('egg')[0];hold(50);stillShot('spinner-egg');
hereAt(egg.x-26);pSet('move');P.face=1;press('light');
check('Кокон срублен',waitFor(()=>!tags('egg').length,40)&&!G.foes.some(v=>v.minion&&!v.dead));
go('brood',1,150);waitFor(()=>tags('egg').length>0,90);G.god=true;hold(260,()=>!tags('egg').length);
check('Из целого кокона вышли двое',G.foes.filter(v=>v.minion&&!v.dead).length===2);G.god=false;

/* Маятник: сбивает стоящего, отбитый — роняет её саму. */
go('swing',1,110,mid-110,2);check('Качнулась',waitFor(()=>f.state==='sway',60));waitFor(()=>f.state==='sway'&&Math.abs(f.x-P.x)<40,160);stillShot('spinner-sway');
check('Маятник сбивает',waitFor(hurt,200));G.god=true;
check('Спрыгнула на лапы',waitFor(()=>f.state==='alight',400)&&waitFor(()=>f.state==='crouch',90)&&f.lift===0);G.god=false;
let knocked=0;
for(let k=0;k<10&&!knocked;k++){
  go('swing',1,110,mid-110,2);waitFor(()=>f.state==='sway'&&f.t>.5&&Math.abs(f.x-P.x)<104-k*6&&f.lift>-60,260);
  P.face=Math.sign(f.x-P.x)||1;I.press('block');waitFor(()=>f.state==='kneel'||hurt(),40);I.release('block');knocked=f.state==='kneel';
}
check('Отбитый маятник роняет Пряху',knocked&&waitFor(()=>f.lift===0,60));

/* Станок: ряды нитей, стоять на месте нельзя. */
go('loom',1,120,mid-60,2);check('Нити натянулись',waitFor(()=>tags('wire').length>3,160));stillShot('spinner-loom');
check('Стоящего режет',waitFor(hurt,260));

/* Вторая половина и гибель в воздухе: падает, а не исчезает. */
go('stab',1,120);f.hp=f.hpMax*.52;f.hurt({dmg:f.hpMax*.05,src:P,kind:'light',dir:1,stam:0});
check('Вторая половина',f.phase===2&&f.state==='change');testStep(40);stillShot('spinner-change');
go('swing',1,110,mid-110,2);waitFor(()=>f.state==='sway'&&f.t>.9&&f.lift<-50,200);
const lift=f.lift;f.hp=1;f.hurt({dmg:9,src:P,kind:'light',dir:1,stam:0});testStep(2);
check('Убитая в воздухе начинает падать',f.dead&&f.lift<lift*.5);
check('Награда и очистка арены',owns('fangs')&&!G.foes.some(v=>v.minion&&!v.dead)&&!tags('wire').length&&!tags('needle').length);
check('Табличка ждёт конца сцены',G.cards.some(c=>c.id==='fangs'&&c.t<0));
check('Опустилась на землю',waitFor(()=>f.anim>.4,300)&&f.y===ground(f.x));stillShot('spinner-fall');
