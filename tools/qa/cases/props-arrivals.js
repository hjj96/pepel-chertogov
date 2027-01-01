// Полный обход из tools/qa — node run.cjs props-arrivals
// Все кадры — FRAMES=1 DETAILS=1 node run.cjs props-arrivals
// Отдельные земли — AREAS=road,barrows,bone node run.cjs props-arrivals
const visits=FIRES.map((f,i)=>({...f,i})).filter(f=>!__areas.length||__areas.includes(f.land));
check('выбраны очаги',visits.length>0);
// Первый привал уже активен в начале игры. Возвращаемся к нему последним.
if(visits[0].i===0)visits.push(visits.shift());
const loaded={...snap(),v:1,roam:false,fires:FIRES.map(()=>true),lastFire:0,lv:{hp:7,st:5,str:4},
  taken:{jump:1,parry:1,night:1,fordHeld:1,'house-snorri':1}};
G.god=false;
const trouble=[];
function around(tag,f,shot){
  const x=P.x,y=P.y,overlaps=[];
  const near=(k,a,b,r,h=38)=>{
    if(Math.abs(x-a)<8+r&&Math.min(y,b)-Math.max(y-33,b-h)>3)overlaps.push(k+'@'+rn(a));
  };
  // Исходные земли сохраняют декор версии 17. На них тоже проверяем
  // новые стоянки Снорри, положение игрока и возможность отдыха.
  if(LAND.north){
    for(const p of G.props)if(p.s==='ok'&&!p.K.deck&&!p.K.low&&!p.K.flag&&!p.K.tree&&!p.K.web)
      near(p.k,p.x,p.y,p.w/2,p.h);
    for(const p of G.chests)near('сундук',p.x,yOf(p),15,26);
    for(const p of LAND.exits)if(!p.hidden)near('проход-'+p.to,p.x,yOf(p),14);
    for(const p of LADDERS)if(!p.off)near('лестница',p.x,-p.h0,9,p.h1-p.h0+8);
  }
  for(const [k,a,h] of refugeVisitors()){
    const b=h==null?ground(a):-h;
    near(k,a,b,k==='snorri'?22:k==='dice'?50:13);
    if(k==='snorri'){
      const goat=refugeHitch(a,b,LAND.id==='refuge');
      if(goat)near('вьюк',goat[0],goat[1],35);
    }
  }
  prompts();
  // Под ногами настил может прогнуться, как у избушки Хельги.
  const floor=floorY(x,f.h?-f.h:ground(x),null);
  const ok=!overlaps.length&&!P.air&&!P.held&&Math.abs(y-floor)<3&&
    G.lastFire===f.i&&Math.abs(x-f.x-SEAT)<3&&
    P.hp===maxHp()&&P.state==='move'&&G.prompt?.x===f.x&&G.prompt.s==='Отдохнуть';
  if(!ok||__details)console.log('место',JSON.stringify([tag,f.land,f.i,x,y,floor,P.state,P.hp,G.prompt?.s,overlaps]));
  if(!ok)trouble.push([tag,f.land,f.i]);
  if(!ok||shot&&__details){
    G.banner=G.tip=G.lesson=null;
    testShot('props-arrival-'+tag+'-'+f.land+'-'+String(f.i).padStart(2,'0'));
  }
}
function restHere(){
  use('Отдохнуть');
  check('меню привала',waitFor(()=>G.mode==='rest'&&!G.trans,280));
}
for(const roam of [false,true]){
  const mode=roam?'roam':'story';
  if(roam){
    toTitle();roamStart();G.taken['house-snorri']=1;
    check('прогулка',G.roam&&G.mode==='saga');
  }else{
    await begin(loaded);check('вышел на тракт',waitFor(()=>P.state==='move'));
    restHere();
  }
  for(const f of visits){
    const id=f.land;
    if(G.mode!=='saga')openAtlas(id);
    atlasSelect(id);
    // Костёр, у которого сидим, переходом не служит, поэтому ищем по номеру.
    const btn=$('north-detail').querySelector('button.kindled[data-fire="'+f.i+'"]');
    check(mode+' · '+f.name,!!btn&&!btn.disabled&&btn.textContent.includes(f.name));
    btn.click();await travelTo(id);testStep(10);
    around(mode,f,true);
    const rec=readSave(null,roam?ROAM_KEY:KEY);
    check('запись у очага',rec&&rec.lastFire===f.i&&rec.roam===roam);
    testStep(135);around(mode+'-wait',f,false);
    killPlayer(1);
    check('поднялся',P.state==='die'&&waitFor(()=>P.state==='move'&&!G.trans,540));
    testStep(12);around(mode+'-wake',f,true);
    if(!roam)restHere();
  }
}
console.log('Переходов с пробуждением',visits.length*2,'Сбоев',JSON.stringify(trouble));
check('у каждого очага можно отдохнуть',!trouble.length);
