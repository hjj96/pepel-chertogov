// Все залы с открытым видом. Отдельно можно выбрать AREAS=prison
// node run.cjs props-windows
const ids=['prison','bone','burrow','mine2'].filter(id=>!__areas.length||__areas.includes(id));
check('этажи Севера',ids.length);
for(const id of ids){
  await testPlace(id,90);
  const {L,U,H,rooms}=LAND.below;
  const read=cv=>cv.getContext('2d').getImageData(0,0,L,H).data,B=read(W.back),F=read(W.front);
  let count=0,sheets=0,steps=0;
  for(const r of rooms){
    // Ищем на готовой стене верхний и нижний видимый пиксель окна.
    let lo=Infinity,hi=-Infinity;
    for(let x=r.x0;x<r.x1;x++)for(let y=U-rn(r.hi(x));y<U-rn(r.lo(x));y++){
      const k=(y*L+x)*4+3;
      if(B[k]>246||F[k]>200)continue;
      lo=Math.min(lo,U-y-r.bot);hi=Math.max(hi,U-y-r.bot);
    }
    if(!isFinite(lo))continue;
    count++;
    if(!VIEWS[r.id]?.length||r.windowTop<hi||r.windowFoot>lo)throw Error('просвет '+r.id+' '+[r.windowFoot,lo,hi,r.windowTop]);
    for(const q of VIEWS[r.id]){
      sheets++;
      let prev;
      for(let dh=-980;dh<=980;dh+=.5){
        const y=belowViewShift(q,r,dh),u=q.base+(q.up||0)+dh-y+(r.view??r.bot)-r.bot;
        if(!(u-hi>=1&&u-lo<=q.cv.height-2))throw Error('обрез '+r.id+' '+[dh,lo,hi,u,q.cv.height]);
        // До границы свободно движется с q.v. На границе догоняет
        // кладку, без отскока, остановки или рывка быстрее камеры.
        const v=2*(y-prev);
        if(prev!=null&&!(v>=q.v-1e-8&&v<=1+1e-8))throw Error('скачок '+r.id+' '+[dh,v,q.v]);
        prev=y;steps++;
      }
    }
  }
  check(id+' залов '+count+', слоёв '+sheets+', положений '+steps,count>0&&sheets>=count);
}
