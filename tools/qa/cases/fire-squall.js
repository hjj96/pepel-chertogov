// Движущиеся полотнища и подвески вырезаем из кадра до наложения
// света. В маске видны и одиночные нити на концах лоскутов.
G.roam=true;await testPlace("storm",STORM.scale-30);
const s=northR(),l=W.north,back=W.back.getContext('2d');
const c=document.createElement('canvas'),v=c.getContext('2d');
c.width=77;c.height=52;
const glow=glowAt;
glowAt=()=>{};
function parts(draw){
  g.save();g.resetTransform();g.clearRect(0,0,c.width,c.height);draw();g.restore();
  v.clearRect(0,0,c.width,c.height);v.drawImage(cv,0,0,c.width,c.height,0,0,c.width,c.height);
  return testParts(c,0);
}
for(const [x,y,a,h,d,n] of l.flags){
  const at=d>0?5:68;
  const post=back.getImageData(x-1,WORLD_UP+y-1,3,h+2).data;
  check('крепление к стойке · '+x,post.some((p,i)=>i%4===3&&p));
  for(let i=0;i<60;i++){
    const q=parts(()=>squallTatter(at,16,a,h,d,n,i/10+n,smooth(i/60)));
    if(q.all.length!==1||!q.id(at,16)||q.all[0].x1-q.all[0].x0!==a-1)
      throw Error('оторвался край · '+[x,i]);
  }
}
let count=0;
for(const wind of [0,.5,1]){
  for(let i=0;i<186;i++){
    const age=i/60;
    s.gust=wind;s.tune={next:NEST_NOTES.filter((n,i)=>age>=wireBeat(i)).length,age,nest:true};
    const p=parts(()=>squallPendants(s,x=>x-1977,y=>y+108,77,age+1.23));
    if(p.all.length!==7)throw Error('наложение подвесок · '+[wind,i,p.all.length]);
    for(const a of l.tokens){
      const id=p.id(a.x-1977,a.y+109);
      if(!id||p.all[id-1].sz<28)throw Error('оторвался подвес · '+[wind,i,a.x]);
      count++;
    }
  }
}
glowAt=glow;
check('подвески на порывах · '+count,count===3906);
