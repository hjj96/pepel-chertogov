'use strict';
/* Ворота объявляют выход до того, как боец поставит ногу на настил.
   Внутри калитки рисуется тот же противник, что затем вступит в бой. */
function cupInit(s){
  s.cup={latch:0,shut:0,open:[0,0],chime:0,sign:0,knock:0,test:0,glint:0,
    chant:0,mood:0,signal:0};
  s.cheer=0;
}
function cupHold(s,x){
  const c=COPPER;
  if(!s.battle?.active||!s.battle.inside)return x;
  return clamp(x,c.stops[0]+14,c.stops[1]-14);
}
function cupArenaPrompt(s){
  const b=s.battle;
  if(b?.active){
    if(b.rest&&b.n>0&&b.next>.4&&b.next<5.55)
      return {s:'Передышка · выбор',x:P.x,run:()=>cupBreak(b)};
    return null;
  }
  if(P.y>39)return cupUnderside(s);
  if(northNear(COPPER.horn,8,24))return {s:'Трубить в рог',x:COPPER.horn,run:northHorn};
  if(northNear(COPPER.bell,0,20))return {s:'Ударить в гонг',x:COPPER.bell,run:()=>{
    if(s.cup.chime<.04){cupChime(s);northTell('Ударь по меди клинком. Гул оглушит тех, кто рядом. Один раз за волну.');}
  }};
  return null;
}
function cupBreak(b){
  if(!b.active||!b.rest)return;
  const name=NORTH_WAVES[b.n][0];
  sagaOpen('ring-trial',[
    el('h2','','Передышка'),
    sagaNode('north-talk','Впереди «'+name+'». Можно закончить бой и оставить себе добытое.'),
    sagaNode('north-status','Волн пройдено · '+b.n+' из '+b.limit+'    Без раны · '+b.clear),
    sagaBtn('Продолжить',()=>{sagaClose();b.next=.22;},'main'),
    sagaBtn('Уйти с добычей',()=>{
      sagaClose();b.active=false;b.retired=true;G.banner=null;AU.music('calm');
      northTell('Судья записал твой счёт. Рог позовёт к первому бою.');saveGame();
    })
  ]);
}
function cupBegin(limit){
  const s=northR();
  if(s.id!=='ring'||s.battle?.active)return;
  s.battle={active:true,limit,n:0,slain:0,total:0,clock:0,next:1.55,rest:true,spawn:0,count:0,
    clean:true,clear:0,hp:P.hp,inside:false,side:1,entry:null};
  s.legendT=0;s.cup.chime=0;s.cup.shut=0;
  AU.music('boss');P.inv=2.2;
  cupCall(s,s.battle);
  northBanner('МЕДНЫЙ КРУГ',1.96);
}
function cupNext(b){
  b.n++;b.rest=false;b.count=0;b.hp=P.hp;b.clean=true;b.spawn=0;b.gong=false;
  b.set=NORTH_WAVES[b.n-1][1].split(' ');b.order=[];
  northBanner(NORTH_WAVES[b.n-1][0].toUpperCase(),1.72);
}
function cupQueue(s,b,live){
  const i=b.count,kind=b.set[i],c=COPPER;
  const score=j=>{
    const d=Math.abs(P.x-c.doors[j]);
    const busy=live.filter(f=>Math.abs(f.x-c.doors[j])<39).length;
    return (d<108?-20:0)+(j===b.side?2:0)-busy*4+(d>478?-1:0);
  };
  const j=score(0)>score(1)?0:1,x=c.doors[j];
  const opts={waveUnit:true,face:Math.sign(P.x-x)||-1,sight:740,aware:true,noLoot:false,
    lo:c.stops[0]+14,hi:c.stops[1]-14};
  if(kind==='white')opts.look='white';
  const last=b.n===9&&kind==='troll';
  if(last)Object.assign(opts,{title:'Страж арены',hpMax:575,souls:610});
  const f=sagaFoe(kind,x,opts);
  f.home=x;f.cool=.49+(i%3)*.153;f.morale=1;f.bar=1;
  if(kind==='bones')f.birth=(b.n+i)%3;
  const span=last?1.67:kind==='wolf'||kind==='white'||kind==='spider'?.85:1.11;
  b.entry={i,x,j,f,t:0,span,kind};b.side=1-j;
  b.spawn=0;f.face=j?-1:1;
  b.order.push([x,kind]);
  snd('chain',x,.68);
}
function cupRelease(s,b,e){
  const {f,x,j,kind}=e,c=COPPER;
  f.t=0;f.face=Math.sign(P.x-x)||-1;
  f.vx=f.face*(kind==='wolf'||kind==='white'?87:39);
  if(kind==='bones')f.rise(x,.08,'earth');
  else if(f.melee&&!f.school){f.set('chase');f.aware=true;}
  if(Math.abs(x-P.x)<70)f.cool=Math.max(f.cool,.83);
  if(f.huge&&b.n===9){f.mini=true;f.shownBar=()=>!f.dead&&f.dist()<287;}
  f.lo=c.stops[0]+14;f.hi=c.stops[1]-14;
  G.foes.push(f);
  FX.dust(x,6,9,38);b.total++;b.count++;
  b.entry=null;b.spawn=[.71,.56,.63,.77][(b.n+e.i)%4];
  s.cup.open[j]=1;
}
function cupStep(s,dt){
  const a=s.cup,b=s.battle;
  if(!a)return;
  if(P.y>108&&!G.taken.cupBelow){G.taken.cupBelow=1;saveGame();}
  s.cheer=Math.max(0,s.cheer-dt);
  // Жесты продолжаются и на границе волн. Меняется темп, фаза
  // остаётся общей для двух рядов, даже пока они за краем кадра.
  const call=b?.active&&b.rest?1:0,urge=s.cheer>0||call ? 1 : b?.active ? .5 : 0;
  a.mood+=clamp(urge-a.mood,-dt*2,dt*3);
  a.signal+=clamp(call-a.signal,-dt*3,dt*4);
  if(!G.calm)a.chant=(a.chant+dt*(1.75+6.55*a.mood))%TAU;
  a.chime=Math.max(0,a.chime-dt);a.sign=Math.max(0,a.sign-dt);
  if(b?.active&&!b.inside&&P.x>=288){
    b.inside=true;snd('chain',P.x,.92);
  }
  const last=a.shut;
  a.shut=clamp(a.shut+(b?.active&&b.inside?1:-1)*dt*1.95,0,1);
  if(a.shut===1&&last<1){snd('slam',P.x,.59);shake(2.4);FX.dust(COPPER.stops[0],3,7,48);}
  if(last>0&&a.shut===0)snd('chain',P.x,.61);
  for(let j=0;j<2;j++){
    const u=a.open[j],e=b?.active&&b.entry;
    if(e&&e.j===j)a.open[j]=Math.max(u,smooth(e.t/e.span*1.62));
    else a.open[j]=Math.max(0,u-dt*1.91);
    if(u>0&&a.open[j]===0){
      const x=COPPER.doors[j];
      snd('clang',x,.66);FX.dust(x,1,6,47);
    }
  }
  if(!b?.active||!b.inside)return;
  for(const f of G.foes)if(!f.dead){
    f.x=clamp(f.x,COPPER.stops[0]+13,COPPER.stops[1]-13);
    f.lo=COPPER.stops[0]+13;f.hi=COPPER.stops[1]-13;
    if(f.state==='back'||f.state==='idle'){f.aware=true;f.set('chase');}
  }
}
function cupChime(s){
  const a=s.cup;a.chime=.91;
  const x=COPPER.bell,y=-22;
  snd('cupGong',x,.94);snd('clash',x,.44);shake(2.8);
  FX.ring(x,y,132,'#ffb541',.39,.5);lamp(x,y,136,'#ffbd55',.42);
  FX.sparks(x,y,P.face,12);
}
function cupHit(s,x0,x1,y0,y1){
  const x=COPPER.bell,b=s.battle,a=s.cup;
  if(x0>x+16||x1<x-16||y0>-6||y1<-41||a.chime>0)return 0;
  if(b?.active&&(b.rest||b.gong))return 0;
  cupChime(s);
  if(!b?.active){
    northTell('Гул сбивает с ног. Во время боя гонг звенит один раз за волну.');
    return 1;
  }
  s.cheer=1.7;b.gong=true;
  for(const f of G.foes){
    if(f.dead||Math.abs(x-f.x)>138||f.state==='rise'||f.state==='stun')continue;
    if(f.school)f.release();
    if(f.huge||f.heap)f.hurt({w:1.75,heavy:true,poise:36,dmg:12,dir:Math.sign(f.x-x)||1});
    else if(f.parried){
      f.face=Math.sign(x-f.x)||f.face;f.parried('md');f.stunDur=1.32;
    }
  }
  return 1;
}
function cupWave(s,b,dt){
  if(!b.inside)return;
  b.clock+=dt;b.next-=dt;
  if(b.rest){if(b.next<=0&&P.state!=='stroll')cupNext(b);return;}
  if(P.hp<b.hp)b.clean=false;b.hp=P.hp;
  const live=G.foes.filter(f=>!f.dead&&!f.gone);
  b.spawn-=dt;
  if(b.entry){
    const e=b.entry,f=e.f;
    f.vx=f.face*(f.melee?45:24);f.ph=e.t*10;f.t=e.t*.76;
    if((e.t+=dt)>=e.span)cupRelease(s,b,e);
    return;
  }
  if(b.count<b.set.length&&live.length<4&&b.spawn<=0){
    cupQueue(s,b,live);
  }else if(!live.length&&b.count>=b.set.length){
    // Стрелы и отложенные заклятия не летят в спину между выходами.
    s.bones.length=s.bolts.length=s.marks.length=G.waves.length=0;s.dark=0;
    G.shots=G.shots.filter(q=>q.back||q.stuck||!q.src?.dead);
    G.hurls=G.hurls.filter(q=>q.back||!q.src?.dead);G.patches=G.patches.filter(q=>!q.foul);
    s.cheer=3.35;snd('cupCheer',P.x,b.clean?.83:.44);
    if(b.clean){b.clear++;G.taken.cleanRing=1;gain('embers',65+b.n*15);}
    G.taken.ringBest=Math.max(b.n,G.taken.ringBest||0);
    if(b.n===b.limit){northBattleEnd(b);return;}
    b.rest=true;b.next=6.1;
    P.hp=P.chip=Math.min(P.hp+maxHp()*.22,maxHp());P.st=maxSt();
    if(b.n%3===0)P.flasks=Math.min(flaskMax(),P.flasks+1);
    FX.ring(P.x,P.y-19,32,'#d7e9ae',.36);snd('heal',P.x,.56);
    northBanner(b.clean?'ЧИСТАЯ ВОЛНА':'ПЕРЕДЫШКА',1.46);saveGame();
  }
}
// Медь тянется после удара. Рёв на трибунах складывается из трёх
// дальних голосов и нескольких ладоней у самых перил.
SFX.cupGong=(v,p,a)=>{
  for(const [f,d,w] of [[104,2.4,.51],[149,2,.41],[201,1.88,.29],[319,1.73,.19],[528,1.12,.08],[845,.93,.12]]){
    a.o({w:'sine',f:f*.98,f2:f,ft:.17,d,a:.01,v:w*v,pan:p,echo:.46});
    a.o({w:'sine',f:f+.86,f2:f+1.24,ft:.24,d:d*.89,a:.044,v:w*.26*v,pan:p,echo:.23});
  }
};
SFX.cupCheer=(v,p,a)=>{
  for(const [f,d,j] of [[281,1.55,-.56],[419,1.44,.42],[856,1.25,0]])
    a.n({type:'bandpass',f,f2:f*1.41,ft:.33,q:1.75,d,a:.146,v:.13*v,pan:j,echo:.42});
  for(let i=0;i<11;i++)a.n({type:'highpass',f:844,d:.055,a:.006,dl:.09+i*.084+hash2(i,142,15)*.055,
    v:.058*v,pan:Math.sin(i*2.7)*.75,echo:.1});
};
/* Левый камень растёт вместе с жизнью. Счётчик допускается в верхнем
   ряду только когда остаётся зазор и у камня, и у кошеля. */
function cupMeterBox(w,b){
  const was=HS.S,low=(HS.low||40)+(G.shelf||0)+6;
  const left=(was?.w??w)+13;
  const right=w-28-(V.padR||0)-textWidth(String(Math.max(rn(G.shown),G.embers,999)));
  const text=!b.n?'К воротам':b.rest?'Передышка  '+Math.ceil(b.next):'Волна '+b.n+' / '+b.limit;
  const full=b.n&&!b.rest?text+'   ·   Павших '+b.slain:text;
  const len=msg=>textWidth(msg)+16;
  let m=full,x,y;
  const boss=G.foes.some(f=>f.mini&&!f.dead&&f.shownBar?.());
  const top=V.land&&!G.cards.length&&right-left>=len(text);
  if(top){
    if(right-left<len(full))m=text;
    x=rn(clamp((w-len(m))*.5,left,right-len(m)));y=9;
  }else{
    if(G.cards.length||full!==text&&(w<=330||V.touch))m=text;
    x=rn((w-len(m))*.5);
    y=Math.max(low,V.land?44:65);
    if(!V.land&&boss)y=Math.max(y,HS.low+(G.shelf?28:14)+LORDH+6);
  }
  return {x,y,m,k:len(m),top,right,left,low};
}
function cupScore(w,b){
  const {x,y,m,k}=cupMeterBox(w,b);
  plaque(x,y,k,17,'bronze');drawText(g,m,rn(x+k*.5),y+4,hex('#ffd985'),.5);
  const e=b.entry;
  if(e){
    const u=e.x-V.ex;
    if(u<13||u>w-13){
      const d=u<13?-1:1,px=d<0?10:w-11,py=Math.max(y+26,rn(V.gy*.66));
      const l=G.calm?1:.52+.42*Math.cos(e.t*9);
      g.globalAlpha=l;
      for(let i=0;i<2;i++){
        const a=px-d*7*i;
        northLine(a-3*d,py-4,a+d,py,'#f8af57',2);northLine(a-3*d,py+4,a+d,py,'#f8af57',2);
      }
      g.globalAlpha=1;
    }
  }
}

// Рог стоит на козлах. Рыцарь подходит к мундштуку и прижимает
// ладонью тяжёлое ребро. От первого звука и до ворот ход открыт.
{
  // Передняя нога под мундштуком. Присесть, оставляя голову
  // у самого края, ближней рукой подпереть рог снизу.
  const horn={ln:4,hy:3.3,hx:-1.5,hdx:-.3,hdy:.3,nod:-4,ax:10.4,ay:2,ab:5,
    bx:16,by:-1,bb:5,f1x:8,f2x:-7};
  ANIM.copperHorn=[[0,P_EASE],K(.22,horn,easeOut),K(.56,{...horn,ln:4.3,nod:-6}),K(.78,P_EASE)];
  ANIM.copperHorn.free=true;
}
function cupCall(s,b){
  const u=COPPER.horn;
  const here=()=>northR()===s&&s.battle===b&&b.active&&P.state==='cast'&&P.act==='copperHorn';
  strollTo(u-28,()=>{
    pSet('cast');P.act='copperHorn';P.face=1;
    later(.20,()=>{
      if(!here())return;
      snd('horn',u,.66);snd('rumble');s.cup.sign=1.38;
      for(let j=0;j<2;j++)later(.23*j,()=>{
        if(northR()===s&&b.active)FX.ring(u+16,-56,31+12*j,'#ffb341',.48,.5);
      });
    });
    later(.78,()=>{
      if(!here())return;
      const arrive=()=>{pSet('move');P.face=1;};
      strollTo(307,()=>P.x<300?strollTo(307,arrive):arrive());
    });
  });
}
function cupBow(s,done,after,clue){
  const x=COPPER.wreath;
  if(!G.taken.cleanRing&&!done){northTell(clue);return;}
  const d=P.x>x?-1:1;
  strollTo(x-25*d,()=>{
    pSet('cast');P.act='heroBow';P.face=d;
    const here=()=>northR()===s&&P.state==='cast'&&P.act==='heroBow';
    later(.3,()=>{
      if(!here())return;
      s.cheer=3.7;snd('cupCheer',x,.92);
      for(let i=0;i<36;i++){
        const side=i%2?1:-1;
        part(x+side*(45+hash2(i,5,8)*49),-60-i%5*5,-side*(36+hash2(i,5,6)*17),-23-i%9,
          2+i%8*.12,hex(i%3?'#dda74f':'#e85536'),{g:54,leaf:true,floor:false});
      }
    });
    later(.59,()=>{
      if(!here())return;
      if(done)northTell(after);else northStory('ring');
    });
    later(1.51,()=>{if(here()){P.ease=1;pSet('move');}});
  });
}
