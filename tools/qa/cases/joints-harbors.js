// Проверяем готовый задний слой отдельно от фасадов. На улице
// дёрн и стены закрывают те же стыки, что видны изнутри.
function views(points){
  G.foes=[];
  for(const [x,h,eye] of points){
    hereAt(x,h);testStep(16);stepHomes(.51);
    G.cam.x=camAt(x);G.cam.h=eye??18;
    stillShot('joints-'+LAND.id+'-'+x);
  }
}
function span(parts,x,a,z){
  const id=parts.id(x,a);
  if(!id)return false;
  for(let y=a+1;y<=z;y++)if(parts.id(x,y)!==id)return false;
  return true;
}
await testPlace('bog',1400);
{
  const p=testParts(W.back),wall=p.id(1440,-45);
  check('под навесом нет просвета между стойкой и балкой',
    span(p,1310,-65,-1)&&Array.from({length:35},(_,i)=>p.id(1310+i,-64)).every(id=>id===wall));
  for(const x of [1567,1599]){
    const tip=Array.from({length:35},(_,i)=>p.id(x,i-130)).filter(Boolean);
    check('обломок стропила держится на чертоге '+x,tip.length>=3&&tip.every(id=>id===wall));
  }
  check('через пролом видно небо',!p.id(1584,-110));
  for(const x of [2142,2176,2392,2440])check('стойка перил от обмотки до настила '+x,span(p,x,-DECK-27,-DECK+4));
  for(const [x] of HLAMPS)check('конец кронштейна '+x,p.id(x,-DECK-50)===p.id(x<2300?2142:2440,-DECK));
  for(let x=2140;x<2436;x+=74)for(const d of [-1,1]){
    for(let i=0;i<=37;i++){
      const u=x+37+d*i,y=5-DECK+rn(33*i/37);
      if(!p.id(u,y))throw Error('разрыв подкоса '+[u,y]);
    }
  }
  views([[1304],[1400],[1533,rn(feastRidge(1533)),80],[1600],[2250,44],[2420,44]]);
}
await testPlace('holm',1180);
{
  const p=testParts(W.back);
  for(const x of [1154,1206])check('крыло кровли на опоре '+x,span(p,x,-166,-104));
  for(const x of [2991,3010,3028])check('кол на склоне '+x,span(p,x,-19,rn(ground(x))-1));
  check('на обгоревшем краю не осталось висящих клочков',
    !p.all.some(q=>!q.weighted&&q.x0>1400&&q.x1<1540&&q.y1< -78));
  views([[1180,104,75],[1462],[2965]]);
}
await testPlace('delta',1222);
{
  const p=testParts(W.back);
  for(const x of [1222,1308,1346])check('свая сетного сарая под водой '+x,span(p,x,-65,13));
  views([[1190,18],[1310,18]]);
}
await testPlace('holm2',1070);
for(const [w,h] of [[17,20],[23,17],[31,20],[44,21]]){
  const b=new Buf(64,50);
  saltFloat(b,32,8,w,h);
  const p=testParts(b.canvas(),0),a=rn(32-w/2),z=a+w;
  check('сеть от груза до гвоздя '+w,p.all.length===1&&span(p,a,3,8+4*rn(h/4))&&span(p,z,3,8+4*rn(h/4)));
}
views([[431],[1063],[1324],[1415]]);
