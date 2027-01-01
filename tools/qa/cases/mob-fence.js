G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("pass",1021);
let f=G.foes.find(v=>v.enchant);
const home=f.home;
const enter=(d,range)=>{
  f=sagaFoe('enchanted',home,{face:d});
  G.foes=[f];G.hurls=[];G.waves=[];
  P.singe=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;
  pSet('move');hereAt(home+range*d);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;f.cool=2;
};

G.seen.fend=G.seen.foil=true;
for(const d of [-1,1]){
  enter(d,23);testStep(16);drawFrame(1/60);
  const before=f.enchant;
  if(d>0)f.coatT=0;
  const fence=f.fencePose.bind(f),full=f.hp;
  let calls=0;
  f.fencePose=()=>{calls++;return fence();};
  f.fend(1.05,true);
  for(let i=0;i<13;i++){testStep();f.draw();}
  calls=0;testShot('fence-ready-'+d);
  check('Один подъём клинка перед парированием',calls===1&&f.wy(f.tip[1])<f.y-41&&f.wy(f.tip[1])<f.wy(f.hand[1])-18);
  const w=toolOf(f.L),base=WEAPON.rusty;
  check('Стихия меняет сталь, сохраняя рукоять и гарду',(f.enchant!==before)===(d>0)&&w.len===base.len&&
    w.b.get(w.px+5,w.py)===hex(NORTH_COL[f.enchant])&&w.b.d.every((v,i)=>i%w.b.w>=w.px+4||v===base.b.d[i]));
  press('light');
  check('Отбил лёгкий удар без потери здоровья',waitFor(()=>f.state==='foil'&&P.state==='rebuff',28)&&f.hp===full);
  waitFor(()=>f.t>.08,22);calls=0;testShot('fence-foil-'+d);
  check('Отвод проходит под шкалой здоровья',calls===1&&f.wy(f.tip[1])>f.y-headOf(f)+6);
  check('Мечник ответил рубящим',waitFor(()=>f.state==='atk'&&f.atk===DR.slash,24));
  calls=0;testShot('fence-reply-'+d);
  check('Вышел из стойки и ранил рыцаря',calls===0&&waitFor(()=>P.hp<maxHp(),45));
}
