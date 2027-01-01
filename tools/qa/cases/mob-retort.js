G.taken.jump=G.taken.parry=G.taken['guide-inn']=G.taken['guide-throne']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("inn",1490);
G.god=true;G.seen.fend=G.seen.foil=true;
const enter=(kind,d=1,range=34)=>{
  G.foes=[];G.shots=[];G.hurls=[];G.stop=G.slow=0;
  hereAt(1490+d*range);P.face=-d;G.cards=[];G.banner=G.tip=G.hint=null;
  const f=sagaFoe(kind,1490,{face:d});
  f.aware=true;f.cool=2;f.set('chase');G.foes=[f];f.draw();return f;
};
const run=(f,n)=>{
  for(let i=0;i<n;i++){G.ft+=1/60;G.t+=1/60;f.update(1/60);f.simCloth(1/60);f.draw();}
};
for(const d of [1,-1]){
  for(const [kind,a,b] of [['soldier',DR.slash,DR.back],['spear',LV.jab,LV.low],
    ['axe',HU.charge],['berserk',BZ.leap],['drowned',HU.chop,HU.sweep]]){
    const f=enter(kind,d,60);
    f.plan=b?[b]:[];f.start(a);f.trick=null;
    run(f,Math.floor(a.from*60)-1);P.x=f.x-d*28;P.face=d;
    run(f,Math.ceil((a.to-a.from+.127)*60));
    testShot('steel-'+kind+'-'+d);
    check(kind+' · промах за спину '+d,f.state==='atk'&&!f.plan.length&&!f.done&&f.felt?.p===6);
    if(kind==='berserk'){
      run(f,62);check('Не хватило дыхания на второй прыжок',f.state==='pant');
    }
  }
  const f=enter('guard',d);
  const blade={dir:-d,blade:true,w:1,dmg:12,poise:0};
  f.hurt(blade);run(f,4);testShot('steel-shield-'+d);
  f.hurt(blade);f.cool=0;f.sly=1;run(f,20);testShot('steel-guard-'+d);
  check('После двух встречных ударов один выпад',f.hp===f.hpMax&&f.atk===NORTH_RIM&&!f.guarding()&&!f.plan.length);
  run(f,4);
  check('Выпад заранее виден и парируется',f.g1&&f.t<f.atk.from&&f.atk.parry!==false);
  const g=enter('enchanted',d);
  g.start(DR.slash);g.parried('md');run(g,17);testShot('steel-enchanted-'+d);
  check('Сбитый клинок гаснет',g.state==='stun'&&toolOf(g.L)===WEAPON.rusty);
  g.cool=8;run(g,245);
  check('Чары вернулись',toolOf(g.L)===NORTH_EDGES[g.enchant]);
  for(const kind of ['bow','torch']){
    const b=enter(kind,d,115),bow=kind==='bow',list=bow?G.shots:G.hurls;
    b.set(bow?'draw':'toss');run(b,bow?69:51);
    const q=list.find(v=>v.src===b);
    check('Снаряд выпущен '+kind,!!q);
    q.back=true;q.vx*=-1;run(b,8);testShot('steel-'+kind+'-'+d);
    check('Заметил собственный снаряд '+kind,b.returned===q&&(bow?b.asked:b.tossT>1));
  }
}
const helm=enter('drowned',1,82);
helm.set('alert');helm.haltTime=1.04;run(helm,8);testShot('steel-astrid');
check('При имени Астрид Кормчий опустил щит',helm.lastP.nod>12&&helm.lastP.by>8);
G.god=false;
const r=enter('reaper',1,54);r.begin(RYE_SWING);r.trick=null;
testStep(29);press('jump');waitFor(()=>r.t>1.04,65);testShot('steel-reaper');
check('Прыжок сбил долю песни',r.lostBeat===r.swept&&r.silentUntil>northR().time);
await testPlace("mine2",1493,"move",-LOWER_PIT.A);
const s=northR(),miner=G.foes.find(v=>v.home===1426),smith=G.foes.find(v=>v instanceof Dvergr);
const copper=s.copper;
G.god=true;
G.foes=[miner];miner.aware=true;miner.set('chase');pitTurn(s,s.glass[0]);
run(miner,13);testShot('steel-miner');
check('Прикрыл глаза',miner.lastP.op2>.9&&miner.felt?.m==='fear');
G.foes=[];hereAt(799,LOWER_PIT.A);G.foes=[smith];smith.aware=true;smith.set('chase');
pitBrake(s);run(smith,13);testShot('steel-smith');
check('Обернулся на тормоз',smith.lastP.nod< -15&&smith.felt?.m==='doubt');
G.foes=[];hereAt(1600,LOWER_PIT.A);G.foes=[copper];copper.aware=true;
copper.begin(CGA.scoop);const heat=copper.heat;copper.parried('hi');run(copper,12);testShot('steel-copper');
check('Парирование нагрело топку',copper.heat>heat+.29&&copper.lastP.vent>.25);
await testPlace('throne',693);
const v=northR(),first=G.foes.find(f=>f.line===0),next=G.foes.find(f=>f.line===1);
const lord=G.foes.find(f=>f instanceof LastThane),axe=G.foes.find(f=>f instanceof LastAxe);
const sword=G.foes.find(f=>f instanceof LastSword),bow=G.foes.find(f=>f instanceof LastBow);
G.foes=[first,next];first.die({dir:1,w:1});run(next,11);testShot('steel-last-pike');
check('Второй щит проводил первого',next.felt?.m==='sad'&&next.state==='wall');
G.foes=[];hereAt(1432);G.foes=[lord];watchSmite(v,1430,1450,-49,-14);testStep(12);testShot('steel-last-thane');
check('Воевода увидел люстру',lord.lastP.by< -4);
G.foes=[];hereAt(1845);G.foes=[axe];axe.aware=true;axe.set('chase');
watchSmite(v,1850,1880,-93,-74);run(axe,12);testShot('steel-last-axe');
check('Палач отозвался на щит',axe.felt?.m==='doubt'&&axe.cool>0);

G.foes=[];hereAt(463);G.foes=[sword];sword.rise();run(sword,55);testShot('steel-last-sword');
check('Меченый коснулся руны',sword.lastP.bx<3&&sword.lastP.nod>10);
G.foes=[];hereAt(969);G.foes=[bow];bow.aware=true;bow.set('draw');run(bow,25);
P.y=LASTHALL.low;run(bow,15);testShot('steel-last-bow');
check('Ловчий потерял цель',bow.state==='idle'&&!bow.aware&&bow.felt?.m==='doubt');
