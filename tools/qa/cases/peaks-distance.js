// Проверяем готовые планы в кадре при дробном сдвиге камеры.
// Два неба двора должны пройти через одну и ту же линию гор.
G.roam=true;G.fires.fill(true);
const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
for(const [id,x] of [['pass',3140],['isles',740],['twins',858],['storm',878]]){
  if(__areas.length&&!__areas.includes(id))continue;
  G.taken['guide-'+id]=1;
  await testPlace(id,x);G.foes=[];G.calm=false;
  G.bossDead=G.won[id]=true;G.passK=0;
  let ctx=g,planes;
  if(id==='pass'){
    planes=[W.far,W.near,W.hill,W.mid];
    const q=testParts(W.near,0),bank=q.id(0,W.near.base);
    for(const [u,v] of [[336,189],[592,189],[891,174]]){
      check('скат, дверь и берег '+u,bank&&[-20,-5,2].every(d=>q.id(u-6,v+d)===bank));
    }
    check('нет отдельных крон',q.all.every(v=>v.m===bank||v.sz<=20));
  }
  if(id==='isles'){
    const a=W.north.aerie;
    planes=[a.ridge,a.far,a.near,a.relay];
    const p=testParts(a.near,AERIE.nearBase);
    for(const [u,v,width] of AERIE.springs){
      const rock=p.id(u,v+12);
      check('водопад от камня '+u,rock&&Array.from({length:width},(_,i)=>p.id(u+i,v)===rock).every(Boolean));
    }
    check('изба на острове',p.id(578,-94)&&p.id(578,-94)===p.id(578,-74));
  }
  if(id==='twins'){
    planes=W.solar[0].pack;
    ctx=twinSkyParts(W.solar,V.w+1,V.h+1)[0].getContext('2d');
    for(const [i,p] of planes.entries()){
      const a=pixels(p),b=pixels(W.solar[1].pack[i]);
      for(let j=3;j<a.length;j+=4)if(a[j]!==b[j])throw Error('разошлись контуры '+[i,j>>2]);
      check('контур общий, свет разный '+i,a.some((v,j)=>v!==b[j]));
    }
  }
  if(id==='storm'){
    const a=W.north.horizon;
    planes=[a.far,a.crags,a.front];
    const p=testParts(a.front,0),bank=p.id(530,208);
    check('окна, мост и оба берега',bank&&bank===p.id(635,206)&&bank===p.id(729,202)&&
      a.windows.every(([u,v])=>p.id(u,v)===bank));
  }
  const draw=ctx.drawImage;
  let offsets;
  ctx.drawImage=function(src,u,...args){
    const j=planes.indexOf(src);
    if(j>=0)offsets[j]=u;
    return draw.call(this,src,u,...args);
  };
  try{
    let start;
    for(let i=0;i<9;i++){
      testStep(4);
      if(id==='twins')northR().track=i/8;
      G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
      G.cam.x=x-64.25+i*16;G.cam.h=heightAt(x)+i/3;
      G.cards=[];G.banner=G.tip=G.lesson=G.hint=null;
      offsets=planes.map(()=>NaN);
      testShot('peaks-'+id+'-'+i);G.mode='play';
      if(!offsets.every(Number.isFinite))throw Error('нет слоя '+[id,i,offsets]);
      if(!i)start=offsets;
      if(i===8){
        const moved=offsets.map((u,k)=>start[k]-u);
        check('планы от дальнего к ближнему '+id+' · '+moved.map(rn),moved.every((v,k)=>v>(moved[k-1]||0)+4&&v<128));
      }
    }
  }finally{ctx.drawImage=draw;}
}
