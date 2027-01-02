/* Холод в руках кузнеца. Два погашенных столба одной короны сковывают ему ладонь, одного мало.
   Раскрытую ладонь нельзя бить простым ударом: он ловит клинок и бьёт лбом. Заряженный удар её морозит. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};G.roam=true;G.god=false;
await testPlace('forge',2922);
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');use('Войти');
check('Горнило',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
wield('winter');
const place=(x,face,d,hot)=>{I.clear();duelClear();pSet('move');Object.assign(f,{x,y:ground(x),face,phase:hot?2:1,snapped:hot,flame:hot?1:0,brand:hot?1:0,barehand:false,temp:.4});f.begin('move',1);hereAt(x+face*d);P.face=-face;P.st=maxSt();P.hp=P.chip=maxHp();P.inv=0;f.wait=f.wait0=0;};
const vents=()=>s.things.filter(q=>q.tag==='vent');
for(const face of [-1,1]){
  place(3300-face*130,face,150,true);duelGo(f,'crown');f.surge=9;
  check('Корону не закрыть щитом',DUEL.surt.moves.crown.unblock);
  check('Семь столбов',waitFor(()=>vents().length>=5,150));
  const row=vents();
  check('Столбы не сдвоены',row.every((q,i)=>!i||Math.abs(q.x-row[i-1].x)>=60));
  P.inv=9;
  const near=row.slice().sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x));
  near[0].cool(near[0],near[0].x,1);testStep(2);
  check('Одного столба мало',f.ache!=='palm');
  near[1].cool(near[1],near[1].x,1);testStep(2);
  check('Второй сковал руку',f.state==='hurt'&&f.ache==='palm');
  testStep(20);testShot('forge-quench-'+face);
  check('Снова в бою',waitFor(()=>f.state==='move'||f.state==='wind',160));
}
/* ладонь ловит */
place(3300,-1,46,false);duelGo(f,'palm');f.surge=9;
check('Ладонь открыта',waitFor(()=>f.state==='attack',60));
const was=P.hp;press('light');
check('Поймал клинок',waitFor(()=>f.state==='caught',60)&&P.state==='rebuff');
testStep(14);testShot('forge-caught');
check('Держит',P.state==='rebuff'&&Math.abs(Math.abs(P.x-f.x)-27)<9);
check('Ударил лбом',waitFor(()=>P.hp<was,60));
/* ладонь мёрзнет */
place(3300,-1,52,false);P.inv=9;I.press('heavy');check('Заряд',waitFor(()=>P.charge>.56,90));
duelGo(f,'palm');f.surge=9;check('Ладонь снова открыта',waitFor(()=>f.state==='attack',60));
const hp=f.hp;I.release('heavy');
check('Заряженный удар прихватил ладонь',waitFor(()=>f.state==='hurt'&&f.ache==='palm',60)&&f.hp<hp);
testStep(16);testShot('forge-palm-ice');
