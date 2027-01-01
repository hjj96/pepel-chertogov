// Два парома. Корпуса висят и до запуска лодочки, свет появляется
// внутри обода. Сваи из трясины выходят за ходом каждой секции гати.
await testPlace("delta",1764);G.foes=[];
const s=northR(),parts=testParts(W.back),pixel=northPixel,draw=g.drawImage;
const pane=new Map(),posts=new Map(),planks=[],seen=new Set();
for(const [i,[x,h]] of MOSS_BEACONS.entries()){
  const [a,b]=[[1842,22],[1927,31],[3495,70]][i];
  check('подвес фонаря '+x,parts.id(x,-h)&&parts.id(x,-h)===parts.id(a,-b));
  if(i===2)check('просвет у шеи',Array.from({length:10},(_,i)=>!parts.id(x-5,-h-5+i)).every(Boolean));
}
northPixel=function(x,y,w,h,c){
  if(c==='#dabb74')pane.set(x+1,{y,h});
  if(c==='#211b13'&&w===5)posts.set(x+2,{y,h});
  return pixel.apply(this,arguments);
};
g.drawImage=function(c,x,y){
  if(c.width===PLANKW+3&&c.height===17)planks.push({x:x+1,y});
  return draw.apply(this,arguments);
};
hereAt(1764,24);use("лодочку");testStep(249);
for(const [x,h] of MOSS_BEACONS){
  hereAt(x-16);G.cam.x=camAt(x+.33);G.cam.h=39.67;
  for(let i=0;i<8;i++){
    testStep(11);lights.length=0;pane.clear();
    reedDraw(s,rn,rn,LEVEL_W);
    const p=pane.get(x),q=lights.find(a=>a.x===x&&a.color==='#ffd972');
    if(!p||!q||q.y!==-h||p.y< -h-3||p.y+p.h!==-h+2)throw Error('фитиль · '+[x,i]);
    seen.add(p.h);
  }
  testShot('fire-ferry-'+x);
}
check('трепет внутри обода',seen.size===3);
for(const q of s.reeds)reedStrike(s,q);
const prev=new Map();
for(let i=0;i<99;i++){
  testStep();posts.clear();planks.length=0;
  G.cam.x=camAt(2841.67);G.cam.h=21.33;G.shake=0;
  drawFrame(.016);
  for(const [x,p] of posts){
    const u=x+Math.floor(PX(V.ex)+1e-6);
    const a=planks.find(q=>q.x<=x&&q.x+PLANKW>x),rise=p.h-(prev.get(u)||0);
    if(!a||p.y>a.y+16||p.y<a.y+9||rise<0||rise>1)throw Error('стык сваи · '+[u,p.y,a?.y,rise,i]);
    prev.set(u,p.h);
  }
  if([21,50,82,96].includes(i))__save(cv,'fire-rising-'+i);
}
check('шесть опор поднялись',prev.size===6&&[...prev.values()].every(h=>h===11));
