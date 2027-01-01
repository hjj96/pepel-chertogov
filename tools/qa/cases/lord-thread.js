/* Петля в руке Пряхи. Пока нить натянута, её можно срезать — и вся
   пряжа, что ждёт над поляной, падает, а Пряха теряет руку. */
await testPlace('web',4100);
const f=G.foes.find(v=>v.saga==='spinner'),s=northR(),tags=k=>(s.things||[]).filter(q=>q.tag===k&&!q.gone);
G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;f.rouse();G.taken.jump=1;
const mid=(ARENA.x0+ARENA.x1)/2;
function hang(key,d,phase){
  duelClear();s.snare=0;const x=mid-60*d;
  Object.assign(f,{x,y:ground(x),lift:0,face:d,aware:true,cd:9,surge:9,puff:0,phase,poise:f.poiseMax});
  hereAt(x+d*66);Object.assign(P,{face:-d,vx:0,hp:maxHp(),st:maxSt(),inv:0});I.clear();
  f.begin('move',1);duelGo(f,key);f.surge=9;f.wait=0;
}
for(const key of ['needles','loom'])for(const d of [1,-1]){
  hang(key,d,key==='loom'?2:1);testStep(3);
  const loop=tags('knot')[0];check('Петля в руке · '+key+' '+d,!!loop);
  check('До натяжения срезать нельзя · '+key+' '+d,duelCut(loop.box(loop)[0]-6,loop.box(loop)[0]+6,ground(f.x)-38,ground(f.x)-16,{})===0);
  /* ждём, пока над поляной повиснут нити, и рубим */
  check('Пряжа повисла · '+key+' '+d,waitFor(()=>tags(key==='loom'?'wire':'needle').length>2,200));
  hereAt(f.x+d*66);P.face=-d;P.hp=maxHp();P.inv=0;stillShot('loop-'+key+d);press('light');
  check('Клинок срезал нить · '+key+' '+d,waitFor(()=>!tags('knot').length,24)&&f.state==='hurt'&&f.duelT-f.frayAt<.1);
  check('Вся пряжа упала · '+key+' '+d,!tags('wire').some(q=>q.t<q.T)&&!tags('needle').some(q=>q.t<q.T));
  const hp=P.hp;testStep(13);stillShot('fray-'+key+d);testStep(30);check('После обрыва урона нет · '+key+' '+d,P.hp===hp&&f.state==='hurt');
}
/* сломанная стойка тоже роняет петлю */
hang('needles',1,1);testStep(24);f.breakGuard();testStep(8);
check('Оглушение прервало шитьё',!tags('knot').length&&f.state==='kneel');
