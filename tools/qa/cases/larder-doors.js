G.roam=true;
await testPlace("mine2",2876,"move",-LOWER_PIT.C);
G.foes=[];hereAt(2879,LOWER_PIT.C);use('норы');await travelTo("burrow");
check('из рудника на верхний ярус',P.x<150&&rn(P.y)===-LARDER.A);
G.foes=[];stride(86);use('разлом');await travelTo('mine2');
check('выход к рельсам',P.x>2790&&rn(P.y)===-LOWER_PIT.C);
await testPlace("ford",91);
hereAt(91);use('норы');await travelTo('burrow');
check('к живой Поварихе с противоположной стороны',P.x===northFires('burrow').at(-1).x+SEAT&&rn(P.y)===-LARDER.C&&!G.bossDead);
for(const [i,p] of northFires('burrow').entries()){
  G.fires[p.i]=true;roamTravel(p.i);
  await travelTo("burrow");
  check('огонь '+p.name,Math.abs(P.x-p.x)<29&&rn(P.y)===-p.h);
}
