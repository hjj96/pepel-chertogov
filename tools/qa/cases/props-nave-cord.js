// Из tools/qa запустить FRAMES=1 node run.cjs props-nave-cord fire-clapper bone-war
const {A}=NAVE,w=222,h=166,y=161,x=u=>u-NAVE_BELL+140,Y=v=>y+v+A;
const surface=paper(w,h),c=surface.getContext("2d");
c.imageSmoothingEnabled=false;
const draw=g.drawImage;
let bell;
g.drawImage=function(cv,...a){
  if(cv===naveBellArt()){
    const m=g.getTransform();
    c.save();c.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);
    c.drawImage(cv,...a);c.restore();
    bell=c.getImageData(0,0,w,h).data;
  }
  return draw.call(this,cv,...a);
};
function checkFrame(s,f){
  c.clearRect(0,0,w,h);bell=null;
  g.save();g.resetTransform();naveLoftDraw(s,x,Y);g.restore();
  if(!bell)throw Error('Не виден колокол');
  f.draw();c.clearRect(0,0,w,h);
  c.save();c.translate(x(rn(f.x)),Y(rn(f.y)));c.scale(f.face,1);c.drawImage(f.cv,-f.rx,-f.ry);c.restore();
  const a=c.getImageData(0,0,w,h).data;
  for(let i=3;i<a.length;i+=4)if(a[i]>100&&bell[i]>100)throw Error('Копьё в бронзе · '+[f.face,f.state,f.t,s.bell,i]);
}
for(const face of [-1,1]){
  G.taken.sunkenBell=0;G.taken.routeMark=null;
  G.parts=[];G.loot=[];G.orbs=[];G.spots=[];G.bits=[];
  await testPlace('bone',182,'move',-A);
  const s=northR(),f=G.foes.find(o=>o.northKind==='spear'&&o.y===-A);
  const jar=G.props.find(o=>o.k==='urn'&&o.y===-A&&o.x>NAVE_BELL&&o.x<NAVE_BELL+70);
  check('урна у края',!!jar&&jar.x-jar.w*.4>NAVE_BELL+46);
  const ledge=LEDGES.find(l=>l.id==='lector');
  for(let v=18;v<=jar.h;v++)for(let u=ledge.x0-jar.x-1;u<jar.w;u++)
    if(jar.raw.get(jar.ax+u,jar.ay-v))throw Error('Горло урны упирается в настил');
  G.foes=[f];f.face=face;
  for(let j=0;j<=32;j++){
    G.ft=j*Math.PI/16/1.6;f.t=j/12;
    checkFrame(s,f);
  }
  function shot(name){
    G.cam.x=camAt(1492);G.cam.h=A+24;
    stillShot('props-nave-cord-'+face+'-'+name);
  }
  hereAt(1373,A+37);P.face=1;shot('rest');press('light');
  let steps=0;
  while(!G.taken.sunkenBell&&steps++<116){
    if(s.bell<.39)checkFrame(s,f);
    if(steps===22||steps===45)shot('warn-'+steps);
    testStep();
  }
  check('под ударом '+face,G.taken.sunkenBell&&f.dead&&jar.s==='gone'&&!naveChain.off);
  testStep(68);shot('open');
}
g.drawImage=draw;
