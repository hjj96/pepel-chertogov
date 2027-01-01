// Обе дороги в режиме прогулки. У каждого забега свой мир и живой отряд.
for(const dir of [1,-1]){
  const right=dir>0;
  G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
  G.lv={hp:7,st:5,str:4};
  await testPlace("isles",right?175:2882);
  G.god=false;G.roam=true;P.face=dir;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
  const s=northR(),start=G.foes.slice(),end=right?2881:249;
  let jump=0,swing=0,pit=0,stuck=0,last=P.x;
  function tap(k){I.press(k);I.release(k);}
  for(let i=0;i<11000&&dir*(end-P.x)>0&&P.hp>0;i++){
    const list=G.foes.filter(f=>foeAlive(f)&&!f.split()&&Math.abs(f.y-P.y)<55&&Math.abs(f.x-P.x)<129);
    const f=closest(list),d=f?Math.sign(f.x-P.x):dir,range=f?Math.abs(f.x-P.x):1e3;
    const edge=PITS.find(p=>right?P.x>=p.x0-9&&P.x<p.x0:P.x<=p.x1+9&&P.x>p.x1);
    I.kr=d>0&&range>32;I.kl=d<0&&range>32;
    if(!P.air&&P.state==='move'&&!P.drag){
      P.face=d||dir;
      if(P.hp<maxHp()*.47&&P.flasks>0&&!f)tap('heal');
      else if(f&&range<51&&f.guarding?.()&&P.st>=28){tap('heavy');swing++;}
      else if(f&&range<49&&P.st>20&&i%3===0){tap('light');swing++;}
      else if(!f&&edge&&P.st>18){tap('jump');jump++;}
    }else if(P.air&&P.state==='jump'){
      I.kr=right;I.kl=!right;
      if(f&&dir*(f.x-P.x)>0&&range<52&&!P.slashed&&P.vy>5){
        if(!f.guarding?.())tap('light');
        else if(!inPit(P.x)&&P.st>20)tap('heavy');
      }
    }else if(!P.air&&f&&range<43&&/^atk/.test(P.state)&&P.st>22&&i%18===0){tap('light');swing++;}
    testStep();if(i%25===0)drawFrame(.035);
    if(dir*(P.x-last)>60){last=P.x;stuck=0;}
    if(++stuck>1600)break;
    if(s.fell){console.log('падение',i,P.x,P.hp);s.fell=0;pit++;}
  }
  I.kr=I.kl=false;
  console.log('прыжки',jump,'атаки',swing,'падения',pit,'побеждено',start.filter(f=>f.dead).length,'здоровье',P.hp,'фляги',P.flasks);
  stillShot(right?'isles-route':'isles-reverse');
  check('дошёл живым до выхода',P.hp>0&&dir*(end-P.x)<6&&jump===14&&!pit);
  check('каждая встреча',start.length===9&&start.every(f=>f.dead));
  testStep(65);use(right?'Гнездо змея':'Двор солнца');await travelTo(right?'storm':'twins');
}
