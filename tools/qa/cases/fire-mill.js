// Подъём на мельницу, ход рычага и общий обвал настила с сундуком.
// После обвала на земле доступны помол, остановка и пуск.
await testPlace("harvest",1256);G.foes=[];
const s=northR(),T=G.taken,deck=G.props.find(p=>p.id==='harvest-deck1');
const h=ledge(deck.id).h,chest=G.chests.find(c=>c.h===h&&Math.abs(c.x-deck.x)<120);
const plate=deck.cv.getContext('2d').getImageData(deck.ax+RYE_BRAKE-deck.x-9,rn(deck.ay-deck.y)-h-9,19,6);
check('верёвка за станиной рычага',!plate.data.some((a,i)=>i%4===3&&a));
const pixel=northPixel,line=northLine;
let arm,base,grip;
northLine=function(x,y,u,v,c){
  if(c==='#cb8742')arm=[x,y,u,v];
  return line.apply(this,arguments);
};
northPixel=function(x,y,w,h,c){
  if(c==='#482b1b')base=[x+11,y+9];
  if(c==='#862a17')grip=[x+3,y+2];
  return pixel.apply(this,arguments);
};
function lever(i){
  arm=base=grip=null;
  ryeScene(s,x=>x-RYE_BRAKE+120,y=>rn(y)+152,310);
  const [x,y,u,v]=arm;
  if(x!==base[0]||y!==base[1]-9||u!==grip[0]||v!==grip[1]||Math.abs(Math.hypot(u-x,v-y)-17.5)>.72)
    throw Error('рычаг разошёлся с опорой или ручкой · '+i);
  return [u-x,152-base[1]];
}
function move(dir){
  let x=-dir*9;
  for(let i=0;i<16;i++){
    const [u]=lever(i);
    if((u-x)*dir<0||Math.abs(u-x)>3)throw Error('скачок рукояти · '+[i,x,u]);
    x=u;testStep();
  }
  check('рычаг у упора · '+dir,x===dir*9);
}
hereAt(1256);use('Подняться');testStep(120);stride(RYE_BRAKE);
check('тормоз на настиле',lever(0)[1]===h&&P.y===-h);
const mill=W.north.live.find(q=>q.kind==='turn');
check('открытая ось',mill&&FORE.every(([x,k])=>k!=='top'||Math.abs(x-mill.x)>120));
use('остановить');move(-1);testShot('fire-mill-top');use('отпустить');move(1);
hereAt(RYE_BRAKE);T.millGrain=1;smash(deck,1,1);
let prev=h,n=0;
for(let i=0;i<=30;i++){
  const y=lever(i)[1];
  if(chest.h){
    if(y!==rn(chest.h)||prev-y>7||y>prev||ryePrompt(s))throw Error('падение · '+[i,prev,y,chest.h]);
    prev=y;n++;
  }
  if(i===14)testShot('fire-mill-drop');
  testStep();
}
check('полный путь до земли',n>=22&&!chest.h&&lever(31)[1]===-rn(ground(RYE_BRAKE)));
use('смолоть');testStep(32);check('жернова молотят',T.millFlour&&!T.millGrain&&s.turnSpeed>.6);
use('остановить');move(-1);testStep(130);check('тормоз с земли',s.turnSpeed<.02);
use('отпустить');move(1);testStep(67);check('крылья вращаются',s.turnSpeed>.19);
testShot('fire-mill-ground');
