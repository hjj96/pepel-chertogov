// Кровля, опоры и подвесы святилища в готовом слое мира.
// FRAMES=1 WIDTH=1320 HEIGHT=720 node run.cjs props-shrine
const sites={inn:7000,harvest:5360,pass:5220};
const ids=Object.keys(sites).filter(id=>!__areas.length||__areas.includes(id));
for(const id of ids){
  const at=sites[id];
  await testPlace(id,at-114);G.foes=[];
  if(id!=='pass')check('место святилища',W.north.sites.some(q=>q.kind==='shrine'&&q.x===at));
  const y=rn(ground(at))+1,v=y-77;
  const rise=48, pixels=W.back.getContext('2d').getImageData(at-70,WORLD_UP+v-rise,141,rise+82).data;
  function solid(i,j,label){
    if(!pixels[4*((j+rise)*141+i+70)+3])
      throw Error([id,label,'разрыв',at+i,v+j].join(' '));
  }
  // Нельзя оставить полоску неба даже вдали от середины балки.
  for(let i=-56;i<=56;i++){
    const top=id==='pass'&&Math.abs(i)<=49?76-passSnowRise(i):-shrinePitch(i);
    for(let j=top;j<=0;j++)solid(i,j,'свес');
  }
  for(const d of [-1,1]){
    for(let j=0;j<34;j++){
      const u=d*rn(10+(j+1)*24/34);
      for(const i of [u-1,u,u+1])solid(i,j,'подкос');
    }
    for(let i=-4;i<=4;i++)for(let j=0;j<=65;j++)solid(d*34+i,j,'стойка');
    for(let j=0;j<=36;j++)solid(d*51,j,'подвес фонаря');
    for(let j=19;j<=34;j++)for(let i=41;i<=43;i++){
      const row=(j+rise)*141+70;
      if(pixels[4*(row+d*i)+3])throw Error('фонарь задевает стойку '+[id,d,i,j]);
      if(id==='pass'&&pixels[4*(row+d*(i+18))+3])throw Error('ветви у обода '+[id,d,i,j]);
    }
    for(let j=60;j<=77;j++)solid(d*13,j,'ножка скамьи');
  }
  for(let i=-34;i<=34;i++){
    const z=14+rn(12*(1-(i/34)**2));
    solid(i,z,'шнур');
    if(i%8===0)for(let j=1;j<=10;j++)solid(i,z+j,'лента');
  }
  for(let i=-19;i<=19;i++)solid(i,61,'скамья');
  console.log(id,at,'проверены стыки, кровля и крепления');
  for(let q=1;q<=gov.best;q++){
    gov.top=q;resize();
    G.mode='load';G.cam.x=camAt(at)+(q===3?-.34:.49);G.cam.h=-y+6.6;
    G.shake=0;G.tip=G.banner=G.lesson=null;
    drawFrame(.03);
    const c=paper(182*q,150*q),a=c.getContext('2d');
    a.drawImage(cv,rn(q*(at-V.ex-91)),rn(q*(V.gy+V.eh+y-127)),182*q,150*q,0,0,182*q,150*q);
    __save(c,'props-shrine-'+id+'-'+q);
    G.mode='play';testStep(6);
    if(V.s<=q)break;
  }
}
gov.top=gov.best;resize();
