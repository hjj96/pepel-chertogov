G.taken.jump=G.taken.parry=1;await testPlace("burrow",3141,"move",-LARDER.C);
const s=northR(),f=G.foes.find(v=>v.saga==="cook");use('туман');
check('бой',waitFor(()=>G.inBoss&&f.state==='move',350));G.taken.plumSupper=1;
function serve(x){
  hereAt(x,18);f.x=x+67;f.face=-1;f.action='cast';f.unblock=true;f.begin('wind',1.03);f.scooped=false;G.god=false;P.hp=P.chip=maxHp();P.inv=0;
}
serve(3285);
testStep(56);stillShot("dunk-wind");
check('захват',waitFor(()=>s.dunk,60));const life=P.hp;
for(let i=0;i<8;i++){
 testStep(i?9:4);stillShot('catch-'+i);

}
testStep(62);console.log('left',P.x,P.y,P.hp,P.state);check('горячо',!s.dunk&&P.hp<life&&!P.air);
serve(3542);
check('захват ещё',waitFor(()=>s.dunk,119));const hp=P.hp;testStep(39);press('jump');testStep(17);stillShot('catch-away');
testStep(65);console.log('dodge',P.state,P.hp,hp,P.y);check('прыжок спас',!P.air&&!s.dunk&&hp===P.hp);
f.phase=1;G.god=true;hereAt(3317,18);f.x=3434;f.face=-1;
northWound(f,f.hpMax*.52);check('вторая фаза',f.phase===2);
check('отвлеклась',waitFor(()=>f.state==='taste',162));
for(let j=0;j<6;j++){testStep(27);stillShot('pie'+j);}
testStep(34);
f.x=3496;hereAt(3291,18);f.targetX=P.x;f.action='shot';f.begin('wind',.64);f.unblock=false;testStep(54);check('во второй фазе три блюда',s.dishes.length===3);
for(let j=0;j<3;j++){testStep(12);stillShot('fling'+j);}


combat(()=>f,()=>f.dead,5500);
testStep(348);stillShot('larder-after');
check('победа и черпак',G.won.burrow&&!G.inBoss&&owns('ladle')&&!s.dunk&&!s.dishes.length);
stride(3689);use('брод');await travelTo("ford");
check('к рогу на берегу',P.x<175);
hereAt(91);use('норы');await travelTo('burrow');
check('вернулся за туманом',P.x>3600&&P.y===-18&&G.bossDead);
