// Мостки на разной высоте и кроны на обоих берегах. Весь горизонт
// должен сдвигаться единым полотном, без полосы над верхом дальних слоёв.
const row=(s,y)=>s.getContext('2d').getImageData(0,y,s.width,1).data;
for(const id of ['delta','holm2','ford']){
  const fs=northFires(id);
  await testPlace(id,fs[0].x);
  for(const name of ['back','far','near','hill','mid']){
    const a=row(W[name],0);
    check(id+' · закрытый край '+name,!a.some((n,i)=>i%4===3&&n>4));
  }
  for(const sky of new Set([W.sky,W.skyDusk])){
    let previous;
    for(const h of [25,337,633]){
      const top=W.vault(sky,h);
      check(id+' · верхний слой '+h,top.height>=h&&W.vault(sky,h-15)===top&&top.width===sky.width);
      const a=row(top,top.height-1),b=row(sky,0);
      let err=0;
      for(let i=0;i<a.length;i+=4){
        if(a[i+3]!==255||b[i+3]!==255)throw Error(id+' · прозрачный шов в небе');
        for(let j=0;j<3;j++)err+=Math.abs(a[i+j]-b[i+j]);
      }
      check(id+' · продолжение неба '+h+' ('+(err/(3*sky.width)).toFixed(2)+')',err/(3*sky.width)<5);
      if(previous){
        const edge=row(top,top.height-16);
        check(id+' · рисунок облаков после поворота экрана',edge.every((n,i)=>Math.abs(n-previous[i])<6));
      }
      previous=row(top,top.height-16);
    }
  }
  for(const [i,f] of fs.entries()){
    hereAt(f.x,f.h||null);stillShot('high-'+id+i);
  }
  const ledges=LEDGES.filter(l=>!l.off);
  if(ledges.length){
    const l=ledges.reduce((a,b)=>a.h>b.h?a:b);
    hereAt(rn((l.x0+l.x1)/2),l.h);G.cam.h=l.h;stillShot('high-'+id+'-top');
  }
}
