// Лестницу проверяем с земли, сундук и находку — до и после разрушения.
// Опоры стоят не на краю рисунка, на несколько клеток в глубине досок.
const areas=__areas.length?__areas:['inn','harvest','barrows','wild','pass'];
for(const id of areas){
  await testPlace(id,80);G.foes=[];
  const boards=LEDGES.filter(l=>l.breakable);
  const items=G.chests.concat(northPrizes(id));
  const above=items.filter(o=>boards.some(l=>o.h===l.h&&o.x>=l.x0&&o.x<=l.x1));
  const ladders=LADDERS.filter(l=>boards.some(q=>q.id===l.deck));
  const bad=[];
  for(const l of boards){
    const deck=G.props.find(p=>p.id===l.id&&p.K.deck);
    if(!deck)bad.push([l.id,'нет опор']);
    for(const x of [l.x0+4,l.x1-4]){
      for(const p of G.props){
        if(p.K.deck||p.K.web||p.K.flag||p.s!=='ok')continue;
        const r=p.K.tree?7:p.w/2;
        if(Math.abs(x-p.x)<r+4&&p.y>-l.h-14&&p.y-p.h<ground(x)-3)bad.push([l.id,x,p.k,p.x]);
      }
      for(const o of above)if(o.h===l.h&&Math.abs(o.x-x)<(o.k?12:22))bad.push([l.id,x,o.k||'сундук',o.x]);
      for(const a of ladders)if(a.deck===l.id&&Math.abs(a.x-x)<14)bad.push([l.id,x,'лестница',a.x]);
    }
  }
  for(const l of ladders){
    hereAt(l.x);
    if(!G.prompt?.s.includes('Подняться'))bad.push(['лестница',l.x,G.prompt?.s]);
  }
  for(const p of G.props.filter(p=>boards.some(l=>p.id===l.id)))smash(p,1,1.3);
  testStep(110);
  if(ladders.some(l=>!l.off)||boards.some(l=>!l.off))bad.push(['остались висеть ступени']);
  for(const o of above){
    const chest=G.chests.includes(o),r=chest?17:7;
    const floor=ground(o.x);
    if(Math.abs(yOf(o)-floor)>2)bad.push([o.x,'висит',yOf(o),floor]);
    for(const p of G.props)if(p.s==='ok'&&!p.K.deck&&!p.K.tree&&!p.K.web&&!p.K.flag&&
        Math.abs(p.x-o.x)<r+p.w/2&&Math.abs(p.y-floor)<12)bad.push([o.x,'под ним',p.k,p.x]);
    G.foes=[];hereAt(o.x);testStep(12);
    if(!G.prompt?.s||(chest&&!/сундук|открыть|оглядеть|приподнять/i.test(G.prompt.s)))bad.push([o.x,'действие',G.prompt?.s]);
    hereAt(o.x+46);G.prompt=null;testShot('props-fallen-'+id+'-'+o.x);
  }
  console.log(id,boards.length,'настилов,',ladders.length,'лестниц,',above.length,'вещей',JSON.stringify(bad));
  check('опоры свободны и упавшие вещи доступны',boards.length&&!bad.length);
}
