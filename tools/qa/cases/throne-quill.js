G.taken.jump=G.taken.parry=G.taken['guide-throne']=1;G.fires.fill(true);
await testPlace("throne",116);G.god=true;
const k=G.foes.find(v=>v.saga==="lordking");
hereAt(FOGX-38);use('Войти');check('Проснулся',waitFor(()=>G.inBoss&&k.state==='idle',480));
const x=(ARENA.x1+ARENA.x0)/2;let worst=0;
for(const d of [1,-1]){
 for(const rune of Object.keys(KRN)){
  hereAt(x+d*48);k.x=x;k.vx=0;k.face=d;k.arm=null;k.g=0;k.phase=2;k.queue=null;k.set('idle');
  k.write({k:rune,plan:[KRA.cutA]});k.wr.echo=rune==='spear';
  let largest=0;
  for(let i=0;i<Math.ceil(k.wr.T*60);i++){
    testStep(1);g.save();k.draw();g.restore();
    const w=k.wr;if(!w)break;
    const q=krTip(w.k,w.u),[a,b]=k.spot();
    const err=Math.hypot(k.wx(k.tip[0])-a-q[0]*10,k.wy(k.tip[1])-b-q[1]*10);
    largest=Math.max(err,largest);
    if(rune==='spear'&&[12,23,30].includes(i))stillShot('pen-'+d+'-'+i);
  }
  worst=Math.max(worst,largest);console.log(d,rune,largest);
 }
}
console.log('Самая большая ошибка',worst);
check('Острие у штриха',worst<.55);
// Один и тот же кадр с неподвижными часами не добавляет сведений.
k.traces=[];k.prevStroke=null;k.prevT=0;k.words=2;
P.st=30;P.t=.17;P.state='atk1';k.observe();k.observe();
check('Увидел один замах',k.traces.length===1&&k.traces[0].k==='sword');
hereAt(x-49);P.face=1;k.x=x;k.face=-1;k.vx=0;k.set('idle');
k.sayT=-10;k.decide(49);const w=k.wr;
check('Перенял меч',w.echo&&w.k==='sword'&&k.replies===1);
check('Пишет золотом',waitFor(()=>w.u>.37,24));
stillShot('echo-writing');
press('light');
check('Сорвал свой знак',waitFor(()=>k.reclaimed&&k.reclaimed.k==='sword',18));
check('Силы вернулись',!k.wr&&k.state==='recoil'&&P.st>=45);
testStep(20);stillShot('echo-reclaim');
testStep(18);stillShot('echo-back');
