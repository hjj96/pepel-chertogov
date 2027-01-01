check('по ссылке в оружейный двор',G.practice&&G.mode==='play'&&BAG.arm==='maul'&&G.foes[0].guarding());
const old1=localStorage.getItem(KEY),old2=localStorage.getItem(ROAM_KEY);
const w=$('yard-weapon'),m=$('yard-target'),box=$('steel-yard'),contacts=[],strike=steelImpact;
steelImpact=function(f,r,o){
  const q=strike(f,r,o);
  if(q)contacts.push(q);
  return q;
};
check('полный выбор',w.options.length===QUIVER.length+1&&m.options.length===3&&m.value==='shield'&&w.value==='maul');
const swap=(menu,id)=>{menu.value=id;menu.onchange();contacts.length=0;testStep(2);};
for(const id of [...QUIVER,'crossbow']){
 swap(w,id);
 for(const material of ['armor','flesh','shield']){
  swap(m,material);
  const f=G.foes[0];f.draw();heroPose();
  const a=id==='crossbow'?'block':'light';
  press(a);
  if(!waitFor(()=>contacts.length,90))throw Error('промах '+id+' / '+material+' '+P.state+' '+f.state);
  const q=contacts[0],pass=material==='shield'&&(ATK.atk1.breaks||ATK.atk1.over);
  if(q.id!==id||q.material!==(pass?'armor':material))throw Error('касание '+id+' / '+material+' '+q.id+' / '+q.material);
  testStep(3);heroPose();
  if(q.material==='shield'&&!q.shot&&P.tip){
    const dx=Math.abs(P.wx(P.tip[0])-q.x);
    console.log(id,dx);
    if(dx>7)throw Error('лезвие за щитом '+id+' '+dx);
    // В обратной фазе укола древко не должно снова пересечь круг.
    if(['spear','harpoon','bolt'].includes(id)){
      for(let j=0;j<13;j++){
        testStep();heroPose();f.draw();
        if(!P.tip||!P.steelGrip||P.state!=='atk1')break;
        const x=P.wx(P.tip[0]),y=P.wy(P.tip[1]);
        if(x>q.x+6&&Math.abs(q.y-y)<14)throw Error('повторное пересечение щита '+id+' '+j);
      }
    }
  }
  if(__details&&['sword','spear','axe','crossbow'].includes(id))stillShot('yard-'+id+'-'+material);
 }
}
check('отработали все цели',true);
swap(w,'sword');press('arm');testStep(3);
check('следующее оружие',BAG.arm===w.value&&BAG.arm==='spear');
swap(w,'maul');press('heavy');testStep(75);box.querySelector('button').click();
check('заново',P.state==='move'&&G.foes[0].guarding()&&G.foes[0].hp===G.foes[0].hpMax);
G.foes[0].bareArm=true;testStep(113);
check('щит восстановился',G.foes[0].guarding());
openBag();openAtlas();check('двор изолирован',G.mode==='play');
pauseGame(true);saveIfPlaying();
check('пауза и защита записи',box.hidden&&$('b-world').hidden&&$('b-reset').hidden&&localStorage.getItem(KEY)===old1&&localStorage.getItem(ROAM_KEY)===old2);
pauseGame(false);testStep(30);
check('возврат',!box.hidden&&G.mode==='play'&&!G.prompt);
