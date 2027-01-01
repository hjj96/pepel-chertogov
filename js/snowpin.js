'use strict';
{
  const d=LANDS.pass;
  d.lays=[[.067,19],[.156,15],[.325,9],[.691,2]];
  d.softness=[1,1,1,1,1];
  d.soilDepth=56;
  northDecks('pass',[0,1,2]);
  d.tables.FORE=[[78,'top',1],[377,'stone',0],[1060,'top',0],[1660,'stone',1],[1776,'top',0],[2121,'top',1],[3863,'stone',0],[4402,'top',1],[5118,'top',1],[6052,'top',0],[6819,'stone',0]];
}
/* Шум наста, свист тетивы и каменный гул различимы без музыки. */
SFX.stepSnow=(v,p,a)=>{
  a.n({type:'lowpass',f:575+Math.random()*190,f2:320,d:.14,v:.11*v,pan:p});
  a.n({type:'bandpass',f:3750,f2:1600,q:1.7,d:.075,dl:.018,v:.052*v,pan:p});
};
SFX.passGust=(v,p,a)=>{
  a.n({type:'lowpass',f:570,f2:233,d:1.4,a:.4,v:.25*v,pan:p});
  a.n({type:'bandpass',f:1000,f2:1420,d:1.2,q:17,a:.27,v:.094*v,pan:p});
};
SFX.passBow=(v,p,a)=>{
  a.o({w:'sine',f:1645,f2:554,d:.23,v:.09*v,pan:p});
  a.n({type:'bandpass',f:1500,f2:2180,d:.14,v:.14*v,pan:p});
};
const PASS_WAVES = [1156,1225,1510,2271,2854,3122,3275,3433,3718,4007,4438,4688,5444,5890,5954];
const PASS_GLASS = [2737,2970,3230,6174,6400,6640];
const PASS_WING=4284;
const PASS_BELL=3652;
const PASS_LODGE=4950;
LANDS.pass.tread=(x,y)=>Math.abs(y-ground(x))>10?'stepStone':'stepSnow';
function passStart(s){
  s.ice=PASS_GLASS.map(x=>({x,t:0}));
  s.watch=PASS_RIDGE.watch.map(([x,h],i)=>({x,h,i,reload:0,silent:!!G.taken['mask'+i]}));
  s.snowprints=[];s.breath=[];s.powder=[];
  s.gustT=0;s.wind=0;s.gustAge=0;s.chill=0;
  s.chunk=0;s.bell=0;s.bellAt=0;s.flight=0;s.takeoff=15;s.hop=0;
  s.skadiT=0;s.roar=0;s.watchT=0;s.prevX=null;
  s.slideBuried=false;
  if(G.taken['slain-skadi']&&G.taken.skiMark)(s.things??=[]).push(sagaLordArt.tools.hunt.relic(G.taken.skiMark,true));
}
/* Следы постепенно укрывает позёмка. Перед разворотом вес остаётся
   на той же ноге — дополнительных следов на месте не появляется. */
function passSteps(s,dt){
  const A=s.snowprints;
  for(let i=A.length-1;i>=0;i--){
    A[i].life-=dt*(1+4*s.wind+s.roar*3);if(A[i].life<=0)A.splice(i,1);
  }
  for(const a of [P,...G.foes]){
    if(a.dead||a.air||a.state==='sleep'||a.state==='rest'||Math.abs(a.x-P.x)>390)continue;
    const prev=a.snowX??a.x;
    if(Math.abs(a.y-ground(a.x))>3||inPit(a.x)||Math.abs(a.x-prev)>63){a.snowX=a.x;continue;}
    const beast=a.type==='warg',stride=beast?20:a.sprint?24:15;
    if(Math.abs(a.x-prev)<stride&&a.snowX!=null)continue;
    a.snowX=a.x;
    if(Math.abs(a.vx)<13)continue;
    const x=rn(a.x-(a.face||1)*4),y=rn(ground(x));
    if(inPit(x))continue;
    a.snowLeg=!a.snowLeg;A.push({x,y,life:8,width:beast?4:6,beast,off:a.snowLeg});
    if(A.length>93)A.shift();
    if(!G.calm)for(let k=0;k<(a.sprint||beast?5:2);k++)
      part(x,y-1,-a.vx*rnd(.03,.24),rnd(-32,-12),.36,pick(FIRN.slice(5,8)),{g:92,s:k?1:2});
  }
}
function passMask(p){
  const s=northR();
  if(p.k==='driftFir'||p.k==='snowMound')passPowder(s,p.x,p.y-4,9);
  if(p.k!=='frostMask')return;
  const q=s.watch.find(a=>a.x===p.x);if(!q||q.silent)return;
  q.silent=true;
  if(s.skadi?.perch===q)s.skadi.hide=.4;
  const key='mask'+q.i,T=G.taken;
  if(!T[key]){
    T[key]=1;
    const n=s.watch.filter(a=>a.silent).length;
    northWhisper(q.x,'Разбито личин · '+n+'/5');
    if(n===s.watch.length){
      T.offerings=northRelics()+1;T.northHunt=1;
      northTell('Скади отступила на вершину. В снег упала серебряная застёжка. Дар ворону.',5);
    }
    saveGame();
  }
  snd('iceBrk',p.x,.58);passPowder(s,p.x,p.y-19,13);
}
LANDS.pass.broke=passMask;
for(const [k,x,o] of LANDS.pass.tables.PLACES)if(k==='frostMask'){
  o.once='mask'+PASS_RIDGE.watch.findIndex(q=>q[0]===x);
}
function passWatch(s,dt,active){
  s.skadiT-=dt;
  for(const q of s.watch)q.reload-=dt;
  let a=s.skadi;
  if(!a&&active&&s.skadiT<=0&&!G.bossDead){
    const q=s.watch.find(p=>!p.silent&&p.reload<=0&&Math.abs(P.x-p.x)<253&&Math.abs(P.x-p.x)>63);
    if(q){
      q.reload=7.6;s.skadiT=3.85;
      for(const r of RAVENS)if(Math.abs(r.x0-q.x)<22)r.fright=1;
      a=s.skadi={x:q.x,y:ground(q.x)-q.h+1,perch:q,t:0,face:Math.sign(P.x-q.x),saga:'skadi',action:'shot',phase:1,eyes:[],ox:0,oy:0};
      snd('glintCold',a.x,.7);passPowder(s,a.x,a.y,6);
      if(!G.taken.huntHint){
        G.taken.huntHint=1;
        northTell('Скади на карнизе. Разбей рогатую личину у её ног или верни стрелу щитом.',5);
      }
    }
  }
  if(!a)return;
  a.t+=dt;
  if(!active||Math.abs(P.x-a.x)>320||G.bossDead)a.hide??=.4;
  if(a.hide==null){
    if(a.t<.78){
      a.face=Math.sign(P.x-a.x)||a.face;
      a.xTo=P.x+clamp(P.vx*.12,-15,15);a.yTo=P.y-22;
    }
    if(a.xTo==null){a.xTo=P.x;a.yTo=P.y-22;}
    a.aim=clamp(Math.atan2(a.yTo-(a.y-35),Math.abs(a.xTo-a.x)),-1.32,1.32);
    if(a.t>1.196&&!a.fired){
      a.fired=true;
      const [x,y]=huntTip(a),dx=a.xTo-x,dy=a.yTo-y,d=Math.max(1,Math.hypot(dx,dy));
      northBolt(null,'ice',x,y,dx/d*292,dy/d*292,14,{watch:a.perch,hunt:true});
      snd('passBow',x,.91);
    }
    if(a.t>1.77)a.hide=.42;
  }
  if(a.hide!=null&&(a.hide-=dt)<=0){passPowder(s,a.x,a.y,5);s.skadi=null;return;}
  a.state=a.t<1.09?'wind':a.t<1.45?'attack':'recover';
  a.anim=a.t<1.09?a.t/1.09:a.t<1.45?(a.t-1.09)/.36:Math.min(1,(a.t-1.45)/.53);
  a.fade=smooth(a.t/.27)*(a.hide==null?1:smooth(a.hide/.42));
}
function passReturn(b){
  const q=b.watch;
  if(q.silent)return false;
  const x=q.x-b.x,y=ground(q.x)-22-b.y,r=Math.max(1,Math.hypot(x,y));
  b.vx=x/r*392;b.vy=y/r*392;
  if(r>11)return false;
  const p=G.props.find(o=>o.k==='frostMask'&&o.x===q.x&&o.s==='ok');
  if(p)batter(p,Math.sign(x)||1,2.1,{x:b.x,y:b.y});
  b.dead=true;
  return true;
}
function passWind(s,dt,near,active){
  const x=P.x;
  const inWind=active&&!near&&PASS_RIDGE.wind.some(([a,z])=>x>a&&x<z);
  const phase=s.time%6.9;
  const gust=inWind?smooth((phase-2.7)/1.07)*(1-smooth((phase-4.9)/1.1)):0;
  const prev=s.wind;
  s.wind=lerp(prev,gust,Math.min(1,10*dt));
  if(prev<.1&&s.wind>=.1)snd('passGust',x+71,.83);
  if(s.wind<.4){s.gustT=0;s.pushed=false;}
  if(s.wind>.8&&active&&!MOD.warm&&!P.air&&!s.pushed){
    const brace=P.face>0&&['ward','parry','block','poke'].includes(P.state);
    s.gustT+=dt;
    if(P.state==='move'&&!brace)P.vx-=dt*437*s.wind;
    if(s.gustT>.55){
      s.pushed=1;
      if(brace){snd('block',P.x,.48);P.st=Math.max(1,P.st-6);passPowder(s,P.x+15,P.y-16,3);return;}
      if(P.state!=='move'||P.inv>0||nearPit(x,61)||Math.abs(P.y-ground(x))>9)return;
      if(s.chill>.56||P.st<26){
        pSet('downed');P.air=true;P.vx=-88;P.vy=-127;P.inv=Math.max(P.inv,.71);
        passPowder(s,x,P.y-8,5);snd('passGust',x,.61);
      }else{P.vx=-96;P.st=Math.max(0,P.st-8);}
    }
  }
}

/* Лощина. Нарастающий гул слышен до первого толчка. На обратном
   пути снежный карниз уже позади. Догнавшая волна проходит мимо,
   вторично того же путника или зверя не бьёт. */
function passAvalanche(s,dt,active){
  const x=P.x;
  if(!s.once.slide&&active&&s.prevX!=null&&s.prevX<=3692&&x>3692&&x<3830){
    s.once.slide=1;
    s.avalanche=3538;s.slideT=-.87;s.swept=new Set();s.bell=1.6;s.bellAt=G.ft;
    northTell('Лавина! За двумя трещинами горит фонарь. Беги к нему!',4.8);
    snd('rumble');snd('clang',PASS_BELL,.6);
  }
  s.prevX=x;
  if(s.avalanche){
    s.slideT+=dt;
    const a=s.avalanche,d=x-a;
    s.roar=clamp(1.3-Math.abs(d)*.002,0,1);
    if(s.slideT<0)return;
    const b=s.avalanche=Math.min(PASS_LODGE-26,a+dt*(106+8*Math.sin(a*.017)));
    if(s.roar>.1&&(s.chunk-=dt)<=0){
      snd('rumble',a,.48*s.roar);s.chunk=1.12;
      if(!G.calm)shake(1.7*s.roar);
    }
    for(const f of G.foes){
      if(f.boss||f.dead||f.x<a-11||f.x>b+16||s.swept.has(f))continue;
      s.swept.add(f);northWound(f,Math.max(f.hpMax*2,260),{dir:1,poise:91,heavy:true,push:126,w:3});
    }
    for(const p of G.props){
      if(p.x<a-8||p.x>b+9||p.x<3691||p.s!=='ok')continue;
      if(p.K.tree)topple(p,1,1.9);else smash(p,1,1.6);
    }
    if(!G.taken.snowWing&&b>=PASS_WING&&!s.slideBuried)s.slideBuried=true;
    if(active&&!s.swept.has(P)&&x>3650&&x<b+19&&x>a-135){
      s.swept.add(P);
      if(!P.air||P.y>ground(P.x)-48)northDamage('ice',{x:x-80,dmg:27,unblock:true,stam:34,push:155,fell:true});
      passPowder(s,x,P.y-23,18);
    }
    if(b>=PASS_LODGE-26){
      s.avalanche=0;s.roar=0;s.snowdrift=1;
      passPowder(s,b-13,ground(b)-21,25);
      if(Math.abs(x-b)<400){snd('slam',b);shake(3);}
      if(s.slideBuried&&!G.taken.snowWing&&Math.abs(x-PASS_WING)<608)northTell('Где-то за спиной каркнул ворон. Он под снегом.',4);
    }
  }
  if(s.snowdrift>0)s.snowdrift=Math.max(.48,s.snowdrift-dt*.42);
}
const SNOWPUFF=PUFFTONE.push(['#7f9fb0','#aecbd5','#e3efec'])-1;
function passPowder(s,x,y,count){
  for(let i=0;i<count;i++){
    s.powder.push({x:x+rnd(-14,14),y:y+rnd(-3,6),vx:rnd(-61,54),vy:rnd(-47,-9),r:rnd(1.6,6),life:rnd(.36,.79),t:0});
    if(s.powder.length>60)s.powder.shift();
  }
}
function passRelease(s,dug){
  const t=G.taken;
  if(t.snowWing)return;
  t.snowWing=1;
  s.takeoff=dug?33:15;s.flight=.001;s.slideBuried=false;
  passPowder(s,PASS_WING,ground(PASS_WING),13);
  snd('caw',PASS_WING);snd('crumble',PASS_WING,.65);
  northTell(dug?'Из-под снега взлетела белая птица. Держит путь к синей крыше.':'Ворон выдернул лапку из капкана и взлетел. Лети, Белыш!',4);
  saveGame();
}
function passSmite(s,x0,x1,y0,y1,w,o){
  let n=0;
  if(!G.taken.snowWing&&x0<PASS_WING+16&&x1>PASS_WING-16&&y1>ground(PASS_WING)-14&&y0<ground(PASS_WING)+3){
    passRelease(s,s.slideBuried);n++;
  }
  if(x0<PASS_BELL+11&&x1>PASS_BELL-11&&y1>ground(PASS_BELL)-52&&y0<ground(PASS_BELL)-26&&!s.bell){
    s.bell=1.2;s.bellAt=G.ft;snd('clang',PASS_BELL,.8);
    if(!s.once.slide)northTell('На спуске отозвалась гора. Ещё шагов двадцать, и снег сорвётся.',4);
    n++;
  }
  if(w>1.55||o.plunge||o.blast||P.state==='smash')for(const q of s.ice){
    if(q.t||x0>=q.x+26||x1<=q.x-26||y0>ground(q.x)+5||y1<ground(q.x)-8)continue;
    passCrack(q,false);n++;
  }
  return n;
}
function passPrompt(s){
  if(!G.taken.snowWing&&northNear(PASS_WING,0,25))return {x:PASS_WING,s:s.slideBuried?'Откопать ворона':'Раскрыть капкан',run:()=>passRelease(s,s.slideBuried)};
  if(northNear(PASS_BELL,0,20))return {x:PASS_BELL,s:'Прочесть зарубки',run:()=>{
    northTell('«Считай прыжки. Первый у стяга, второй у сломанной ели. И под свод, к фонарю».',6);
  }};
  if(G.taken.snowWing&&!G.taken.snowGift&&northNear(5172,0,21))return {x:5172,s:'Взять кольцо Белыша',run:()=>{
    s.hop=.001;G.taken.snowGift=1;G.taken.offerings=northRelics()+1;snd('glint');
    northWhisper(5172,'Дар ворону');northTell('На серебряном кольце три риски. Белыш кивнул и прыгнул на крышу.',4);saveGame();
  }};
  return null;
}
function passCrack(q,hail){
  q.hail=hail;q.t=.01;snd('iceBrk',q.x,.73);iceBurst(q.x,ground(q.x),11,61);
}
function passIce(s,dt){
  for(const m of s.marks)if(m.floe&&m.done&&!m.safe&&!m.floe.t)passCrack(m.floe,true);
  for(const q of s.ice)if(q.t>0){
    if(q.hail&&G.bossDead&&q.t<.63){q.t=0;continue;}
    const was=q.t;
    q.t+=dt;
    if(was<.63&&q.t>=.63){
      if(Math.abs(P.x-q.x)<31&&!P.air)northDamage('ice',{dmg:16,x:q.x,unblock:true,low:true,stam:22});
      for(const f of G.foes)if(!f.dead&&(!f.boss||G.inBoss)&&Math.abs(f.x-q.x)<39&&Math.abs(f.y-ground(q.x))<29){
        const hit=northWound(f,f.boss?112:76,{poise:66,heavy:true,dir:Math.sign(f.x-q.x)||1});
        if(q.hail&&f.saga==='skadi'&&hit==='hit'){
          f.floeAt=f.duelT;lordSpeak(f,'floe');
        }
        soakEl(f,'ice',.54);
      }
      snd('iceBrk',q.x);iceBurst(q.x,ground(q.x),23,113);shake(2.4);
      passPowder(s,q.x,ground(q.x),12);
    }
    if(q.t>9)q.t=0;
  }
}
function northCold(s,dt,active){
  const x=P.x,F=FIRES.findIndex((f,i)=>f.land==='pass'&&G.fires[i]&&Math.abs(f.x-x)<74);
  const shelter=x<370||x>1860&&x<2040||x>3490&&x<3650||x>4895&&x<5286||x>6000;
  const near=F>=0||shelter;
  passWind(s,dt,near,active);
  const warm=MOD.warm||s.steam>0||P.burn>0;
  s.chill=clamp(s.chill+dt*(near?-.62:warm?-.25:active?.033+.13*s.wind:0),0,1);
  if(active&&s.chill>.28&&!near){
    P.st=clamp(P.st-dt*(14+13*s.wind)*s.chill,0,maxSt()*(1-.37*smooth((s.chill-.35)/.65)));
  }
  if(s.bell>0)s.bell=Math.max(0,s.bell-dt);
  if(s.flight>0&&(s.flight+=dt)>4.4)s.flight=0;
  if(!s.flight&&s.hop>0&&(s.hop+=dt)>.44)s.hop=0;
  if(s.powder.length){
    s.powder=s.powder.filter(v=>{
      v.x+=v.vx*dt;v.y+=v.vy*dt;v.t+=dt;v.vy+=62*dt;
      return v.t<v.life;
    });
  }
  if(active&&x>2540&&x<3440&&!G.taken.iceClue){
    G.taken.iceClue=1;northTell('Тяжёлый удар расколет голубой лёд. Отскочи от трещины.',4.5);
  }
  if(active&&x>4075&&x<4480&&!G.taken.snowWing&&(s.watchT-=dt)<=0){
    s.watchT=4.4;snd('caw',PASS_WING,.87);
  }
  passSteps(s,dt);
  passWatch(s,dt,active&&!near&&x<6010);
  passIce(s,dt);
  passAvalanche(s,dt,active);
}
/* Находки в синих льдах. У прозрачной подвижной кромки есть
   тонкая тёмная оправа, чтобы герою было видно обе границы. */
function passSpring(s,x,y,t,done){
  const u=PASS_RIDGE.spring;
  const bowl=made('rimeEye',()=>{
    const b=new Buf(88,37);
    for(const [x,w,h] of [[15,18,14],[30,22,19],[38,16,15],[54,25,11],[71,17,13],[25,28,12],[75,10,7]]){
      passStone(b,x,31,w,h,x);
    }
    b.ellipse(45,28,34,8,FIRN[2]);b.ellipse(45,28,32,7,GLACIER[4]);b.ellipse(45,28,29,6,GLACIER[5]);
    b.ellipse(46,27,19,3,GLACIER[3]);
    for(let i=0;i<6;i++)b.rect(25+i*6,28+(i%3)*2,4,1,GLACIER[7]);
    passStone(b,12,35,16,10,15,FROSTSTONE,3);
    passStone(b,66,34,14,7,96,FROSTSTONE,3);
    return b.canvas();
  });
  g.drawImage(bowl,x-45,y-34);
  for(let i=0;i<16;i++){
    const k=(i*.27+t*.86)%1,a=Math.sin(t*1.6+i*7.7)*19;
    const px=x+rn(a),py=y-7-rn(k*(s.steam?22:9));
    g.globalAlpha=1-k;
    northPixel(px,py,k<.66?1:2,2,i%3?'#8fdfd2':'#ebf3ee');
    if(i<6)northPixel(px-1,y-6+rn(Math.cos(t+i)*2),1+rn(k*4),1,'#b4efee');
  }
  g.globalAlpha=1;
  if(!done){
    const U=y-15+rn(Math.cos(t*2)*2);
    northLine(x-3,U-5,x+3,U-1,'#dffed4',2);northLine(x+3,U-1,x-3,U+3,'#dffed4',2);
    northLine(x-3,U+3,x-3,U-5,'#fff6b8',2);
  }
  addLight(u,ground(u)-7,60,'#8effdc',.56+.07*Math.cos(t*2),.36);
}
function passCracks(s,X,Y,w){
  for(const q of s.ice){
    const x=X(q.x);
    if(x<-44||x>w+44)continue;
    // И блики, и сам излом следуют скату льдины.
    const surface=i=>Y(ground(q.x+i));
    const u=q.t,ring=clamp(1-2*(u-.63),0,1);
    const broken=u>=.63&&u<7.7;
    const lit=u>0&&u<.63;
    const t=G.ft;
    for(let i=-33;i<=33;i++){
      const n=(33-Math.abs(i))/33;
      const v=surface(i),h=rn(Math.sqrt(n)*11+vnoise(i/6,1,q.x)*3);
      if(broken){
        northPixel(x+i,v,1,h+1,'#142d37');
        if(n<.4)northPixel(x+i,v,1,h*.5,'#3f767b');
        northPixel(x+i,v+2+rn(Math.sin(i*.22+t*3)),1,1,'#336370');
      }else{
        northPixel(x+i,v+1,1,h,'#347181');
        northPixel(x+i,v,1,rn(h*.68),'#5f9fa9');
        northPixel(x+i,v-1,1,2,lit?'#fbf8dc':'#c5f8ee');
        if((i+t*13|0)%17<3&&i>0||i%13===0)northPixel(x+i,v+3,1,1,'#88ccc5');
      }
    }
    if(!broken){
      for(const d of [-1,1]){
        for(let i=0;i<3;i++){
          const dx=d*(4+i*8),a=x+dx,b=surface(dx)+1+i%2;
          const c=lit?'#143146':'#305365';
          northLine(a,b,a-d*3,b+3,c,lit?2:1);northLine(a-d*3,b+3,a+d*2,b+6,c);
          if(lit){northLine(a+d*2,b+6,a-d*4,b+10,c,2);northLine(a,b-1,a+d*5,b-3,'#effef6');}
        }
      }
      for(let j=0;j<4;j++){
        const dx=-30+((j*18+rn(t*15))%58);northLine(x+dx,surface(dx)+2,x+dx-4,surface(dx-4)+6,'#a4dedd');
      }
    }
    if(lit||broken&&ring>0){
      const k=lit?u/.63:ring;
      // После удара красные насечки расходятся к обоим краям опасной льдины.
      if(lit&&q.hail)for(const d of [-1,1]){
        const dx=d*rn(31*smooth(k*3)),a=x+dx,b=surface(dx)-2;
        northLine(a-1,b-1,a-4*d-1,b-6,'#261e30',3);
        northLine(a,b,a-4*d,b-5,'#ff8159',2);
        northPixel(a,b,2,2,'#fff6bc');
      }
      for(let i=-4;i<=4;i++){
        const a=x+i*7,b=surface(i*7)+1;
        const h=lit?rn(k*6):rn((25+hash2(i,7,15)*21)*ring);
        const tip=a+rn(i*h*.077);
        const thick=Math.max(1,rn(h/10));
        for(let j=-thick;j<=thick;j++)northLine(a+j,b,tip,b-h,j<0?'#377687':j<thick?'#7fcbd5':'#e4fffe');
      }
      addLight(q.x,ground(q.x),64,'#94f7fe',k*.86,.31);
    }
  }
}
function passArrow(X,Y,b){
  g.save();
  const x=X(b.x),v=Y(b.y),l=Math.max(1,Math.hypot(b.vx,b.vy)),dx=b.vx/l,dy=b.vy/l;
  const line=(u,a,z,j,c,w=1)=>northLine(x+dx*u-dy*a,v+dy*u+dx*a,x+dx*z-dy*j,v+dy*z+dx*j,c,w);
  const gold=b.friend;
  line(-25,0,2,0,'#1c2433',3);line(-24,0,1,0,gold?'#ffcd72':'#a7d8e8');
  for(const d of [1,-1]){
    line(-19,0,-25,d*3,b.crack?'#a63030':gold?'#e99338':'#548eac',2);
    line(-17,0,-23,d*3,b.crack?'#ff8159':gold?'#fded9e':'#c9eeff');
    line(-5,d*3,2,0,'#141829',2);line(-5,d*2,2,0,gold?'#ffe9a1':'#9cf1ee');
  }
  line(-7,0,2,0,'#ffffeb',2);
  glowAt(g,x,v,16,gold?'245,195,103':'140,212,248',.6);
  g.restore();
}
function passRibbon(X,Y,s,u){
  const z=X(u),v=Y(ground(u)),h=u===4007?59:36;
  northLine(z,v-2,z,v-h,'#231815',4);northLine(z+1,v-2,z+1,v-h,'#957348');
  northPixel(z-2,v-h,5,3,'#e5e9d8');
  const strength=s.wind*(PASS_RIDGE.wind.some(([a,b])=>u>=a-30&&u<b+20)?1:0);
  const pace=G.ft*(3+strength*9)+u*.12;
  let a=z,b=v-h+4;
  for(let j=0;j<=18;j++){
    const q=j/18,m=Math.cos(q*7+pace);
    const x=z-rn(j*(.45+strength*.55)+m*q*(1-strength)*5);
    const y=v-h+4+rn((1-strength)*14*q*q+q*(2.2+strength*1.6)*Math.sin(q*7-pace));
    northLine(a,b,x,y,'#43201f',5);northLine(a,b-1,x,y-1,m>.2?'#b64531':'#862a20',3);
    northLine(a,b-2,x,y-2,m>.2?'#ee9061':'#b96245');a=x;b=y;
  }
  northPixel(z-2,v-h+2,5,3,'#a38656');northPixel(z-1,v-h+2,4,1,'#dac281');
}

function passPaleBird(s,x,y,t,flying){
  if(!s.pale)s.pale={b:new Buf(46,45),c:paper(46,45)};
  const {b,c}=s.pale;
  const near=t*3.1,p=near%4.6;
  b.clear();
  ravenArt(b,23,29,{open:+flying,tilt:-6,up:Math.sin(t*21),tip:-31*Math.sin(t*21-1),bob:Math.cos(near)*.41,
    puff:.68+.26*Math.cos(t*2.7),look:flying>.24?1:-1,nod:.3*Math.max(0,Math.sin(t*3)),lid:p<.21?0:1,caw:p>2.9&&p<3.6?.7:0});
  for(let i=0;i<b.d.length;i++){
    const j=CROW.indexOf(b.d[i]);
    if(j>=0)b.d[i]=FIRN[5+j];
  }
  b.outline(INK);b.canvas(c);
  g.drawImage(c,rn(x)-23,rn(y)-29);
}
function passTrap(s,X,Y,w,t){
  const u=PASS_WING,x=X(u),y=Y(ground(u)),wing=G.taken.snowWing;
  if(x>=-60&&x<=w+60){
    const c=made('rimeTrap',()=>{
      const b=new Buf(94,57),r=HUE.wood,m=HUE.iron;
      // Полоз и обе стойки лежат на одном склоне. Подкладка под
      // капканом опирается на стойки даже после отлёта Белыша.
      const base=i=>50+rn(ground(u+i-47)-ground(u));
      const runner=[5,base(5)-18,7,base(7)-10,15,base(15)-2,70,base(70)-2,
        78,base(78)-4,86,base(86)-12,87,base(87)-20];
      b.path(runner,r[1],5);
      b.path(runner.map((a,i)=>i%2?a-1:a),r[5],2);
      const planks=[11,24,33];
      for(const h of planks){
        const a=h===11?12:19,z=h===11?78:73;
        b.line(a,base(a)-h,z,base(z)-h,r[1],7);
        b.line(a,base(a)-h-2,z,base(z)-h-2,r[5],2);
        b.line(a,base(a)-h,z,base(z)-h,r[3],3);
      }
      for(const X of [25,67]){
        const y=base(X);
        pole(b,X-2,y-40,y-1,5);
        for(const h of planks){
          b.rect(X-1,y-h-1,3,3,m[1]);b.set(X,y-h,m[5]);
        }
        bind(b,X-3,y-7);
        passDust(b,X,y-40,5,3);
        passDust(b,X,y,9,4);
      }
      return b.canvas();
    });
    g.drawImage(c,x-47,y-50);
    if(!wing){
      const buried=s.slideBuried;
      if(buried){
        const m=made('rimeBuried',()=>{
          const b=new Buf(108,60);passDust(b,54,56,52,48,6,452);passDust(b,65,57,38,21,6,14);return b.canvas();
        });
        g.drawImage(m,x-54,y-56);
      }
      const lift=buried?33:15;
      passPaleBird(s,x-2,y-lift,t,false);
      northLine(x-4,y-lift,x+13,y-lift+4,'#644231',2);
      northPixel(x-6,y-lift-1,7,2,'#d7ad5e');
      if(!buried){
        northLine(x-13,y-13,x-8,y-5,'#979791',2);northLine(x+9,y-14,x-9,y-6,'#293332',3);
        for(let i=0;i<5;i++)northPixel(x-5+i*3,y-8-i,1,3,'#ccc7a5');
      }
      const k=rn(Math.cos(t*3)*2);
      northPixel(x+3,y-lift-22+k,7,1,'#ffec93');northPixel(x+6,y-lift-25+k,1,7,'#ffec93');
    }
  }
  if(!wing)return;
  // На перевале ноги Белыша сходятся с настом в двух разных точках:
  // над левым резным зверем и на самом коньке. Обе позы сохраняются.
  const ledge=5174,ridge=5221,roof=ground(5220),gift=G.taken.snowGift;
  const edge=roof-passSnowRise(ledge-5220),crest=roof-passSnowRise(ridge-5220);
  if(s.flight){
    const f=s.flight/4.4,z=Math.max(0,(f-.9)*10);
    const k=f+.1*z*z*(1-z),lift=Math.sin(Math.PI*k)*(94+3*Math.cos(t*19));
    passPaleBird(s,X(lerp(u-2,ledge,k)),Y(lerp(ground(u)-s.takeoff,edge,k)-lift),t,Math.min(1,f*28,(1-f)*28));
  }else if(X(ledge)>-88&&X(ledge)<w+40){
    const hop=s.hop?s.hop/.44:gift?1:0,k=smooth(hop),arc=s.hop?Math.sin(Math.PI*hop):0;
    passPaleBird(s,X(lerp(ledge,ridge,k)),Y(lerp(edge,crest,k)-19*arc),t,.58*arc);
  }
  if(!gift&&X(5172)>-16&&X(5172)<w+16){
    const x=X(5172),y=Y(ground(5172));
    northPixel(x-4,y-8,9,5,'#5d4423');northPixel(x-3,y-10,7,9,'#f9d687');
    northPixel(x-2,y-8,5,5,'#694137');northPixel(x-2,y-9,3,1,'#ffffcb');
    const q=rn(Math.cos(t*3)*2);northPixel(x-3,y-16+q,7,1,'#fff89d');northPixel(x,y-19+q,1,7,'#fff89d');
  }
}
function passClapper(s,X,Y,t){
  const x=X(PASS_BELL),y=Y(ground(PASS_BELL));
  const swing=.205*Math.sin((t-s.bellAt)*14)*Math.min(1,s.bell*2);
  // Верхний брус держит серьгу. Край таблички ниже размаха языка.
  const post=made('rimePost',()=>{
    const b=new Buf(40,78),r=HUE.wood;
    stanchion(b,4,77,5,5,385,{r});
    brace(b,4,29,23,10,5,386,{r});
    joist(b,1,36,6,6,387,{r});
    b.rect(3,5,32,2,FIRN[6]);b.rect(7,5,23,1,FIRN[7]);
    bind(b,1,13,8);bind(b,1,65,8);
    brace(b,4,70,19,59,4,389,{r});
    joist(b,1,31,51,12,388,{r,k:-1});
    for(const y of [8,54,59]){
      b.rect(3,y-1,3,3,HUE.iron[1]);b.set(4,y,HUE.iron[5]);
    }
    for(let i=0;i<5;i++){
      const u=7+5*i;
      b.line(u,54,u+2,59,r[1],2);b.line(u,54,u+2,59,r[6]);
    }
    return b.outline(EDGE).canvas();
  });
  g.drawImage(post,x-20,y-76);
  const c=made('rimeBell',()=>{
    const b=new Buf(24,26),r=HUE.gold;
    b.ellipse(12,20,3,4,r[4]);
    b.poly([2,20,6,15,7,6,12,2,17,6,18,15,22,20],r[1]);
    b.poly([9,17,10,5,12,3,16,6,18,16],r[3]);
    b.line(14,6,16,15,r[5],2);
    for(const i of [6,16,19])b.rect(i===6?7:4,i,i===6?10:17,1,r[4]);
    b.rect(3,19,17,2,r[4]);b.rect(11,19,8,1,r[5]);
    b.outline(INK);return b.canvas();
  });
  g.save();g.translate(x+4,y-67);g.rotate(-swing);
  northPixel(-1,0,2,15,'#959172');
  g.drawImage(c,-12,11);g.restore();
  northPixel(x+2,y-69,4,4,'#352420');northPixel(x+3,y-68,2,2,'#c69c61');
}
function northColdArt(X,Y,w){
  const s=northR(),t=G.ft;
  g.save();
  for(const x of PASS_WAVES)if(X(x)>-8&&X(x)<w+36)passRibbon(X,Y,s,x);
  if(X(PASS_BELL)>-40&&X(PASS_BELL)<w+40)passClapper(s,X,Y,t);
  passTrap(s,X,Y,w,t);
  huntCharms(s,X,Y,w);
  const hut=PASS_RIDGE.window;
  if(X(hut)>-135&&X(hut)<w+125){
    addLight(hut-27,ground(hut)-28,44,'#ffa33b',.52+.08*Math.sin(t*4.8),.6);
    if(!G.calm)for(let i=0;i<15;i++){
      const u=(i/15+t*.34)%1,r=rn(2+u*7),dx=rn(Math.sin(u*7-t*.8)*u*6);
      g.globalAlpha=(1-u)*.27;
      northPixel(X(hut-35)+dx-r-u*26,Y(ground(hut)-92-u*46),r*2,r,'#c7cfcc');
    }
    g.globalAlpha=1;
  }
  if(X(4951)>-136&&X(4951)<w+136)addLight(PASS_RIDGE.tunnel+PASS_RIDGE.lamp,ground(4951)-50,57,'#ffbf5b',.71+.1*Math.cos(t*5),.54);
  for(const p of s.watch){
    const X0=X(p.x),Y0=Y(ground(p.x));
    if(X0<-48||X0>w+48)continue;
    if(p.silent||G.bossDead){
      if(p.silent){
        northPixel(X0-4,Y0-9,7,8,'#2e211d');northPixel(X0-1,Y0-9,3,8,'#73553b');
        northPixel(X0-4,Y0-10,7,2,'#b4cacf');
      }
      continue;
    }
    const charge=s.skadi?.perch===p?1.06:.42+.16*Math.cos(t*3+p.x);
    addLight(p.x,ground(p.x)-23,26,'#89e8f3',charge,.6);
  }
  const a=s.skadi;
  if(a){
    sagaLordArt.tools.hunt.skis(X,Y,a.x-a.face*13,a.y);
    sagaLordArt(a);
    if(a.t>.54&&!a.fired&&!a.hide){
      const x=X(a.x)+a.face*rn(Math.cos(a.aim)*27),y=Y(a.y)-35+rn(Math.sin(a.aim)*27);
      const n=rn(3+7*smooth((a.t-.64)/.44));
      northPixel(x-n,y,n*2,1,'#f6fff1');northPixel(x,y-n,1,n*2,'#f6fff1');
    }
  }
  if(s.snowdrift){
    const c=made('snowAtGate',()=>{
      const b=new Buf(168,76);
      for(const [x,w,h] of [[48,46,33],[104,43,42],[87,30,31],[63,53,18],[129,34,15]])passDust(b,x,69,w,h,6,x);
      return b.canvas();
    });
    g.drawImage(c,X(4812),Y(ground(4905))-66+rn(20*(1-s.snowdrift)));
  }
  g.restore();
}
function passCloud(i){
  return made('rfSmoke'+i,()=>{
    const r=[17,31,43,59][i],n=r*2+9,c=rn(n*.5),q=new Buf(n,n),s=r+24;
    for(let v=-r-3;v<=r+3;v++)for(let u=-r-3;u<=r+3;u++){
      const d=Math.hypot(u,v)+(vnoise(u/8,v/9,s)-.5)*7;
      if(d>r)continue;
      const k=(u-v)/r*.27+vnoise(u/12,v/14,s+3)*.51+vnoise(u/4,v/5,s)*.25;
      const key=k>.85?7:k>.65?6:k>.36?5:4;
      q.set(c+u,c+v,FIRN[d>r-2?Math.max(4,key-1):key]);
    }
    return q.canvas();
  });
}
function passMass(s,X,Y,w,h,t){
  const u=s.avalanche,lead=X(u);
  if(!u||lead<-66||lead>w+490)return;
  // Гребень занимает лишь миг. После удара задний край уходит,
  // и герой видит, где он встал и что произошло с волками.
  g.save();
  const close=clamp(1.05-Math.abs(P.x-u)/134,.4,1);
  if(s.swept.has(P))g.globalAlpha=Math.min(.52,close);
  for(let i=0;i<64;i++){
    const layer=i%3,dx=rn((i/3|0)*15+Math.sin(t*7+i)*8);
    const x=lead-dx,j=(i>6?1:0)+(i>24?1:0)+Number((i&1)>0);
    if(x<-65||x>w+70)continue;
    const c=passCloud(j),lim=rn(22+smooth(dx/144)*72);
    const y=Y(ground(u-dx))+rn(9-layer*(lim*.5)+Math.sin(4*t+i*.7)*8);
    g.drawImage(c,x-rn(c.width*.52),y-rn(c.height*.54));
  }
  g.globalAlpha=1;
  for(let i=0;i<92;i++){
    const k=(t*.93+i*.073)%1,x=lead-162*k+hash2(i,1,16)*47;
    const y=Y(ground(u))+8-rn(k*127+32*Math.sin(k*8+i*6));
    if(y>Y(ground(u-x+lead)))continue;
    const a=1+i%3;northPixel(x,y,a,a,i%5?'#dde9ec':'#97bbcd');
  }
  g.restore();
}
function northSnow(X,Y,w,h){
  const s=northR(),t=G.ft;
  g.save();
  passCracks(s,X,Y,w);
  for(const a of s.snowprints){
    g.globalAlpha=clamp(a.life*.12,0,.75);
    const x=X(a.x),y=Y(a.y)+1+2*Number(a.off);
    northPixel(x-a.width/2,y,a.width,1,a.beast?'#3b5f73':'#7b969f');
    if(a.beast)northPixel(x+2,y,1,1,'#314858');
  }
  const guest=s.wind||0;
  const n=G.calm?24:rn(67+guest*76);
  for(let i=0;i<n;i++){
    const u=hash2(i,1,7),v=(hash2(i,2,7)*h+t*(u*33+12))%h,
      a=hash2(i,3,7)*w-t*(u*24+9)-V.ex*(.2+u*.58)+Math.sin(t*1.3+i)*8;
    g.globalAlpha=.22+.68*u;
    const x=((a%w)+w)%w;
    northPixel(x,v,u>.89?2:1,1,u>.78?'#e1f3f4':'#cfe8e9');
  }
  if(guest>.035&&!G.calm)for(let i=0;i<49;i++){
    const x=((hash2(i,3,19)*w-t*(247+i%5*61))%w+w)%w,z=rn(G.cam.x+x);
    const y=Y(ground(z))-rn(i%4===0?(t*20+i*37)%140:2+17*(1+Math.cos(i+t*2)));
    g.globalAlpha=guest*.52;northPixel(x,y,3+i%11,1,'#dbf3f5');
  }
  const dx=P.x+P.face*7,dy=P.y-39;
  if(!G.calm&&!G.inBoss&&(P.state==='move'||P.state==='block')){
    const u=t%2.88;
    if(u<1)for(let i=0;i<6;i++){
      const j=u-i*.063;if(j<0)continue;
      g.globalAlpha=.35*(1-u);
      northPixel(X(dx)+(P.face*16-23*guest)*j,Y(dy)-9*j+Math.cos(i*3),2+rn(5*j),2+rn(j*4),'#d0e6ea');
    }
  }
  g.globalAlpha=1;
  passMass(s,X,Y,w,h,t);
  for(const p of s.powder){
    // Рваный клуб пухнет и редеет, как дым: два соседних размера переходят друг в друга.
    const u=p.t/p.life;
    puffAt(puffs(SNOWPUFF),X(p.x),Y(p.y),p.r*(.62+u)*.62-1.1,.82*(1-u)**1.4,p.r*9&1?1:2);
  }
  g.restore();
}
function passMeter(s,w,h){
  if(s.chill<.09||G.inBoss)return;
  const tiny=w<355,x=tiny?8:rn(w*.5-39),v=tiny?56:10;
  const q=rn(s.chill*71);
  g.save();
  g.globalAlpha=clamp(s.chill*5,0,1);
  northPixel(x+4,v-2,76,6,'#10181f');northPixel(x+5,v-1,74,4,'#405366');northPixel(x+7,v,q,2,'#a5e1fa');
  for(const t of [23,47])northPixel(x+6+t,v,1,2,'#233440');
  for(const d of [1,-1]){
    northLine(x-4,v-d*2,x+4,v+d*2,'#131d2b',3);
  }
  northLine(x,v-5,x,v+5,'#18273c',3);
  for(const d of [1,-1]){
    northLine(x-4,v-d*2,x+4,v+d*2,'#d7f4ff');
    northPixel(x-1,v+d*4,3,1,'#d7f4ff');
  }
  northLine(x,v-5,x,v+5,'#d7f4ff');
  g.restore();
}
/* Охота кончается перед огнём. Дозор не забегает в торговые
   ряды. Только что отбитый зверь может докатиться туда по инерции. */
const PASS_BEATS=[[416,1830],[2154,3453],[3760,4865],[5364,5965]];
LANDS.pass.fence=f=>{
  const q=PASS_BEATS.find(([a,z])=>f.home>=a&&f.home<=z);
  if(!q||f.minion||f.boss)return;
  f.lo=Math.max(q[0],f.lo);f.hi=Math.min(q[1],f.hi);
};
function passPatrol(f,kind){
  if(kind==='enchanted')Object.assign(f,{title:'Ледяной рыцарь',enchant:'ice',coatT:Infinity});
  const q=PASS_BEATS.find(([a,z])=>f.home>=a&&f.home<=z);
  if(!q)return;
  const [a,z]=q,step=f.update,can=f.sees;
  f.sees=function(){return P.x>a-16&&P.x<z+16&&can.call(this);};
  f.update=function(dt){
    if(!this.dead&&(P.x<a-42||P.x>z+42)&&['chase','alert','aim','crouch'].includes(this.state)){
      this.aware=false;this.callT=0;this.plan=[];this.set('idle');
    }
    step.call(this,dt);
    if(this.type==='warg'&&this.state==='over')this.x1=clamp(brink(this.x1,15),a,z);
  };
}
