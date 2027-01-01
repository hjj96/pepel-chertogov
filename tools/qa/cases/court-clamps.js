// Проверяем готовый слой каждой мастерской. Общая связность не поймает
// короткую рейку, если обе её опоры и так сходятся под крышей.
G.roam=true;G.taken.roamGather=1;
await testPlace('refuge',405);
for(const [id,dx,dy,post] of [['helga',-78,-43,-65],['alvis',-62,-54,-50]]){
  const {cv,u,v,x,y}=W.refuge.plots.find(q=>q.id===id);
  const a=new Uint32Array(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.buffer);
  const pixel=(i,j)=>a[(v+j)*cv.width+u+i];
  const lamp=(i,j)=>pixel(dx+i,dy+j);
  for(let i=dx-3;i<=post;i++){
    for(let j=dy-20;j<=dy-14;j++)if(!pixel(i,j))throw Error('разрыв балки '+[id,i,j]);
  }
  for(const s of [-1,1]){
    for(let j=-7;j<=7;j++)if(lamp(s*7,j))throw Error('стекло задевает стойку '+id);
    for(const [i,j] of [[0,-13],[0,-12],[0,-11],[1,-10],[2,-9],[2,-8],[1,-8],[0,-8],[0,-7]]){
      if(!lamp(s*i,j))throw Error('разрыв дужки '+[id,s*i,j]);
    }
  }
  check('скоба и просвет в дужке '+id,lamp(0,-17)===hex('#f4ba50')&&!lamp(0,-9));
  hereAt(x+(id==='helga'?100:-100));testStep(17);G.cam.x=camAt(x);
  stillShot('court-clamps-'+id);
  lights.length=0;refugeScene(false);
  check('свет в центре стекла '+id,lamp(0,0)===hex('#fffad4')&&
    lights.some(q=>q.color==='#ffb153'&&q.x===x+dx&&q.y===y+dy));
  if(id==='helga'){
    // Дерн не закрывает торец между скобой и левой стойкой.
    const timber=[...ramp('#342527 #4c312a #6b4230 #92583a #ba8053 #e7af73')];
    for(let i=dx+3;i<post-2;i++){
      if(!timber.includes(pixel(i,-60)))throw Error('скрыта опора фонаря '+i);
    }
    continue;
  }
  for(let i=-50;i<=74;i++)for(let j=-68;j<=-61;j++){
    if(!pixel(i,j))throw Error('щель за инструментом '+[i,j]);
  }
  for(const i of [-50,74])check('рейка на стойке '+i,pixel(i,-64)===hex('#414f5d')&&pixel(i,-60));
  const {id:part}=testParts(cv,v,x-u);
  for(const [i,j] of [[-41,-43],[-30,-49],[-24,-54],[-18,-52]]){
    if(part(u+i,j)!==part(u-50,-64))throw Error('инструмент сорвался с рейки '+i);
  }
  for(let i=-29;i<=-20;i++)for(let j=-50;j<=-40;j++){
    if(pixel(i,j))throw Error('инструмент на пути молота '+[i,j]);
  }
  for(let i=-14;i<=4;i++)for(let j=-56;j<=-46;j++){
    if(pixel(i,j))throw Error('инструмент за именем '+[i,j]);
  }
  check('под огнями горна лежат угли',[20,28,36,44,52].every(i=>
    pixel(i,-28)&&pixel(i,-27)&&pixel(i,-26)));
}
