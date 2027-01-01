// Сначала бьём издалека, чтобы не спугнуть птицу самим героем.
for(const id of __areas.length?__areas:['delta','ford','inn','harvest','barrows','wild','pass']){
  await testPlace(id,90);G.foes=[];
  if(id==='pass'){
    for(const x of [1545,5855]){
      const r=RAVENS.find(r=>Math.abs(r.x0-x)<22);
      check('ворон на карнизе '+x,r?.s==='sit');
      hereAt(x-145);testStep(4);
      check('Скади спугнула ворона '+x,northR().skadi?.x===x&&r.s==='fly'&&Math.abs(P.x-r.x0)>100);
      testStep(22);stillShot('props-ravens-hunt-'+x);
      spawnFoes();G.foes=[];
    }
  }
  if(id==='ford'){
    hereAt(115);
    const watch=RAVENS.filter(r=>r.x0<401),other=RAVENS.filter(r=>r.x0>=401);
    fordRally();testStep(2);
    check('рог спугнул дозорных у знамени',watch.length&&watch.every(r=>r.s==='fly'&&Math.abs(P.x-r.x0)>46+r.i*5)&&other.every(r=>r.s==='sit'));
    testStep(9);stillShot('props-ravens-horn');
    continue;
  }
  if(id==='delta'){
    const r=RAVENS.find(r=>r.perch?.k==='hangFish');
    check('насест над рыбой',r);
    for(let i=0;i<2;i++){
      hereAt(1160,18);
      const p=r.perch;
      check('сушилка цела, ворон сидит на стойке',p.s==='ok'&&r.s==='sit'&&!r.gone&&Math.abs(P.x-r.x)>170);
      G.cam.x=1302;stillShot('props-ravens-before-'+i);
      batter(p,-1,1,{x:p.x,y:p.y-20});
      testStep(2);
      check('птица взлетела при ударе',r.s==='fly'&&p.s!=='ok'&&G.taken.mossFish);
      testStep(12);G.cam.x=1302;stillShot('props-ravens-after-'+i);
      testStep(460);
      check('без насеста не возвращается',r.gone&&p.s!=='ok');
      spawnFoes();G.foes=[];
      check('после привала новая опора',r.perch&&p!==r.perch&&G.props.includes(r.perch)&&!r.gone&&r.x===r.x0&&r.y===r.y0);
    }
    continue;
  }
  const moving=RAVENS.filter(r=>r.perch);
  console.log(id,RAVENS.length,'воронов, на ломких опорах',moving.map(r=>r.perch.k+'@'+r.x0).join(' '));
  for(const r of moving){
    const p=r.perch;
    P.x=r.x0>LEVEL_W/2?90:LEVEL_W-90;P.y=ground(P.x);
    batter(p,1,1,{x:r.x0,y:r.y0});
    G.shake=0;updRavens(1/60);
    check('поднялся с повреждённой опоры '+r.x0,r.s==='fly');
  }
  spawnFoes();
  check('спокойная стая после отдыха',RAVENS.length&&RAVENS.every(r=>r.s==='sit'&&!r.fright&&!r.gone)&&
    moving.every(r=>r.perch?.s==='ok'&&G.props.includes(r.perch)));
}
