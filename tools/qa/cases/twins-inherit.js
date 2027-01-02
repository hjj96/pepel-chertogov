for(const [deadId,gift] of [['sol','moon'],['mani','sun']]){
  const other=gift==='sun'?'moon':'sun';
  G.won.twins=false;delete G.taken.lastTwin;delete G.taken['tale-twins'];
  G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
  BAG.arm='sword';BAG.arms=BAG.arms.filter(k=>k!==other&&k!==gift);refit();
  await testPlace("twins",486);G.lv.str=7;
  const s=northR(),T=G.taken,A=G.foes.find(v=>v.saga===deadId),B=G.foes.find(v=>v.dual&&v!==A);
  check('двое во дворе',A&&B);
  use('туман');check('близнецы',waitFor(()=>G.inBoss&&A.state==='move'&&B.state==='move',415));
  let swaps=0,steps=0;
  function fight(f){
    for(let i=0;i<6100&&!f.dead;i++){
      const other=f===A?B:A,d=Math.sign(f.x-P.x),dist=Math.abs(P.x-f.x);
      I.kl=d<0&&dist>30;I.kr=d>0&&dist>30;P.face=d||1;
      if(f.state==='cross'){I.kl=I.kr=false;}
      else if(dist<54&&i%13===0&&P.st>20){I.press('light');I.release('light');}
      else if(!other.dead&&Math.abs(P.x-other.x)<38&&dist>76&&P.state==='move'&&P.st>24&&Math.sign(other.x-P.x)===d){I.press('roll');I.release('roll');}
      testStep();steps++;
      if(i%20===0)drawFrame(.045);
      if(s.turn!==swaps)swaps=s.turn;
    }
    I.kl=I.kr=false;
  }
  fight(A);
  console.log('первый',A.hp,B.hp,P.x,steps);
  check('победа над '+deadId,A.dead&&!B.dead&&!G.won.twins&&!owns(gift)&&!owns(other));
  check('перенос силы',G.inBoss&&B.inherits===A.saga&&B.phase===2&&B.state==='change'&&B.immune());
  for(const [j,u] of [.27,.52,.73,.92].entries()){
    check('вдох '+j,waitFor(()=>B.anim>=u,80));
    stillShot('twins-'+gift+'-rite'+j);
  }
  hereAt(B.x>890?746:1052);
  const spell=gift==='moon'?'fire':'ice';
  /* свет павшего упал и торчит из камня; наследник шлёт обе стихии подряд */
  check('светило павшего в камне',waitFor(()=>s.things.some(q=>q.tag==='relic'&&q.rest),200));
  check('наследник на ногах',waitFor(()=>B.state==='move',300));Object.assign(s.duo,{wolf:99,hour2:99});
  B.begin('move',1);duelGo(B,'storm');
  check('Наследник готовит оба заклинания',waitFor(()=>B.state==='wind'&&B.anim>.66,90));
  stillShot('twins-'+gift+'-wind');
  check('отвечает стихией павшего',waitFor(()=>s.skyfire.some(q=>q.kind===spell),100));
  stillShot('twins-'+gift+'-release');
  testStep(16);stillShot('twins-'+gift+'-legacy');
  fight(B);testStep(243);
  check('конец с волком: надпись ждёт',waitFor(()=>!G.inBoss,420));testStep(60);
  check('обе печати сняты',G.won.twins&&!G.inBoss&&T['slain-sol']&&T['slain-mani']&&T.lastTwin===B.saga);
  check('единственный трофей '+gift,owns(gift)&&!owns(other));stillShot('twins-'+gift+'-win');
  hereAt(387);use('солнечные часы');testStep(6);check('вложи меч',!northTaleDone('twins'));
  const coins=G.embers;BAG.arm=gift;refit();use('солнечные часы');testStep(66);stillShot('twins-'+gift+'-dial');
  check('награда за затмение',northTaleDone('twins')&&G.embers===coins+888);
  testStep(150);prompts();check('единожды',!G.prompt?.s.includes('часы')&&G.embers===coins+888);
  if(gift==='sun'){
    hereAt(1253);use('Осколки');await travelTo("isles");
    hereAt(249);use('Двор солнца');await travelTo("twins");
    check('остаются мертвы',!G.foes.some(f=>f.dual)&&G.won.twins);
  }
}
