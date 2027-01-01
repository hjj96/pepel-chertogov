// Смотрим и над верхним помостом. У обрезанного ствола наверху
// остаётся цветная полоса, у оборванного подвеса — нулевая высота.
for(const id of ['wild','web']){
  const fs=northFires(id);
  await testPlace(id,fs[0].x);
  for(const name of ['far','near','hill','mid','back']){
    const b=W[name],a=b.getContext('2d').getImageData(0,0,b.width,1).data;
    let n=0;
    for(let i=3;i<a.length;i+=4)n+=a[i]>4;
    check(id+' · кроны '+name+' не обрезаны ('+n+')',n===0);
  }
  for(const s of new Set([W.sky,W.skyDusk])){
    const img=W.vault(s,170);
    check(id+' · над облаками',img.height>=170&&img===W.vault(s,90)&&img.width===s.width);
    const row=(cv,y)=>cv.getContext('2d').getImageData(0,y,cv.width,1).data;
    const a=row(img,img.height-1),b=row(s,0);
    let sum=0;
    for(let i=0;i<b.length;i+=4){
      if(a[i+3]!==255||b[i+3]!==255)throw Error('пробел в небе');
      for(let j=0;j<3;j++)sum+=Math.abs(a[i+j]-b[i+j]);
    }
    check('палитра на стыке',sum/(s.width*3)<5);
  }
  if(id==='web'){
    const roof=W.silkRoof;
    const tie=(x,end)=>{
      const h=silkTie(roof,x,end);
      if(!(h>0&&h<end))throw Error('обрыв подвеса '+[x,h,end]);
    };
    for(const l of LEDGES){
      const w=l.x1-l.x0,bolts=Math.max(1,Math.floor(w/95));
      for(let i=0;i<=bolts;i++)tie(rn(l.x0+7+(w-14)*i/bolts),WORLD_UP-l.h-4);
    }
    for(const [x,h,n] of SILK_GRAVES)tie(x,WORLD_UP-rn(heightAt(x))-h-n-5);
    for(const o of northPrizes(id))if(o.k==='captive')for(const d of [-5,5])tie(o.x+d,WORLD_UP-o.h-46);
    check('крепление кроны',roof.anchors.length===28&&roof.height.slice(376,3791).every(y=>y>0));
  }
  G.foes=[];G.traps=[];
  for(const [i,f] of fs.entries()){
    hereAt(f.x,f.h||null);stillShot('high-'+id+i);
  }
  const l=LEDGES.reduce((a,b)=>a.h>b.h?a:b);
  hereAt(rn((l.x0+l.x1)/2),l.h);G.cam.h=l.h;stillShot('high-'+id+'-top');
  if(id==='web'){G.cam.x=4107;G.cam.h=0;stillShot('high-web-hall');}
}
