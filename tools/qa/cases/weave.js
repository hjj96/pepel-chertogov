await testPlace("web",170);
const s=northR(),T=G.taken,foes=G.foes;
G.foes=[];T.jump=T.parry=1;G.banner=null;
for(const q of s.webs)q.cut=true;
check('три яруса',LEDGES.length===12&&LADDERS.length===15);
for(const l of LADDERS){
  hereAt(l.x,l.h0);
  use(silkWood(l)?'подняться':'подняться по паутине');
  if(l.x===1756){testStep(63);stillShot('web-climb');}
  check('подъём '+l.x,waitFor(()=>P.state==='move'&&Math.abs(P.y+l.h1)<1));
  use('спуститься');check('к основанию '+l.x,waitFor(()=>P.state==='move'&&Math.abs(P.y+l.h0)<2));
}
function jump(x,h,dir,l){
  hereAt(x,h);
  I.kl=dir<0;I.kr=dir>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),101);
  I.kl=I.kr=false;
  check('переправа от '+x+' в сторону '+dir,(P.state==='land'||P.state==='move')&&!P.air&&!inPit(P.x)&&(l?P.x>l.x0-2&&P.x<l.x1+2&&-P.y===l.h:!l&&Math.abs(P.x-x)>57));
}
for(const [i,j] of [[0,1],[2,7],[7,9],[9,8],[3,4],[4,6],[5,10],[10,11]]){
  const a=LEDGES[i],b=LEDGES[j];jump(a.x1-10,a.h,1,b);jump(b.x0+10,b.h,-1,a);
}
for(const p of PITS)for(const d of [1,-1]){
  const a=d>0?p.x0-10:p.x1+10;
  jump(a,null,d);
  check('берег',d>0?P.x>p.x1:P.x<p.x0);
}
const l=LADDERS.find(o=>o.x===880);
hereAt(l.x-33,l.h0);press('light');testStep(66);
check('нить оборвана',l.off&&l.grow>1);stillShot('web-frayed');hereAt(l.x,l.h0);
check('к оборванной нити нельзя прицепиться',!ladderPrompt());
testStep(478);check('вновь сплетена',!l.off);
use('по паутине');testStep(134);check('вернулся наверх',P.y===-l.h1);
for(const q of s.webs)q.cut=false;
let q=s.webs[0];hereAt(q.x-32);press('light');testStep(72);
check('звонок срезан',q.cut&&!q.rang&&!q.empty&&G.foes.length===0);
q=s.webs[1];hereAt(q.x-34,q.h);P.burn=18;press('light');testStep(92);P.burn=0;
check('по нити прошёл огонь',q.cut&&q.empty&&!q.rang&&!G.foes.length);
q=s.webs[2];hereAt(q.x,q.h);testStep(12);stillShot('web-warn');
check('звонок',q.rang&&!q.cut&&s.snare>0);
testStep(42);stillShot('web-brood');check('вылупились на верхнем ярусе',q.empty&&G.foes.length===2&&G.foes.every(v=>v.hatch&&v.ledge?.h===q.h));
testStep(104);check('один выводок',G.foes.length===2);
check('мост удерживает паучков',G.foes.every(v=>!v.dead&&!v.sunk));
const top=G.foes[0];
top.x=1409;top.vx=106;top.set('stun');top.stunDur=2;top.base(.02);
check('при падении с верхнего яруса поймал средний',top.ledge?.h===58&&top.alt>0);
hereAt(1378,58);testStep(36);check('упал на доски',top.alt===0&&top.hitG);
for(const q of s.webs)q.cut=true;
const mage=foes.find(v=>v.school==='puppet'&&v.home===2750),doll=mage.doll;
G.foes=[mage,doll];hereAt(2710);
check('мёртвый воин',doll?.home===2634&&mage.friend()===doll);
mage.cast();testStep(4);stillShot('web-strings');
check('ожил',mage.pupil===doll&&doll.northGuard===mage);
silkSmite(s,2660,2700,-112,-88,{});
check('нить ярусом ниже цела',mage.pupil===doll);
hereAt(2678);press('light');testStep(20);stillShot('web-sever');
check('кукловод и мертвец оглушены',!mage.pupil&&!doll.northGuard&&mage.stunned()&&doll.stunned());
