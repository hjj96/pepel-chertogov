'use strict';
/* Два голоса перекликаются из тумана. У каждого свой огонёк.
   Погасить огонь можно и до боя. Однажды услышанный ответ остаётся. */
function reedVoice(v,p,a,notes){
  for(const [dl,f,d] of notes){
    for(const [k,n] of [[1,.165],[2,.043],[3,.018]])a.o({w:'sine',f:f*k*.979,f2:f*k,d,
      a:.18,v:v*n,dl,trem:4.7,pan:p,echo:.46});
    a.n({f:910,f2:760,d:d*.92,a:.15,v:v*.015,dl,pan:p,q:4,echo:.42});
  }
}
Object.assign(SFX,{
  seidrLow:(v,p,a)=>reedVoice(v,p,a,[[0,220,.94],[.76,293.66,1.56],[2,261.63,1.14]]),
  seidrHigh:(v,p,a)=>reedVoice(v,p,a,[[0,440,1.35],[1.08,392,.88],[1.78,329.63,1.3]])
});
const REED_SPAN=[
  [2692,2725,3,11],[2725,2956,11],[2956,3000,11,12]
].map(([x0,x1,h,h1],i)=>({x0,x1,h,h1,id:'reed-span'+i,on:[]}));
const reedRise=(s,i)=>smooth(s.span*3-i);
const REED_PATTERN=[0,1,2],REED_FARE=[1939,3428];
function reedInit(s){
  const t=G.taken;
  s.decoys=MOSS_WICKS.map(([x,h],i)=>({x,h,i,singer:s.singers[i],song:i?2.3:.36,voice:0,out:i===0&&!!t.mossSpan}));
  s.reeds=MOSS_SHIELDS.map((q,i)=>({...q,i,ring:0,bright:0,delay:0}));
  s.hang=t.mossSpan?3:0;s.span=t.mossSpan?1:0;
  for(const q of REED_SPAN){
    q.on.length=0;LEDGES.push({...walkLedge(q),off:!t.mossSpan});
  }
  s.mouth=t.mossFace?1:0;s.spark=t['tale-delta']?1:0;
}
function reedStrike(s,q){
  if(q.delay>0)return;
  q.delay=.54;q.ring=.95;
  const x=q.x,t=G.taken;
  snd('clang',x,.57);snd(['gem2','gem1','glint'][q.i],x,.86);
  FX.ring(x,-q.h,34,q.c,.46);
  if(t.mossSpan)return;
  if(REED_PATTERN[s.hang-1]===q.i)return;
  if(REED_PATTERN[s.hang]===q.i)s.hang++;
  else{
    s.hang=q.i===REED_PATTERN[0]?1:0;
    northTell('Солнце упало в воду. Вода напоила лес.',4);
    snd('knock',q.x,.73);
  }
  for(const d of s.reeds)d.bright=REED_PATTERN.indexOf(d.i)<s.hang?1:0;
  if(s.hang<3){
    northWhisper(x,['Первый отклик','Второй отклик'][s.hang-1]||'Тишина');
    return;
  }
  if(!s.decoys[0].out)reedSnuff(s,s.decoys[0],false);
  t.mossSpan=1;s.span=.001;t.offerings=northRelics()+1;
  snd('rumble',x);shake(2);saveGame();
  northTell('За последним деревом всплыла старая гать. Под щитом нашёлся дар ворону.',7);
}
function reedSnuff(s,v,struck,sprung=false){
  if(v.out)return;
  v.out=true;v.voice=0;
  const t=G.taken,f=v.singer;
  snd('wisp',v.x,.91);FX.ring(v.x,-v.h-16,49,'#b4ffdc',.6);
  if(!sprung)lamp(v.x,-v.h-16,77,'#b1eccd',.38);
  for(let i=0;i<(sprung?6:15);i++)part(v.x+rnd(-14,14),-v.h-16,rnd(-50,50),rnd(-96,-12),rnd(.5,1.1),pick(COLD.slice(1)),{g:89,glow:true,floor:false});
  if(struck&&!f.dead){
    northAid(f,35,'ice',22,62);
    jam(f,2);northWhisper(v.x,'Оборванная песня');
  }
  const key='snuff'+v.i;
  if(!t[key]){
    t[key]=1;
    if(t.snuff0&&t.snuff1){
      t.ironOre=northOre()+1;
      northTell('Оба голоса смолкли. В золе блеснул кусок руды.');
      northWhisper(v.x,'Руда');snd('got',v.x);
    }
    saveGame();
  }
}
function reedTick(s,dt){
  if(!s.reeds||G.trans||P.state==='die')return;
  for(const q of s.reeds){q.ring=Math.max(0,q.ring-dt);q.delay-=dt;}
  if(s.span>0&&s.span<1){
    const was=s.span;s.span=Math.min(1,s.span+dt*.65);
    for(const [i,q] of REED_SPAN.entries())if(was<(i+1)/3&&s.span>=(i+1)/3){
      snd('tapWood',q.x0,.92);ledge(q.id).off=false;
      for(let x=q.x0;x<q.x1;x+=28)plashAt(x,1.5);
    }
  }
  if(s.span)updWalks(dt,REED_SPAN);
  if(G.taken.mossFace)s.mouth=Math.min(1,s.mouth+dt*.77);
  if(G.taken.mossCry&&!s.caw&&s.gullT>0&&(s.gullT-=dt)<=0){
    s.caw=1;snd('wisp',1185,.64);snd('gem2',1172,.4);
  }
  if(s.launch>0){
    const u=1-s.launch/4.4;
    if(u>.3&&Math.random()<dt*11)ripple(1764+u*58,.48);
    if(u>.78&&!s.spark){s.spark=1;snd('glint',1829);FX.ring(1840,-42,27,'#fffdae',.57);northStory('delta');}
  }
  for(const v of s.decoys){
    if(v.freed){
      const f=v.freed;
      if(f.dead||f.y<=-37||Math.abs(P.x-f.x)>26||f.cool<1.17){f.noname=false;v.freed=null;}
    }
    if(v.out)continue;
    if(v.singer.dead){reedSnuff(s,v,false);continue;}
    if(Math.abs(P.x-v.x)>243)continue;
    v.voice=Math.max(0,v.voice-dt);v.song-=dt;
    if(v.song<=0){
      snd(v.i?'seidrHigh':'seidrLow',v.x,.96);
      v.voice=3.12;v.song=6.4;
    }
    if(!s.heard&&Math.abs(v.x-P.x)<122){
      s.heard=1;northTell('Вместо треска за углями слышно пение.',3.7);
    }
    if(Math.abs(P.x-v.x)<14&&!P.air&&P.y>=-5&&P.mud>5){
      reedSnuff(s,v,false,true);snd('shriek',v.x,.31);
      // Огонёк вылетает из того очага, на который наступил рыцарь.
      const f=new MossWisp(v.x,{high:15}),d=P.x<v.x?1:-1;
      f.aware=true;f.set('chase');f.cool=1.6;
      f.vx=d*58;f.vy=-101;f.face=-d;v.freed=f;f.noname=true;G.foes.push(f);
      northTell('Трясина! Оттолкнись и прыгай к корням.',3.6);
    }
  }
}
function reedSword(s,x0,x1,y0,y1,w,o,dir,seen){
  if(!s.reeds||o.soft||o.foe)return 0;
  let n=0;
  for(const q of s.reeds){
    if(q.delay>0||q.x+13<x0||q.x-13>x1||y1< -q.h-14||y0> -q.h+14||seen?.has?.(q))continue;
    seen?.add?.(q);reedStrike(s,q);n++;
  }
  for(const v of s.decoys)if(!v.out&&v.x+9>=x0&&v.x-9<=x1&&y1>=-34&&y0<=-5){reedSnuff(s,v,true);n++;}
  return n;
}


function reedCross(to){
  const u=REED_FARE[to],v=to?15:12;
  snd('plash',P.x);snd('creak',P.x,.8);P.inv=3;
  P.vx=P.vy=0;P.face=to?1:-1;P.air=false;pSet('cast');
  trans(()=>{
    P.x=P.safe=u;P.y=P.safeY=-v;P.skip=P.left=null;P.air=false;P.mud=0;P.lag=0;
    P.vx=P.vy=0;P.inv=1.5;pSet('move');if(P.cape)P.cape.on=P.plume.on=false;
    G.cam.x=camAt(u);G.cam.h=P.camH=v;G.taken.mossSail=1;
    snd('plash',u);ripple(u,2);saveGame();
  },'#111c1b',.59);
}
function reedPrompt(s){
  if(!s.reeds||G.trans||P.air||P.state!=='move')return;
  const T=G.taken;
  if(northNear(955,0,20)&&!T.mossFace)return {x:955,s:T.mossFish?'Отдать рыбину':'Заглянуть за воду',run(){
    if(!T.mossFish){northTell('У каменного рта связка рыбьих костей. От мостков пахнет сушёной рыбой.');snd('gurgle',P.x,.51);return;}
    s.mouth=.01;T.mossFace=1;snd('rumble',P.x,.8);snd('got',P.x);shake(1.6);
    FX.ring(955,-29,36,'#c7e9ad',.67);T.ironOre=northOre()+2;northWhisper(955,'Руда × 2');
    northTell('Старик раздвинул воду. Под каменным языком лежали два самородка.');saveGame();
  }};
  if(northNear(1186,18,16))return {x:1186,s:'Свистнуть в костяную чайку',run(){
    T.mossCry=1;s.gullT=.88;s.caw=0;snd('gem1',1186);
    northTell(T.mossFace?'Сквозь шум воды слышен сытый храп.':'У водопада отзывается голодный старик. Над домом на верёвке сохнет его завтрак.');
    FX.ring(1186,-43,27,'#f8e6bc',.51);saveGame();
  }};
  if(northNear(2129,14,18))return {x:2129,s:'Прочесть зарубки',run(){
    T.reedClue=1;saveGame();snd('knock',2129,.36);
    northTell('«Солнце упало в воду. Вода напоила лес». Три щита ждут удара стали.',6.5);
    for(const q of s.reeds)q.ring=.68;
  }};
  for(const q of s.reeds)if(northNear(q.x,q.base,17))return {x:q.x,s:'Ударить в щит · '+q.name,run(){reedStrike(s,q);}};
  if(s.spark)for(let i=0;i<2;i++)if(northNear(REED_FARE[i],i?15:12,19)){
    return {x:REED_FARE[i],s:i?'На паром к деревне':'Отплыть к последнему огню',run:()=>reedCross(1-i)};
  }
}
function reedBroke(p){
  if(p.k==='hangFish'&&!G.taken.mossFish){
    G.taken.mossFish=1;snd('got',p.x);northWhisper(p.x,'Вяленый окунь');
    northTell('С верёвки упали три рыбы. Две утащили вороны. Одну можно отнести под водопад.',6);
    saveGame();
  }
}


function reedBuckler(q,on){
  return made('reed-buckler'+q.i+'-'+on,()=>{
    const b=new Buf(40,40),x=20,y=20,I=HUE.iron;
    const c=on?hex(q.c):mix(hex(q.c),INK,.25),m=ramp('#221d16 #443925 #746449 #a08a60');
    wallShield(b,x,y,17,q.r,m,2);
    for(let i=0;i<16;i++){
      const a=i/16*TAU,u=x+Math.sin(a)*15,v=y+Math.cos(a)*15;
      b.ellipse(u,v,1.3,1.3,I[1]);b.set(u,v-1,q.r[2]);
    }
    if(!q.i){
      b.ellipse(x,y,7,7,c);
      for(let j=0;j<8;j++){
        const a=j/8*TAU; b.line(x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a)*12,y+Math.sin(a)*12,c,2);
      }
    }else if(q.i===1){
      for(const d of [12,20,28])b.path([10,d+2,14,d-2,18,d+1,22,d-2,26,d+1,30,d-2],c,2);
    }else{
      b.path([x,y-12,x,y+12],c,2);
      for(const d of [12,18,24]){const n=d===12?6:9;b.path([x-n,d+5,x,d-2,x+n,d+5],c,2);}
    }
    b.ellipse(x,y,4.4,4.4,I[0]);b.ellipse(x,y-1,3.8,3.8,on?hex(q.c):I[3]);
    b.set(x+1,y-3,CREAM);b.set(x+2,y-2,CREAM);
    b.outline(EDGE);return b.canvas();
  });
}
/* Сквозь огонь на последней ноте на миг проступает тот же лик,
   что у болотного огонька. Ось та же у костра, искр и вышедшего духа. */
function reedShade(v,x,y){
  const t=3.12-v.voice;
  const u=smooth((t-1.68)/.34)*(1-smooth((t-2.63)/.49));
  if(!u)return;
  const buf=v.buf??=new Buf(44,40),h=26;
  const flame=Array.from({length:6},(_,i)=>({x:22+Math.sin(G.ft*10+i*.63)*i*.67,y:h+5-i*4.4}));
  drawWisp(buf.clear(),22,h,{hot:.22*u,wide:.38*u,lid:u,jaw:Math.max(0,Math.sin(t*14)*.37),
    lx:clamp((P.x-v.x)/32,-1.7,1.7),ly:0},{flame});
  v.cv=buf.canvas(v.cv);g.save();g.globalAlpha*=u*.96;
  g.drawImage(v.cv,x-22,y-15-h);g.restore();
}
function reedDraw(s,X,Y,w){
  if(!s.reeds)return;
  for(const q of s.reeds){
    const x=X(q.x);if(x< -58||x>w+58)continue;
    const d=G.calm?0:rn(Math.sin(G.ft*1.6+q.x)*1.25+q.ring*6*Math.sin(q.ring*24));
    const length=q.hook-q.h-12,rise=rn(length-Math.sqrt(length*length-d*d));
    const on=!!q.bright||s.span>0,y=Y(-q.h-rise);
    for(const a of [-4,3])northLine(x+a,Y(-q.hook),x+d+a,y-12,'#ab8b54');
    g.drawImage(reedBuckler(q,on),x-20+d,y-20);
    const glint=(Math.sin(G.ft*2+q.i*3.2)+1)*.12+(on?.48:.12)+q.ring*.38;
    addLight(q.x+d,-q.h-rise,39,q.c,glint,.18);
    if(!on&&G.ft%3.8<.45)northPixel(x+d+8,y-11,3,1,'#ffecaf');
  }
  for(const v of s.decoys){
    const x=X(v.x),y=Y(-v.h);
    if(x<-128||x>w+128||v.out)continue;
    if(v.i===0&&s.span)continue;
    g.drawImage(SPR.camp,x-23,y-17);
    fireMid.put(x,y-6,2.2+v.i*.23);
    addLight(v.x,-v.h-16,73,'#dad36d',.62,.24);
    reedShade(v,x,y);
    const t=v.voice;
    if(t>0){
      const u=1-t/3.12,f=v.singer;
      const mouth=f.head?[f.wx(f.head[0])+4*f.face,f.wy(f.head[1])+3]:[f.x,f.y-32];
      for(let j=0;j<6;j++){
        const k=(u*1.32+j/6)%1;
        const a=X(lerp(mouth[0],v.x,k)),b=Y(lerp(mouth[1],-v.h-16,k)-Math.sin(k*Math.PI)*(25+Math.sin(k*14+u*5)*11));
        northPixel(a,b,1+j%2,2,'#ced780');if(j===3)glowAt(g,a,b,10,'218,237,135',.52);
      }
    }
  }
  if(s.span&&X(2989)>-64&&X(2692)<w+64){
    for(const [i,q] of REED_SPAN.entries()){
      const u=reedRise(s,i);if(!u)continue;
      drawWalks(X,y=>Y(y+15*(1-u)),w,[q]);
    }
  }
  if(s.spark){
    for(const [x,h] of MOSS_BEACONS){
      if(X(x)<-64||X(x)>w+64)continue;
      const k=G.calm?0:Math.sin(G.ft*4+x),u=X(x),v=Y(-h),n=4+rn(k);
      northPixel(u-1,v+2-n,3,n,'#dabb74');northPixel(u,v+3-n,1,n-1,'#fff6bb');
      addLight(x,-h,44,'#ffd972',.81+.06*k,.37);
    }
  }
}
function reedFront(s,X,Y,w){
  if(!s.reeds)return;
  if(s.span&&X(2989)>-42&&X(2692)<w+42){
    // Щитки на торцах досок поднимаются из трясины вместе со средней секцией.
    const u=reedRise(s,1),at=walkH(REED_SPAN[1]);
    if(u){
      g.save();g.globalAlpha*=u*.85;
      for(const [i,q] of s.reeds.entries()){
        const x=2740+i*100,y=1-at(x)+15*(1-u);
        g.drawImage(reedBuckler(q,true),X(x)-9,Y(y),18,18);
        addLight(x,y+9,32,q.c,.47*u,.16);
      }
      g.restore();
    }
    for(const x of [2715,2774,2821,2874,2924,2978]){
      // Из воды выступает только верх сваи. Шляпка идёт вровень с прогоном.
      const i=REED_SPAN.findIndex(q=>q.x0<=x&&q.x1>x),h=walkBase(REED_SPAN[i],x);
      const p=X(x),v=Y(-h+5+15*(1-reedRise(s,i))),n=Y(-h+16)-v;
      if(n<=0)continue;
      northPixel(p-2,v,5,n,'#211b13');northPixel(p,v,2,n-1,'#69553b');northPixel(p-2,v,4,1,'#a78248');
    }
  }
  if(s.launch>0||s.spark){
    const u=s.launch>0?1-s.launch/4.4:1;
    const k=clamp((u-.14)/.24,0,1),x=rn(1764+59*Math.pow(u,.82)),y=-24+28*smooth(k)+rn(Math.sin(G.t*3)*1.6*k);
    if(X(x)<-41||X(x)>w+41)return;
    const a=X(x),b=Y(y);
    northPixel(a,b-20,1,16,'#65452e');
    for(let j=0;j<11;j++)northPixel(a+1,b-19+j,1+rn(j*.88),1,'#f0d998');
    for(let j=0;j<5;j++)northPixel(a-13+j,b-6+j,26-2*j,1,j===0?'#d19a4d':j===2?'#8f673e':'#533320');
    if(k>.95){northPixel(a-17,b,33,1,'#729c98');northPixel(a-27,b+3,15,1,'#7f9b9c');}
  }
}
