/* Каждый удар Сурта достаёт ровно туда, куда приходит остриё: в обе стороны, полосой, огнём и обломком.
   Запас в семь клеток даёт тело рыцаря, расхождение с нарисованным клинком не больше десяти. */
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};G.roam=true;
await testPlace('forge',2922);
const s=northR(),f=G.foes.find(v=>v.saga==='surt');
G.foes=[f];BAG.arms.push('winter');use('Войти');
check('Горнило',waitFor(()=>G.inBoss&&P.state==='move'&&f.state==='move',290));
const M=DUEL.surt.moves,FIRE=['cutA','cutB','cutC','reap','fan'],FIST=['jab','hook','smash'];
/* удар показываем на месте, рыцарь далеко: меряем дальнюю точку клинка за время касания */
function measure(k,face){
  const fire=FIRE.includes(k),fist=FIST.includes(k),two=fire||fist||k==='stub';
  duelClear();Object.assign(f,{x:3260,y:ground(3260),face,phase:two?2:1,snapped:two,flame:fire?1:0,brand:fire?1:0,barehand:fist,hallT:99,temp:.3,rimeUntil:0,poise:f.poiseMax,lift:0,outAt:f.duelT});
  f.begin('recover',.5);hereAt(3260+face*230);P.inv=99;testStep(20);f.begin('move',1);duelGo(f,k);f.surge=9;f.wait=f.wait0=0;
  let far=-99,low=-99;
  for(let i=0;i<220;i++){
    testStep();if(f.state==='recover'||f.state==='move')break;if(f.state!=='attack')continue;
    drawFrame(1/60);const r=sagaLordArt.rig(f),a=r?.a;if(!a)continue;
    /* голые руки: меряем дальний кулак */
    if(FIST.includes(k)){far=Math.max(far,r.hand[0]+4,r.off[0]+4);low=Math.max(low,r.hand[1],r.off[1]);continue;}
    if(!a.tip)continue;
    far=Math.max(far,a.tip[0]-a.ox);low=Math.max(low,a.tip[1]-a.oy);
  }
  return [far,low];
}
const list=['chop','wrench','sweep','back','upper','cutA','cutB','cutC','reap','fan','stub',...FIST],seen=list.map(k=>[k,measure(k,1),measure(k,-1),M[k].hi+7]);
for(const [k,r,l,hi] of seen)console.log(k,r.map(v=>v.toFixed(1)).join(' '),'касание до',hi);
for(const [k,r,l,hi] of seen){
  check('остриё и касание: '+k,Math.abs(r[0]-hi)<=10);
  check('в обе стороны одинаково: '+k,Math.abs(r[0]-l[0])<1.5);
  check('клинок не под полом: '+k,r[1]<=7);
}
