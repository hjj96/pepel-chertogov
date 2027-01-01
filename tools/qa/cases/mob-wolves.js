G.taken.jump=G.taken.parry=G.taken['guide-storm']=G.taken['guide-harvest']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
function meet(f,d,range){
  G.foes=[f];G.god=false;G.hurls=[];G.waves=[];
  P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;
  hereAt(f.x+d*range);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  f.aware=true;f.face=d;f.set('alert');f.vx=0;f.cool=2;
}
function margins(f){
  const b=f.buf;
  let low=-Infinity;
  for(let i=0;i<b.d.length;i++)if(b.d[i]){
    const x=i%b.w,y=i/b.w|0;
    if(!x||!y||x===b.w-1||y===b.h-1)throw Error('Край холста пересёк фигуру '+f.look);
    if(y>f.ry-9)low=Math.max(low,y-f.ry+f.y-f.floor(f.x+(x-f.rx)*f.face));
  }
  return low;
}
function fall(f,d,up){
  f.fell(-d,190,up);
  let under=0,spin=0,last=0;
  for(let i=0;i<38;i++){
    testStep();
    if([7,15,29].includes(i))testShot('wolves-'+f.home+'-'+i);else f.draw();
    under=Math.max(under,margins(f));
    const a=f.lastP.rot||0;
    spin=Math.max(spin,Math.abs(lerpAng(last,a,1)-last));last=a;
  }
  check('Нет провала и рывка при приземлении',under<4&&spin<45&&f.hitG);
}

await testPlace("storm",1538);
const white=G.foes.find(f=>f.northKind==='white');
check('Шаг, хвост и корпус одного масштаба',white.k===WARG[white.look].k&&white.k===1.26);
meet(white,1,29);testStep(16);testShot('wolves-alert');
check('Имя над холкой',headOf(white)>54);
white.start(white.nip);white.again=false;
for(let i=0;i<32;i++){
  testStep();
  if(i===21)testShot('wolves-bite');else white.draw();
  margins(white);
}
check('Укус ранил рыцаря',P.hp<maxHp());
fall(white,1,210);

await testPlace('harvest',662);
const rye=G.foes.find(f=>f.rye);
meet(rye,-1,76);testStep(15);testShot('wolves-hidden');
check('Тишина в колосьях',ryeHidden(rye));
rye.set('crouch');testStep(22);testShot('wolves-reveal');
check('Блик перед прыжком',!ryeHidden(rye)&&rye.g1);
testStep(22);testShot('wolves-jump');fall(rye,-1,170);
