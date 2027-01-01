G.taken.jump=G.taken.parry=G.taken['guide-web']=1;
await testPlace("web",2726);
G.god=false;P.inv=0;P.hp=P.chip=maxHp();
const roles=['rune','seer','dark','mirror','puppet'];
const original=WEAPON.runestaff.b.d.slice();
const choir=G.foes=roles.map((role,i)=>sagaFoe(role,2576+i*58+(i>2?54:0),{aware:true,cool:0}));
for(const f of choir){f.cool=0;f.face=f.toP();}
testStep(56);stillShot('cowls-wind');
check('разный крой',new Set(choir.map(f=>f.L.head)).size===roles.length&&LOOK.runner.head==='runner');
check('сукно всех пяти школ',new Set(choir.map(f=>f.L.torso.r[2])).size===roles.length&&LOOK.runner.torso.r[2]===GD.teal[2]);
for(const f of choir){
  const c=f.L.head;
  check(f.school+' · два глаза',faceOf(c).eyes.length===2);
  check(f.school+' · посох с камнем',f.state==='chant'&&f.L.fx.tool().b!==WEAPON.runestaff.b);
  f.hurt({dmg:120,poise:36,dir:1,w:1,push:0});
  check(f.school+' · прервали',f.dead);
}
testStep(20);stillShot('cowls-fall');
testStep(18);stillShot('cowls-down');
check('капюшоны на месте',choir.every(f=>f.L.head!=='runner'&&f.eyes.length===0&&f.buf.d.some(c=>f.L.cape.includes(c))));
check('общий посох не изменился',WEAPON.runestaff.b.d.every((p,i)=>p===original[i]));
