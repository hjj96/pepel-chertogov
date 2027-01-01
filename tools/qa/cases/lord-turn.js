/* Тяжёлые владыки поворачиваются телом. Снимаем разворот кадр за кадром на чистом
   листе и следим за настоящими пикселями: фигура не худеет до полоски, а в миг,
   когда рисунок меняет сторону, середина тела не прыгает. */
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
const heavy={
  siege:['ford',1065,0,.42,13],
  cook:['burrow',3230,-LARDER.C,.37,13],
  ferryman:['barrows',5421,0,.3,27],
};
for(const [id,[land,x,h,narrow,hop]] of Object.entries(heavy)){
  if(__areas.length&&!__areas.includes(id))continue;
  if(id==='siege')G.taken.fordHeld=1;
  await testPlace(land,x,'move',h);
  const f=G.foes.find(v=>v.saga===id);
  G.foes=[f];G.inBoss=true;G.bossDead=false;G.god=true;f.rouse();testStep(110);drawFrame(1/60);
  check('Поворачивается не сразу · '+id,DUEL[id].slow>=.4&&DUEL[id].girth>0);
  const mid=(ARENA.x0+ARENA.x1)/2;
  for(const face of [1,-1]){
    duelClear();
    Object.assign(f,{x:mid,y:ground(mid),lift:0,face,aware:true,cd:9,surge:9,puff:0,ropeT:0,haul:null,bows:null,turned:false});
    Object.assign(P,{x:mid-face*120,y:ground(mid-face*120),face,air:false,vx:0,vy:0});
    f.begin('turn',DUEL[id].slow);
    const save={...V},rows=[];
    while(f.state==='turn'&&rows.length<80){
      g.save();g.resetTransform();g.globalAlpha=1;
      Object.assign(V,{ex:f.x-210,gy:226-f.y,eh:0,fx:0,fy:0,q:1,w:420,h:240});
      g.clearRect(0,0,cv.width,cv.height);
      G.ft+=1/60;sagaLordArt(f);
      const W=Math.min(420,cv.width),H=Math.min(240,cv.height),d=g.getImageData(0,0,W,H).data;
      let sum=0,n=0;const cols=new Array(W).fill(0);
      for(let y=0;y<H;y++)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]>90){cols[X]++;sum+=X;n++;}
      /* столбец считается телом, если в нём набралось хоть сколько-то пикселей: верёвка или перо не в счёт */
      const body=cols.map((c,i)=>c>9?i:-1).filter(i=>i>=0);
      rows.push({u:f.anim,at:sum/n,wide:body.at(-1)-body[0]+1,face:f.face});
      g.restore();Object.assign(V,save);
      f.update(1/60);
    }
    const wide=rows[0].wide,least=Math.min(...rows.map(q=>q.wide));
    let jump=0;for(let i=1;i<rows.length;i++)jump=Math.max(jump,Math.abs(rows[i].at-rows[i-1].at));
    const flips=rows.filter((q,i)=>i&&q.face!==rows[i-1].face).length;
    check(id+' '+(face>0?'вправо':'влево')+': разворот занял '+rows.length+' кадров',rows.length>=22&&flips===1);
    check(id+': не тоньше '+narrow+' · '+(least/wide).toFixed(2),least/wide>=narrow);
    check(id+': середина тела не прыгает · '+jump.toFixed(1),jump<hop);
  }
}
