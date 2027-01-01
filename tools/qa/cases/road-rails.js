// Проверяем именно сырые пиксели. Обводка и общая тень под предметом
// не должны склеивать оторванную стойку, ткань или звено цепи.
for(const id of ['inn','harvest','barrows']){
  await testPlace(id,90);
  const boards=G.props.filter(p=>p.k==='deck'&&p.roadDeck);
  check('пять пролётов '+id,boards.length===5);
  for(const p of boards){
    const l=ledge(p.id),x0=rn(p.x)-p.ax,top=p.ay+p.on-l.h;
    const c=testParts(p.raw.canvas(),p.ay+p.on,x0);
    check(p.id+' вся конструкция связана с землёй',c.all.length===1&&c.all[0].weighted>0);
    const legs=[l.x0+4,l.x1-5];
    if(p.rung!=null){
      legs.push(p.rung-6,p.rung+5);
      for(let y=top-24;y<top-2;y++)for(let dx=-7;dx<=7;dx++){
        if(p.raw.get(p.rung+dx-x0,y)>>>24)throw Error('выход загорожен '+[p.id,y,dx]);
      }
    }
    for(const x of legs){
      const bottom=p.ay+p.on-rn(heightAt(x));
      for(let y=top;y<bottom;y++){
        if(!(p.raw.get(x-x0,y)>>>24))throw Error('разрыв опоры '+[p.id,x,y,bottom]);
      }
    }
    check('подошвы и лестницы '+p.id,true);
  }
}
