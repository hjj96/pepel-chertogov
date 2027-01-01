G.taken.jump=G.taken.parry=G.taken['guide-harvest']=G.taken['guide-delta']=1;
await testPlace("harvest",3274);
const f=G.foes.find(v=>v.school==='seer'),p=f.friend();
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
check('рядом косец',p?.northKind==='reaper');
G.foes=[p,f];f.cool=0;f.aware=true;
testStep(56);stillShot('ward-wind');
check('выбрала воина',f.ward===p&&f.face===Math.sign(p.x-f.x));
check('оберег',waitFor(()=>f.pupil===p,12)&&p.northGuard===f);
for(const n of [1,20,45]){
  testStep(n);stillShot('ward-cross-'+n);
  const a=northWard(f);
  check('из ладони',a.x===f.wx(f.hand2[0])&&a.y===f.wy(f.hand2[1]));
  check('до края оберега',Math.abs(Math.hypot((a.u-a.endX)/a.rx,(a.v-a.endY)/a.ry)-1)<.01);
}
check('косец попал',waitFor(()=>P.hp<maxHp(),90));
const hp=p.hp;
check('защита от удара',northWound(p,10)==='immune'&&p.hp===hp);
hereAt(p.x+198);stillShot('ward-edge');
check('удар по Провидице',northWound(f,10)==='hit'&&!p.northGuard&&!f.pupil&&!f.aura);
check('косец уязвим',northWound(p,10)==='hit'&&p.hp<hp);

await testPlace("delta",3044);
const s=northR(),[a,b]=s.singers;
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
for(const q of s.singers){q.cool=0;q.aware=true;}
testStep(54);s.legendT=0;stillShot('ward-pair-wind');
check('две сейдконы и один болотник',a.ward?.home===3082&&!b.ward&&b.state==='chant');
check('один оберег',waitFor(()=>a.pupil,15)&&a.pupil.northGuard===a&&!b.pupil);
stillShot('ward-pair-cast');
const v=s.bolts.find(q=>q.src===b);
check('вторая готовила яд',v?.kind==='venom'&&Math.hypot(v.x-v.vx*v.age-b.wx(b.hand2[0]),v.y-v.vy*v.age-b.wy(b.hand2[1]))<4);
testStep(14);stillShot('ward-pair-away');
check('урон по рыцарю',waitFor(()=>P.hp<maxHp(),84));
const target=a.pupil;a.aura=.1;testStep(12);
check('оберег истёк',!target.northGuard&&!a.pupil);
