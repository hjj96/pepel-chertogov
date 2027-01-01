// Проверяем пиксели именно игровых слоёв при свежем входе.
// У Трона верхняя галерея уходит в потолок, ей посвящён joints-throne.
for(const id of ['forge','wild','barrows','web','inn','harvest']){
  await testPlace(id,140);
  const parts=testParts(W.back);
  check(id+' · у крупных деталей есть опора',parts.all.every(q=>q.weighted||q.sz<14));
  if(id==='forge'){
    const part=parts.id;
    check('дымоход соединён с основанием печи',part(2652,-143)&&part(2652,-143)===part(2586,-26));
  }
  if(id==='wild'){
    const decks=G.props.filter(p=>p.k==='deck'&&p.rung!=null);
    check('остались лестницы',decks.length>0);
    for(const p of decks){
      const l=ledge(p.id),u=p.ax+p.rung-rn(p.x),v=p.ay+p.on-l.h;
      for(let i=-5;i<=5;i++)for(let j=-15;j<=-4;j++)
        if(p.raw.get(u+i,v+j)>>>24)throw Error([p.id,'поперёк лестницы',u+i,v+j]);
      check(p.id+' · чистый выход',u>5&&v>15&&u+5<p.raw.w);
    }
  }
  if(id==='barrows'){
    const lamps=G.props.filter(p=>p.k==='candela');
    check('подсвечники вне арок и опор звонниц',lamps.length===8&&lamps.every(c=>
      YARD_GATES.every(x=>Math.abs(x-c.x)>=75)&&YARD_BELLS.every(x=>Math.abs(x-c.x)>=68)));
  }
}
