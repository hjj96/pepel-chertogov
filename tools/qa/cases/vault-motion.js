// FRAMES=1 node run.cjs vault-motion
// Отслеживаем отрисованные листы, в том числе в момент перехода
// через шов. Читаем прозрачность именно в отверстиях готовой кладки.
const samples={
  mine2:[[1464,444],[1347,40]],bone:[[1108,274],[1446,526]],
  prison:[[2248,18],[1613,808]],burrow:[[1715,320],[2147,626]],
  shipcrypt:[[1086,16],[1550,16]],undercroft:[[682,430],[1408,220],[1063,10]]
};
const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
G.roam=true;G.fires.fill(true);G.calm=false;
for(const id of __areas.length?__areas:Object.keys(samples)){
  await testPlace(id,90);G.foes=[];
  const face=pixels(W.front),rear=pixels(W.back);
  const dock=W.bays||[W.well];
  if(!LAND.below)for(const layers of dock)for(const q of layers){
    // Даже при предельной ширине холста край остаётся за сценой.
    if(q.cv.width<(LEVEL_W-620)*q.k+621)throw Error('короткий берег '+id);
  }
  for(const [x,h] of samples[id]){
    const r=roomAt(x,h+16),layers=LAND.below?VIEWS[r.id]:W.well||W.bays[[UNDER.A,UNDER.B,UNDER.C].indexOf(h)];
    check(r.name+' · порядок',layers.length>=3&&layers.every((q,i)=>q.k>(layers[i-1]?.k||0)&&q.k<1));
    const data=layers.map(q=>pixels(q.cv)),seen=layers.map(()=>0);
    const draw=g.drawImage,steps=layers.map(()=>[]);
    for(const [i,dx] of [-62,-31.25,0,31.25,62].entries()){
      hereAt(x+dx,h);air=roomAir(6);updRooms(.45);
      G.cam.x=x+dx;G.cam.h=h+Math.sin(i*.78)*18;
      G.mode='load';G.banner=G.tip=G.hint=null;G.shake=G.zoom=G.kx=G.ky=0;
      const at=layers.map(()=>[]);
      g.drawImage=function(src,u,v,...args){
        const j=layers.findIndex(q=>q.cv===src);
        if(j>=0){
          // В соседнем зале такой же лист отсчитывается от его
          // середины. Копии различаем по положению их шва.
          const phase=(u-V.fx-V.w/2+(G.cam.x-(r.x0+r.x1)/2)*layers[j].k)/src.width;
          if(!LAND.below||Math.abs(phase-rn(phase))*src.width<1)at[j].push([u,v]);
        }
        return draw.call(this,src,u,v,...args);
      };
      try{testShot('vault-'+id+'-'+x+'-'+i);}finally{g.drawImage=draw;G.mode='play';}
      for(const [j,p] of at.entries()){
        if(!p.length)throw Error('нет плана '+[id,r.name,j]);
        steps[j].push(p[0][0]-V.fx);
      }
      const left=Math.floor(PX(V.ex)+1e-6),floor=V.gy+Math.ceil(PX(V.eh)-1e-6)-WORLD_UP;
      for(let u=0;u<V.w;u+=2){
        const a=u+left;
        if(a<r.x0||a>=r.x1)continue;
        for(let v=0;v<V.h;v+=2){
          const z=v-floor,k=4*(z*LEVEL_W+a)+3;
          if(WORLD_UP-z<r.bot||WORLD_UP-z>r.hi(a)||face[k]>200||rear[k]>200)continue;
          let top=-1;
          for(const [j,ps] of at.entries()){
            const c=layers[j].cv;
            for(const [l,t] of ps){
              const X=Math.floor(u+.5-l),Y=Math.floor(v+.5-t);
              if(X>=0&&X<c.width&&Y>=0&&Y<c.height&&data[j][4*(Y*c.width+X)+3]>127)top=j;
            }
          }
          if(top<0)throw Error('просвет без задника '+[id,a,WORLD_UP-z]);
          seen[top]++;
        }
      }
    }
    for(const [j,q] of layers.entries()){
      const delta=steps[j][0]-steps[j].at(-1)-124*q.k;
      if(Math.abs(delta-rn(delta/q.cv.width)*q.cv.width)>1.01)throw Error('сдвиг '+[id,j,delta]);
    }
    check(r.name+' · за арками видны планы '+seen.join('/'),seen.filter(n=>n>16).length>=3);
  }
}
