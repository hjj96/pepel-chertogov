// Морошка. Прежняя длительность и доступ к управлению с первого тика
// после передачи. Щит остаётся за спиной, пока рука протянута к Хельге.
await testPlace("bog",HELX+24,"move",-DECK);
const enemy=closest(G.foes),shield=BAG.on.shield;
G.foes=[];
for(const berry of BERRIES)G.taken[berry.id]=1;
function offer(side,kind='sword'){
  const cross=kind==='crossbow',foe=kind==='danger';
  BAG.arm=kind==='spear'?kind:'sword';
  BAG.on.shield=cross?kind:shield;
  refit();
  G.taken.helga=0;
  hereAt(HELX+side*35,DECK);testStep(16);
  use('морошку');
  if(!waitFor(()=>P.state==='cast',45))throw Error('не подошёл');
  const x=P.x;
  if(x!==HELX+25*side||P.face!==-side||HELGA.x!==HELX||G.taken.helga!==2)throw Error('позиции');
  for(let n=0;n<66;n++){
    if(n===61&&foe){
      enemy.x=HELX+243;enemy.y=ground(enemy.x);enemy.aware=true;
      G.foes=[enemy];
    }
    if(n>=39){
      heroPose();
      if(P.state!=='cast'||!P.lastP.bare||!P.lastP.noShield)throw Error('руки заняты '+n);
      if(kind==='sword'&&n>=62&&P.lastP.by<9)throw Error('рука ещё на весу '+n);
    }
    testStep();
  }
  heroPose();
  check("передача · "+kind+" "+side,P.state==='move'&&P.x===x&&P.face===-side&&
    Math.abs(P.inv-.9)<.001&&BAG.charms.includes('berry')&&HELGA.talk>3);
  if(kind==='sword'){
    if(P.lastP.by<9||Math.cos(P.lastP.wa*RAD)>-.7||P.ease!==1)throw Error('поднято оружие');
  }else if(P.ease)throw Error("смена стойки "+kind);
  G.foes=[];
}
for(const side of [-1,1]){
  offer(side);
  for(let n=1;n<211;n++){
    testStep();heroPose();
    if(P.lastP.by<9||Math.cos(P.lastP.wa*RAD)>-.7||P.ease!==1)throw Error("оружие перед Хельгой "+n);
    if(n===33)stillShot("fire-gift-"+side);
  }
  check('туесок один',BAG.charms.filter(x=>x==='berry').length===1&&!helgaPrompt());
}
for(const [button,state] of [['light','atk1'],['block','ward'],['roll','hop'],['jump','jump']]){
  offer(1);press(button);check(button+" сразу после разговора",P.state===state);
  testStep(87);
}
for(const kind of ['spear','crossbow','danger'])offer(1,kind);
