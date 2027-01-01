// Рамку камеры ставим по обе стороны от опор. Даже если середина
// помоста за краем, видимые доски и лестница не должны исчезать.
const paint=g.drawImage,seen=new Set(),bad=[];
let boards;
g.drawImage=function(c){
  const p=boards?.find(p=>p.cv===c);
  if(p)seen.add(p);
  return paint.apply(this,arguments);
};
for(const id of __areas.length?__areas:['barrows','harvest','inn','wild','pass']){
  await testPlace(id,142);G.foes=[];
  const s=northR();
  if(id==='barrows')s.bands=[];
  boards=G.props.filter(p=>p.K.deck&&p.roadDeck);
  for(const p of boards){
    const l=ledge(p.id),x=rn(p.x);
    for(const d of [0,-1,1]){
      const pad=Math.floor((l.x1-l.x0)/2)-4;
      if(d&&pad<90)continue;
      hereAt(x+(d||1)*119);
      G.cam.x=camAt(x+d*(V.w/2+pad)+.33);G.cam.h=l.h*.5-.33;
      G.prompt=G.banner=G.tip=G.hint=null;G.cards=[];
      seen.clear();testShot('fire-brace-'+p.id+'-'+(d+1));
      if(!seen.has(p))bad.push([p.id,'пропал край',d]);
    }
  }
  check('помосты · '+id,boards.length>0);
  console.log(id,boards.length,JSON.stringify(bad));
}
check('опоры до самого края кадра',!bad.length);
