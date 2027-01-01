G.taken.jump=G.taken.parry=G.taken.art=1;
await testPlace("road",835);
G.props=G.props.filter(p=>p.x<818||p.x>1090);
BAG.arms.push(...ELEMENT_STAVES,'staff');G.god=true;
const foe=(d)=>{const f=new Berserk(P.x+d,{hpMax:2000,sight:1,poiseMax:990,staMax:999,res:{fire:1,ice:1,storm:1}});
 f.update=()=>{};f.under=false;f.aware=true;f.face=-1;G.foes.push(f);return f;};
function reset(id){
 G.stop=G.slow=0;G.foes=[];G.fx=[];G.rings=[];G.cards=[];G.parts=[];G.bursts=[];G.lamps=[];G.floats=[];
 I.clear();I.t1=-9;wield(id);P.st=maxSt();P.might=P.charge=0;P.rollT=P.guarded=P.ranT=9;
 hereAt(835);P.face=1;
}
const shots=()=>G.fx.find(q=>q.cast?.arm===BAG.arm);
for(const id of ELEMENT_STAVES){
 const key=id.slice(0,-5);
 for(const level of [0,1,2]){
  reset(id);const f=foe(133),b=foe(174);
  if(level===2){I.press('heavy');testStep(37);stillShot('sign-'+key);
    check(key+' замкнул кольцо',waitFor(()=>P.charge>=1,47));stillShot('ready-'+key);I.release('heavy');}
  else press(level?'heavy':'light');
  check(id+' выстрел '+level,waitFor(shots,45)&&shots().cast.level===level);
  const u=shots();check('из камня',Number.isFinite(u.x+u.y)&&u.x>P.x+30&&f.hp===f.hpMax);
  testStep(4);stillShot(key+'-'+level+'-flight');
  check(id+' цель на расстоянии',waitFor(()=>f.hp<f.hpMax,42));
  testStep(5);stillShot(key+'-'+level+'-hit');
  testStep(48);console.log(key,level,f.hpMax-f.hp,b.hpMax-b.hp,f.sta,b.sta);
  if(level===0)check('первый враг заслонил второго',b.hp===b.hpMax);
  if(level>0)check('достал второй ряд',b.hp<b.hpMax);
  if(key!=='wind')check('стихия',elOf(f,key)?.at>0);
  else check('ветер оттолкнул',f.vx>0);
 }
 reset(id);const f=foe(141);P.might=.5;
 I.press('block');testStep(15);press('heavy');I.release('block');
 check(id+' приём',waitFor(()=>P.art,25));testStep(27);stillShot('art-'+key);
 testStep(92);check('приём достал',f.hp<f.hpMax&&!P.art);
 reset(id);P.might=1;foe(113);I.press('heavy');testStep(72);I.release('heavy');
 check('Руна силы вложена',waitFor(()=>shots()?.cast.rune,38)&&P.might===0);
}
