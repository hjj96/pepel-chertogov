'use strict';
/* Действия на дороге, не входящие в арсенал героя. */
const sagaMoonLeft=()=>LAND.id==='twins'&&((northR()?.day||0)%18>=9);
function northBanner(s,dur=2.8,c='area'){
  if(P.state==='die')return;
  const a=s.split(' '),j=Math.ceil(a.length/2);
  G.banner={s,c,t:0,dur,short:s.length>15&&a.length>1?[a.slice(0,j).join(' '),a.slice(j).join(' ')]:undefined};
}
function northTell(s,t=4.5){
  const q=northR();
  if(!q||P.state==='die')return;
  q.legend=s;q.legendT=t;
}
function northWhisper(x,s){snd('glint',x,.57);FX.text(x,P.y-61,s,C.gold[2]);}
const northNear=(x,h,r=22)=>Math.abs(P.x-x)<r && level(h?-h:ground(x),18);
function northPrizes(id) {
  const s=LAND.id===id?northR():null;
  if(s?.prizes)return s.prizes;
  const items=(NORTH[id]?.prizes||[]).map(([x,k,h],i)=>({key:'find-'+id+'-'+i,k,x,h}));
  if(s)s.prizes=items;
  return items;
}
const NORTH_LOOT={ore:'Поднять руду',relic:'Поднять дар',key:'Взять ключ',prisoner:'Открыть камеру',captive:'Разрезать кокон',shard1:'Взять обломок',shard2:'Взять обломок',shard3:'Взять обломок'};
function northPick(o){
  const {x,k,key}=o,T=G.taken;
  if(T[key])return;
  if(k==='prisoner'&&!T.rustKeys){northTell('У каждого караула свой ключ. Поищи у решёток.');snd('no');return;}
  T[key]=1;
  let say='';
  switch(k){
    case 'ore':T.ironOre=northOre()+1;say='Руда · '+T.ironOre;break;
    case 'key':T.rustKeys=(T.rustKeys||0)+1;say='Ключи · '+T.rustKeys;break;
    case 'relic':T.offerings=northRelics()+1;say='Дар ворону · '+T.offerings;break;
    case 'prisoner':T.rustKeys--;T.freed=(T.freed||0)+1;say=gaolRelease(o);break;
    case 'captive':T.silkSaved=(T.silkSaved||0)+1;say=silkRescue(o);break;
    default:
      T[k]=1;
      const n=[1,2,3].filter(i=>T['shard'+i]).length;
      say='Обломки Рассвета · '+n+'/3';
      if(n===3){gain('dawn');northBanner('РАССВЕТ ВОЗВРАЩЁН',4,'win');}
  }
  if(k==='captive'||k==='prisoner')snd('chest');
  northWhisper(x,say);FX.embers(x,P.y-20,14,60);saveGame();
}
function northTakeSteel(){
  if(!G.taken.inCell)return;
  P.L={...P.L,weapon:'bareHand',shield:null,off:null};
}
function northCell(){
  const s=northR();
  P.x=G.taken.cellOpen?754:G.taken.cellPin?729:560;P.y=-GAOL.D;P.safe=P.x;P.safeY=P.y;P.face=1;
  P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();P.vx=P.vy=P.lag=0;
  P.air=false;P.skip=P.spiked=null;P.inv=3;G.inBoss=false;
  clearEl(P);pSet('move');northTakeSteel();
  G.cam.x=camAt(P.x);G.cam.h=P.camH=GAOL.D;
  s.water=0;
  gaolAwake(s);
}
function sagaRescue(){
  if(LAND.id!=='prison'||!G.inBoss||G.taken.jailed||G.trans||G.bossDead)return false;
  G.taken.jailed=G.taken.inCell=1;G.deaths++;G.mercy=Math.min(6,G.mercy+1);
  P.inv=8;P.hp=1;P.vx=P.vy=0;P.air=false;pSet('cast');
  snd('dead');G.inBoss=false;G.lastFire=northFires('prison')[1].i;G.fires[G.lastFire]=true;
  trans(()=>{spawnFoes();northCell();AU.music('calm');saveGame();},null,.75);
  return true;
}
function northFall(p){
  if(P.state==='die')return;
  if(LAND.id==='isles'&&swiftCatch(p))return;
  const s=northR(),k=p.lava?.41:s.id==='isles'?.26:.3,d=P.x<(p.x0+p.x1)*.5?1:-1;
  const sx=p.lava&&s.bank!=null&&Math.abs(P.x-s.bank)<148?s.bank:P.safe!=null&&!inPit(P.safe)?P.safe:brink(P.x,24);
  P.vx=P.vy=P.lag=0;P.air=false;P.skip=null;P.left=null;P.spiked=null;
  snd(p.lava?'flame':s.id==='delta'?'splash':'fall');kick(0,6);shake(3);
  if(!G.god)wound(rn(maxHp()*k));
  G.redness=.55;
  if(P.hp<=0){P.x=sx;P.y=ground(sx);killPlayer(d);return;}
  P.inv=2;P.x=brink(sx,21);P.y=ground(P.x);P.face=d;
  pSet('land');P.hard=true;
  FX.ring(P.x,P.y-16,30,p.lava?'#fe813b':'#9bc7ce',.37);buzz('fall');
  if(!s.fell){s.fell=1;northTell(p.lava?'Удерживай сильный удар с Зимним клыком у берега.':'На кромке остановись. Прыгай вперёд, когда под ногами посыплется камень.');}
}
function northRamp(x){
  if(LAND.id!=='forge')return;
  for(const p of PITS){
    if(x<p.x0-25||x>p.x1+25||p.cold>8)continue;
    p.cold=9;p.ice=true;
    const a=FLOES.find(q=>q.p===p);
    if(a){a.t=0;a.mended=true;}
    else FLOES.push({p,t:0,from:clamp(x,p.x0,p.x1),...floeArt(p)});
    p.fog=1.27;
    if(p.grate)slagSettle(p);
    snd('iceBrk',x);
    if(!p.tempered&&!northR().once.walkIce){
      northR().once.walkIce=true;
      northTell('На девятом ударе сердца лёд растает. Ещё одна волна вернёт ему крепость.',4);
    }
  }
}
function northSmelt(){
  for(const p of PITS){
    const edge=clamp(P.x,p.x0,p.x1),d=(edge-P.x)*P.face;
    if((d>0&&d<130||d===0&&p.ice)&&!walled(P.x,edge,P.y)&&Math.abs(P.y-ground(P.x))<45)northRamp(edge);
  }
}
function northCutWeb(q,fire){
  if(q.cut)return;q.cut=true;
  const col=fire?C.ember:NORTH_BONE;
  for(let i=0;i<13;i++)part(q.x,q.y-rnd(9,65),rnd(-32,32),rnd(-57,8),rnd(.4,.96),pick(col),{g:83});
  if(fire)lamp(q.x,q.y-18,62,'#ffb251',.6);
  snd(fire?'flame':'crumble',q.x,.47);
}
function sagaSmite(x0,x1,y1,w,o,y0,dir,seen){
  const s=northR();if(!s)return 0;
  let n=0;
  if(s.id==='harvest')ryeMow(s,x0,x1,y0,y1,dir,o);
  if(o.foe)return n;
  if(s.id==='refuge'&&!o.soft)n+=courtCut(s,x0,x1,y0,y1);
  if(s.id==='prison'&&!o.soft)n+=gaolSmite(s,x0,x1,y0,y1,dir);
  if(s.id==='mine2'&&!o.soft)n+=pitCut(s,x0,x1,y0,y1,w,o,dir,seen);
  if(s.id==='bone'&&!o.soft)n+=naveCut(s,x0,x1,y0,y1);
  if(s.id==='barrows'&&!o.soft)n+=yardHit(s,x0,x1,y0,y1,dir);
  if(s.id==='forge'&&!o.soft)n+=slagSmite(s,x0,x1,y0,y1,w,o);
  if(s.id==='ring'&&!o.soft)n+=cupHit(s,x0,x1,y0,y1);
  if(s.id==='throne'&&!o.soft)n+=watchSmite(s,x0,x1,y0,y1);
  northStorySword(x0,x1,y0,y1,w,o);
  if(!o.soft)n+=duelCut(x0,x1,y0,y1,o,seen);
  for(const h of s.bones){
    // Выпадающий череп можно снять вторым взмахом прямо с дуги.
    if(h.broken||h.drop&&h.t<.12)continue;
    const [x,y]=skullFlight(h);
    if(x<x0-7||x>x1+7||y1<y-17||y0>y+2)continue;
    h.broken=true;h.smashed=true;n++;FX.stone(x,y-5,7,70);snd('crunch',x,.7);northCoin(8);
    if(h.crewName)graveRemember(h,x,y-8);
  }
  if(!o.soft){
    if(s.id==='web')n+=silkSmite(s,x0,x1,y0,y1,o);
    else for(const q of s.webs)if(!q.cut&&q.x>=x0-7&&q.x<=x1+7&&q.y>y0&&q.y-75<y1){
      northCutWeb(q,P.burn>0||o.blast||o.burns||arm().hot||northBless()==='fire');n++;
    }
  }
  if(s.id==='pass'&&!o.soft)n+=passSmite(s,x0,x1,y0,y1,w,o);
  return n;
}
function sagaPrompt(){
  const s=northR(),T=G.taken,id=LAND.id;
  if(!s||P.air||G.trans)return null;
  if(T.inCell&&id==='prison')return gaolCellPrompt(s);
  if(!G.inBoss){
    if(id==='wild'){const q=wildPrompt(s);if(q)return q;}
    if(id==='web'){const q=silkPrompt(s);if(q)return q;}
    if(id==='inn'){const q=innPrompt(s);if(q)return q;}
    if(id==='harvest'){const q=ryePrompt(s);if(q)return q;}
    if(id==='bone'&&northNear(92,NAVE.C,20)&&!T['tale-bone'])return northStoryPrompt(s);
    if(id==='prison'&&northNear(GAOL_REGISTER,GAOL.D,13))return {s:'Прочесть имена на замках',x:GAOL_REGISTER,run:gaolRegister};
    if(id==='burrow'){const q=larderPrompt(s);if(q)return q;}
    if(id==='pass'){const q=passPrompt(s);if(q)return q;}
    if(id==='isles'){const q=swiftPrompt(s);if(q)return q;}
    if(id==='storm'){const q=wirePrompt(s);if(q)return q;}
    if(id==='forge'){const q=slagPrompt(s);if(q)return q;}
    if(id==='throne'){const q=watchPrompt(s);if(q)return q;}
    const person=refugePrompt();if(person)return person;
    for(const o of northPrizes(id))if(!T[o.key]&&northNear(o.x,o.h,18))return {s:o.k==='prisoner'?'Освободить · '+s.cells.find(c=>c.key===o.key).name:NORTH_LOOT[o.k],x:o.x,run:()=>northPick(o)};
  }
  if(id==='ring'){const q=cupArenaPrompt(s);if(q)return q;}
  if(id==='bone'){const q=navePrompt(s);if(q)return q;}
  if(id==='prison'){const q=gaolPrompt(s);if(q)return q;}
  if(id==='mine2'){const q=pitPrompt(s);if(q)return q;}
  if(id==='throne'&&!G.inBoss&&G.bossDead&&northNear(2690,0,85))return {s:'Судьба Чертога',x:2690,run:northEnding};
  if(id==='barrows'&&!G.inBoss)for(const x of YARD_BELLS)if(northNear(x,0,21))return {s:'Ударить в колокол',x,run:()=>yardBell(s,x,1)};
  return northStoryPrompt(s);
}


function sagaUpdate(dt){
  const s=northR(), id=LAND.id, t=G.taken, x=P.x;
  if(!s||G.trans||P.state==='die')return;
  if(id==='refuge'){courtStep(dt);tumiChime(s,dt);}
  if(id==='inn'||id==='barrows'||id==='isles'||id==='storm'||id==='ford')fireWax.step(dt);
  northStoryStep(s,dt);
  s.time+=dt;
  if(!G.banner&&!G.tip&&!G.lesson&&!(V.touch&&G.cards.length))s.legendT-=dt;
  s.charged-=dt;
  if(!s.once.visit){
    s.once.visit=true;t['been-'+id]=1;
    if(SAGA_ROUTE_SIGNS[id]&&!t['guide-'+id]&&!(id==='throne'&&G.bossDead)){
      t['guide-'+id]=1;northTell(SAGA_ROUTE_SIGNS[id],7.3);
    }
  }
  if(t.inCell&&id==='prison'){
    P.inv=2;gaolStep(s,dt,false);return;
  }
  if(s.snare>0){
    if(s.rope&&s.rope.dead){s.snare=0;s.rope=null;}
    s.snare-=dt*(P.state==='roll'||ATK[P.state]?3.3:1);
    if(s.rope&&!s.rope.dead&&!P.air)P.vx=clamp(s.rope.x-P.x,-95,95);
    else P.vx*=.68;
  }else s.rope=null;
  const df=dt*lullNow();
  northDropStep(s,df);northMagicStep(df);duelWorld(df);northBones(df);northBattleStep(df);
  if(P.state==='die')return;
  const fighting=G.inBoss,active=(!fighting&&P.state!=='enter'&&P.state!=='stroll'&&P.state!=='wake'&&P.state!=='rest');
  // Гасим конкретный полог. Другой Гаситель, сумерки чащи
  // и полумрак склепа сохраняют собственную плотность.
  const dawn=G.ft-s.firstLight<.43&&!G.inBoss&&!G.foes.some(f=>f.school==='dark'&&!f.dead&&f.aura>0&&Math.abs(f.x-x)<191);
  s.dark=Math.max(0,s.dark-dt*(dawn?3.9:.72));
  for(const f of G.foes)if(f.school==='dark'&&!f.dead&&f.aura>0&&Math.abs(f.x-x)<191)s.dark=Math.min(1,s.dark+dt*2);
  if(id==='inn')innStep(s,df,active);
  if(id==='harvest')ryeStep(s,df,active);
  if(id==='wild')wildStep(s,dt,active);
  if(id==='web'||id==='wild'){
    if(id==='web')silkStep(s,dt,active);
    else for(const q of s.webs)if(!q.cut&&Math.abs(q.x-x)<9&&Math.abs(P.y-q.y)<51){
      if(P.burn>0||northBless()==='fire'){northCutWeb(q,true);continue;}
      if(!q.rang){q.rang=true;snd('glint');s.snare=1.35;
        for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-x)<231)f.called?.();}
    }
    if(id==='web'&&fighting&&(t.silkSaved||0)>0&&(s.allyT-=dt)<0){
      s.allyT=6;
      const f=G.foes.find(q=>q.boss&&!q.dead);if(f)silkGateFire(f,t.silkSaved);
    }
  }
  if(id==='bone')naveStep(s,dt,active);
  if(id==='prison')gaolStep(s,dt,active);
  if(id==='mine2')pitStep(s,dt,active);
  if(id==='burrow')larderStep(s,dt,active);
  if(id==='pass')northCold(s,dt,active);
  if(id==='twins')twinsStep(s,df);
  if(id==='isles')swiftStep(s,dt);
  if(id==='storm')wireStep(s,df,active);
  if(id==='forge'){slagStep(s,dt,active);slagHeat(s,dt,active);}
  if(id==='throne'){watchStep(s,df);vigilStep(s,df);}
  if(id==='ford')fordStep(s,dt);
}
