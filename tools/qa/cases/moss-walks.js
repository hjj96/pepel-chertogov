// Обе стороны сходней под нагрузкой. На подходе от лестницы
// первая доска раньше уходила ниже следующей на целую ступень.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-delta']=1;
await testPlace("delta",1114);G.foes=[];
for(const sprint of [false,true])for(const [x,h,d,z] of [[1114,18,1,1365],[1375,21,-1,1250],[1880,12,1,1962],[1990,15,-1,1865]]){
  const joint=x<1450?1320:1906;
  hereAt(x,h);P.face=d;testStep(80);
  I.kr=d>0;I.kl=d<0;I.down.roll=sprint;
  let step=0;
  for(let i=0;i<290&&(P.x-z)*d<0;i++){
    const old=P.y;testStep();
    if(Math.abs(P.x-joint)<6)step=Math.max(step,Math.abs(P.y-old));
    if(P.air||P.y>0)throw Error('провал на стыке · '+[x,P.x,P.y]);
  }
  I.kr=I.kl=I.down.roll=false;
  check((sprint?'спринт от ':'переход от ')+x,(P.x-z)*d>=0&&step<1&&P.sprint===sprint);
  check('ось опоры · '+joint,floorY(joint,-30)===-(joint===1320?18:10));
}
for(const [x,h,peak] of [[1208,18,177],[1668,24,140]]){
  hereAt(x,h);testStep(100);
  if(V.h>=195&&V.land)check('конёк в кадре · '+x,V.gy+G.cam.h>=peak+2);
  if(x===1668&&V.land&&V.h>=195)check('конёк под шкалой здоровья',V.gy+G.cam.h>=peak+39);
  if(V.land&&V.h>=160)check('видно настил · '+x,V.h-V.gy-G.cam.h-P.y>24);
  stillShot('moss-roof-'+x);
}
hereAt(1435,-9);testStep(100);
check('у воды нет подъёма камеры',Math.abs(G.cam.h-heightAt(P.x))<1);
