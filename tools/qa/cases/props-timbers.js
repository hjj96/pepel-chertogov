// Из tools/qa запустить FRAMES=1 node run.cjs props-timbers props-decks
// Для одной земли, например, AREAS=harvest FRAMES=1 node run.cjs props-timbers
for(const id of __areas.length?__areas:['inn','harvest','barrows','wild','pass']){
  await testPlace(id,90);
  const boards=G.props.filter(p=>p.k==='deck'&&p.roadDeck);
  const layers=new Map(),paint=g.drawImage;
  let row=0;
  try{
    g.drawImage=c=>{layers.set(c,{row,n:layers.size});};
    for(;row<2;row++)drawProps(x=>x,y=>y,LEVEL_W,row,.016);
  }finally{g.drawImage=paint;}
  // Горшок под мельничными мостками и деревце в лесу раньше
  // попадали в задний проход, а раскос закрывал их во втором.
  let cargo=0;
  for(const d of boards){
    const board=layers.get(d.cv);
    if(board?.row!==0)throw Error('пропала опора '+d.id);
    for(const p of G.props){
      if(p.K.deck||p.K.flag||Math.abs(p.x-d.x)>d.ax+p.ax)continue;
      if(!(layers.get(p.cv)?.n>board.n))throw Error('за раскосом '+[d.id,p.k,p.x]);
      cargo++;
    }
  }
  check(id+' · '+boards.length+' помостов, '+cargo+' вещей',boards.length&&cargo);
  if(id!=='harvest')continue;
  const deck=boards.find(p=>p.id==='harvest-deck1'),l=ledge(deck.id);
  const bow=G.foes.find(f=>f.ledge===l),box=G.chests.find(c=>c.h===l.h&&c.x>=l.x0&&c.x<=l.x1);
  check('лучник и сундук на настиле',bow&&box);
  G.foes=[bow];hereAt(l.x0+32,l.h);
  I.kr=true;testStep(16);
  check('разбег',P.x>l.x0+41&&P.y===-l.h);
  function frame(n){
    G.shake=0;G.cam.x=camAt(deck.x-38+n*.68)+.4;G.cam.h=45.3;
    stillShot('props-timbers-mill-'+n);
  }
  frame(0);smash(deck,1,1.3);
  const path=new Set();
  for(let n=1;n<52;n++){
    if(n===15)I.kr=false;
    testStep();
    if(P.air&&bow.alt>0&&box.h>0)path.add(rn(P.y)+','+rn(bow.y));
    if([1,8,15,22,29,39,51].includes(n))frame(n);
  }
  check('летят вместе',path.size>=13&&!bow.ledge&&!ledge(deck.id));
  check('оказались на земле',!box.h&&!P.air&&!bow.alt&&Math.abs(P.y-ground(P.x))<2&&Math.abs(bow.y-ground(bow.x))<3);
  G.foes=[];hereAt(box.x);use('сундук');testStep(114);
  check('сундук доступен',box.open&&G.taken[box.id]);
}
