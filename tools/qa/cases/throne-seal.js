G.taken.jump=G.taken.parry=G.taken["guide-throne"]=1;
G.roam=true;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("throne",116);
const s=northR(),v=s.watch,N=NIGHTWATCH,k=G.foes.find(f=>f.boss);
G.foes=[k];
check("в ожидании",k instanceof VigilKing&&!k.aid);
hereAt(LASTHALL.trap);use("Спуститься");
check('в подклете',waitFor(()=>P.y===LASTHALL.low&&P.state==='move'));testStep(56);
for(const [n,i] of N.order.entries()){
  stride(N.marks[i]-20);use(N.names[i]);testStep(36);
  check("скол "+n,v.count===n+1);
}
check("нашлись все",G.taken.watchRest);
stride(LASTHALL.trap);use('Подняться');check('порог',waitFor(()=>P.y===0&&P.state==='move'));testStep(65);
stride(FOGX-42);testStep(35);stillShot("last-buckle");use("Войти");
check('без перезагрузки',waitFor(()=>G.inBoss&&k.aware&&P.state==='move',244)&&G.foes.includes(k));
console.log('вошёл',G.taken.watchRest,k.state,k.x,k.aid,k.saved);
check('Кари услышал ещё до отдыха',k.aid&&!k.saved);
check('караул на месте',kariGuard()===1&&KFX.k===k&&watchPages()[7].label.includes('Щит Кари'));
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
function wave(){
  KFX.pil.length=0;castPillars(0,.29);
  const danger=KFX.pil.find(p=>p.a>=ARENA.x0+107&&p.z>=p.a+31);
  P.x=rn((danger.a+danger.z)/2);P.y=ground(P.x);
  const all=KFX.pil.length;
  for(let i=0;i<21;i++)vigilStep(s,1/60);
  return all-KFX.pil.length;
}
const old=P.hp;
P.inv=.51;
check("уход от удара сохраняет помощь",wave()===0&&P.hp===old&&k.aid&&!k.saved);
P.inv=0;
check("свой столп исчез, соседние бьют",wave()===1&&P.hp===old&&k.saved&&!k.aid);
check("щит погас",v.after&&kariGuard()===2&&watchPages()[7].label.includes("исполнил"));
check("щит рядом со шлемом",Math.abs(v.after.at-P.x)>=29);
G.cam.x=camAt(P.x);stillShot("last-shield");
check("дважды не прикроет",wave()===0&&P.hp<old);
