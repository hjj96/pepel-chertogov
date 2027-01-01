'use strict';
/* Дождевые бочки, хрупкие стропила и мачта у третьей сваи. */
class SaltAsh extends Ashen{
  trim(p,s){
    // Вода из бочки пропитала одежду героя. Зольник заслоняет
    // грудной уголёк, когда мокрый рыцарь подходит вплотную.
    if(s==='chase'&&this.shelter){
      const k=this.shelter;
      p.nod+=28*k;p.ln-=7*k;p.two*=1-k;p.bx=lerp(p.bx,2,k);p.by=lerp(p.by,4,k);
      p.ax+=k*6;p.ay+=k*2;p.wa+=k*18;p.jaw*=1-k;
    }
    if(s==='atk'&&this.atk===SV.puff&&!this.done&&this.t>SV.puff.to){
      const k=Math.sin(Math.PI*smooth((this.t-SV.puff.to)/.54));
      p.nod+=k*32;p.ln+=k*8;p.jaw+=k*.66;p.by+=k*4;
    }
  }
  update(dt){
    const wet=P.soak>0&&this.dist()<79&&this.state==='chase'&&!this.far();
    this.shelter=clamp((this.shelter||0)+(wet?5:-7)*dt,0,1);
    if(wet)this.puffT=Math.max(this.puffT,.45);
    super.update(dt);
  }
}
NORTH_KINDS.ashen=SaltAsh;
function saltSpawn(){
  const foes=sagaSpawn('holm2'),s=northR();
  const foe=(k,x,o={})=>{const f=sagaFoe(k,x,o);foes.push(f);return f;};
  for(const x of [298,389,695,789,994,1066,1480])foe('ashen',x,{pile:true});
  foe('ashDog',887,{sight:125});foe('ashDog',1202,{sight:99});
  foe('bow',838,{ledge:ledge('holm2-deck2'),sight:174});
  foe('torch',1009,{ledge:ledge('holm2-deck3'),sight:155});
  if(!G.taken.drowned){
    s.helmsman=foe('drowned',1908,{sight:151});
    s.helmsman.wetT=Infinity;
  }
  s.rig=G.taken.saltRopes?1:0;s.rigTime=0;
  s.breaks=[];s.sea=0;s.drops=[];s.bells=0;s.bellTime=0;
  for(const q of SALT_ROOMS){q.k=0;q.was=false;}
  TREADS.length=0;
  return foes;
}
function spillBrine(x){
  const y=ground(x);
  snd('splash',x);snd('crack',x,.57);
  for(let i=0;i<42;i++){
    const v=(i/21-1)*153;
    part(x+rnd(-9,9),y-rnd(9,24),v,rnd(-142,-53),rnd(.4,.8),pick(C.water),{g:451,wet:true,s:i%3===0?2:1});
  }
  const s=northR();s.drops.push({x,t:3});
  if(Math.abs(x-P.x)<46&&P.y>y-42){P.soak=SOAKT;P.burn=P.singe=0;}
  for(const f of G.foes)if(!f.dead&&Math.abs(f.x-x)<61&&f.y>=y-40){
    if(f.northKind==='ashen')f.snuff(Math.sign(f.x-x),true);else f.wetT=G.t+8;
    if(f.northKind==='ashDog'){
      f.cool=Math.max(f.cool,.89);snd('sizzle',f.x,.51);
      for(let j=0;j<7;j++)part(f.x+j*4-12,f.y-15,4-j,-19-j*3,.45+j*.04,SOOTFLAKE[2],
        {g:-13,drag:.6,floor:false});
    }
  }
}
function saltBreak(p){
  const s=northR();if(!s)return;
  if(p.k==='saltTub')spillBrine(p.x);
  if(p.k==='saltRoof'){
    const l=ledge(p.id);if(!l)return;
    const a=rn(p.x-9),b=rn(p.x+8);
    s.breaks.push({x0:l.x0,x1:l.x1,t:.25});
    for(const x of [a-31,b,a+39])FX.embers(x,-l.h+12,7,44);
    snd('crumble',a);shake(3);
  }
  if(p.k==='saltPin'&&!s.rig){s.rigTime=.001;snd('creak',SALT_PIN);snd('rip',SALT_PIN);}
}
function saltRoofStep(s,dt){
  const q=!P.air&&P.state!=='die'?ledgeAt(P.x,P.y):null;
  for(const p of G.props){
    if(p.k!=='saltRoof'||p.s!=='ok')continue;
    const l=ledge(p.id);if(!l)continue;
    if(!l.crack&&q===l){
      l.crack=p.slot===1?2.45:p.slot===2?1.84:1.55;
      if(p.hp<KIND.saltRoof.hp)l.crack*=.55;
      l.wait=0;snd('creak',P.x,.92);
    }
    if(!l.crack)continue;
    l.crack-=dt;l.wait-=dt;
    if(l.wait<0){
      const x=rnd(l.x0+4,l.x1-4);
      l.wait=clamp(.24*l.crack,.095,.47);
      p.sh=.078;snd('knock',x,.5);
      crumbs(x,-l.h+31,'wood',5,1,.43);
      for(let i=0;i<7;i++)part(x+rnd(-7,7),-l.h+37,rnd(-8,8),rnd(-4,20),.77,pick(C.ash),{g:140});
    }
    if(l.crack<=0)smash(p,P.face,.7);
  }
  s.breaks=s.breaks.filter(q=>{
    if((q.t-=dt)>0)return true;
    for(const f of G.foes)if(!f.dead&&f.x>q.x0-9&&f.x<q.x1+9&&f.y>ground(f.x)-25){
      northWound(f,157,{w:2,poise:56,heavy:true,fell:true});
    }
    snd('thump',(q.x0+q.x1)/2);return false;
  });
}
function saltStep(s,dt){
  if(!s||G.trans||P.state==='die')return;
  stepHomes(dt);updSoak(dt);saltListen(s,dt);
  for(const q of TREADS)q.t+=dt;while(TREADS.length&&TREADS[0].t>16)TREADS.shift();
  saltRoofStep(s,dt);
  s.drops=s.drops.filter(q=>(q.t-=dt)>0);
  if(s.rigTime>0&&!s.rig){
    s.rigTime+=dt;
    if(s.rigTime>.94){
      s.rig=1;G.taken.saltRopes=1;saveGame();
      snd('slam',SALT_RIG);snd('splash',SALT_RIG);
      shake(4);kick(0,6);
      for(let i=0;i<62;i++){
        const x=SALT_RIG-rnd(0,131);
        part(x,-7,rnd(-60,45),rnd(-110,-21),.9,pick(C.water),{g:260,wet:true,s:2});
      }
      for(const f of G.foes)if(!f.dead&&f.x>SALT_RIG-149&&f.x<SALT_RIG+18)
        northWound(f,177,{w:3,poise:96,crit:true,fell:true,heavy:true});
    }
  }
  if(s.leap>0&&s.leap<.15&&!s.sea){
    s.sea=1;snd('splash',1693);FX.ring(1693,0,14,'#ffb74d',.34);
    for(let i=0;i<16;i++)part(1693,0,rnd(-31,31),rnd(-109,-40),.88,pick(C.water),{g:302,wet:true});
  }
}
function saltBack(X,Y,w,dt,SX,SY){
  const s=northR();if(!s)return;
  for(const a of SALT_SMOKE)a.put(X(a.x),Y(-a.h),w,G.t);
  const cups=smooth(SALT_ROOMS[0].k||0),shed=smooth(SALT_ROOMS[1].k||0);
  // За входной дверью — другая стена. Переносим ореолы вместе с окнами.
  for(const [x,h,d,k] of [[506,42,60,1-cups],[591,40,52,1-cups],[535,54,76,cups],[1417,35,48,1-shed]])
    if(k&&X(x)>-d&&X(x)<w+d)addLight(x,-h,d,'#ffad54',k*(.55+.04*Math.cos(G.t*9+x)),.25);
  for(const [i,{x,h,r,room}] of SALT_OVENS.entries()){
    const u=X(x),v=Y(-h),k=room?smooth(room.k||0):1;
    if(!k||u<=-r||u>=w+r)continue;
    fireSm.put(u,v-3,i*.17,.42);
    for(const a of [-7,-4,4,7]){
      const t=G.t*8+x+a*1.72;
      northPixel(u+a-1,v-3-rn(1.5+Math.sin(t)),2,1,Math.cos(t)>.2?'#ffcd72':'#ec6a22');
    }
    addLight(x,-h-7,r,'#ffad54',k*(.58+.07*Math.cos(G.t*9+x)),.25);
  }
  drawTreads(X,Y,w);drawFlakes(w,V.h,V.ex,V.eh,0);
  if(X(SALT_RIG)>-130&&X(SALT_RIG)<w+196&&!s.rig){
    const t=clamp(s.rigTime/.94,0,1),v=t*t;
    const a=X(SALT_RIG),b=Y(-10);
    const q=1.66*v,sg=Math.sin(q),cg=Math.cos(q);
    // Снасти сходятся на перевязке реи. После удара задний
    // конец выскальзывает из обуха и тянется за падающей мачтой.
    const hx=a-8*cg-147*sg,hy=b-147*cg+8*sg;
    g.save();g.globalAlpha=1-smooth(clamp((t-.85)/.15,0,1));
    for(const [x,h] of SALT_STAYS){
      const loose=x>SALT_RIG;
      let vx=X(x),vy=Y(-h);
      if(loose&&t){
        vy+=(b-vy)*smooth(clamp(t*1.6,0,1));
        const length=Math.hypot(x-SALT_RIG+8,157-h);
        vx=Math.min(vx,hx+Math.sqrt(Math.max(0,length*length-(vy-hy)**2)));
      }
      const sag=v*(loose?6:34),mx=rn((vx+hx)/2),my=rn((vy+hy)/2+sag);
      northLine(vx,vy,mx,my,'#201611',2);northLine(mx,my,hx,hy,'#201611',2);
      northLine(vx,vy-1,mx,my-1,'#655038');northLine(mx,my-1,hx,hy-1,'#655038');
    }
    if(!t){northLine(a-6,b-111,X(SALT_PIN),Y(-38),'#241f16',2);northLine(a-6,b-112,X(SALT_PIN),Y(-39),'#987050');}
    g.translate(a,b);g.rotate(-q);
    g.drawImage(saltRafter(G.calm?0:1+Math.floor(G.t*5)%16),-72,-160);
    g.restore();
  }
  saltCabinLife(s,X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);
}
function saltMid(X,Y,w){
  drawHomes(X,Y,w);
  // Блики лежат на воде. Передний план затем закроет их до
  // пикселя по контуру опор, провисших верёвок и берегов.
  if(!W.piers.some(p=>X(p.a)<w&&X(p.z)>0))return;
  for(const p of W.piers)if(X(p.a)<w&&X(p.z)>0)g.drawImage(p.cv,X(p.a),Y(1));
  drawGlints(X,Y,w,x=>W.piers.some(p=>p.a<=x&&x<p.z),{h:0,L:91,c:['#e88a4c','#ffd08a'],n:6});
  if(G.fires[northFires('holm2')[0].i])glowPath(X,Y,222,'#ffb45a',.74,{w:9,n:18,h:-4});
}
function saltFront(X,Y,w,dt,SX,SY,show,vis){
  const s=northR();
  for(const q of s.drops)for(let i=0;i<15;i++){
    const x=rn(q.x+(i-7)*5);
    g.globalAlpha=clamp(q.t,0,1)*.84;northPixel(X(x),Y(ground(x))+i%3-2,4,1,i%3?'#7b9396':'#b9c9b8');
  }
  g.globalAlpha=1;drawFlakes(w,V.h,V.ex,V.eh,1);
  sagaFront(X,Y,w,dt,SX,SY,show,vis);
}
KIND.saltPin={w:19,h:39,hp:1,mat:'wood',n:6,stump:6,art(b,x,y,seed){
  stanchion(b,x,y,y-36,9,seed);joist(b,x-8,x+9,y-36,6,seed);
  for(let i=0;i<6;i++)b.rect(x-6,y-30+2*i,13,1,RAFT_NET[i%2+2]);
  b.path([x-7,y-29,x+6,y-19,x+9,y-11,x+3,y-14],hex('#a93922'),3);
  b.path([x-7,y-29,x+6,y-19],hex('#ef9c45'));
}};
function saltPrompt(){
  const s=northR();
  if(northNear(SALT_BELL,87))return {x:SALT_BELL,s:'Ударить в рынду',run:()=>saltRing(s)};
  if(northNear(SALT_ASTRID,0,34))return {x:SALT_ASTRID,s:'Астрид',run:saltMeet};
  for(const p of G.props)if(p.s==='ok'&&northNear(p.x,0)){
    if(p.k==='saltPin'&&!s.rig)return {x:p.x,s:'Перерезать снасть',run(){smash(p,-1,.81);}};
    if(p.k==='saltTub'&&!(P.soak>6))return {x:p.x,s:'Окатиться водой',run(){douse(p.x);}};
  }
  return sagaPrompt();
}
(function saltGround(){
  const d=LANDS.holm2,T=d.tables,old=LANDS.holm,air=(i,x)=>({...old.tables.AIR[i],x});
  Object.assign(T,{
    AIR:[air(2,0),air(3,247),air(4,370),air(5,513),air(6,925),air(7,1214),
      air(4,1390),air(3,1558),air(2,1810),air(7,2010),air(8,2150)],
    TREES:[[270,201],[401,227],[655,173],[799,214],[941,217],[1067,181],[1250,190],[1493,237],[2100,208]]
      .map(([x,h],i)=>cinderTree(x,h,370+i)),
    MISTS:[[3,310,1,37,.41,5,84],[641,1110,8,35,.28,-6,77],[1514,2105,0,43,.48,6,91]],
    SHAFTS:[],FORE:[[313,'hstake',0],[678,'hbeam',1],[1096,'hwheel',0],[1485,'hbeam',0],[2073,'hstake',1]],
    GLOWS:[],PUDDLES:[[306,16],[955,18],[1615,13],[1795,23]],
    RAVENS:[[263,45],[492,123],[1087,82],[1438,138],[2048,42]]
  });
  const a={id:'holm2',tables:T};
  for(let i=1;i<=3;i++){
    const l=T.LEDGES[i];l.breakable=true;
    T.PLACES.push(['saltRoof',rn((l.x0+l.x1)/2),{on:8,id:l.id,roadDeck:1,slot:i,seed:i*71}]);
  }
  for(const x of SALT_VATS)T.PLACES.push(['saltTub',x,{seed:x}]);
  T.PLACES.push(['saltPin',SALT_PIN,{once:'saltRopes'}]);
  belowThings(a,0,'lamp:1270,1663,2089 keg:1719 barrel:647,834 jar:968,1635 crate+sack:1513 bones:1025');
  belowThings(a,98,'crate:546 sack:575');
  belowThings(a,116,'jar:897');
  belowThings(a,82,'sack:1123');
  Object.assign(d.nums,{WORLD_UP:550,FRONT_UP:212,FRONT_H:488,surfaceAt:x=>x<247||x>=406&&x<665||x>=1263&&x<1454||x>=1518&&x<2056?'bridge':x>=1180&&x<1263||x>=2056?'stone':'grass'});
  Object.assign(d,{indoor:false,lays:old.lays,water:[1518,2056],hush:()=>.7,sunArt:holmSun,sun:[.5,1900],
    dusk:old.dusk,dark:old.dark,pool:old.pool,poolLit:old.poolLit,fall:x=>homeAt(x)?null:ASHFALL,dust:NONE,gold:NONE,
    build:buildSalt,spawn:saltSpawn,soot:(k,b,a)=>{if(!k.startsWith('salt'))sootOn(k,b,a);},after:null,far:null,
    sow(R,put,free){for(let x=256;x<2130;x+=R.range(11,26))if(free(x)&&surfaceAt(x)==='grass')put(0,x,R()<.5?7:8);},
    tread:(x,y)=>holmTread(x,y,u=>surfaceAt(u)==='grass'),
    back:saltBack,mid:saltMid,front:saltFront,over(w,h,dt){drawFlakes(w,h,V.ex,V.eh,2);sagaHud(w,h,dt);},
    smite(x0,x1,y1,w,o,y0,dir,seen){
      const n=sagaSmite(x0,x1,y1,w,o,y0,dir,seen);
      if(!o.foe&&!o.soft&&x1>SALT_BELL-9&&x0<SALT_BELL+9&&y1>=-134&&y0<=-97)return n+saltRing(northR());
      return n;
    },
    upd(dt){sagaUpdate(dt);saltStep(northR(),dt);},broke:saltBreak,prompt:saltPrompt
  });
})();
