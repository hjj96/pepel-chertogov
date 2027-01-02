/* Вторая половина: копьё за спиной, счёт грома, брат под седлом. И кольцо из первой. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.lv={hp:9,st:5,str:8};
await testPlace('storm',2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move',420));
const w=f.serpent,mid=(ARENA.x0+ARENA.x1)/2,tag=k=>s.things.find(q=>q.tag===k&&!q.gone);
const fresh=()=>{G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;P.vx=0;pSet('move');};
const hold=(fn,n=300)=>{for(let i=0;i<n;i++){if(fn())return true;if(f.state==='move')f.cd=9;testStep();}return false;};

/* кольцо: замкнулось, не выпускает, прорубается с трёх ударов */
const ring=()=>{fresh();hereAt(mid);f.begin('move',1);duelGo(f,'coil');f.surge=9;const ok=hold(()=>tag('hoop')?.shut,300);return ok&&tag('hoop');};
let o=ring();check('Кольцо замкнулось',o&&o.legs[0]&&o.legs[1]);
testShot('storm-hoop');
I.kr=true;P.inv=9;hold(()=>false,40);I.kr=false;
check('Шагом из кольца не выйти',Math.abs(P.x-o.x)<STORMY.hoopR()-20);
{const hp=f.hp;let n=0;for(let i=0;i<160&&o.grip>0&&!o.end;i++){if(P.state==='move'&&i%2===0){const leg=o.flesh(o).sort((a,b)=>Math.abs(a-P.x)-Math.abs(b-P.x))[0];P.face=Math.sign(leg-P.x)||1;P.st=maxSt();press('light');n++;}testStep();}
check('Прорубил с ударов',o.grip<=0&&f.hp<hp&&n<=4);}
check('Змей оглушён',hold(()=>f.state==='stun',20));testStep(20);stillShot('storm-hoop-cut');
check('Кольцо ушло',hold(()=>!tag('hoop'),60));
/* не успел: гром с вершины дуги */
o=ring();check('Второе кольцо',!!o);{const hp=P.hp;check('Гром в кольце',hold(()=>P.hp<hp,300)&&hp-P.hp>70);}

/* на землю */
fresh();f.begin('move',1);northWound(f,rn(f.hp-f.hpMax*.5)+4);
check('Спешился',waitFor(()=>f.phase===2&&f.landed&&f.state==='move',240));
check('Змей скрылся',hold(()=>!w.on,200));
const place=(d,x=mid)=>{fresh();hereAt(x);P.face=d;s.marks=[];s.bolts=[];f.spear=null;Object.assign(f,{x:x+d*110,y:0,face:-d,airy:false,poise:f.poiseMax});f.begin('move',1);f.cd=9;testStep(2);};

/* копьё за спину: позвал — и молнией сквозь рыцаря */
for(const d of [1,-1]){
  place(d);duelGo(f,'name');f.surge=9;
  check('Копьё воткнулось за спиной '+d,hold(()=>f.state==='call'&&f.spear?.stuck,120)&&(P.x-f.spear.x)*d>40);
  const hp=P.hp,x=f.x;check('Молнией сквозь рыцаря '+d,hold(()=>f.state==='zip',80)&&hold(()=>f.state!=='zip',20)&&P.hp<hp&&(f.x-P.x)*(x-P.x)<0);
  drawFrame(1/60);
}
/* выбить копьё: прилетит и упадёт лицом вниз */
place(1);duelGo(f,'name');f.surge=9;hold(()=>f.state==='call'&&f.spear?.stuck,120);
{const q=f.spear;P.inv=9;hereAt(q.x+30);P.face=-1;press('light');check('Копьё выбито',hold(()=>q.felled,20));check('Он всё равно летит и падает',hold(()=>f.state==='stun',90)&&f.spear===q);testStep(20);testShot('storm-felled');check('Очнулся с копьём',hold(()=>f.state==='move'&&!f.spear,140));}
/* отбить щитом в прыжке молнии */
place(1);duelGo(f,'name');f.surge=9;hold(()=>f.state==='call'&&f.spear?.stuck,120);
{const hp=P.hp;hold(()=>f.anim>.93,90);P.face=Math.sign(f.x-P.x);press('block');hold(()=>f.state!=='zip'&&f.state!=='call',90);I.release('block');check('Парировал молнию',P.hp>=hp&&['stun','kneel'].includes(f.state));}

/* счёт грома: перепрыгнуть раскат */
place(1);duelGo(f,'tally');f.surge=9;check('Считает',hold(()=>tag('boom'),120));
{const hp=P.hp;let n=0,rung=0;for(let i=0;i<420&&f.state==='tally'||i<4;i++){const q=s.things.find(q=>q.tag==='boom'&&!q.bot);if(q){const z=q.threat(q);if(z){q.bot=1;press('jump');n++;}}if(f.state!=='tally')break;testStep();}check('Три раската перепрыгнул',n===3&&P.hp===hp);}
place(1);duelGo(f,'tally');f.surge=9;hold(()=>tag('boom'),120);{const hp=P.hp;check('На земле раскат достаёт',hold(()=>P.hp<hp,140));}
place(1);duelGo(f,'tally');f.surge=9;hold(()=>f.state==='tally'&&tag('boom'),120);northWound(f,rn(f.hpMax*.09));check('Сбился со счёта',hold(()=>f.state==='stun',6)&&!tag('boom'));

/* брат подхватывает: скачка, прыжок сверху, копьё застряло */
place(1);duelGo(f,'brother');f.surge=9;check('Вскочил в седло',hold(()=>f.mounted,160));testShot('storm-gallop');
check('Сбил на скаку',hold(()=>P.hp<maxHp(),90));fresh();P.inv=9;
check('Спрыгнул сверху',hold(()=>f.state==='drop',160)&&hold(()=>f.state==='pinned',90));check('Застрял у ног',Math.abs(f.y-ground(f.x))<1&&!f.airy);testStep(8);testShot('storm-pinned');
{P.inv=0;fresh();P.inv=9;const hp=f.hp;hereAt(clamp(f.x-44,ARENA.x0+8,ARENA.x1-8));P.face=Math.sign(f.x-P.x);press('light');testStep(20);check('Открыт для удара',f.hp<hp);}

/* победа: змей приходит за ним, ничто больше не бьёт, копьё остаётся рыцарю */
place(1);P.inv=0;{const hp=P.hp;f.hp=3;f.hurt({arm:'sword',dmg:40,poise:1,dir:1});check('Пал',f.dead&&!s.marks.length);let near=1e9,seen=0;for(let i=0;i<520;i++){testStep();if(w.on&&i<330)near=Math.min(near,Math.abs(w.x-f.x));if(i%40===0){drawFrame(1/60);seen+=w.on?1:0;}}check('Змей пришёл за ним',near<150&&seen>3);check('Рыцарь цел',P.hp===hp);check('Копьё досталось рыцарю',owns('bolt')&&waitFor(()=>!G.inBoss,160));check('Бога увезли домой',waitFor(()=>!G.foes.includes(f)||f.gone,60));}
