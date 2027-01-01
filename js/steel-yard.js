'use strict';
// Двор доступен по ?practice=sword (ключ оружия). У него нет своей
// таблицы урона или управления. Берём бойцов с дороги и меняем только
// их решение атаковать. Возврат в меню перезагружает обычную игру.
function steelYard(id, material) {
  const box=document.createElement('section');
  box.id='steel-yard';
  box.setAttribute('aria-label','Оружейный двор');
  const menu=(name,caption,entries,value)=>{
    const el=document.createElement('select');
    el.id=name;el.setAttribute('aria-label',caption);
    for(const [key,label] of entries){
      const o=document.createElement('option');
      o.textContent=label;o.value=key;el.append(o);
      if(key===value)o.selected=true;
    }
    el.onchange=()=>{el.blur();reset();};
    el.onpointerdown=()=>{I.clear();AU.init();};
    box.append(el);return el;
  };
  const names=QUIVER.map(k=>[k,ARMS[k].name]);
  names.push(['crossbow','Самострел']);
  const weapon=menu('yard-weapon','Оружие',names,id);
  const target=menu('yard-target','Цель',[['flesh','Плоть'],['armor','Броня'],['shield','Щит']],material);
  const again=document.createElement('button');
  again.textContent='Заново';
  again.onclick=()=>{again.blur();AU.init();reset();};
  box.append(again);
  const hint=document.createElement('small');box.append(hint);
  $('stage').append(box);
  const startX=835;
  const yard=G.practice={box,reset,next(){
    weapon.selectedIndex=(weapon.selectedIndex+1)%weapon.options.length;reset();
  }};
  G.fall=null;apply(null);spawnFoes();G.god=true;
  G.taken.jump=G.taken.parry=G.taken.art=1;
  G.props=G.props.filter(p=>p.x<680||p.x>1100);
  $('b-menu').onclick=()=>location.assign(location.pathname);
  function reset(){
    I.clear();I.t1=-9;
    pSet('move');hookOff();boltOff();clearScene();
    timers.length=XB.fly.length=XB.pins.length=0;
    Object.assign(XB,{n:XBN,k:0,t:9,lock:0,pend:null,T:null,up:0,pull:1});
    Object.assign(SAW,{form:0,k:0,to:0,v:0,spin:0,wet:0,due:null});
    Object.assign(G,{fx:[],foes:[],cards:[],banner:null,hint:null,jit:null,stop:0,slow:0,
      kx:0,ky:0,shake:0,zoom:0,offer:null,ghosts:[]});
    const bow=weapon.value==='crossbow',id=bow?'sword':weapon.value;
    BAG.on.shield=bow?'crossbow':BARE.shield;
    BAG.arms=[id];wield(id);atFire(0);
    Object.assign(P,{x:startX,safe:startX,y:ground(startX),face:1,lock:null,from:null,shown:null,
      fk:null,steelGrip:null,burn:0,coat:null,keen:0,warm:0,charge:0,might:1,rollT:9,ranT:9,guarded:9});
    P.safeY=P.y;G.cam.x=camAt(startX);G.cam.h=P.camH=heightAt(startX);
    const kind=target.value,Target={flesh:Berserk,armor:Draugr,shield:Huscarl}[kind];
    const x=startX+(bow||arm().ranged?129:Math.min(49,ATK.atk1.reach-3));
    const f=yard.foe=new Target(x,{helm:kind==='armor',hpMax:720,poiseMax:90,staMax:160,souls:0});
    f.aware=true;f.under=false;f.face=-1;f.set('idle');
    f.update=function(dt){
      this.base(dt);
      if(this.dead||this.limp(dt))return;
      this.face=this.toP();
      const dx=x-this.x;
      if(Math.abs(dx)>2){
        if(this.state!=='chase')this.set('chase');
        this.vx=clamp(dx*6,-68,68);
      }else{
        if(this.state!=='idle')this.set('idle');
        this.vx*=.77;
      }
    };
    G.foes=[f];yard.replace=0;
    hint.textContent=bow?'L  ·  Выстрел':'J  ·  Удар     K  ·  Сильный     Удерживай K для заряда';
    box.classList.toggle('touch',V.touch);
  }
  reset();setMode('play');
}
function steelDrill(dt){
  const q=G.practice,f=q.foe;
  if(f.dead||f.gone||f.bareArm)q.replace+=dt;
  if((q.replace>1.55&&P.state==='move')||P.x<650||P.x>1090||P.state==='die')q.reset();
}
