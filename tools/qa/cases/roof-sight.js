// Настоящая высота кадра после подхода. Не центрируем постройки
// вручную: в игре камера успевает сместиться и в сторону взгляда.
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=1;
G.lv={hp:7,st:5,str:4};
for(const [id,xs] of Object.entries({
  pass:[212,305,3540,4951,5180,5305],refuge:[410,719,1250,1625],
  inn:[525,1740,3740],barrows:[831,3371],wild:[2168],harvest:[1370,5360],
  twins:[227],storm:[176],isles:[115,1050,1565,2614]
})){
  G.taken['guide-'+id]=1;
  await testPlace(id,xs[0]);
  G.foes=[];G.calm=true;
  const s=northR();
  if(id==='barrows')s.bands=[];
  for(const x of xs){
    hereAt(x);testStep(90);s.legendT=0;
    G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];
    stillShot('roof-'+id+'-'+x);
    const road=V.gy+rn(G.cam.h+P.y);
    const gap=id==='isles'?32:27;
    if(V.land)check('видна опора '+id+' '+x,V.h-road>=Math.min(gap,V.h-V.gy));
    if(id==='pass'&&V.land&&V.h>=195){
      const h=x<340?114:x>=5100?passSnowRise(0):0;
      if(h)check('просвет над крышей '+x,road-h>=HS.low+2);
    }
    if(x===5180){
      const base=roofRise();
      G.inBoss=true;check('не меняет камеру босса',roofRise()===0);G.inBoss=false;
      const prev=P.state;
      P.state='lost';check('не следует за падением',roofRise()===0);P.state=prev;
      for(let i=0;i<28;i++){
        testStep();
        if(Math.abs(roofRise()-base)>.001)throw Error('дрожание камеры у фонарей');
      }
    }
  }
}
