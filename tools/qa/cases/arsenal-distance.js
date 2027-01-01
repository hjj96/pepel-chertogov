// Проверка наземных, воздушных атак и приёма за сплошной стеной.
G.taken.jump=G.taken.parry=G.taken.art=1;
await testPlace("road",835);
// Отделяем урон заклинания от падения сбитой с ящиков утвари.
G.props=[];
BAG.arms.push(...ELEMENT_STAVES,'staff');G.god=true;
const foe=new Berserk(972,{hpMax:2400,poiseMax:990,staMax:990});
foe.aware=true;foe.update=()=>{};foe.face=-1;
const reset=(d,near=false)=>{
  I.clear();I.t1=-9;G.foes=[];G.fx=[];G.stop=G.slow=0;P.st=maxSt();P.might=0;
  hereAt(835);P.face=d;P.guarded=P.ranT=P.rollT=9;
  foe.x=P.x+d*(near?34:132);foe.y=P.y;foe.face=-d;foe.dead=false;
  foe.hp=foe.hpMax;foe.el=null;foe.set(near?'stun':'chase');G.foes.push(foe);
};
for(const id of ELEMENT_STAVES.concat('staff')){
  wield(id);
  check(id+' нет ближних кадров',Object.values(ATK).every(q=>q.ranged&&!q.hits.length)&&!artNow().hits.length);
  for(const d of [1,-1]){
    reset(d,true);
    check(id+' доступна открытая цель',foe.stunned()&&!killNow());
    press('light');check('не добивает древком',P.state==='atk1');
    testStep(5);check('взмах не задел',foe.hp===foe.hpMax);pSet('hurt');
    testStep(30);check('сбитый взмах не стреляет',!G.fx.some(v=>v.cast||v.spell));
    reset(d);
    const x=835+d*81;
    WALLS.push({x0:x-1,x1:x+1,h0:-165,h1:180});
    for(const action of ['light','strong','charged','art','air']){
      reset(d);
      if(action==='light')press('light');
      else if(action==='strong')press('heavy');
      else if(action==='charged'){I.press('heavy');testStep(71);I.release('heavy');}
      else if(action==='art'){P.might=.5;I.press('block');testStep(17);press('heavy');I.release('block');}
      else{press('jump');testStep(8);press('heavy');check('стреляет с высоты',P.state==='airCast');}
      testStep(116);
      check(id+' '+action+' стена '+d,foe.hp===foe.hpMax&&!foe.el);
    }
    WALLS.pop();reset(d);press('light');
    check(id+' полёт без стены '+d,waitFor(()=>foe.hp<foe.hpMax,49));
    reset(d);press('light');
    check('в полёте до перехода',waitFor(()=>G.fx.some(v=>v.cast?.arm===BAG.arm),30)&&foe.hp===foe.hpMax);
    G.props=G.props.slice();testStep(56);
    check('не преследует при переходе',foe.hp===foe.hpMax);
  }
}
