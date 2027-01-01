// Проверяем каждое подворье до наложения соседних мастерских и кустов.
G.roam=true;G.taken.roamGather=1;
await testPlace('refuge',1376);
const plots=W.refuge.plots;
const shop=id=>plots.find(p=>p.id===id);
for(const {x,id,cv,u,v} of plots){
  const parts=testParts(cv,v,x-u);
  const loose=parts.all.filter(q=>!q.weighted&&q.y1<-1);
  check('подвесы и утварь '+id,!loose.length);
}
for(const [id,posts] of [['una',[-57,44]],['alvis',[-50,74]],['raven',[-29,29]]]){
  const {x,y,cv,u,v}=shop(id);
  const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  check('камни на склоне '+id,posts.every(a=>{
    const floor=v+rn(ground(x+a))-y;
    for(let j=floor-24;j<=floor;j++){
      if(!d[4*(j*cv.width+u+a)+3])return false;
    }
    return true;
  }));
}
// Соседние дворы заселяются в любом порядке. У звонницы либо своя
// правая стойка, либо опора на перемычку киота. Свеча остаётся открытой.
G.roam=false;G.taken['house-tumi']=1;
const {x,y,cv,u,v}=shop('yorunn');
const saved=northPixel;
const X=a=>rn(a)-x+u,Y=b=>rn(b)-y+v;
const alpha=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
try{
  for(const present of [0,1]){
    G.taken['house-yorunn']=present;
    const support=new Set();
    northPixel=(a,b,w,h)=>{
      for(let j=b;j<b+h;j++)for(let i=a;i<a+w;i++)support.add(j*cv.width+i);
    };
    courtTower(X,Y,G.ft);
    const post=u-43;
    for(let j=v-83;j<=v;j++){
      const index=j*cv.width+post;
      if(!support.has(index)&&!(present&&alpha[index*4+3]))throw Error('торец звонницы '+[present,j-v]);
    }
    check('опора у киота '+present,support.has((v-28)*cv.width+post)===(present===0));
  }
}finally{northPixel=saved;}
