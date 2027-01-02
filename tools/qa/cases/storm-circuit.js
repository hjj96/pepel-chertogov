/* Ряд из трёх молний зовут одну за другой по следу рыцаря. Возвращённая
   гасит остаток ряда, чужая метка живёт по своим часам. Без ответа змей
   выносится из-за края: стоящего сносит, перекатом он проходит мимо. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.fires.fill(true);G.lv={hp:9,st:5,str:8};
await testPlace("storm",2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей вышел',waitFor(()=>G.inBoss&&f.state==='move',420));
const mid=(ARENA.x0+ARENA.x1)/2;
const fresh=()=>{pSet('move');P.vx=0;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;G.god=false;};
const soar=x=>{f.poise=f.poiseMax;f.begin('move',1);for(let i=0;i<60;i++){f.cd=9;P.inv=9;testStep();}s.marks=[];s.bolts=[];fresh();hereAt(x);duelGo(f,'soar');f.surge=9;check('Ушёл в небо',waitFor(()=>f.state==='soar',120));};
/* стоит на месте: все три метки под ним, первая бьёт */
soar(mid);let all=new Set(),order=[];
waitFor(()=>{for(const m of s.marks)if(m.chain&&!all.has(m)){all.add(m);order.push(G.t);}return all.size===3;},300);
const row=[...all];
check('Три молнии одного ряда',row.length===3&&row.every(m=>m.chain===row[0].chain&&m.src===f));
check('Одна за другой',order[1]-order[0]>.3&&order[2]-order[1]>.3);
testShot('storm-row');
check('Стоящего достало',waitFor(()=>P.hp<maxHp(),90));
/* уходит от молний шагом, потом перекатом сквозь бросок из-за края */
soar(mid-90);{const hp=P.hp;I.kr=true;
 check('Сверкнула первая',waitFor(()=>s.marks.length,300));
 check('Идёт из-за края',waitFor(()=>{if(P.x>ARENA.x1-70)I.kr=false;return f.dive?.s==='rush';},400));I.kr=false;
 check('Молнии мимо идущего',P.hp===hp);
 const w=f.serpent;check('Близко',waitFor(()=>(P.x-w.x)*w.dir<104,200));
 P.face=-w.dir;pSet('move');I.press('roll');testStep();I.release('roll');testStep(34);
 check('Перекатом сквозь змея',P.hp===hp&&f.state==='soar');}
check('Вернулся на место',waitFor(()=>f.state==='move',200));
/* стоящего из-за края сносит */
soar(mid);waitFor(()=>f.dive?.s==='edge',400);fresh();{const hp=P.hp;check('Стоящего снесло',waitFor(()=>P.hp<hp,160));}
waitFor(()=>f.state==='move',260);
/* вторая молния ряда возвращена: третья гаснет, чужая остаётся */
soar(mid);const other=northOmen('storm',ARENA.x1-50,6,14,{src:f,dmg:2});P.inv=9;
all=new Set();check('Вторая метка',waitFor(()=>{for(const m of s.marks)if(m.chain)all.add(m);return all.size===2;},300));
{const m=[...all][1];waitFor(()=>m.delay-m.t<.35,90);fresh();P.inv=0;hereAt(m.x);const hp=P.hp;press('jump');testStep(8);press('light');
 check('Вторая вернулась',waitFor(()=>s.bolts.some(q=>q.returned),30));
 testStep(4);stillShot('storm-split');
 check('Третьей не будет',waitFor(()=>f.state==='stun',160)&&!s.marks.some(q=>q.chain&&!q.done)&&P.hp>=hp);
 check('Чужая метка осталась',!other.done&&s.marks.includes(other));}
