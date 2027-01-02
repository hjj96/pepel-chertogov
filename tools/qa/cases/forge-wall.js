/* Края арены и горящий зал. У ворот Сурт не выходит за стены ни одним приёмом и не застревает.
   Огонь по плитам горит только вне круга. Воткнутый клинок гасят четыре удара, заряженный с простым или волна;
   если не погасить, кузнец сам вырывает его из пола. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};G.god=false;
await testPlace("forge",2922);G.roam=true;
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');
use('Войти');check('арена',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const set=(x,face,two)=>{I.clear();duelClear();Object.assign(f,{x,y:ground(x),face,phase:two?2:1,snapped:!!two,flame:two?1:0,brand:two?1:0,barehand:false,temp:.5,rimeUntil:0,poise:f.poiseMax,lift:0,hauling:0,hp:f.hpMax});f.pyreAt=f.duelT;f.begin('recover',2);};
for(const face of [-1,1])for(const [key,two,far] of [['drag',0,150],['ram',0,24],['hop',0,30],['chop',0,60],['dip',0,90],['cutA',1,60],['wheel',1,150],['reap',1,110]]){
  /* он прижат спиной к стене или гонит рыцаря в стену */
  for(const back of [0,1]){
    const edge=face>0?ARENA.x1:ARENA.x0,own=face>0?ARENA.x0:ARENA.x1,x=back?own+face*20:edge-face*(far+18);
    set(x,face,two);hereAt(x+face*far);P.face=-face;P.inv=99;testStep(30);f.begin('move',1);duelGo(f,key);f.surge=9;
    let lo=1e9,hi=-1e9,ok=false;for(let i=0;i<420;i++){testStep();lo=Math.min(lo,f.x);hi=Math.max(hi,f.x);if(i>8&&f.state==='move'){ok=true;break;}}
    check(`внутри арены ${key} ${face} ${back}`,lo>=ARENA.x0&&hi<=ARENA.x1-4);check(`окончил ${key}`,ok&&Math.abs(f.y-ground(f.x))<1);
  }
}
/* горящий зал */
const pyre=()=>s.things.find(q=>q.tag==='pyre');
const plant=()=>{set(3290,-1,1);f.hp=f.hpMax*.3;hereAt(3244);P.inv=99;P.hp=P.chip=maxHp();testStep(20);f.pyreAt=-99;f.begin('move',1);duelGo(f,'pyre');f.surge=9;
  check('клинок в полу',waitFor(()=>f.barehand&&pyre(),90)&&waitFor(()=>pyre().t>pyre().T+.05,90));f.begin('recover',99);P.inv=0;return pyre();};
let q=plant();
hereAt(q.x+70);P.hp=P.chip=maxHp();P.inv=0;let was=P.hp;testStep(70);check('внутри круга не жжёт',P.hp===was);testShot('forge-hall-in');
hereAt(q.x-130);P.inv=0;was=P.hp;check('за кругом жжёт',waitFor(()=>P.hp<was,40));testShot('forge-hall-out');
/* четыре простых удара */
const beat=full=>{hereAt(q.x+34);P.face=-1;P.st=maxSt();P.inv=99;if(full){I.press('heavy');waitFor(()=>P.charge>.58,90);I.release('heavy');}else press('light');testStep(56);};
q=plant();let n=0;while(!q.off&&n<9){beat(false);n++;}
check('погашен простыми ударами: '+n,n===4&&f.state==='kneel'&&!(f.flame>0));
check('сам поднял обломок',waitFor(()=>!f.barehand&&!pyre(),500));
q=plant();beat(true);check('заряженного мало одного',!q.off||q.hp<=0);if(!q.off)beat(false);check('заряженный и простой гасят',!!q.off);
q=plant();hereAt(q.x+120);P.face=-1;P.inv=99;pSet('move');P.charge=1;ARMS.winter.mv.smash.wave();check('волна гасит',waitFor(()=>!!q.off,60)&&f.state==='kneel');testStep(12);testShot('forge-hall-ice');
/* сам вырывает */
q=plant();f.begin('move',1);f.hallT=.1;P.inv=99;f.cd=9;
check('вырвал горящий клинок',waitFor(()=>!f.barehand&&f.flame>0&&!pyre(),500));testShot('forge-hall-draw');
