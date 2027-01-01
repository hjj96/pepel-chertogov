// Огонь на переносной утвари. Сверяем нарисованные кадры с сырыми
// пикселями опоры и с положением ореола, включая дрожание от удара.
const areas=__areas.length?__areas:Object.keys(LANDS).filter(k=>LANDS[k].north);
const fixtures={lamp:0,bowl:0,candela:0};
for(const id of areas){
  await testPlace(id,142);
  const items=G.props,all=items.filter(p=>p.k in fixtures);
  for(const p of all){
    const tag=id+' / '+p.k+' / '+p.x;
    const expect=(test,detail)=>{if(!test)throw Error(tag+' '+detail);};
    fixtures[p.k]++;
    G.props=[p];
    const draws=[],fills=[],draw=g.drawImage,fill=g.fillRect;
    g.drawImage=(s,...a)=>{draws.push([s,...a]);draw.call(g,s,...a);};
    g.fillRect=(...a)=>{fills.push(a);fill.call(g,...a);};
    for(const dx of [0,1,-1]){
      p.sh=dx===0?0:dx===1?.02:.04;
      draws.length=fills.length=lights.length=0;
      const X=x=>rn(x-p.x)+105+dx,Y=y=>rn(y-p.y)+110-dx;
      stepFires(.13);G.t+=.13;
      for(let row=0;row<2;row++)drawProps(X,Y,V.w,row,0);
      const u=X(p.x)+dx,v=Y(p.y),body=draws.find(([s])=>s===p.cv);
      expect(body&&body[1]===u-p.ax&&body[2]===v-p.ay,'опора');
      const [l]=lights,off=p.k==='lamp'?(p.dir||1)*13:0;
      expect(lights.length===1&&l.x===p.x+off+dx,'ореол');
      if(p.k==='bowl'){
        const h=p.o.h||26,burn=draws.filter(([s])=>s!==p.cv);
        const [s,a,b]=burn[0]||[];
        expect(burn.length===1&&a+(s.width>>1)===u&&b+s.height===v-h-2,'язык над кромкой');
        const coals=Array.from({length:7},(_,i)=>p.raw.get(p.ax+i-3,p.ay-h-4));
        expect(coals.some(Boolean)&&l.y===p.y-h-9,'угли и отблеск');
      }else if(p.k==='lamp'){
        expect(fills.some(([x,y,w,h])=>x===u+off&&w===1&&y+h===v-43),'фитиль в клетке');
        expect(p.raw.get(p.ax+off,p.ay-46)&&l.y===p.y-46,'фонарь');
      }else{
        expect(fills.length===10&&l.y===p.y-44,'пять фитилей');
        for(const [x,y,w,h] of fills)expect(p.raw.get(p.ax+x-u,p.ay+y+h-v),'касание воска');
      }
    }
    p.sh=0;g.drawImage=draw;g.fillRect=fill;
    G.props=items;
    if(__details||p.k==='bowl'){
      P.x=p.x-68;P.y=p.y;G.cam.x=camAt(p.x)+.33;G.cam.h=-p.y+.67;
      testShot('fixture-'+tag.replaceAll(' / ','-'));
    }
  }
  console.log(id,all.length);
}
for(const [k,n] of Object.entries(fixtures))if(!__areas.length||n)check(k+' · '+n,n>0);
