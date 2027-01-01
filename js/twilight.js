'use strict';
/* Двое в одном круге. Право начать замах передаётся напарнику.
   Оценка берётся на момент касания цели, с учётом времени полёта.
   Брат и сестра успевают оба замахнуться, но не вынуждают одновременно
   прыгать и делать перекат. Часы не отнимают уже завоёванное добивание. */
const TWIN_BEAT=9,TWIN_TURN=1.1;
function twinsWake(){
  const s=northR();
  const pair=G.foes.filter(f=>f.dual&&!f.dead).sort((a,b)=>a.x-b.x);
  const day=northTaleDone('twins')?1:0;
  Object.assign(s,{pair,dialTurn:0,day:0,turn:day,track:day,turnT:0,readyTurn:0,wheel:0,
    skyfire:[],half:null,rewardAt:null,rewardTurn:null,cue:0,breath:.5,leader:day?'mani':'sol',shade:0});
  for(const [i,f] of pair.entries()){
    if(day)f.x=2*LAND.axis-f.home;
    f.cd=0;f.face=f.toP();f.beat=0;f.hot=0;f.sequence=0;f.flash=0;
    f.res.fire=i===0?.12:1.26;f.res.ice=i===0?1.26:.12;
    f.y=ground(f.x);
  }
  s.legendT=0;
}
function twinsAlive(s){return (s.pair||[]).filter(f=>!f.dead);}
function twinsOther(f){return northR().pair?.find(q=>q!==f&&!q.dead);}
function twinsLeft(f){
  return (f.saga==='mani')===!!(northR().turn%2);
}
function twinsLimit(f,x){
  // За отливом средней плиты остаётся полшага для двоих.
  const a=LAND.axis,left=twinsLeft(f),b=twinsOther(f);
  return northArenaX(!b?x:left?Math.min(x,a-27):Math.max(x,a+27),29);
}
function twinsDecide(f,dt){
  const s=northR(),hot=f.phase===2,d=f.dist(),b=twinsOther(f);
  f.cd-=dt;f.face=f.toP();f.y=ground(f.x);f.lift=0;
  const mine=hot||s.leader===f.saga;
  if(mine&&f.cd<=0&&s.breath<=0&&s.day<TWIN_BEAT-1.08&&
      (!b||!['wind','attack'].includes(b.state)||b.hit)){
    twinsPick(f);return;
  }
  // Перед разменом шаг назад освобождает круг. Дальний боец держится
  // под своей стелой, пока ближний не закончит выпад.
  const side=twinsLeft(f)?-1:1;
  let dest=P.x-f.face*(mine?51:118);
  if(!hot&&s.readyTurn)dest=LAND.axis+side*136;
  else if(!hot&&!mine&&d>223)dest=P.x-f.face*185;
  else if(!mine&&d<44)dest=f.x;
  else if(mine&&d>70&&d<95)dest=P.x-f.face*63;
  const target=twinsLimit(f,dest),speed=f.speed*(hot?1.24:mine?1:.8);
  f.vx=clamp(4.2*(target-f.x),-speed,speed);
  if(Math.abs(f.vx)<2)f.vx=0;
  f.x=twinsLimit(f,f.x+f.vx*dt);
}
function twinsPick(f){
  const s=northR(),d=f.dist(),i=f.beat++,hot=f.phase===2,sun=f.saga==='sol';
  const knife=hot?i%4===2||i%4===3:i%3===1;
  const long=d>156||(!hot&&Math.abs(twinsLimit(f,P.x)-P.x)>70);
  let move;
  if(!i&&!hot)move='cast';
  else if(!knife&&d>53||long&&!hot)move=sun?'cast':i%2?'shot':'cast';
  else if(d<80)move=i%4===3?'leap':'swing';
  else if(hot&&long&&d<301&&d<V.w*.67)move='leap';
  else if(d<161)move='rush';
  else move='cast';
  f.action=move;
  const cast=move==='cast'||move==='shot';
  f.inheritedCast=hot&&cast&&!!(f.sequence++%2===0);
  f.spell=cast?(sun!==f.inheritedCast?'fire':'ice'):null;
  f.face=f.toP();f.targetX=P.x;f.fromX=f.x;f.crossLeft=0;
  f.unblock=cast||move==='leap'||sun&&move==='rush';
  const hold={swing:.56,rush:.68,leap:.83,cast:.94,shot:.78}[move];
  f.begin('wind',hold*(hot?.91:1)+(f.inheritedCast?.09:0));
  const b=twinsOther(f);
  s.leader=b?b.saga:f.saga;s.breath=f.dur+.19;
}
function twinsDuration(f){return f.action==='leap'?.92:f.action==='rush'?.67:f.spell?.52:.47;}
function twinsRecover(f){return (f.action==='leap'?.7:f.spell?.46:.49)*(f.phase===2?.82:1);}
function twinsGlint(f){
  const fire=f.spell==='fire',ice=f.spell==='ice';
  FX.glint(f.x+f.face*(ice?16:21),f.y-(ice?9:fire?28:23),f.unblock);
  const g=G.glints.at(-1);if(g&&ice)g.red='cold';
  if(f.spell)snd(ice?'gem3':'gem1',f.x,.58);
}
function twinsTravel(f,dt){
  const k=clamp(f.anim/.295,0,1),dir=f.face;
  if(f.action==='rush'){
    const dx=clamp((f.targetX-f.fromX)*dir-43,17,116);
    f.x=twinsLimit(f,f.fromX+dir*dx*smooth(k));
  }else if(f.action==='leap'){
    const dx=clamp((f.targetX-f.fromX)*dir-31,-24,252);
    f.x=twinsLimit(f,f.fromX+dir*dx*smooth(k));
    f.lift=-Math.sin(Math.PI*k)*(39+Math.max(0,dx)*.082);f.fly=f.lift<-18;
  }else if(f.action==='swing'&&f.anim<.3&&f.dist()>41){
    f.x=twinsLimit(f,f.x+dir*68*dt);
  }
  f.y=ground(f.x)+f.lift;
}
function twinsRelease(f){
  const s=northR(),d=f.face,id=f.saga,sun=id==='sol',hot=f.phase===2;
  if(!f.spell){
    const leap=f.action==='leap',kind=sun?'fire':'ice';
    s.breath=Math.max(s.breath,hot?.36:.28);
    f.swingHit(leap?25:hot?24:20,leap?85:76,{kind,back:leap?18:7,stam:leap?40:32,push:leap?142:91});
    if(leap){
      const x=f.x+40*d;FX.dust(x,12,15,68);kick(0,2);shake(2.4);snd('slam',x,.76);
      if(sun)FX.embers(x,-5,9,59);else FX.sparks(x,-4,d,8,MERIDIAN.moon.slice(2));
    }
    return;
  }
  const fire=f.spell==='fire';
  // В чужой руке вспышка поднимается из второго обруча.
  const x=f.x+d*(fire?24:16),y=f.y-(fire?20:3);
  const speed=(fire?225:205)*(hot?1.12:1);
  const flight=Math.max(0,(P.x-x)*d)/speed;
  s.breath=Math.max(s.breath,Math.min(1.37,Math.max(.24,flight-.18)));
  const q={src:f,kind:f.spell,age:0,x,x0:x,y,y0:y,dir:d,speed,hit:false,
    high:fire,reach:clamp((f.targetX-x)*d,97,420),dmg:hot?27:22};
  s.skyfire.push(q);
  lamp(x,y,60,fire?'#ff8b38':'#a2dbff',.29);
  snd(fire?'flame':'iceBrk',x,.71);
}
function twinsCatch(s,kind,x){
  if(s.sigil!==kind)return false;
  s.half=null;
  s.sigil=null;
  const col=kind==='fire'?'#ffbd67':'#a0dfff';
  FX.ring(P.x,P.y-23,36,col,.36);FX.sparks(x,P.y-27,P.face,12,kind==='ice'?MERIDIAN.moon.slice(2):C.ember);
  snd('parry',P.x,.7);P.might=1;P.mightT=0;
  FX.text(P.x,P.y-62,'Руна полна',C.gold[2]);return true;
}
// Солнечная дуга проходит над перекатом, лунная волна — под прыжком.
// За обе половины одного оборота часов герою возвращается дыхание.
// Оберег, обычная неуязвимость и урон между шагами ритм не продолжают.
function twinsStepAside(s,q,r){
  const clean=q.high ? r==='dodge'&&P.state==='roll'&&P.inv>0
    : r==='none'&&P.air&&altOf()>9;
  if(!clean||G.god){s.half=null;return;}
  if((s.rewardTurn===s.turn&&!q.src.inherits)||G.time-(s.rewardAt??-10)<4)return;
  const h=s.half;
  if(!h||h.kind===q.kind||h.hp>P.hp||G.time-h.at>4.5){
    s.half={kind:q.kind,at:G.time,hp:P.hp};return;
  }
  s.half=null;s.rewardAt=G.time;s.rewardTurn=s.turn;
  s.breath=Math.max(s.breath,1.08);
  P.st=Math.min(maxSt(),P.st+30);might(MIGHT.parry);
  snd('gem3',P.x,.63);lamp(P.x,P.y-12,44,'#ffd899',.32);
  lordSpeak(q.src,'double');
}
function twinsDial(s,X,Y){
  const h=s.half,age=G.time-(s.rewardAt??-10),both=age<.76;
  if(!both&&(!h||h.hp>P.hp||G.time-h.at>4.5))return;
  const k=both?smooth(age/.76):0;
  const x=X(P.x),y=Y(P.y-3);
  // Две половинки на уровне ступней. Лучи направлены наружу,
  // вдали от глаз, кромки клинка и следа второго светила.
  g.save();
  g.globalAlpha=both?1-k*k:.88*smooth((4.5-G.time+h.at)/.38);
  for(const d of [-1,1]){
    if(!both&&((h.kind==='fire')!==(d<0)))continue;
    const c=d<0?'#ffbb58':'#99deff';
    let a=x,b=y-4;
    for(let i=1;i<=16;i++){
      const u=i*Math.PI/16,u1=x+d*(17+14*k)*Math.sin(u),v=y-(4+3*k)*Math.cos(u);
      northLine(a,b+1,u1,v+1,'#48273e');northLine(a,b,u1,v,c);
      if(i%4===0&&i!==16)northPixel(u1-1,v-1,2,2,'#fff5ce');
      a=u1;b=v;
    }
    const tip=x+d*(20+17*k);
    northPixel(tip-1,y-2,3,5,c);northPixel(tip-2,y,5,1,'#fff6d8');
    if(both)for(let i=-1;i<=1;i++)northPixel(tip+d*i*4,y-(i===0?32:17)*k,1,3,c);
  }
  g.restore();
}
function twinsMissiles(s,dt){
  for(const q of s.skyfire){
    if(q.hit||q.src.dead)continue;
    q.age+=dt;
    const dist=q.age*q.speed;
    q.x=q.x0+dist*q.dir;
    q.y=q.high?q.y0-12*Math.sin(Math.PI*clamp(dist/q.reach,0,1)):q.y0;
    const x=q.x,y=q.y;
    if(x<ARENA.x0-13||x>ARENA.x1+13){q.gone=true;continue;}
    if(!G.calm&&Math.random()<dt*32){
      part(x-q.dir*rnd(3,14),y+(q.high?rnd(-16,14):0),-q.dir*rnd(19,53),q.high?rnd(-30,19):-rnd(42,82),rnd(.16,.29),pick(q.high?C.ember:MERIDIAN.moon.slice(3)),{s:Math.random()<.39?2:1,glow:true,g:q.high?-41:260,floor:false});
    }
    if(q.passed||Math.abs(x-P.x)>12)continue;
    if(q.high&&(P.y<y-23||P.y>y+60))continue;
    // Не тратим оберег за своевременный прыжок или перекат.
    if(P.inv<=0&&(q.high||!P.air||altOf()<=9)&&twinsCatch(s,q.kind,x)){q.hit=true;continue;}
    const r=northDamage(q.kind,{src:q.src,x:x-q.dir*17,dmg:q.dmg,stam:33,push:102,parry:false,unblock:true,low:!q.high,it:q});
    twinsStepAside(s,q,r);
    q.passed=true;
    q.hit=r!=='none'&&r!=='dodge';
  }
  s.skyfire=s.skyfire.filter(q=>!q.hit&&!q.gone&&!q.src.dead);
}
function twinsBlock(p){
  if(p.k!=='hourUrn'||p.byFoe||!G.inBoss||P.state==='die')return;
  const s=northR(),night=p.o.blue;
  s.sigil=night?'ice':'fire';
  snd(night?'gem3':'gem1',p.x,.68);
  FX.ring(p.x,p.y-11,28,night?'#8acfff':'#ffb349',.35);
  FX.text(P.x,P.y-63,night?'От ледяной волны':'От огненной дуги',night?MERIDIAN.moon[5]:MERIDIAN.sun[5]);
}
LANDS.twins.broke=twinsBlock;
function twinsInherit(dead,f){
  const s=northR(),sun=f.saga==='sol';
  s.turnT=0;s.readyTurn=0;s.track=s.turn;s.day=0;s.skyfire=[];s.marks=[];s.bolts=[];
  s.wheel=0;s.leader=f.saga;s.breath=.19;
  s.rite={dead,f};s.half=null;s.rewardAt=null;
  f.inherits=dead.saga;f.phase=2;f.hot=1;f.beat=0;f.sequence=0;f.poise=f.poiseMax;
  f.face=Math.sign(dead.x-f.x)||f.face;f.begin('change',1.95);
  f.cd=.45;
  f.title=sun?'Соль, наследница ночи':'Мани, наследник дня';
  f.hp=Math.min(f.hpMax,f.hp+rn(f.hpMax*.19));
  f.barHp=Math.max(f.hp,f.barHp);
  P.inv=Math.max(P.inv,.3);
  snd('hall',dead.x,.91);FX.ring(dead.x,dead.y-27,47,dead.eyeC,.41);freeze(.12);
}
function twinsVictory(f){
  const s=northR();
  s.skyfire=[];s.rite=null;s.sigil=null;s.breath=0;s.turnT=0;s.readyTurn=0;
  G.taken['slain-sol']=G.taken['slain-mani']=1;
  G.taken.lastTwin=f.saga;
  for(const v of s.pair||[])v.camTo=null;
}
function twinsCrossStart(s,live){
  s.turnT=.001;s.skyfire=[];s.half=null;
  const next=live.find(f=>f.saga===(s.turn%2?'sol':'mani'));
  if(next)lordSpeak(next,'turn');
  for(const f of live){
    const side=twinsLeft(f)?1:-1;
    f.fromX=f.x;
    const d=clamp(Math.abs(f.x-LAND.axis),91,191);
    f.toX=LAND.axis+side*d;
    f.face=side;f.crossLeft=1;f.begin('cross',TWIN_TURN);
    FX.dust(f.x,7,10,31);
  }
  snd('hall',LAND.axis,.86);
}
function twinsCrossStep(s,live,dt){
  s.turnT+=dt;
  const k=Math.min(1,s.turnT/TWIN_TURN);
  s.track=s.turn+smooth(k);s.readyTurn=.96*Math.sin(Math.PI*(.5+k*.5));
  for(const f of live){
    const old=f.x;
    f.anim=k;f.t=k*TWIN_TURN;f.crossLeft=1-k;
    f.x=lerp(f.fromX,f.toX,smooth(k));
    f.vx=(f.x-old)/Math.max(dt,.00001);
    const arch=clamp(V.gy-82,72,99);
    const h=f.saga==='sol'?arch:arch-62;
    f.lift=-Math.sin(Math.PI*k)*h;f.y=ground(f.x)+f.lift;
    if(!G.calm&&Math.random()<dt*29)part(f.x,f.y-26,-.1*f.vx,rnd(-9,33),.32,pick(f.saga==='sol'?C.ember:MERIDIAN.moon.slice(2)),{g:29,floor:false,glow:true});
    if(k>=1){
      f.face=f.toP();f.begin('move',1);f.cd=.28;
      FX.dust(f.x,6,9,32);
    }
  }
  if(k>=1){
    s.turn++;s.day=0;s.turnT=0;s.readyTurn=0;s.wheel=0;s.cue=0;
    s.leader=s.turn%2?'mani':'sol';s.breath=.32;
    snd('tapIron',LAND.axis,.77);
  }
}
function twinsFocus(live){
  if(!live.length)return;
  // Пытаемся удержать обоих. Если они далеко, сперва оставляем
  // в кадре героя и ближайший к нему клинок.
  const xs=live.map(f=>f.x),hero=P.x,half=V.w*.5,edge=Math.min(76,V.w*.243);
  const lo=Math.min(hero,...xs),hi=Math.max(hero,...xs);
  let x=(lo+hi)*.5;
  if(hi-lo>V.w-87){
    const near=xs.reduce((a,b)=>Math.abs(a-hero)<Math.abs(b-hero)?a:b);
    x=clamp(x,near-half+edge,near+half-edge);
  }
  x=clamp(x,hero-half+edge,hero+half-edge);
  for(const f of live)f.camTo=x;
}
function twinsStep(s,dt){
  if(s.dialTurn>0){
    s.dialTurn=Math.max(0,s.dialTurn-dt);
    s.track=s.startDial+smooth(1-s.dialTurn/1.94);
  }
  if(!G.inBoss||!s.pair||G.bossDead)return;
  const live=twinsAlive(s);
  twinsFocus(live);
  if(live.some(f=>f.state==='wake'))return;
  if(s.rite){
    const f=s.rite.f;
    if(f.state==='change'){
      if(!s.rite.arrived&&f.anim>.51){
        s.rite.arrived=1;
        FX.ring(f.x,f.y-26,67,f.eyeC,.49);lamp(f.x,f.y-26,100,f.eyeC,.46);
        snd('gem3',f.x,.9);shake(1.6);
      }
      return;
    }
    s.rite=null;
  }
  if(s.turnT>0){twinsCrossStep(s,live,dt);return;}
  s.breath=Math.max(0,s.breath-dt);
  twinsMissiles(s,dt);
  if(live.length<2){s.day=0;return;}
  s.day=Math.min(TWIN_BEAT,s.day+dt);
  s.wheel=s.day/TWIN_BEAT;
  s.readyTurn=smooth((s.day-TWIN_BEAT+1.36)/1.36);
  if(s.day>=TWIN_BEAT-1.1&&!s.cue){
    s.cue=1;snd('gem1',LAND.axis,.63);
  }
  const free=live.every(f=>f.state==='move'||f.state==='recover'&&f.anim>.72);
  if(s.day>=TWIN_BEAT&&free&&P.state!=='riposte'&&
      !s.skyfire.some(q=>!q.passed&&(P.x-q.x)*q.dir>0))twinsCrossStart(s,live);
}

/* Выстрелы вырастают из светящейся гарды Соль и из следа ладони
   Мани. Кромка снаряда совпадает с точкой столкновения. */
function twinsSunArc(q,X,Y){
  const x=X(q.x),y=Y(q.y),d=q.dir,a=Math.min(1,.29+q.age*6.4);
  const K=MERIDIAN.sun,t=Math.floor(G.ft*18),r=rn(22*a);
  for(let i=-r;i<=r;i++){
    const u=i/r,v=1-u*u;
    const dx=d*rn(16*(v-1)),dy=rn(v*6);
    const n=hash2(t,i>>1,107),z=rn(v*(5+14*n)),m=y+i;
    northLine(x+dx,m,x+dx-d*z,m,css(K[n>.64?0:1]));
    northLine(x+dx,m,x+dx-d*(dy+rn(n*4)),m,css(K[2]));
    northLine(x+dx,m,x+dx-d*dy,m,css(K[4]));
    northLine(x+dx,m,x+dx-d*rn(dy*.42),m,css(K[6]));
    if(i>-r+1&&i<r-1)northPixel(x+dx,m,1,1,'#fffdf1');
    if(i%5===1)northPixel(x+dx-d*(z+5),m-1,2,1,'#ffb644');
  }
  g.globalAlpha=.6;
  for(let j=0;j<12;j++){
    const u=(G.ft*2.7+j*.39)%1;
    const v=y+Math.sin(j*73.87)*16-3*u;
    northPixel(x-d*(9+35*u),v,rn(4*(1-u))+1,1,j%3?'#eba739':'#ffe181');
  }
  g.globalAlpha=1;
  addLight(q.x,q.y,63,'#ff9937',.96,.29);
}
function twinsIceRun(q,X,Y){
  const d=q.dir,x=X(q.x),y=Y(0),s=q.age*q.speed;
  const r=MERIDIAN.moon;
  northLine(x,y-2,x-d*Math.min(36,s),y-2,'#4686b4',2);
  northLine(x,y-2,x-d*Math.min(17,s),y-2,'#ddfbff');
  for(let k=0;k<6;k++){
    const z=k*7+(s%7);
    if(z>s+.01)break;
    const x0=x-d*z,u=z/44;
    const v=hash2(Math.floor((s-z)/7),4,37);
    const h=Math.max(2,rn((k===0?8+z:16-7*u+v*5)*(.68+.32*Math.sin(Math.PI*u))));
    const skew=rn(1+v*8),w=rn(5-2*u);
    g.globalAlpha=1-smooth((u-.39)/.61);
    for(let i=0;i<h;i++){
      const n=i/h,f=rn(x0-d*skew*n),j=y-i-2,b=Math.max(1,rn(w*(1-n*n)));
      northLine(f,j,f-d*b,j,css(r[2]));
      northLine(f,j,f-d*rn(b*.5),j,css(r[4]));
      northPixel(f,j,1,1,css(r[n>.5?7:5]));
    }
    northPixel(x0-skew*d,y-h-2,1,2,'#e1fbff');
    if(k===1||k===4)northPixel(x0,y-h-5,2,1,'#b3edff');
  }
  g.globalAlpha=1;
  addLight(q.x,q.y,52,'#83cbff',.92,.26);
}
function twinsMark(f,x,y,k){
  const ice=f.spell==='ice',dir=f.face,r=ice?MERIDIAN.moon:MERIDIAN.sun;
  g.save();
  if(ice){
    for(let i=0;i<4;i++){
      const a=rn(x+dir*(18+i*19)),u=(G.ft*1.6+i*.21)%1;
      g.globalAlpha=.38+.38*k;
      northLine(a,y-1,a+dir*11,y-1,css(r[4]));northPixel(a+dir*4,y-2-u*6,1,1,css(r[6]));
      if(k>.62)northPixel(a+dir*8,y-4,2,1,css(r[5]));
    }
  }else{
    for(let i=0;i<12;i++){
      const a=rn(x+dir*(22+20*Math.sin(i*Math.PI/12))),v=y-49+3*i;
      g.globalAlpha=.32+.31*k;
      northPixel(a,v,1,2,css(r[i%3?5:3]));
    }
  }
  if(f.inheritedCast){
    const u=x+dir*8,v=y-40;
    meridianBand(u,v,13,6,-dir*k,css(r[4]));
    meridianBand(u,v,10,5,dir*k,css(r[6]));
  }
  g.restore();
}
function twinsAir(s,X,Y,w){
  if(!s.pair)return;
  for(const f of twinsAlive(s)){
    if(f.state==='wind'&&f.spell&&f.anim>.17)twinsMark(f,X(f.x),Y(f.y),f.anim);
    if(f.state==='cross'){
      const u=smooth((f.anim-.39)/.56);
      if(u>0){
        g.globalAlpha=u*.78;
        const x=X(f.toX),y=Y(-3),d=rn(20-11*u);
        meridianBand(x,y,d,3,0,f.eyeC);
        northPixel(x-1,y-u*7,2,4,f.eyeC);g.globalAlpha=1;
      }
    }
  }
  if(!s.rite)return;
  const {f,dead}=s.rite,a=f.anim,k=smooth((a-.08)/.46),col=dead.eyeC;
  if(a<.03||k>=1)return;
  // Память второго светила перетекает в руку. Искры проходят
  // по дуге с небольшой разницей во времени, как обрывки кольца.
  for(let i=0;i<17;i++){
    const u=clamp(k+.042-.011*i,0,1);
    const j=lerp(dead.x,f.x+f.face*9,u),b=Math.sin(u*Math.PI);
    const h=lerp(dead.y-31,f.y-26,u)-b*59;
    const x=X(j),y=Y(h+(i?4*Math.sin(i*7+u*5):0));
    if(!G.calm||!i)northPixel(x-1,y-1,i?2:4,i?2:4,i%3?col:'#fff9da');
    if(!i){meridianBand(x,y,7,5,u*4,col);addLight(j,h,58,col,.89,.34);}
  }
}
function twinsWarning(x,y,w,icy,near){
  const c=icy?'#a2e3ff':'#ffc05c',d=x<0?-1:1;
  const u=d<0?8:w-9,v=y-(icy?19:45);
  g.globalAlpha=near?1:.7;
  for(let j=0;j<6;j++){
    northPixel(u-d*j-1,v-j-1,3,2*j+3,'#211720');
    northPixel(u-d*j,v-j,1,2*j+1,c);
  }
  northPixel(u-d*5,v-2,2,5,icy?'#467aad':'#bc560f');
  northPixel(u-d*4,v,1,1,'#fffbdd');g.globalAlpha=1;
}
function twinsFront(s,X,Y,w){
  if(!s.pair)return;
  for(const f of twinsAlive(s)){
    const x=X(f.x);
    if(f.state==='wind'&&f.spell&&(x<-9||x>w+9)&&f.face*(P.x-f.x)>0)
      twinsWarning(x,Y(0),w,f.spell==='ice',false);
  }
  for(const q of s.skyfire||[]){
    const x=X(q.x);
    if(x<-10||x>w+10){
      if(!q.passed&&q.dir*(P.x-q.x)>0)twinsWarning(x,Y(0),w,!q.high,true);
      if(x<-57||x>w+57)continue;
    }
    if(q.high)twinsSunArc(q,X,Y);else twinsIceRun(q,X,Y);
  }
  if(G.inBoss&&!G.bossDead&&P.state!=='die')twinsDial(s,X,Y);
  if(s.sigil&&!G.bossDead){
    const ice=s.sigil==='ice',u=P.x,v=P.y-24,t=G.ft;
    for(let i=0;i<4;i++){
      const a=t*3.1+i*Math.PI*.5,x=X(u+Math.cos(a)*21),y=Y(v+Math.sin(a)*9);
      g.globalAlpha=i%2?.56:.87;
      northPixel(x-1,y-1,3,3,ice?'#6da4c9':'#f89932');northPixel(x,y,1,1,'#fff5cd');
    }
    g.globalAlpha=1;
  }
}


/* На каждом камне своё имя и своя стойка. После смерти первого его
   камень осыпается. Смена стороны площадки не переставляет счётчики. */
function twinsStone(){
  return {key:'',S:null,cracks:[],sparks:[],hp:0,was:1,pk:0,t:0,b:null,out:0};
}
function twinsStones(dt){
  const s=northR();
  if(!s?.pair||s.pair.every(f=>f.state==='wake'||f.state==='sleep')){
    BS.b=null;return;
  }
  const both=s.pair.filter(f=>!f.dead||f.t<1.53);
  if(!both.length){BS.b=null;return;}
  const count=both.length;
  const left=V.land&&!V.touch&&hasCells()?82:V.barL,right=V.barR;
  const gap=count===2?6:0,low=V.land&&right-left>=count*77+gap;
  const a=low?left:6,b=low?right:V.w-6;
  const W=Math.min(count===1?258:164,Math.floor((b-a-gap)/count));
  const len=count*W+gap,from=clamp(rn((V.w-len)*.5),a,b-len);
  const y=low?V.h-LORDH-3:Math.max(58,HS.low+(G.shelf?28:14));
  s.slabs??={sol:twinsStone(),mani:twinsStone()};
  for(const [i,f] of both.entries()){
    const sun=f.saga==='sol',stone=s.slabs[f.saga];
    const label=count===1&&W>=textWidth(f.title)+48?f.title:sun?'Соль':'Мани';
    const panel={x:from+(W+gap)*i,y,bw:W-28,label,short:W<77,
      stone,runes:sun?'sul':'mani',color:sun?RUNELIT.str:MERIDIAN.moon,
      ember:sun?RUNELIT.ember:MERIDIAN.steel,ink:sun?MERIDIAN.sun[6]:MERIDIAN.moon[6]};
    if(!low||W<106||count===1&&f.inherits)panel.elY=y+LORDH+13;
    if(low&&count===1&&f.inherits){panel.elY=y-3;panel.elShift=rn(W*.211);}
    if(low&&W<106)panel.elY=y-14;
    drawLordStone(f,dt,panel);
  }
  BS.b=both.find(f=>!f.dead)||both[0];BS.low=y+LORDH;BS.at=G.t;
}
