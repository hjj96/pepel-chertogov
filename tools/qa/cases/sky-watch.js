// Проверяем готовый задний слой отдельно от неба. Линия проводится
// по швам и пазам постройки.
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=1;
for(const name of ['isles','storm','twins','pass']){
 if(__areas.length&&!__areas.includes(name))continue;
 G.taken['guide-'+name]=1;
 await testPlace(name,160);G.foes=[];G.calm=false;
 const {id}=testParts(W.back);
 function joint(label,x,y,points){
  const marks=points.map(([u,v])=>id(x+u,y+v));
  if(!marks[0]||marks.some(i=>i!==marks[0]))throw Error(label+' '+marks.join(','));
  check(label,true);
 }
 if(name==='isles'){
  joint('клеть, рожок и концы кровли',108,rn(ground(108)),[[-5,-146],[-54,-139],[54,-139],[63,-80],[-37,-3],[37,-3]]);
  joint('обшивка, киль и кронштейны',AERIE.keeper,-AERIE.loft,[[0,24],[-45,30],[45,30],[-124,-34],[150,-34]]);
  const y=rn(ground(2024));
  joint('мачта, вымпел, рея и трос клетки',2024,y,[[-37,-128],[-33,-108],[48,-108],[7,-62],[-79,-36]]);
  for(let i=64;i<100;i++)if(!id(AERIE.catch,y-i))throw Error('такелаж '+i);
 }
 if(name==='storm'){
  const y=-STORM.loft;
  joint('башенка, оба карниза, балки и мачта',STORM.perch,y,[[-35,-149],[-48,-105],[-22,-109],[-48,-54],[50,-54],[-103,-53],[127,39]]);
  for(let x=1194;x<=1228;x++)for(let v=30;v<=48;v++)if(id(x,y-v))throw Error('за шлемом '+[x,v]);
  const first=northPixel;
  try{
   const flags=W.north.flags.filter(q=>q[0]===1049||q[0]===283);
   check("оба вымпела на месте",flags.length===2);
   for(const flag of flags){
    let n=0;
    northPixel=(x,y,w,h)=>{
      if(x<flag[0]+7)return;
      for(let j=0;j<h;j++)if(id(x,y+j))throw Error('лента задела провод '+[x,y+j]);
      n++;
    };
    for(let i=0;i<240;i++)squallTatter(...flag,i*.062,.5+.5*Math.sin(i*.05));
    check('240 положений ленты без касания '+flag[0],n>4000);
   }
  }finally{northPixel=first;}
 }
 if(name==='twins'){
  const x=MERIDIAN.bell,y=-105;
  joint('мерная дуга, опоры и втулка',x,y,[[0,-49],[-48,0],[48,0],[0,0],[-41,60],[41,60]]);
  // Кольцо вращается внутри обода. Зазор между ободом и
  // неподвижной шкалой открыт между двумя цапфами.
  for(let i=0;i<=160;i++){
   const a=Math.PI*(i+12)/184;
   if(id(x+rn(39*Math.cos(a)),y-rn(39*Math.sin(a))))throw Error('нет просвета '+i);
  }
  g.save();
  try{
   g.resetTransform();
   for(let i=0;i<120;i++){
    g.clearRect(0,0,96,96);
    meridianWheel({wheel:i/120},48,48,i/60);
    const d=g.getImageData(0,0,96,96).data;
    if(!d[4*(48*96+48)+3])throw Error('нет оси '+i);
    for(let n=0;n<96*96;n++)if(d[4*n+3]&&Math.hypot(n%96-48,(n/96|0)-48)>30)throw Error('стрелка вне обода '+i);
   }
  }finally{g.restore();}
  check('120 положений сфер и стрелок',true);
 }
 if(name==='pass'){
  joint('конёк у очага, стойки и крышка продуха',3560,rn(ground(3560))+2,[[0,-148],[0,-124],[-64,-70],[64,-70],[0,-39]]);
  joint('тоннель, кладка и скоба',4951,rn(ground(4951)),[[0,-81],[0,-60],[-42,-31],[42,-31],[-48,-5],[48,-5]]);
  const decks=G.props.filter(o=>o.K.deck);
  check('три вышки',decks.length===3);
  for(const p of decks){
   const top=p.ay-ledge(p.id).h+p.on,r=p.rung-p.x+p.ax;
   check('верхняя ступень под настилом '+p.id,p.raw.get(r,top+3));
   for(let j=top-26;j<top-3;j++)for(let u=r-7;u<=r+7;u++)if(p.raw.get(u,j))throw Error('закрыт выход с лестницы '+p.id);
   check('поручни не мешают выходу '+p.id,true);
  }
 }
}
