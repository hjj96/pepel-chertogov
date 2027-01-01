// Проверяем весь путь кузова, включая свесы на конечных станциях.
await testPlace('mine2',RAIL_STOPS[1],'move',-LOWER_PIT.B);
const {rail,D}=LOWER_PIT,[west,east]=RAIL_STOPS;
const obstacles=G.props.filter(p=>{
  const x=clamp(p.x,west,east),y=-rail.at(x);
  return p.s==='ok'&&Math.abs(p.x-x)<35+p.w/2&&p.y>y-42&&p.y-p.h<y;
});
check('по всей колее нет тары и груза',!obstacles.length);
const nest=G.foes.filter(o=>rn(-o.y)===D);
check('разделены пары пауков под эстакадой',nest.length>0&&nest.every((o,i)=>nest.slice(i+1).every(q=>Math.abs(o.x-q.x)>50)));
G.foes=[];
const chest=G.chests.find(c=>yOf(c)===-D);
hereAt(chest.x,D);use('сундук');testStep(112);
check('доступ к сундуку под рельсами',chest.open&&chest.k===1&&G.taken[chest.id]);
hereAt(chest.x+54,D);
stillShot('props-rail-chest');
