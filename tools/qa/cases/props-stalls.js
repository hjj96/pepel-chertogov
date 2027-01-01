// Проверяем обоих путников после приглашения в Двор углей.
for(const id of __areas.length?__areas:['road','forest','tomb','mine','bog','holm']){
  G.taken['house-snorri']=0;G.fires.fill(true);
  await testPlace(id,90);
  check('лавка закрыта до приглашения',!refugeVisitors().some(([k])=>k==='snorri'));
  G.taken['house-snorri']=1;
  const q=refugeVisitors().find(([k])=>k==='snorri');
  check(id+' Снорри на месте',q);
  const [,x,h]=q,y=h==null?ground(x):-h,goat=refugeHitch(x,y,false);
  const foot=(x,y,r)=>[-r,0,r].every(dx=>Math.abs(floorY(x+dx,y,null)-y)<3);
  const bad=[],spots=[[x,y,20,'короб']];
  if(goat)spots.push([goat[0],goat[1],38,'коза']);
  for(const [a,b,r,k] of spots){
    if(!foot(a,b,k==='короб'?7:14))bad.push([k,'ступни',a,b]);
    function near(x,y,w,kind){
      if(Math.abs(x-a)<r+w&&Math.abs(y-b)<29)bad.push([k,kind,a,x]);
    }
    for(const p of G.props)if(!p.K.deck&&p.s==='ok')near(p.x,p.y,p.w/2,p.k);
    for(const f of G.foes)near(f.x,f.y,Math.max(f.r||0,11),f.type);
    for(const l of LADDERS)if(!l.off&&a+r>l.x-9&&a-r<l.x+9&&b>=-l.h1-5&&b<=-l.h0+52)bad.push([k,'лестница',a,l.x]);
    for(const p of G.chests)near(p.x,yOf(p),16,'сундук');
    for(const p of FINDS)if(!p.hidden)near(p.x,yOf(p),7,'находка');
    for(const p of NPCS)near(p.x,p.y,11,'житель');
    for(const p of LAND.exits)near(p.x,yOf(p),15,'проход');
    for(const p of northFires(id)){
      near(p.x,yOf(p),15,'огонь');
      near(p.x+SEAT,yOf(p),10,'место у огня');
    }
  }
  console.log('осмотр',id,x,y,goat,JSON.stringify(bad));
  G.foes=[];
  if(id==='road'){
    hereAt(723);I.kl=true;
    for(const z of [42,82,122]){
      press('jump');
      check('ступень '+z,P.air&&waitFor(()=>!P.air&&P.state==='move',72)&&P.y===-z);
    }
    I.kl=false;stride(x);
    check('Снорри на арке',G.prompt?.x===x);
  }
  for(const [i,d] of [-1,1].entries()){
    const a=x+d*(goat&&Math.sign(goat[0]-x)===d?120:65);
    hereAt(a,-floorY(a,y,null));
    G.cam.x=camAt(x);G.cam.h=-y;
    if(DEEP){air=roomAir(6);updRooms(.45);}
    stillShot('props-stalls-'+id+'-'+(i+1));
  }
  for(const d of [-7,7]){
    hereAt(x+d,h);
    check('подсказка торговца '+d,G.prompt?.x===x&&G.prompt.s==='Торговать');
  }
  use('Торговать');
  check('лавка Снорри',G.mode==='saga'&&curUi().textContent.includes('Снорри'));sagaClose();
  if(id==='mine'){
    G.taken.visd=1;kinRest();
    hereAt(ALVIS.x,M0);check('после дара Альвиса',G.prompt?.x===ALVIS.x);
    stillShot('props-stalls-'+id+'-3');
    hereAt(x-12,h);check('вторая лавка открыта',G.prompt?.x===x);
  }
  check('опора и свободный обзор',!bad.length);
}
