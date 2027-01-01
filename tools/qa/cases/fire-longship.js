// Снасти от планширя до перевязи реи. Серии на противоположных
// кренах проходят весь путь до падения мачты, включая удар о берег.
await testPlace("ford",380);
const stay=fordStay,draw=g.drawImage,keel=fordKeel(5),yard=fordYard();
const sample=new Buf(272,132);
const hull=drakkar(sample,136,124,HOLM.char,{L:94,H:26,up:47,s:.76,k:3,seed:512,dir:-1});
const point=(m,x,y)=>[m.e+x*m.a+y*m.c,m.f+x*m.b+y*m.d];
const dist=([a,b],[x,y])=>Math.hypot(x-a,y-b);
let mast,deck,attached=0,loose=0;
const ropes=[];
fordStay=function(x,y,u,v,sag,inner){
  const m=g.getTransform();
  ropes.push({d:Math.sign(x),inner,foot:point(m,x,y),tip:point(m,u,v),u,v});
  return stay.apply(this,arguments);
};
g.drawImage=function(c){
  if(c===yard)mast=g.getTransform();
  if(c===keel)deck=g.getTransform();
  return draw.apply(this,arguments);
};
for(const phase of [.2,1.77]){
  const tails=new Map();
  for(let n=1;n<=255;n++){
    const t=n/60;
    G.t=phase+t;
    g.save();g.resetTransform();g.translate(-n%3/3,-n%5/3);
    const cam=268+rn(98*Math.cos(t*2.7));
    ropes.length=0;deck=mast=null;
    fordShipDraw({active:true,n:6,count:0,boat:t},x=>x-cam,y=>190+y,660);
    g.restore();
    if(!mast||!deck||t<3.16&&ropes.length!==4||t>3.74&&ropes.length)throw Error('оснастка · '+t);
    for(const {d,inner,foot,tip,u,v} of ropes){
      const [x,y]=hull.at(-d*.797);
      if(dist(foot,point(deck,x-136,y-124))>.55)throw Error('привязь у борта · '+t);
      const key=d*(inner?2:1),prev=tails.get(key);
      if(prev&&dist(prev,[u,v])>13)throw Error('рывок троса · '+t);
      tails.set(key,[u,v]);
      if(t<3.16||d<0&&t<3.31){
        if(dist(tip,point(mast,inner?0:53*d,inner?-125:-118))>.1)throw Error('сход с реи · '+t);
        attached++;
      }else if(v>-87)loose++;
    }
  }
  check('все четыре конца за бортом',tails.size===4&&[...tails.values()].every(([x,y])=>y>-36));
}
check('привязи · '+attached,attached>1450);
check('свободные концы · '+loose,loose>20);
