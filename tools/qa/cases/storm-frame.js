/* Прыжок верхом и с земли. Проверяем реальные точки после поворота камеры
   и метки разрядов на настиле, включая тряску при смене фаз. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.lv={hp:7,st:5,str:4};
await testPlace("storm",2593);G.god=false;
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move'));
const draw=g.drawImage,paint=Actor.prototype.paint;
let a,head,tip;
Actor.prototype.paint=function(...args){
 const z=paint.apply(this,args);if(this.boss)a=this;return z;
};
g.drawImage=function(src,x,y,...args){
 if(a&&src===a.cv){
  const m=g.getTransform();
  const Y=q=>(m.b*(x+q[0])+m.d*(y+q[1])+m.f)/V.q;
  head=Y(a.head);tip=Y(a.tip);
 }
 return draw.call(this,src,x,y,...args);
};
f.begin('recover',10);f.x=2966;f.y=0;f.face=-1;
hereAt(2826);P.hp=P.chip=maxHp();P.inv=0;testStep(83);
G.cards=[];G.banner=G.tip=G.hint=null;
let maxJump=0,base=0,last=G.cam.h;
const stepTo=(fn,n=130)=>{
 for(let i=0;i<n&&!fn();i++){
  testStep();maxJump=Math.max(maxJump,Math.abs(G.cam.h-last));last=G.cam.h;
  base=Math.max(base,V.gy+last);
 }
 return fn();
};

for(const phase of [1,2]){
 s.bolts=[];s.marks=[];
 f.beat=NORTH_ORDER.thunder.indexOf('leap');f.pick();
 check('Прыжок '+phase,stepTo(()=>f.state==='attack'&&f.anim>=.128));
 head=tip=undefined;testShot("storm-climb-"+phase);
 check('Всадник и копьё в кадре',V.h<160||head>16&&tip>=-2);
 stepTo(()=>f.anim>.31);testShot("storm-land-"+phase);
 check('Касание настила',Math.abs(f.y-ground(f.x))<.1&&P.hp<maxHp());
 if(phase===1){
  stepTo(()=>f.state==='recover');
  northWound(f,Math.ceil(f.hp*.56));
  check('Титр не закрывает соскок',G.banner?.s!==f.title.toUpperCase());
  let samples=0,peak=Infinity,low=Infinity;
  for(const [j,t] of [.13,.38,.69,.78].entries()){
   while(f.state==='change'&&f.anim<t&&samples<100){
     testStep();maxJump=Math.max(maxJump,Math.abs(G.cam.h-last));last=G.cam.h;
     head=tip=undefined;drawFrame(1/60);
     peak=Math.min(peak,tip);low=Math.min(low,head);samples++;
   }
   testShot('storm-dismount-'+j);
   check('Соскок '+j,f.state==='change'&&head>16&&V.gy+V.eh<V.h-33);
  }
  check('Голова и наконечник на всём соскоке',samples>=30&&(V.h<160||peak>=0&&low>16));
  stepTo(()=>f.state==='move');
  f.x=P.x+114;f.y=ground(f.x);f.face=-1;P.hp=P.chip=maxHp();
 }
}
f.begin('recover',8);s.bolts=[];s.marks=[];f.x=P.x+155;f.y=ground(f.x);
f.beat=NORTH_ORDER.thunder.indexOf('cast');f.pick();stepTo(()=>f.anim>.61);
testShot('storm-discharge');
check('Без скачков камеры',maxJump<2&&base<V.h-38);
check('Видны метки на полу',s.marks.length===3&&s.marks.every(m=>V.gy+V.eh+m.y<V.h-33));
Actor.prototype.paint=paint;g.drawImage=draw;
