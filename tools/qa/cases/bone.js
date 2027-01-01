await testPlace("bone",182,"move",-NAVE.A);
const s=northR(),T=G.taken,{A,B,C:low}=NAVE,foes=G.foes;
G.foes=[];T.jump=T.parry=1;G.banner=null;
function leap(d,target,h){
  I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),101);
  I.kl=I.kr=false;

  testStep(13);
  check('прыжок '+target,P.state==='move'&&!P.air&&Math.abs(P.x-target)<61&&rn(P.y)===-h);
}

hereAt(1373,A+37);P.face=1;
check('закрыт ход под колоколом',naveChain.off);stillShot('nave-bell');
press('light');testStep(16);
check('узел перерублен',s.bell>0);testStep(25);stillShot('nave-drop');
testStep(55);
check('колокол упал',T.sunkenBell&&!naveChain.off);
hereAt(NAVE_BELL,A);stillShot('nave-open');
use('Спуститься');check('у реки',waitFor(()=>P.state==='move'&&rn(P.y)===-B,480));
for(const l of LADDERS){
  hereAt(l.x,l.h0);use('подняться');
  check('лестница '+l.id,waitFor(()=>P.state==='move'&&rn(P.y)===-l.h1,480)&&!l.shut);
  use('спуститься');check('к основанию '+l.id,waitFor(()=>P.state==='move'&&rn(P.y)===-l.h0,480));
}
for(const d of [-1,1]){
  hereAt(d<0?1498:514,B);use('факел');
  stride(d<0?1455:761);
  for(const [x,z,u] of d<0?[...NAVE.steps].reverse():NAVE.steps){
    leap(d,(x+z)/2,B+u);
    if(u===61)stillShot('nave-water');
    stride(d<0?x+12:z-12);
  }
  leap(d,d<0?746:1470,B);
  stride(d<0?711:1480);
  check('огонь',s.lit>0&&!s.wet);
  check('засчитан переход',T.dryNave&&G.fires[northFires('bone')[1].i]);
}
hereAt(1498,B);use('факел');stride(1375);
check('вода гасит',s.wet&&!s.lit);
hereAt(NAVE_VEIL,B);use('фату');check('нашёл подсказку',northPin()?.x===NAVE_MILL);
hereAt(NAVE_MILL,B);use('затвор');testStep(120);stillShot('nave-mill');
check('открыто',northPin()?.x===NAVE_COMB&&s.spate>0&&s.drain>.31);
stride(NAVE_COMB);check('вода упала',s.drain>.9);
stillShot('nave-comb');use('гребень');
check('гребень найден',T.comb&&northPin().x===NAVE_VEIL);stride(NAVE_VEIL);
P.hp=5;use('Вернуть гребень');testStep(155);stillShot('nave-veil');
check('сёстры',T.combHome&&s.blessed&&P.hp===maxHp()&&s.brides.every(f=>f.dead));
testStep(41*60);check('вода вернулась',!s.drain);
hereAt(396,low);use('приказ');
hereAt(199,low);P.face=-1;
for(let i=0;i<5&&!T.oldWatch;i++){press('heavy');testStep(88);}
check('тонкая стена',T.oldWatch&&wallBy('silent-wall').off);stride(94);
use('факел');check('нужен огонь',!T['tale-bone']);stride(343);use('зажечь');
stride(92);use('поднести');testStep(98);stillShot('nave-captain');
check('тень',T['tale-bone']&&s.duty>0);testStep(310);
G.foes=s.steel;stride(402);use('печать');testStep(56);stillShot('nave-salute');
testStep(170);check('конец караула',T.shieldMarch===2&&s.steel.every(f=>f.gone)&&wallBy('ranks').off);
stride(740);stillShot('nave-guard');stride(1490);
for(const r of ROOMS)G.taken['r.'+r.id]=1;
showChart('bone');__save(CHART.cv,'nave-map');
check('указатель материалов не переполнен',VMAT.length<256);
