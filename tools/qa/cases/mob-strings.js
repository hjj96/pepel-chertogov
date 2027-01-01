G.taken.jump=G.taken.parry=G.taken['guide-web']=1;
await testPlace("web",2692);
const s=northR(),casters=G.foes.filter(v=>v.school==='puppet'&&v.doll);
check('две пары',casters.length===2);
for(const f of casters){
  const p=f.doll;
  G.foes=[p,f];s.legendT=0;
  hereAt((p.x+f.x)*.5);
  G.god=false;P.inv=0;P.hp=P.chip=maxHp();
  f.aware=true;f.cool=0;f.face=f.toP();
  testStep(58);stillShot('strings-ready-'+f.home);
  const seal=northStaffGem(f);
  check('руна на камне',f.state==='chant'&&Math.hypot(seal.x-f.wx(f.tip[0]),seal.y-f.wy(f.tip[1]))<3);
  check('защищает своего воина',waitFor(()=>f.pupil===p,10)&&p.northGuard===f&&!s.bolts.length);
  for(const n of [4,14]){
    testStep(n);stillShot('strings-'+f.home+'-'+n);
    const q=silkControl(f);
    check('коромысло в руке',q.gx===f.wx(f.hand2[0])&&q.gy===f.wy(f.hand2[1]));
    for(const d of [-1,1]){
      const [x,y]=silkPuppetCurve(f,d,0),[a,b]=silkPuppetCurve(f,d,1);
      const h=d>0?p.hand:p.neck;
      check('точки крепления нити '+d,Math.abs(x-q.x+q.span*d)<.01&&Math.abs(y-q.y-q.tilt*d)<.01
        &&Math.abs(a-p.wx(h[0]))<.01&&Math.abs(b-p.wy(h[1]))<.01);
    }
  }
  check('воин наносит урон',waitFor(()=>P.hp<maxHp(),86)&&P.hp>0);
  stillShot('strings-hit-'+f.home);
  hereAt(f.x+47);testStep(10);stillShot('strings-cross-'+f.home);
  check('смотрит на воина после смены сторон',f.face===Math.sign(p.x-f.x));
  const [x,y]=silkPuppetCurve(f,1,.5);
  silkSmite(s,x-2,x+2,y-84,y-80,{});
  check('удар выше не зацепил нить',f.pupil===p);
  silkSmite(s,x-2,x+2,y-2,y+2,{});
  check('разрыв в точке пересечения',!f.pupil&&!p.northGuard&&f.stunned()&&p.stunned());
  stillShot('strings-cut-'+f.home);
  testStep(17);stillShot('strings-tug-'+f.home);
  check('Тянет обрывок нити',G.ft-f.recoilAt<.5&&f.stunned()&&!f.pupil);
  G.foes=[];testStep(130);
}
