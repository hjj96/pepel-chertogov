/* Белая охота. У каждого приёма Скади есть место, где рыцарю достаётся, и ответ, с которым он цел.
   Отбитая на разгоне ложится на спину, в разбитый лёд въезжает сама, песню стрел можно сбить или срубить.
   Во второй половине метель прячет охотницу: пока не видно, её не достать, но глаза и лыжня выдают. */
for(let i=0;i<5;i++)G.taken['mask'+i]=1;
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace('pass',6213);
const f=G.foes.find(v=>v.saga==='skadi'),s=northR(),K=DUEL.skadi,T=sagaLordArt.tools.hunt;
use('туман');check('Вышла на лёд',waitFor(()=>G.inBoss&&f.state==='move',390));
G.foes=[f];drawFrame(1/60);G.god=false;
const tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone),mid=(ARENA.x0+ARENA.x1)/2;
let asked='';
function ready(d=1,dist=120,phase=1,x=mid-dist*d/2){
  duelClear();s.bolts=[];s.marks=[];G.foes=[f];G.spots=[];for(const q of s.ice){q.t=0;q.fell=-1;}
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,hp:f.hpMax,poise:f.poiseMax,melt:0,fade:1,airy:false,dips:0,prowl:null,skiV:0,litter:0,songHp:f.hpMax});
  Object.assign(P,{x:x+d*dist,y:ground(x+d*dist),face:-d,air:false,vy:0,vx:0,hp:maxHp(),inv:0,st:maxSt()});P.chip=P.hp;
  pSet('move');I.clear();G.cam.x=camAt(P.x);G.cam.h=heightAt(P.x);G.slow=G.stop=0;f.begin('move',1);
}
function go(key,d=1,dist=120,phase=1,x){ready(d,dist,phase,x);asked=key;duelGo(f,key);f.surge=9;f.wait=f.wait0=0;}
const over=()=>f.action!==asked||['recover','move','stuck'].includes(f.state),pass=n=>waitFor(over,n),hurt=()=>P.hp<maxHp();
const rest=()=>{f.begin('recover',99);f.action='rise';},near=n=>()=>f.state==='attack'&&(P.x-f.x)*f.face<n;
const blow=()=>{const h=f.hp;f.hurt({dmg:100,dir:1,src:P,kind:'light',stam:2});return h-f.hp;};
const leap=()=>{press('jump');waitFor(()=>!P.air&&P.state==='move',90);};
const prowl=(d,n=1)=>{ready(1,120,2);f.action='vanish';asked='vanish';f.prowl={n,s:'hide',t:0,d};f.begin('prowl',99);const r=Math.random;Math.random=()=>d>0?.1:.9;waitFor(()=>f.prowl.s==='wait',60);Math.random=r;};

for(const d of [1,-1]){
  /* Разбег насквозь. */
  go('glide',d,170);check('Коготь достал на разгоне '+d,waitFor(hurt,140));stillShot('skadi-glide-'+d);check('И проехала насквозь '+d,pass(160)&&(f.x-P.x)*d>40);
  go('glide',d,170);waitFor(near(74),140);leap();check('Перепрыгнул лыжницу '+d,!hurt()&&(f.x-P.x)*d>0);
  go('glide',d,170);waitFor(near(62),140);I.press('block');check('Отбитая на разгоне упала '+d,waitFor(()=>f.state==='tumble',30)&&!hurt());I.release('block');testStep(30);stillShot('skadi-back-'+d);
  check('Лежит дальше вытянутой руки и открыта '+d,f.dur>1.8&&blow()>=130);
  /* Обманный разбег: встала боком перед носом. */
  go('feint',d,190);waitFor(()=>f.fanned,160);testStep(5);stillShot('skadi-stop-'+d);check('Обманный разбег не проносится '+d,(P.x-f.x)*d>24&&tags('fan').length===1);
  /* Коготь лука, обратный взмах, лыжа. */
  go('swing',d,44);check('Коготь достал '+d,waitFor(hurt,90)&&f.state==='attack');stillShot('skadi-claw-'+d);
  go('swing',d,112);pass(110);check('До дальнего коготь не дотянулся '+d,!hurt());
  go('swing',d,44);waitFor(()=>f.anim>.72,60);hereAt(f.x-d*46);pass(110);check('Зашёл за спину на замахе '+d,!hurt());
  go('hook',d,42);check('Обратный взмах '+d,waitFor(hurt,70));stillShot('skadi-hook-'+d);
  go('kick',d,34);{const a=P.x;check('Лыжа в грудь '+d,waitFor(hurt,70));stillShot('skadi-kick-'+d);testStep(28);check('И отлетел '+d,(P.x-a)*d>30);}
  /* С горки через голову. */
  go('flip',d,130);check('Повисла над рыцарем '+d,waitFor(()=>f.state==='attack'&&f.lift<-76,120)&&Math.abs(f.x-P.x)<74);stillShot('skadi-flip-'+d);
  check('Три стрелы сверху '+d,waitFor(()=>s.bolts.filter(b=>b.sing).length+tags('singer').length===3,50));P.inv=9;
  check('И встала за спиной '+d,pass(100)&&(f.x-P.x)*d>40&&!f.airy&&Math.abs(f.y-ground(f.x))<1);check('Упавшие стрелы остались во льду '+d,waitFor(()=>tags('singer').length>=1,50));
}
/* Прямая стрела: в прыжке проходит под ногами, отбитая летит хозяйке. */
go('shot',1,210);check('Стрела нашла стоящего',waitFor(hurt,140));
go('shot',1,210);waitFor(()=>s.bolts.length,110);waitFor(()=>P.x-s.bolts[0].x<66,60);leap();check('Перепрыгнул стрелу',!hurt());
go('shot',1,210);waitFor(()=>s.bolts.length,110);waitFor(()=>P.x-s.bolts[0].x<44,60);{const h=f.hp;I.press('block');check('Вернул стрелу',waitFor(()=>s.bolts.some(b=>b.friend)||f.hp<h,30));I.release('block');check('Она своё получила',waitFor(()=>f.hp<h,90)&&!hurt());}
/* Поющие стрелы. */
go('cast',1,150);check('Четыре метки на льду',waitFor(()=>s.marks.filter(m=>m.hail).length===4,110));P.inv=9;stillShot('skadi-cast');check('Все четыре остались торчать',waitFor(()=>tags('singer').length===4,120)&&!s.ice.some(q=>q.t));
rest();testStep(20);stillShot('skadi-singers');{const q=tags('singer')[1];hereAt(q.x-20);P.face=1;press('light');check('Стрелу можно срубить',waitFor(()=>tags('singer').length===3&&!tags('singer').includes(q),40));}
function choir(at,x=mid){go('pluck',1,190,1,mid-170);for(const u of [-57,0,57])T.singer(f,x+u);hereAt(x+at);f.begin('wind',1);f.surge=9;f.wait=f.wait0=0;}
choir(0);check('Нота дошла, стрелы отзываются',waitFor(()=>tags('singer').some(q=>q.ring!==undefined),90));check('Куст зацвёл под ногами',waitFor(hurt,70));stillShot('skadi-bloom');check('Зацвели все три',waitFor(()=>!tags('singer').length,50));
choir(28);pass(130);testStep(40);check('Между стрелами безопасно',!hurt()&&!tags('singer').length);
choir(0);{const q=tags('singer').find(q=>Math.abs(q.x-P.x)<3);waitFor(()=>q.ring<.08,110);press('roll');waitFor(()=>P.state==='move',90);check('Перекат вывел из-под куста',!hurt());}
choir(120);testStep(26);stillShot('skadi-hear');f.hurt({dmg:20,dir:1,src:P,kind:'light',stam:2});testStep(2);check('Ударили во время песни: строй сбит',!tags('singer').length&&f.state==='hurt');testStep(70);check('И ни один куст не вырос',!tags('spike').length&&!hurt());
/* Полынья: первый раз въезжает, второй раз помнит. */
function dip(phase){const q=s.ice.find(v=>v.x===6640);Object.assign(f,{x:q.x-120,y:ground(q.x-120),face:1,phase,surge:9,cd:9});hereAt(q.x+70);P.inv=9;f.begin('move',1);asked='glide';duelGo(f,'glide');f.surge=9;f.wait=f.wait0=0;q.t=.7;q.fell=-1;return q;}
ready(1,120);{const q=dip(1),h=f.hp;check('Въехала в полынью',waitFor(()=>f.state==='sunk',110)&&Math.abs(f.x-q.x)<2&&f.hp<h);testStep(40);stillShot('skadi-hole');check('По пояс в воде и открыта',f.lift>12&&blow()>=130);check('Выбралась на лёд',waitFor(()=>f.state==='move',140)&&f.lift===0&&Math.abs(f.x-q.x)>26);}
dip(1);check('Второй раз перемахнула',waitFor(over,160)&&f.state!=='sunk');
/* Буран. */
ready(1,120);f.hp=f.hpMax*.5;f.hurt({dmg:12,dir:1,src:P,kind:'light',stam:2});check('На половине жизни поднялся буран',f.phase===2&&waitFor(()=>tags('storm').length===1,90));waitFor(()=>f.state==='move',120);testStep(60);stillShot('skadi-storm');
for(const d of [1,-1]){
  prowl(d);testStep(10);check('В метели её не достать '+d,f.melt>.9&&blow()===0);check('Глаза перед разбегом '+d,waitFor(()=>f.prowl.hinted,70));stillShot('skadi-eyes-'+d);
  check('Пронеслась сквозь рыцаря '+d,waitFor(hurt,120));
  prowl(d);waitFor(()=>f.prowl.s==='run'&&(P.x-f.x)*f.prowl.d<92,140);leap();check('Перепрыгнул на слух '+d,!hurt());check('После последнего разбега она видна '+d,waitFor(()=>f.state==='recover'||f.state==='move',90)&&f.melt<.3);
  prowl(d);waitFor(()=>f.prowl.s==='run'&&(P.x-f.x)*f.prowl.d<78,140);P.face=-f.prowl.d;I.press('block');check('Отбил вслепую '+d,waitFor(()=>f.state==='tumble',30)&&!hurt());I.release('block');testStep(4);check('И метель её отпустила '+d,f.melt<.2&&blow()>=130);
}
/* Снежная стая. */
go('pack',1,170,2);check('Волк из позёмки укусил',waitFor(hurt,140));stillShot('skadi-pack');
go('pack',1,170,2);{let n=0;const seen=new Set();waitFor(()=>{for(const q of tags('wolf'))if(!seen.has(q)){seen.add(q);n++;}return over();},230);check('Волков ровно три',n===3);}
ready(1,200);{const q=T.snowWolf(f,P.x-96,1);rest();waitFor(()=>P.x-q.x<46,60);leap();check('Перепрыгнул волка',!hurt());}
ready(1,200);{const q=T.snowWolf(f,P.x-140,1);rest();P.face=-1;waitFor(()=>P.x-q.x<98,60);press('light');check('Один взмах — и рассыпался',waitFor(()=>q.out!==undefined,30)&&!hurt());}
/* Конец. */
ready(1,90,2);T.singer(f,P.x+6);T.singer(f,P.x-50);f.hurt({dmg:1e5,dir:1,src:P,kind:'heavy',stam:9});check('Пала',f.dead);testStep(34);stillShot('skadi-end');testStep(100);check('Ничего опасного после победы',!hurt()&&!tags('singer').length&&!tags('wolf').length&&!s.bolts.length);
for(const k of ['sing','deaf','fell','sunk','ledge','flip','vanish','pack','sip','parried','floe'])check('Слова «'+k+'»',LORD_WORDS.skadi[k]?.length===2);
check('Своя музыка',K.music==='whitehunt'&&typeof MUSIC.whitehunt==='function');
