await testPlace("inn",478);use('Халль');clickText('остаться');testStep(192);check('засада после ночлега',northR().ambush&&northR().lamps===3);spawnFoes();hereAt(2014);G.foes=[];G.god=false;P.hp=P.chip=maxHp();P.inv=0;
const hp=P.hp;const s=northR();
s.toss=.1;testStep(62);stillShot('inn-shelter');testStep(65);check('защита от камней',P.hp===hp&&s.once.shelter);
hereAt(2279);const rock=northOmen('rock',P.x,.11,19,{dmg:21,scree:true});testStep(32);check('без крыши ранен',P.hp<hp);G.god=true;spawnFoes();testStep(12);
const l=LEDGES[0];hereAt(694);use('Подняться');testStep(105);check('взошел в галерею',Math.abs(P.y+63)<3);
stride(760);stillShot('inn-ondeck');hereAt(631);P.face=1;
for(let i=0;i<10&&!l.off;i++){press('light');testStep(53);P.st=maxSt();hereAt(634);}
check('помост обрушен',l.off===true&&LADDERS[0].off);testStep(80);
const chest=G.chests[0];console.log(chest);hereAt(774);stillShot('inn-brokendeck');check('сундук упал',!chest.h&&level(yOf(chest)));
const [mx,my]=chSpot("inn",chest.x,0);
check('значок сундука вслед за обрушением',chMarks('inn').some(q=>q.s==='chest'&&Math.abs(q.x-mx)<1&&Math.abs(q.y-my)<1));
check('обломки лежат на земле',!G.bits.some(q=>q.still&&q.x>660&&q.x<839&&q.y+q.r<-38));
const prev=G.broke;for(const p of G.props.filter(p=>p.k==='deck'&&p.s==='ok'))smash(p,1,1.3);
testStep(120);stillShot('inn-collapse');check('обрушены все настилы',LEDGES.length===0&&G.broke-prev>=4&&G.foes.filter(f=>!!f.ledge).length===0);
spawnFoes();testStep(12);check('помосты восстановлены',LEDGES.every(l=>!l.off)&&LEDGES.length===5&&LADDERS.every(l=>!l.off));
G.god=true;G.foes=[];
const out=[];for(const p of PITS)for(const d of [1,-1]){
 atFire(0); pSet('move');P.x=d>0?p.x0-4:p.x1+4;P.y=ground(P.x);P.safe=P.x;P.face=d;
 I.clear();I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
 for(let i=0;i<55&&P.state!=='die';i++)testStep();
 const ok=(d>0?P.x>p.x1:P.x<p.x0)&&!P.air;out.push([p.x0,d,rn(P.x),P.state,ok]); if(!ok){console.log('FAIL',out.at(-1));}
}check('прыжки в обе стороны',out.every(v=>v.at(-1)));console.log("jumps",out.filter(q=>q.at(-1)).length,'/',out.length);
