G.roam=true;await testPlace("ford",691);G.fires=FIRES.map(()=>true);
hereAt(693);stride(782);use("туман");
check('из свободного путешествия сразу к великану',waitFor(()=>G.inBoss&&P.state==='move',360)&&!northR().battle);
const f=G.foes.find(v=>v.saga==="siege");
testStep(126);stillShot("siege-start");
I.kr=true;testStep(74);I.kr=false;
for(let j=1;j<=6&&!f.dead;j++){
  const back=!!(j%2===0);
  check('подошёл отряд',waitFor(()=>f.ropeT>4.5,840));
  if(j===1)stillShot('siege-coil');
  if(j<3){const x=clamp(f.x+(back?84:-84),ARENA.x0+32,ARENA.x1-37);stride(x);}
  check('натянуты канаты',waitFor(()=>f.ropeT>8.5,480));
  if(j===1)stillShot('siege-bend');
  check('на колене',waitFor(()=>f.kneeling&&f.stair,310));
  const l=f.stair,px=f.x+f.face*(SIEGE_POST.dx+SIEGE_POST.ladder);
  check('опоры',Math.abs(px-l.x)<1&&Math.abs(l.h1-66)<1);
  stride(l.x);
  if(j===3){
    waitFor(()=>f.t>f.dur-.43,540);
    use('подняться');testStep(90);
    check('успел отпустить',!f.kneeling&&!LADDERS.some(v=>v.id==='north-rope')&&!P.air&&Math.abs(P.y)<2);
    continue;
  }
  use("подняться");testStep(28);
  if(j===1)stillShot("siege-climb");
  check('на плечах',waitFor(()=>P.state==='move'&&!P.air&&P.y<=-65,150));
  if(j===1)stillShot("siege-deck");
  let h=f.hp;P.face=Math.sign(f.x-P.x)||1;press('light');testStep(25);
  if(j===1)stillShot("siege-cut");
  console.log('скобы',f.lashes,'этап',f.phase,'жизнь',f.hp,'сторона',f.face,P.x,P.y);
  check('сбита скоба',h>f.hp&&f.towerCut);
  for(let i=0;j>1&&i<168&&!f.dead&&f.kneeling;i++){
    if(i%11===0&&P.st>20&&P.y<-55){P.face=Math.sign(f.x-P.x)||1;I.press('light');I.release('light');}
    testStep();
  }
  check('башня поднялась',waitFor(()=>!f.kneeling||f.dead,510));
  testStep(83);
  check('лестница убрана',!LADDERS.some(v=>v.id==='north-rope')&&!LEDGES.some(v=>v.id==='north-deck'));
  if(j===1)stillShot('siege-one');
  if(j===2&&!f.dead)stillShot('siege-empty');
}
if(!f.dead)combat(()=>f,()=>f.dead,7200);
testStep(362);stillShot("siege-down");
check("нет лучников",f.lashes>=2);check('вторая фаза',f.phase===2);
check("убит, путь к перевалу открыт",f.dead&&G.won.ford&&!G.inBoss);
stride(1423);use("перевал");await travelTo("pass");
