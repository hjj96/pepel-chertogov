await testPlace('delta',2142);
const s=northR(),T=G.taken;
T.parry=T.jump=1;T['guide-delta']=1;G.foes=[];G.banner=null;
s.legendT=0;
function leapFrom(x,h,d,a,b,z) {
  hereAt(x,h);
  I.kl=d<0;I.kr=d>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),101);
  I.kl=I.kr=false;
  // На берегу сравниваем с высотой земли под ногами, на помосте — с заданным ярусом.
  const target=z??heightAt(P.x);
  check('прыжок от '+x+' в '+a+'..'+b, !P.air&&P.x>a-1&&P.x<b+1&&Math.abs(P.y+target)<6&&!mireOf(P.x));
  testStep(13);
}

hereAt(2130,14);use('зарубки');
hereAt(2272);use('подняться');check('к первому щиту',waitFor(()=>P.state==='move'&&rn(P.y)===-52));
s.legendT=0;stillShot('reed-first');
leapFrom(2301,52,1,2337,2477,91);
leapFrom(2360,91,-1,2202,2312,52);
leapFrom(2456,91,1,2508,2563,52);
leapFrom(2517,52,-1,2337,2477,91);
leapFrom(2552,52,1,2586,2660,86);
leapFrom(2600,86,-1,2508,2563,52);
for(const [a,b] of MOSS_MARKS){
  const y=heightAt(a-7),z=heightAt(b+7);
  leapFrom(a-7,y,1,b,b+34);
  leapFrom(b+7,z,-1,a-36,a);
}
hereAt(2370,91);use('река');check('ложная нота',!s.hang);testStep(42);
for(const [i,d] of s.reeds.entries()){
  hereAt(d.x+(i===2?-27:26),d.base);P.face=i===2?1:-1;press('light');testStep(45);
  check('щит '+d.name+' отвечает на удар',s.hang===i+1);
  if(i===1){s.legendT=0;stillShot('reed-second');}
}
check('открыта гать',T.mossSpan);
testStep(113);s.legendT=0;hereAt(2651);stride(2831);stillShot('reed-span');
check('сухо',P.y< -5&&!P.mud);stride(2978);stride(2678);
check('прошёл обратно',!P.mud);
hereAt(2597,86);use('сундук');testStep(99);stillShot('reed-loot');
check('второй сундук',G.chests[1].open);
spawnFoes();const v=northR();hereAt(2823,11);testStep(7);check('гать после отдыха',P.y< -5&&v.span===1&&!ledge('reed-span1').off);
