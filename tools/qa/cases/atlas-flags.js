// Рыцарь пришёл к собственным углям и поставил флажок на тот же
// предмет. Герб, угли и флажок должны оставить место каждому знаку.
G.roam=true;G.fires.fill(true);G.taken.courtHatch=1;G.taken.metTova=1;G.taken.resin0=1;
const count={fire:0,door:0,chest:0,find:0,tale:0,ways:0,spots:0};
function overlap(r,a){
  return Math.min(r.r,a.r)>Math.max(r.l,a.l)&&Math.min(a.b,r.b)>Math.max(a.t,r.t);
}
function fits(r,p){
  return r.t>=3&&r.l>=3&&r.r<=p.cv.width-3&&r.b<=p.cv.height-3;
}
function heroPlace(p,[x,y]){
  const a=chKnightSpot(p,[x,y]),cx=a.x-2*a.side;
  if(a.side)return {l:cx-8,t:a.y-14,r:cx+8,b:a.y};
  return {l:x-6,t:a.reverse?a.y:a.y-19,r:x+6,b:a.reverse?a.y+19:a.y};
}
function at(id,x,h,kind){
  const me=chSpot(id,x,h);
  G.stain={land:id,x,h,n:603};
  G.taken.routeMark={id,x,h,label:'Точка · '+kind};
  const page={id,marks:chMarks(id),cv:{width:CHLAND[id].M.w,height:CHLAND[id].M.h}};
  const mov=page.marks.filter(m=>m.s==='marker'||m.s==='coals');
  if(mov.length!==2)throw Error('угли и флаг '+id+' '+x);
  for(const a of mov){
    const r=chStampBounds(a);
    const tap=chFloatTap(page,a.x,(r.b+r.t)/2);
    if(!tap?.on||tap.target.x!==x||tap.target.h!==h||!!tap.target.label.includes('603')!==(a.s==='coals'))
      throw Error('касание '+[id,x,h,a.s]);
    if(!fits(r,page))throw Error('за краем '+[id,x,h,a.s]);
    for(const q of page.marks)if(q!==a&&overlap(r,chStampBounds(q)))throw Error('наехали '+[id,x,h,a.s,q.s||q.way]);
    if(a.lead){
      count.ways++;
      if(a.lead.x!==me[0]||a.lead.y!==me[1])throw Error('сдвинулась цель');
    }
  }
  for(const dx of [-5,0,5]){
    const r=heroPlace(page,[me[0]+dx,me[1]]);
    for(const p of page.marks)if(overlap(r,chStampBounds(p)))throw Error('шлем '+[id,x,h,dx,p.s||p.way,JSON.stringify(r),JSON.stringify(chStampBounds(p))]);
    if(!fits(r,page)&&!dx)throw Error('шлем за краем '+[id,x,h]);
    count.spots++;
  }
  count[kind]++;
  if(__areas.includes(id)&&kind==='tale'){
    const c=paper(page.cv.width*2,page.cv.height*2);
    page.cv=chBake(id);
    chPaint(page,c,2,1.34,me);__save(c,'atlas-flags-'+id);
  }
  G.stain=null;G.taken.routeMark=null;
}
let n=0;
for(const id of Object.keys(NORTH_PINS)){
  const land=LANDS[id];
  if(!land.north)continue;
  n++;G.taken['track-'+id]=1;G.known[id]=!!CHLAND[id].foe;
  for(const q of northFires(id))at(id,q.x,q.h||0,'fire');
  for(const q of land.exits)if(q.north&&(!q.hidden||q.when()))at(id,q.x,q.h||0,'door');
  for(const q of CHLAND[id].lists.CHESTS)at(id,q.x,q.h||0,'chest');
  for(const q of northPrizes(id))at(id,q.x,q.h||0,'find');
  if(NORTH_TALES[id])at(id,...NORTH_TALES[id].slice(0,2),'tale');
}
console.log('Совмещённые точки',count);
check('от Двора до Чертога',n===22&&count.fire===61&&count.door===55&&count.tale===20);
