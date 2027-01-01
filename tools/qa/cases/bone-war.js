await testPlace("bone",184,"move",-NAVE.A);
const s=northR(),T=G.taken,{A,B,C:low}=NAVE,foes=G.foes;
T.jump=T.parry=1;G.banner=null;
const iron=foes.find(f=>f.northKind==='spear'&&f.home===1502);
G.foes=[iron];hereAt(1373,A+37);P.face=1;
stillShot('nave-fight-bell');press('light');testStep(121);
check('боевой колокол',T.sunkenBell&&iron.dead);
const active=s.steel.slice(0,4);G.foes=s.steel.concat(s.scribe);
s.legendT=0;hereAt(472,low);testStep(42);stillShot('nave-formation');
check('строй смотрит на игрока',active.every(f=>f.face===-1));
for(let i=0;i<2;i++){
  const group=s.steel.slice(i*4,i*4+4);
  if(i)stride(923);
  for(let n=0;n<3400&&group.some(f=>!f.dead);n++){
    const f=closest(group);P.face=Math.sign(f.x-P.x)||1;
    const dist=Math.abs(P.x-f.x);
    I.kl=dist>29&&P.face<0;I.kr=dist>29&&P.face>0;
    if(P.st>30&&n%16===0&&dist<49){I.press('heavy');I.release('heavy');}
    testStep();
    if(!wallBy('ranks').off&&G.foes.some(o=>!o.dead&&o.x>1453))throw Error('протиснулись сквозь решётку');
    if(n===269&&i===0)stillShot('nave-break');
  }
  I.kl=I.kr=false;
  check('победа над строем '+i,group.every(f=>f.dead));testStep(81);
  if(!i)check('решётка ещё закрыта',!T.shieldMarch&&!wallBy('ranks').off);
}
check('решётка открыта',T.shieldMarch===1&&wallBy('ranks').off&&s.gate>=1);
G.foes=[];stride(1470);stillShot('nave-iron');
