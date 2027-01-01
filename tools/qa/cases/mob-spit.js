G.taken.jump=G.taken.parry=G.taken['guide-web']=1;
await testPlace('web',688);
const s=northR(),f=G.foes.find(v=>v.school==='spitter'),h=f.ledge.h;
G.foes=[f];s.legendT=0;
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
f.aware=true;
for(const d of [-1,1]){
  hereAt(f.home+d*124,h);
  f.cool=0;f.face=f.toP();
  check('подняла лапки',waitFor(()=>f.state==='chant',6));
  testStep(22);stillShot('spit-weave-'+d);
  testStep(16);stillShot('spit-ready-'+d);
  const x=f.wx(f.tip[0]),y=f.wy(f.tip[1]);
  check('сгусток у клыков',f.state==='chant'&&!s.bolts.length&&Math.abs(x-f.x-16*d)<1&&Math.abs(y-f.y+14)<1);
  testStep();stillShot('spit-free-'+d);
  const b=s.bolts.find(q=>q.src===f);
  check('паутина летит от челюсти',b?.kind==='web'&&b.vx*d>0&&Math.abs(x-(b.x-b.age*b.vx))<1&&Math.abs(y-(b.y-b.age*b.vy))<1);
  testStep(9);stillShot('spit-open-'+d);
  testStep(16);stillShot('spit-fly-'+d);
  const hp=P.hp;f.cool=8;
  check('нить ловит ноги и наносит урон',waitFor(()=>s.snare>1,70)&&!s.rope&&P.hp<hp&&P.hp>0);
  stillShot('spit-caught-'+d);
  testStep(131);
  check('нить ослабла',s.snare<=0&&P.state==='move'&&!s.bolts.length);
}
hereAt(f.x-85,h);f.cool=0;
check('новый замах',waitFor(()=>f.state==='chant',30));
testStep(22);northWound(f,5);testStep(22);
check('удар сорвал плевок',!s.bolts.length&&!f.dead&&f.state!=='chant');

// У кукловода без воина остаются чары крови.
G.foes=[];const caster=sagaCall('puppet',P.x+82,{aware:true,ledge:f.ledge});
caster.cast();
check('кукловод не мечет сети',s.bolts.length===1&&s.bolts[0].kind==='blood'&&s.bolts[0].src===caster);
