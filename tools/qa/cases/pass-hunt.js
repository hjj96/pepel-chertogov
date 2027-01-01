G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",155);
const s=northR(),T=G.taken;
G.foes=G.foes.filter(f=>f.boss);
hereAt(854);
G.god=false;P.inv=0;P.face=1;
check('на карнизе',waitFor(()=>s.skadi&&s.skadi.t>.94,124));
const a=s.skadi;
check('опора под ногами',a.y===ground(a.x)-a.perch.h+1);stillShot('pass-hunter');
check('выстрел',waitFor(()=>s.bolts.some(b=>b.watch&&!b.friend),54));
check('летит к щиту',waitFor(()=>s.bolts.some(b=>b.x-P.x<47),56));stillShot("pass-flight");
press('block');
check('парирование',waitFor(()=>s.bolts.some(b=>b.friend),21));stillShot("pass-deflect");
check('личина расколота стрелой',waitFor(()=>T.mask0,128));testStep(45);stillShot('pass-broken');
G.god=true;
const n=northRelics();
for(const q of s.watch.slice(1)){
 hereAt(q.x-34);P.face=1;press('light');testStep(65);
 check('сбита личина '+q.x,q.silent&&T['mask'+q.i]);
}
check('стихла охота',T.northHunt&&northRelics()===1+n);
spawnFoes();hereAt(837);testStep(50);
check('знаки сняты навсегда',northR().watch.every(p=>p.silent)&&!G.props.some(p=>p.k==='frostMask')&&!northR().skadi);
