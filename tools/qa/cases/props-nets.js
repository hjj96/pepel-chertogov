// Настоящие спрайты после тонировки. Даже тонкие и полупрозрачные
// участки плетения должны быть связаны с основанием.
await testPlace('road',100);
for(const dir of [-1,1]){
  const original=new Buf(44,44),actual=new Buf(44,44);
  webArt(original,22-13*dir,12,dir,26);
  KIND.web.art(actual,22,40,1,{dir});
  check('паутина старой дороги '+dir,actual.d.every((c,i)=>c===original.d[i]));
}
let count=0;
for(const id of ['undercroft','wild','web','shipcrypt','bone','mine2']){
  await testPlace(id,90);G.foes=[];G.god=true;
  const nets=G.props.filter(p=>p.k==='web');
  for(const p of nets){
    const {w,d}=p.raw,hits=[],seen=new Set();
    for(let i=0;i<d.length;i++)if(d[i])hits.push(i);
    const queue=hits.filter(i=>Math.floor(i/w)>=p.ay-1);
    while(queue.length){
      const i=queue.pop();
      if(seen.has(i))continue;
      seen.add(i);
      for(const k of [-w-1,-w,-w+1,-1,1,w-1,w,w+1])if(d[i+k]&&!seen.has(i+k))queue.push(i+k);
    }
    const under=floorY(p.x,p.y,null);
    check(id+' · опора и нити '+p.x,hits.length>0&&seen.size===hits.length&&Math.abs(under-p.y)<=1);
    count++;
  }
  for(const p of nets){
    // DETAILS=1 FRAMES=1 — пара снимков до и после разрушения ближних предметов.
    if(__details){
      const shot=n=>{
        const h=-p.y;P.x=p.x+50;P.y=p.y;G.cam.x=camAt(p.x);G.cam.h=h;P.camH=h;
        G.fade=G.zoom=G.beat=G.kx=G.ky=G.redness=0;
        G.prompt=G.tip=G.lesson=G.hint=G.banner=null;
        if(DEEP)roomAir(6);
        if(id==='bone'){northR().lit=9;northR().wet=0;}
        testShot('props-nets-'+id+'-'+p.x+'-'+n);
      };
      shot(0);
      for(const q of G.props)if(q!==p&&!q.K.web&&!q.K.deck&&!q.K.tree&&Math.abs(q.x-p.x)<60&&Math.abs(q.y-p.y)<35&&q.s==='ok'){
        for(let n=0;n<4&&q.s==='ok';n++)batter(q,-1,1,{x:q.x,y:q.y});
      }
      testStep(58);
      if(p.s==='ok')shot(1);
    }
    if(p.s==='ok')batter(p,1,1,{x:p.x,y:p.y});
    check('сеть рвётся '+p.x,p.s==='gone');
  }
}
check('проверена паутина на земле и настилах',count>0);
