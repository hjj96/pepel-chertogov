// Одна и та же дистанция и первое нажатие, а не стенд из выдуманных
// статов. У защитников заморожены только решения и перемещение.
G.taken.jump=G.taken.parry=G.taken.art=1;
await testPlace('road',835);
G.props=G.props.filter(p=>p.x<815||p.x>1100);
G.calm=false;G.god=true;
BAG.arms=QUIVER.slice();
const got=[], contact=steelImpact;
steelImpact=function(f,r,o){
  const q=contact(f,r,o);
  if(q)got.push({...q,f,r,pause:G.stop,drag:P.drag});
  return q;
};
const clear=()=>{
  I.clear();I.t1=-9;hookOff();boltOff();BOLT.land=null;G.foes=[];G.fx=[];G.flames=[];G.bursts=[];G.cuts=[];
  G.parts=[];G.rings=[];G.glints=[];G.lamps=[];G.floats=[];G.cards=[];
  G.jit=null;G.stop=G.slow=G.kx=G.ky=G.shake=G.zoom=0;
  DAWNS.length=XB.fly.length=timers.length=0;P.st=maxSt();P.might=P.charge=0;
  P.hp=P.chip=maxHp()-1;P.burn=P.warm=P.keen=0;P.rollT=P.ranT=P.guarded=9;
  hereAt(835);P.face=1;P.lock=P.from=P.shown=null;P.fk=null;got.length=0;
};
const foe=(kind,x,d=-1)=>{
  const Target={flesh:Berserk,armor:Draugr,shield:Huscarl}[kind];
  const f=new Target(x,{helm:kind==='armor',hpMax:2400,poiseMax:990,staMax:990});
  f.aware=true;f.under=false;f.update=()=>{};f.face=d;f.set('idle');
  G.foes.push(f);f.draw();return f;
};
const rows={};
for(const id of QUIVER){
  rows[id]={};
  for(const kind of ['flesh','armor','shield']){
    clear();wield(id);
    const f=foe(kind,835+(arm().ranged?129:Math.min(49,ATK.atk1.reach-3)));
    heroPose();press('light');
    if(!waitFor(()=>got.length,70))throw Error(id+' / '+kind+' не достиг цели '+P.state+' '+P.x+' '+f.x);
    const q=got[0],pass=kind==='shield'&&(ATK.atk1.breaks||ATK.atk1.over);
    console.log(id,kind,q.id,q.r,q.material,Math.round(q.force*100),Math.round(q.pause*1000),Math.round(q.drag*1000));
    if(q.id!==id||q.f!==f||!Number.isFinite(q.x+q.y+q.cut+q.force+q.drag+q.pause))throw Error('неверный контакт '+id);
    if(q.material!==(pass?'armor':kind))throw Error('материал '+id+' / '+kind+' / '+q.material);
    if(q.material==='shield'){
      if(f.hp!==f.hpMax||q.r!=='guard'||G.parts.some(p=>p.wet))throw Error('щит '+id);
    }else if(f.hp>=f.hpMax)throw Error('нет урона '+id+' / '+kind);
    if(arm().ranged&&(!q.shot||q.drag!==0||q.pause>0))throw Error('стрельба задержала руки '+id);
    if(!arm().ranged&&q.pause<=0)throw Error('нет отклика '+id);
    rows[id][kind]=q;
    if(__details){testStep(3);stillShot('hit-'+id+'-'+kind);}
  }
}
check('Все оружия имеют свою настройку',Object.keys(ARMS).every(id=>STEEL_FEEL[id])&&Object.keys(rows).length===QUIVER.length);
for(const [id,q] of Object.entries(rows)){
 if(ARMS[id].ranged)continue;
 if(q.flesh.drag<=q.armor.drag||q.flesh.pause>=q.armor.pause)throw Error('клинок и кольчуга '+id);
}
for(const type of ['flesh','armor']){
 const line=['seax','sword','great','axe','maul','anchor'].map(k=>rows[k][type]);
 check('нарастание веса '+type,line.every((q,i)=>!i||q.force>line[i-1].force&&q.pause>line[i-1].pause));
}
clear();wield('sword');
const f=foe('shield',871,1);press('light');
check('обошёл щит со спины',waitFor(()=>got.length,25)&&got[0].material==='armor'&&f.hp<f.hpMax);
clear();wield('maul');foe('shield',873);press('heavy');
check('удар проломил щит',waitFor(()=>got.length,66)&&got[0].broken&&got[0].material==='armor');
clear();wield('spear');press('heavy');testStep(27);
check('укол в пустоту',!got.length&&!G.stop&&!G.kx&&!G.ky&&!G.shake);
clear();wield('sword');foe('flesh',869);foe('flesh',873);press('light');
check('один импульс для двух целей',waitFor(()=>got.length>=2,20)&&!got[0].modest&&got[1].modest&&got[1].volume<got[0].volume);
clear();G.calm=true;wield('sword');foe('armor',873);press('light');
check('щадящий режим',waitFor(()=>got.length,25)&&G.stop>0&&!G.kx&&!G.ky&&!G.zoom&&!G.jit);
// Все сильные удары, в том числе с полным зарядом.
G.calm=false;
for(const id of QUIVER){
 for(const kind of ['flesh','armor','shield']){
  let prev;
  for(const full of [false,true]){
    clear();wield(id);
    const f=foe(kind,835+(arm().ranged?129:Math.min(47,ATK.smash.reach-3)));
    heroPose();I.press('heavy');testStep(full?Math.ceil(((ATK.smash.wind||.28)+.8)*60):1);I.release('heavy');
    if(!waitFor(()=>got.length,120))throw Error(id+' / '+kind+' не достиг цели '+full+' '+P.state+' '+P.x+' '+f.x);
    const q=got[0];
    console.log(full?'full':'heavy',id,kind,q.id,q.r,q.material,Math.round(q.force*100),Math.round(q.pause*1000),Math.round(q.drag*1000));
    if(q.id!==id||q.f!==f||!Number.isFinite(q.x+q.y+q.cut+q.force+q.drag+q.pause))throw Error('неверный контакт '+id);
    if(!q.shot&&q.pause<=0)throw Error('пустой контакт '+id);
    if(q.material==='shield'&&f.hp!==f.hpMax)throw Error('урон при блоке '+id);
    if(prev&&q.element===prev.element&&q.material===prev.material&&q.force+.001<prev.force)throw Error('заряд ослабил удар '+id);
    if(arm().ranged&&(!q.shot||q.drag!==0||q.pause>0))throw Error('стрельба задержала руки '+id);
    if(prev&&!q.shot&&q.heavy&&q.material===prev.material&&q.pause<=prev.pause)throw Error('не чувствуется заряд '+id);
    prev=q;
  }
 }
}
check('Все сильные удары и полные заряды прошли',true);
