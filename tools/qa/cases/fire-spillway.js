// Под водосбросом. По всему ходу затвора проверяем свет на конце рычага,
// расстояние от лопаток до блока и его груза и вращение вместе с цепью.
G.roam=true;await testPlace("bone",NAVE_MILL-18,'move',-NAVE.B);G.foes=[];
const s=northR(),draw=g.drawImage,put=northPixel,connect=chainTo;
const positions=new Set(),turns=new Set(),ropes=[];
let axle,hub,arm,weight,prev=0,n=0;
g.drawImage=function(c){
  if(c===naveWheel())hub=g.getTransform();
  if(c===pulleyArt())axle=g.getTransform();
  return draw.apply(this,arguments);
};
northPixel=(x,y,w,h,c)=>{
  if(c==='#2c140f')arm={x:x+5,y:y+3};
  if(c==='#16171a')weight={x:x+4,y};
  put(x,y,w,h,c);
};
chainTo=(x,y,u,v)=>{ropes.push({x,y,u,v});connect(x,y,u,v);};
function sample(d){
  const x=89+n%3,y=166+n%4;
  g.save();g.resetTransform();g.imageSmoothingEnabled=false;
  lights.length=ropes.length=0;axle=hub=arm=weight=null;
  naveMillDraw(s,u=>x+u-NAVE_MILL,v=>y+v+NAVE.B);
  g.restore();
  const halo=lights.find(l=>l.color===(s.drain>.7?'#95cad8':'#eab978'));
  if(!halo||halo.x-NAVE_MILL!==arm.x-x||halo.y+NAVE.B!==arm.y-y)throw Error('свет рукояти '+n);
  if(hub.e!==x+.5||hub.f!==y-58.5||axle.e!==x+39.5||axle.f!==y-139.5)throw Error('ось '+n);
  if(Math.hypot(axle.e-hub.e,axle.f-hub.f)<71||Math.hypot(weight.x-5-x,weight.y+12-y+59)<59)throw Error('лопасти '+n);
  const a=ropes[0],b=ropes[1],z=weight.y-y+126;
  if(a.x!==a.u||a.v!==y-10||b.x!==b.u||b.v!==weight.y||b.u!==weight.x+.5||a.x+b.x!==axle.e*2)throw Error('стык цепи '+n);
  if(Math.abs(Math.atan2(axle.b,axle.a)*10-z)>.0001||![0,1].includes((z-prev)*d))throw Error('рывок '+[n,z,prev]);
  prev=z;n++;positions.add(z);turns.add(hub.a);
}
hereAt(NAVE_MILL-18,NAVE.B);sample(1);
for(const [d,frames] of [[1,91],[-1,38],[1,190],[-1,220]]){
  use('затвор');
  for(let i=0;i<frames;i++){testStep();sample(d);}
}
g.drawImage=draw;northPixel=put;chainTo=connect;
check('полный ход с двумя разворотами · '+n,!s.drain&&!s.openTime&&positions.size===13&&turns.size>160);
