// Срез по линии опоры проверяем в самом буфере, до того как земля
// или спинка настила скроют лишние пиксели на общем плане.
G.taken.jump=G.taken.parry=G.taken['guide-barrows']=G.taken['guide-web']=1;
function emerge(tag,x,player,birth,h){
  G.god=false;G.foes=[];hereAt(player,h);
  const ledge=h?LEDGES.find(l=>l.h===h&&l.x0<x&&l.x1>x):null;
  const f=sagaCall('bones',x,{ledge,on:h||-ground(x),slaved:true,dry:true,birth});
  f.rise(P.x,.06,'summon');
  let below=0,over=0,count=0;
  for(let i=1;i<=38;i++){
    testStep();f.draw();
    if(i===17)stillShot('bone-'+tag);
    const b=f.buf;
    for(let ix=0;ix<b.w;ix++){
      const wx=f.wx(ix),low=rn(f.ry+f.floor(wx)-f.y),gap=!f.ledge&&inPit(wx)&&boneU(f)<.18;
      for(let j=0;j<b.h;j++)if(b.d[j*b.w+ix]){
        count++;if(j>low)below++;if(gap)over++;
      }
    }
  }
  check('кости выходят только над опорой · '+tag,count>2500&&!below&&!over);
}
await testPlace('barrows',1209);
northR().bands=[];
emerge('slope',1160,1209,2);
emerge('ledge',908,991,0,76);
await testPlace('web',1010);
emerge('pit-left',1073,1010,0);
emerge('pit-right',1179,1230,1);
