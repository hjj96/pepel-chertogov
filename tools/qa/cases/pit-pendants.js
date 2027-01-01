// Два фонаря на дальних рамах штольни. Сравниваем и саму геометрию,
// и свет в отрисованной комнате, в том числе при дробной камере.
const p=LOWER_PIT,{B}=p,base=p.U-B,record=[],light=driftLight;
driftLight=(b,q)=>{
  const prior=b.get(q.x,q.top);
  light(b,q);
  const {x,y,n,top}=q;
  record.push({...q,prior,post:b.get(x,top),core:b.get(x,y),
     line:Array.from({length:y-top+1},(_,i)=>b.get(x,top+i))});
};
await testPlace('mine2',174,'move',-B);
driftLight=light;
check('два подвеса',record.length===2);
G.foes=[];G.taken['guide-mine2']=1;
for(const [i,t] of record.entries()){
  const [u,h,w,dy,vx,k]=i?[2746,100,71,7,8.52,1]:[174,92,75,6,-12,2];
  const y=base-dy-h*.42,x=u+vx,dx=t.x-x+.5;
  const a=dx/((dx<0?-1:1)*w/2-vx),c=(y-.5-t.top)/(h*.58);
  const scale=Math.max(a,c,(a+c)/1.66),max=1/(1.1+k*.55);
  check('пятка на брусе '+u,t.prior&&t.post===MINE.copper[4]&&scale<max&&scale>max*(1-12/w));
  check('цепочка до чаши',t.line.every(Boolean)&&t.core===hex('#ffe399'));
  check('нет перекрытия лестницей',i?t.x-t.n>u+14:t.y+t.n<base-12);
  check('в глубине свет слабее',i?t.scale>record[0].scale:t.n===1);
  hereAt(u+(i?-58:58),B);
  for(const off of [-.47,0,.33]){
    G.cam.x=camAt(u)+off;G.cam.h=B-off;
    stillShot('pit-peg-'+u+'-'+off);
    const lit=lights.filter(l=>l.color===MINE.lamp&&l.x===t.x&&l.y===t.y-WORLD_UP);
    check('центр света под крюком '+[t.x,t.y,off],lit.length===1&&lit[0].a>.47);
  }
  console.log('подвес',t.x,t.top,t.y,t.n,scale.toFixed(3));
}
