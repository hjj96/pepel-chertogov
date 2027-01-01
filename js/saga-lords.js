'use strict';
/* Владыки дальних земель. Движок боя задаёт опору, сторону и долю приёма.
   Здесь только рисунок. У каждого актёра свой скелет, след оружия и ткань.
   Опорные моменты в секундах из постановок «Замысла» — конец замаха,
   касание и задержка перед возвращением в стойку. */
const sagaLordArt = (() => {
  const rigs = new WeakMap(), pi = Math.PI, sin = Math.sin, cos = Math.cos;
  const unit = u => clamp(u, 0, 1), ease = u => smooth(unit(u)), step = (a,b,u) => ease((u-a)/(b-a));
  const lords = {
    noon:     {look:'noon', idle:'noIdle', swing:['noReap',.72,.86,1.15], glow:'#ffd573'},
    ferryman: {look:'grave', idle:'grIdle', cast:['grToll',.6,.7,1.9], glow:'#c5ff87', walk:false, trail:false, lamp:false},
    spinner:  {look:'spinner', glow:'#ff4855', trail:false, lamp:false},
    sol:      {look:'sol', idle:'soIdle', swing:['soCut',.52,.63,.90], glow:'#ffb53b'},
    mani:     {look:'mani', idle:'maIdle', swing:['maCut',.50,.61,.90], glow:'#92d7ff'},
    thunder:  {look:'sgThunder',size:[268,206,132,165],idle:'stIdle',swing:['stCall',1.72,1.90,2.3],glow:'#b4eaff'},
    lordking: {look:'runeking', idle:'kgStand', swing:['kgCutA',.58,.70,1.02,'rksword'],
      cast:['kgWave',.58,.7,1.14,'rksword'], shot:['kgBow',.64,.68,.84,'rkbow'], leap:['kgSlam',.92,1.04,1.66,'rkmaul'],
      rush:['kgThrust',.66,.76,1.02,'rkspear'], glow:'#bda2ff'}
  };

  function init(e, d) {
    const a = e.saga === 'spinner' ? new Spinner(e.x) : new Actor(e.x,d.look,...(d.size || [244,174,113,139]));
    a.L = {...a.L};
    if(e.saga==='spinner'){
      Object.assign(a.L,{draw:spinnerRig,k:1,w:6.4,ghost:true,skin:SPD.s,sh:.55,head:'sgSpinner',headY:4,cuff:null});
      a.L.fx={...a.L.fx,back:spinnerBack,head:spinnerHead,chest:spinnerDress,
        shoulder:silkClasp,limb:silkSleeve,tool:()=>silkPin,blade:silkSpindle};
    }
    if(e.saga==='ferryman'){
      Object.assign(a.L,{draw:graveRig,k:1.65,headY:1,sh:1.55,arm:2.34,palm:.86,
        skin:[GD.bone[0],GD.bone[2],GD.bone[3],GD.bone[5]],cuff:null});
      a.L.fx={...a.L.fx,chest:graveDress,head:graveHood,limb:graveSleeve,
        tool:()=>boneHook,blade:graveStaff};
      a.L.tails=a.L.tails.map((t,i)=>i?t:{...t,z:'over',paint:graveChain});
      a.tails[0].len=3.12;
    }
    if(e.saga==='noon'){
      a.L.draw=harvestRig;
      a.L.fx={...a.L.fx,chest:cornDress,head:cornWreath,limb:cornSleeve,tool:harvestTool};
      /* Коса выходит из-под венка за плечо. Её цепочка уже собрана
         в Actor, поворот у корня меняем вместе с точкой плетения. */
      a.L.tails=a.L.tails.slice();
      a.L.tails[0]={...a.L.tails[0],x:-6.2,y:2,paint:cornBraid};
      Object.assign(a.tails[0],{rest:[48,32,14],blow:.35});
      // Узел косы и концы лент не проваливаются под грунт.
      a.tails.forEach((t,i)=>t.drop=i?1.12:2.1);
    }
    a.boss = true; a.state = 'idle'; a.floor = () => a.y;
    const r = {a, d, x:e.x, name:e.saga, face:0};
    rigs.set(e,r);
    return r;
  }

  /* Интерполяция не перескакивает через кадр удара, даже при смене скорости боя. */
  function timing(e,r) {
    const w=e.state==='wind', hit=e.state==='attack', cool=e.state==='recover';
    const u=unit(e.anim || 0), act=e.action || 'swing', ranged=['cast','shot','summon','storm','shackle','howl'].includes(act);
    /* Унаследовав стихию, близнец повторяет и жест павшего. */
    const d=e.inheritedCast&&ranged&&lords[e.inherits]||r.d;
    const move=d.own?.[act]||(Array.isArray(d[act]) ? d[act] : (ranged && d.cast) || d.swing);
    const [anim,pre,touch,hold]=move, going=w || hit || cool;
    /* q.t0 — с какого мига клипа начинается замах связки, q.flow — удар идёт ровно, без остановки на касании */
    const q=move.q||{};
    const t=w ? lerp(q.t0||0,pre,q.ease?q.ease(u):u) : hit ? q.map ? q.map(u,e) : q.flow ? lerp(pre,hold,u) : u<.3 ? lerp(pre,touch,u/.3) : lerp(touch,hold,(u-.3)/.7)
      : cool ? lerp(anim==='kgBow'?2.5:hold,q.len??animLen(anim),u) : 0;
    const light=w?step(.09,.94,u):hit?1-step(.22,.96,u)*.86:cool?.14*(1-u):0;
    return {u,act,ranged,move,anim,going,w,hit,cool,t,light,die:e.state==='die'?u:0,hurt:e.state==='hurt'?sin(pi*u):0,hot:e.phase>=2};
  }

  /* Замысел читается до замаха. Глазами ищет место для шага
     или край щита. Оружие и кисти остаются на старой траектории. */
  function weighing(e,p){
    if(!e.intent||e.state!=='move'||e.flash||e.t>=.43)return;
    const shield=e.intent==='shield',t=e.t,s=e.saga;
    const a=step(0,.09,t)*(1-step(.12,.27,t)),b=step(.12,.26,t)*(1-step(.29,.43,t));
    const proud=s==='jailer'||s==='cook',chin=s==='surt'?8:13;
    p.nod+=chin*a-(proud?16:9)*b;
    p.hdx+=(shield?1.4:-1.6)*a+(proud?-1:1.6)*b;
    p.hdy+=1.2*a-.8*b;
    p.lid=1-step(.11,.16,t)*(1-step(.17,.21,t));
    if(s==='cook')p.grin=b;
    if(s==='jailer')p.resent=b;
    p.jaw=Math.max(p.jaw||0,(proud?.48:.12)*b);
    p.face=t<.16?(shield?'doubt,0,1':'keen,1,1'):proud?'scorn':s==='surt'?'mad':'grim';
  }

  function drawRig(e,r,s,dx=0,dy=0) {
    const {a,d,dt,time,face}=r, {u,going,move,anim,hit,cool,die,hurt,light}=s;
    const k=a.L.k || 1, same=Math.abs(r.x-e.x)<55, v=(e.x-r.x)/(dt || 1);
    a.x=e.x+face*dx; a.y=e.y+dy; a.face=face; a.vx=clamp(same ? v || e.vx || 0 : 0,-235,235);
    a.t=e.t || 0; a.flash=e.flash || 0; a.dis=step(.24,1,die);
    const stride=clamp(a.vx*face/k,-128,128);
    a.ph+=dt*TAU*stride/cycOf(Math.abs(stride)); a.ph=(a.ph+TAU)%TAU;
    let key=going?anim:d.idle, p=going?(move.q?.pose?move.q.pose(s.t,e):sample(anim,s.t)):sample(d.idle,time,true);
    if(DUEL[e.saga])duelBreathe(e,p,dt);
    if (!going && !die && Math.abs(stride)>2 && d.walk!==false && !dy && e.saga!=='spinner') {
      gait(p,a.ph,stride,k,{sa:.55,sb:.4,lift:lerp(2.4,6,unit(Math.abs(stride)/90)),sway:.7});
      key+='Walk';
    }
    if (!going) p.lid=step(.0,.06,Math.abs((time+(e.saga==='mani'?.63:1.6))%4-.43));
    if (e.state==='hurt') {
      key+='Pain'; p.ln-=5*hurt; p.nod-=21*hurt; p.hx-=2*hurt; p.hy+=3*hurt;
      p.jaw=.5*hurt; p.face='pain,1,0';
    }
    if (e.state==='die') {
      key+='Fall'; const t=step(.04,.54,die);
      p.hy+=t*10.6; p.hx-=3*t; p.ln+=t*7; p.sy+=3*t; p.nod+=t*32;
      p.ay=lerp(p.ay,14,t); p.ax=lerp(p.ax,5,t); p.by=lerp(p.by,13,t); p.lid=1-t; p.two=0;
      p.wa=lerp(p.wa,14,t); p.face='pain,1,0';
    }
    if (going && (hit || cool && u<.15) && a.L.weapon!=='bow' && d.trail!==false) {
      p.smear={floor:a.oy+1,life:G.calm?.055:.112,c:move[4] || a.L.weapon};
    }
    if (d.pose) d.pose(e,r,s,p);
    DUEL[e.saga]?.pose?.(e,r,s,p);
    if (e.intent) weighing(e,p);
    if (e.saga==='spinner') swingLegs(e,r,s);
    if (dt) a.simCloth(dt);
    if (e.saga==='lordking') {
      const was={...KGPOS}, slots=KGSOCK.slice(), arm=going && move[4] || 'rksword';
      a.L.weapon=arm==='rkbow'?'rkpen':arm;
      if (arm==='rkbow') {
        p.draw=s.w?step(.4,.83,u):hit?1-step(.02,.24,u):0;
        p.arrow=p.draw>.03; p.smear=null;
      }
      Object.assign(KGPOS,{x:a.x,y:a.y,f:face,arm,g:going?lerp(.6,1,step(0,.35,light)):.55+.035*sin(time*4)});
      r.weaponSize=KGPOS.g;
      for (let i=0;i<3;i++) KGSOCK[i]=s.hot || i===0 || light>.53*i?1:.22;
      a.paint(p,key);
      if (!('H2' in was)) delete KGPOS.H2;
      Object.assign(KGPOS,was); for (let i=0;i<3;i++) KGSOCK[i]=slots[i];
    } else if (e.saga==='mani') {
      const old=MOON.phase; MOON.phase=.28+light*.64+.05*sin(time*.8); a.paint(p,key); MOON.phase=old;
    } else if (e.saga==='spinner') {
      const was=SPN.a; a.paint(p,key); SPN.a=was;
    } else a.paint(p,key);
    const x=PX(dx-a.rx), y=PX(dy-a.ry);
    if (d.mount) d.mount(e,r,s,x,y);
    if (r.shimmer>.01) {
      const {w,h,d}=a.buf, haze=r.haze || (r.haze=new Buf(w,h));
      haze.clear();
      for (let j=0;j<h;j+=3) {
        if(hash2(j,Math.floor(time*12),54)<r.shimmer)continue;
        const v=rn(sin(j*.25+time*8)*(1.25+8*r.shimmer)+sin(j*.37-time*6));
        const t=j*w, end=Math.min(h,j+3)*w;
        haze.d.set(d.subarray(t+12,end-12),t+12+v);
      }
      r.hazeCv=haze.canvas(r.hazeCv);
      g.drawImage(r.hazeCv,x,y);
    } else if (e.state==='die' || e.saga==='siege' && r.down>.01) {
      g.save(); g.beginPath(); g.rect(-200,-240,400,242); g.clip(); g.drawImage(a.cv,x,y); g.restore();
    } else g.drawImage(a.cv,x,y);
    const pos=q=>q && [x+q[0],y+q[1]];
    r.eye=a.eyes.length?pos(a.eyes):null; r.head=pos(a.head);
    r.hand=pos(a.hand); r.off=pos(a.hand2); r.tip=pos(a.tip) || r.hand;
  }

  /* Все координаты ниже в системе самого владыки. Знак поворота применяем
     единственный раз при переносе огней из рисунка в мир. */
  function orb(x,y,r,color,v) {
    if (v<=.008) return;
    g.save(); g.globalAlpha*=unit(v); g.globalCompositeOperation='lighter';
    g.drawImage(lightSprite(r,color),rn(x)-r,rn(y)-r); g.restore();
  }
  function dot(x,y,c,w=1,h=1) { g.fillStyle=c; g.fillRect(rn(x),rn(y),w,h); }
  function stroke(x,y,X,Y,c,b=1) {
    const n=Math.max(Math.abs(rn(X)-rn(x)),Math.abs(rn(Y)-rn(y)),1);
    g.fillStyle=c;
    for (let i=0;i<=n;i++) g.fillRect(rn(lerp(x,X,i/n)),rn(lerp(y,Y,i/n)),b,b);
  }
  function sparkle(x,y,c,w=2) {
    dot(x-w,y,c,w*2+1); dot(x,y-w,c,1,w*2+1); dot(x,y,'#fffdf2');
  }
  const windFlash=(e,s)=>s.w&&!(e.wait>0)?sin(pi*unit((s.u-(DUEL[e.saga]?e.glintU:.48))*(e.dur||.59)/.26)):0;
  function glintAt(p,unblock,v){
    if(v<=.01)return;
    const c=unblock?'#ff4a2e':'#fffbe6';
    orb(...p,16,c,v*.63);
    sparkle(...p,c,rn(v*8));
  }
  function wisps(t,x,y,count,rx,ry,c,heat=1,speed=.8) {
    g.save(); const a=g.globalAlpha*unit(heat);
    for (let i=0;i<count;i++) {
      const h=hash2(i,82,86), u=(t*speed*(.64+.65*h)+hash2(i,41,12))%1;
      const X=x+(2*h-1)*rx+sin(u*6+i*27)*rx*.2, Y=y-ry*u;
      g.globalAlpha=a*(.15+.81*sin(pi*u));
      dot(X,Y,c,i%4===0?2:1,h>.85?2:1);
    }
    g.restore();
  }
  function pulse(e,r,s) {
    const {eye,tip,d,time}=r, {light,hot,die}=s, col=d.glow;
    const strength=(e.fade??1)*(1-die), v=light+.14*sin(time*7)*light;
    if (eye) {
      if(e.saga==='sol'||e.saga==='mani'||e.saga==='thunder'){
        orb(...eye,6,col,.047+.064*v);
        if(hot&&!die&&!G.calm)wisps(time,eye[0]-5,eye[1]-3,3,2,9,col,.39,1.7);
      }else{
        orb(...eye,8,col,.15+.17*v);
        if(hot&&!die)wisps(time,...eye,4,3,12,col,.8,1.7);
      }
    }
    if (tip && d.lamp!==false) {
      const [x,y]=tip;
      orb(x,y,16,col,.13+.37*v);
      if (light>.45) {
        wisps(time,x,y,7,5,14,col,v,2.18);
        if (light>.85) sparkle(x,y,col,3);
      }
      addLight(e.x+r.face*x,e.y+y,56,col,strength*(.22+.56*v),.16);
    }
    if (die) wisps(time,0,0,35,22,82,col,sin(pi*die),.92);
  }

  /* Гладкий налобник с ободом из серебра, чёрные пряди за виском.
     Узелки под виском и камни на суставах сделаны одной огранкой. */
  function silkSleeve(b,S,E,H,r,part,far,k){
    if(part!=='arm')return;
    volBegin(b);
    const rings=limbRings([...S,0],[...E,1],[...H,2],[
      [0,2,2,2],[.4,2.7,2.7,2.8],[.9,1.8,1.9,2],[1.15,1.8,1.8,1.9],
      [1.32,2.1,2.1,2.1],[1.65,2.35,2.56,2.4],[1.76,2.56,2.7,2.7],[1.9,1.6,1.7,1.6]
    ],k,{jag:.03,fine:true});
    volHide(rings,i=>i===5?SPJ.n:i===3||i===4?SPJ.r:SPJ.c,{open:true,v:far?-.93:-.12});
    volLight({rim:.4});volPut(b);
  }
  function silkClasp(b,x,y,k){
    volBegin(b);
    volume(id3,x,y,0,3.48*k,2.98*k,2.4*k,SPJ.n,8,-1.7);
    volume(id3,x+.24*k,y-.45*k,2.4*k,2.13*k,1.8*k,2.1*k,SPJ.r,7,-.56);
    volLight({rim:.4});volPut(b);
    b.set(rn(x+.86*k),rn(y-1.6*k),SPD.n[4]);
  }
  /* Лицо, веки и подвижная челюсть того же размера, что у героя.
     На ободке три гранёных рубина, ниже виска — подвеска. */
  headArt('sgSpinner',[
    '....hHHhh....',
    '..hhHHHIHHh..',
    '.hHHhHHIIHHh.',
    'hHHh22222222h',
    'hHH2r4r4r4r42',
    'hHHhSssssssss',
    'hHHhkkkkskkkk',
    'hHHhkwwkskwwk',
    'hHHhkwwkskwwk',
    'hHHhSsssSsSs.',
    'hHHhSSsstssS.',
    'hHHhSSsssss..',
    '.hHHhSsmmms..',
    '.hHHhSSsss...',
    '..hh..SSS....',
  ],{h:SPD.h[1],H:SPD.h[2],I:SPD.h[4],2:SPD.n[1],4:SPD.n[3],r:SPD.r[4],
     S:SPD.s[1],s:SPD.s[2],t:SPD.s[3],w:EYE_SPIN,m:HEADPAL.k},[12,7,9]);
  function spinnerHead(b,on){
    const {dome,rod}=detail((x,y,z)=>[...on(x,y),z]);
    volBegin(b);
    rod([-6,-5,1],[-5,4,1],1.6,2.1,SPJ.c,-1.34);
    rod([-5,3,1],[-5,9,1],2.1,.4,SPJ.c,-1.5);
    rod([-5,-2,2],[1,-4,2],.82,1.52,SPJ.n,-1.1);
    rod([1,-4,2],[7,-2.5,2],1.52,.83,SPJ.n,-1.1);
    for(const i of [-1,0,1])dome(1.7+4*i,i?-3.2:-4,4,1.5,i?1.13:2.81,1.8,SPJ.r,7,-.34);
    rod([-4,-3,4],[-5,4,4],.58,.44,SPJ.n,-1.1);
    dome(-5,5,5,1.46,1.73,1.4,SPJ.r,7,-.43);
    volLight({rim:.4});volPut(b);
    for(const [x,y] of [[2,-5],[-5,4]]){
      const [u,v]=on(x,y);
      b.set(rn(u),rn(v),SPD.r[6]);
    }
  }

  /* Ось и наконечник проходят через хват. Тёмные витки на красной
     намотке и серебряное пряслице вращаются вместе с веретеном. */
  const silkPin={b:new Buf(1,1),px:0,py:0,len:31,hw:3};
  function silkSpindle(b,[x,y],a,scale,k,front){
    if(!front)return;
    const at=(u,v,z=0)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,z];
    volBegin(b);
    volStrand(at(-5,0),at(24,0),1.25,1.03,D.brass,-.7);
    volStrand(at(20,0),at(silkPin.len,0),1.56,.16,SPJ.n,-.61);
    volStrand(at(6,-4,2),at(6,4,2),1.32,1.32,SPJ.n,-.7);
    volHide(pathRings([at(7,0,1),at(22,0,1)],[
      [0,2,2,2],[.24,3.8,3.8,3.8],[.49,3.4,3.4,3.4],[.88,1.8,1.8,2],[1,1,1,1]
    ],1,{jag:0}),SPJ.r,{open:true,v:-.4});
    for(let i=10;i<22;i+=3)volLine([at(i+2,-4,6),at(i-1,4,6)],SPJ.r,2.2);
    volLight({rim:.42});volPut(b);
    b.line(...at(23,0).slice(0,2),...at(silkPin.len,0).slice(0,2),SPD.n[3]);
  }

  /* Восемь опор в координатах паука. Колено сгибается наружу и при
     шаге назад, и когда острие проходит под тазом на вершине прыжка. */
  function silkLeg(q,l,i){
    const a=SPN.a,j=i&3,side=l.s,near=l.near,z=near?16:-19;
    const root=[q.hx+[-12,-5,4,12][j],q.hy+(j===0||j===3?10:12),z*.49];
    const x=a.rx+(lerp(l.x,l.tx,l.up)-a.x)*a.face,y=a.ry+lerp(l.y,l.ty,l.up);
    const foot=l.f=[x,y,z];
    const ankle=l.ankle=[x-side*(5+Math.abs(x-root[0])*.049),y-17+l.up*5,z];
    const dx=ankle[0]-root[0],dy=ankle[1]-root[1],d=Math.hypot(dx,dy)||1;
    const len=(near?[30,22,26,34]:[32,24,29,35])[j];
    const h=Math.sqrt(Math.max(4,len*len-d*d*.25));
    const knee=l.k=[root[0]+dx*.5+side*(Math.max(0,dy)/d*h+2),
      root[1]+dy*.5-Math.abs(dx)/d*h,z+2];
    const m=near?SPJ.c:SPJ.d,v=near?-.08:-.91;
    const thigh=pathRings([root,knee],[
      [0,3.4,3.4,3],[.27,3.8,3.8,4],[.64,3,3,3],[.72,3.2,3.2,3.2],[.96,2,2,2]
    ],1,{jag:.03,seed:i});
    volHide(thigh,n=>n===2?SPJ.r:m,{open:true,v});
    const bow=interp3(knee,ankle,.5);bow[0]+=side*1.72;
    wyTube([knee,bow,ankle],[2.12,2.14,1.28],m,{v,n:6,seed:i+5});
    volBar(ankle,foot,1.53,.1,SPJ.n,{v:near?-.32:-1.7});
    for(const [p,r] of [[knee,3.22],[ankle,1.9]]){
      const [u,w,z]=p;
      volume(id3,u,w,z,r,r,r,m,8,v);
      volume(id3,u+.22,w-.27,z+r*.84,r*.74,r*.74,r*.6,SPJ.r,7,v);
      if(near)volLine([[u-.58,w-1,z+6],[u+.78,w-1.42,z+6]],SPJ.n,3.5);
    }
  }

  /* Нимб обрамляет лицо. Спереди его перекрывают волосы и диадема,
     а снизу — плечи. Брюшко покачивается отдельно от грудного щитка. */
  function spinnerBack(b,q){
    const {hx,cx,cy}=q,a=SPN.a,hy=q.hy+4;
    const at=(i,r)=>[cx+r*sin(i*pi/6),cy-5-r*cos(i*pi/6)];
    for(let i=0;i<12;i++){
      const end=at(i,i%2?13:15);
      b.line(cx,cy-5,...end,SPD.n[1]);
      for(const r of [9,13])b.path([...at(i,r),...at(i+.5,r-1.52),...at(i+1,r)],SPD.n[r===9?1:2]);
      if(sin(G.t*2.7+i*2.12)>.14)b.set(rn(end[0]),rn(end[1]),SPD.n[4]);
    }
    const sw=clamp(a.vx*.02,-3,3)*a.face;
    const x=hx-41-sw,y=hy-8+.94*sin(G.t*1.82);
    volBegin(b);
    for(let i=0;i<4;i++)silkLeg(q,a.legs[i],i);
    const abdomen=[[hx-3,hy+6,0],[hx-17,hy+1,0],[x+5,y,0],[x-11,y,0],[x-22,y+6,0]];
    const rings=pathRings(abdomen,[
      [0,5,5,5],[.82,6,6,6],[1.27,11,10,11],[1.68,16,14,15],
      [2.16,18.5,17,17],[2.65,18,16,17],[3,15.8,14,14],[3.5,10,9,9],
      [3.8,5,4.6,4.4],[4,1.4,1.4,1.4]
    ],1,{seed:9,jag:.015,soft:.5});
    volHide(rings,SPJ.c,{open:true,v:-.14});
    for(let i=0;i<10;i++){
      const t=(-166+13.5*i)*RAD,u=x+cos(t)*20,v=y+sin(t)*15;
      volStrand([u,v+1,1],[u+cos(t-.55)*(5+i%3),v+sin(t)*(5+i%3),1],1.22,.13,SPJ.c,-.5);
    }
    for(const s of [-1,1])volStrand([x-21,y+5,1],[x-25,y+7+2*s,1],1.62,.21,SPJ.r,-.6);
    volLight({gap:3});volPut(b);
    whorl(b,x-1,y-.5,19,16.3,-.24);
    a.whorl=[x-1,y-.5];
  }
  function spinnerDress(b,q){
    const {cx,cy,hx,hy,w,nx,ny,tw}=q;
    const point=(t,a)=>{
      const u=w*sin(a+.27-.41*t*tw)*(.81+.22*t);
      return [lerp(hx,cx,t)+u*lerp(1,nx,t),lerp(hy,cy,t)+ny*u*t,w*cos(a)*.74];
    };
    volBegin(b);
    /* Пояс переходит в пластины хитина. Ободки расходятся от пряжки
       по рельефу щитка до мест крепления передних и задних лап. */
    const {dome,rod}=detail((x,y,z)=>[hx+x,hy+4+y,z]);
    /* Над лапами лежит шёлковая баска. У каждого фестона своя
       складка и серебряный зубец, край уходит под ближние суставы. */
    const skirt=(a,t)=>{
      const w=lerp(5.2,15.4,t),v=9+2*cos(a);
      return [hx+w*sin(a),hy-1+v*t,1+(5+t*6)*cos(a)];
    };
    volHide([0,.44,.84,1].map(t=>({c:[hx,hy+9*t,0],
      p:Array.from({length:15},(_,j)=>skirt((j-7)*.21,t))
    })),(i,j)=>i===2?SPJ.r:j%2?SPJ.c:SPJ.d,{open:true,v:-.47});
    for(let i=-3;i<=3;i++){
      const A=skirt(i*.42-.21,1),B=skirt(i*.42+.21,1),C=skirt(i*.42,1.29);
      volStrand(A,C,.91,.52,SPJ.n,-1.34);volStrand(C,B,.52,.71,SPJ.n,-1.43);
    }
    dome(0,7,0,19,9.3,9,SPJ.c,15,-.52);
    for(const i of [-1,1]){
      rod([i*4,-1,6],[i*12,6,7],2.5,3.6,SPJ.c,-1.3);
      rod([i*12,6,7],[i*10,12,7],3.6,1.12,SPJ.c,-1.55);
      rod([i*4,-1,11],[i*8,6,11],.66,.94,SPJ.r,-.64);
      rod([i*8,6,11],[i*4,12,10],.94,.34,SPJ.r,-.38);
    }
    dome(1,6,11,4.2,7.2,3.2,SPJ.r,10,-.86);
    rod([1,1,14],[1,10,14],.74,.22,SPJ.n,-.66);
    rod([-2,5,14],[4,5,14],.44,.44,SPJ.n,-.66);
    for(let i=4;i<8;i++)silkLeg(q,SPN.a.legs[i],i);
    volHide([.06,.39,.61,.8].map(t=>({
      c:[lerp(hx,cx,t),lerp(hy,cy,t),0],
      p:Array.from({length:11},(_,i)=>point(t,(i-5)*.24))
    })),(_,j)=>j===4||j===5?SPJ.r:SPJ.c,{open:true,v:-1});
    for(const s of [-1,1]){
      volStrand(point(.06,.27*s),point(.8,.42*s),.61,.91,SPJ.r,.24);
      for(let j=0;j<2;j++)volLine([point(.11+j*.28,.29*s),point(.33+j*.28,-.29*s)],SPJ.n,2);
    }
    rod([-6,-5,11],[6,-5,11],.74,.74,SPJ.n,-1.4);
    dome(1,-5,12,2.13,1.84,1.89,SPJ.r,7,-.25);
    volLight({rim:.42,gap:4});volPut(b);
  }
  /* На низком экране корпус и согнутые лапы опускаются вместе.
     Координата прыжка и время приземления остаются прежними. */
  const spiderFold=e=>clamp(145-V.gy,0,34)*unit(-(e.lift||0)/59);
  /* Стальной кончик тоньше клетки. Доводим его по оси последней
     кости, не перекрашивая другие лапы при пересечении. */
  function spinnerRig(b,x,y,p,L,sim){
    const m=drawHuman(b,x,y,p,L,sim);
    for(const {f:[u,v],ankle:[i,j],near} of SPN.a.legs){
      for(let Y=rn(v)-1;Y>=j;Y--){
        const X=Math.floor(lerp(u,i,(v-Y-.5)/(v-j)));
        if(!b.get(X,Y))b.set(X,Y,SPD.n[near?2:1]);
      }
    }
    return m;
  }
  function swingLegs(e,r,s) {
    const {face,a,dt,time}=r, {u,act,going,ranged,w,hit,cool}=s;
    const leap=act==='leap',rush=hit&&act==='rush',flying=e.dropping||hit&&leap;
    const air=flying?unit(-(e.lift??-59*sin(pi*unit(u/.295)))/59):0,fold=spiderFold(e);
    const stride=rush?step(0,.08,u)*(1-step(.35,.47,u)):0;
    const travel=rush?(e.x-(e.fromX??e.x))*face:0;
    const floor=e.x>=ARENA.x0&&e.x<=ARENA.x1;
    const foot=x=>floor?northArenaX(x,4):x;
    const reset=a.lastFace!==face||Math.abs(e.x-r.x)>70;
    if(flying||rush||reset){
      for(const l of a.legs){
        l.x=a.x+face*l.d;l.y=l.go=0;
        if(reset)l.pin=null;
      }
      a.lastFace=face;
    }else a.walk(dt);
    for(const [i,l] of a.legs.entries()){
      const near=i===7,front=near||i===3;
      l.x=foot(l.x);
      if(!front||e.dropping){
        l.up=0;l.pin=null;
        if(flying)a.aim(i,foot(e.x+l.d*.7*face),fold-12-(i%3)*3,air);
        if(stride){
          /* Во время рывка задние пары переступают поочерёдно.
             Фаза зависит от пути, поэтому у стены ноги замирают. */
          const t=(Math.abs(travel)/42+((i%3)*2+Number(l.near))/6)%1;
          const swing=unit((t-.45)/.55);
          l.x=foot(l.x+face*42*(.225-t+ease(swing))*stride);
          l.y=-sin(pi*swing)*stride*(7+i%3);
        }
        continue;
      }
      const z=near?0:.075;
      const weight=going&&!ranged?(w?step(z,.7+z,u):hit?1:1-step(.08,.81,u-z)):0;
      const stab=hit?step((leap?.14:.05)+z,.295+z,u):cool?1:0;
      /* Первая спица показывает полный радиус удара. Вторая
         замыкает просвет у груди, целясь в место замаха. */
      const span=(e.reach??85)+(leap?16:0);
      const goal=near?span:clamp((e.targetX-e.x)*face||span-16,29,span-16);
      const x=lerp(near?61:42,goal,stab);
      const y=lerp((near?-68:-79)+38*air+cos(time*7+i),0,stab);
      /* После прокола не тащим спицу по полу за грудью. */
      if(stab<1||!weight)l.pin=null;
      else l.pin??=foot(e.x+x*face);
      a.aim(i,l.pin??foot(e.x+x*face),y+fold-(cool?8*sin(pi*weight):0),weight);
      if(weight>.95){l.x=foot(e.x+face*l.d);l.go=l.y=0;}
    }
  }

  /* Алая нить идёт от согнутых пальцев к узлу на спице, белая сеть
     навивается между веретеном и ладонью до самого броска. */
  function threads(e,r,s) {
    const {a,off,tip,face,time:t}=r;
    const {light,going,w,hit,u,act}=s;
    if(s.hot&&!s.die){
      const [x,y]=a.whorl;
      const X=PX(-a.rx)+x,Y=PX(-a.ry)+y;
      orb(X,Y,20,r.d.glow,.35+.24*light+.11*sin(t*6));
      dot(X-1,Y-1,'#ffb391',2,2);
    }
    const age=e.duelT-e.frayAt;
    if(e.state==='hurt'&&age>=0&&age<.7){
      const length=1-step(.38,.67,age),[x,y]=off;
      const dx=length*(4*sin(age*19)+19*(1-step(0,.15,age)));
      const dy=length*(17*step(.01,.26,age)-6);
      stroke(x,y,x+dx*.6,y+dy*.5+3,'#ec3355');
      stroke(x+dx*.6,y+dy*.5+3,x+dx,y+dy,'#ff746d');
      dot(x+dx,y+dy,'#ffb075',2,2);
    }
    if(!going)return;
    const shot=act==='shot',cast=act==='cast';
    if(cast){
      const m=northR()?.marks.find(m=>m.src===e&&m.kind==='web'&&!m.done);
      if(m){
        const [X,Y]=silkKnot(m),dx=(X-e.x)*face,dy=Y-e.y;
        let [x,y]=off;
        g.save();
        const taut=step(0,.69,u);
        g.globalAlpha*=w?(.3+taut*.7):1-step(0,.24,u);
        for(let i=1;i<=16;i++){
          const v=i/16,bend=sin(pi*v)*(1-taut);
          const j=lerp(off[0],dx,v),k=lerp(off[1],dy,v)+bend*(11+sin(t*16+v*8));
          stroke(x,y,j,k,i%4?'#d82d44':'#ffa387');
          x=j;y=k;
        }
        g.restore();
      }
    }
    if(shot||cast){
      if(w)glintAt(warningPoint(r,r.screenX,r.screenY,off,r.hand),e.unblock,windFlash(e,s));
      const v=w?light:hit?1-step(.29,.51,u):0;
      orb(...off,14,shot?'#fce4c5':r.d.glow,v*(shot?.39:.57));
      /* После смены фазы вместе с коконом летит и сеть. Разводим
         белые петли в сторону от лица, оставляя алую нить натянутой. */
      if((shot||s.hot)&&v>.03){
        g.save();g.globalAlpha*=v;
        for(let i=0;i<3;i++){
          const x=off[0]+sin(i*2+t*8)*5,y=off[1]+cos(i*2+t*8)*5;
          if(cast){
            const X=Math.max(x,tip[0])+4+3*i,Y=lerp(y,tip[1],.5);
            stroke(...tip,X,Y,'#c3a9a4');stroke(X,Y,x,y,i?'#c3a9a4':'#fff4d2');
          }else stroke(...tip,x,y,i?'#c3a9a4':'#fff4d2');
          stroke(x,y,...off,'#fff6ce');
        }
        g.restore();
      }
      return;
    }
    for(const i of [3,7]){
      const [x,y]=a.legs[i].f,claw=[PX(-a.rx)+x,PX(-a.ry)+y];
      if(i===7&&w){
        const [u,v]=a.legs[i].ankle;
        glintAt(warningPoint(r,r.screenX,r.screenY,claw,[PX(-a.rx)+u,PX(-a.ry)+v]),
          e.unblock,windFlash(e,s));
      }
      orb(...claw,12,r.d.glow,light*.58);
      if(hit&&u>.29&&u<.48)sparkle(...claw,'#ffd3ab',2);
    }
  }

  /* Ладью рисуем двумя половинами. Пятки Мертвовода привязаны к доскам,
     верх борта загораживает их при крене. Нос в чертеже отведён влево. */

  /* У соседних досок часто один и тот же наклон до клетки. Собираем
     их в полосы и кладём на палубу целиком. Так даже при сильном крене
     прежний рисунок обходится тремя переносами буфера за кадр. */
  class BoneShip extends Ribship {
    constructor() {
      super(true,true);
      this.layers=new Map();
      for(const src of [this.sh,this.b,this.f]) {
        const {width:w,height:h}=src, pad=src===this.sh?16:37;
        const data=src.getContext('2d').getImageData(0,0,w,h).data;
        this.layers.set(src,{pad,buf:new Buf(w,h+2*pad),pix:new Uint32Array(data.buffer,data.byteOffset,w*h)});
      }
    }
    /* Шея и череп выходят из одного буфера глубины. При броске
       контролируем положение длинного клыка в системе самой ладьи. */
    drawHead(ctx) {
      const {bow,low,bite,rear,charge,tilt,shallow}=this;
      const aim=this.aim,ak=aim?aim[3]:0;
      const a=lerp(lerp(-.1+.055*sin(this.t*1.6)+.24*low-.16*rear,.69,bite)+.32*charge+.49*this.aground,aim?aim[2]:0,ak);
      const pull=41*cos(a)-3*sin(a);
      const X=Math.max(-91+11*rear,-bow+pull+2);
      const bend=shallow*(16+5*rear)*(1-charge)*(1-this.aground);
      const [x0,y0]=this.at(X,-73-5*rear+3*sin(this.t*1.86)+25*charge+27*this.aground+bend);
      const x=lerp(lerp(x0,-112+37.2*cos(a)-13.4*sin(a),bite),aim?aim[0]:0,ak);
      const y=lerp(lerp(y0,-18-37.2*sin(a)-13.4*cos(a),bite),aim?aim[1]:0,ak);
      const dx=205,dy=132-rn(this.y);
      const joint=(u,v)=>{const [i,j]=this.at(u,v);return [i+dx,j+dy,6];};
      const spine=[joint(-58,9),joint(-76,-6),joint(-90,-28),
        joint(lerp(-97+29*tilt,clamp(-97+(x+104)*.42,-112,-74),ak),lerp(-52-3*tilt+bend*.55,clamp(-52+(y-this.y+74)*.3,-66,-34),ak)),[x+dx+4,y+dy+3,6]];
      const b=this.neck||(this.neck=new Buf(196,164));
      const q=RBS.snout(this.jaw,b.clear(),x+dx,y+dy,a,spine,this.neckCv);
      this.neckCv=q.cv;ctx.drawImage(q.cv,-dx,-dy);
      this.eye=[q.eye[0]-dx,q.eye[1]-dy];
      this.fang=[q.fang[0]-dx,q.fang[1]-dy];
      this.mouth=[x-31*cos(a)+7*sin(a),y+31*sin(a)+7*cos(a),a];
    }
    /* Корма — живой хвост: покачивается, сворачивается для замаха,
       хлещет позади. lash и coil — доли двух крайних положений. */
    drawTail(ctx) {
      const t=this.t,c=this.coil||0,l=this.lash||0,dy=118-rn(this.y),dx=-34;
      const rest=[[58,9],[76,-6],[92,-29],[99,-54],[94,-74],[82,-77],[77,-67]];
      const up=[[58,9],[76,-6],[88,-32],[88,-62],[74,-86],[55,-90],[45,-76]];
      const out=[[58,9],[78,-4],[101,-26],[124,-38],[146,-31],[160,-15],[168,-3]];
      const P=rest.map(([x,y],i)=>{
        const w=Math.max(0,i-1)/5*(1-l),s=sin(t*1.35-i*.55)*2.6*w;
        const X=lerp(lerp(x,up[i][0],c),out[i][0],l)+s,Y=lerp(lerp(y,up[i][1],c),out[i][1],l)+.5*s;
        /* хлёст догоняет кончик последним */
        const [u,v]=this.at(X,Y);return [u+dx,lerp(v,Math.min(v,-3+(this.floor||0)),i>4?l:0)+dy,6];
      });
      const b=this.tailB||(this.tailB=new Buf(152,136));b.clear();volBegin(b);
      RBS.spine(P,[5.4,1.7],RBS.j.b,0,[-3,-2.4]);
      const A=P.at(-2),Z=P.at(-1),n=Math.hypot(Z[0]-A[0],Z[1]-A[1])||1,i=(Z[0]-A[0])/n,j=(Z[1]-A[1])/n;
      volStrand([Z[0]-i*2,Z[1]-j*2,8],[Z[0]+i*11,Z[1]+j*11,8],3.1,.3,RBS.j.h,.5);
      volLight({gap:3});volPut(b);b.outline(EDGE);
      this.tailCv=b.canvas(this.tailCv);ctx.drawImage(this.tailCv,-dx,-dy);
      this.tip=[Z[0]-dx+i*9,Z[1]-dy+j*9];
    }
    /* Вёсла — руки гребцов: плечо в уключине, локоть наружу, растопыренная
       кисть вместо лопасти. На них же ладья встаёт и ходит. */
    drawOars(ctx,near) {
      const {oars,t}=this,dx=190,dy=136-rn(this.y),K=near?'oarN':'oarF',m=near?RBS.j.b:RBS.j.f,fl=this.floor||0;
      const b=this[K]||(this[K]=new Buf(380,176));b.clear();volBegin(b);
      for(const o of oars){
        if(o.near!==near||o.k<.03)continue;
        const [X,Y]=this.at(o.u*82,RBS.sheer(o.u)+7),A=[X+dx,Y+dy-(near?0:8),near?12:-12];
        /* пока весло не вышло из борта, кисть прижата к уключине */
        const fx=lerp(X+(o.u<0?-9:9),o.x,o.k)+dx,fy=lerp(Y+15,fl-o.h-(near?-1:5),o.k)+dy-7;
        const gx=fx-A[0],gy=fy-A[1],d0=Math.hypot(gx,gy)||1,L=38,M=43,d=Math.min(d0,L+M-1),C=[A[0]+gx/d0*d,A[1]+gy/d0*d,near?17:-9];
        const ang=Math.atan2(gy,gx)+(o.u<0?1:-1)*Math.acos(clamp((L*L+d*d-M*M)/(2*L*d),-1,1)),E=[A[0]+cos(ang)*L,A[1]+sin(ang)*L,near?20:-6];
        const q=smooth(o.k),bar=(p,r,a,z,v=0)=>volBar(p,r,a*q,z*q,m,{v});
        volume(id3,A[0],A[1],A[2]-1,4.2*q,4*q,3.4,m,8,near?.1:-.4);
        bar(A,E,2.7,2.1,-.1);volume(id3,E[0],E[1],E[2]-1,3.5*q,3.3*q,3,m,8,.2);
        const nx=(C[1]-E[1])/M,ny=-(C[0]-E[0])/M;
        for(const s of [-1,1])bar([E[0]+nx*1.5*s,E[1]+ny*1.5*s,E[2]+s],[C[0]+nx*1.9*s,C[1]+ny*1.9*s,C[2]+s],1.6,1.25,s<0?.2:-.3);
        volume(id3,C[0],C[1],C[2],3*q,2.5*q,2.2,m,7,.1);
        /* опираясь, пальцы ложатся на землю; в воздухе собраны в лопасть */
        const open=o.h<3?1:.35,side=o.u<0?-1:1;
        for(let i=0;i<4;i++){
          const w=(i-1.5)*lerp(1.7,4.4,open),h=lerp(10,7,open);
          const J=[C[0]+w*.55+side*.8,C[1]+h*.5,C[2]+1+i*.3];
          volStrand([C[0]+w*.25,C[1]+1,C[2]+1],J,1.25*q,1.1*q,m,.2-i*.16);
          volStrand(J,[C[0]+w+side*1.4,C[1]+h,C[2]+1],1.1*q,.55*q,m,.1-i*.16);
        }
        if(near)for(const r of [-1.6,.6])bar([A[0]-4,A[1]+r,A[2]+3],[A[0]+4,A[1]+r+.5,A[2]+3],.62,.62,-2);
      }
      volLight({gap:3});volPut(b);b.outline(EDGE);
      this[K+'c']=b.canvas(this[K+'c']);ctx.drawImage(this[K+'c'],-dx,-dy);
    }
    drawFront(ctx) {
      const X=rn(this.x)-RBS.ox,Y=this.y-RBS.oy;
      this.sheet(ctx,this.f,X,Y);this.drawTail(ctx);if(this.oars)this.drawOars(ctx,true);this.drawHead(ctx);
      if(this.glow>.02){ctx.globalAlpha=Math.min(1,this.glow);ctx.fillStyle='#d6ff8c';for(const e of RBS.eyes)ctx.fillRect(X+e[0],rn(Y+e[1]+(e[0]-RBS.ox)*this.rock),2,1);ctx.globalAlpha=1;}
    }
    sheet(ctx,src,x,y,w=5) {
      const o=this.layers.get(src), {pad,buf,pix}=o, W=src.width,H=src.height,Y=rn(y);
      buf.clear();
      let j=0, h=rn(y-RBS.ox*this.rock)-Y+pad;
      const span=i=>{
        for(let v=0;v<H;v++) {
          const a=v*W;
          buf.d.set(pix.subarray(a+j,a+i),a+j+h*W);
        }
      };
      for(let i=w;i<W;i+=w) {
        const n=rn(y+(i-RBS.ox)*this.rock)-Y+pad;
        if(n===h) continue;
        span(i); h=n; j=i;
      }
      span(W);
      o.cv=buf.canvas(o.cv); ctx.drawImage(o.cv,x,Y-pad);
    }
    drawBack(ctx) {
      if(this.oars)this.drawOars(ctx,false);
      const [x,y]=this.at(-6,-102),o=this.layers.get(this.sh), {pad,buf,pix}=o;
      const W=this.sh.width,H=this.sh.height, wind=Math.min(this.wind,2.4);
      this.sheet(ctx,this.b,rn(this.x)-RBS.ox,this.y-RBS.oy);
      /* От концов реи до борта тянутся снасти, привязанные к рёбрам. */
      for(const d of [-1,1]){
        const [u,v]=this.at(-6+d*39,-97),[U,V]=this.at(d*69,-40);
        let x=u,y=v;
        for(let i=1;i<=8;i++){
          const t=i/8,s=sin(t*pi);
          const j=lerp(u,U,t)+s*(2+sin(this.t*2)*wind),h=lerp(v,V,t)+s*3;
          stroke(x,y,j,h,'#332821',2);
          stroke(x,y,j,h,i%2?'#9c7e59':'#74573c');
          x=j;y=h;
        }
      }
      /* Верх савана прошит вокруг реи. Свободный край ловит ветер,
         средняя складка с руной проходит перед мачтой. */
      buf.clear();
      for(let i=0;i<W;i+=2) {
        const u=i/W, shift=rn((i-33)*this.rock);
        const scale=1+sin(this.t*1.7+u*4+1)*.055*wind;
        for(let v=0;v<H*scale;v++) {
          const a=Math.floor(v/scale)*W+i, q=(pad+v+shift)*W+i;
          buf.d[q]=pix[a];buf.d[q+1]=pix[a+1];
        }
      }
      o.cv=buf.canvas(o.cv); ctx.drawImage(o.cv,x-33,y-pad);
      for(const i of [-27,-15,-5,5,15,27]){
        const [u,v]=this.at(i-6,-103+rn(Math.max(0,Math.abs(i)-18)*.32));
        dot(u-1,v-1,'#36291d',3,6);dot(u,v-1,'#997951',1,5);
        dot(u,v,'#d7bd85',1,2);
      }
    }
  }

  /* Епитрахиль проходит от воротника до пряжки. По бокам пришиты
     рёбра, в наклоне огибающие грудь вместе с тканью. */
  const mourning=vmat(GD.crypt),ivory=vmat(GD.bone);
  /* Глубокий клобук с восковыми потёками. Челюсть опускается
     на звоне, а языки пламени всегда смотрят вверх, даже в поклоне. */
  function graveHood(b,on,p){
    const at=(x,y,z)=>[...on(x,y),z],{dome,plate,line,rod}=detail(at);
    volBegin(b);
    dome(-1,-1,0,11.8,10.6,7.8,mourning,14,-.96);
    rod([-7,-5,3],[-11,10,5],4,2,mourning,-1.7);
    rod([-8,-5,6],[-8,10,6],2.2,1,mourning,-1.2);
    dome(2,1,6,8.7,8.4,4,D.black,12,-2);
    dome(3,.8,9,7.2,6.6,5,ivory,12,-.66);
    const jaw=2.7*(p.jaw||0);
    plate([[-3,3],[2,5],[8,4],[7,8+jaw],[1,8+jaw]],14,D.black,.2);
    rod([0,5,15],[2,8+jaw,15],1.2,1,ivory,-1);
    rod([1,8+jaw,15],[7,8+jaw,15],1.2,.7,ivory,-.6);
    for(let i=0;i<4;i++)rod([1+i*2,4,15],[1+i*2,6.6,15],1,.52,ivory,-.24);
    for(const x of [-.5,5.5])dome(x,1.3,14,2.63,2.67,1,D.black,8,-2.8);
    plate([[3,2],[2,4],[4,4]],16,D.black,.2);
    rod([-5,-5,12],[2,-7,11],2.6,2,mourning,-1.2);
    rod([2,-7,11],[10,-5,11],2,2.7,mourning,-.85);
    line([[-6,1],[-5,-4],[2,-5],[10,-3]],16,D.brass,3.8);
    const candles=[[-6,-13],[0,-16],[7,-12]];
    for(const [x,y] of candles){
      rod([x,y,9],[x,-8,9],1.3,1.6,ivory,.2);
      rod([x-1,-9,14],[x-1,-6,14],.74,.5,ivory);
    }
    volLight({rim:.5});volPut(b);
    for(const x of [-.5,5.5]){
      const [u,v]=on(x,1.5);
      const closed=(p.lid??1)<.3;
      const i=rn(u)+rn(p.glance||0),j=rn(v),size=closed?1:2+rn(p.flareEye||0);
      b.rect(i-1,j+1-size,2,size,closed?GD.bone[1]:EYE_GRAVE);
      if(!closed)p.sockets.push([i,j]);
    }
    for(const [x,y] of candles){
      const [u,v]=on(x,y),i=rn(u),j=rn(v),a=G.t*9+x;
      if(p.dimWicks>.62+.032*x){b.set(i,j-1,GD.gold[2]);continue;}
      b.rect(i-1,j-2,2,3,hex('#ee9435'));b.rect(i,j-1,1,2,hex('#fff5b4'));
      b.rect(i+rn(.68*sin(a)),j-3,1,2,hex('#ffbf54'));
    }
  }
  function graveSleeve(b,S,E,H,r,part,far,k){
    if(part!=='arm')return;
    const A=[...S,0],B=[...E,1],C=[...H,2];
    volBegin(b);
    const fold=limbRings(A,B,C,[[0,2,2,2],[.44,2.45,2.5,2.7],[.93,2.3,2.3,2.2],
      [1.32,2.2,2.5,2.4],[1.68,2.5,3.2,2.6]],k);
    volHide(fold,mourning,{open:true,v:far?-2.25:-1.3});
    const cuff=limbRings(A,B,C,[[1.25,2.4,2.6,2.6],[1.38,2.48,2.8,2.68],
      [1.73,2.72,3.35,2.9],[1.81,2.78,3.42,3.1]],k,{jag:0});
    volHide(cuff,i=>i===1?ivory:D.brass,{open:true,v:far?-1.9:-.7});
    if(!far){
      volume(id3,...S,4,6.5,5.3,5,ivory,9,-1.45);
      for(let i=0;i<3;i++){
        const [x,y]=S;
        volStrand([x-5+i*3,y-2,9],[x-7+i*3,y+6-i,8],1.5,.5,ivory,-.55);
      }
      volume(id3,S[0]+2,S[1],9,2.35,2.35,2,D.brass);
    }
    volLight({gap:4,rim:.5});volPut(b);
  }
  function graveDress(b,q){
    const {w,cx,cy,hx,hy,nx,ny,tw}=q,D=GD.crypt,B=GD.bone;
    const at=gown(b,q,D,{y0:-2,w1:10.4,lift:0,lines:[-.7,-.44,.66]});
    const angle=t=>.14-.41*t*tw;
    const pt=(t,a,off=0)=>{
      const r=w*(.94+.12*t)+off,u=sin(a)*r;
      return [lerp(hx,cx,t)+u*lerp(1,nx,t),lerp(hy,cy,t)+u*ny*t,r*cos(a)*.78];
    };
    volBegin(b);
    volHide([0,.52,1].map(t=>({
      c:[lerp(hx,cx,t),lerp(hy,cy,t),0],
      p:Array.from({length:13},(_,i)=>pt(t,pi*(i/12-.5)))
    })),mourning,{open:true,v:-.75});
    volStrand(pt(0,angle(0),.7),pt(1,angle(1),.7),2.1,2.4,ivory,-1.45);
    for(let i=0;i<4;i++)for(const d of [-1,1]){
      const t=.27+i*.173,a=angle(t);
      const m=pt(t+.04,a+d*.83,.55);
      volStrand(pt(t,a+d*.26,.6),m,.65,.78,ivory,-.6);
      volStrand(m,pt(t-.075,a+d*1.29,.3),.78,.5,ivory,-1.2);
    }
    volLight({rim:.4});volPut(b);
    const a=at(-.18,0),z=at(.49,0),l=at(-.19,.88),r=at(.4,.88);
    b.poly([...a,...z,...r,(l[0]+r[0])/2,r[1]+1.5,...l],B[2]);
    b.line(...z,...r,B[3]);
    for(const t of [.29,.55,.81]){
      const e=at(.12,t),x=rn(e[0])-1,y=rn(e[1])-1;
      b.rect(x-1,y,4,3,D[1]);b.rect(x-1,y,4,2,B[5]);
      b.set(x-1,y+1,D[0]);b.set(x+2,y+1,D[0]);b.rect(x,y+2,2,1,B[4]);
    }
    for(let x=-6;x<=6;x+=2)b.rect(hx+x,hy-1+((x&2)?1:0),1,2,B[x<=-4?2:4]);
  }
  /* Точка подвеса в координатах крюка. Кольцо рисуется на ней же,
     вторая рука при таране по-прежнему скользит вдоль древка. */
  const staffTip=LOOK.grave.tails[0];
  const boneHook={...WEAPON.gravestaff,b:new Buf(1,1),px:0,py:0};
  function graveStaff(b,[x,y],a,scale,k,front){
    if(!front)return;
    const at=(u,v,z)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,z];
    const {dome,rod}=detail(at);
    volBegin(b);
    rod([-22,0,1],[27,0,1],1.6,2.1,ivory,-.56);
    dome(-22,0,1,2.3,2.3,2.1,ivory,7,-.66);
    for(const i of [-18,-14,8,19,22])rod([i,-2.36,3],[i,2.36,3],.9,1.3,D.brass,-.42);
    rod([23,0,2],[31,-7,2],2.7,.35,ivory,-.53);
    const crook=[at(24,0,2),at(31,-1,2),at(38,.4,2),at(42,5,2),at(staffTip.x,staffTip.y,2)];
    wyTube(crook,[2.32,2.8,2.3,1.89,1.08],ivory,{n:12,v:-.4});
    dome(28,-.35,5,3.8,3.88,2.7,D.brass,8,-.4);
    dome(28,-.35,8,1.95,2,2,D.black,7,-1);
    dome(staffTip.x,staffTip.y,4,1.89,1.9,1.8,D.brass,7,-.42);
    volLight({rim:.5,gap:4});volPut(b);
    const [u,v]=at(28,-.35,9);
    b.rect(rn(u)-1,rn(v)-1,2,2,GD.gold[5]);
  }
  /* У объёмного черепа глаза расставлены шире, чем у куклы из
     «Замысла». Светятся только пиксели, не загороженные посохом. */
  function graveRig(b,x,y,p,L,sim){
    const sockets=[];
    const m=drawHuman(b,x,y,{...p,sockets},L,sim);
    m.eyes=[];
    for(const [u,v] of sockets)if(b.get(u,v)===EYE_GRAVE)m.eyes.push(u,v);
    return m;
  }
  function graveChain(b,q,t){
    drawLinks(b,q,t.c,1.24);
    const last=q.at(-1),x=last.x,y=last.y,g=GD.gold;
    b.rect(x-1,y,3,1,g[3]);
    b.rect(x-2,y+1,5,5,g[1]);
    b.rect(x-3,y+3,7,3,g[2]);
    b.rect(x-2,y+2,4,4,g[3]);
    b.rect(x+1,y+1,1,5,g[4]);
    b.rect(x+2,y+3,1,3,g[4]);
    b.set(x+1,y+2,g[5]);
    b.rect(x-4,y+6,9,1,g[3]);
    b.rect(x,y+6,3,1,g[4]);
    b.rect(x-3,y+7,7,1,g[1]);
    const swing=clamp(x-q.at(-2).x,-1,1);
    b.line(x,y+7,x+swing,y+9,g[1]);
    b.rect(x+swing-1,y+8,2,2,g[3]);
    b.set(x+swing,y+8,g[4]);
  }
  function ferry(e,r,s) {
    const t=r.time,b=r.ship||(r.ship=new BoneShip()),plunge=step(.08,.94,s.die);
    const {w,hit,act,u,light}=s;
    const rush=act==='rush',swing=act==='swing',toll=act==='cast'||e.state==='change';
    const speed=unit(Math.abs(e.x-r.x)/(Math.max(.009,r.dt)*310));
    const load=w?step(.06,.9,u):hit?1-step(.02,.26,u):0;
    b.t=t;b.x=0;
    b.bow=Math.max(FERRY_BANK,e.face>0?ARENA.x1-e.x:e.x-ARENA.x0);
    b.low=1-step(116,155,b.bow);
    /* На низких экранах держим пасть и колокол ниже полосы выносливости. */
    b.shallow=1-step(112,136,V.gy);
    b.rear=(swing||rush)?load:0;
    b.bite=swing&&hit?step(.02,.29,u)*(1-step(.52,.98,u)):0;
    const age=e.duelT-e.agroundAt;
    b.aground=rush&&s.going&&age>=0?step(0,.1,age)*(1-step(.42,.93,age)):0;
    b.charge=rush&&hit?step(0,.22,u)*(1-step(.72,1,u))*(1-b.aground):0;
    b.tilt=b.bite+b.charge;
    b.rock=.018*sin(1.43*t)+.047*b.rear-.043*b.tilt-.18*plunge;
    if(b.aground)b.rock-=.068*b.aground*sin(19*age)*Math.exp(-3.3*age);
    b.y=3+sin(t*1.72)*1.5+89*plunge;
    b.glow=((s.hot?.49:.19)+.78*(toll?light:.36*light))*(1-plunge);
    b.wind=.7+1.6*speed;
    b.jaw=unit(.065+.055*sin(t*2)+.92*b.rear+.38*b.charge+.32*b.bite+.5*plunge);
    b.jaw*=1-b.aground;
    DUEL.ferryman?.helm(e,r,s,b,plunge);
    g.save();g.beginPath();g.rect(-170,-210,350,214);g.clip();
    g.save();g.scale(-1,1);b.drawBack(g);g.restore();
    const [x,y]=b.at(40,-21);
    drawRig(e,r,s,-x,y);
    /* Колокол висит на двух свободных звеньях. Выбираем их конец
       уже после поворота посоха и поправки от движения плеча. */
    const {a}=r,clapper=attach(a.loc(a.tails[0]),a.roots[0]).at(-1);
    r.bell=[PX(-x-a.rx)+clapper.x,PX(y-a.ry)+clapper.y+7];
    g.save();g.scale(-1,1);b.drawFront(g);g.restore();
    const X=-b.eye[0],Y=b.eye[1];
    r.fang=[-b.fang[0],b.fang[1]];r.tail=b.tip&&[-b.tip[0],b.tip[1]];r.mouth=[-b.mouth[0],b.mouth[1],b.mouth[2]];
    const flame=((swing||rush)?light:.16*light)*(1-b.aground);
    /* Зрачок горит в пустой глазнице и следует за поворотом черепа. */
    if(plunge<.35){
      dot(X-1,Y-1,'#6da459',4,3);
      dot(X,Y-1,s.hot?'#f8ff95':'#deffbb',2,2);
      if(flame>.5)dot(X,Y-2,'#ffffcd',2,4);
    }
    orb(X,Y,17,r.d.glow,(.32+flame*.48)*(1-plunge));
    if(flame>.26)wisps(t,X+3,Y+6,10,9,16,r.d.glow,flame,1.38);
    if(!plunge)addLight(e.x+X*r.face,e.y+Y,56,r.d.glow,.25+.36*flame,.16);
    g.restore();
    /* Сухой киль поднимает из земли короткий гребень. */
    g.save();g.globalAlpha*=1-plunge;
    if(rush&&(w||hit&&!e.rammed)){
      /* Гребень перед килем помечает низкий таран, клык бьёт выше. */
      const crest=w?light:1;
      orb(66,-6,25,'#98fff1',.58*crest);
      g.save();g.globalAlpha*=crest;
      for(let j=0;j<13;j++){
        const u=(j/13+t*1.91)%1,h=sin(u*pi);
        stroke(67-u*26,-2-h*8,64-u*26,-1-h*8,j%3?'#8fdfc7':'#efffdd');
      }
      g.restore();
    }
    const wake=Math.max(speed,b.charge),crest=b.charge*11;
    for(let i=0;i<36;i++){
      const u=(t*(.68+.21*hash2(i,6,2)+wake)+hash2(i,9,3))%1;
      const x=86-i*5-15*u*speed,y=1-sin(u*pi)*(i<7?5+crest:2+3*wake);
      dot(x,y,i%3?'#5d5842':'#9a946b',i%3+1,1);
      if(i<10&&wake>.25){
        const h=hash2(16,i,41),v=u*(.58+h*.41);
        const j=89+(h*41-17)*v;
        dot(j,-(.3+1.6*h)*sin(pi*v)*crest,i%3?'#6c8470':'#b0c7a1',2,1);
      }
    }
    g.restore();
  }

  /* Зигзаг привязан к двум движущимся точкам, меняет развилки 15 раз/с. */
  function discharge(a,b,t,n=10) {
    const k=Math.floor(t*15); let [x,y]=a;
    for(let i=1;i<=n;i++) {
      const u=i/n, j=sin(u*pi)*6, X=lerp(a[0],b[0],u)+j*(hash2(i,71,k)-.5);
      const Y=lerp(a[1],b[1],u)+j*(hash2(i,74,k)-.5);
      stroke(x,y,X,Y,'#e1faff'); if (i%4===2) stroke(x,y,x+j,y-j,'#7eb9e6'); x=X; y=Y;
    }
  }
  // Шея держит седло, заднее кольцо погружается в тучу. У поверхности
  // короткий отклик на укус, у дальней части тела волна отстаёт.
  const stormHide={...SKJ,
    s:vmat(ramp('#060f21 #0b203f #153962 #205981 #3886ab #79becf #c2e6df')),
    m:vmat(ramp('#040a19 #081931 #0f2b50 #19436a #296783 #569caa #9ad0ce')),
    b:vmat(ramp('#18212f #33425a #576f80 #8fa9ac #c3cfbe #e7e5cd #faf6df')),
    f:vmat(ramp('#130909 #462427 #7e3a25 #ac572a #d6923e #f7bd61 #ffecab')),
    h:WJ.h,t:WJ.t,e:WJ.e,p:WJ.p,l:WJ.l};
  function cloudWyrm(){
    const a=new Skywyrm(408,232,3.32),o=a.o;
    a.fog=hex('#394966');
    Object.assign(o,{x:318,y:133,materials:stormHide,scale:3.2,df:28,plate:2.6,gap:5,
      fin:u=>5.3*step(1,7,u)*(1-step(10,15,u))+4.3*step(26,35,u)});
    o.path=()=>{
      const k=a.k,c=cos(o.hd)*cos(o.yaw),s=sin(o.hd),z=sin(o.yaw);
      const jaw=q=>[o.x-q*k*c,o.y-q*k*s,-q*k*z];
      const P=[jaw(5),jaw(10)];
      const root=jaw(10),t=o.t,tilt=o.bend;
      const link=(x,y,d,lag,wave)=>{
        const w=sin(t*1.73-lag)*wave;
        P.push([root[0]-x+w*.57,root[1]+y+w+tilt*step(0,39,x),root[2]-d]);
      };
      link(16,-2,7,.2,1.3);link(39,-7,11,.72,2.5);
      link(64,-8,17,1.2,3.7);link(91,-4,25,1.65,5);
      link(122,-18,39,2.2,8);link(144,-56,58,2.9,10);
      link(172,-77,73,3.3,9);link(206,-64,90,3.72,10);
      link(219,-27,100,4.2,12);link(202,11,117,4.7,10);
      link(165,43,141,5.1,10);link(128,74,175,5.55,11);
      link(155,123,193,6,9);
      return P;
    };
    return a;
  }
  const RIDGE=21;
  // Передняя и задняя подпруги огибают шею по той же поверхности,
  // на которой лежит чепрак. Медная пряжка находится на ближней стороне.
  function saddle(wy,x,y,t) {
    const at=(u,a,h=.58)=>{
      const [X,Y]=wy.S(u,a,h);return [x+X,y+Y];
    };
    for(let i=0;i<32;i++){
      const u=RIDGE-5+i*.32,edge=i===0||i===31,hem=i===2||i===29;
      let p=at(u,-.55);
      for(let j=0;j<10;j++){
        const a=-.33+j*.18,q=at(u,a+.45*step(0,1,1-Math.abs(15-i)/15));
        const c=edge?'#171a24':hem?'#e1a34d':j>7?'#541e23':j>4?'#8a3026':i%7===2?'#c65b3a':'#ae412b';
        stroke(...p,...q,c,2);p=q;
      }
    }
    for(const side of [-1,1]){
      const u=RIDGE+side*3.68;
      let p=at(u,.16);
      for(let j=1;j<=16;j++){
        const q=at(u,.16+j*.181,.39);
        stroke(...p,...q,'#25161b',3);stroke(...p,...q,j<7?'#ba8153':'#744732',1);
        p=q;
      }
      const [a,b]=at(u,1.51);
      dot(a-2,b-2,'#432134',6,6);dot(a-1,b-1,'#da9a45',4,4);
      dot(a,b,'#642f20',2,2);dot(a-1,b-1,'#fff3ba',2);
    }
    const [a,b]=at(RIDGE,0,.7);
    stroke(a-10,b,a+10,b,'#271926',4);stroke(a-9,b,a+9,b,'#ae653c',2);
    for(const d of [-1,1]){
      stroke(a+d*9,b,a+d*11,b-4,'#35232c',3);
      dot(a+d*11,b-5,'#c48b4b',3,2);dot(a+d*11,b-5,'#ffd57b',1);
    }
  }
  // При втором выходе из облаков у змея нет всадника. Место укуса
  // обозначено двумя клыками. Поворот черепа не смещает точку удара.
  function stormSurf(e,r){
    const t=e.t,x=(e.biteX-e.x)*r.face;
    const rise=step(.24,.91,t),snap=step(.93,1.14,t),sink=step(1.33,1.94,t);
    if(t<1.94){
      const wy=r.wyrm||(r.wyrm=cloudWyrm());
      if(t>.24){
        const beat=e.hit&&t<1.23;
        if(!r.lastSurf||r.lastSurf>t||t-r.lastSurf>=1/30-.001||beat&&!r.beat){
          r.lastSurf=t;r.beat=beat;
          Object.assign(wy.o,{t:r.time,bend:37-28*snap,hd:-.52+.25*rise+.48*snap+.26*sink,
            yaw:.34+.18*rise-.24*snap,roll:.13-.2*rise+.31*sink,
            jaw:.045+.89*rise*(1-snap)+.12*sink,fr:.56+.39*rise,lid:1-sink,
            look:[.65,.53],pupil:.21,tongue:.12,hit:0});
          wy.frame();
        }
        const a=wy.c.H(16,-1.8,0),b=wy.c.JP(15,-3,0);
        const dx=rn(-(a[0]+b[0])/2-38*(1-snap)-58*sink);
        const dy=rn(-(a[1]+b[1])/2+127-191*rise+47*snap+132*sink);
        const mirror=r.face*e.surfDir;
        // Клыки и глаз движутся отдельно от всадника. В координатах
        // куклы их можно проверить по той же маске, что и оружие.
        r.surfHead=[a,b,wy.eye].map(([u,v])=>[x+mirror*(dx+u),dy+v]);
        g.save();g.translate(x,0);g.scale(mirror,1);
        g.beginPath();g.rect(-425,-280,545,282);g.clip();
        g.globalAlpha*=step(.24,.6,t)*(1-sink);g.drawImage(wy.cv,dx,dy);
        orb(dx+wy.eye[0],dy+wy.eye[1],11,'#ffb747',.58);
        g.restore();
      }
      if(!e.hit){
        const k=step(.13,1.14,t);
        northPixel(x-31,-2,62,2,'#73361c');northPixel(x-30,-2,60,1,'#ffd688');
        for(const d of [-1,1]){
          const a=x+d*30;
          for(let i=0;i<9;i++){
            const l=1+((8-i)>>1);
            northPixel(a-l+1,-3-i,l*2,1,'#813c1c');
            northPixel(a-l+2,-3-i,l,1,'#ffefad');
          }
          northLine(a,-4,a-d*29*k,-4,'#ffbb51');
          orb(a,-4,12,'#ffc347',.28+k*.46);
        }
      }
    }
  }

  /* Атака в седле идёт от клыков. По отдельности ставим нижнюю челюсть
     и голову, после проекции сводим середину зева с точкой попадания. */
  function storm(e,r,s) {
    const {time:t}=r, {u,act,hit,w,hot,going}=s, drop=e.state==='change'?u:hot?1:0;
    const back=unit(((e.reboundUntil||0)-t)/.52);
    r.backfire=back; r.mouth=r.dragonEye=r.surfHead=null;
    if(e.state==='tide')stormSurf(e,r);
    if(drop>=.94)return drawRig(e,r,s);
    const wy=r.wyrm || (r.wyrm=cloudWyrm());
    const melee=going&&!s.ranged, shot=going&&act==='shot', jump=act==='leap', charge=act==='rush';
    const snap=hit?step(.105,.282,u)*(1-step(.39,.91,u)):0;
    const open=w?step(.16,.88,u):hit?1-step(shot?.32:melee?.16:.23,shot?.71:melee?.36:.85,u):0;
    const rear=w?step(.15,.9,u):hit?1-step(.04,.275,u):0;
    const cry=step(0,.21,drop)*(1-step(.25,.55,drop)), sink=step(.24,.91,drop);
    const recoil=step(.32,.54,u)*(1-step(.54,.93,u))*(shot&&hit?1:0);
    const bank=melee?jump?.41:charge?.08:.23:.11;
    const sway=.03+.06*sin(t*1.72)-rear*bank+(melee?.16:.025)*snap;
    const hurt=sin(pi*back), blink=step(0,.071,Math.abs((t+.1)%3.67-.18));
    /* Чёткий момент укуса даже при редких кадрах, остальную дорогую
       геометрию, как в «Замысле», считаем не чаще тридцати раз в секунду. */
    const beat=hit&&u>=.25&&u<.36;
    if(!wy.cv || t-r.lastFrame>=1/30-.001 || t<r.lastFrame || beat&&!r.beat) {
      r.lastFrame=t;
      Object.assign(wy.o,{t:t*.85,bend:10+7*rear-12*snap+14*sink,hd:sway-.29*cry+.59*sink-.21*hurt-.2*recoil,
        yaw:.46+.073*sin(t*1.33)-.18*snap+.19*cry,roll:.13*sin(t*1.79)+.13*rear+.31*sink,
        jaw:unit(.072+.04*sin(t*2.7)+(melee?.87:shot?.77:.43)*open+.72*cry+.35*hurt),
        fr:.42+s.light*.55+.41*cry,lid:blink*(1-step(.16,.34,drop))*(1-.82*hurt),
        look:[.5+open*.35,.27+.33*rear],pupil:.29-.1*s.light,tongue:open*.35,

        hit:e.flash>0?.34:.53*back});
      wy.frame();
    }
    r.beat=beat;
    const top=wy.c.H(16,-1.8,0),low=wy.c.JP(15,-3,0);
    const mx=(top[0]+low[0])/2,my=(top[1]+low[1])/2;
    const aim=melee||shot?snap:0;
    /* Укус заканчивается внутри арены. Если рыцарь у ворот, голова
       змея доходит до него, а всадник с седлом остаётся позади пасти. */
    const from=e.state==='change'&&e.offSaddle?e.leapOff:e.x;
    const edge=!shot&&from>=ARENA.x0&&from<=ARENA.x1?
      (r.face<0?from-ARENA.x0:ARENA.x1-from)-10:Infinity;
    const rest=-301+3*sin(t*1.9)-rear*(melee?14:7)-14*recoil-11*hurt;
    const x=rn((from-e.x)*r.face+lerp(Math.min(rest,edge-mx),Math.min(shot?45:jump?101:85,edge)-mx,aim)-63*sink);
    // На низких экранах змей поджимает шею в полёте. Сам укус всегда у настила.
    const bow=jump&&hit?clamp(221-V.h,0,49)*unit(-(e.lift||0)/59):0;
    const y=rn(lerp(-178+4*sin(t*2.24)-rear*(melee?8:5)-7*recoil-7*hurt,(shot?-27:jump?-15:-18)-my,aim)+117*sink-4*cry+bow);
    const eye=r.dragonEye=[x+wy.eye[0],y+wy.eye[1]], mouth=r.mouth=[x+mx,y+my];
    // В прыжке линия настила остаётся внизу, иначе срезается нижняя челюсть.
    g.save(); g.beginPath(); g.rect(-400,-300,660,303-(e.lift||0)); g.clip();
    g.globalAlpha*=1-step(.37,.91,drop); g.drawImage(wy.cv,x,y);
    saddle(wy,x,y,t);
    orb(...eye,8,'#ffb74b',.12+.31*open);
    const fire=shot?open:.32*open;
    orb(...mouth,21,'#bcedff',fire*.74);
    if(fire>.4)wisps(t,...mouth,15,12,17,'#e7fcff',fire,2.1);
    g.restore();
    /* Ноги отрываются от стремян прежде, чем змей нырнёт. Во время
       прыжка опора всадника уже не следует за падающей спиной. */
    const h=unit((drop-.205)/.505),q=ease(h),seat=wy.S(RIDGE,0,.7);
    const dx=lerp(x+seat[0],-19,step(.205,.36,drop));
    const dy=lerp(y+seat[1]+7,-33,step(.205,.36,drop));
    const rise=35-clamp((184-V.h)*.36,0,9);
    drawRig(e,r,s,dx*(1-q)+9*sin(pi*h),dy*(1-h)-rise*4*h*(1-h));
    if(!drop && shot && open>.42 && !G.calm) {
      g.save(); g.globalAlpha*=open*.8;
      discharge(r.off,eye,t,9); discharge(eye,mouth,t,8);
      g.restore();
    }
  }
  /* Блик на связке ключей, руке заклинателя, челюсти змея или острие.
     На низком экране он скользит вдоль клинка к гарде, оставаясь в кадре. */
  function guideWarning(e,r,s,X,Y,j) {
    let mark=r.tip, root=r.hand;
    if(e.dual&&e.spell)mark=r.ice?r.off:[r.hand[0]+6*cos(r.a.wa),r.hand[1]+6*sin(r.a.wa)];
    if(e.saga==='thunder'){
      if(!s.hot&&s.act!=='cast')mark=r.mouth;
      else if(s.hot&&s.ranged)mark=r.off;
    }
    if(!mark)return;
    if(e.saga==='siege'&&s.act==='shot')root=[mark[0],r.deck[1]+24];
    if(e.saga==='surt'&&!s.ranged){
      /* Берём ось до округления спрайта. Под полупрозрачной
         панелью сдвигаем искру вдоль меча до нижней шкалы. */
      const a=r.a;
      mark=[a.tip[0]-a.rx,a.tip[1]-a.ry];
      root=[a.hand[0]-a.rx,a.hand[1]-a.ry];
      Y-=20*(1-step(194,229,X+r.face*mark[0]))*(1-step(185,213,V.h));
    }
    const [x,y]=warningPoint(r,X,Y,mark,root);
    e.warning.x=e.x+r.face*x+j;
    e.warning.y=e.y+y;
  }
  function warningPoint(r,X,Y,mark,root){
    const x=X+r.face*mark[0],y=Y+mark[1];
    if(y>=24&&x>=13&&x<=V.w-13)return mark;
    const dx=root[0]-mark[0],dy=root[1]-mark[1];
    const k=unit(Math.max(
      (y<24&&dy>0)?(24-y)/dy:0,
      (x<13&&dx*r.face>0)?(13-x)/(dx*r.face):0,
      (x>V.w-13&&dx*r.face<0)?(V.w-13-x)/(dx*r.face):0));
    return [mark[0]+k*dx,mark[1]+k*dy];
  }
  function draw(e) {
    if(e instanceof RuneKing)return false;
    const d=lords[e.saga]; if (!d) return false;
    if(e.saga==='thunder'&&e.state==='sleep')return true;
    if(e.saga==='noon'&&e.copies?.length)drawMirages(e);
    const j=G.stop>0 && G.jit===e && !G.calm ? (G.t*60|0)%2?2:-1 : 0;
    const X=farX(e.x-V.ex)+j, Y=farY(V.gy+V.eh+e.y);
    if (X < -330 || X > V.w+330 || Y < -90 || Y > V.h+260) return true;
    const prev=rigs.get(e), r=prev?.name===e.saga?prev:init(e,d), s=timing(e,r);
    r.dt=clamp(G.ft-(r.time??(G.ft-1/60)),0,.067); r.time=G.ft; r.face=e.face<0?-1:1;
    /* тяжёлые владыки разворачиваются, а не перещёлкиваются */
    const turn=e.state==='turn'?Math.max(.14,Math.abs(cos(pi*s.u))):1;
    g.save(); g.translate(X,Y); g.scale(r.face*turn,1); g.globalAlpha*=unit(e.fade??1)*(1-step(.78,1,s.die));
    if(e.saga==='thunder'&&e.phase<2){
      g.globalAlpha*=e.aero??1;
      g.beginPath();g.rect(-439,-317,880,321-e.y);g.clip();
    }
    r.screenX=X;r.screenY=Y;
    if (d.back) d.back(e,r,s);
    if (e.saga==='ferryman') ferry(e,r,s);
    else if (e.saga==='thunder') storm(e,r,s);
    else drawRig(e,r,s);
    if (e.saga==='spinner') threads(e,r,s);
    if(r.shimmer)g.globalAlpha*=1-r.shimmer;
    if (d.front) d.front(e,r,s);
    if(s.w&&e.warning?.t<.26)guideWarning(e,r,s,X,Y,j);
    const eclipsed=e.saga==='noon'&&s.hot&&!s.die;
    if(!eclipsed&&(r.shimmer||0)<.6)pulse(e,r,s);
    g.restore(); r.x=e.x; return true;
  }


  /* Материалы, которыми добраны недостающие в чертежах куклы.
     Рельеф скоб, чеканки и ремней рисуем на костях, после их поворота. */
  const iron=ramp('#17171f #272a32 #454951 #6b7478 #abb8b4 #ebe9cd');
  const brass=ramp('#301818 #593223 #86502e #bf8040 #eab959 #fff1ad');
  const leather=ramp('#1e1313 #3c2119 #5c3022 #834429 #b97543 #e2a966');
  const hide=ramp('#28232b #514243 #8e6e5a #bba78a #dfcfad #fff4d3');
  const coal=ramp('#130e16 #27131b #3e1920 #66232a #9c3432 #d85835');
  const trio=(r,i=0)=>r.slice(i,i+3);
  const local=(b,x,y,k=1)=>({
    line:(u,v,U,V,c,w=1)=>b.line(x+u*k,y+v*k,x+U*k,y+V*k,c,w),
    dot:(u,v,c)=>b.set(rn(x+u*k),rn(y+v*k),c),
    poly:(p,c)=>b.poly(p.map((q,i)=>(i&1?y:x)+q*k),c),
    path:(p,c,w=1)=>b.path(p.map((q,i)=>(i&1?y:x)+q*k),c,w),
    oval:(u,v,r,h,c)=>b.ellipse(x+u*k,y+v*k,k*r,k*h,c)
  });
  function pin(b,x,y,p=brass,z=1.35) {
    b.ellipse(x,y,z+.45,z+.45,p[0]); b.ellipse(x,y-.25,z,z,p[3]);
    b.set(rn(x)-1,rn(y)-1,p[5]); b.set(rn(x),rn(y),p[4]);
  }
  function keyframes(name,base,rows) {
    ANIM[name]=rows.map(([t,f,ease])=>K(t,{...base,...f},ease));
    return name;
  }
  function idle(name,p,up,down={},period=3.12) {
    return keyframes(name,p,[[0,{}],[period*.45,up],[period*.78,down],[period,{}]]);
  }

  const cold=ramp('#0b1528 #172845 #25466b #4979a4 #75c4e6 #dbffff');
  const fur=ramp('#1f2636 #3d5069 #758da4 #a0b7c8 #d2e5e8 #fbfff8');
  const pink=ramp('#42253a #79434a #ad6d64 #d9917a #f0c4a0 #ffe2b7');
  /* Великаны отливаются тем же объёмным растеризатором, что Хрунгнир.
     D — материалы. Вершины передаются в vol* уже с глубиной в клетках. */
  const D={
    iron:vmat(iron),brass:vmat(brass),hide:vmat(hide),wood:vmat(leather),coal:vmat(coal),fur:vmat(fur),
    troll:vmat(ramp('#20201b #343523 #525337 #797851 #9d9a69 #bcb184')),
    nose:vmat(ramp('#281915 #493127 #70503c #946b4f #c48e67 #e3b785')),
    copper:vmat(ramp('#301617 #512524 #873b24 #c3612a #e68d4e #ffd8a0')),
    apron:vmat(ramp('#433631 #69574c #8e7962 #bcaa85 #dfc79b #f7e5b7')),
    black:vmat(ramp('#09090e #120e17 #18131b #241b22 #2e2228 #45313a'))
  };
  const id3=(x,y,z)=>[x,y,z];
  const move3=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
  const interp3=(a,b,t,z=0)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)+z];
  function volume(at,x,y,z,rx,ry,rz,m,n=10,v=0) {
    const O=at(x,y,z), T=at(x,y,z+rz);
    let edges=[];
    for (let i=0;i<n;i++) {
      const t=TAU*i/n, u=cos(t)*rx,w=sin(t)*ry;
      edges.push([at(x+u,y+w,z),at(x+u*.72,y+w*.72,z+rz*.71)]);
    }
    for (let j=0;j<n;j++) {
      const [a,b]=edges[j], [c,d]=edges[(j+1)%n], o={v};
      volFace(a,c,d,O,m,o,j); volFace(a,d,b,O,m,o,j); volFace(b,d,T,O,m,o,j);
    }
  }
  function detail(at) {
    return {
      dome:(...q)=>volume(at,...q),
      plate:(P,z,m,v)=>volPoly(P.map(([u,y,d])=>at(u,y,z+(d||0))),m,v),
      line:(P,z,m,v)=>volLine(P.map(([u,y,d])=>at(u,y,z+(d||0))),m,v),
      rod:(a,b,r,s,m,v)=>volStrand(at(...a),at(...b),r,s,m,v),
      rim(x,y,z,rx,ry,r,m,v=0) {
        let o=at(x+rx,y,z);
        for(let i=1;i<=16;i++) {
          const n=TAU*i/16, w=at(x+cos(n)*rx,y+sin(n)*ry,z);
          volStrand(o,w,r,r,m,v-.55*sin(n)); o=w;
        }
      }
    };
  }
  function collar(c,t,r,h,m,padding=.28) {
    const row=(t,d)=>({c:c.B(t,0,0),p:RING8.map(([f,s])=>c.B(t,f*(r[0]+r[1]+d*2)/2+(r[0]-r[1])/2,s*(r[2]+d)))});
    volLoft([row(t-h,0),row(t-h*.69,padding),row(t+h*.7,padding),row(t+h,0)],m,{seed:548,jit:.66});
  }
  function sleeveBand(rows,i,j,m,puff=.24) {
    const edge=(row,f)=>({c:row.c,p:row.p.map(P=>interp3(row.c,P,1+f))});
    volLoft([edge(rows[i],.02),edge(rows[i],puff),edge(rows[j],puff*.82),edge(rows[j],.03)],m,{seed:233,jit:.4,open:true});
  }
  function eye(c,x,y,z,w,h,color) {
    const a=c.at(x,y,z);
    if((c.p.lid??1)>.24) c.eyes.push([a[0],a[1],w,h,a[2],color]);
    else volLine([c.at(x-w*.7,y,z),c.at(x+w*.7,y,z)],D.black,1);
  }
  function bulk(name,o,mesh) {
    /* У головы есть шарнир в общей схеме. Оболочка строится в Q.head. */
    _heads[name]=new Buf(46,46);
    LOOK[name]={...LOOK.mosstroll,head:name,headY:9,neckY:11,headX:4,sh:1.55,
      draw:drawBulk,solid:true,tails:null,fx:null,wk:1,...o,
      mesh:{arm:LOOK.mosstroll.mesh.arm,leg:LOOK.mosstroll.mesh.leg,
        yaw:.24,span:16,sw:6.4,armZ:9.2,hipZ:4.7,headZ:6.4,handZ:5.8,farZ:4.6,
        headS:1,neck:[1,6.6,5.1,-3,8],gap:4.7,jag:.062,jit:.6,seed:705,...mesh}};
  }
  function toolSpace(H,wa,wl,z) {
    const c=cos(wa),s=sin(wa);
    return (u,v,d=0)=>[H[0]+c*u*wl-s*v,H[1]+s*u*wl+c*v,z+d];
  }
  /* На низком экране в верхней точке прыжка уводим оружие вбок
     и подбираем голову. В момент касания поза уже обычная. */
  function tuckJump(e,r,s) {
    if(s.act!=='leap'||!s.hit||!(e.lift<0))return 0;
    return unit(-e.lift/59)*unit((184-r.screenY+e.lift)/64);
  }

  /* Белый перевал. Шкура серого волка, оленья корона и костяные плечи
     лука. За два ремешка на короне и тяжёлую косу отвечают цепи Actor. */
  D.cold=vmat(cold);
  D.skin=vmat(pink);
  D.ice=vmat(Object.assign(cold.slice(),{lit:true,thin:true}));
  function braid(c,i,z,m,band,r) {
    const links=c.sim?.tails?.[i]; if(!links)return;
    const q=hangFrom(links,c.R.tails[i]), end=q.length-1;
    let last;
    for(let j=1;j<=end;j++) {
      const a=q[j-1], b=q[j], dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
      const at=(u,s)=>[a.x+u*dx+s*dy/d,a.y+u*dy-s*dx/d,z+j*.11];
      const w=r*(1-j/end*.36);
      volStrand(at(-.15,0),at(1.05,0),w*1.1,w,m,-.94);
      for(const side of [-1,1]) {
        const u=.19*side;
        volStrand(move3(at(.18+u,side*w*.67),0,0,r),move3(at(.74+u,-side*w*.56),0,0,r),
          w*.74,w*.47,m,side>0?-.3:.5);
      }
      last=at;
    }
    volStrand(last(.73,0),last(.98,0),r*.9,r*.86,band,.4);
    volStrand(last(.98,0),last(1.76,0),r*.74,.16,m,.25);
  }
  function hunterHead(c) {
    const {at,p}=c, q=detail(at);
    q.dome(-1,0,-1,8.6,8.3,6,D.fur,12,-.32);
    q.dome(1.5,.4,3,6,6.7,4.2,D.skin,10,.18);
    /* Срез скулы, тёмная полоска губ. */
    q.plate([[.4,3],[4,2],[6.4,2],[5.3,5.8],[3.3,7],[1,6]],7.4,D.skin,4.2);
    q.rod([2.8,4.9+.9*p.squint,8],[5.6,4.8,8],.53,.39,D.coal,-.24);
    q.rod([4,.9,8],[4.4,3.3,8.2],.54,.9,D.skin,.85);
    for(const [x,w] of [[.85,3],[6.1,2]]) {
      q.dome(x,.56,7.3,w*.79+.21,2.1,1,D.black,7,-1);
      const side=x>4?-1:1;
      q.rod([x-side*2.55,-1.32-side*p.squint,8],[x+side*1.7,-.39+.9*p.squint,8],1.25,.78,D.black);
      eye(c,x+.2,.72,9,w,2,cold[5]);
    }
    /* Серебряные пряди за ухом. Над бровью синий налобник. */
    q.rod([-4,-4,5],[-5,4,8],3.2,2.1,D.fur,.4);
    q.rod([-4,-2,7],[-2.8,6,9],1.55,.18,D.fur,.53);
    q.rod([-6.6,1,6],[-8.3,7,5],1.95,.32,D.fur,-.21);
    q.dome(-.65,-4.7,1,7.52,4.77,6.6,D.fur,12,.21);
    for(const [x,y] of [[-6,-1],[-3,-2],[.6,-3],[6,-4]])q.rod([1,-8.5,6.8],[x,y,7],1.9,.26,D.fur,.3);
    q.rod([-6,-2,9],[.7,-3.3,9],1.7,1.5,D.cold,-.23);
    q.rod([.6,-3.3,9],[7.2,-3.7,8],1.55,1.1,D.cold,-.23);
    q.line([[-6,-3],[0,-4.56],[6.9,-4.7]],12,D.brass,4.7);
    q.dome(3.9,-3.8,11,2.32,2.35,.93,D.brass,6);
    q.plate([[3.9,-5.7],[5.1,-3.6],[3.8,-1.8],[2.5,-3.6]],12,D.ice,4+p.frost);
    for(const side of [-1,1]) {
      const near=side<0, z=near?5:-5;
      const v=near?0:-.78, X=near?-5:5;
      const A=(x,y)=>at(X+x*side,y,z);
      for(const [x,y,X,Y,r,s] of [[0,-3,4,-7,2.35,1.76],[4,-7,5.15,-13,1.83,1.13],
        [5,-12,3.1,-21,1.32,.08],[4.85,-11,1.6,-14,1.38,.8],[1.6,-13.6,.41,-17.2,.89,.06],
        [3.7,-6.8,9.3,-10,1.41,.84],[9.1,-9.6,10.7,-16.5,1.15,.04],
        [5,-12.5,7.75,-17,1.1,.04]])volStrand(A(x,y),A(X,Y),r,s,D.fur,v);
      volBar(A(3.2,-6.2),A(4.6,-8.44),2.21,1.96,D.brass,{v:v-.17});
      q.dome(X,-4,z+1,2,2.1,2,D.brass,7);
      const chain=c.sim?.tails?.[near?1:2];
      if(!chain)continue;
      const l=hangFrom(chain,c.R.tails[near?1:2]), end=l.at(-1), root=l[0];
      volStrand([root.x,root.y,z],[end.x,end.y,z],.56,.54,D.brass,v);
      volStrand([end.x,end.y,z],[end.x+(end.x-root.x)*.42,end.y+3.4,z],1.44,.21,D.ice,.45);
    }
    braid(c,0,3,D.fur,D.brass,2.5);
  }
  function hunterPelt(c) {
    const {S1,S2}=c.R;
    for (const [S,z,dim] of [[S2,-4,-1],[S1,c.z1+2,0]]) {
      const at=(x,y,v)=>[S[0]+x-(dim?0:1.55),S[1]+y+(dim?0:1.75),z+v], q=detail(at);
      q.dome(-.6,.65,0,7.45,5.6,5.6,D.fur,9,dim-.29);
      for(let j=0;j<7;j++){
        const a=.27+j*.42;
        volStrand(at(3*cos(a),1.8*sin(a),3),at(9*cos(a),6*sin(a)+1.4*hash2(j,1,37),4),
          2.45,.1,D.fur,dim-.77+.55*cos(a));
      }
      if(dim) continue;
      /* Морда волка с тёмными ушами, голубыми глазами и чёрным носом. */
      for(const f of [-1,1]) {
        q.rod([f*3.2,-1.2,5],[f*5.7,-6.8,6],2.65,.17,D.fur);
        q.rod([f*3.6,-1.9,6],[f*5.3,-5,7],1.25,.04,D.black);
      }
      q.dome(0,.35,5,5.63,4.71,2.31,D.fur,9,-.86);
      for(const f of [-1,1]){
        q.rod([f*4.44,-.54,8],[f*.77,1.63,8],1.48,1.13,D.black,-.6);
        q.rod([f*3.2,.4,10],[f*1.95,1.2,10],.72,.62,D.ice,.16);
        q.rod([f*4.6,1.8,8],[f*3.1,5.1,9],1.32,.22,D.fur,-1);
      }
      q.rod([.3,.2,8],[.45,5.5,9],.82,2.15,D.fur,.52);
      q.dome(.56,5.42,11,1.74,1.13,1,D.black,6);
    }
  }
  function hunterDress(c) {
    const {B,k,CH,arm1,arm2}=c;
    volCape(c,D.cold,{w:[5.6,8.1],d:[4.8,5.9],from:[109,87],rag:1.55,trim:D.fur});
    const rows=volKilt(c,D.cold,{r:[4.1,4.2,4.8],t:.015,len:4.7,long:1.2,hang:true,thigh:2.1,n:12,fold:.81,v:-.92});
    volLine(rows[3],D.fur,3.7);
    volLine([rows[1][4],rows[2][3],rows[3][4],rows[2][5],rows[1][4]],D.brass,4.23);
    collar(c,.067,[4.49,4.5,5.2],.094,D.wood);
    const buckle=B(.07,3.21,3.41);
    volume(id3,...move3(buckle,0,0,k),2.06,1.81,1.5,D.brass,6);
    /* Колчан закрыт плащом. Стрелы с пёстрым оперением торчат над плечом. */
    const h=B(.43,-5.4,2), top=B(.92,-9.7,2);
    volBar(h,top,3.52,4,D.wood);
    volBar(interp3(h,top,.69),top,4.22,4.35,D.brass);
    for(let i=0;i<3;i++){
      const end=move3(top,-5-i*2.78,-11+2*i,-3);
      volStrand(end,top,.71,.64,D.wood,.32);
      volStrand(end,interp3(end,top,.45),1.37,.96,i===1?D.cold:D.fur,0);
    }
    volStrand(B(.14,1.5,4),B(.87,4,-1),1.36,1.76,D.wood,.13);
    for(const a of [arm1,arm2]) {
      sleeveBand(a,4,7,D.wood,.24);
      sleeveBand(a,4,5,D.brass,.39);
      sleeveBand(a,6,7,D.iron,.28);
    }
    for(const leg of [c.leg1,c.leg2]) {
      sleeveBand(leg,5,8,D.wood,.15);
      sleeveBand(leg,4,6,D.fur,.46);
    }
    collar(c,.85,[5.6,5.6,6.3],.159,D.fur,.7);
    const charm=move3(B(.7,4.6,2.4),0,0,2);
    volume(id3,...charm,2.79,2.84,1.6,D.brass,8);
    volume(id3,...move3(charm,0,0,1.37),1.78,1.84,.93,D.cold,7);
    volStrand(move3(charm,0,-.81,2.5),move3(charm,0,5.32,2.5),1.24,.23,D.ice,.76);
    hunterPelt(c);
    c.grip2=c.R.wa+pi/2;
    /* Тетива ложится с ближней стороны щеки. */
    c.zh1+=6*c.p.nock;
    if(c.p.frost>.05)c.warm=[CH[0]+8,CH[1],25,c.p.frost*.32,cold[4],9];
  }
  /* Верхняя и нижняя половины лука гнутся от середины. Костяные
     наконечники загибаются обратно, на зарубках держится тетива. */
  function hunterBow(c) {
    const {p,R:{H1,H2,wa},zh1,zh2}=c;
    const d=p.draw, power=p.frost, rot=toolSpace(H2,wa,1,zh2);
    const notch=-7.65-4.1*d, height=26-2.8*d;
    const N=interp3(rot(notch+p.vibration,0,1.7),[...H1,zh1],p.nock);
    volBar(rot(0,-5),rot(0,5),1.6,1.6,D.wood);
    for(const side of [-1,1]) {
      /* Если лук задевает наст, кисть проворачивает его вокруг древка
         стрелы. Нижний конец уходит в глубину, верхний — к зрителю. */
      const yMax=(height+4)*Math.abs(cos(wa));
      const roll=unit((c.Y-H2[1]-(notch+3.2)*sin(wa)-1)/(yMax||1));
      const turn=Math.sqrt(1-roll*roll);
      const T=(x,y,z=0)=>rot(x,y*side*roll,z-turn*y*side);
      const end=T(notch,height);
      volStrand(end,N,.62,.56,D.fur,.32,{u:.6});
      const arc=[[.2,3,1.8],[1.9,7,1.96],[1.65-d,12,2.1],[-1-d*2,16.9-d,1.7],
        [-5.8-d*2.5,20.36-1.6*d,1.29],[notch,height,.94],[notch+3,height+4,.22]];
      for(let j=1;j<arc.length;j++) {
        const [x,y,r]=arc[j-1], [X,Y,R]=arc[j];
        volStrand(T(x,y),T(X,Y),r,R,j===1?D.brass:D.cold,-.3);
        if(j>1)volStrand(T(x+.92,y,1.6),T(X+.73,Y,1.42),.72,.53,D.fur,.23);
      }
      const q=detail(T);
      if(side<0){
        const [x,y]=T(notch+3.2,height+4);
        c.b.sgClaw=[x-c.X,y-c.Y];
      }
      q.plate([[-2,17-d],[-9-3*d,20-d],[-5-2*d,20-1.26*d]],1.3,D.ice,3+power);
      q.rod([notch,height,1],[notch+3.2,height+4,1],1.56,.3,D.ice,.56);
      q.dome(1.5,6.1,2,2.12,2.34,1.4,D.brass,6);
      q.dome(1.6,6.1,3.5,1.03,1.35,.64,D.ice,5);
      q.rod([-.43-d,11.86,2],[3.52-d,12.21,2],.83,.63,D.brass,-.41);
    }
    if(!p.arrow)return;
    /* Хвостовик зажат между пальцами. Древко лежит у лука,
       наконечник остаётся на оси выстрела до передачи снаряда бою. */
    const A=toolSpace(N,wa,1,Math.max(zh2,zh1)+2.57),q=detail(A);
    const len=28*p.arrow;
    volStrand(A(0,0),A(len,0),1.55,1.53,D.cold,-2.36);
    volStrand(A(0,0,1.55),A(len,0,1.55),.71,.69,D.ice,.46);
    if(len>9) {
      for(const side of [-1,1]) {
        const m=side>0?D.cold:D.ice;
        q.plate([[len,0],[len-6,side*2.81],[len-4,0]],2,m,side>0?3.9:5);
        q.rod([len-5,side*2.52,2.5],[len,0,2.5],.53,.39,D.ice,.31);
        q.plate([[1,side*3.71],[5.22,side*3.32],[10.4,0],[6,0]],2,D.cold,1.8);
        q.rod([2.4,side*3,2.7],[8.65,0,2.7],.89,.63,m,.73);
      }
      q.rod([9,-1,2.64],[9,1,2.64],.79,.74,D.brass,.94);
    }
  }
  function huntingBoot(c,l,z,v) {
    const {R,k}=c, E=R.J(l.e), angle=(R.rot-l.pitch*42)*RAD;
    const at=toolSpace(E,angle,1,z+.61*k), q=detail(at);
    volSlab([at(-3.06,2.8),at(-2.87,-3.27),at(1.87,-3.2),at(2.36,-1.2),
      at(5.43,.57),at(5.52,2.55),at(4.44,3.45),at(-2.3,3.31)],z,2.36,1.21,D.wood,{v});
    q.rod([-3.19,3.17,2],[5.49,3.2,2],.87,.74,D.black,v);
    q.rod([-2.77,-2.14,2],[2.12,-2.48,2],.97,.91,D.fur,v);
    q.rod([-2.31,.27,2],[2.03,-.57,2],.75,.56,D.brass,v);
  }
  const humanArm=[[0,2.2,2.2,2],[.4,2.2,2.2,2],[.78,1.96,2,1.94],[1,1.9,2,1.85],
    [1.19,1.9,2,1.92],[1.34,1.92,1.87,1.84],[1.68,1.63,1.55,1.61],[1.81,1.56,1.56,1.54],[2,1.45,1.45,1.4]];
  const humanLeg=[[0,2.78,2.8,2.8],[.4,2.76,2.67,2.61],[.82,2.41,2.24,2.22],[1,2.24,2.16,2.11],
    [1.21,2.17,2.22,2.31],[1.34,2.26,2.16,2.19],[1.49,2.07,2.07,2.16],[1.73,1.85,1.83,1.86],[2,1.69,1.71,1.73]];
  bulk('sgSkadi',{k:1.26,w:5.64,sh:.16,palm:.67,headY:18,neckY:17.2,headX:0,weapon:null,
    bone:{...BONE,hip:15.23,spine:12.27,thigh:8.23,shin:8.09,up:8,fore:8.6},
    cape:trio(cold,1),hang:{rest:[25,29,30,30,24],blow:.5},
    tails:[{at:'head',x:-6.9,y:.86,len:4,rest:[40,45,56,60,67],k:[.28,.2,.17,.14,.12],blow:.41,lo:-.32,hi:1.1},
      ...[-1,1].map(side=>({at:'head',x:side*12.7,y:-9.2,len:side<0?2.45:1.67,
        rest:[3,0,-1],k:[.25,.21,.17],air:.37,blow:.2,lo:-1.3,hi:1.3}))]},{
    seed:729,round:true,skin:D.cold,legSkin:D.iron,hand:D.wood,foot:huntingBoot,arm:humanArm,leg:humanLeg,
    headZ:7,armZ:6.4,handZ:7,farZ:4.7,hipZ:2.35,sw:4.36,span:20,yaw:.14,neck:[1,3.5,3.3,-1,4.6],
    body:[[-.2,3.8,3.4,4],[.08,4.14,3.82,4.6],[.26,3.25,3,3.72],[.48,3.8,3.48,4.2],
      [.7,5.25,4.2,4.8],[.9,4.94,4.39,5.01],[1.04,3.34,3.56,3.69]],
    dress:hunterDress,head:hunterHead,over:hunterBow
  });

  const K0={hy:.65,ln:2.05,ax:-1,ay:11,wa:35,bx:13,by:6,f1x:-6.4,f2x:6.2,nod:3};
  const aim={hx:-1.72,ln:1.32,hy:.35,tw:-1,ax:.5,ay:-.65,bx:19.5,by:-.65,wa:0,f1x:-8,f2x:8,nod:-2};
  const bowFrames=keyframes('sgKDraw',K0,[
    [0,{}],[.17,{hy:1.56,ln:3.26,ax:-8,ay:-4.41,wa:20,bx:14,by:3,tw:-.45}],
    [.34,{ax:6.15,ay:3.4,wa:4,bx:12.33,by:3.85,tw:-.76,f1x:-7,f2x:7}],
    [.66,aim],[.84,{...aim,nod:-4}],[.91,aim],
    [.99,{ax:-9,ay:-2,bx:20,by:-1,wa:-6,nod:-6,tw:-1,ln:-1.4,f1x:-8,f2x:8,op1:.86}],
    [1.22,{ax:-10,ay:2,bx:18,by:1,wa:15,tw:-.79,ln:-1.63,nod:-2,f1x:-8,f2x:8,op1:.38}],
    [1.63,{}]
  ]);
  const slash={hx:4.3,ln:7.5,hy:3.45,bx:11.9,by:6,ax:-7,ay:8,wa:102,tw:-1,f1x:-4,f2x:11,nod:11};
  const fall={...slash,hx:5,ln:7.8,hy:5,bx:14.1,by:9,wa:121,tw:-1,nod:15};
  lords.skadi={
    look:'sgSkadi',glow:'#88e5ff',trail:false,size:[166,132,74,108],
    idle:idle('sgKIdle',K0,{hy:0,ln:1.37,ax:-.87,ay:10.4,by:5.65,nod:-2,wa:31},{hy:.96,by:6.6,wa:37},2.91),
    swing:[keyframes('sgKSwipe',K0,[
      [0,{}],[.37,{hx:-3,ln:-2,hy:2,bx:6,by:-7,ax:-9,ay:11,wa:-18,tw:.3,f1x:-7,nod:-3}],
      [.55,{hx:-4,ln:-4,hy:1,bx:2,by:-11,ax:-9,ay:10,wa:-34,tw:.7,f1x:-7,f2y:-5,nod:1}],
      [.66,slash],[.77,fall],[.95,{...fall,ln:7,nod:6}],[1.36,{}]
    ]),.55,.66,.95],
    rush:[keyframes('sgKCharge',K0,[
      [0,{}],[.32,{hx:-3,ln:4,hy:4,bx:8,by:8,ax:-5,ay:9,wa:84,nod:3}],
      [.66,{hx:-5,ln:4,hy:5.6,bx:6,by:8,ax:-11,ay:10,wa:101,nod:-9,tw:.6,f1x:-9,f2x:8}],
      [.81,{...slash,bx:11.8,wa:97,f1x:-11,f1y:-4,f2x:10,f2y:-1,nod:1,ax:-15}],
      [.93,{...fall,wa:91,hy:4.1,ax:-14,nod:4}],[1.15,{...fall,wa:68,bx:13,nod:0}],
      [1.52,{}]
    ]),.66,.81,1.15],
    leap:[keyframes('sgKLeap',K0,[
      [0,{}],[.4,{hy:4.3,ln:4.72,ax:-8,ay:8,bx:13,by:3,wa:23}],
      [.78,{hx:-3,hy:6,ln:7,ax:-9,ay:9,bx:12,by:4,wa:3,nod:-12,f1x:-9,f2x:7}],
      [.89,{ln:-.7,ax:-11,ay:9,bx:6,by:-12,wa:-18,tw:.6,nod:3,f1x:-9,f1y:-7,f2x:8,f2y:-5}],
      [1.02,{...fall,hx:10.4,hy:5.7,bx:18.3,by:6,wa:108,f2x:14}],[1.2,{...fall,wa:132,hy:5.3}],[1.46,fall],[1.95,{}]
    ]),.78,1.02,1.46],
    cast:[bowFrames,.84,.91,1.22],
    pose(e,r,s,p) {
      const {u,act,going,ranged,w,hit,cool,light,hot}=s;
      p.draw=p.nock=p.vibration=p.arrow=p.squint=0;
      p.frost=(hot?.32:0)+light*.86;
      if(e.state==='kneel'||e.state==='change'){
        const low=e.state==='kneel',z=step(0,.17,u)*(1-step(.72,1,u));
        p.hy+=z*(low?7:2); p.ln+=z*(low?4:-6);p.nod+=z*(low?27:-25);
        p.wa+=z*(low?45:33);p.lid=1-z;p.by+=z*(low?1:-11);p.ax-=z*6;
      }
      /* После промаха на миг смотрит на место удара. Затем прищуривается
         и находит рыцаря, даже если он перекатился ей за спину. */
      const age=e.duelT-e.feltAt;
      if(e.feeling==='miss'&&age>=0&&age<.67&&(hit||cool||e.state==='move')&&
        (!ranged||act==='shot'&&(!hit||u>.35))){
        const check=step(0,.085,age)*(1-step(.1,.24,age));
        const seek=step(.13,.28,age)*(1-step(.43,.67,age));
        const side=clamp((P.x-e.x)*r.face/28,-1,1),high=step(8,45,e.y-P.y);
        p.squint=seek;
        p.nod+=check*13-seek*(14+12*high);
        p.hdx+=check*.9+seek*(2*side-.25);
        p.lid=1-step(.095,.14,age)*(1-step(.16,.21,age));
        if(check>.27)p.face='doubt,0,1';
        if(seek>.12)p.face=side<-.2?'keen,-1,0':high>.5?'keen,0,-1':'keen,1,0';
      }
      // Своя стрела расколола наст под ногами. Сначала прячется от
      // осколков, потом, прищурившись, смотрит на место разлома.
      const ice=e.duelT-e.floeAt;
      if(ice>=0&&ice<.74&&!e.dead){
        const duck=step(0,.1,ice)*(1-step(.16,.33,ice));
        const look=step(.16,.31,ice)*(1-step(.45,.74,ice));
        p.nod+=look*29-duck*24;p.hdy+=1.9*duck;p.hdx-=duck*2.1;
        p.lid=lerp(p.lid??1,1-duck,Math.max(look,duck));p.squint=look;
        if(look>.14)p.face='doubt,0,1';
      }
      if(!going)return;
      if(!ranged){
        p.stepping=act==='leap'&&hit&&u<.31||act==='rush'&&hit&&u<.43;
        const tuck=tuckJump(e,r,s);
        p.hy+=7*tuck;p.sy+=2*tuck;p.hdy+=1.2*tuck;
        p.f1y+=6*tuck;p.f2y+=9*tuck;p.f1x-=3*tuck;
        p.bx+=9*tuck;p.by+=15*tuck;p.wa+=51*tuck;
        if(light>.45&&!p.face)p.face=hot?'fury,0,0':'mad,0,0';
        return;
      }
      const A=act==='cast'?-1.08:clamp(e.aim||0,-1.32,1.32);
      const lift=w?step(.4,.83,u):hit?1-step(.3,1,u)*.34:cool?.66*(1-step(0,.84,u)):0;
      const draw=w?step(.4,.83,u):hit?1-step(.295,.383,u):0;
      const shot=hit&&u>=.295;
      if(w&&act==='shot'&&e.lift<0){
        const spring=unit(-e.lift/17);
        p.stepping=true;
        p.f1y-=3.9*spring;p.f1p-=.58*spring;p.f1x-=1.9*spring;
        p.f2y-=1.4*spring;p.f2p+=.19*spring;p.f2x+=1.3*spring;
      }
      p.draw=draw;p.nock=w?step(.33,.41,u):hit?draw:0;
      p.arrow=w?step(.39,.63,u):hit&&!shot?1:0;
      p.volley=huntCount(e,act==='cast');
      p.nod+=A*(act==='cast'?29:23)*lift;
      p.wa+=A/RAD*lift;
      p.bx+=19.2*(cos(A)-1)*lift;p.by+=19.2*sin(A)*lift;
      /* На крутом угле выпрямляет ноги и приподнимает плечи,
         иначе длины руки не хватает дотянуться до рукояти. */
      const rise=unit((-A-.62)/.7)*lift;
      p.hy-=2.2*rise;p.sy-=1.56*rise;p.hdy+=1.18*rise;
      if(w||hit) {
        p.gk=draw;
        p.g1x=0;p.g1y=-35;
        p.g2x=24*cos(A);p.g2y=-35+24*sin(A);
        /* Промежуточный наклон задают обе кисти. При резкой смене
           высоты цели древко проходит через рукоять и на полунатяге. */
        if(p.arrow&&draw<1){
          const {H1,H2}=rigOf(0,0,p,r.a.L);
          p.wa=lerp(p.wa,Math.atan2(H2[1]-H1[1],H2[0]-H1[0])/RAD,p.nock);
        }
      }
      if(shot)p.vibration=sin((u-.29)*51)*3.4*Math.exp(-6.4*(u-.29));
      if(draw>.61)p.face='keen,0,0';
    },
    front(e,r,s) {
      const {lastP:p,wa}=r.a, h=r.off;
      const at=toolSpace(h,wa,1,0);
      const claw=r.a.buf.sgClaw;
      r.tip=p.arrow>.1?[r.hand[0]+28*p.arrow*cos(wa),r.hand[1]+28*p.arrow*sin(wa)]:claw;
      if(s.light>.24)wisps(r.time,h[0],h[1]+10,10,11,21,'#c7fcff',s.light,1.74);
      if(!s.going&&!s.die&&r.head) {
        const breath=r.time%2.91;
        g.save();
        const opacity=g.globalAlpha;
        for(let i=0;i<8;i++) {
          const u=unit((breath-.89-i*.05)/.7);
          g.globalAlpha=opacity*.35*sin(pi*u);
          dot(r.head[0]+6+u*14,r.head[1]+5+sin(i+u*6)*u*3-u*u*6,'#ccf6ff',1+i%3,1+i%2);
        }
        g.restore();
      }
      if(s.ranged&&p.volley>1&&p.draw>.6&&p.arrow) {
        /* Один кристалл на каждую стрелу. Знак читается и на снегу. */
        g.save();g.globalAlpha*=step(.6,.9,p.draw);
        for(let i=0;i<p.volley;i++){
          const side=i%2?-1:1;
          const [x,y]=at(5,side*(5+(i>>1)*6));
          dot(x-2,y-1,'#192840',5,3);dot(x-1,y-2,'#192840',3,5);
          sparkle(x,y,'#bdfeff',1);
        }
        g.restore();
      }
      if(!s.ranged && s.hit && s.u<.57) {
        const u=s.u/.57, x=h[0],y=h[1],dx=claw[0]-x,dy=claw[1]-y;
        const angle=Math.atan2(dy,dx),radius=Math.hypot(dx,dy);
        g.save(); g.globalAlpha*=.89*(1-step(.46,1,u));
        for(let j=0;j<26;j++) {
          const a=angle-j*(s.act==='rush'?.022:.069), k=radius-sin(j*.13)*2.1;
          dot(x+cos(a)*k,y+sin(a)*k,j%4?'#98d9fc':'#e5ffff',2,2);
        }
        g.restore();
      }
    }
  };

  /* Казематы. Шлем кован по форме узкой сторожевой башни. Вместо
     забрала железная решётка, под ней после смены фазы тлеют угли. */
  function jailerHelm(c) {
    const {at,p}=c, q=detail(at);
    const band=(x,y,r,d)=>({c:at(x,y,0),p:Array.from({length:14},(_,j)=>{
      const a=TAU*j/14;
      return at(x+r*cos(a),y+.92*cos(a),d*sin(a));
    })});
    volLoft([band(1,11,7.6,6),band(.2,4,10.6,8.2),band(0,-2.8,11.3,9.7),
      band(-.4,-5.7,10.6,9.4),band(-1.6,-10,7.4,6),band(-2.2,-14,2.1,2),band(-2.5,-15.1,.16,.51)],
      D.iron,{jit:.53,seed:35,v:-1.1});
    /* Рёбра купола и обруч с головками заклёпок. */
    for(const [x,z] of [[-8.3,6.6],[-.6,10.4],[8.31,6.8]]){
      const joint=[x*.68-.94,-9.6,z*.66+1.4];
      volBar(at(-2,-14,2.41),at(...joint),.59,1.15,D.iron,{v:-.5});
      volBar(at(...joint),at(x,-4.7,z+.77),1.15,1.3,D.iron,{v:-.5});
    }
    q.dome(-2.2,-14,2.6,1.96,1.6,1.53,D.brass,7);
    volLoft([band(0,-1.73,11.22,10),band(0,-2.6,11.8,10.75),band(0,-5,11.68,10.61),
      band(-.32,-5.65,10.57,9.8)],D.brass,{v:-.38});
    for(const x of [-9,-5,1,6,9]){
      const z=10.61*Math.sqrt(1-x*x/139);
      q.dome(x,-3.96+x*.09,z+.3,1.07,1.08,1.3,D.brass,6,.46);
    }
    q.plate([[-4.8,-1.83],[6,-1.5],[10.61,-.95],[9.2,8.6],[5.3,12],[-4.6,11]],9.4,D.black,.93);
    for(const [x,w] of [[.33,4],[7,3]]) {
      q.dome(x,.52,10,w*.77,2.04,.52,D.black,7,-.83);
      eye(c,x+.2,.44,11.4,w,2,p.embers?hex('#fff49e'):hex('#ffac50'));
    }
    for(let i=0;i<5;i++){
      const x=-1.52+2.64*i;
      if(p.embers)q.rod([x+1,3.8,10],[x+.48,9,10],.51,.19,D.coal,.88);
      q.rod([x,2.67,11],[x*.75+1,10.7,11],.88,.8,D.iron,-.77+i*.11);
    }
    q.rod([3.78,-2.7,12],[3.72,4.2,12],1.29,.82,D.iron,-.52);
    q.rod([-.87,10.37,11],[8.16,10.4,11],1.42,.84,D.brass,-.6);
    q.rod([-6.6,-2.1,9],[-4.26,9.36,10],2.65,2.53,D.iron,-.96);
    q.rod([-8.12,-1,11],[-5.74,9.8,11],.64,.53,D.brass,-.34);
    q.dome(-6.43,.47,12,1.42,1.63,.93,D.brass,7);
    /* Остатки звеньев на затылке. */
    const links=c.sim?.tails?.[0];
    if(links){
      const line=hangFrom(links,c.R.tails[0]);
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j],v=(a.y+b.y)*.5;
        if(j%2)detail(id3).rim((a.x+b.x)*.5,v,15,1.45,2.21,.86,D.iron);
        else volBar([a.x,a.y,14],[b.x,b.y,14],1,1.14,D.brass);
      }
    }
    const heat=(p.embers?.84:.31)+p.castKeys*.23;
    c.warm=[at(4,3)[0],at(4,3)[1],15,heat+p.resent*.51,hex('#fc7f17'),at(0,0,9)[2]];
  }
  function jailerMail(c) {
    const {B,k,arm1,arm2}=c;
    volCape(c,D.coal,{w:[6.5,8.8],d:[6.4,7],from:[106,91],rag:1.55,seed:53,trim:D.brass});
    const rows=volKilt(c,D.wood,{t:.025,r:[6.4,5.7,7.5],len:6.78,long:.84,rag:.93,thigh:2.9,n:18,hang:true,v:-1});
    /* Ребро каждой пластины выступает над подолом. Грань поворачивается
       к свету вместе с бедром, а головка заклёпки остаётся на ребре. */
    for(let i=0;i<18;i+=2){
      const A=move3(rows[1][i],0,-1.6,1),B=move3(rows[1][i+2],0,-1.6,1);
      const C=move3(rows[4][i+2],0,-.7,1),D0=move3(rows[4][i],0,-.7,1);
      const U=interp3(A,B,.52,.78),L=interp3(D0,C,.52,1.36);
      volLoft([{p:[A,U,B],c:move3(U,0,0,-5)},{p:[D0,L,C],c:move3(L,0,0,-5)}],
        D.iron,{open:true,v:-.92});
      volLine([A,D0],D.iron,1.04);
      volLine([D0,L,C],D.iron,3.34);
      volume(id3,...interp3(U,L,.76,.55),1.11,1.12,1.05,D.brass,6);
    }
    collar(c,.04,[6.54,5.8,7.41],.117,D.wood);
    for(const leg of [c.leg1,c.leg2]){
      sleeveBand(leg,3,5,D.iron,.24);
      sleeveBand(leg,5,8,D.wood,.24);
      volLine(leg[5].p,D.brass,3.95);
    }
    for(const a of [arm1,arm2]) {
      sleeveBand(a,4,7,D.iron,.26);
      for(const row of [4,7])volLine(a[row].p,D.brass,3.87);
      const reach=a===arm1?step(7,15,c.p.ax):0;
      const shrug=a===arm1?c.p.shrug:0;
      const p=move3(interp3(a[1].c,a[2].c,.46),0,-1-3.1*shrug,4.25*k+reach*5.2);
      const tilt=(a[0].c[0]-a[2].c[0])*.044-.46*shrug;
      const q=detail((x,y,z)=>move3(p,x*cos(tilt)-y*sin(tilt),y*cos(tilt)+x*sin(tilt),z));
      q.dome(0,.35,-2,9.52,7.7,6.3,D.iron,11,-.62);
      q.rod([-8.35,2.96,2],[-1.42,5.11,4],1.73,1.28,D.brass,-.8);
      q.rod([-1.42,5.11,4],[8.34,2,2],1.34,.9,D.brass,-.5);
      q.dome(-.8,-.72,4.81,2.97,2.78,1.41,D.brass,8);
      q.dome(-.8,-1.39,6.25,1.14,1.07,.6,D.black,7);
      q.rod([-.77,-1.31,6.5],[-.85,1.05,6.5],.46,.86,D.black);
      q.line([[-6.3,-1],[-4.7,-3.72],[-1.6,-4.58],[2,-4.31],[5.3,-2.61]],4,D.iron,5);
      for(const x of [-6.31,5.75])q.dome(x,1,3.37,1.12,1.13,.53,D.iron,6,.48);
    }
    /* Перекрестье ремней проходит по грудной клетке. */
    for(const lane of [-1,1]){
      const strap=[.12,.34,.56,.78,1.01].map((t,j)=>{
        const u=(j-2)*lane/2, a=(.43+u*.44)*pi;
        return move3(B(t,6.84*cos(a),7.86*sin(a)),0,0,2.4);
      });
      for(let j=1;j<strap.length;j++)volBar(strap[j-1],strap[j],1.9,2.15,D.wood);
    }
    collar(c,.97,[6.4,5.7,6.78],.092,D.coal,.71);
    const M=move3(B(.54,5.42,5.31),0,0,4.17), q=detail((x,y,z)=>move3(M,x,y,z));
    q.rim(0,-1.89,0,3.48,4.25,1.46,D.brass);
    volSlab([[-4,-1],[4,-1],[4.21,4.2],[1,6.2],[-4,4.73]].map(([x,y])=>move3(M,x,y,0)),M[2],2.1,.94,D.brass);
    q.dome(0,.89,2.37,1.32,1.27,.55,D.black,6);
    q.rod([0,.9,2.78],[0,4.19,2.71],.57,1.29,D.black);
  }
  /* Бородки смотрят наружу. При вращении связки каждый ключ свободно
     проворачивается в кольце и по-своему отстаёт от тяжёлой цепи. */
  function jailerKey(c,x,y,z,a,n,m) {
    const at=toolSpace([x,y],a,1,z),q=detail(at);
    q.rim(0,0,0,2.43,2.12,.92,m);
    q.rod([1.62,0,0],[n,0,.54],1.24,1.06,m,-.1);
    q.rod([n-4.1,-.44,.39],[n-4.1,.38,.42],1.55,1.55,m);
    for(const [u,h] of [[n-2.66,2.67],[n,4.34]])q.rod([u,-.28,.6],[u,h,.9],.92,1.03,m,.37);
  }
  function jailerRing(c,H,a,wl,z) {
    const at=toolSpace(H,a,wl,z), q=detail(at), p=c.p;
    volBar(at(-7,0),at(10,0),2.24,2.25,D.iron,{v:-.54});
    for(const u of [-6,7])volBar(at(u-1,0,1.15),at(u+1,0,1.15),2.92,2.91,D.brass);
    q.rim(10,0,1.22,2.21,2.48,1.05,D.iron);
    const [x,y]=at(10,0), theta=Math.atan2(p.keyY,p.keyX), f=p.castKeys;
    const X=x+cos(theta)*29,Y=Math.min(c.Y-17,y+sin(theta)*29);
    const slack=(1-f)*Math.min(11,Math.max(1,31-Math.hypot(X-x,Y-y)));
    const along=t=>[lerp(x,X,t)+sin(pi*t)*(-slack*.57+3.1*sin(theta)*f),
      Math.min(c.Y-3,lerp(y,Y,t)+sin(pi*t)*(slack+4*cos(theta))),
      z+3+sin(pi*t)*cos(theta)*6];
    for(let j=0;j<7;j++){
      const A=along(j/7),B=along((j+1)/7),dx=B[0]-A[0],dy=B[1]-A[1];
      if(j%2) {
        const d=Math.hypot(dx,dy)||1;
        for(const v of [-1,1]){
          const M=move3(interp3(A,B,.5),dy/d*v*1.62,-dx/d*v*1.62,.21);
          volStrand(A,M,.91,.85,D.iron,.26);
          volStrand(M,B,.85,.94,D.iron,-.19);
        }
      } else volBar(A,B,1.32,1.29,D.iron);
    }
    const lag=sin(G.ft*4)*.1, jostle=.14+.18*f;
    for(let i=0;i<3;i++){
      const t=theta+lag+(i-1)*.98+sin(G.ft*(3+i)+i*4)*jostle;
      jailerKey(c,X+cos(t)*3.95,Y+sin(t)*3.95,z+4+i,t,10+i*.91,i===1?D.iron:D.brass);
    }
    detail(id3).rim(X,Y,z+6,4.26,4.74,1.42,D.brass);
    c.b.sgCluster=[X-c.X,Y-c.Y];
  }
  WEAPON.sgKeys={len:11,hw:2};
  bulk('sgJailer',{k:1.55,headY:15.38,neckY:15,headX:0,w:7.6,sh:1.23,palm:.86,weapon:'sgKeys',
    bone:{...BONE,hip:15.1,thigh:8.26,shin:8.26},cape:trio(coal,1),
    hang:{rest:[25,21,17,11,7],blow:.27},tails:[{at:'head',x:-9.03,y:-1.82,len:2.47,
      rest:[18,15,11,7],k:[.27,.22,.18,.16],blow:.31,lo:-.46,hi:1.39}]},{
    skin:D.iron,armSkin:i=>i<=3?D.coal:D.iron,legSkin:D.wood,hand:D.iron,foot:warBoot,
    armZ:8.6,handZ:6.2,farZ:5.52,headZ:8.7,round:true,span:21,sw:5.9,
    body:[[-.19,4.82,4.84,5.3],[.03,5.93,5.37,6.83],[.33,5.01,4.9,5.57],[.65,6.54,5.92,7.07],
      [.89,6.37,5.88,7.39],[1.08,4.8,5.1,5.72]],
    arm:humanArm.map(([u,f,b,r])=>[u,f*1.29,b*1.32,r*1.3]),
    leg:humanLeg.map(([u,f,b,r])=>[u,f*1.23,b*1.22,r*1.21]),
    head:jailerHelm,dress:jailerMail,tool:jailerRing,lift:3.74,
    mid(c){
      if(c.p.thrown)return;
      c.b.sgFloor=c.Y;
      ironsCarry(c.b,...c.R.H2,c.p.spread,c.p.reel,c.p.overhead);
    }
  });
  const J0={hy:.9,ln:2,hdx:1.8,ax:-9,ay:11,ab:1,wa:174,bx:15,by:7,bb:1,f1x:-6,f2x:7,nod:5};
  lords.jailer={
    look:'sgJailer',glow:'#ffac42',trail:false,size:[216,151,98,126],
    idle:idle('sgJIdle',J0,{hy:.3,ln:1.1,ax:-10,ay:10,by:6.3,nod:0,wa:179},{ln:2.3,ay:11.5,wa:174,nod:7}),
    swing:[keyframes('sgJSwing',J0,[
      [0,{}],[.28,{hx:-2,hy:3,ln:5,tw:.63,ax:8,ay:6,wa:18,nod:7}],
      [.52,{hx:-4,ln:-4,ax:-9,ay:-7,wa:-145,tw:-1,bx:13,by:9,f1x:-8}],
      [.72,{hx:-4.8,ln:-6,ax:-12,ay:-9,wa:-178,tw:-1,bx:14,by:8,nod:4,f1x:-8,f2x:7,f2y:-3}],
      [.83,{hx:4,hy:2.6,ln:6,ax:18,ay:4,wa:8,tw:1,bx:-5,by:11,nod:14,f1x:-8,f2x:11}],
      [1.01,{hx:5,hy:4,ln:8,ax:15,ay:10,wa:25,tw:.85,bx:-4,by:13,nod:16,f1x:-7,f2x:11}],
      [1.28,{hx:3,hy:3,ln:5,ax:12,ay:12,wa:60,bx:6,by:10,nod:9,f2x:8}],
      [1.69,{}]
    ]),.72,.83,1.06],
    shot:[keyframes('sgJShackle',J0,[
      [0,{}],[.31,{hx:-1,ln:4,tw:.55,ax:-4,ay:12,bx:14,by:6,wa:128,nod:11}],
      [.68,{hx:-4,hy:3.2,ln:-1,tw:.88,ax:-8,ay:10,bx:13,by:-2,wa:141,f1x:-8,nod:6}],
      [.82,{hx:4,ln:7,hy:3.4,tw:-1,ax:-11,ay:7,bx:20,by:6,op2:1,wa:162,f2x:12}],
      [1.18,{hx:5,ln:6,hy:3,tw:-1,ax:-7,ay:12,bx:16,by:5,op2:1,wa:120,f2x:10}],
      [1.64,{}]
    ]),.68,.82,1.18],
    rush:[keyframes('sgJCharge',J0,[
      [0,{}],[.38,{hx:-2,hy:3,ln:5,tw:.47,ax:7,ay:9,wa:33,nod:8}],
      [.68,{hx:-5,hy:4,ln:3,ax:2,ay:8,wa:-38,tw:-.42,bx:8,by:4,f1x:-8,nod:4}],
      [.83,{hx:4,hy:4,ln:7,ax:16,ay:6,wa:3,tw:1,bx:-9,by:9,nod:9,f1x:-9,f1y:-4,f2x:11}],
      [1.06,{hx:4,hy:4,ln:8,ax:12,ay:11,wa:25,tw:.86,bx:-5,by:9,nod:13,f1x:-7,f2x:11}],
      [1.52,{}]
    ]),.68,.83,1.06],
    leap:[keyframes('sgJDrop',J0,[
      [0,{}],[.31,{hx:-2,hy:3,ln:4,tw:.63,ax:7,ay:6,wa:22,nod:7}],
      [.71,{hx:-4,hy:5,ln:4,tw:-.77,ax:-6,ay:-7,wa:-127,bx:12,by:7,f1x:-8,f2x:9,nod:7}],
      [.79,{hx:-1,ln:2,tw:-.49,ax:-4,ay:-13,wa:-106,bx:11,by:2,f1x:-10,f1y:-6,f2x:9,f2y:-5,nod:11}],
      [.88,{hx:6,hy:5,ln:8,tw:1,ax:19,ay:7,wa:11,bx:-5,by:9,f1x:-8,f2x:11,nod:17}],
      [1.13,{hx:5,hy:6,ln:8,tw:1,ax:14,ay:10,wa:27,bx:-6,by:11,f1x:-7,f2x:11,nod:20}],
      [1.38,{hx:2,hy:4,ln:7,ax:11,ay:12,wa:59,bx:8,by:9,nod:12,f2x:9}],
      [1.68,{}]
    ]),.71,.88,1.15],
    cast:[keyframes('sgJCast',J0,[
      [0,{}],[.19,{hx:-1,ln:1,tw:-.54,ax:-6,ay:10,bx:17,by:-8,bb:-1,wa:115}],
      [.324,{hx:-2,ln:-2,tw:.21,ax:2,ay:10,bx:4,by:-19,bb:-1,wa:57,f1x:-7}],
      [.48,{hx:-3,ln:-3,tw:.86,ax:3,ay:11,bx:-11,by:-11,bb:-1,wa:38,f1x:-8}],
      [.64,{hx:-4,hy:2,ln:-5,tw:1,ax:5,ay:12,bx:-14,by:-12,bb:-1,wa:44,f1x:-8,nod:6}],
      [.701,{hx:-1,hy:1,ln:1,tw:-.45,ax:-4,ay:10,bx:6,by:-18,bb:-1,wa:82,f2x:9}],
      [.79,{hx:5,ln:6,tw:-1,ax:-8,ay:10,bx:18,by:-1,op2:1,wa:108,f2x:10}],
      [1.1,{hx:4,ln:6,hy:3,tw:-1,ax:-7,ay:12,bx:16,by:5,op2:1,wa:120,f2x:10}],
      [1.56,{}]
    ]),.64,.79,1.1],
    pose(e,r,s,p) {
      const t=r.time,u=s.u, field=northR();
      const flail=s.going&&!s.ranged, base=2.04+.13*sin(t*3);
      let angle=base;
      if (flail) {
        if (s.w) angle=lerp(base,3.32,step(0,.27,u))+TAU*step(.17,.95,u);
        if (s.hit) angle=TAU+lerp(3.32,6.61,step(0,.31,u))+.55*step(.38,1,u);
        if (s.cool) angle=TAU*2+lerp(.88,base,step(0,.8,u))+.24*sin(u*TAU)*(1-u);
        const tuck=tuckJump(e,r,s);
        p.hy+=6*tuck;p.sy+=1.5*tuck;p.ax+=18*tuck;p.ay+=21*tuck;
        p.f1y+=6*tuck;p.f2y+=9*tuck;p.f1x-=3*tuck;
        p.wa+=92*tuck;
        angle+=2.08*tuck;
      }
      p.keyX=cos(angle); p.keyY=sin(angle); p.castKeys=flail?s.light:0;p.embers=s.hot;
      p.spread=s.ranged?s.light:0;
      p.reel=s.ranged&&s.hit?step(.025,.27,u):0;
      p.overhead=s.act==='cast'?(s.w?step(.18,.52,u):s.hit?1:0):0;
      if(s.ranged&&s.hit){
        p.gk=step(.16,.28,u)*(1-step(.35,.54,u));
        [p.g2x,p.g2y]=ironsPalm(e);
      }
      const pulling=field?.rope===e;
      p.thrown=!!field?.bolts?.some(v=>v.kind==='shackle'&&v.src===e)||pulling||
        s.ranged && (s.hit && u>=.295 || s.cool && u<.66);
      if(pulling){
        const t=field.snare||0, pull=.5+.5*cos(t*14);
        p.bx=10+6*pull; p.by=6+3*pull;
        p.ln-=3.5*(1-pull);p.hy+=1.36; p.op2=0;
      }
      if(s.light>.54||pulling)p.face=s.hot?'fury,0,0':'mad,0,0';
      /* Железо принимает отдачу. Под поднявшейся решёткой сперва
         гаснут глаза, затем страж исподлобья смотрит на обидчика. */
      p.shrug=p.resent=0;
      const loose=e.duelT-e.linkLostAt;
      if(e.state==='hurt'&&loose>=0&&loose<.64){
        /* Противовес исчез. Пустой кулак уходит к плечу,
           затем щёлкает скоба и страж поднимает глаза. */
        const recoil=step(0,.1,loose)*(1-step(.16,.42,loose));
        p.resent=step(.16,.32,loose)*(1-step(.49,.64,loose));
        p.thrown=loose<.4;p.reel=1-step(.4,.62,loose);
        p.ln-=6*recoil;p.bx-=9*recoil;p.by-=14*recoil;p.op2=p.resent;
        p.nod+=29*p.resent;p.hdx+=1.8*p.resent;
        p.lid=1-.91*recoil;p.wa-=47*recoil;
        if(p.resent>.2)p.face='fury,0,-1';
      }
      const age=e.duelT-e.feltAt;
      if(e.feeling==='parried'&&e.state==='hurt'&&age>=0&&age<.58){
        p.shrug=step(0,.09,age)*(1-step(.12,.32,age));
        p.resent=step(.14,.29,age)*(1-step(.4,.58,age));
        p.nod+=24*p.resent-12*p.shrug;
        p.hdx+=1.36*p.resent-1.92*p.shrug;
        p.hdy+=1.6*p.resent;
        p.lid=1-p.shrug;
        if(p.resent>.2)p.face='fury,0,-1';
      }
      if(s.hit&&(s.act==='rush'&&u<.44||s.act==='leap'&&u<.31))p.stepping=true;
      if(e.state==='kneel'||e.state==='change'){
        const low=e.state==='kneel',z=step(0,.19,u)*(1-step(.74,1,u));
        p.hy+=z*(low?7.2:1.6);p.ln+=z*(low?4:-6);p.nod+=z*(low?26:-25);
        p.wa-=z*(low?42:77);p.bx-=z*7;p.by-=z*(low?2:11);
        p.face=low?'tired,0,0':'fury,0,0';
      }
    },
    front(e,r,s) {
      e.fetterHand=r.off;
      const loose=e.duelT-e.linkLostAt;
      if(e.state==='hurt'&&loose>=0&&loose<.27){
        const [x,y]=r.off,h=step(0,.27,loose);
        const u=lerp((e.linkTip[0]-e.x)*e.face,x,h),v=lerp(e.linkTip[1]-e.y,y,h)-sin(pi*h)*14;
        ironsLine(x,y,u,v,false);dot(u,v,'#ffb96a',3,2);
      }
      if(s.ranged && s.going)r.tip=r.off;
      else r.tip=r.a.buf.sgCluster;
      if(s.hot&&!s.die&&r.head)wisps(r.time,r.head[0]+5,r.head[1]+8,6,4,11,'#ff9947',.66,2);
      /* Через след идут настоящие положения кольца в мире, в том числе
         при разбеге. На развороте петля обрывается вместе с замахом. */
      const tail=r.tail||(r.tail=[]),t=r.time;
      if(!s.going||s.ranged||s.cool||e.face!==r.lastDir)tail.length=0;
      r.lastDir=e.face;
      if(!s.ranged&&(s.w||s.hit)){
        while(tail.length&&t-tail[0][2]>.1)tail.shift();
        if(tail.at(-1)?.[2]===t)tail.pop();
        tail.push([e.x+e.face*r.tip[0],e.y+r.tip[1],t]);
      }
      if(tail.length>1&&s.light>.56&&!G.calm) {
        g.save();
        const opacity=g.globalAlpha*.58;
        for(let i=1;i<tail.length;i++){
          const [x,y]=tail[i-1],[X,Y]=tail[i];
          g.globalAlpha=opacity*i/tail.length;
          stroke((x-e.x)*e.face,y-e.y,(X-e.x)*e.face,Y-e.y,'#ffc471',1);
        }
        g.restore();
      }
    }
  };

  /* Повариха. Черпак из клёпаной меди, следы золы на фартуке,
     платок в белый горох и седая коса, перевязанная красной ниткой. */
  function cookHead(c) {
    const {at,p}=c, q=detail(at), t=G.ft;
    const J=unit(p.jaw||0)*5, S=D.troll;
    q.dome(-9,-7,-13,15,12,10,D.fur,12,-1);
    braid(c,0,21,D.fur,D.coal,4.07);
    q.dome(0,0,0,16,15,10,S,13);
    /* Уши, серьга и родинка. */
    q.plate([[-10,-2],[-24,-5],[-19,4],[-14,6],[-9,2]],6,S,3.8);
    q.plate([[-12,0],[-20,-2],[-17,2],[-13,3]],7,D.nose,2);
    q.rod([-22,-4,8],[-13,-2,9],.35,1.4,S,.36);
    const earring=sin(t*3.8)*.72+p.nod*.043;
    q.rim(-17+earring*.46,6,9,3.1,4.1,.94,D.brass,.25);
    q.dome(-17+earring,10,10,1.6,1.65,1.8,D.brass,6);
    q.dome(-7,1,11,1.1,1.4,1.8,D.nose,6);
    /* Челюсть поворачивается отдельно. */
    q.dome(6,7+J,3,13,9,8,S,11,-.44);
    q.dome(4,5,8,11,5,3,S,10);
    q.dome(10,8+J*.6,11,9,1.3+J*.72,1.9,D.black,10,-1);
    q.rod([1,7+J,12],[13,10+J,12],1.9,1.15,D.nose,-.7);
    if(p.grin>.05){
      q.rod([.5,8-3.1*p.grin,14],[7,8+J*.46,14],.55,1.6,D.black);
      q.rod([3,6.8-1.27*p.grin,15],[7,7.88,15],.49,.95,D.apron,.44);
    }
    for(const [x,y] of [[2,6],[16,5.5]]) {
      q.rod([x,10+J,14],[x-1,8+J,15],2,1.65,D.apron,.5);
      q.rod([x-1,8+J,15],[x+1,y+J*.6,16],1.65,.3,D.apron,.7);
    }
    for(const x of [6,8,12,14]) if (J>1 || x===8) q.rod([x,7,13],[x,8.5,14],.92,.8,D.apron,.2);
    /* Глаза глубоко сидят под бровями, нос выступает вперёд. */
    for (const [x,w] of [[3,4],[14,3]]) {
      q.dome(x,-2,11,w+1,3.6,2.4,D.black,9,-.6);
      eye(c,x+.35,-2,15,w,3,hex('#fff1aa'));
      q.rod([x-4,-6,16],[x+3,-5,15],1.6,1.3,S,-.4);
      q.line([[x-2,1],[x+2,1]],14,S,2);
    }
    q.rod([9,-4,12],[12,3,15],2.3,4.6,D.nose,.15);
    q.dome(12.4,3.4,15,5.9,4.6,4.2,D.nose,10,.4);
    q.dome(10,5.7,18,1.45,.82,.6,D.black,6);
    q.dome(16.2,2.25,18,.84,1,.8,D.nose,5,-.4);
    const brow=2*p.scowl-2.4*p.grin;
    q.rod([-.9,-7+p.grin,15],[6.8,-4.2+brow,16],2.1,1.25,D.fur,.23);
    q.rod([17.5,-7,14],[12,-4.3+brow*.8,15],1.6,1.1,D.fur,.06);
    /* Край платка огибает лоб. */
    q.dome(-3,-12,-1,18,10,11,D.coal,12,.26);
    q.rod([-16,-3,6],[-5,-10,11],3.8,3.1,D.coal,.61);
    q.rod([-5,-10,11],[15,-10,13],3.1,2.4,D.coal,.48);
    q.rod([-12,-8,12],[-4,-12,13],.6,.74,D.apron,0);
    q.rod([-4,-12,13],[14,-12,15],.74,.44,D.apron,0);
    for(const [x,y] of [[-13,-11],[-8,-15],[-3,-18],[3,-15],[8,-17],[-12,-5],[-6,-9],[0,-9],[7,-9],[12,-9]]) {
      q.dome(x,y,16,1.1,1,1,D.apron,6);
    }
    q.dome(-18,-11,6,4,4,4,D.coal,7,.35);
    q.plate([[-17,-10],[-25,-9],[-27,-15],[-20,-15]],4,D.coal,4.2);
    q.plate([[-18,-9],[-24,-6],[-26,-9],[-24,-12]],6,D.coal,2.6);
  }
  function cookDress(c) {
    const {B,k,arm1,arm2}=c;
    for(const a of [arm1,arm2]) sleeveBand(a,2,3,D.apron,.14);
    const skirt=c.sim?.tails?.[1],sway=[skirt?(skirt.at(-1).x-skirt[0].x)*.37:0,0];
    for(const [A,v] of [[arm1,0],[arm2,-.81]]){
      sleeveBand(A,1,2,D.coal,.23);
      volLine(A[2].p,D.brass,3.53+v);
      const cap=A.slice(0,4).map((u,i)=>({c:u.c,p:u.p.map(P=>interp3(u.c,P,[.86,1.17,1.26,1.09][i]))}));
      volLoft(cap,D.coal,{v,open:true,round:true});
      volLine(cap[2].p,D.brass,3.56+v);
      volLine(cap[3].p,D.apron,3.74+v);
      /* На объёмном рукаве сборки сходятся к костяным пуговицам. */
      for(const i of [1,2,3]){
        const top=move3(cap[1].p[i],0,0,.7),hem=move3(cap[2].p[i],0,0,.91);
        volStrand(top,hem,.71,1.14,D.coal,-.41+v);
        volume(id3,...hem,1.26,1.29,.87,D.apron,6,v);
      }
      for(const row of [4,6,7])volLine(A[row].p.slice(1,4),D.troll,2.26+v);
      for(const [j,z] of [[4,1],[5,3],[6,2]]){
        const a=interp3(A[j].p[z],A[j+1].p[z],.42,.51);
        volume(id3,...a,1.33,1.25,1.18,D.nose,5,v-.36);
      }
      /* Кожаные манжеты от брызг жира. Латунный штифт на шве. */
      const cuff=[0,.18,.81,1].map((t,j)=>{
        const c=interp3(A[6].c,A[7].c,t);
        const p=A[6].p.map((P,i)=>interp3(c,interp3(P,A[7].p[i],t),j===1||j===2?1.18:1.04));
        return {c,p};
      });
      volLoft(cuff,D.wood,{v,open:true});
      volLine(cuff[1].p,D.copper,3.8+v);
      volLine(cuff[2].p,D.copper,3.8+v);
      volume(id3,...interp3(cuff[1].p[2],cuff[2].p[2],.5,1.1),1.85,1.95,1.21,D.brass,7,v);
    }
    /* Юбка и передник лежат на одних складках, чтобы сквозь полотно
       на коленях не проступали красные полосы при повороте. */
    const skirtRows=volKilt(c,D.coal,{t:.1,r:[8.7,7.4,9],len:9.65,hang:true,rag:.76,n:38,seed:42,fold:.65,sway});
    const rows=skirtRows.map(row=>row.slice(0,19).map(p=>move3(p,0,0,1.45)));
    const light=volHide(rows.map(p=>({p,c:[c.HIP[0],p[9][1],0]})),D.apron,{
      open:true,tone:(i,j)=>[-.19,.06,-.44,-.2,-1.2][i]+((j&1) ? .3 : -.46)
    });
    /* Низ фартука заштопан решёткой. */
    const a=rows[2], b=rows[3];
    for(let i=0;i<5;i++) {
      volLine([interp3(a[6+i],b[6+i],.12,1),interp3(a[6+i],b[6+i],.91,1)],D.nose,2.8,.12);
    }
    volLine(b.map(q=>move3(q,0,0,.7)),D.coal,3.7,.32);
    for(let i=1;i<17;i+=2){
      const base=move3(b[i],0,0,1.28);
      volLine([interp3(b[i-1],a[i-1],.34,1),base,interp3(b[i+1],a[i+1],.34,1)],D.coal,3.59);
    }
    const patch=rows.slice(2,4).map((row,j)=>({c:[...c.HIP,0],
      p:row.slice(10,15).map((q,i)=>[...move3(q,0,0,.7),light[j+2][i+10]-.42])}));
    volLoft(patch,D.nose,{open:true,soft:true});
    for(const {p} of patch)for(let i=0;i<4;i++)
      volLine([interp3(p[i],p[i+1],.17,.4),interp3(p[i],p[i+1],.63,.4)],D.apron,5);
    for(const i of [10,14])for(const u of [.1,.6])
      volLine([interp3(a[i],b[i],u,1),interp3(a[i],b[i],u+.24,1)],D.apron,5);
    /* Нагрудник повторяет изгиб спины и живота. */
    const bib=[[.1,8.7,9.3],[.33,10.3,10],[.67,9.3,10],[.94,7.7,8.9]].map(([p,f,w],i)=>{
      const P=[];
      for(let j=0;j<=9;j++) {
        const a=lerp(-.34,1.34-i*.16,j/9), u=B(p,cos(a)*f,sin(a)*w);
        P.push(move3(u,0,0,k*.4));
      }
      return {c:B(p,0,0),p:P};
    });
    volHide(bib,D.apron,{open:true,tone:(i,j)=>j===8?-.67:0});
    for(const j of [1,9])volLine(bib.map(r=>r.p[j]),D.wood,2.4,.74);
    for (const i of [1,8]) {
      const pin=bib[3].p[i];
      volBar(pin,B(1.13,.6,(i<5?-6:6)),2.3,1.8,D.apron);
      volume(id3,...move3(pin,0,0,1.1),2.63,2.81,1.84,D.brass,7);
    }
    volLine(bib[3].p,D.wood,2.48);
    for(let i=0;i<9;i++) {
      const p=interp3(bib[1].p[3+i%5],bib[2].p[3+i%5],hash2(i,6,88),1.6);
      volume(id3,...p,i%3+1,1.2,.7,D.nose,5,-.4);
    }
    collar(c,.135,[9.2,7.8,9.5],.065,D.wood);
    const clasp=move3(B(.121,7.26,5.39),0,0,2);
    volume(id3,...clasp,4,3.27,1.61,D.brass,8);
    volume(id3,...move3(clasp,0,0,1.6),2.74,2.36,1.4,D.wood,7);
    volStrand(move3(clasp,0,-1.8,3),move3(clasp,2.5,.6,3),.86,.41,D.brass,.5);
    /* Лямка и узел на спине видны, когда она наклоняется в выпаде. */
    const back=[.12,.21,.38,.55,.72].map((t,j)=>{
      const {p}=c.body[6-j];
      return interp3(p[3],p[4],t,2.1);
    });
    const end=back.at(-1);
    for(let i=1;i<back.length;i++)volBar(back[i-1],back[i],1.8,1.84,D.apron,{v:-.72});
    for(const [x,y,v] of [[-5,13,0],[-13,8,-.72]]){
      const fold=move3(end,x*.58+sway[0]*.37,y*.38,2);
      volStrand(end,fold,2.84,2.03,D.apron,v);
      volStrand(fold,move3(end,x+sway[0],y,3),2.03,1.13,D.apron,v-.24);
    }
    volume(id3,...move3(end,0,0,2.4),3.81,3.25,2.8,D.apron,8,-.72);
  }
  function ladle(c,H,wa,wl,z) {
    const at=toolSpace(H,wa,wl,z), q=detail(at);
    volBar(at(-10,0),at(44,0),2.25,1.7,D.wood);
    q.rod([-11,-1,1],[44,-1,1],.54,.32,D.brass,.24);
    for(const u of [-9,-7,8,10,31,34,37]) volBar(at(u-1,0),at(u+1,0),2.9,2.9,D.brass);
    q.rim(-12,0,0,3.2,3.3,1.25,D.copper);
    /* Дно, крутые бока и вальцованный край. При подхвате хозяйка
       проворачивает рукоять в ладонях, подставляя дно чаши под гостя. */
    const a=c.p.rollBowl??.66, C=cos(a), S=sin(a);
    const bowl=(x,y,d)=>at(49+x,y*C-d*S,d*C+y*S);
    const row=(h,r)=>({c:bowl(0,0,h),p:Array.from({length:16},(_,i)=>{
      const t=i*TAU/16; return bowl(r*cos(t),r*sin(t),h);
    })});
    const sides=[row(-10,.2),row(-8.5,6.8),row(-4,12.6),row(1,14.4),row(4,14.9),row(5,14.5)];
    volLoft(sides,i=>i===3?D.wood:D.copper,{jit:.36,seed:456});
    const rim=sides[5].p, inside=row(4.4,11.8).p;
    const soup=row(4.6,10.64).p;
    for(let i=0;i<16;i++){
      const j=(i+1)%16, t=TAU*(i+.5)/16;
      volPoly([rim[i],rim[j],inside[j],inside[i]],D.iron,1.81+1.6*sin(t));
      volPoly([inside[i],inside[j],soup[j],soup[i]],D.copper,2.4+.84*sin(t));
      volTri(bowl(0,0,4.7),soup[i],soup[j],D.copper,4.01,2.8+1.11*sin(t),2.8+1.11*sin(t));
      volStrand(rim[i],rim[j],1.19,1.19,D.brass,.39-.45*sin(t));
      if(i%2===0){
        const rivet=interp3(sides[4].p[i],rim[i],.53);
        volume(id3,...rivet,1.38,1.32,1.24,D.wood,6);
        volume(id3,...move3(rivet,.16,-.32,1.04),.83,.87,.61,D.brass,6,.86);
      }
    }
    const b=detail(bowl);
    for(const [x,y,r,d] of [[-5,-2,1.56,0],[4,2,2,1],[.81,-4.71,1.43,0],[4.01,-1.8,1.15,1]]){
      const o=sin(G.ft*5+x)*.74;
      b.dome(x+o,y,5.04,r,r*.79,.94,d?D.troll:D.apron,6);
    }
    b.rod([-6.6,1.56,5.4],[-3.63,4.66,5.5],.85,.56,D.brass,1);
    b.line([[-3.2,6.72],[.6,7.36],[3.1,6.91]],6,D.apron,5);
    c.warm=[...bowl(0,0,5).slice(0,2),31,.26+c.p.boil*.51,hex('#ff8c30'),z+6];
  }
  WEAPON.sgLadle={len:63,hw:14.5}; GRIP.sgLadle=[5,18,11]; TRAIL.sgLadle=[[255,219,129],[176,81,35]];
  /* Длинные пальцы босой ноги касаются пола до пятки. Учитываем
     наклон уже после переступания, до расчёта коленей и подола. */
  function kitchenRig(b,X,Y,p,L,sim){
    const toe=(y,pitch)=>{
      if(!pitch)return y;
      const a=-42*RAD*pitch;
      return Math.min(y,3.1*(1-cos(a))-(a>0?7.35:-3.8)*sin(a));
    };
    const f1=p.f1y,f2=p.f2y;
    p.f1y=toe(f1,p.f1p);p.f2y=toe(f2,p.f2p);
    const model=drawBulk(b,X,Y,p,L,sim);
    p.f1y=f1;p.f2y=f2;
    return model;
  }
  bulk('sgCook',{k:2.49,headY:11,headX:4,weapon:'sgLadle',draw:kitchenRig,
    tails:[{at:'head',x:-18.5,y:-7,len:2.72,rest:[43,33,23,10,5],k:[.28,.2,.16,.12,.1],air:.39,lo:-.46,hi:1.18},
      {at:'hip',x:-7,y:-1,len:2.72,rest:[12,12,8],blow:.18,air:.5}]},{
    armZ:14.3,handZ:7.1,sw:7.7,round:true,headZ:10.7,
    skin:D.coal,neckM:D.troll,legSkin:D.troll,foot1:D.troll,hand:D.troll,armSkin:i=>i<=2?D.coal:D.troll,
    body:[[-.33,3.7,4.7,5],[-.09,7.4,6.4,8.3],[.14,8.7,7.1,8.5],[.36,9.6,7.6,9.2],
      [.66,8.7,8,9.2],[.86,7,8.8,8.8],[1.08,4.4,10,8.1],[1.23,1.4,8.6,6.6],[1.38,-1.4,6.6,4]],
    head:cookHead,dress:cookDress,tool:ladle
  });
  const C0={hy:1.6,ln:4.4,hdx:1.1,ax:2.1,ay:12,wa:-21,bx:14,by:10,two:1,tw:.14,f1x:-6,f2x:6,nod:7};
  lords.cook={
    look:'sgCook',glow:'#ffac55',size:[328,243,154,205],
    idle:idle('sgCIdle',C0,{hy:.5,ln:3.64,ax:2.6,ay:12,by:9,nod:2,wa:-26},{ln:5,hy:1.6,ax:1.8,ay:13,nod:8,wa:-19},2.76),
    swing:[keyframes('sgCLadle',C0,[
      [0,{}],[.34,{hx:-3,hy:3,ln:-1,ax:-3,ay:7,wa:-82,nod:-6,f1x:-7}],
      [.6,{hx:-4,ln:-6,tw:-.52,ax:-7.9,ay:-6,bx:-9,wa:-144,nod:1,f1x:-8,f2y:-3,jaw:.46}],
      [.82,{hx:-5,ln:-7,tw:-.49,ax:-8.3,ay:-7,bx:-10,wa:-151,nod:6,f1x:-8,f2y:-4,jaw:.6}],
      [.98,{hx:4,hy:3,ln:7,tw:1,ax:10.6,ay:5,wa:22,nod:16,f1x:-5,f2x:10,jaw:.82}],
      [1.27,{hx:5,hy:5,ln:8,tw:1,ax:10.2,ay:10,wa:28,nod:21,f1x:-5,f2x:10,jaw:.52}],
      [1.54,{hx:3,hy:4,ln:7,tw:.8,ax:13,ay:11,wa:26,nod:8,f2x:9}],
      [1.88,{hy:3,ln:6,ax:6,ay:11,wa:5,f1y:-2}],[2.25,{}]
    ]),.82,.98,1.43],
    /* За посудой тянется дальняя рука. На последнем кадре перед
       броском центр верхней тарелки совпадает с началом larderFlight. */
    shot:[keyframes('sgCPlate',C0,[
      [0,{}],[.27,{hx:1,hy:3,ln:6,ax:4,ay:12,wa:8,bx:8,by:11,tw:.72,two:0,nod:16}],
      [.52,{hx:-3,hy:1,ln:1.76,ax:3,ay:12,wa:17,bx:18,by:-1.6,tw:.28,two:0,nod:2,hdx:.2}],
      [.79,{hx:-4,hy:1,ln:-4.8,ax:5,ay:12,wa:17,bx:15,by:-13.3,bb:-1,tw:.68,two:0,nod:1,jaw:.42,hdx:.1}],
      [.94,{hx:3,hy:1,ln:6,ax:-4,ay:10,wa:18,bx:13,by:-4,tw:-1,two:0,op2:.83,nod:4,jaw:.9}],
      [1.12,{hx:5,ln:7,hy:2.5,ax:-6,ay:11,wa:8,bx:19,by:1,tw:-1,two:0,op2:1,nod:9,jaw:.58}],
      [1.42,{hx:3,ln:6,hy:3,ax:-3,ay:12,wa:8,bx:16,by:7,tw:-.78,two:0,op2:.35}],
      [1.97,{}]
    ]),.79,.94,1.42],
    rush:[keyframes('sgCShove',C0,[
      [0,{}],[.38,{hx:-2,hy:3,ln:5,ax:1,ay:12,wa:4,bx:7,by:13,tw:-.57,nod:12}],
      [.72,{hx:-6,hy:4,ln:4,ax:-4,ay:8,wa:4,bx:4,by:8,tw:-.73,f1x:-11,nod:5,jaw:.36}],
      [.87,{hx:3,hy:3,ln:8,ax:10.1,ay:9,wa:1,tw:1,f1y:-4,f1x:-9,f2x:12,nod:5,jaw:.91}],
      [1.16,{hx:4,hy:4,ln:8,ax:13,ay:6,wa:-10,tw:1,f1x:-6,f2x:10,nod:7,jaw:.54}],
      [1.33,{hx:3,hy:4,ln:7,ax:8,ay:9,wa:2,tw:.42,f2x:9}],[1.87,{}]
    ]),.72,.87,1.33],
    leap:[keyframes('sgCDrop',C0,[
      [0,{}],[.33,{hx:-1,ln:4,hy:3,ax:7,ay:9,wa:-41}],
      [.87,{hx:-3,ln:6,hy:6,ax:6,ay:7,wa:-72,nod:-9,tw:.83,f1x:-9,f2x:9}],
      [.98,{hx:1,ln:-2,hy:1.55,ax:13,ay:1,wa:-65,tw:.53,f1x:-10,f1y:-7,f2x:10,f2y:-5,nod:22,jaw:.9}],
      [1.11,{hx:5,hy:6,ln:8,ax:16,ay:7,wa:19,tw:1,f1x:-5,f2x:11,nod:24,jaw:.78}],
      [1.32,{hx:5,hy:6,ln:9,ax:12,ay:8,wa:27,tw:1,f1x:-5,f2x:11,nod:23,jaw:.43}],
      [1.48,{hx:4,hy:5,ln:8,ax:9,ay:11,wa:19,nod:11,f2x:9}],[2.13,{}]
    ]),.87,1.11,1.48],
    cast:[keyframes('sgCScoop',C0,[
      [0,{}],[.36,{hx:3,hy:4,ln:6,ax:6,ay:13,wa:9,nod:10,tw:.8}],
      [.65,{hx:-5,hy:4,ln:1,ax:-5,ay:12,wa:12,tw:-.5,f1x:-8,nod:8,jaw:.2}],
      [.83,{hx:3,hy:.6,ln:6,ax:14,ay:6,wa:-34,tw:.65,f2x:11,nod:-16,jaw:.9}],
      [1.07,{hx:5,hy:.4,ln:5,ax:13,ay:-6,wa:-62,tw:1,f2x:10,nod:-22,jaw:.8}],
      [1.64,{}]
    ]),.65,.83,1.07],
    pose(e,r,s,p) {
      const {u,act,going,ranged,w,hit,cool,light,hot}=s;
      p.boil=(hot?.43:0)+light*.75;
      p.rollBowl=.67+.09*sin(r.time*2.7);
      p.grin=p.scowl=0;
      if(going) {
        if(light>.47)p.face=hot?'fury,0,0':'mad,0,0';
        if(ranged)p.smear=null;
        if(act==='shot'){
          const letGo=hit?step(.09,.29,u)*(1-step(.31,.68,u)):0;
          p.gk=letGo;p.g2x=52;p.g2y=-67;
          p.up2=w?step(.2,.52,u):hit?1-step(.33,.73,u):0;
          p.rollBowl+=light*.39;
        }else if(act==='cast'){
          p.rollBowl+=light*.65;
          const carry=northR()?.dunk,held=carry?.f===e;
          /* В воротах и у дальней стены поднимаем черпак почти отвесно.
             Конец взмаха — там, где kettleCarry отпускает рыцаря. */
          const reach=(northArenaX(e.x+e.face*94,16)-e.x)*e.face;
          const near=unit((94-reach)/69),tuck=near*(hit?step(.08,.3,u):cool?1-step(.25,.87,u):0);
          p.hx-=10*tuck;p.ln-=6*tuck;p.wa-=34*tuck;
          if(hit){
            // После прыжка с чаши черпак завершает взмах сам.
            const lift=e.scooped,t=held?carry.t:lift?e.duelT-lift.at:0;
            const v=unit(t/.16),aim=lift?lift.x:e.hit?e.scoopX:P.x;
            const start=clamp(((aim??P.x)-e.x)*e.face,22,101);
            const x=lerp(start,reach,ease(v)),y=lift?lerp(lift.y-e.y,-91,v):0;
            const k=step(0,.11,u)*(lift?1-step(.16,.27,t):1-step(.11,.35,u));
            const stretch=step(62,95,start)*step(0,.12,u)*(1-step(.13,.33,u));
            p.hx+=9*stretch;p.ln+=4*stretch;p.hy+=4*stretch+2.7*tuck*(1-v);
            const angle=lerp(11,-41-22*near,v);
            p.wa=lerp(p.wa,angle,k);
            p.gk=k;
            p.g1x=x-49*cos(angle*RAD);
            p.g1y=Math.min(y+6,-13)-49*sin(angle*RAD);
          }
        }else{
          /* Над головой виден суп, в ударе чашу разворачивает ребром. */
          const turn=hit?step(.11,.29,u):cool?1:0;
          p.rollBowl+=light*(act==='rush'?.45:lerp(-.36,.41,turn));
          p.stepping=hit && (act==='leap'&&u<.31||act==='rush'&&u<.48);
          const tuck=tuckJump(e,r,s);
          p.hy+=11*tuck;p.ln+=6*tuck;p.sy+=2*tuck;p.hdy+=1.5*tuck;
          p.f1y+=11*tuck;p.f2y+=14*tuck;p.f1x-=3*tuck;
          p.ax+=2*tuck;p.ay+=4*tuck;
          p.wa+=47*tuck;
        }
        /* На низком экране ведёт чашу за обод, сгибая локти.
           Во время подхвата движение целиком задаёт kettleCarry. */
        if((act==='swing'||act==='cast')&&p.wa<-24&&r.screenY<159&&!p.gk){
          const {H1,wa,k}=rigOf(0,0,p,r.a.L);
          const height=r.screenY+H1[1]+49*sin(wa);
          if(height<21)p.ay+=(21-height)/k;
        }
      }
      if(e.state==='kneel'||e.state==='change'){
        const low=e.state==='kneel',z=step(0,.15,u)*(1-step(.76,1,u));
        p.hy+=z*(low?5.3:1.5);p.ln+=z*(low?5:-9);p.nod+=z*(low?24:-26);
        p.wa+=z*(low?36:-41);p.ax-=z*3;p.ay-=z*(low?4:9);
        p.jaw=z;p.lid=low?1-z:1;p.face=low?'dizzy,0,0':'fury,0,0';
      }
      /* Удачный удар вызывает два коротких смешка. Когда черпак
         отбит щитом, хозяйка стискивает зубы и насупливается. */
      const age=e.duelT-e.feltAt;
      if((hit||cool||e.state==='move')&&age>=0&&age<.66){
        if(e.feeling==='hit'){
          p.grin=step(.02,.13,age)*(1-step(.39,.66,age));
          const laugh=p.grin*(.5+.5*cos((age-.14)*28));
          p.jaw=lerp(p.jaw||0,.25+.64*laugh,p.grin);
          p.nod-=11*p.grin+8*laugh;p.hdy-=.81*laugh;
          if(p.grin>.22)p.face='glad,0,0';
        }else if(e.feeling==='block'){
          p.scowl=step(0,.14,age)*(1-step(.34,.58,age));
          p.jaw=lerp(p.jaw||0,.09,p.scowl);
          p.nod+=11*p.scowl;p.hdx+=1.31*p.scowl;
          if(p.scowl>.21)p.face='mad,0,0';
        }
      }
      const away=e.duelT-e.escapeAt;
      if(act==='cast'&&(hit||cool)&&away>=0&&away<1.38){
        const blink=e.splashed?step(.09,.17,away)*(1-step(.93,1.38,away)):0;
        const check=step(.02,.17,away)*(1-step(.42,.71,away));
        p.grin*=1-check;p.scowl=blink;p.lid=1-blink;
        p.nod+=check*18-blink*(35+10*sin(away*24));
        p.hdx-=blink*(2+sin(away*24));p.jaw=lerp(p.jaw||0,.79,check);
        if(blink>.23)p.face='pain,0,1';
        else if(check>.23)p.face='doubt,0,1';
      }
      if(e.state!=='taste')return;
      const t=e.anim,m=step(.02,.23,t)*(1-step(.82,1,t));
      /* На второй укус подносим оставшуюся половинку ещё на ширину
         пальца ближе. Низ пирога лежит на ладони под клыками. */
      const bite=step(.26,.41,t)*(1-step(.49,.61,t))+step(.64,.75,t)*(1-step(.84,.94,t));
      p.wa+=52*m;p.ax-=4*m;p.ay+=1.7*m;p.two=1-m;
      p.nod+=m*(18+4*sin(t*53))-22*bite;p.hdy+=1.1*m;
      p.ln+=4.5*m;p.hdx+=1.5*m;
      p.bx+=m*7-bite*(7.4+.88*step(.48,.73,t));p.by-=m*10-bite*4.21;p.bb=5;
      p.jaw=m*(.24+.19*sin(t*39)+.56*bite);
      p.lid=1-m*.81*bite;
      p.face=t<.18?'doubt,0,1':'glad,0,0';
    },
    front(e,r,s) {
      if(e.state==='taste'&&e.anim>.09&&e.anim<.84&&r.off){
        const half=e.anim>.48,w=half?14:23;
        const bread=made('cook-pie-'+w,()=>{
          const b=new Buf(33,22);
          kitchenLoaf(b,16,19,311,w,12);
          for(const d of [-1,1])b.ellipse(17+d*w*.21,11,2,2,KITCH.plum[5]);
          b.set(12,10,KITCH.milk[7]);return b.outline(EDGE).canvas();
        });
        g.drawImage(bread,rn(r.off[0])-15,rn(r.off[1])-20);
        if(half && e.anim<.76) {
          const u=unit((e.anim-.48)/.28);
          g.save();g.globalAlpha*=1-u;
          for(let i=0;i<13;i++) {
            const v=hash2(i,39,48);
            dot(r.head[0]+10+(v-.28)*31*u,r.head[1]+13+48*u*u-13*v*sin(pi*u),i%3?'#edb15b':'#9e454f',2,2);
          }
          g.restore();
        }
      }
      const a=r.a.wa, x=r.hand[0]+cos(a)*49,y=r.hand[1]+sin(a)*49;
      r.tip=[x,y];
      const age=e.duelT-e.escapeAt;
      if(e.splashed&&age>=0&&age<1.38&&s.act==='cast'&&(s.hit||s.cool)){
        // Горячие капли долетают до носа, затем стекают по подбородку.
        g.save();g.globalAlpha*=1-step(.9,1.38,age);
        for(let i=0;i<18;i++){
          const v=hash2(i,28,2),t=unit(age/(.13+v*.12)),run=unit(age-.13-v*.12);
          const u=lerp(e.spillX,r.head[0]+v*22-4,t);
          const h=lerp(e.spillY,r.head[1]+2+8*sin(i),t)-(12+v*18)*sin(pi*t)+run*run*(18+60*v);
          dot(u,h,'#8e3b1a',3,4);dot(u,h,i%3?'#ffc455':'#ed7d2a',2,3);
          dot(u,h,'#fff0a0');
        }
        g.restore();
      }
      /* Бросок тарелок. Снизу видно кулак, сверху глазурь. */
      if(s.act==='shot' && (s.w && s.u>.19 || s.hit && s.u<.295)) {
        const [u,v]=r.off, lift=s.hit?1:step(.19,.42,s.u);
        g.save();g.translate(rn(u),rn(v-9));g.globalAlpha*=lift;
        const dish=larderPlate(3).cv;
        g.scale(r.face,1);
        for(let i=0,n=kettleVolley(e).length;i<n;i++)g.drawImage(dish,-16+3*i*r.face,-16-i*4);
        g.restore();r.tip=[u,v-9];
      }
      wisps(r.time,x,y-5,s.hot?15:8,6,24,'#fde1b5',.51+s.light*.38,1.28);
      if (s.hit&&s.act!=='shot') {
        g.save(); g.globalAlpha*=1-s.u;
        for(let i=0;i<11;i++) {
          const u=s.u, v=hash2(i,11,12), X=x+(2*v-1)*u*44;
          dot(X,y-4-(24+i*1.6)*sin(pi*u),i%3?'#ee8838':'#ffe679',1+(i%2),2);
        }
        g.restore();
      }
    }
  };


  /* Брод. За спиной великана деревянный острог на двух полозьях.
     Когда канаты валят его на колено, лестница разматывается до земли.
     В самом низу координаты настила совпадают с площадкой в физике. */
  D.ochre=vmat(ramp('#25171a #44251e #6d3d2c #9c6240 #c78d61 #e9b882'));
  D.woad=vmat(ramp('#101722 #1e2b38 #29435a #376779 #588c97 #9fbdba'));
  const timber=ramp('#1e1113 #39201b #603524 #88522f #ae7748 #d7ae69');
  const flag=ramp('#270e18 #4b1820 #6d1f24 #962b29 #be4232 #f47441');
  function warBoot(c,l,z,v) {
    const {R,k}=c, E=R.J(l.e), angle=(R.rot-l.pitch*42)*RAD;
    const cs=cos(angle),sn=sin(angle);
    const at=(x,y,d=0)=>[E[0]+(x*cs-y*sn)*k,E[1]+(x*sn+y*cs)*k,z+d*k];
    volSlab([at(-3.76,1.3),at(-3.27,-2.8),at(1.46,-3.3),at(3.21,-.57),at(5.41,.2),at(5.96,2.4),
      at(4.74,2.85),at(-3.28,2.77)],z,3.54*k,.94*k,D.wood,{v});
    /* Выгиб кожи от пятки к жёсткому носку. */
    const upper=[[-3.4,-1.5,2,.14],[-2.2,-1.73,2,.55],[.55,-1.4,1.96,.6],[2.5,-.35,1.96,.18]];
    volHide(upper.map(([x,top,base,r])=>({c:at(x,0),p:[0,.24,.63,1].map(t=>
      at(x,lerp(top,base,t),3.62+r*sin(pi*t)))})),D.wood,{open:true,v:v-.21});
    volStrand(at(-3.59,2.5,3.54),at(5.82,2.4,3.54),.63*k,.61*k,D.black,v);
    volStrand(at(-3,-1.7,3.85),at(2.42,-.22,4.02),.82*k,.76*k,D.wood,v-.8);
    volSlab([at(2.25,1.97),at(2.36,-.35),at(4.71,-.41),at(6.1,.85),at(5.92,2.1)],
      z+3*k,k*.83,k*.46,D.iron,{v:v-.55});
    volume(id3,...at(-1.3,-1.15,4.2),.82*k,.79*k,.41*k,D.brass,6,v);
  }
  D.beard=vmat(ramp('#160e0f #271611 #3e211a #62301e #914927 #b67342'));
  function siegeHead(c) {
    const {at,p}=c, q=detail(at), t=G.ft, S=D.ochre, J=unit(p.jaw||0)*4, war=c.L.sgWar;
    const grin=c.L.sgGrin, brow=c.L.sgBrow;
    q.dome(-2,-1,-1,16,17,11,S,11);
    q.dome(5,9+J,3,14,9,10,S,10,-.3);
    q.dome(9,8+J*.45,12,8.5,1.3+J*.7,2.1,D.black,9,-.6);
    for(const x of [3,6,9,12,15]){
      const curl=grin*(9-x)*.27;
      q.rod([x,7-curl,14],[x+.2,8.4+((x+1)%3)-curl,15],1.2,1.04,D.hide,.28);
    }
    if(J>1.8)for(const x of [5,9,13])
      q.rod([x,10+J,15],[x+.2,8.8+J,15],1.42,.78,D.hide,-.6);
    q.dome(-10,1,1,5,7,6,S,9); q.rim(-13,6,6,3,4,1.28,D.iron);
    q.plate([[-8,-5],[6,-7],[6,0],[-3,8],[-8,4]],10,D.woad,2.8);
    q.plate([[11,-6],[17,-3],[17,3],[13,1]],10,D.woad,3.8);
    for(const x of [2,13]) {
      q.dome(x,-1.6,10,5.5,4.7,4.2,D.black,8,-.81);
      eye(c,x,-1.4,15,x<5?5:3,3,hex(war>.5?'#ff8b38':'#ffdc7f'));
      const tilt=(x<5?1:-1)*brow;
      q.rod([x-4,-4.8-tilt,14],[x+3.4,-3.3+tilt,15],2.7,1.1,D.ochre,-.6);
    }
    q.rod([7,-5,13],[10,4,17],2.5,4.6,S,-.1);
    q.rod([8,2,17],[12,4,17],2.3,1.8,D.nose,-.4);
    q.rod([-4,5,14],[1,1,15],.9,.45,D.nose,.55);
    /* Усы прикрывают верхнюю губу. Под подбородком три тяжёлые
       плетёнки расходятся при ударе, медные муфты тянут концы вниз. */
    for(const [x,y,d] of [[-10,1,-2],[-7,1,-2],[-3,4,-3],[2,11,0],[6,12,2],[13,10,3],[16,8,2]]){
      const o=sin(t*3+x)*.58;
      q.rod([x,y,13],[x+d,16+J,13],3.7,2.1,D.wood,-.85);
      q.rod([x+d,15+J,14],[x+d+o,21+J,14],2.42,.12,D.wood,-.54);
    }
    for(let i=0;i<3;i++)braid(c,i,at(0,0,13+i*.5)[2],D.beard,D.brass,i===1?3.71:3.16);
    for(const [x,y,X,Y,r] of [[-2,5.6-grin*3,6,5.53,2.15],[-1,5.3-grin*3,-4-grin*3,12+J-grin*6,2.74],
      [10,5.45,17,9+J,2.38],[14,6,17,13+J,1.93]])q.rod([x,y,17],[X,Y,17],r,.36,D.wood,-.74);
    /* Медная налобная полоса, сдавленные скулы под боковыми пластинами. */
    q.dome(-2,-9,-3,18.3,11.4,13,D.iron,12,-.55);
    q.plate([[-18,-9],[-8,-11],[13,-11],[18,-8],[17,-5],[1,-6],[-18,-4]],13,D.iron,1.8);
    q.rod([-19,-8,14],[0,-9,16],2.6,2.4,D.brass,-.53);
    q.rod([0,-9,16],[17,-8,14],2.4,1.9,D.brass,-.5);
    for(let i=0;i<=6;i++) q.dome(-16+i*5,-8.6,18,1.22,1.15,1.1,D.brass,6,.16);
    q.rod([2,-20,8],[6,-9,16],1.7,2.2,D.iron,.57);
    q.rod([-9.7,-18,8],[-11.75,-9,13],1.08,1.69,D.iron,.18);
    q.rod([9.72,-17,8],[13.2,-9,12],1.02,1.08,D.iron,-.29);
    for(const [x,y] of [[-9.7,-16],[11,-14],[4,-15]])q.dome(x,y,13,1.42,1.2,1.2,D.brass,6);
    q.rod([6,-9,18],[8,.3,18],2.7,1.7,D.iron,.4);
    q.rod([-15,-7,11],[-12,5,12],4.6,2.35,D.iron);
    q.line([[-16,-6],[-14,3],[-10,1]],18,D.brass,4);
    q.dome(-12,-2,17,1.3,1.35,1.4,D.brass,6);
    /* Зубцы повторяют силуэт острога. Вмятина расходится
       от помятой заклёпки, оставляя золотую ленту целой. */
    for(const x of [-13,-5,4,12]) {
      const lift=x<0?-1:1, u=Math.abs(x)>8?4:0;
      q.rod([x,-15+u,4],[x+2*lift,-26+u,4],3.24,.24,D.iron,-.24);
      q.rod([x+1,-16+u,6],[x+2*lift,-25+u,5],1.28,.21,D.iron,.64);
    }
    if(war>.36){
      q.line([[-11,-18],[-6,-15],[-7,-13],[-4,-11]],19,D.black,1.3);
      q.line([[-10,-18],[-5,-15],[-6,-13],[-3,-11]],19,D.iron,5);
      q.line([[-7,-13],[-10,-12]],19,D.black,2);
    }
  }
  /* Башня висит на седле. При хрусте скобы он вскидывает голову
     к настилу, не сдвигая ни опору, ни стрелков, ни обе руки. */
  function siegeTemper(e,r,s,p){
    const L=r.a.L,t=e.duelT-e.feltAt;
    L.sgBrow=L.sgGrin=0;
    if(e.dead||s.die||e.state==='change')return;
    if(e.splinter>0){
      const u=.56-e.splinter, jolt=step(0,.09,u)*(1-step(.23,.56,u));
      p.nod-=49*jolt;p.hdx-=4*jolt;p.hdy-=1.5*jolt;
      p.jaw=lerp(p.jaw,1,jolt);
      p.face=u<.19?'wow,-1,-1':'fury,-1,0';
      L.sgBrow=u<.19?-jolt:1.55*jolt;
      return;
    }
    if(!(t>=0&&t<.67)||e.kneeling||s.w)return;
    const rise=step(0,.09,t),hold=rise*(1-step(.25,.67,t)),kick=rise*(1-step(.11,.31,t));
    const look=(P.x-e.x)*r.face<0?-1:1;
    if(e.feeling==='hit'){
      /* Два коротких смешка. Один ус поднимается выше другого. */
      L.sgGrin=hold;
      p.nod-=hold*(14+6*sin(28*t));
      p.jaw=lerp(p.jaw,.49+.41*sin(28*t),hold);
      p.face='glad,0,0';
    }else if(e.feeling==='miss'){
      p.nod+=18*hold-10*kick;p.hdx+=2.6*hold*look;
      L.sgBrow=-1.63*hold;
      p.jaw=lerp(p.jaw,.44,hold);
      p.face=t<.21?'wow,0,0':'doubt,'+look+',1';
    }else if(e.feeling==='parried'||e.feeling==='block'){
      const shock=e.feeling==='parried';
      p.nod-=kick*(shock?19:10)-hold*8;
      p.hdx-=2.2*kick; p.jaw=lerp(p.jaw,.18+.78*kick,hold);
      L.sgBrow=1.44*hold-2.27*kick;
      p.face=shock&&t<.18?'wow,0,0':'mad,0,0';
    }else if(e.feeling==='wound'||e.feeling==='break'){
      p.hdx-=2*kick; p.nod+=16*hold-27*kick;
      L.sgBrow=hold;
      p.jaw=lerp(p.jaw,.2+.65*kick,hold);
      p.face=t<.19?'pain,0,0':e.feeling==='break'?'tired,0,1':'mad,0,0';
    }
  }
  function siegeHarness(c) {
    const {CH,k,B,arm1,arm2}=c;
    /* На покатом предплечье и голени обруч огибает каждое сечение.
       Латунный край и заклёпки лежат поверх той же дуги. */
    const cuff=(limb,start,end,v)=>{
      const rings=limb.slice(start,end+1).map(({c,p})=>({c,p:p.map(a=>interp3(c,a,1.15,.84))}));
      volHide(rings,D.iron,{open:true,v,tone:(_,j)=>[-.61,-.3,.77,-.32,-.83][j]});
      for(const i of [0,end-start]){
        const next=rings[i?i-1:1].p;
        const edge=rings[i].p.map((p,j)=>interp3(p,next[j],.14,1.1));
        volLine(edge,D.brass,4.25+v);
        for(const j of [1,3])volume(id3,...edge[j],1.28,1.35,1.1,D.brass,6,v+.12);
      }
      if(rings.length===3){
        const ridge=rings.map(r=>move3(r.p[2],0,0,.4));
        for(let i=0;i<2;i++)volStrand(ridge[i],ridge[i+1],1.2,1.2,D.iron,v-.86);
        volume(id3,...move3(ridge[1],0,0,1.4),1.53,1.62,1.2,D.brass,7,v+.27);
      }
    };
    for(const a of [arm1,arm2]) {
      sleeveBand(a,2,3,D.woad,.08);
      cuff(a,5,7,a===arm1?-.22:-.8);
      sleeveBand(a,7,8,D.wood,.15);
      for(const j of [1,2,3]){
        const P=a[3].p[j], T=a[4].p[j];
        volLine([P,interp3(P,T,.46),T],D.woad,2.56+(j%2));
      }
    }
    /* Синий подклад седла и три ремня над ним огибают спину
       вместе с плечами. Нижний край уходит под наплечник. */
    const saddle=c.body.slice(5).map(({c,p})=>({
      c,p:p.slice(1,6).map(v=>interp3(c,v,1.08,1.2))
    }));
    volHide(saddle,D.woad,{open:true,two:-.56,tone:(i,j)=>.42*i-.56-j*.13});
    for(const j of [1,2,3]){
      const ridge=saddle.map(({p})=>move3(p[j],0,0,.98));
      for(let i=1;i<ridge.length;i++)volStrand(ridge[i-1],ridge[i],1.74,2.24,D.wood,-.52);
      volume(id3,...move3(ridge[1],0,0,2.1),1.6,1.6,1.2,D.brass,6);
    }
    const p=B(.16,8.55,3.1), mid=B(.58,8,7.8), neck=B(1.05,1,9.3);
    volBar(p,mid,4.3,4.4,D.wood); volBar(mid,neck,4.4,4.3,D.wood);
    volBar(neck,B(1.19,-10.7,5.5),4.4,4.2,D.wood);
    volBar(B(.03,-5.7,7.7),B(.54,3.4,11),3.7,3.7,D.wood);
    volBar(B(.54,3.4,11),B(.81,7,8.7),3.7,3.8,D.wood);
    for(const a of [.18,.43,.72]) {
      const t=interp3(p,mid,a,4); volume(id3,...t,1.25,1.24,2,D.brass,6);
    }
    const q=B(.62,5.25,11.6);
    volume(id3,...q,5.6,5.7,3.2,D.iron);
    volume(id3,...move3(q,0,0,2.8),2.4,2.35,1.72,D.brass,8);
    const folds=volKilt(c,D.wood,{t:.08,r:[7.7,7,8.8],len:6.1,long:2.4,rag:1.9,seed:24,fold:1.2});
    for(let i=2;i<10;i++) for(let j=1;j<folds.length;j++) {
      const col=i===2 || i===9 || j===folds.length-1?D.hide:D.woad;
      const front=(v,f)=>move3(folds[v][f],0,0,.7*k);
      const q=[front(j-1,i),front(j-1,i+1),front(j,i+1),front(j,i)];
      volPoly(q,col,3+(i%3)*.5);
    }
    for(const i of [3,5,7]) {
      const pts=[[1,i],[2,i+1],[3,i],[2,i-1],[1,i]].map(([j,x])=>move3(folds[j][x],0,0,2.2));
      volLine(pts,D.hide,4.2);
      volLine([pts[1],pts[3]],D.hide,3.8);
    }
    const shoulder=arm1[2].c, pad=move3(shoulder,-2,-3,k*4);
    /* Нижняя пластина видна из-под купола даже на вытянутой руке. */
    const lip=interp3(shoulder,arm1[3].c,.49,k*3.86);
    volume(id3,...lip,5.62*k,4.2*k,3.38*k,D.iron,10,-1.27);
    for(const d of [-1,1]){
      const side=move3(lip,d*4.85*k,4,2.1*k);
      volStrand(side,move3(lip,0,9,3.5*k),1.44,1.74,D.brass,-.7);
      volume(id3,...move3(side,-d*1.1,-2,1.4),1.48,1.56,1.2,D.iron,6,.22);
    }
    volume(id3,...pad,5.75*k,4.55*k,3.8*k,D.iron,12,-.63);
    for(let i=0;i<3;i++) {
      const d=(i-.75)*k;
      const U=move3(pad,-4*k,d,3.6*k),V=move3(pad,k,d+1.6*k,4.15*k),W=move3(pad,4*k,d+.25*k,3.6*k);
      const mat=i===2?D.brass:D.iron;
      volStrand(U,V,1.8,2,mat,-.3); volStrand(V,W,2,1.5,mat,-.4);
    }
    /* При переходе во вторую фазу под щитком разворачивается
       боевой вымпел. Полотнище отстаёт от движения плеча. */
    const war=c.L.sgWar;
    if(war>.04){
      const sway=sin(G.ft*5)*2.8+clamp((shoulder[0]-arm1[4].c[0])*.28,-6,6);
      const pennant=(x,y)=>move3(pad,-9+x-y*.42+sway*y/30,y*war-1,4.48*k-y*.05);
      const ribbons=[[-3,29],[-1,22],[2,25],[6,19]];
      for(let i=1;i<ribbons.length;i++){
        const [x,y]=ribbons[i-1],[u,v]=ribbons[i];
        volPoly([pennant(x,0),pennant(u,0),pennant(u,v),pennant(x,y)],D.copper,3.8-i*.66);
      }
      volLine([pennant(-2,1),pennant(-2,23)],D.brass,4.3);
      volLine([pennant(2,8),pennant(5,13),pennant(2,18),pennant(-1,13),pennant(2,8)],D.brass,4.6);
    }
    /* Ромб вымпела повторяется на чешуе наплечника. */
    const badge=[[0,-9],[5,-4],[0,2],[-5,-4]].map(([x,y])=>move3(pad,x,y,0));
    volSlab(badge,pad[2]+3.47*k,3.31,1.45,D.brass,{fm:war>.5?D.copper:D.woad,v:-.3});
    volume(id3,...move3(pad,0,-4,4.8*k),1.71,1.83,1.54,D.brass,7);
    for(const d of [-1,1]){
      const root=move3(pad,d*5.2,-3.6,4.7*k);
      volStrand(root,move3(root,d*3.1,-3.6,-1),1.57,.82,D.woad,-.34);
      volume(id3,...move3(pad,d*10.4,1,4.8*k),1.4,1.41,.84,D.brass,6);
    }
    for(const j of [1,3]){
      const u=interp3(arm1[2].p[j],arm1[3].p[j],.79,.93);
      const v=interp3(arm1[3].p[2],arm1[4].p[2],.54,.93);
      volLine([u,v,move3(u,2.33,1.43,.23)],D.woad,2.35);
    }
    const wrist=interp3(arm1[5].c,arm1[7].c,.46,k*4);
    volume(id3,...wrist,7.6,6.2,4.5,D.iron,9,-.55);
    volume(id3,...move3(wrist,0,0,4.3),2.2,2.4,1.6,D.brass,7);
    collar(c,.107,[7.8,7,8.9],.094,D.iron);
    for(const z of [.02,.18]) collar(c,z,[8,7.15,8.94],.013,D.brass);
    /* Скобы на щиколотках и палубные полозья. */
    for(const l of [c.leg1,c.leg2]){
      cuff(l,4,5,l===c.leg1?-.16:-.92);
      sleeveBand(l,3,4,D.wood,.08);
    }
    const yoke=B(1.23,-4,7.8), tail=B(.14,-7.8,6.7);
    volBar(tail,yoke,3.3,4.6,D.wood); volBar(tail,move3(tail,-7,5,2),5.4,4,D.iron);
    volBar(yoke,move3(yoke,12,2,2),5,4.8,D.iron);
    for(const u of [.16,.75]){
      const P=interp3(tail,yoke,u,4.9);
      volStrand(move3(P,-4,-1,0),move3(P,4,1,0),1.54,1.7,D.iron,-.29);
      volume(id3,...move3(P,0,0,2),1.35,1.3,1.16,D.brass,6);
    }
    c.b.sgDeck=[CH[0]-32,CH[1]-44];c.b.sgYoke=tail;

  }
  function ram(c,H,a,wl,z) {
    const at=toolSpace(H,a,wl,z), q=detail(at);
    volBar(at(-19,0),at(44,0),5.6,7.8,D.wood,{jit:.6,seed:4481,v:-.82});
    for(const v of [-4,-2,0,3]) q.line([[-18,v],[4,v*1.1],[12,v*.85],[34,v*1.35]],8,D.wood,1.8+Math.floor(v+5)%2);
    for(const u of [-18,-14,12,24,36,39]) {
      const f=u<0?6.6:u===12?7.4:8.2;
      volBar(at(u-1,0,1.7),at(u+1,0,1.7),f,f,D.iron);
      q.dome(u,-1,11,1.2,1.2,1.2,D.brass,6);
    }
    /* Кованый башмак на комле, медные пояски в промежутках хвата. */
    q.rod([-21,-4,4],[-21,4,4],2.35,2.4,D.iron,-.5);
    for(const x of [-15,10,27]){
      q.rod([x,-6,7],[x,6,7],1.2,1.38,D.brass,-.39);
      q.dome(x,-2,9,1.1,1.2,1.1,D.brass,6,.45);
    }
    /* Вепрь: клиновидный налобник, тёмная щель под ним, две дуги
       клыков. Ближний идёт по земле в момент удара. */
    const P=[[32,-9],[39,-13],[49,-10],[58,-5],[58,4],[53,8],[39,12],[32,9]].map(([u,v])=>at(u,v));
    volSlab(P,z+4,7,2.1,D.iron,{v:-.76,seed:87,jit:.4});
    q.plate([[35,-5],[50,-7],[56,1],[43,8],[35,10]],12,D.iron,1.33);
    q.plate([[34,-9],[40,-12],[49,-9],[56,-5],[48,-4],[37,-6]],12.4,D.iron,4.1);
    q.line([[35,-10],[40,-12],[49,-9],[55,-6]],13,D.fur,4.9);
    q.plate([[36,3],[53,4],[53,7],[38,11]],13,D.iron,2.57);
    q.line([[37,8],[42,6],[51,6]],14,D.iron,1.31);
    q.rod([41,-6,11],[35,-18,9],4.3,.24,D.iron,-.21);
    q.rod([42,-7,14],[36,-16,11],2.42,.23,D.brass,.07);
    q.rod([49,-7,10],[45,-15,10],2.22,.19,D.iron,-.2);
    q.plate([[39,-5],[48,-4],[55,-1],[49,3],[42,2]],14,D.black,.86);
    q.rod([39,-5,15],[50,-2,15],2.36,1.26,D.iron,.31);
    q.rod([41,-3,17],[48,-1,17],1.32,.68,D.brass,.49);
    q.dome(46,.34,17,1.8,1.67,1,c.L.sgWar>.5?D.copper:D.brass,7,1);
    q.rod([55,-4,14],[55,4,14],3.1,3.15,D.iron,.18);
    q.rod([57,-3,16],[57,4,16],1.1,1.02,D.brass,.36);
    q.dome(54,-.84,18,1.42,1.84,.85,D.black,7,-.39);
    q.rod([52,3.8,4],[58,2.4,5],1.86,1.62,D.hide,-.78);
    q.rod([58,2.4,5],[61,-4,6],1.68,.22,D.hide,-.28);
    q.rod([45,5,15],[51,7,17],2.55,2.06,D.hide,.04);
    q.rod([51,7,17],[56,4,18],2.21,1.49,D.hide,.38);
    q.rod([56,4,18],[58,-2,18],1.63,.18,D.hide,.84);
    q.line([[48,6],[51,7],[56,4],[57,1]],21,D.fur,4.87);
    q.rod([33,-8,12],[33,8,12],2.16,2.16,D.brass,-.31);
    for(const y of [-6,0,6])q.dome(33,y,15,1.2,1.2,1.2,D.iron,6,.46);
  }
  WEAPON.sgRam={len:58,hw:10}; GRIP.sgRam=[12,25,17]; TRAIL.sgRam=[[255,221,152],[154,113,80]];
  bulk('sgSiege',{k:2.57,w:9.75,headY:13,headX:11,sh:2.9,weapon:'sgRam',palm:1.16,
    bone:{hip:16.3,spine:14.3,up:8.4,fore:9.4,thigh:8.6,shin:8.86},
    tails:[[-5,10,1.36],[4,13,1.54],[13,11,1.24]].map(([x,y,len],i)=>({
      at:'head',x,y,len,chin:true,rest:[7-i*6,7-i*6,6-i*5,6-i*5],air:.38,
      k:[.3,.25,.19,.16],blow:.18,lo:-.55,hi:.65}))},{
    round:true,armZ:12.4,handZ:6.36,sw:8.84,foot:warBoot,
    skin:D.ochre,headZ:10.46,neckM:D.ochre,headS:1.04,seed:3167,
    body:[[-.34,4,5,5],[-.12,6.5,6.2,7.7],[.13,7.6,6.7,8.4],[.47,8.3,7.4,9.2],
      [.72,8.5,8,10.6],[.98,7.2,10.6,11.6],[1.24,4.5,10,9.6],[1.4,1.2,8.5,6],[1.5,-1,7,3.8]],
    head:siegeHead,dress:siegeHarness,tool:ram
  });

  function towerArt() {
    /* Верхний настил отдельным слоем, стрелки видны в просветах. */
    const rear=new Buf(88,93), fore=new Buf(88,93), ox=44,oy=34;
    for(const [b,z] of [[rear,0],[fore,1]]) {
      const q=local(b,ox,oy), W=timber;
      const board=(x,y,w,h,top=0)=>{
        b.rect(ox+x,oy+y,w,h,W[0]); b.rect(ox+x+1,oy+y+1,w-2,h-2,W[2+top]);
        b.rect(ox+x+1,oy+y,w-1,1,W[4+top]); b.rect(ox+x+1,oy+y+1,1,h-2,W[3+top]);
        for(let i=0;i<Math.floor(w*h/21);i++) {
          const X=x+1+Math.floor(hash2(i,x,y)*(w-3)),Y=y+1+Math.floor(hash2(y,i,x)*(h-3));
          if(w>h) q.line(X,Y,Math.min(x+w-2,X+2),Y,W[i&1?1:3+top]);
          else q.line(X,Y,X,Math.min(y+h-2,Y+4),W[i&1?1:3+top]);
        }
      };
      if(!z) {
        /* Теневой торец. Видны дальний брус, торцы поперечин
           и короткая распорка под свесом ближнего борта. */
        q.poly([-38,-19,-27,-14,-25,44,-34,39],W[0]);
        for(let i=0;i<9;i++){
          const x=-37+i, y=rn(i*.48);
          q.line(x,y-17,x,y+34,W[i%3===0?1:2]);
        }
        board(-37,-20,4,31);
        board(-35,10,5,30);
        q.line(-33,13,-24,36,W[0],4);q.line(-33,13,-24,36,W[2],2);
        for(const y of [-3,8,38]){
          q.line(-37,y-4,-28,y,W[0],5);
          q.line(-37,y-4,-28,y,W[2],3);
          q.line(-37,y-4,-28,y,W[4]);
          q.line(-37,y-2,-34,y,iron[2],2);q.dot(-36,y-2,iron[4]);
        }
        for(const x of [-26,23]) {
          board(x,-18,5,69);
          for(const y of [-14,-8,6,9,42]) q.line(x-1,y,x+5,y,iron[2],2);
        }
        board(-28,-14,56,4);
        for(let i=0;i<7;i++) board(-29+i*8,-11,8,12);
        board(-28,0,57,4);
        for(const x of [-21,19]) {
          q.line(x,4,13-x*.33,46,W[0],6); q.line(x,4,13-x*.33,46,W[2],4);
        }
      } else {
        for(let i=0;i<10;i++) {
          const x=-29+6*i,y= i===0 || i===9 ? -15 : i%2 ? -7 : -12;
          board(x,y,6,13-y,i%3?0:1); q.line(x+1,y+1,x+4,y+1,iron[4]);
          pin(b,ox+x+3,oy+y+3,iron,.72);
        }
        for(const y of [-3,8]) {
          board(-32,y,65,5,1);
          for(const x of [-29,-22,-9,9,23,29]) pin(b,ox+x,oy+y+2,iron,.75);
        }
        for(let i=0;i<6;i++)board(-22+8*i,13,8,25);
        b.rect(ox-22,oy+13,46,3,W[1]);
        q.line(-18,37,19,14,W[0],5); q.line(-18,36,19,13,W[3],3);
        q.line(-18,14,19,37,W[0],5); q.line(-18,13,19,36,W[3],3);
        q.line(-18,11,19,35,W[4]);q.line(-17,35,-6,28,W[4]);
        for(const [x,y] of [[-16,15],[16,15],[0,25],[-16,35],[16,35]])pin(b,ox+x,oy+y,iron,1.31);
        for(const x of [-26,23]) {
          board(x,10,6,35);
          for(const y of [10,14,35,38]) q.line(x-1,y,x+6,y,hide[y%3?2:3],2);
        }
        board(-25,38,53,5);
        for(const x of [-24,21]){
          b.rect(ox+x,oy+37,5,7,iron[1]);b.rect(ox+x,oy+37,5,4,iron[2]);
          q.line(x,37,x+4,37,iron[4]);pin(b,ox+x+2,oy+40,brass,.93);
        }
        /* Круглые щиты на борту. */
        for(const [x,y,s] of [[-16,6,1],[1,6,0],[18,6,1]]) {
          const p=s?flag:cold;
          q.oval(x-1,y+1,8.8,9,W[0]);
          for(let u=-8;u<=8;u++)for(let v=-8;v<=8;v++){
            const r=u*u+v*v;
            if(r>72)continue;
            const light=(u-v*1.43)*.13;
            if(r>=53)q.dot(x+u,y+v,iron[clamp(rn(2.28+light),1,4)]);
            else {
              const stripe=Math.abs(u-v)<4, shade=(u+11)%5===0?.69:0;
              q.dot(x+u,y+v,p[clamp(rn((stripe?3.9:2.55)+light*.67-shade),1,5)]);
            }
          }
          q.line(x-4,y+4,x+4,y-4,hide[3]);
          pin(b,ox+x,oy+y,iron,2.7);q.line(x+1,y-2,x+2,y,iron[4]);
          for(const [X,Y] of [[-6,0],[6,0],[0,-6],[0,6]]) q.dot(x+X,y+Y,brass[4]);
        }
      }
      b.outline(EDGE);
    }
    return {rear:rear.canvas(),fore:fore.canvas(),ox,oy};
  }
  const siegeBow={bx:14,by:4,ax:4,ay:9,wa:43,tw:-.45,f1x:-5,f2x:6};
  function towerArcher(e,r,i,x,y,s,fall) {
    const a=r.crew[i],t=r.time;
    const ready=s.going && s.act==='shot', release=.295+i*.29/.51;
    const load=ready?(s.w?step(.09+.2*i,.84+.13*i,s.u):s.hit?1-step(release,release+.09,s.u):0):0;
    const kick=ready && s.hit?step(release,release+.13,s.u)*(1-step(release+.13,release+.48,s.u)):0;
    const turn=(P.x-e.x)*r.face-(x+12);
    const angle=Math.atan2(P.y-e.y-22-y+19,Math.abs(turn)+1);
    const f=ready && turn<0?-1:1;
    const loose=ready&&s.hit&&e.hit&&(!i||!e.salvo);
    const p=pose({...siegeBow,hy:1.6+sin(t*4+i)*.45+fall*6,
      ax:lerp(5,-.35,load)-4*kick,ay:lerp(8,-2,load)-6*kick,
      bx:lerp(12,16*cos(angle),load),by:lerp(3,15*sin(angle)-2,load),
      wa:lerp(49,angle/RAD,load)-14*kick,draw:loose?0:load,
      nod:9+19*fall+angle*16*load,tw:-.74,ln:1+5*fall+.6*kick});
    a.x=x; a.y=y; a.face=f;
    if (r.dt) a.simCloth(r.dt); a.paint(p,'tower');
    g.save(); g.translate(rn(x),rn(y)); g.scale(.75*f,.75); g.drawImage(a.cv,-a.rx,-a.ry); g.restore();
    if(loose){
      const b=northR()?.bolts.find(v=>v.src===e&&v.towerShot===i+1&&!v.friend&&!v.nock&&v.age<.09);
      if(b){
        // На тетиве стрела идёт от первой ладони на 17 пикселей вдоль лука.
        const u=(a.hand[0]-a.rx+17*cos(a.wa))*.75*f,v=(a.hand[1]-a.ry+17*sin(a.wa))*.75;
        b.nock={x:e.x+r.face*(rn(x)+u),y:e.y+rn(y)+v};
      }
    }else if(ready&&!s.cool&&a.tip){
      const X=rn(x)+(a.tip[0]-a.rx)*.75*f,Y=rn(y)+(a.tip[1]-a.ry)*.75;
      if(i===(e.salvo>0?1:0))r.shotTip=[X,Y];
      else if(load>.75){
        orb(X,Y,10,'#ff912a',.54); wisps(t,X,Y,5,3,9,'#ffab40',.85,3); sparkle(X,Y,'#ffba43',1);
      }
    }
  }
  const cradleDrop=()=>clamp(190-V.h,0,24);
  function pennon(x,y,t,k,torn) {
    // На низком экране древко переставлено в боковые скобы. Высота
    // скоб постоянна на всём ходу башни, настил и точки выстрела прежние.
    const short=rn(clamp(205-V.h-cradleDrop(),0,24));
    if(short){
      for(const h of [4,16]){
        stroke(x-19,y+h,x+5,y+h,'#25151a',5);
        stroke(x-19,y+h-1,x+5,y+h-1,'#a87545',2);
        stroke(x-19,y+h+1,x+5,y+h+1,'#563221');
      }
      x-=19;
      stroke(x,y+20,x,y-37+short,'#25151a',3);
      stroke(x+1,y+19,x+1,y-37+short,'#c79259');
      for(const h of [4,16]){
        dot(x-1,y+h-2,'#19171a',5,5);
        dot(x,y+h-1,'#766251',3,2);dot(x+1,y+h-1,'#e1ba7e');
      }
      y+=short;
    }else{
      stroke(x,y,x,y-37,'#25151a',3); stroke(x+1,y,x+1,y-38,'#c79259');
    }
    dot(x,y-38,'#ecc777',3,2); dot(x+1,y-41,'#ffe197',1,3);
    const span=short?clamp(rn(V.w*.16-40),18,30):33;
    const crest=Math.min(10.5,Math.floor(span*.34)+.5);
    for(let i=0;i<=span;i++) {
      if(torn>=2&&i>Math.round(span*.58))break;
      const u=i/span,L=x-i,b=y-36+rn(u*(2+sin(t*4-u*6)*2.6)+k*u*5);
      const n=rn(14-u*5-(torn>=2?u*8*hash2(i,28,2):0)),fork=rn(7*step(.6,1,u));
      /* Два раздельных хвоста. Складка проходит и по вышивке. */
      const ridge=sin(t*4-u*6+.8)+.53*sin(t*4.9-u*14-1.6);
      const c=ridge>.83?'#b63c2b':ridge>.06?'#952b25':ridge>-.85?'#752029':'#551824';
      const top=b-fork,bottom=b+n-1+rn(fork*.75);
      if(fork){
        dot(L,top,c,1,rn(n*.5));
        dot(L,bottom,c,1,-rn(n*.5));
      }else dot(L,b,c,1,n);
      dot(L,top,ridge>0?'#d55431':'#a63126');dot(L,bottom,'#481c24');
      if(Math.abs(i-crest)<6) {
        const d=rn(4-Math.abs(crest-i)*.73);
        dot(L,b+6-d,ridge>0?'#ffe591':'#c3894a'); dot(L,b+6+d,ridge>0?'#d69d51':'#ad613a');
      }
    }
  }
  function mountTower(e,r,s,x,y) {
    const b=r.a.buf,t=r.time,fall=r.down;
    const wobble=sin(t*2.6)*.72+(s.hit&&s.act!=='shot'?sin(13*s.u)*4*(1-s.u):0);
    const tx=rn(lerp(x+b.sgDeck[0]+wobble,SIEGE_POST.dx,fall));
    const level=rn(lerp(y+b.sgDeck[1]+wobble*.54,-SIEGE_POST.h,fall));
    // На низком экране люлька висит ниже на тех же ремнях. При спуске
    // на колено настил всегда совпадает с опорой для ног рыцаря.
    const ty=level+rn(cradleDrop()*(1-fall));
    r.deck=[tx,ty];r.shotTip=null;
    e.towerMount={dx:r.face*tx,dy:ty,localX:tx,level};
    if(e.haul&&!e.dead){
      g.save();g.scale(r.face,1);g.translate(-r.screenX,-r.screenY);
      siegeRopes(e,r.screenX+r.face*tx,r.screenY+ty+SIEGE_POST.pinY);
      g.restore();
    }
    const art=r.fort || (r.fort=towerArt());
    if(!r.crew) r.crew=[0,1].map(()=>{
      const a=new Actor(0,'archer',108,106,47,83); a.floor=()=>a.y; a.state='idle'; return a;
    });
    const X=tx-art.ox,Y=ty-art.oy;
    g.save(); g.globalAlpha*=1-step(.34,.95,s.die);
    /* Стропы соединяют седло с поперечиной даже при броске корпуса
       вперёд. Острог проседает на плече и догоняет его на обратном ходу. */
    const brace=(a,b,X,Y)=>{
      stroke(a-1,b-1,X-1,Y-1,'#130f14',5);
      stroke(a,b,X,Y,'#673c27',3);
      stroke(a,b,X,Y,'#bf8651');
    };
    const [barX,barY]=b.sgYoke;
    brace(tx-20,ty+40,x+barX,y+barY);
    brace(tx+14,ty+40,x+barX+8,y+barY-5);
    pennon(tx-25,ty,t,fall,e.lashes||0);
    g.drawImage(art.rear,X,Y);
    for(let i=0;i<2;i++) {
      if((e.lashes||0)>1-i)continue;
      const u=step(.16+.09*i,.93,fall);
      g.save(); g.globalAlpha*=1-u;
      towerArcher(e,r,i,tx-12+i*25+(i?18:-23)*u,ty+1+23*u*u-9*sin(pi*u),s,u);
      g.restore();
    }
    g.drawImage(art.fore,X,Y);
    for(const d of [-1,1]){
      const x=tx+d*SIEGE_POST.pinX,y=ty+SIEGE_POST.pinY;
      stroke(x-2,y-2,x+2,y-2,'#432c20',3);
      if((e.lashes||0)>=(d===1?1:2)){
        /* Разошедшиеся доски и сколотый щит остаются после подъёма. */
        const cut=tx+d*17;
        stroke(cut+3*d,ty-13,cut-2*d,ty+4,'#1a110f',2);
        stroke(cut-2*d,ty+4,cut+2*d,ty+9,'#301913',2);
        stroke(cut+2*d,ty+9,cut-4*d,ty+15,'#201515',2);
        stroke(cut-2*d,ty+6,cut-5*d,ty+5,'#301913');
        stroke(cut+4*d,ty-12,cut+2*d,ty-5,'#d7ad73');
        stroke(cut,ty+20,cut+3*d,ty+17,'#171213',2);
        if(e.splinter>0&&e.lashes===(d===1?1:2)){
          const u=1-unit(e.splinter/.56);
          for(let i=0;i<11;i++) {
            const X=cut+u*(52*hash2(i,27,6)-26);
            const Y=ty+5+u*41-(18+i)*sin(pi*u);
            dot(X,Y,i%2?'#f8cb7c':'#804429',1+i%3,2);
          }
        }
        stroke(x-5,y-6,x+2,y-2,'#25161a',2);
        stroke(x+2,y-2,x-3,y+3,'#211b1b',2);
        stroke(x-3,y+4,x+2,y+2,'#cc9663');
      }else{
        dot(x-2,y-1,'#291712',6,5);dot(x-1,y,'#b59260',4,3);
        dot(x,y,'#fff6b8',2,1);dot(x,y+1,'#332028',2,2);
        if(fall>.89)orb(x,y,13,'#faca61',.5+.11*Math.sin(t*7));
      }
    }
    g.restore();
  }
  function ladder(e,r,s) {
    const [x,y]=r.deck, k=r.down;
    if(s.going&&s.act==='shot')r.tip=r.shotTip;
    if(e.ramStone?.pinned&&s.cool&&s.act==='cast'&&s.u<.9){
      /* Плиты на носу вепря разлетаются от второго рывка. */
      const a=step(.57,.9,s.u),cx=(e.ramStone.x-e.x)*r.face;
      g.save();g.globalAlpha*=1-step(.72,.9,s.u);
      for(let j=-2;j<=2;j++){
        const x=lerp(cx,SIEGE_TUSK,.43)+j*(7+12*a),h=rn(7+hash2(j,43,9)*7);
        const y=-(9+h)*sin(pi*a);
        for(let i=0;i<h;i++){
          const w=rn(5+.5*sin(i)-3*step(h*.67,h,i)),u=x+(j%2?1:-1)*i*.23;
          dot(u-w-1,y-i,'#241c1b',w*2+2,1);
          dot(u-w,y-i,i>h-3?'#d2b58e':i>h*.59?'#97816c':'#594b41',w*2);
          if(i>2)dot(u-w,y-i,'#af9374');
        }
      }
      g.restore();
    }
    if((s.act==='cast'||s.act==='leap')&&s.hit&&s.u>.295){
      /* Щепа взлетает из-под клыка и остаётся у места скола,
         даже когда великан уже подтягивает таран к себе. */
      if(r.impactX==null)r.impactX=r.tip[0]-3*cos(r.a.wa)-7*sin(r.a.wa);
      const u=(s.u-.295)/.705;
      g.save();g.globalAlpha*=1-u;
      for(let j=0;j<13;j++){
        const d=hash2(j,59,12)*2-1;
        dot(r.impactX+d*(4+37*u),-2-(16+15*hash2(j,23,12))*sin(pi*u),j%3?'#ac8767':'#dfa352',j%3+1,2);
      }
      g.restore();
    }else r.impactX=null;
    if(k<.03 || s.die) return;
    const n=Math.max(1,rn((2-y)*step(.03,.94,k)));
    for(let i=0;i<=n;i++) {
      const X=x+SIEGE_POST.ladder+rn(sin(i*.23+r.time*5)*(1-k)*i*.062), Y=y+i;
      for(const u of [-6,6]) {
        dot(X+u-1,Y,'#26171a',3,1); dot(X+u,Y,i%3?'#a88353':'#f1ce7b');
      }
      if(i%6===1) { dot(X-7,Y,'#2a1816',15,3);dot(X-6,Y,'#8e5c34',13,2);dot(X-6,Y,'#e1b976',13,1); }
    }
  }
  const G0={hy:1.3,ln:3,hdx:1.5,ax:2.4,ay:13,wa:4,bx:15,by:9,two:1,tw:.14,f1x:-7.9,f2x:8.2,nod:7};
  lords.siege={
    look:'sgSiege',glow:'#ffb55d',size:[338,228,166,194],mount:mountTower,front:ladder,
    idle:idle('sgGIdle',G0,{hy:.35,ln:2.25,ax:3,ay:12,by:8,nod:3,wa:1},{ln:3.64,hy:1.55,wa:6,nod:8},3.83),
    swing:[keyframes('sgGBash',G0,[
      [0,{}],[.31,{hx:-3,hy:3,ln:2,ax:-3,ay:8,wa:-24,nod:4,f1x:-8}],
      [.67,{hx:-5,hy:4,ln:-4,tw:-1,ax:-9,ay:5,wa:14,nod:6,f1x:-9,f2x:6,jaw:.3}],
      [.79,{hx:-6,hy:4,ln:-4.6,tw:-1,ax:-10,ay:5,wa:16,nod:5,f1x:-9,f2x:7,jaw:.4}],
      [.94,{hx:4,hy:3,ln:6,tw:.8,ax:10.5,ay:10,wa:16,nod:13,f1x:-6,f2x:10,jaw:.7}],
      [1.32,{hx:5,hy:4,ln:7,tw:1,ax:10,ay:10,wa:17,nod:15,f1x:-6,f2x:10,jaw:.46}],
      [1.67,{hx:3,hy:4,ln:6,tw:.6,ax:7,ay:12,wa:16,nod:11,f2x:9}],
      [2.16,{}]
    ]),.79,.94,1.38],
    /* Рывок. Великан прижимает комель к боку и выносит вперёд весь
       корпус. Пока таран скользит над землёй, ноги делают длинный шаг. */
    rush:[keyframes('sgGCharge',G0,[
      [0,{}],[.31,{hx:-2,hy:3,ln:4,ax:6,ay:9,wa:-6,nod:2,f1x:-9}],
      [.63,{hx:-5,hy:6,ln:6,ax:4,ay:9,wa:8,tw:-.54,nod:8,f1x:-12,f2x:6,jaw:.31}],
      [.8,{hx:-6,hy:7,ln:6,ax:3,ay:9,wa:9,tw:-.62,nod:8,f1x:-12,f2x:6,jaw:.37}],
      [.95,{hx:2,hy:5,ln:9,ax:10.4,ay:10,wa:10,tw:.78,nod:12,f1x:-11,f1y:-4,f2x:13,jaw:.76}],
      [1.06,{hx:5,hy:6,ln:8,ax:9,ay:10,wa:12,tw:.92,nod:16,f1x:-6,f2x:14,jaw:.63}],
      [1.4,{hx:3,hy:4,ln:5,ax:6,ay:12,wa:7,tw:.42,nod:9,f1x:-5,f2x:10}],
      [1.96,{}]
    ]),.8,.95,1.4],
    shot:[keyframes('sgGVolley',G0,[
      [0,{}],[.37,{hy:3,ln:5,ax:4,ay:11,wa:21,tw:.31,two:.6,nod:11}],
      [.58,{hy:3,ln:2.6,ax:6,ay:13,wa:21,tw:.53,bx:11,by:-6,nod:-9,two:0,jaw:.3}],
      [.82,{hy:3,ln:1.95,ax:4,ay:13,wa:22,tw:.43,bx:16,by:-6,nod:-8,two:0,jaw:.51,op2:.34}],
      [.96,{hy:2.4,ln:5,ax:2.3,ay:14,wa:16,tw:-.86,bx:20,by:2,two:0,op2:.89,nod:5,jaw:.91}],
      [1.32,{hy:2.6,ln:5.35,ax:3,ay:14,wa:18,tw:-.71,bx:19,by:4,two:0,op2:.74,nod:9,jaw:.62}],
      [1.83,{}]
    ]),.82,.96,1.32],
    cast:[keyframes('sgGStone',G0,[
      [0,{}],[.34,{hy:3.8,ln:6,ax:7,ay:12,wa:15,nod:15}],
      [.71,{hx:-4,hy:.71,ln:-1,ax:10,ay:10,wa:-58,tw:.6,nod:-11,f2y:-3}],
      [.9,{hx:-5,hy:.36,ln:-2.4,ax:10,ay:9,wa:-68,tw:.6,nod:-18,f1x:-8,f2y:-5,jaw:.4}],
      [1.06,{hx:1,hy:5,ln:7,ax:11,ay:9,wa:44,tw:.8,nod:17,jaw:.83,f2x:10}],
      [1.23,{hx:2,hy:6,ln:7,ax:10,ay:9,wa:41,tw:.74,nod:21,jaw:.52,f2x:10}],
      [1.48,{hy:5,ln:6,ax:8,ay:9,wa:24,nod:14,f2x:9}],[2.12,{}]
    ]),.9,1.06,1.48],
    leap:[keyframes('sgGLeap',G0,[
      [0,{}],[.39,{hx:-4,hy:4,ln:5,ax:7,ay:11,wa:-9,nod:11}],
      [.8,{hx:-5,hy:7.6,ln:6,ax:4,ay:6,wa:-14,nod:-11,f1x:-11,f2x:9,tw:.48}],
      [.93,{hy:2.3,ln:3,ax:12,ay:2,wa:-67,nod:9,f1x:-12,f1y:-6,f2x:12,f2y:-4,tw:.65,jaw:.51}],
      [1.06,{hx:7,hy:6.4,ln:9,ax:14.8,ay:8,wa:45,tw:.86,nod:15,f1x:-9,f2x:12,jaw:.88}],
      [1.32,{hx:6,hy:7,ln:9,ax:14,ay:8,wa:39,tw:.78,nod:22,f1x:-8,f2x:11,jaw:.36}],
      [1.51,{hx:3,hy:5,ln:6,ax:13,ay:10,wa:12,tw:.61,nod:14,f2x:10}],[2.2,{}]
    ]),.8,1.06,1.51],
    pose(e,r,s,p) {
      const k=r.down=step(0,1,e.towerFall ?? (e.kneeling?1:0));
      r.a.L.sgWar=e.state==='change'?step(.11,.64,s.u):s.hot?1:0;
      const braced=step(6.6,9.96,e.ropeT||0)*(1-k), u=s.u;
      if(s.act==='shot'&&s.going)p.smear=null;
      if(s.hit&&(s.act==='leap'&&u<.33||s.act==='rush'&&u<.46))p.stepping=true;
      /* В конце дуги скошенный клык на четыре клетки выше
         угла габаритной рамки тарана. Доводим его до самой земли. */
      if(s.hit&&(s.act==='cast'||s.act==='leap'))p.dig=step(.16,.29,u)*(1-step(.67,.96,u));
      if(s.going && s.light>.47)p.face=s.hot?'fury,0,0':'mad,0,0';
      if(e.state==='change'){
        const v=step(.02,.31,u)*(1-step(.67,1,u));
        p.hx-=2.2*v;p.ln-=5.9*v;p.nod-=29*v;p.jaw=v;
        p.wa-=37*v;p.ay-=5*v;p.face='fury,0,0';
      }
      /* Когда тяга выбирает слабину, он упирается пятками. */
      p.hy+=braced*1.94;p.hx+=sin(7*r.time)*braced*.77;
      p.nod+=braced*(4+2*sin(7*r.time));p.jaw+=.34*braced;
      if(e.ramStone&&s.act==='cast'&&(s.hit&&u>.3||s.cool)){
        const held=s.hit?1:1-step(.57,.84,u);
        const pull=s.cool?sin(2*pi*step(.06,.68,u))**2:0;
        const lock=sample(s.anim,1.08);
        lock.dig=1;lock.nod+=9+3*sin(r.time*6);
        lock.jaw=.19+.7*pull;
        lock.hx-=1.5*pull;lock.ln-=1.5*pull;lock.ax+=3*pull;
        lock.nod-=23*pull;
        Object.assign(p,mixPose(p,lock,held));
        if(s.cool){
          p.smear=null;
          p.face=e.ramStone.pinned?'fury,1,1':'doubt,1,1';
        }
      }
      if(k) {
        const struggle=sin(r.time*6)*.56, low={hy:11.4,sy:3.52,hx:1,ln:6.4+struggle,tw:.15,
          ax:2.8,ay:7,wa:12,bx:12,by:6,nod:22+struggle*4,kn:2.2,f1x:-9,f1y:0,f2x:11,f2y:0};
        for(const key in low)p[key]=lerp(p[key],low[key],k);
        p.jaw=(.41+struggle*.47)*k;p.stepping=false;
        if(k>.92)p.face=e.warned?'fury,0,0':'tired,0,0';
      }
      siegeTemper(e,r,s,p);
    }
  };


  /* Горнило. Корона — остывшие языки лавы. Под базальтовыми плитами
     видна текучая порода, и зарево поднимается по граням меча. */
  D.obsidian=vmat(ramp('#090b14 #141827 #25283e #424965 #697898 #b4b1a3'));
  D.basalt=vmat(ramp('#0a0912 #12111b #221d29 #3d303a #6b5150 #a77c63'));
  D.cinder=vmat(ramp('#190e16 #36151a #65211b #993019 #d65620 #f69439'));
  D.lava=vmat(Object.assign(ramp('#731424 #bc2017 #f34815 #ff821b #ffd34a #fff6bd'),{lit:true}));
  D.bone=vmat(ramp('#211218 #4b2b24 #845538 #b5834c #dcb771 #fce69a'));
  function flare(at,X,Y,Z,H,R,K=1,seed=1) {
    const t=G.ft, n=5;
    let x=X,y=Y,z=Z,w=R, a=at(x,y,z);
    for(let i=1;i<=n;i++) {
      const u=i/n, v=1-u, r=R*v*(1+.37*sin(t*11+seed+u*5));
      y=Y-u*H*(.8+.2*sin(t*9+seed)); x=X+R*u*(1.3*sin(t*6+seed-u*5)-.93);
      const b=at(x,y,z-u*.7);
      volStrand(a,b,w,r,D.lava,2*K-1.6-u*3.3);
      a=b;w=r;
    }
  }
  /* Тяжёлые рога отлиты из отдельных наплывов обсидиана. На изломах
     сквозь корку виден огонь. Ближний рог уводим за ухо, открывая лицо. */
  function obsidianHorn(c,points,widths){
    const {at,L}=c,hot=L.sgHeat;
    const rings=points.map(([x,y,z],i)=>{
      const A=points[Math.max(0,i-1)],B=points[Math.min(i+1,points.length-1)];
      const a=Math.atan2(B[1]-A[1],B[0]-A[0]);
      const row=(t,d)=>({c:at(x+t*cos(a),y+t*sin(a),z),p:RING8.map(([u,v])=>
        at(x+t*cos(a)-u*sin(a)*d,y+t*sin(a)+u*cos(a)*d,z+v*d*.89))});
      return row;
    });
    for(let i=1;i<points.length;i++){
      const n=i-1,a=rings[n],b=rings[i],r=widths[n],w=widths[i];
      volLoft([a(-.53,r*.85),a(.62,r),b(.08,w*.86)],D.obsidian,{seed:71+i,jit:.33});
      if(w>1.3)volLoft([b(-1.41,w*.85),b(-.75,w),b(-.01,w*.9)],i===1?D.bone:D.cinder,{v:-.37,seed:3});
      const A=a(1,r).p[1],B=b(-.85,w).p[1];
      if(r>2.42)volStrand(A,B,1.08,.42,D.lava,hot*.43-.61);
    }
  }
  function furnaceLocks(c) {
    if(!c.sim?.tails)return;
    for(const [i,t] of c.sim.tails.entries()){
      const tail=hangFrom(t,c.R.tails[i]);
      const w=i===0?4.7:3.18;
      for(let j=1;j<tail.length;j++){
        const a=tail[j-1],b=tail[j],d=w*(1-(j-1)/tail.length*.64);
        const z=33-i+j*.45,A=[a.x,a.y,z],B=[b.x,b.y,z];
        const last=j===tail.length-1;
        volBar(A,B,d,last?.24:d*.82,D.basalt,{v:-.67});
        volStrand(move3(A,1,0,d*.95),move3(B,.51,0,d*.78),1.21,last?.09:.54,D.lava,c.L.sgHeat*.53-1.42);
        if(j===tail.length-2){
          volBar(interp3(A,B,.52),B,d*1.14,d,D.bone,{v:-.32});
          volStrand(move3(B,-2.14,0,d),move3(B,1.9,0,d),.72,.54,D.bone,.54);
        }
      }
    }
  }
  function furnaceHead(c) {
    const {at,p,L}=c,q=detail(at), hot=L.sgHeat, J=unit(p.jaw||0)*5, S=D.basalt;
    const t=G.ft;
    obsidianHorn(c,[[-11,-6,5],[-21,-11,6],[-28,-22,5],[-29,-32,2],[-24,-41,-2]],[6.68,6.4,4.51,2.56,.14]);
    obsidianHorn(c,[[11,-7,-5],[19,-13,-4],[23,-21,-7],[21,-30,-8],[17,-37,-11]],[5.87,5.43,4.21,2.49,.16]);
    furnaceLocks(c);
    // В прыжке языки огня вытягиваются по ветру за рогами.
    const wind=L.sgWind;
    const plume=wind?(x,y,z)=>at(x+(y+12)*wind*.8,y-(y+12)*wind*.45,z):at;
    const crown=L.sgBlaze,snarl=L.sgSnarl;
    for(let i=0;i<7;i++) {
      const u=i/6;
      flare(plume,-17+33*u,-12,-8,(18+sin(u*pi)*9)*(1+.16*hot+.43*crown+.26*snarl*(1-wind)),5,1.07+hot*.47,i*17);
    }
    q.dome(-1,-1,0,15,16,10,S,10,-.53);
    /* Сколы вдоль скул и нижней челюсти. */
    q.plate([[-14,-8],[-1,-13],[13,-11],[17,-3],[16,8],[9,16],[-6,13],[-14,4]],7,S,2.4);
    q.plate([[-14,-8],[-5,-12],[-4,4],[-8,10],[-14,4]],8,S,1.4);
    q.plate([[-5,-5],[16,-6],[15,1],[9,5],[-5,2]],9,D.black,1.3);
    q.plate([[-4,7],[15,5],[14,11+J],[8,14+J],[-2,11+J]],10,D.lava,2.1+.46*sin(t*9)+.25*J);
    for(let i=0;i<5;i++) {
      const x=-2+i*3.6;
      q.rod([x,7,12],[x+1,11+J,13],1.3,.73,S,-.47);
      if(i%2) q.rod([x+1,7,13],[x+1.4,9,13],.7,.3,D.lava,.84);
    }
    q.plate([[-5,9+J],[3,12+J],[14,10+J],[9,19+J],[3,21+J],[-4,16+J]],13,S,2.4);
    q.plate([[4,13+J],[13,11+J],[9,18+J],[5,21+J]],14,S,3.8);
    q.line([[1,12+J],[4,14+J],[3,17+J],[6,19+J]],15,D.lava,2.8);
    /* Челюсть раскрывается, видны свет зева и обе дуги клыков. */
    if(snarl>.12){
      q.plate([[-1,8],[14,7],[12,9+J],[4,11+J],[0,10]],15,D.lava,1.73+1.49*snarl);
      q.plate([[1,10],[12,9],[10,9+J],[4,10+J]],16,D.lava,3.54+.92*snarl);
      for(const x of [1,5,9,13]){
        q.plate([[x-1.6,6.8],[x+1.4,6.8],[x-.25,9.5+(x%3)*.65]],17,D.basalt,1.32);
        q.plate([[x-1.4,11+J],[x+.52,8.1+J],[x+1.4,11+J]],17,D.obsidian,1.84);
      }
    }
    q.rod([8,-4,12],[10,5,14],1.9,3.2,S,-.5);
    q.rod([-9,2,11],[1,4,13],3.2,1.5,S,-.33); q.rod([-8,2,13],[-2,10,14],2.2,.1,S);
    q.rod([16,1,13],[14,8,13],2.1,.2,S);
    for (const x of [2,13]) {
      const u=x===2?-1:1;
      q.rod([x-u*3,1,14],[x+u*4,-.54,14],1.82,1.32,D.lava,-.21);
      eye(c,x,-.2,16,x===2?6:4,3,hex('#fffac4'));
      q.rod([x-u*4,-2+snarl,16],[x+u*5,-5-snarl*2,15],2.4,3.3,D.obsidian,-.82);
      q.line([[x-u*3,-4],[x+u*4,-7],[x+u*7,-7]],18,D.lava,2.14);
    }
    q.line([[-11,-6],[-9,-1],[-12,2],[-9,6],[-10,9]],17,D.lava,2.5);
    q.rod([-14,-6,12],[-5,-10,14],2.65,1.95,D.bone,-.55);
    q.rod([-5,-10,14],[8,-8,15],2.14,2.63,D.bone,-.46);
    q.rod([8,-8,15],[15,-10,14],2.6,1.83,D.bone,-.61);
    for(const [u,v] of [[-12,-6.8],[-4,-9.6],[2,-8.6],[13,-9.2]])
      q.dome(u,v,16,1.12,1.18,1.26,D.bone,6,.46);
    q.plate([[3,-7],[8,-15],[12,-7],[8,-1]],17,D.obsidian,2);
    q.plate([[4,-6],[8,-13],[11,-6],[8,-2]],18,L.sgRime>.42?D.ice:D.lava,4);
    q.plate([[7,-6],[8,-10],[9,-6],[8,-4]],19,S,1.2);
    /* Шесть каменных рогов, основание каждого освещено изнутри. */
    for(const [x,y,dx,h,w] of [[-13,-5,-11,15,4.7],[-9,-10,-6,16,5.1],[-3,-11,-2,21,5],
      [4,-12,1,16,4.4],[10,-10,5,18,4.5],[14,-6,8,13,3.7]]) {
      const m=x+dx*.42;
      q.rod([x,y,9],[m,y-h*.51,7],w,w*.7,D.obsidian,-.65);
      q.rod([m,y-h*.49,7],[x+dx,y-h,3],w*.71,.23,crown?D.bone:D.obsidian,-.42);
      q.rod([x+1,y-1,15],[m+1,y-h*.57,13],1.1,.45,D.lava,-.72+hot*.5);
      if(crown)q.rod([m+1,y-h*.53,12],[x+dx,y-h,8],1.68,.37,D.lava,.17+hot*.49);
    }
    q.rod([-9,3,7],[-20,14,4],3.8,1,D.cinder,-.26);
    q.rod([-9,2,10],[-23,9,7],3.7,.3,S,-.5);
  }
  function fissure(A,B,width,seed,heat,ice=0) {
    const t=G.ft, dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1;
    let last=A;
    for(let i=1;i<=7;i++) {
      const u=i/7, d=(hash2(i,seed,91)-.5)*5*sin(u*pi);
      const q=move3(interp3(A,B,u),d*dy/L,-d*dx/L,0);
      const w=width*(.63+.35*sin(t*5+u*8+seed)+heat*.27);
      const m=ice>u*.64+.07?D.ice:D.lava;
      volStrand(last,q,w,w*.88,m,-1.7+.42*sin(t*5-u*6+seed)+heat*.8+ice*.79);
      if(i===2 || i===5) volStrand(q,move3(q,dy/L*4-dx/L,-dx/L*4-dy/L,0),w*.8,.15,m,-1.85+heat*.49+ice*.73);
      last=q;
    }
  }
  function volcanicArm(c,rows,seed) {
    const {k,L}=c, heat=L.sgHeat, ice=L.sgRime, near=seed<5, q=detail(id3);
    for(const [i,j] of [[2,3],[5,6],[7,8]]) sleeveBand(rows,i,j,D.obsidian,.19);
    const A=move3(rows[1].c,0,0,k*4.85),E=move3(rows[4].c,0,0,k*4),H=move3(rows[7].c,0,0,k*3.32);
    fissure(A,E,1.3,seed,heat,ice); fissure(E,H,1.2,seed+21,heat,ice);
    for(const i of [5,7]){
      volLine(rows[i].p,D.bone,3.69);
      volLine(rows[i+1].p,D.cinder,3.23);
    }
    if(!near)return;
    /* Набранный слоями наплечник. Грани меняют направление вместе
       с локтем, кайма повёрнута наружу. */
    const dy=(E[0]-A[0])*.13, Z=move3(A,-3,1,k*2.83);
    q.dome(...A,6.35*k,5.85*k,3.23*k,D.basalt,8,-.52);
    q.dome(...Z,5.1*k,4.57*k,2.46*k,D.obsidian,8,-.6);
    for(const [x,h] of [[-8,16],[-3,21],[4,16]]) {
      const U=move3(A,x,-4,4), V=move3(A,x-8+dy,-h,2);
      volStrand(U,V,4.34,.2,D.obsidian,-.24);
      volStrand(move3(U,1,0,5),move3(interp3(U,V,.78),1,0,4),.84,.12,D.lava,-.8);
    }
    const at=(x,y,z=0)=>move3(Z,x,y+dy*x*.092,z),d=detail(at);
    for(const side of [-1,1]){
      d.rod([0,10,5],[side*10.36,5.1,4],1.7,1.28,D.bone,-.42);
      d.rod([side*10.36,5.1,4],[side*11,-2.5,4],1.8,.72,D.obsidian,.31);
      d.dome(side*8,-2,5,1.87,1.85,1.58,D.bone,6,-.25);
      d.rod([side*10,-3,4],[side*4,-8,3.8],1.28,.72,D.bone,-.23);
    }
    const Q=move3(Z,0,0,k*2.57);
    if(ice>.02){
      fissure(move3(Q,-6,-5,0),move3(Q,5,5,0),1.19,seed+20,heat,ice);
      fissure(move3(Q,2,0,0),move3(Q,-1,8,0),.88,seed+17,heat,ice);
    }
    d.plate([[0,-8],[4,-1],[0,6],[-4,-1]],7,ice>.47?D.ice:D.lava,3.9);
    d.plate([[0,-5],[2,-1],[0,3],[-1.95,-1]],8,D.obsidian,1.5);
    /* Три пластины сидят на самом предплечье. Край каждой
       перекрывает следующую, тон и дуга меняются при сгибе. */
    const ring=(r,f)=>({c:r.c,p:r.p.map((P,i)=>interp3(r.c,P,f,i===2?2.36:.49))});
    for(let i=4;i<7;i++){
      const a=ring(rows[i],1.29),b=ring(rows[i+1],1.12);
      const rim={c:a.c,p:a.p.map((P,j)=>interp3(P,b.p[j],.23,.86))};
      volHide([a,rim,b],D.obsidian,{open:true,two:-.81,tone:(u,j)=>[-1.42,.09,-.45][u]+.19*j});
      volLine(a.p,i===4?D.bone:D.black,i===4?3.8:1.75);
      volLine(rim.p,i===4||i===6?D.bone:D.basalt,i===4?3.45:3.13);
      const m=move3(rim.p[2],0,0,.54),v=move3(b.p[2],0,0,.6);
      volStrand(m,v,1.15,.42,ice>.56?D.ice:D.lava,-1.62+.42*heat);
      for(const j of [1,3])q.dome(...move3(rim.p[j],0,0,.84),1.2,1.27,1,D.bone,6,-.41);
    }
  }
  /* Пяту и три расколотых пальца замыкаем одной подошвой.
     Поворот каждой ступни берём от её собственной опоры. */
  function furnaceFoot(c,l,z,v){
    const {R,k,L}=c,E=R.J(l.e),a=(R.rot-l.pitch*42)*RAD;
    const at=(x,y,d=0)=>[E[0]+(x*cos(a)-y*sin(a))*k,E[1]+(x*sin(a)+y*cos(a))*k,z+d*k];
    volSlab([at(-4,1),at(-3.55,-2.23),at(-1.31,-3.04),at(2,-2.06),at(4.5,-.3),
      at(6,1),at(6,2.77),at(-4,2.77)],z,3.54*k,1.5*k,D.obsidian,{v:v-.31,seed:19});
    volStrand(at(-4,2.82,3.42),at(5.77,2.77,3.42),1.02,1.33,D.black,v);
    for(let i=0;i<3;i++){
      const x=1.6+i*1.71,h=i*.37;
      volSlab([at(x,-.48+h),at(x+1.6,.01+h),at(x+2,2.35),at(x+.1,2.73)],
        z+(4.2-i*.43)*k,k*.77,k*.41,D.basalt,{v:v+.1,seed:11+i});
      volStrand(at(x+.1,.44+h,5-i*.43),at(x+.18,2,5-i*.43),.64,.35,D.lava,v+L.sgHeat*.56-1);
    }
    volStrand(at(-3.26,-1.23,3.62),at(-.63,-.43,4.42),.72,1.2,D.cinder,v);
    volStrand(at(-.63,-.43,4.42),at(-1.4,2.04,4.27),1.11,.61,D.lava,v-1.7);
  }
  function furnaceBelt(c){
    const {B}=c;
    collar(c,.1,[7.1,7,8.32],.112,D.obsidian,.58);
    for(const t of [-.007,.215])collar(c,t,[7.6,7.4,8.8],.026,D.bone,.34);
    for(let i=0;i<9;i++){
      const a=pi*(i+.33)/9;
      const A=move3(B(.1,8.84*cos(a),10.02*sin(a)),0,0,1.2);
      volume(id3,...A,1.84,1.78,1.4,D.bone,6,-.61);
    }
    const O=move3(B(.11,7.12,5.69),0,0,3.9);
    const q=detail((x,y,z)=>move3(O,x,y,z));
    q.rim(0,0,0,7,6,2.07,D.bone,-.22);
    q.dome(0,0,0,6.51,5.7,2.4,D.black,9);
    q.plate([[-4,0],[0,-4],[4.4,0],[0,4]],3,D.lava,3.77);
    q.plate([[-2,0],[0,-2],[2,0],[0,2]],4,D.obsidian,2);
  }
  function furnaceSkirt(c){
    const rows=volKilt(c,D.basalt,{t:.04,r:[6.5,6.6,8.2],len:6.5,long:2.1,rag:2.81,seed:95,fold:1.04});
    for(let i=0;i<18;i+=2){
      const A=move3(rows[0][i],0,-.8,1.53), B=move3(rows[0][i+2],0,-.8,1.53);
      const C=move3(rows[3][i+2],0,.6,1.53), D0=move3(rows[3][i],0,.6,1.53);
      const edge=move3(rows[4][i+1],0,-.66,1.66), top=interp3(A,B,.47,1.61);
      volPoly([A,top,edge,D0],D.obsidian,1.4+i%6*.3);
      volPoly([top,B,C,edge],D.basalt,2.56+i%6*.39);
      volLine([D0,edge,C],i%4?D.cinder:D.bone,2.6);
      if(i%4){
        volStrand(interp3(top,edge,.24,1.24),interp3(top,edge,.83,1.24),.83,.24,D.lava,-1.76);
        volume(id3,...interp3(top,edge,.25,1.86),1.24,1.24,.92,D.bone,6,-.24);
      }
    }
    furnaceBelt(c);
  }

  /* Мантия висит на двух опорах. Возле тела она огибает бедро,
     свободный край тянется за плечом по цепочке ткани. В рывке
     фалды расходятся веером, не складываясь в узкий жгут у шеи. */
  function furnaceMantle(c){
    if(!c.sim?.cape)return;
    const {R,L,HIP,Y}=c,heat=L.sgHeat,t=G.ft;
    const links=hangFrom(c.sim.cape,R.neck),n=links.length-1,rows=[];
    const [x0,y0]=R.neck,wind=unit((x0-links[n].x)/70);
    const folds=[0,1.8,-1.25,1.33];
    for(let i=0;i<=n+1;i++){
      const j=Math.min(i,n),u=j/n,row=[],A=links[j];
      const front=lerp(x0-7,HIP[0]-10,u)+(A.x-x0)*.19*u;
      const back=Math.min(front-12-19*u,A.x-16-11*u);
      const low=lerp(y0,Y-9-13*wind,u);
      const high=Math.min(Y-11,lerp(A.y,y0+u*42,.31)+u*4);
      for(let f=0;f<=12;f++){
        const a=f/12,fold=folds[f%4],wave=sin(t*3+f*.79-j*.86)*u;
        const rag=i>n?(2+8*hash2(f,44,918))*(.92+.11*wave):0;
        const x=lerp(front,back,a)+wave*1.83-rag*(wind*.61+a*.27);
        const y=lerp(low,high,a)+wave*2.36+rag*(1-.39*wind)+fold*u*.42;
        row.push([x,Math.min(Y-.7,y),14.7*cos(a*1.81)+fold*(1.15+u)]);
      }
      rows.push(row);
    }
    for(let f=0;f<12;f++)for(let j=0;j<=n;j++){
      const A=rows[j][f],B=rows[j][f+1],C=rows[j+1][f+1],D0=rows[j+1][f];
      const v=2.3+1.04*cos(f*.17)+[-.85,.56,-.63,.88][f%4];
      volPoly([A,B,C,D0],j===n?D.black:D.coal,v-(j<2?.92:0));
      if(f===0||f===11){
        const P=interp3(A,B,.52,.46),Q=interp3(D0,C,.52,.53);
        volPoly(f?[P,B,C,Q]:[A,P,Q,D0],j===n?D.cinder:D.bone,f?2.12:2.86);
      }
      if(j===n){
        const A0=interp3(A,D0,.85,.85),B0=interp3(B,C,.85,.85);
        volStrand(A0,B0,.79,1.12,D.lava,heat*.78-2.28+.67*sin(t*6+f));
        if(L.sgBlaze&&!(f%3))flare(id3,...A0,10,1.62,heat,f);
      }
    }
    /* Золотая тесьма следует за сдвигом складок. */
    for(let i=0;i<12;i++){
      const A=rows[n-1][i],B=rows[n-1][i+1],C=rows[n][i+1],D0=rows[n][i];
      const P=interp3(A,D0,.27,.68),Q=interp3(B,C,.27,.68);
      volPoly([P,Q,interp3(B,C,.53,.76),interp3(A,D0,.53,.76)],D.bone,2.74+(i%2?.4:-.46));
      if(i%2===0)volume(id3,...interp3(P,Q,.5,.5),1.1,1.2,.92,D.bone,6,.35);
    }
  }
  function furnaceBody(c) {
    const {B,k,arm1,arm2,leg1,leg2,L}=c,heat=L.sgHeat, t=G.ft;
    const ice=L.sgRime;
    furnaceMantle(c);
    furnaceSkirt(c);
    const center=B(.73,6.6,7.3);
    const q=detail((x,y,z=0)=>move3(center,x,y,z));
    q.dome(0,0,0,5.3*k,6*k,3.1*k,D.black,10);
    for(let j=0;j<4;j++) {
      const f=1-j*.12;
      q.rod([-4*k,(-4+j*2.7)*k,k],[.6*k,(-2+j*2.3)*k,k*2.4],2.1*f,1.72*f,D.cinder,-.4);
      q.rod([.6*k,(-2+j*2.3)*k,k*2.4],[4*k,(-4+j*2.7)*k,k],1.7*f,2.1*f,D.cinder,-.32);
    }
    q.plate([[-6,0],[1,-10],[7,0],[1,10]],k*3.8,ice>.35?D.ice:D.lava,2.6+sin(t*5)*.8+heat);
    q.plate([[-3,0],[1,-6],[4,0],[1,6]],k*3.9,ice>.19?D.ice:D.lava,4.5+sin(t*5)*.5);
    q.line([[1,-4],[2,0],[0,2],[1,5]],k*4,D.basalt,1);
    /* Движение рук меняет стык плит, под ним не рвётся кожа. */
    volcanicArm(c,arm2,9); volcanicArm(c,arm1,3);
    for(const [i,a] of [leg1,leg2].entries()) {
      sleeveBand(a,4,5,D.cinder,.15);
      const A=move3(a[3].c,0,0,4.2*k),B=move3(a[6].c,0,0,3.7*k);
      fissure(A,B,1.41,4+i*12,heat,ice);
      sleeveBand(a,5,6,D.obsidian,.19);
      volLine(a[6].p,D.bone,3.5);
      /* Латная чашка прижата к колену, снизу видна раскалённая щель. */
      const knee=move3(a[4].p[2],0,0,1.4);
      const rim=[[-7,-1],[-3,-6],[5,-5],[8,0],[4,6],[-4,4]].map(([x,y])=>move3(knee,x,y,0));
      volSlab(rim,knee[2],3.7,1.72,D.obsidian,{v:-.51-i*.69,seed:12,jit:.34});
      const side=move3(knee,5,0,4.1);
      volStrand(move3(knee,-5,-2,4.2),side,1.23,.57,D.bone,-.66-i*.59);
      volStrand(move3(knee,-3,1,4.2),move3(side,-2,2,0),.78,.41,ice>.39?D.ice:D.lava,-1.35-i*.54);
    }
    if(ice>.02){
      for(let i=0;i<8;i++){
        const a=TAU*i/8+t*.13;
        const A=move3(center,0,0,k*4.1),B=move3(A,cos(a)*17*ice,sin(a)*19*ice,0);
        fissure(A,B,.76+ice*.64,52+i,.84,1);
      }
    }
    c.warm=[center[0],center[1],23+8*heat,.44,hex(ice>.32?'#69bfff':'#ff5418'),center[2]+6];
    c.b.sgCore=center;
  }
  /* Дол и оба лезвия сходятся в одну точку. Эту же длину берут
     шарниры кистей, проводка следа, искры и блик предупреждения. */
  const flameLength=112;
  function fireSword(c,H,wa,wl,z) {
    const basis=toolSpace(H,wa,wl,z), depth=(c.R.W.len-14)/(flameLength-14);
    const at=(u,v,d)=>basis(u<=14?u:14+(u-14)*depth,v,d);
    const q=detail(at),h=c.L.sgHeat,t=G.ft;
    const end=flameLength, shine=cos(wa-.42), side=clamp(4*cos(wa),-1,1);
    const frost=c.L.sgIceLine;
    /* Огонь с дальней кромки. Ближняя грань остаётся видна даже
       в верхней точке дуги и когда Сурт получает вторую корону. */
    for(let i=0;i<13;i++) {
      const u=27+i*5.6,v=(-7.4+(u-24)*.046)*side;
      if(u<frost)continue;
      const s=.57+.28*sin(t*6+i*8.6)+h*.4+c.L.sgBlaze*.08;
      flare(id3,...at(u,v,-3),(7+hash2(i,8,44)*10)*s,1.3+s*.94,.75+h*.37,i*4);
    }
    /* Обмотка уходит под обе ладони. Между мизинцем второй руки
       и яблоком оставлено место для перехвата. */
    volBar(at(-30,0),at(16,0),3.12,3.54,D.black);
    for(let i=-27;i<=9;i+=4) q.rod([i,-2.8,2],[i+3,2.8,2],1.16,.83,D.bone,-.94);
    for(const u of [-27,9])volBar(at(u-1,0,1),at(u+1,0,1),4.4,4.4,D.brass);
    q.dome(-32,0,1,6.6,6,4,D.bone,8,-.4);
    q.dome(-32,0,4,4.92,4.4,2.7,D.obsidian,8);
    q.plate([[-36,0],[-32,-2.8],[-29,0],[-32,2.8]],7,D.lava,3.6+h*.5);
    /* Толщина уменьшается к острию. Светлый скос меняет сторону
       при повороте, между огнём и сталью остаётся тёмная полоска. */
    const rows=[[12,6,3],[23,8,4],[33,7.4,3.8],[92,5.3,3.2],[end,0,.4]];
    for(const f of [-1,1]){
      const section=([u,w,d])=>[at(u,0,d),at(u,w*.58*f,d+.86),
        at(u,w*.69*f,d),at(u,w*f,1.4),at(u,(w+(w?1:0))*f,0)];
      const strips=rows.map(section);
      const light=.5-.5*f*shine;
      const tones=[1.54+light,3+light,3.63+light*1.52,1.12];
      for(let j=0;j<strips.length-1;j++){
        const a=strips[j],b=strips[j+1];
        for(let i=0;i<4;i++){
          const m=[D.obsidian,D.cinder,D.fur,D.black][i],v=tones[i];
          volTri(a[i],a[i+1],b[i+1],m,v,v+.42,v+.26);
          volTri(a[i],b[i+1],b[i],m,v,v+.26,v-.22);
        }
      }
      q.plate([[21,0],[29,2.2*f],[87,1.35*f],[end,0]],6,D.lava,2.8+h*.52);
      q.line([[24,5*f],[33,4*f],[91,3*f],[end,0]],6,D.lava,3.2+light+h*.42);
      /* Крестовина повторяет изгиб рогов. */
      q.rod([14,0,6],[12,14*f,6],5,3.46,D.bone,-.43);
      q.rod([12,13*f,6],[16,19*f,6],3.64,2.4,D.brass,.07);
      q.rod([16,19*f,6],[24,22*f,6],2.42,.27,D.bone,.12);
      q.rod([12,5*f,11],[11,14*f,10],1.4,.74,D.black,-.6);
      q.rod([11,14*f,10],[17,20*f,9],.77,.57,D.lava,-.27);
      q.rod([16,4*f,9],[22,9*f,8],2.48,1.91,D.obsidian,.03);
      q.rod([22,9*f,8],[33,4*f,7],1.94,.27,D.brass,-.1);
      q.dome(12,13*f,11,2.13,2.26,1.57,D.bone,7,.28);
    }
    /* Четыре накладки на перчатке вращаются вместе с хватом. */
    const {R,k,L}=c,back=cos(wa)*(H[1]-R.E1[1])-sin(wa)*(H[0]-R.E1[0])<0?-1:1;
    const glove=detail(toolSpace(H,wa,1,z));
    const palm=k*L.palm;
    for(let j=0;j<4;j++){
      const x=(j-1.5)*1.42*palm;
      glove.rod([x,.76*back,2.78*palm],[x,1.87*back*palm,2.41*palm],1.77,1.47,D.obsidian,-.53);
      glove.dome(x,1.24*back*palm,2.96*palm,1.39,1.22,1.05,D.bone,6,-.41);
    }
    q.dome(15,0,8,7.6,7.3,4,D.brass,8,-.44);
    q.plate([[9,0],[15,-6],[24,0],[15,6]],12,D.black,1.1);
    q.plate([[11,0],[15,-4.4],[21,0],[15,4.4]],13,D.lava,3.8+h*.6);
    q.line([[14,-2],[17,0],[14,2]],14,D.black,1);
    /* Раскалённые знаки внутри дола, волна жара идёт от гарды. */
    q.line([[21,0],[96,0],[end,0]],7,D.lava,4.55+h*.4);
    for(const [i,u] of [38,52,66,80].entries()){
      const glow=.8*sin(i*1.7-t*5)+h*.5;
      q.plate([[u-6,0],[u,-3.6],[u+6,0],[u,3.6]],8,D.black,1);
      const rune=u<frost?D.ice:D.lava;
      q.line([[u-4,0],[u,-2.6],[u+4,0],[u,2.6],[u-4,0]],9,rune,3.9+glow);
      if(i%2===0)q.line([[u,-2],[u,2]],9,rune,4.45+glow);
    }
    /* Зимний клык гасит огонь от гарды к острию. Линия кристаллов
       отступает вслед за оттаивающей сталью, жар снова виден в доле. */
    if(frost>24){
      for(const f of [-1,1]){
        q.line([[24,5*f],[frost,(6.4-frost*.04)*f]],10,D.ice,4.65);
        for(let x=28;x<frost-2;x+=14){
          const d=f*(7.8-.036*x),r=step(0,11,frost-x);
          q.plate([[x-4,d*.66],[x-3*r,d*(1.12+r)],[x+3,d*.7]],10,D.ice,3.76);
          q.line([[x-3*r,d*(1.12+r)],[x,d*.75],[x+2,d*.4]],11,D.ice,5);
          q.line([[x-2,d*.7],[x+1,d*.4],[x-2,d*.12]],11,D.ice,3.45);
        }
      }
      q.plate([[11,0],[15,-4.4],[21,0],[15,4.4]],14,D.ice,4.46);
    }
  }
  WEAPON.sgFlame={len:flameLength,hw:8.2}; GRIP.sgFlame=[-20,-13,-17]; TRAIL.sgFlame=[[255,245,166],[244,75,26]];
  /* При ракурсе в глубину меняется проекция клинка. Рукоять
     между ладонями остаётся в плоскости корпуса. История следа
     хранит масштаб каждого кадра относительно полной длины. */
  function furnaceRig(b,X,Y,p,L,sim){
    const scale=p.wl??1;
    Y+=p.sgTuck||0;
    if(p.smear){
      L={...L,mesh:{...L.mesh,mid:furnaceArc}};
      p={...p,sgArc:p.smear,smear:null};
    }
    if(scale>=1)return drawBulk(b,X,Y,p,L,sim);
    const arm9={...WEAPON.sgFlame,len:flameLength*scale};
    const m=drawBulk(b,X,Y,{...p,arm9,wl:1},L,sim);
    m.wl=scale;
    return m;
  }
  function furnaceArc({b,p,R}){
    /* ribbon по умолчанию рисует свечение за остриём на 4%.
       Здесь кромка следа сама обозначает зону удара. */
    const {H1,wa,W}=R;
    ribbon(b,p.sgArc,H1[0]+.5,H1[1]+.5,wa,flameLength/1.04,W.len/flameLength);
  }
  bulk('sgSurt',{draw:furnaceRig,k:2.41,w:9.1,headY:11,headX:4,weapon:'sgFlame',cape:trio(coal,1),palm:1.18,
    hang:{rest:[49,40,33,26,19,12,8],k:[.22,.19,.16,.13,.115,.095,.08],
      air:.32,blow:.24,hi:1.04,bend:.47},
    tails:[[-10,4,2.41],[1,14,1.42],[11,12,1.47]].map(([x,y,len],i)=>({
      at:'head',x,y,len,rest:i===0?[21,29,34,41]:[8-i*6,7-i*8,6-i*7,8-i*8],air:.3,
      k:[.3,.25,.19,.16],blow:.19,lo:-.52,hi:1.17})),
    bone:{hip:14.5,spine:14.4,up:7.9,fore:8.45,thigh:8.22,shin:8.1}},{
    skin:D.basalt,neckM:D.cinder,gap:5.4,headS:1.04,hipZ:4.7,seed:117,
    hand:D.obsidian,foot:furnaceFoot,armZ:10.4,sw:8.7,handZ:8.25,headZ:8.34,
    body:[[-.34,4,4,5.3],[-.12,5.8,5.8,7.4],[.16,6.4,6.2,7.8],[.45,6.8,7,8],
      [.67,8,8,9.3],[.91,8.6,9,10.6],[1.16,5.2,9.7,9],[1.32,2.2,7.1,6],[1.4,0,6.2,4.1]],
    head:furnaceHead,dress:furnaceBody,tool:fireSword
  });
  /* У кладки не бьёт сквозь ворота. Сгибает руку, поворачивает грань
     в глубину, остриё приходит на линию жара на полу. */
  function furnaceWall(p){
    if(this.x<ARENA.x0||this.x>ARENA.x1)return;
    const l=this.x-ARENA.x0-3,h=ARENA.x1-this.x-3;
    if(Math.min(l,h)>176)return;
    const {H1:[x,y],wa,W,wl,cx,cy,k}=rigOf(0,0,p,this.L);
    const len=W.len*wl,end=x+len*cos(wa),edge=this.face<0?clamp(end,-h,l):clamp(end,-l,h);
    const over=end-edge;
    if(!over)return;
    /* Шаг назад оставляет место второй ладони даже у самих ворот.
       При заносе сзади заводит остриё вверх, не в стену. */
    const back=over<0, guard=!back&&sin(wa)<0;
    const shift=back?0:Math.min(28,over*.27);
    p.hx-=shift/k;
    p.ax=(x-over*(back?.43:guard?.21:.39)-cx+shift)/k;
    p.ay=(Math.min(y-over*(back?.27:guard?.12:.29),-18)-cy)/k;
    const {H1:[u,v]}=rigOf(0,0,p,this.L);
    const dx=edge-u,dy=y+len*sin(wa)-v;
    const ceiling=18-V.gy-(G.cam.h||0)-this.y-v-(p.sgTuck||0);
    const arc=Math.sqrt(Math.max(0,len*len-dx*dx));
    const rise=back?step(.14,.81,over/-76):guard?step(0,.29,-sin(wa)):0;
    const fall=lerp(dy,Math.max(ceiling,-arc),rise);
    p.wa=Math.atan2(fall,dx)/RAD;
    p.wl=clamp(Math.hypot(dx,fall)/W.len,.29,1);
  }
  /* В полёте собирает ноги под собой и заносит лезвие в глубину.
     К приземлению возвращается полный вынос меча. */
  function furnaceLift(e,p,L){
    let floor=V.gy+(G.cam.h||0)+e.y;
    const upstroke=e.action==='leap'&&p.two>.1;
    if(floor>204&&!upstroke)return;
    /* На небольшом экране опускаем обе ступни вместе с тазом.
       В момент отрыва и посадки проекция снова совпадает с опорой. */
    const lift=unit(-(e.lift||0)/59);
    p.sgTuck=lift*clamp(115-floor,0,32);
    floor+=p.sgTuck;
    const tuck=lift*unit((158-floor)/84);
    if(tuck>0){
      p.hy+=10.5*tuck;p.sy+=1.8*tuck;p.ln+=7*tuck;
      p.ax+=2*tuck;p.nod+=12*tuck;
    }
    // На низком экране уходим в присед перед толчком. В полёте
    // разводим ноги и наклоняемся над коленом. Оставляем место рогам.
    if(e.action==='leap'&&floor<174){
      const rise=e.state==='wind'?step(.31,.77,e.anim):1-step(.16,.27,e.anim);
      const room=56+rise*(1-lift)*12;
      const dip=unit((room-floor-rigOf(0,0,p,L).gc[1])/34);
      if(dip){
        p.ln+=5*dip;p.nod-=10*dip;
        p.sy+=1.4*dip;
        p.f1x-=6*dip*lift;p.f2x+=2*dip*lift;
        const bend=clamp((room-floor-rigOf(0,0,p,L).gc[1])/L.k,0,14);
        p.hy+=bend;
        p.f1y+=bend*.36*lift;p.f2y+=bend*1.14*lift;
      }
    }
    if(upstroke){
      p.wa+=30*step(204,109,floor)*step(.3,.87,p.two)*step(39,87,-p.wa);
      p.bx+=8*p.two;
    }
    const {H1,wa,W,k}=rigOf(0,0,p,L),up=-W.len*sin(wa);
    const high=up-(floor+H1[1]-(upstroke?14:12));
    if(high>0&&up>0)p.ay+=Math.min(25,high*.34)/k;
    /* Локоть дальней руки должен дотягиваться до своего места
       на рукояти. Ведущая кисть при этом подаётся навстречу. */
    if(upstroke&&p.two>.92){
      const {H1,S2,cx,cy}=rigOf(0,0,p,L);
      const grip=GRIP.sgFlame[2];
      const u=H1[0]+grip*cos(wa)-S2[0],v=H1[1]+grip*sin(wa)-S2[1];
      const span=(L.bone.up+L.bone.fore)*k*.975;
      const pull=unit(1-span/(Math.hypot(u,v)||1))*step(.92,1,p.two);
      if(pull){
        p.ax=(H1[0]-u*pull-cx)/k;
        p.ay=(H1[1]-v*pull-cy)/k;
      }
    }
    if(up>0){
      const wrist=rigOf(0,0,p,L).H1[1]-H1[1];
      p.wl=clamp(1-(high-wrist)/up,.48,1);
    }
  }
  function furnaceTemper(e,r,s,p,ice,end){
    const L=r.a.L,t=e.duelT-e.feltAt;
    /* За один ледяной залп не запускаем заново каждую фазу крика. */
    if(ice>0&&end>(r.rimeEnd||0)&&(r.icedAt==null||r.time-r.icedAt>.64))
      r.icedAt=r.time;
    r.rimeEnd=end;
    const age=r.icedAt==null?Infinity:r.time-r.icedAt;
    L.sgIceLine=ice*step(0,.12,age)*103;
    L.sgSnarl=0;
    if(e.dead||s.die||e.state==='change')return;
    const broken=e.feeling==='break',parry=e.feeling==='parried';
    if((broken||parry)&&t>=0&&t<.42){
      const q=step(0,.067,t)*(1-step(.13,.42,t));
      p.nod+=q*(broken?14:-13);p.hdx-=q*2;
      p.face=t<.17?'pain,0,0':broken?'dim,0,1':'mad,0,0';
      p.jaw=lerp(p.jaw,.71,q);
      return;
    }
    if(e.state==='kneel')return;
    const frost=e.duelT-e.quenchedAt;
    if(e.state==='hurt'&&frost>=0&&frost<1.12){
      /* Тянется к потухшему жерлу. Лёд стягивает пальцы,
         Сурт рывком прижимает кулак к груди и разбивает корку. */
      const hold=1-step(.72,1.12,frost),pull=step(.24,.43,frost)*hold;
      const snap=step(.64,.74,frost)*(1-step(.76,1.09,frost));
      p.bx=lerp(p.bx,19,hold)-9*pull+6*snap;
      p.by=lerp(p.by,6,hold)-7*pull-6*snap;
      p.op2=unit(lerp(p.op2,1,hold)-pull+snap);
      p.tw-=hold*.83;p.nod+=hold*24-39*snap;
      p.ax-=hold*18;p.wa-=hold*121;p.jaw=lerp(p.jaw,.16+.8*snap,hold);
      p.face=frost<.27?'wow,1,1':frost<.71?'pain,1,1':'fury,0,0';
      furnaceLift(e,p,L);
      L.sgSnarl=snap;
      return;
    }
    if(age>=0&&age<.73){
      /* Взгляд на погасший меч, затем рывок подбородка и рёв.
         В прыжке оставляем просвет над короной, ведущая рука
         и обе кисти в двуручном хвате не меняют траекторию. */
      const stare=step(0,.074,age)*(1-step(.14,.26,age));
      const roar=step(.14,.29,age)*(1-step(.37,.73,age));
      const room=s.act==='leap'&&(s.w||s.hit)?.23:1;
      p.nod+=room*(16*stare-24*roar);p.hdx+=room*(stare-2.5*roar);
      p.jaw=lerp(p.jaw,.06,stare);p.jaw=lerp(p.jaw,1,roar);
      p.face=age<.065?'pain,0,0':age<.188?'keen,1,1':'fury,0,0';
      L.sgSnarl=roar;
      if(e.state==='move'||e.state==='hurt'){
        p.bx+=4*stare+6*roar;p.by-=5*stare+9*roar;
        p.op2=lerp(p.op2,0,stare);p.op2=lerp(p.op2,.84,roar);
      }
    }else if(t>=0&&t<.52&&!s.w){
      const q=step(0,.095,t)*(1-step(.22,.52,t));
      if(e.feeling==='hit'){
        p.face='keen,0,0';p.nod-=13*q;p.jaw=lerp(p.jaw,.26,q);
      }else if(e.feeling==='block'){
        /* Отдача щита, стиснутые зубы, короткий оскал. */
        const recoil=q*(1-step(.09,.24,t));
        p.nod+=10*q-21*recoil;p.hdx-=2*recoil;
        p.jaw=lerp(p.jaw,.83-.72*recoil,q);
        L.sgSnarl=q-recoil;p.face='mad,0,0';
      }else if(e.feeling==='miss'){
        const look=(P.x-e.x)*r.face<0?-1:1;
        p.nod+=15*q;p.hdx+=look*2.7*q;
        p.jaw=lerp(p.jaw,.42,q);
        p.face='doubt,'+look+',1';
      }else if(e.feeling==='wound'){
        p.face='pain,0,0';p.nod-=11*q;p.hdx-=2*q;
      }
    }
  }
  const F0={hy:1,ln:1.4,hdx:1.2,ax:12,ay:11,wa:-33,bx:5,by:14,tw:.14,f1x:-6,f2x:6,nod:7,op2:.37};
  lords.surt={
    look:'sgSurt',glow:'#ff7827',size:[384,292,190,232],
    idle:idle('sgFIdle',F0,{hy:.23,ln:1.05,ax:12.4,ay:10.4,by:13,nod:3,wa:-37},{ln:1.98,hy:1.25,wa:-32,nod:9},3.68),
    swing:[keyframes('sgFCut',F0,[
      [0,{}],[.31,{hx:-2,hy:3,ln:2,ax:1,ay:7,wa:-90,tw:-.34,bx:13,by:8,nod:2,f1x:-8}],
      [.71,{hx:-5,hy:1,ln:-4,tw:-1,ax:-11,ay:-7,wa:-164,nod:1,bx:14,by:5,f1x:-9,f2x:6,jaw:.3}],
      [.94,{hx:-6,hy:1.4,ln:-5.5,tw:-1,ax:-12,ay:-9,wa:-188,nod:4,bx:14,by:4,op2:.84,f1x:-9,f2x:8,f2y:-5,jaw:.55}],
      [1.09,{hx:.9,hy:3,ln:4,tw:.78,ax:3,ay:8,wa:24,nod:13,bx:-5,by:6,f1x:-6,f2x:10,jaw:.9}],
      [1.38,{hx:1,hy:5,ln:5,tw:.9,ax:2.1,ay:10,wa:19,nod:19,bx:-4,by:9,f1x:-6,f2x:10,jaw:.46}],
      [1.74,{hx:1,hy:4,ln:4.2,tw:.6,ax:3.5,ay:12,wa:16,nod:11,f2x:9}],
      [2.28,{}]
    ]),.94,1.09,1.44],
    shot:[keyframes('sgFStrike',F0,[
      [0,{}],[.31,{hx:-2,hy:3,ln:2,ax:-7,ay:6,wa:-106,tw:-.85,bx:14,by:2,nod:3,f1x:-7}],
      [.69,{hx:-1.6,hy:1,ln:-1.6,tw:-1,ax:-8,ay:-1,wa:-156,bx:20,by:-8,bb:-1,op2:.09,nod:-9,f1x:-8}],
      [.82,{hx:2,hy:7,ln:8,tw:-1,ax:-10,ay:2,wa:-159,bx:3,by:15,op2:.02,nod:19,f1x:-9,f2x:12,jaw:.94}],
      [1.12,{hx:3,hy:6,ln:8,tw:-1,ax:-11,ay:6,wa:-141,bx:12,by:13,op2:1,nod:15,f1x:-8,f2x:12,jaw:.48}],
      [1.52,{hx:0,hy:4,ln:4,tw:-.5,ax:4,ay:2,wa:-83,bx:12,by:8,nod:8,f2x:8}],
      [1.94,{}]
    ]),.69,.82,1.12],
    rush:[keyframes('sgFDrive',F0,[
      [0,{}],[.32,{hx:-3,hy:3,ln:2,ax:1,ay:8,wa:-16,tw:-.55,bx:13,by:4,nod:3,f1x:-9}],
      [.64,{hx:-5,hy:5,ln:4,tw:-1,ax:-5,ay:7,wa:1,nod:7,bx:14,by:3,op2:.84,f1x:-9,f2x:8,f2y:-2}],
      [.79,{hx:.1,hy:4,ln:4,tw:.97,ax:2.18,ay:6,wa:12.7,nod:10,bx:-9,by:3,f1x:-10,f1y:-4,f2x:11,jaw:.78}],
      [1.08,{hx:.1,hy:5,ln:5,tw:1,ax:2.1,ay:9,wa:19,nod:14,bx:-6,by:8,f1x:-8,f2x:11,jaw:.62}],
      [1.76,{}]
    ]),.64,.79,1.08],
    cast:[keyframes('sgFCast',F0,[
      [0,{}],[.43,{hx:-1,ln:1,ax:1,ay:8,wa:-96,tw:-.42,nod:-5,bx:14,by:8,f1x:-7}],
      [.72,{hx:-2,ln:-1,ax:-10,ay:5,wa:-108,tw:-.71,nod:-13,bx:17,by:2,f1x:-7,op2:.35}],
      [.91,{hx:-2,hy:0,ln:-3,ax:-13,ay:3,wa:-101,tw:-.95,nod:-18,bx:16,by:-6,f1x:-7,op2:.24}],
      [1.08,{hx:3,ln:4,ax:-10,ay:8,wa:-113,tw:-1,nod:1,bx:20,by:0,op2:1,f2x:8,jaw:.85}],
      [1.43,{hx:4,hy:2,ln:5,ax:-8,ay:12,wa:-122,tw:-1,nod:8,bx:19,by:5,op2:1,f2x:9,jaw:.7}],
      [1.75,{hx:2,hy:3,ln:3,ax:4,ay:14,wa:-83,tw:-.41,nod:5,bx:15,by:9,op2:.81,f2x:8}],
      [2.04,{}]
    ]),.91,1.08,1.43],
    leap:[keyframes('sgFSplit',F0,[
      [0,{}],[.33,{hx:-2,hy:5,ln:4,ax:13,ay:6,wa:-49,tw:.34,nod:12,two:1}],
      [.67,{hx:1,hy:-1,ln:-3,ax:16,ay:3,wa:-66,tw:.78,hdx:-1,nod:-2,f2y:-6,two:1}],
      [.94,{hx:0,hy:-1,ln:-6,ax:15,ay:-1,wa:-89,nod:5,hdx:-2,tw:.84,f1x:-8,f2x:10,f2y:-4,two:1,jaw:.7}],
      [.997,{hx:1,hy:0,ln:-3,ax:15.5,ay:5,wa:-94,nod:9,hdx:-2,tw:.92,f1x:-9,f2x:11,f1y:-4,f2y:-5,two:1,jaw:.83}],
      [1.08,{hx:2.53,hy:4,ln:5,tw:.92,ax:6.25,ay:8,wa:24,nod:14,f1x:-6,f2x:9,two:1,jaw:.88}],
      [1.34,{hx:2,hy:6,ln:6,tw:.72,ax:5.6,ay:9,wa:24,nod:19,f1x:-6,f2x:9,two:1}],
      [1.76,{hx:2,hy:5,ln:5,tw:.5,ax:6.6,ay:9,wa:7,f2x:9,two:1}],
      [2.24,{}]
    ]),.94,1.08,1.45],
    pose(e,r,s,p) {
      const L=r.a.L,u=s.u;
      if(e.flash>0&&BAG.arm==='winter'&&r.wasCold!==true)r.frozen=r.time+.52;
      r.wasCold=e.flash>0;
      const end=Math.max(e.rimeUntil||0,r.frozen||0),ice=unit((end-r.time)/.43);
      const kneel=e.state==='kneel', change=e.state==='change';
      let heat=.17+(s.hot?.52:0)+s.light*.72;
      if(kneel||change){
        const q=step(0,.24,u)*(1-step(.69,1,u));
        p.hx-=2*q;p.hy+=q*(kneel?6.7:1.75);
        p.ln+=q*(kneel?5:-6);p.nod+=q*(kneel?21:-26);
        p.ax-=q*(kneel?6:23);p.ay-=q*(kneel?4:8);
        p.bx+=q*(kneel?1:4);p.by-=q*(kneel?2:14);p.op2=q;
        p.wa+=q*(kneel?57:-112);p.jaw=q*(kneel?.38:1);
        p.f1x-=q*2;p.f2x+=q*3;
        p.face=kneel?'tired,0,1':'fury,0,-1';
        heat+=q*(kneel?-.15:1.08);
      }else if(s.going){
        if(s.light>.42)p.face=s.hot?'fury,0,0':'mad,0,0';
        if(s.act==='shot'){
          p.smear=null;
          if(s.hit){
            p.gk=step(.02,.27,u)*(1-step(.39,.91,u));
            p.g2x=16;p.g2y=-7;
            p.up2=p.gk;
          }
        }
        if(s.act==='cast')p.smear=null;
        if(p.smear)p.smear.from=.68;
        if(s.hit&&(s.act==='leap'||s.act==='swing'||s.act==='rush')){
          p.dig=step(.16,.29,u)*(1-step(.72,1,u));
        }
        if(s.hit&&(s.act==='leap'||s.act==='rush')&&u<.44)p.stepping=true;
      }
      if(s.w||s.hit)furnaceLift(e,p,L);
      furnaceTemper(e,r,s,p,ice,end);
      L.sgWind=unit(-(e.lift||0)/59);
      r.a.rigging=furnaceWall;
      L.sgRime=ice;
      L.sgHeat=Math.max(.07,(heat+.055*sin(r.time*4.3))*(1-ice*.83));
      L.sgBlaze=s.hot?1:0;
    },
    front(e,r,s) {
      const a=r.a,h=a.L.sgHeat,ice=a.L.sgRime,core=a.buf.sgCore,k=(1-s.die)*(s.hot?1:.76),t=r.time;
      const x=core[0]-a.rx,y=core[1]-a.ry, flame=ice>.32?'#69cfff':'#ff4718';
      orb(x,y,30,flame,(.12+h*.06+ice*.15)*k);
      addLight(e.x+x*r.face,e.y+y,96,flame,(.31+h*.23)*k,.15);
      r.blade=r.tip;
      const len=WEAPON.sgFlame.len,u=(r.tip[0]-r.hand[0])/len,v=(r.tip[1]-r.hand[1])/len;
      for(const d of [29,57,85]) {
        const X=r.hand[0]+u*d,Y=r.hand[1]+v*d;
        if(d<a.L.sgIceLine)orb(X,Y,17,'#5bb9ff',.23*k);
        else{
          orb(X,Y,21,'#ff4612',(.085+h*.07)*k);
          wisps(t,X,Y-5,4,7,26,'#ffae43',(.51+h*.23)*k,1.3);
        }
      }
      /* В выпаде остриё целит в щит. Расплав с него падает
         на оставшуюся позади метку, пока Сурт ещё движется. */
      if(s.hit&&s.act==='rush'&&s.u>=.295&&s.u<.52){
        const [X,Y]=r.tip,M=Number.isFinite(e.lastStamp)?(e.lastStamp-e.x)*r.face:X;
        const q=(s.u-.295)/.225;
        orb(M,-3,17,'#ff5919',.61*(1-q));
        g.save();g.globalAlpha*=1-step(.48,1,q);
        for(let i=0;i<6;i++){
          const a=(q*1.72+hash2(i,91,34))%1;
          const x=lerp(X,M,a)+(i-3)*1.32,y=lerp(Y,-4,a);
          dot(x,y,'#ed4b11',2,3);
          dot(x,y+1,i%2?'#ffbf35':'#fff79e',1,2);
        }
        g.restore();
      }
      if(ice>.01){
        wisps(t,x,y+14,21,19,45,'#bcf4ff',ice,2.4);
        wisps(t,r.head[0],r.head[1]+16,12,16,19,'#9bdeff',ice*.9,2.7);
      }
      const frost=e.duelT-e.quenchedAt;
      if(e.state==='hurt'&&frost>=0&&frost<1){
        const [X,Y]=r.off,from=(e.quenchedX-e.x)*r.face;
        const split=unit((frost-.71)/.29);
        orb(X,Y,25,'#80e7ff',step(.1,.23,frost)*.6*(1-split));
        for(let i=0;i<13;i++){
          const q=unit((frost-i*.007)/.19),a=i*2.4;
          const dx=cos(a)*(8+split*28),dy=sin(a)*(7+split*24);
          const u=lerp(from,X,q)+dx,v=lerp(-8,Y,q)+dy-21*sin(pi*q)+split*split*28;
          const size=(1-split)*(2+i%4);
          stroke(u,v,u+size*.5,v-size,'#387eae',3);
          stroke(u,v,u+size*.5,v-size,'#a4eaff',2);
          dot(u+size*.5,v-size,'#f1ffff');
        }
      }
      if(s.hot)wisps(t,-10,-6,25,35,102,'#fb651f',.76*k*(1-ice),.62);
      if(s.ranged&&s.going){
        const [X,Y]=r.off;
        r.tip=r.off;
        orb(X,Y,26,'#ff7228',s.light*.53);
        if(s.act==='cast')wisps(t,X,Y+4,18,12,46,'#ffcf65',s.light,1.2);
        else if(s.hit&&s.u>=.29&&s.u<.71){
          const q=unit((s.u-.29)/.42);
          g.save();g.globalAlpha*=1-step(.39,1,q);
          for(let i=0;i<19;i++){
            const l=hash2(i,41,97),x=16+(l-.41)*86*q;
            const y=-6-(8+23*hash2(i,95,11))*sin(pi*q);
            dot(x,y,i%3?'#ffc13a':'#ffeadd',1+(i%2),2);
          }
          g.restore();
        }
      }
    }
  };


  /* Подсказки к атакам. Руна по форме соответствует тому же оружию
     в прологе. Ставим её прямо даже при развороте короля налево. */
  lords.lordking.front=(e,r,s)=>{
    const k=s.act==='rush'?'spear':s.act==='leap'?'maul':s.act==='cast'?'road':s.act==='shot'?'bow':'sword';
    if (s.going && k==='bow') r.tip=[r.off[0]+15*cos(r.a.wa),r.off[1]+15*sin(r.a.wa)];
    else r.tip=r.tip.map((p,i)=>lerp(r.hand[i],p,r.weaponSize));
    if (!s.going || s.cool) return;
    const h=s.w?step(.02,.77,s.u):1, fade=s.w?1:1-step(.14,.81,s.u);
    if (!fade) return;
    const x=rn(r.head[0]+19),y=rn(r.head[1]-21+sin(r.time*3)*1.5);
    const b=r.ink || (r.ink=new Buf(33,33));
    b.clear(); krInk(b,k,16,16,10,h,s.light>.77?2:1,2);
    r.inkCv=b.canvas(r.inkCv);
    g.save(); g.globalAlpha*=fade; g.translate(x,y); g.scale(r.face,1);
    orb(0,0,29,'#9755ff',.37*h);
    g.drawImage(r.inkCv,-16,-16);
    const [u,v]=krTip(k,h);
    if(h<1) sparkle(10*u,10*v,'#d7c7ff');
    else wisps(r.time,0,7,9,10,26,'#d5a4ff',.92,1.3);
    g.restore();
  };
  /* Близнецы остались в лицах и наряде из «Замысла». Базовые удары
     soCut и maCut оттуда же. Перелёт через двор не считается ударом. */
  const solar=POSE_OF.sol;
  const sunCross=keyframes('sgSunCross',solar,[
    [0,{}],[.12,{hy:4.7,ln:6,ax:7,ay:9,wa:-34,bx:-9,by:6,nod:12}],
    [.34,{hy:.5,ln:7,ax:-4,ay:-11,wa:-123,bx:11,by:3,f1x:11,f1y:-6,f2x:-10,f2y:-2,f2p:-.72,nod:7}],
    [.64,{ln:4,ax:-9,ay:-6,wa:-156,bx:12,by:3,f1x:13,f1y:-3,f2x:-9,f2y:-8,nod:11}],
    [.84,{hy:4.6,ln:6,ax:-2,ay:8,wa:-134,bx:10,by:7,f1x:10,f2x:-8,nod:15}],
    [1,{}]
  ]);
  const sunMourn=keyframes('sgSunMourn',solar,[
    [0,{}],[.18,{hy:4.4,ln:6,ax:8,ay:12,wa:22,bx:11,by:9,nod:21,op2:.35}],
    [.38,{hy:3.1,ln:3,ax:-5,ay:11,wa:-166,bx:15,by:4,bb:1,nod:12,op2:1,tw:-.77,f1x:8}],
    [.61,{hy:.4,ln:-2,ax:-8,ay:9,wa:-143,bx:9,by:-11,bb:1,nod:-19,op2:1,tw:-.67,f1x:8}],
    [.8,{hy:0,ln:-4,ax:6,ay:6,wa:-82,bx:9,by:-9,nod:-12,op2:.44,tw:-.34}],
    [1,{}]
  ]);

  /* При переходе силы тёмная сторона диска проходит в просвете венца.
     При всём движении лучей блик на золоте остаётся сверху слева. */
  function sunHalo(b,q,r) {
    const {cx,cy,k}=q, x=cx+1.2*k,y=cy-9.6*k;
    const h=r.heat,v=r.legacy,t=r.time,gold=GD.gold,fire=GD.sun;
    nimbusSun(b,q);
    for(let i=0;i<12;i++){
      const a=G.t*.22+i*TAU/12, A=cos(a),B=sin(a),bright=A+B<0;
      const d=(i%2?15.6:18.3)+h*(i%2?1.64:3.16)+.68*sin(t*4+i);
      const u=x+A*d,w=y+B*d,s=x+A*11,m=y+B*11;
      b.poly([s+B*1.6,m-A*1.6,u,w,s-B*1.6,m+A*1.6],fire[bright?4:2]);
      b.poly([s,m,u,w,s-B*1.6,m+A*1.6],gold[bright?5:3]);
      b.set(rn(x+11*A-.5),rn(y+11*B-.5),gold[5]);
    }
    if(v>0){
      const offset=18*(1-v);
      for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){
        const d=Math.hypot(i+offset,j);
        if(d>9||Math.hypot(i,j)>9)continue;
        const lit=Math.hypot(i-2+offset,j-3)>8.62;
        const c=lit?GD.sil[d>8?3:5]:GD.night[hash2(i,j,76)>.96?5:d>8?3:1];
        b.set(rn(x+i-.5),rn(y+j-.5),c);
      }
    }
  }

  /* У обоих близнецов свет падает с той же стороны, что и у ярла.
     В выпаде нагрудник повторяет изгиб спины, подол идёт следом за
     бёдрами. Грани лат и складки ткани держатся за свои меридианы. */
  const dayMetal=vmat(GD.gold),daySkirt=vmat(GD.sun),
        nightMetal=vmat(GD.sil),nightSkirt=vmat(GD.night);
  function twinCoat(b,q,sun){
    const {cx,cy,hx,hy,w,tw,p,X,Y}=q;
    const plate=sun?dayMetal:nightMetal,cloth=sun?daySkirt:nightSkirt;
    const A=sun?GD.gold:GD.sil,B=sun?GD.sun:GD.night;
    const slit=unit(Math.abs(p.f1x-p.f2x)/22),sway=p.sway||0;
    const lower=lerp(X,hx,sun?.69:.38)+1.55*sway;
    // На глубоком выпаде пояс опускается почти до колен. Оставляем
    // фалды ниже пряжки и даём дальнему сапогу выйти из-под них.
    const bottom=sun?Math.min(Y-2.6,Math.max(hy+6.6,Y-9)):Y-2.8;
    function petal(t,j){
      const a=pi*(j/20-.5),u=sin(a),z=cos(a);
      const rib=cos(10*a+tw*1.6+t*sway);
      const r=lerp(w*.96,9+slit*1.9,t)+(.3+.59*t)*rib;
      const end=bottom-u*u*(1+slit*1.4)+rib*(sun?1.08:.38);
      return [lerp(hx,lower,t)+u*r,lerp(hy-1,end,t),z*r*.74+.66*rib];
    }
    volBegin(b);
    volHide([0,.36,.71,.83,.94,1].map(t=>({
      c:[lerp(hx,lower,t),lerp(hy-1,bottom,t),0],
      p:Array.from({length:21},(_,j)=>petal(t,j))
    })),(i,j)=>i===4||sun&&i===2&&j%4<2?plate:cloth,
        {open:true,v:sun?-.87:-.69,tone:i=>i===0?-1.4:i===3?-.8:0});
    const rows=[[0,.96],[.15,1],[.21,.93],[.44,1],[.58,1.08],[.84,1.02],[1,.87]];
    volHide(rows.map(([t,r])=>{
      const x=lerp(hx,cx,t),y=lerp(hy,cy-1,t);
      return {c:[x,y,0],p:Array.from({length:13},(_,j)=>{
        const a=pi*(j/12-.5),u=sin(a),z=cos(a);
        return [x+w*r*u,y+tw*t*u+z*(t>.3?.9:.2),w*r*.86*z+.38*z*z];
      })};
    }),(i,j)=>i===1||i===5||sun&&i!==0?plate:cloth,
        {open:true,v:-.65,tone:i=>i===0||i===2?-1.1:0});
    volLight({rim:.4});volPut(b);
    const x=lerp(cx,hx,.45)+1.4-2*tw,y=lerp(cy,hy,.45);
    b.ellipse(x,y,2.7,2.9,A[0]);b.ellipse(x,y-.45,2.2,2.2,A[4]);
    if(sun){
      b.ellipse(x,y-.35,1.45,1.45,B[2]);b.set(x,y-1,B[5]);
    }else{
      b.ellipse(x-.94,y-1.2,1.85,1.77,B[1]);
      for(const [t,i] of [[.42,5],[.66,8],[.35,12],[.72,15]]){
        const [u,v]=petal(t,i);b.set(u,v,A[4]);
      }
    }
    const bx=rn(hx+1-tw*2);
    b.rect(bx-2,hy-2,5,3,A[1]);b.rect(bx-1,hy-2,3,2,A[4]);b.set(bx,hy-1,B[2]);
  }
  function twinPauldron(b,x,y,sun){
    const A=sun?GD.gold:GD.sil,m=sun?dayMetal:nightMetal;
    volBegin(b);
    for(let i=2;i>=0;i--){
      const v=y+1.4*i-.48,u=x-.37*i;
      volume(id3,u,v,3-2*i,4.35-.41*i,3.35-.42*i,2.4,m,10,-i*.58);
    }
    volLight({rim:.3});volPut(b);
    b.line(x-3,y+.7,x-.5,y+2.7,A[1]);b.line(x-.5,y+2.7,x+2.7,y+.9,A[3]);
    b.set(x,y-1,A[1]);b.set(x+1,y-2,A[5]);
  }
  /* Создаём по одному набору деталей на актёра. Они не затрагивают
     ни исходное платье, ни оружие, которое можно унести из двора. */
  // Тень вокруг глаз остаётся и на фоне светлого лунного диска.
  for(const sun of [true,false]){
    const id=sun?'sgDay':'sgNight',metal=sun?GD.gold:GD.sil,cloth=sun?GD.sun:GD.night;
    headArt(id,[
      sun?'.....d..dD.....':'.....dddd......',
      sun?'...ddDdDDEd....':'...ddDDDDdd....',
      '..dDDDEEEEEd...',
      '.dDDDEE5DEEED..',
      '.dDD34555554D..',
      'dDDD11245432D..',
      'dDDDsSs44ssSE..',
      'dDEDSbbbsbbbs..',
      'dDDSbwwbbwwbs..',
      'dDDSbwwbbwwbs..',
      'dDDDSsssfSSs...',
      '.dDDSSsssssS...',
      '.dDDDSsttsS....',
      '..dDD.SsSS.....',
    ],{d:cloth[1],D:cloth[2],E:cloth[3],1:metal[0],2:metal[1],3:metal[2],4:metal[3],5:metal[5],
      S:hex(sun?'#9c4931':'#4c577f'),s:hex(sun?'#df8651':'#879dc2'),f:hex(sun?'#ffc38b':'#cbdbf3'),
      b:hex(sun?'#3a1d21':'#0e122c'),w:sun?EYE_SOL:EYE_MANI,t:hex(sun?'#6a3024':'#343e60')},[12,7,8]);
  }
  // Добавочная обмотка за кулаком. Ось гарды и кончик клинка
  // остаются на тех же координатах, что у выпущенной дуги.
  function twinBlade(W,A){
    const src=W.b, b=new Buf(src.w+7,src.h),y=rn(W.py-.5);
    b.blit(src,7,0);
    b.rect(3,y-1,12,4,A[0]);b.rect(4,y-1,10,2,A[2]);
    for(let i=4;i<14;i+=3)b.line(i,y-1,i-1,y+1,A[3]);
    b.ellipse(3,y,2.9,3.2,A[0]);b.ellipse(3,y-.4,2.3,2.4,A[3]);
    b.set(2,y-2,A[5]);b.set(3,y,A[1]);
    return {...W,px:W.px+7,b};
  }
  function twinDress(r,halo,metal) {
    const L=r.a.L,fx=L.fx,sun=metal===GD.gold;
    const blade=twinBlade(WEAPON[L.weapon],metal);
    L.head=sun?'sgDay':'sgNight';
    L.fx={...fx,tool:()=>blade,
      back(b,q){halo(b,q,r);},
      chest(b,q){twinCoat(b,q,sun);},
      shoulder(b,x,y){twinPauldron(b,x-.8,y+1.6,sun);},
      boot(b,M,E,an,far,k){
        const x=lerp(M[0],E[0],.57),y=lerp(M[1],E[1],.57);
        b.line(x-1.6,y,x+1.43,y,metal[far?1:3]);
        if(!far)b.set(rn(x)-1,rn(y),metal[5]);
      },
    };
    r.dressed=true;
  }
  // В паузе каждый следит за вторым. Соль подаётся вперёд и тянет руку,
  // Мани отшатывается и прижимает ладонь к груди. Порядок атак независим.
  function twinGlance(e,s,p){
    if(s.die||e.state==='cross'||e.state==='change')return;
    const sun=e.saga==='sol',shock=e.duelT-e.alarmAt,t=e.duelT-e.feltAt;
    const free=!s.going&&e.state==='move',ease=G.calm?.6:1;
    if(free&&shock>=0&&shock<.83&&!(t<.35)){
      const k=ease*step(0,.14,shock)*(1-step(.44,.82,shock));
      const side=Math.sign((e.alarmX-e.x)*e.face)||1;
      p.nod+=(sun?-12:14)*k;p.hdx+=1.9*k*side;
      p.face=shock<.24?'wow,'+side+',0':sun?'mad,'+side+',0':'sad,'+side+',1';
      p.jaw=k*(sun?.77:.29);
      p.bx=lerp(p.bx,sun?side*14:2,k);
      p.by=lerp(p.by,sun?-3:5,k);p.op2=k;
      return;
    }
    if(t>=0&&t<.72){
      const k=ease*step(0,.095,t)*(1-step(.33,.72,t));
      const pain=['parried','break','wound'].includes(e.feeling),hit=e.feeling==='hit';
      if(pain){
        p.nod+=(sun?-11:13)*k;p.hdx-=1.4*k;
        p.face=t<.21?'pain,0,0':sun?'fury,0,0':'tired,0,1';
        p.jaw=k*(sun?.86:.33);
      }else if(!s.w){
        p.nod+=k*(hit?-7:sun?8:-5);
        p.face=hit?(sun?'glad,0,0':'keen,0,0'):(sun?'mad,0,0':'doubt,0,0');
      }
    }
  }
  function twinPose(e,r,s,p,flight,grief) {
    const u=s.u,change=e.state==='change';
    r.legacy=e.inherits?(change?step(.54,.78,u):1):0;
    r.ice=e.spell?e.spell==='ice':e.saga==='mani';
    r.heat=change?sin(pi*.99*step(.4,.96,u)):s.light;
    if(e.state==='cross'){
      Object.assign(p,sample(flight,u));
      p.stepping=true;p.face='keen,0,1';
    }else if(change){
      Object.assign(p,sample(grief,u));
      p.lid=1-step(.08,.15,u)*(1-step(.25,.36,u));
      p.face=u<.41?'sad,0,1':u<.79?'wow,0,-1':'mad,0,0';
      p.jaw=.6*step(.34,.57,u)*(1-step(.64,.77,u));
    }else if(s.going) {
      if(s.light>.5)p.face=s.hot?'fury,0,0':'keen,0,0';
      if(s.hit&&(s.act==='leap'||s.act==='rush')&&u<.44)p.stepping=true;
      if(s.ranged){
        if(r.ice)p.smear=null;
        if(s.hit){
          if(r.ice){
            p.gk=step(.02,.27,u)*(1-step(.39,.92,u));
            p.g2x=16;p.g2y=-4;
          }else{
            /* Центр гарды на вылете дуги — (24, −20). */
            p.gk=step(.02,.27,u)*(1-step(.31,.79,u));
            p.g1x=18;p.g1y=-21;
          }
        }
      }
    }
    twinGlance(e,s,p);
  }
  Object.assign(lords.sol,{
    cast:[keyframes('sgSunArc',solar,[
      [0,{}],[.31,{hx:-1,ln:-2,ax:9,ay:-6,ab:1,wa:-75,bx:9,by:4,bb:1,op2:.33,nod:-7}],
      [.71,{hx:-3,hy:2.5,ln:-5,tw:.33,ax:14,ay:-11,wa:-101,bx:15,by:-4,bb:1,nod:-5,f1x:7,f1y:-3,f2x:-7}],
      [.82,{hx:3,hy:2,ln:3,tw:.78,ax:13,ay:6,wa:11,bx:-9,by:6,f1x:10,f2x:-6,nod:6}],
      [1.09,{hx:4,hy:4,ln:6,tw:.91,ax:10,ay:11,wa:38,bx:-9,by:7,f1x:10,f2x:-6,nod:12}],
      [1.58,{}]
    ]),.71,.82,1.12],
    rush:[keyframes('sgSunDrive',solar,[
      [0,{}],[.31,{hx:-3,hy:3,ln:3,tw:-.5,ax:2,ay:6,wa:-7,bx:11,by:3,f2x:-8}],
      [.65,{hx:-4,hy:5,ln:5,tw:-1,ax:-7,ay:8,wa:1,bx:14,by:6,f1x:7,f2x:-8,nod:6}],
      [.78,{hx:4,hy:3,ln:7,tw:1,ax:17,ay:4,wa:4,bx:-10,by:1,f1x:13,f2x:-9,f2y:-3,f2p:-.64,nod:11}],
      [1.08,{hx:4,hy:4,ln:5,tw:.84,ax:14,ay:8,wa:8,bx:-8,by:5,f1x:11,f2x:-7,nod:9}],
      [1.56,{}]
    ]),.65,.78,1.08],
    leap:[keyframes('sgSunFall',solar,[
      [0,{}],[.34,{hy:5,ln:7,ax:4,ay:10,wa:-47,bx:9,by:6,two:.6,nod:11}],
      [.71,{hy:4.6,ln:2,tw:-.6,ax:-2,ay:-9,wa:-129,two:1,nod:3}],
      [.8,{hy:.1,ln:-1,tw:-.24,ax:2,ay:-14,wa:-144,two:1,f1x:12,f1y:-5,f2x:-9,f2y:-8,nod:8}],
      [.88,{hx:8,hy:4,ln:8,tw:.83,ax:16,ay:7,wa:24,two:1,f1x:14,f2x:-7,nod:14}],
      [1.09,{hx:7,hy:6,ln:9,tw:.77,ax:12,ay:10,wa:47,two:1,f1x:13,f2x:-6,nod:19}],
      [1.54,{}]
    ]),.71,.88,1.1],
    pose(e,r,s,p){
      if(!r.dressed)twinDress(r,sunHalo,GD.gold);
      twinPose(e,r,s,p,sunCross,sunMourn);
      // В нижней точке рубящего удара рука слегка согнута. При
      // приземлении Соль выпрямляет локоть, доставая на 9 клеток дальше.
      if(s.hit&&!s.ranged){
        const leap=s.act==='leap',rush=s.act==='rush';
        p.gk=step(.16,.28,s.u)*(1-step(.35,.76,s.u));
        p.g1x=leap?35.7:rush?25:27.5;
        p.g1y=leap?-16:rush?-19:-17.6;
      }
    }
  });

  const lunar=POSE_OF.mani;
  const moonCross=keyframes('sgMoonCross',lunar,[
    [0,{}],[.12,{hy:4,ln:-1,ax:7,ay:9,wa:-16,bx:-9,by:6,nod:9}],
    [.34,{hy:.5,ln:-4,ax:9,ay:2,wa:-46,bx:-12,by:6,f1x:11,f1y:-6,f2x:-10,f2y:-2,f2p:-.72,nod:13}],
    [.64,{ln:-1,ax:7,ay:-8,wa:-81,bx:-12,by:3,f1x:13,f1y:-3,f2x:-9,f2y:-8,nod:11}],
    [.86,{hy:4.6,ln:6,ax:10,ay:6,wa:-5,bx:-9,by:9,f1x:10,f2x:-8,nod:15}],
    [1,{}]
  ]);
  const moonMourn=keyframes('sgMoonMourn',lunar,[
    [0,{}],[.18,{hy:4.4,ln:6,ax:8,ay:12,wa:22,bx:11,by:9,nod:21,op2:.35}],
    [.38,{hy:3.1,ln:3,ax:1,ay:14,wa:14,bx:15,by:4,bb:1,nod:12,op2:1,tw:-.77,f1x:8}],
    [.61,{hy:.4,ln:-2,ax:4,ay:13,wa:19,bx:9,by:-11,bb:1,nod:-19,op2:1,tw:-.67,f1x:8}],
    [.8,{hy:0,ln:-4,ax:8,ay:11,wa:6,bx:9,by:-9,nod:-12,op2:.44,tw:-.34}],
    [1,{}]
  ]);
  function moonHalo(b,q,r){
    const x=q.cx+1.4*q.k,y=q.cy-10.4*q.k,h=r.heat,v=r.legacy,t=r.time;
    nimbusMoon(b,q);
    /* Серебряный обод. Тонкий месяц становится полным к концу замаха.
       После гибели Соль позади диска остаётся её золотая корона. */
    for(let i=0;i<96;i++){
      const a=i/96*TAU,A=cos(a),B=sin(a),z=Math.max(0,-A*.63-B*.77);
      const n=15.16, u=rn(x)+rn(A*n),w=rn(y)+rn(B*n);
      b.set(u,w,GD.sil[z>.84?5:z>.35?3:1]);
      if(v&&i%8===0){
        const d=n+v*(3.46+h*2.7+.61*sin(t*4+i));
        const l=x+A*n,m=y+B*n;
        b.poly([l+B*1.52,m-A*1.52,x+A*d,y+B*d,l-B*1.52,m+A*1.52],GD.sun[3]);
        b.line(l,m,x+A*d,y+B*d,GD.sun[5]);
      }
    }
    if(v>.08)for(let i=0;i<101;i++){
      const a=i/100*TAU*v;
      b.set(rn(x+14.28*cos(a)),rn(y+14.28*sin(a)),GD.gold[i%7===0?5:3]);
    }
  }
  /* При переводе сабли из-за спины в удар снизу её кончик огибает
     землю перед Мани. Стрела изгиба серпа — 14 пикселей. Измеряем
     проекцию от ладони до конца, затем восстанавливаем угол рукояти. */
  function moonSweep(p){
    if(p.wa<21)return;
    const turn=unit((p.wa-21)/143),z=sin(turn*pi);
    const x=51*cos(turn*pi), high=step(0,.92,z);
    p.ay=lerp(p.ay,Math.min(p.ay,1),high);
    const {H1}=rigOf(0,0,p,LOOK.mani), y=Math.max(2,-5-H1[1]);
    const len=Math.sqrt(Math.max(103,x*x+y*y-14*14));
    const a=(Math.atan2(y,x)+Math.atan2(14,len))/RAD,k=step(0,.23,turn);
    p.wa=lerp(p.wa,a,k);
    p.wl=lerp(1,unit(len/51),k);
  }
  /* Движок запоминает путь кисти. В следе серпа нужен путь острия
     с учётом кривизны и ракурса каждого предыдущего кадра. */
  function moonTrace(r){
    const len=Math.hypot(51,14), angle=w=>Math.atan2(14,51*w);
    const scale=w=>Math.hypot(51*w,14)/len;
    r.a.rigging=p=>{
      if(p.sweep)moonSweep(p);
      if(!p.smear)return;
      p.moonTrail={...p.smear,pts:p.smear.pts.map(([x,y,a,t,w=1])=>[x,y,a-angle(w),t,scale(w)])};
      p.smear=null;
    };
    r.a.L.fx.blade=(b,H,a,w,k,front,p)=>{
      if(!front&&p.moonTrail)ribbon(b,p.moonTrail,H[0]+.5,H[1]+.5,a-angle(w),len,scale(w));
    };
  }
  const iceSeal=[
    [.85,{hx:4,hy:7,ln:7,tw:-.94,ax:-10,ay:-3,wa:-141,bx:5,by:12,bb:-1,op2:1,f1x:11,f2x:-8,nod:21}],
    [1.12,{hx:4,hy:5,ln:7,tw:-.78,ax:-8,ay:6,wa:-132,bx:13,by:9,op2:1,f1x:10,f2x:-7,nod:12}],
    [1.42,{hx:2,hy:3,ln:4,ax:6,ay:4,wa:-50,bx:13,by:5,op2:.78,nod:3}],
    [1.79,{}]
  ];
  Object.assign(lords.mani,{
    /* До конца maCut месяц ещё полетит вверх. Отметка касания
       приходится на нижнюю часть дуги, пока серп у самых ног. */
    swing:['maCut',.50,.579,.90],
    cast:[keyframes('sgMoonFrost',lunar,[
      [0,{}],[.37,{hx:-1,hy:.14,ln:2,tw:-.19,ax:12,ay:-3,wa:-54,bx:11,by:2,op2:.78,nod:-7}],
      [.71,{hx:-2,hy:1,ln:-3,tw:-.87,ax:-11,ay:-6,wa:-124,bx:14,by:-8,bb:1,op2:.95,f1x:6,f2x:-6,nod:-14}],
      ...iceSeal
    ]),.71,.85,1.12],
    shot:[keyframes('sgMoonChill',lunar,[
      [0,{}],[.36,{hx:-1,hy:3,ln:3,tw:-.19,ax:9,ay:5,wa:-44,bx:11,by:4,op2:.45,nod:7}],
      [.71,{hx:-3,hy:4,ln:4,tw:-.85,ax:-5,ay:-3,wa:-131,bx:11,by:1,op2:.83,f1x:8,f2x:-7,nod:4}],
      ...iceSeal
    ]),.71,.85,1.12],
    rush:[keyframes('sgMoonDrive',lunar,[
      [0,{}],[.31,{hx:-3,hy:3,ln:3,tw:-.45,ax:3,ay:8,wa:13,bx:11,by:3,f2x:-8}],
      [.65,{hx:-4,hy:5,ln:5,tw:-1,ax:-5,ay:9,wa:12,bx:13,by:6,f1x:7,f2x:-8,nod:6}],
      [.78,{hx:1,hy:4,ln:5,tw:.95,ax:16,ay:7,wa:19,bx:-10,by:3,f1x:13,f2x:-9,f2y:-3,f2p:-.64,nod:11}],
      [1.08,{hx:3,hy:4,ln:3,tw:.84,ax:14,ay:2,wa:-12,bx:-8,by:5,f1x:11,f2x:-7,nod:9}],
      [1.56,{}]
    ]),.65,.78,1.08],
    leap:[keyframes('sgMoonDrop',lunar,[
      [0,{}],[.34,{hy:5,ln:7,ax:4,ay:10,wa:-12,bx:9,by:6,two:.6,nod:11}],
      [.71,{hy:5,ln:3,tw:-.6,ax:6,ay:-6,wa:-61,two:1,nod:3}],
      [.8,{hy:.1,ln:-1,tw:-.24,ax:2,ay:-14,wa:-89,two:1,f1x:10,f1y:-5,f2x:-9,f2y:-8,nod:8}],
      [.88,{hx:8,hy:5,ln:8,tw:.87,ax:16,ay:8,wa:20,two:1,f1x:14,f2x:-7,nod:16}],
      [1.09,{hx:7,hy:6,ln:9,tw:.77,ax:12,ay:10,wa:22,two:1,f1x:13,f2x:-6,nod:19}],
      [1.54,{}]
    ]),.71,.88,1.1],
    pose(e,r,s,p){
      if(!r.dressed){twinDress(r,moonHalo,GD.sil);moonTrace(r);}
      twinPose(e,r,s,p,moonCross,moonMourn);
      p.sweep=s.going&&s.act==='swing';
    }
  });

  /* Искра сначала ложится в открытую ладонь, затем западает за обруч.
     Мелкие искры остаются позади летящего тела при смене сторон. */
  function twinLight(e,r,s,dawn,X,Y) {
    if(e.state==='cross'){
      const h=sin(s.u*pi);
      if(h<=.01||G.calm)return;
      const sign=Math.sign(r.a.vx*r.face)||1;
      g.save();g.globalAlpha*=h*.8;
      for(let i=0;i<11;i++){
        const t=(r.time*(1.7+.3*sin(i))+i*.127)%1;
        dot(X-sign*t*52,Y+14+t*t*16+sin(t*3+i*8)*7,dawn?'#ffcd72':'#b0e1ff',t<.53?2:1);
      }
      g.restore();
    }
    if(e.state!=='change'||!e.inherits)return;
    const u=s.u, v=step(.37,.69,u),h=step(.1,.36,u)*(1-step(.6,.81,u));
    if(h<=.01)return;
    const [x,y]=r.off, col=dawn?'#8fc5ff':'#ffb642';
    const A=lerp(x+3,X,v)+sin(pi*v)*6,B=lerp(y-4,Y-5,v)-sin(pi*v)*7;
    orb(A,B,21,col,h*.75);
    wisps(r.time,A,B,12,7,18,col,h,1.5);
    g.save();g.globalAlpha*=h;
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      if(Math.hypot(i,j)>4.4)continue;
      if(dawn&&Math.hypot(i-2,j+1)<3.42)continue;
      dot(A+i,B+j,dawn?i+j<-3?'#fff':'#a7d7ff':i*i+j*j>7?'#ff9730':'#fff4ad');
    }
    if(!dawn)for(let i=0;i<8;i++){
      const a=i/8*TAU+r.time*.83;
      stroke(A+cos(a)*4,B+sin(a)*4,A+cos(a)*6,B+sin(a)*6,col);
    }
    g.restore();
  }

  /* Корона Соль светит сквозь сталь. На диске Мани сначала загораются
     звёзды с тёмной стороны, затем они осыпаются на клинок. */
  function firmament(e,r,s) {
    const dawn=e.saga==='sol', t=r.time, h=s.light, a=unit((e.fade??1)*(1-s.die));
    if (!a) return;
    const [x,y]=r.head, X=x+1,Y=y-6, col=dawn?'#ffb45c':'#96c9fd';
    const a0=r.a.wa,length=r.a.lastP.wl;
    if(!dawn){
      /* Огонёк сидит на изогнутом острие, а не на оси эфеса. */
      r.tip=[r.tip[0]+14*sin(a0),r.tip[1]-14*cos(a0)];
    }
    if(s.ranged&&s.going&&r.ice){
      const [u,v]=r.off;
      orb(u,v,17,'#89cbff',h*.46);
      if(h>.35)wisps(t,u,v,10,7,17,'#c7e9ff',h,1.85);
      if(s.hit&&s.u>=.29&&s.u<.77){
        const q=step(.29,.77,s.u);
        g.save();g.globalAlpha*=1-q;
        for(let j=0;j<12;j++){
          const l=hash2(j,11,45)*7;
          const x=16+sin(j*3.1)*q*17+2*(j-6);
          stroke(x,0,x+1,-(l+3)*sin(pi*q),j%3?'#8eb9f2':'#eeeeff');
        }
        g.restore();
      }
    }
    twinLight(e,r,s,dawn,X,Y);
    addLight(e.x+r.face*X,e.y+Y,96,col,(dawn?.62+.31*h:.52+.2*h)*a,.14);
    orb(X,Y-7,22,col,(.04+.045*h)*a);
    if (h<.03 && !s.hot) return;
    if(s.ranged&&s.going&&!r.ice){
      const ax=r.hand[0]+6*cos(r.a.wa),ay=r.hand[1]+6*sin(r.a.wa);
      orb(ax,ay,17,'#ffb344',h*.39);
      wisps(t,ax,ay,6,5,16,'#ffcb74',h,2.4);
    }
    if(dawn&&s.act==='leap'&&s.hit&&s.u>=.28&&s.u<.63){
      const u=unit((s.u-.28)/.35),[x,y]=r.tip;
      g.save();g.globalAlpha*=1-step(.18,1,u);
      for(let i=0;i<11;i++){
        const d=hash2(i,14,61), t=unit(u*(.85+d*.44));
        const X=x+(2+d*9)*step(0,.27,t),Y=y-(4+d*8)*sin(t*pi);
        stroke(x+d*5,y,X,Y,i%3?'#fe9232':'#fff3ad');
      }
      g.restore();
    }
    const power=unit(h+(s.hot?.23:0));
    g.save(); g.globalAlpha*=power*.84;
    for(let i=0;i<10;i++) {
      const t0=i/10*TAU+t*(dawn?.4:-.31), u=(t*.69+i*.31)%1;
      const d=(dawn?14:17)+4*h+2*sin(t*4+i);
      const ox=X+cos(t0)*d,oy=Y+sin(t0)*d;
      if (dawn) {
        const f=1+h*(.12+.34*sin(t*7+i)); stroke(ox,oy,X+cos(t0)*d*f,Y+sin(t0)*d*f,i%2?'#ffbc40':'#ffdd88');
      } else {
        const v=step(.24,.88,u)*h, ax=lerp(ox,r.tip[0],v), ay=lerp(oy,r.tip[1],v);
        if(i%3===0) sparkle(ax,ay,'#d2f3ff',1); else dot(ax,ay,'#eaffe9');
      }
    }
    for(let i=0;i<9;i++) {
      const w=(t*1.72+i/9)%1, d=14+34*w;
      const bend=dawn?0:14*((d-7)/45)**2;
      const x=r.hand[0]+cos(a0)*d*length+sin(a0)*bend,y=r.hand[1]+sin(a0)*d*length-cos(a0)*bend;
      const delta=sin(pi*w)*(3+cos(i*13+t*3)*3);
      dot(x+sin(a0)*delta,y-cos(a0)*delta,dawn?'#ffe9a7':'#d7f0ff');
    }
    g.restore();
  }
  lords.sol.front=lords.mani.front=firmament;

  /* Полудница. Для двойников края арены замыкаются в круг.
     Все три фигуры рисуем до игрока и сумерек, уже после шага боя. */
  function drawMirages(e){
    const lo=ARENA.x0+17,hi=ARENA.x1-17,span=hi-lo;
    const slot=clamp(Math.floor(3*(e.x-lo)/span),0,2);
    const {state,action,anim,t,dur,lift,vanish,shifted,unblock,duelT}=e;
    const locked=state==='wind'&&anim>.39||state==='attack'||state==='recover';
    for(const a of e.copies){
      const lane=(slot+3+a.side)%3,delta=lane-slot;
      const room=delta<0?(e.x-lo)/slot:(hi-e.x)/(2-slot);
      const mark=e.x+delta*Math.min(118,room);
      const wrap=Math.abs(mark-a.x)>span*.5;
      if(wrap)a.wrap=G.ft;
      const shimmer=Math.max(e.daylight||0,1-step(0,.19,G.ft-(a.wrap??-1)));
      /* Прижимаемая к стене дева оставляет место для замаха.
         У героя мираж отступает на шаг и держит сторону до конца удара. */
      const near=P.x-mark;
      let dir=Math.abs(near)<10&&a.face?-a.face:Math.sign(-near)||a.side;
      if(mark+dir*20<lo||mark+dir*20>hi)dir=-dir;
      const offset=mark-e.x+dir*20*(1-step(8,34,Math.abs(near)));
      a.offset=wrap?offset:lerp(a.offset??offset,offset,unit((G.ft-(a.last??0))*15));
      a.last=G.ft;
      const x=clamp(e.x+a.offset,lo,hi);
      const face=locked&&!wrap&&a.face||Math.sign(P.x-x)||a.face||1;
      Object.assign(a,{x,y:ground(x)+lift,face,state,action,anim,t,dur,lift,vanish,shifted,unblock,duelT,shimmer});
      DUEL.noon.double(a,e);
      if(e.daylight!==1)draw(a);
    }
  }

  /* В складках льна свет меняется с поворотом плеч и шагом. Передняя
     половина подола выгибается к зрителю, кайма огибает тот же край. */
  const flax=vmat(ramp('#3a3042 #625769 #908689 #c0b9ad #ece2cb #fff7db')),reed=vmat(GD.straw),
    rose=vmat([GD.poppy[0],GD.poppy[0],GD.poppy[1],...GD.poppy.slice(1)]);
  /* У Полудницы хват за пятку косовища обеими руками. Вместо запасной
     ручки на самой косе — две обмотки и втулка, стянутая заклёпками.
     Выемка и заточка остаются на той же дуге, что и след удара. */
  let harvestBlade;
  function harvestTool(){
    if(harvestBlade)return harvestBlade;
    const W=WEAPON.noonscythe,b=new Buf(W.b.w,W.b.h);
    b.blit(W.b,0,0);
    const G=GD.gold,R=GD.poppy,S=GD.straw;
    for(let i=7;i<=12;i++)b.d.fill(0,i*b.w+19,i*b.w+24);
    for(let x=0;x<56;x++){
      const grip=x>=2&&x<=14;
      b.set(x,4,grip?R[2]:S[4]);
      b.set(x,5,grip?R[(x%3)?1:0]:S[2]);
      b.set(x,6,grip?R[0]:S[0]);
    }
    for(const x of [0,5,13,39,50]){
      b.rect(x,3,2,5,G[1]);b.rect(x,4,2,2,G[4]);b.set(x,3,G[5]);
    }
    // Медная перевязь с эмалью. Тёмная пятка отделяет сталь от дерева.
    for(let i=0;i<3;i++){
      const x=42+i*3;
      b.line(x,6,x+2,4,G[1]);b.set(x+1,5,G[4]);b.set(x+2,4,G[5]);
    }
    b.rect(51,3,3,5,G[0]);b.rect(51,4,3,2,R[2]);b.set(52,4,R[3]);
    b.rect(54,2,6,7,G[0]);b.rect(54,3,6,5,G[2]);b.rect(54,3,6,2,G[4]);
    b.set(55,3,G[5]);b.set(58,3,G[5]);b.rect(56,4,2,3,R[0]);b.set(57,4,R[3]);b.set(56,5,R[2]);
    for(let i=0;i<34;i++){
      const a=i*.026,x=rn(31.8+27.1*cos(a)),y=rn(6+26.6*sin(a));
      if(b.get(x,y))b.set(x,y,i%9===2?G[4]:G[2]);
    }
    return harvestBlade={...W,b};
  }
  /* Пряди перекрещиваются вдоль звеньев, лента обвивает последнее. */
  function cornBraid(b,q){
    const S=GD.straw,R=GD.poppy;
    for(let i=1;i<q.length;i++){
      const a=q[i-1],d=q[i],x=d.x-a.x,y=d.y-a.y,n=Math.hypot(x,y)||1;
      const at=(u,v)=>[a.x+u*x-v*y/n,a.y+u*y+v*x/n];
      b.capsule(a.x,a.y,2.4,d.x,d.y,2.1,S[1]);
      for(let j=0;j<3;j++){
        const s=(i+j)%2?1:-1,u=j/3;
        b.capsule(...at(u,-s*1.22),1.24,...at(u+.33,s*.9),.77,S[s>0?3:4]);
        b.line(...at(u,-s*1.21),...at(u+.2,0),S[s>0?4:5]);
      }
      if(i===q.length-1){
        b.line(...at(.86,-1.7),...at(.86,1.7),R[1],2);
        b.set(...at(.86,-1),R[3]);b.line(...at(1,0),...at(1.16,0),S[4],2);
      }
    }
  }
  /* Венок и медная застёжка держатся на виске при кивке.
     Левые ости колосьев остаются видны на фоне светлого неба. */
  function cornWreath(b,at){
    const S=GD.straw,R=GD.poppy;
    for(const [x,y,a] of [[-5,-2,-.92],[-4,-3,-.56],[-3,-4,-.17]]){
      const ear=(d,z=0)=>at(x+sin(a)*d+cos(a)*z,y-cos(a)*d+sin(a)*z);
      b.line(...ear(0),...ear(7),S[1]);
      for(let j=2;j<=6;j++){
        const side=j%2?1:-1;
        b.line(...ear(j-.65),...ear(j,.95*side),S[side<0?3:4]);
        b.set(...ear(j,.9*side),S[side<0?4:5]);
      }
    }
    const [x,y]=at(-5.3,-1.7);
    b.ellipse(x,y,3.35,3.15,R[0]);
    b.ellipse(x-1,y-.6,1.95,1.65,R[2]);b.ellipse(x+1.1,y-.8,1.7,1.8,R[3]);
    b.ellipse(x,y+1.2,2.1,1.45,R[1]);b.set(x,y,S[0]);b.set(x+.8,y-.6,S[5]);
    b.line(...at(-6,1),...at(-6,3),GD.gold[2]);b.set(...at(-6,3),GD.gold[5]);
    /* Дальние колоски наклонены в другую сторону. Васильки
       остаются холодными пятнами и на рыжем свету заката. */
    for(const [a,d] of [[.2,0],[.57,2],[.86,3.8]]){
      const stalk=(u,v=0)=>at(d+sin(a)*u+cos(a)*v,-2.6-cos(a)*u+sin(a)*v);
      b.line(...stalk(0),...stalk(6),S[2]);
      for(let j=2;j<=5;j++)b.line(...stalk(j-1),...stalk(j,j%2?.94:-.94),S[j%2?4:5]);
    }
    for(const u of [-2.4,4.6]){
      const [x,y]=at(u,-3.3),F=GD.corn;
      b.ellipse(x,y,2.1,1.93,F[0]);b.rect(x-1,y-1,3,2,F[1]);
      b.set(x-1,y-1,F[2]);b.set(x+1,y,F[2]);b.set(x,y,S[5]);
    }
    b.line(...at(-3,-.6),...at(5,-1.35),GD.gold[1]);
    b.line(...at(-2,-1.6),...at(5,-2.35),GD.gold[4]);
    b.ellipse(...at(1.7,-2.6),1.9,1.74,R[1]);
    b.set(...at(1,-3.4),R[3]);b.set(...at(2,-2.4),R[2]);
  }
  function cornSleeve(b,A,E,H,r,part,far){
    if(part!=='arm')return;
    const t=far?-1.25:-.26,x=A[0],y=A[1]+1;
    volBegin(b);
    volStrand([x,y,0],[...E,0],3.24,2.58,flax,t);
    volume(id3,x,y,0,3.6,3.55,3.3,flax,10,t);
    const at=p=>[lerp(x,E[0],p),lerp(y,E[1],p),0];
    volStrand(at(.37),at(.54),3.22,3.25,rose,t);
    volStrand(at(.58),at(.66),3.14,3.06,reed,t);
    volLight({rim:.4});volPut(b);
    if(!far){b.ellipse(x,y,1.9,1.9,GD.poppy[1]);b.set(x,y,GD.straw[4]);b.set(x-1,y-1,GD.poppy[3]);}
  }
  function cornDress(b,q){
    const {p,w,hx,hy,cx,cy,X,Y,tw}=q;
    const sway=p.sway||0,hem=lerp(X,hx,.4)+sway*1.8;
    const at=(t,j)=>{
      const a=pi*(j/24-.5),u=sin(a),z=cos(a);
      const fold=cos(11*a+2.1*tw*(1-.5*t)+1.2*sway*t);
      const r=lerp(w*.94,12.25,t)+(.4+.62*t)*fold;
      const drape=((u>0?p.toe:p.heel)||0)*step(0,.28,t)*(1-.26*step(.71,1,t));
      const h=Y-(.84+.35*drape)*u*u+.12*(fold-1);
      return [lerp(hx,hem,t)+(r+drape)*u,lerp(hy-1,h,t),(r+.38*drape)*z*.8+fold*.6];
    };
    volBegin(b);
    volHide([0,.33,.79,1].map(t=>{
      const x=lerp(hx,cx,t),y=lerp(hy,cy,t),r=w*(t<.5?.96:1.04);
      return {c:[x,y,0],p:Array.from({length:11},(_,j)=>{
        const a=pi*(j/10-.5);
        return [x+r*sin(a),y+t*tw*sin(a),r*cos(a)*.74];
      })};
    }),flax,{open:true,v:-1,tone:i=>i===3?-1.8:i===1?-.7:0});
    volHide([0,.36,.66,.74,.87,1].map(t=>({
      c:[lerp(hx,hem,t),lerp(hy-1,Y,t),0],p:Array.from({length:25},(_,j)=>at(t,j))
    })),(i,j)=>i===2||i===3&&j%2?rose:i===4?reed:flax,
      {open:true,v:-.28,tone:i=>i===0?-1:i===3?-.5:0});
    volLight({rim:.4});volPut(b);
    for(let i=3;i<22;i+=2){
      const [x,y]=at(1,i),[u,v]=at(.78,i);
      b.line(u,v,x,y-1.08,GD.straw[i%3===0?4:3]);
      b.set(x,y-1,GD.poppy[1]);
    }
    const R=GD.poppy,S=GD.straw,x=cx+.6-1.4*tw;
    // Вышитые маки идут по выпуклой части складки.
    for(const i of [6,10,14,18]){
      const [u,v]=at(.66,i),[U,V]=at(.49,i);
      b.line(u,v,U,V,R[1]);b.set(U-1,V,R[2]);b.set(U,V-1,R[2]);
      b.set(U,V,S[5]);
    }
    b.path([x-3,cy,x,cy+4,x+3,cy],R[1]);
    b.path([x,cy+4,hx+.6,hy-2],R[0]);
    for(let i=0;i<3;i++)b.rect(lerp(x,hx+.6,.17+i*.27)-1,cy+5+i*2.35,3,1,R[2]);
    // Сбоку виден тёмный обхват пояса. Середина следует за поворотом таза.
    for(let i=-5;i<=5;i++){
      const px=rn(hx+i*w*.19),py=rn(hy-2-i*i*.04);
      b.rect(px,py,2,3,R[Math.abs(i)>3?0:1]);b.set(px,py,R[Math.abs(i)>3?1:2]);
    }
    const buckle=rn(hx+1-tw*3);
    b.ellipse(buckle,hy-.5,2.2,2.35,S[1]);b.ellipse(buckle,hy-1,1.75,1.6,S[4]);
    b.set(buckle,hy-1,R[1]);b.set(buckle-1,hy-2,S[5]);
  }
  // При выпаде задняя пятка поднимается, а носок остаётся на земле.
  // Учитываем угол и край подошвы drawLeg до сборки колена.
  function noonStep(y,pitch,k){
    if(!pitch)return y;
    const a=-42*RAD*pitch,edge=(a>0?4.2:-2.4)*sin(a)+3*cos(a);
    return Math.min(y,(3-edge-.8/k)*step(0,8*RAD,Math.abs(a)));
  }

  /* Ограничиваем наклон по загнутому острию косы. */
  const noon=POSE_OF.noon;
  function harvestRig(b,X,Y,p,L,sim) {
    const y1=p.f1y,y2=p.f2y;
    p.f1y=noonStep(y1,p.f1p,L.k);p.f2y=noonStep(y2,p.f2p,L.k);
    const raised=Math.min(y1,y2)<-.3;
    const rig=raised||p.wa>-46?rigOf(X,Y,p,L):null;
    if(raised){
      // В прыжке приподнятая ступня выносит вперёд и полотно.
      const bend=(l,y,d)=>step(.3,2.5,-y)*clamp(d*(l.e[0]-lerp(X,rig.hx,.75))-(d>0?2:5.7),0,6);
      const fold=d=>Math.max(bend(rig.l1,y1,d),bend(rig.l2,y2,d));
      p.heel=fold(-1);p.toe=fold(1);
    }
    if(p.wa>-46){
      const h=Y-rig.H1[1];
      const limit=Math.asin(clamp((h-.98)/41.1,-1,1))-Math.atan2(30.8,27.1);
      p.wa=Math.min(p.wa,1.5*Math.floor(limit/(RAD*1.5)));
    }
    const m=drawHuman(b,X,Y,p,L,sim);
    // Дальняя ладонь рисуется за древком. Поверх обмотки видны
    // согнутые пальцы, пока не отпустит косу для броска искр.
    if(p.two>.91){
      const [x,y]=m.hand2,c=cos(m.wa),s=sin(m.wa);
      for(const d of [-1,0,1]){
        const X=x+d*c,Y=y+d*s;
        b.line(X-.7*s,Y+.7*c,X+1.6*s,Y-1.6*c,L.skin[d===-1?0:1]);
      }
      b.set(x+s,y-c,L.skin[2]);
    }
    return m;
  }
  /* Кромка в локальных координатах WEAPON.noonscythe. Идём от оковки к острию. */
  function sickle(r,u) {
    const a=lerp(-8,82,u)*RAD,c=cos(r.a.wa),s=sin(r.a.wa);
    const x=54-(1-cos(a))*31.212,y=.5+30.6*sin(a);
    return [r.hand[0]+x*c-y*s,r.hand[1]+x*s+y*c];
  }
  const hideSun=keyframes('sgHideSun',noon,[
    [0,{}],[.17,{ln:3,hy:3,ax:13,ay:9,wa:-58,nod:18,two:.3,bx:7,by:7}],
    [.49,{ln:-4,hx:-1,hy:-.5,tw:-1,nod:-27,ax:-9,ay:5,wa:-121,two:0,bx:13,by:-13,op2:1,bb:-1}],
    [.64,{ln:-3,hx:-1,hy:-1,tw:-1,nod:-19,ax:-10,ay:5,wa:-117,two:0,bx:11,by:-15,op2:.09,bb:-1}],
    [.84,{ln:2,hx:1,hy:2,tw:-.5,nod:8,ax:9,ay:5,wa:-85,two:0,bx:6,by:-4}],
    [1,{}]
  ]);
  Object.assign(lords.noon,{
    rush:[keyframes('sgReapDrive',noon,[
      [0,{}],[.3,{ln:-3,hx:-1,hy:2,ax:5,ay:2,wa:-107,tw:-.4,f2x:-6}],
      [.68,{ln:5,hx:-5,hy:5,ax:-8,ay:6,ab:3,wa:-41,tw:-.91,nod:6,f1x:6,f2x:-7}],
      [.82,{ln:7,hx:6,hy:3,ax:11,ay:6,wa:-21,tw:.95,nod:3,f1x:12,f2x:-6,f2p:-.5,f2y:-2}],
      [1.12,{ln:6,hx:6,hy:4,ax:12,ay:7,wa:-19,tw:.8,f1x:12,f2x:-5}],
      [1.34,{ln:-2,hx:2,hy:1,ax:5,ay:-1,wa:-52,tw:-.53,nod:-6,f1x:9}],
      [1.78,{}]
    ]),.68,.82,1.13],
    leap:[keyframes('sgHighReap',noon,[
      [0,{}],[.42,{hx:-2,ln:-4,tw:-.44,ay:-5,ax:8,wa:-98,f2x:-6}],
      [.86,{hx:-4,hy:5,ln:4,tw:-.8,nod:-7,ax:-5,ay:-11,wa:-154,f1x:8,f2x:-7}],
      [.96,{hx:2,ln:-1,hy:1,tw:.2,nod:18,ax:9,ay:1,wa:-111,f1x:9,f1y:-6,f2x:-7,f2y:-4}],
      [1.06,{hx:10,ln:7,hy:3.3,tw:1,nod:11,ax:19,ay:6,wa:-23,f1x:14,f2x:-1,f2p:-.75}],
      [1.38,{hx:8,ln:8,hy:5,tw:1,nod:13,ax:17,ay:7,wa:-25,f1x:14,f2x:-3,f2p:-.5}],
      [2,{}]
    ]),.86,1.06,1.4],
    cast:[keyframes('sgFireGrain',noon,[
      [0,{}],[.42,{hx:-2,ln:-3,hy:1,tw:-.4,nod:-10,ax:5,ay:-5,wa:-95,bx:15,by:2,op2:.3,two:.1}],
      [.83,{hx:-3,ln:-6,hy:.4,tw:-.84,nod:-9,ax:-7,ay:0,wa:-136,bx:16,by:-7,bb:3,two:0}],
      [.99,{hx:3,ln:7,hy:6,tw:-.7,nod:17,ax:-12,ay:2,wa:-112,bx:9,by:12,bb:1,op2:1,two:0,f1x:11,f2x:-6}],
      [1.25,{hx:4,ln:6,hy:5,tw:-.6,nod:8,ax:-12,ay:3,wa:-96,bx:11,by:9,bb:1,op2:1,two:0,f1x:11,f2x:-6}],
      [1.99,{}]
    ]),.83,.99,1.33],
    pose(e,r,s,p) {
      r.shimmer=Math.max(unit(e.shimmer||0),unit(e.haze||0));
      if(e.armless&&(s.act!=='disc'||!s.w)){p.bare=true;if(!s.going){p.two=0;p.ax=8;p.ay=9;p.bx=-6;p.by=10;}}
      if(e.state==='move'&&e.vanish)r.shimmer=Math.max(r.shimmer,e.vanish);
      if(s.w&&e.shifted)r.shimmer=Math.max(r.shimmer,1-step(0,.34,s.u));
      if(s.hot&&!s.die)p.lid=step(.045,.1,Math.abs((e.duelT??r.time)%2.42-.7));
      if(e.state==='change'){
        if(e.mirage)r.shimmer=Math.max(r.shimmer,1-step(.57,.98,s.u));
        Object.assign(p,sample(hideSun,s.u));
        p.lid=1-step(.22,.31,s.u)*(1-step(.55,.65,s.u));
      }else if(e.state==='kneel'){
        const h=step(0,.18,s.u)*(1-step(.75,1,s.u));
        p.hy+=h*7;p.ln+=h*6;p.nod+=23*h;p.wa+=26*h;
        p.lid=1-h;
      }else if(s.going){
        if(s.act==='swing'&&s.w)p.ay-=1.7*step(.09,.49,s.u)*(1-step(.57,.84,s.u));
        if(s.act==='cast'){
          p.two=unit(p.two);p.smear=null;
          p.gk=s.hit?step(.016,.265,s.u)*(1-step(.4,.82,s.u)):0;
          p.g2x=16;p.g2y=-6;
        }
        if(s.act==='leap'||s.act==='rush'||s.act==='high')p.stepping=s.hit&&s.u<.52;
        if(s.act==='grain')p.smear=null;
      }
      /* Миражи повторяют только жест косы. Настоящая Полудница
         вздрагивает от раны, на коленях через силу вскидывает взгляд. */
      const age=e.duelT-e.feltAt;
      if(e.mirage)p.lid=1;
      else if(e.state==='hurt'&&e.feeling==='parried'&&e.daylight){
        const flinch=step(0,.08,age)*(1-step(.24,.56,age));
        p.lid=1-flinch;p.nod+=flinch*32;p.hdx-=flinch*1.6;
        p.wa-=flinch*24;p.face='pain,0,1';
      }else if(e.feeling==='break'&&e.state==='kneel'&&age>=0&&age<1.56){
        const bow=step(0,.12,age)*(1-step(.16,.46,age));
        const stare=step(.33,.56,age)*(1-step(.95,1.24,age));
        p.nod+=17*bow-32*stare;p.hdy+=1.7*bow-1.25*stare;
        p.hdx+=1.28*stare;p.lid=Math.max(p.lid,step(.38,.57,age));
        if(stare>.21)p.face=s.hot?'fury,0,0':'mad,0,0';
      }else if(e.feeling==='wound'&&age>=0&&age<.52&&
        (e.state==='hurt'||e.state==='move'||s.cool||s.hit&&s.u>.32)){
        const flinch=step(0,.083,age)*(1-step(.13,.36,age));
        p.nod+=21*flinch;p.hdx-=1.52*flinch;p.hdy+=1.14*flinch;
        p.lid=1-flinch;
        if(age>.18)p.face='pain,0,0';
      }
      if(e.face>0&&e.x>=ARENA.x0&&e.x<ARENA.x0+92&&p.wa<-90){
        const edge=(1-step(48,92,e.x-ARENA.x0))*step(90,132,-p.wa);
        p.wa=lerp(p.wa,-96,edge);p.ax=lerp(p.ax,0,edge);
      }
      // На низком экране над вершиной прыжка не помещается вертикальная
      // коса. Заносит её за спину и возвращает в плоскость удара до касания.
      if(e.lift<-.001&&V.gy<149&&(!s.hit||s.u<.295)){
        const narrow=unit((149-V.gy)/37),h=step(0,.98,-e.lift/59)*narrow;
        p.hy+=1.3*h;p.sy+=.45*h;
        p.ay+=11.7*h;p.ax=lerp(p.ax,6,h);
        p.wa=(s.act==='leap'||s.act==='high')&&s.hit&&s.u>=.14?
          lerp(p.wa,-177+150*step(.14,.3,s.u),narrow):lerp(p.wa,-177,h);
      }
    },
  });

  /* Заслоняем солнце, оставляя прорези на уже спроецированных куклах.
     Так сквозь рыцаря не проступит задняя фигура или коса. */
  draw.veil=(e,w,h,SX,SY)=>{
    const r=rigs.get(e),q=V.q;
    if(!r||r.time!==G.ft)return false;
    const W=w*q,H=h*q;
    let cv=r.veil;
    if(cv?.width!==W||cv.height!==H)cv=r.veil=paper(W,H);
    const c=cv.getContext('2d');
    c.save();c.scale(q,q);c.imageSmoothingEnabled=false;
    c.fillStyle='#06070a';c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-out';
    const reveal=(img,x,y,f,k,n=img.height)=>{
      c.save();c.globalAlpha=k;c.translate(x,y);c.scale(f,1);
      c.drawImage(img,0,0,img.width,n,0,0,img.width,n);c.restore();
    };
    for(const a of [e,...e.copies]){
      const p=rigs.get(a);
      if(!p||p.time!==G.ft)continue;
      reveal(p.shimmer>.01?p.hazeCv:p.a.cv,p.screenX+PX(-p.a.rx)*p.face,
        p.screenY+PX(-p.a.ry),p.face,.39*unit(a.fade??1));
    }
    const j=G.stop>0&&G.jit===P&&!G.calm?(G.t*60|0)%2?2:-1:0;
    const f=P.face<0?-1:1;
    reveal(P.cv,SX(P.x-f*P.rx)+j,SY(P.y+(P.lag||0)+(P.sink||0)-P.ry),
      f,.65*unit(P.fade??1),P.cut?P.oy+P.cut:P.cv.height);
    c.restore();g.drawImage(cv,0,0,w,h);
    return true;
  };

  /* При затмении остаются видны глаза, кромка лезвия и единственная тень.
     Блик следует за головкой косы, пока она уходит за спину. */
  draw.eclipse=e=>{
    const gloom=unit(northR()?.dark||0);
    if(e.dead)return;
    const show=q=>{
      const r=rigs.get(q);
      if(!r||!r.hand||r.time!==G.ft||!gloom&&!r.glint)return;
      const {a,face,time:t,light}=r;
      g.save();g.translate(r.screenX,r.screenY);g.scale(face,1);
      g.globalAlpha*=(1-r.shimmer)*unit(q.fade??1);
      if(r.glint>0)glintAt(warningPoint(r,r.screenX,r.screenY,r.tip,r.hand),q.unblock,r.glint);
      if(!gloom){g.restore();return;}
      g.globalAlpha*=Math.min(1,gloom*1.14);
      if(!q.mirage) {
        const h=1-unit(Math.abs(q.lift||0)/54),y=rn(-(q.lift||0));
        g.save();g.globalAlpha*=.68+.26*h;
        for(let i=-21;i<=21;i++) {
          const y0=y+rn(i*.07),d=rn(3.2*Math.sqrt(1-i*i/441)*(.59+h*.41));
          dot(i,y0-d,'#08060a',1,d*2+1);
          if(i%4&&h>.4)dot(i,y0+d+1,'#755134');
        }
        g.restore();
      }
      if(!q.mirage&&q.state==='change'){
        const h=step(.16,.48,q.anim)*(1-step(.54,.65,q.anim));
        orb(...r.off,25,'#ffc460',h*.66);
        if(h>.3)sparkle(...r.off,'#fff5ce',rn(h*5));
      }
      const dx=PX(-a.rx),dy=PX(-a.ry);
      for(let i=0;i<a.eyes.length;i+=2){
        const x=dx+a.eyes[i],y=dy+a.eyes[i+1];
        orb(x,y,7,'#ffb840',.54);
        dot(x,y,'#fff4bf',2,2);
      }
      const flash=.5+.5*sin(t*4);
      g.save();g.globalAlpha*=.72+.28*light;
      let p=sickle(r,0);
      for(let i=1;i<=27;i++){
        const u=i/27,q=sickle(r,u);
        stroke(...p,...q,Math.abs(flash-u)<.08?'#fff9c9':'#ffce7e');
        p=q;
      }
      g.restore();
      orb(...sickle(r,flash),13,'#ffbd68',.56+.22*light);
      orb(...r.tip,18,'#ffb352',.32+.25*light);
      g.restore();
    };
    for(const a of e.copies||[]){
      show(a);
      // Венки двойников рассыпаются, когда щит возвращает свет полю.
      const u=(e.duelT-e.sunAt)/.62;
      if(u>0&&u<1){
        const x=farX(a.x-V.ex),y=farY(V.gy+V.eh+a.y)-39;
        g.save();g.globalAlpha*=1-step(.47,1,u);
        for(let i=0;i<20;i++){
          const dx=hash2(i,a.side,8)-.5,h=hash2(i,a.side,21);
          const j=x+dx*(26+74*u),k=y+u*(56*u-51*h);
          stroke(j,k,j+sin(i+10*u)*3,k+cos(i+10*u)*3,i%4?'#ffcd72':'#ec5946');
        }
        g.restore();
      }
    }
    show(e);
  };
  lords.noon.front=(e,r,s)=>{
    r.light=s.light;
    r.glint=windFlash(e,s);
    if(e.state==='change'){
      const h=step(.16,.48,s.u)*(1-step(.54,.65,s.u));
      orb(...r.off,26,'#ffb43d',h*.78);
      if(h>.3)sparkle(...r.off,'#fff3b7',rn(h*5));
    }
    if((s.act==='cast'||s.act==='grain')&&s.going){
      // В том числе во время затмения блик зовёт смотреть на руку,
      // которая бросит горящее зерно, а не на отведённую косу.
      r.tip=r.off;
      orb(...r.off,19,'#ff9142',s.light*.74);
      return;
    }
    const {time:t,hand,tip}=r;
    if(s.light>.16) {
      const u=.5+.5*sin(t*5);
      g.save(); g.globalAlpha*=s.light;
      for(let i=0;i<3;i++) {
        const q=unit(u*.65+i*.17);
        dot(lerp(hand[0],tip[0],q),lerp(hand[1],tip[1],q),'#fff4bd',2);
      }
      g.restore();
    }
  };
  /* Результат прокола читается по лицу Пряхи. Движение рук и плеч
     ждёт конца броска, чтобы спицы и сеть не ушли с линии удара. */
  function spinnerFeeling(e,s,p){
    /* Рывок пустой рукой. Кисть отлетает вверх, потом Пряха
       разглядывает оборванный конец между пальцами. */
    const age=e.duelT-e.frayAt;
    if(e.state==='hurt'&&age>=0&&age<.7){
      const snap=step(0,.09,age)*(1-step(.11,.29,age));
      const look=step(.13,.33,age)*(1-step(.48,.7,age));
      p.bx-=4*look;p.by+=9*look-9*snap;p.op2=look;
      p.ln-=snap*8;p.nod+=look*34;p.wa+=look*29;
      p.jaw=.84*snap;p.face=look>.4?'mad':'wow';return;
    }
    const t=e.duelT-e.feltAt;
    if(!(t>=0&&t<.77)||e.dead||e.state==='die'||e.state==='change')return;
    const k=step(0,.1,t)*(1-step(.39,.77,t));
    const free=s.hit?step(.36,.6,s.u):s.w?0:1;
    const h=k*free;
    if(e.feeling==='hit'){
      /* Смотрит сверху вниз и прикрывает смешок тыльной стороной кисти. */
      const breath=.5+.5*cos((t-.18)*27);
      if(k>.3)p.face='glad';
      p.nod-=k*(14+8*breath);p.ln-=7*h;p.hy-=h*(1.8+breath);
      p.jaw*=1-k;p.bx=lerp(p.bx,9,h);p.by=lerp(p.by,.4-breath,h);
      p.op2=lerp(p.op2,.77,h);p.wa+=19*h;
    }else if(e.feeling==='miss'||e.feeling==='block'){
      /* Сначала ищет цель взглядом, потом сжимает пальцы в кулак. */
      const seek=e.feeling==='miss'?1-step(.2,.44,t):0;
      if(k>.24)p.face=seek>.5?'doubt':'mad';
      p.nod+=k*(17*seek-6);p.hdx+=h*2*seek;p.ln+=h*(10*seek-2);
      p.by-=h*5;p.bx-=h*3;p.op2*=1-h;p.wa-=h*21;
    }else if(e.feeling==='break'){
      /* Роняет руку с веретеном, на миг теряет равновесие. */
      if(k>.2)p.face='dizzy';
      p.nod+=k*13*sin(t*14);p.jaw=lerp(p.jaw,.42,k);
      p.tw+=h*.5;p.ln+=h*4;p.wa+=h*23;p.ax-=h*5;p.ay+=h*4;
    }else if(e.feeling==='wound'||e.feeling==='parried'){
      const gasp=1-step(.13,.33,t),parry=e.feeling==='parried';
      if(k>.22)p.face=gasp>.52?(parry?'wow':'pain'):'mad';
      p.nod-=k*(29*gasp-7);p.jaw=lerp(p.jaw,.9*gasp,k);
      p.ln-=h*11*gasp;p.tw-=h*.38;p.hx-=h*2*gasp;
      p.wa+=h*(parry?31:14);p.bx-=h*9;p.by+=h*(parry?5:10);
      p.op2=lerp(p.op2,gasp,h);
    }
  }

  /* Грудь и кисти в масштабе рыцаря. Веретено проходит под локтем
     свободной руки и вперёд от лица, нить при броске уходит с пальцев. */
  const spindle={...POSE_OF.spinner,ax:10.4,ay:9,wa:-30,bx:14,by:-6,op2:.7};
  Object.assign(lords.spinner,{
    idle:idle('sgSilkIdle',spindle,{hy:-18,by:-4.6,ay:9.6,nod:4,ln:1,wa:-25},
      {hy:-18.6,by:-5.5,ay:8.6,nod:1,ln:2,wa:-31},3.2),
    swing:[keyframes('sgStab',spindle,[
      [0,{}],[.4,{ln:-8,hx:-4,hy:-23,nod:-9,ax:11,ay:8,wa:-57,bx:15,by:-9,op2:1,tw:.18}],
      [.72,{ln:-12,hx:-7,hy:-26,nod:-11,ax:13,ay:5,wa:-76,bx:17,by:-6,op2:1,jaw:.73,tw:.51}],
      [.84,{ln:15,hx:8,hy:-13,nod:11,hdx:2,ax:17,ay:8,wa:22,bx:12,by:4,op2:1,jaw:.6,tw:.76},stab],
      [1.01,{ln:16,hx:8,hy:-12,nod:14,ax:17,ay:9,wa:26,bx:11,by:6,tw:.7}],
      [1.3,{ln:13,hx:6,hy:-13,nod:8,ax:14,ay:9,wa:14,bx:13,by:1,tw:.44}],
      [2,{}]
    ]),.72,.84,1.3],
    rush:[keyframes('sgScuttle',spindle,[
      [0,{}],[.31,{ln:2,hy:-14,hx:-4,nod:-7,wa:1,ax:7,ay:9,bx:12,by:4,tw:.28}],
      [.63,{ln:-8,hy:-12,hx:-7,nod:-8,wa:-34,ax:8,ay:9,bx:16,by:4,tw:-.45}],
      [.79,{ln:15,hy:-12,hx:10,nod:16,wa:21,ax:17,ay:8,bx:12,by:7,tw:.84,op2:.77,jaw:.46}],
      [1.01,{ln:13,hy:-14,hx:8,nod:9,wa:17,ax:15,ay:8,bx:11,by:4,tw:.7}],
      [1.29,{ln:5,hy:-16,hx:4,nod:5,wa:11,ax:12,ay:10,bx:9,by:2}],
      [1.84,{}]
    ]),.63,.79,1.28],
    cast:[keyframes('sgPull',spindle,[
      [0,{}],[.42,{ln:-4,hy:-20,nod:-6,bx:16,by:-12,op2:1,ax:3,ay:12,wa:49},easeOut],
      [.62,{ln:-5,hy:-20.4,nod:-7,bx:16,by:-14,op2:0,ax:2,ay:12,wa:53}],
      [.76,{ln:6,hy:-15,nod:8,bx:12,by:4,op2:0,ax:2,ay:12,wa:62,hdx:1.4},stab],
      [1.1,{ln:7,hy:-15.4,nod:7,bx:12,by:6,op2:0,ax:3,ay:12,wa:59,hdx:1.4}],[1.7,{}]
    ]),.62,.76,1.1],
    shot:[keyframes('sgWeb',spindle,[
      [0,{}],[.3,{ln:-4,hx:-4,ax:10,ay:8,wa:-18,bx:16,by:-7,bb:-2,op2:1}],
      [.68,{ln:-8,hx:-6,hy:-23,nod:-9,tw:.35,ax:12,ay:8,wa:-35,bx:18,by:1,bb:-3,op2:.22}],
      [.84,{ln:3,hx:-6,hy:-15,nod:12,tw:-.54,ax:3,ay:8,wa:40,bx:9,by:1,bb:4,op2:1}],
      [1.01,{ln:6,hx:1,hy:-15,nod:11,ax:8,ay:9,wa:39,bx:15,by:3,bb:4,op2:1}],
      [1.64,{}]
    ]),.68,.84,1.14],
    leap:[keyframes('sgPounce',spindle,[
      [0,{}],[.41,{ln:-2,hy:-13,ax:9,ay:9,wa:11,bx:12,by:7,op2:.1,nod:-9}],
      [.76,{ln:-5,hx:-5,hy:-10,nod:-12,ax:10,ay:9,wa:18,bx:11,by:8,tw:.27}],
      [.86,{ln:1,hx:-1,hy:-16,ax:7,ay:4,wa:-14,bx:15,by:-9,op2:1,nod:17}],
      [.99,{ln:12,hx:8,hy:-11,nod:17,ax:17,ay:4,wa:25,bx:16,by:4,op2:.81}],
      [1.13,{ln:14,hx:8,hy:-9,nod:23,ax:14,ay:6,wa:37,bx:17,by:6}],
      [1.37,{ln:10,hx:6,hy:-13,nod:9,ax:12,ay:9,wa:31,bx:14,by:1}],
      [1.9,{}]
    ]),.76,.99,1.32],
    pose(e,r,s,p){
      /* Таз сидит на головогруди, под ним работают только паучьи лапы. */
      p.stepping=true;
      const k=r.a.L.k;
      p.hy=BONE.hip+(p.hy-BONE.hip)*LOOK.spinner.k/k+(spiderFold(e)-4)/k;
      if(e.state==='sleep'||e.state==='wake'){
        const h=e.state==='sleep'?1:1-step(.1,.79,s.u);
        p.hy+=10*h;p.ln+=5*h;p.nod+=18*h;p.wa+=58*h;p.by+=16*h;p.lid=1-h;
      }
      if(s.die){
        const h=step(.02,.53,s.die);
        p.hy+=6*h;p.wa+=20*h;p.by+=3*h;
      }
      if(s.hit&&(s.act==='shot'||s.act==='cast'&&s.hot)){
        /* Сеть рождается в центре, на высоте northAtP. */
        p.gk=step(.02,.28,s.u)*(1-step(.35,.68,s.u));
        p.g2x=0;p.g2y=-(e.mid??68*.52)-7;p.op2=1;
        p.hx=lerp(p.hx,-11,p.gk);p.ln=lerp(p.ln,1.5,p.gk);
        p.ax=lerp(p.ax,-2,p.gk);p.ay=lerp(p.ay,10,p.gk);
        p.wa=lerp(p.wa,57,p.gk);
      }
      if(e.state==='change'){
        const h=step(.12,.43,s.u)*(1-step(.6,.95,s.u));
        p.hy-=8*h;p.ln-=6*h;p.nod-=25*h;p.by-=10*h;p.wa-=41*h;p.ax+=3.8*h;p.jaw=h;
        p.bx+=3*h;p.op2=h;
      }
      if(e.state==='kneel'){
        const h=step(0,.22,s.u)*(1-step(.74,1,s.u));
        p.hy+=11*h;p.nod+=23*h;p.ln+=7*h;p.ay+=5*h;p.wa+=61*h;p.by+=15*h;p.lid=1-h;
      }
      spinnerFeeling(e,s,p);
    },
  });

  function ferryFeeling(e,s,p){
    if(e.dead||e.state==='die'||e.state==='change')return;
    const age=e.duelT-e.agroundAt;
    if(s.act==='rush'&&s.going&&age>=0&&age<.93){
      /* При посадке на мель клюёт носом, упирается в древко и
         выпрямляется позже, чем успокаивается палуба. */
      const fall=step(0,.13,age)*(1-step(.24,.56,age));
      const brace=step(.16,.33,age)*(1-step(.56,.93,age));
      p.ln+=11*fall+4*brace;p.hy+=4*fall;p.hx+=3*fall;
      p.nod+=29*fall-9*brace;p.jaw=fall;p.flareEye=-fall;
      p.wa+=26*fall;p.ay+=5*brace;p.two=lerp(p.two,1,brace);
      return;
    }
    /* На второй звон некому откликнуться. Прислушивается, оглядывает
       пустую палубу, опускает колокол. Крен и ход ладьи не меняются. */
    const silence=e.duelT-e.emptyBellAt;
    if(silence>=0&&silence<.68&&s.act==='cast'&&(s.hit||s.cool)&&!(e.feltAt>e.emptyBellAt)){
      const listen=step(.04,.19,silence)*(1-step(.44,.67,silence));
      const dip=step(.18,.36,silence)*(1-step(.48,.68,silence));
      p.glance=-listen;p.flareEye=-dip;p.hdx-=2*listen;
      p.nod=lerp(p.nod-9*listen,23,dip);p.ln=lerp(p.ln,7,dip);
      p.ax=lerp(p.ax,14,dip);p.ay=lerp(p.ay,11,dip);p.wa=lerp(p.wa,-34,dip);
      p.bx=lerp(p.bx,9,dip);p.by=lerp(p.by-4*listen,10,dip);
      p.jaw=lerp(p.jaw,.1,dip);
      return;
    }
    const t=e.duelT-e.feltAt;
    if(!(t>=0&&t<.89))return;
    const k=step(0,.12,t)*(1-step(.48,.89,t));
    const h=k*(s.hit?step(.39,.68,s.u):s.w?0:1);
    if(e.feeling==='hit'){
      /* Дважды клацает зубами, запрокинув голову под клобуком. */
      const laugh=.5+.5*cos((t-.19)*22);
      p.nod-=k*(12+16*laugh);p.jaw=lerp(p.jaw,laugh,k);
      p.flareEye=k*(1-2*laugh);p.glance=k;
      p.ln-=h*6;p.hy-=h*1.6*laugh;p.wa-=10*h;
    }else if(e.feeling==='miss'){
      /* Качает головой, проверяя, куда ушёл рыцарь. */
      const swing=sin(t*16);
      p.glance=swing*k;p.flareEye=-k;p.nod+=k*(10+7*swing);p.hdx+=2*swing*h;
      p.ln+=h*4;p.wa+=h*10;p.by+=4*h;p.ax+=3*h;
    }else if(e.feeling==='block'){
      p.glance=k;p.flareEye=-k;p.nod-=k*9;p.ln-=h*3;p.wa+=h*22;
    }else if(e.feeling==='break'){
      /* Дыхание гасит свечи одну за другой. */
      p.dimWicks=k;p.nod+=k*12;p.jaw=lerp(p.jaw,.7,k);
      p.ln+=h*5;p.wa+=h*18;
    }else if(e.feeling==='parried'||e.feeling==='wound'){
      const shock=1-step(.17,.43,t);
      p.jaw=lerp(p.jaw,shock,k);p.flareEye=k*(2*shock-1);
      p.nod+=k*(17-42*shock);p.ln-=h*(11*shock-4);
      p.hx-=h*2.7*shock;p.wa+=h*(13-27*shock);
      if(e.feeling==='parried'){p.glance=-k;p.wa+=h*31;p.nod-=11*k;}
    }
  }

  /* Мертвовод заставляет нос ладьи клюнуть, ведёт таран
     и будит огни в борту. Вызов мёртвых остаётся за колоколом. */
  const helm=POSE_OF.grave;
  Object.assign(lords.ferryman,{
    swing:[keyframes('sgBite',helm,[
      [0,{}],[.31,{ln:-1,hy:1,nod:-7,wa:-105,ax:11,ay:2,bx:11,by:-3,op2:.8}],
      [.64,{ln:-4,hx:-1,hy:1.6,nod:-12,wa:-110,ax:11,ay:-4,bx:14,by:-10,op2:1,bb:3}],
      [.79,{ln:7,hx:4,hy:4,nod:17,wa:-48,ax:13,ay:8,bx:18,by:4,op2:.9,tw:-.5}],
      [1.01,{ln:8,hx:3,hy:3,nod:13,wa:-49,ax:15,ay:9,bx:15,by:6,op2:.64}],
      [1.25,{ln:5,hy:2,nod:3,wa:-65,ax:12,ay:6,bx:9,by:5}],
      [1.78,{}]
    ]),.64,.79,1.26],
    rush:[keyframes('sgDrive',helm,[
      [0,{}],[.43,{ln:1,hy:4,nod:-3,wa:-77,ax:11,ay:8,two:1,tw:.31,f2x:-6}],
      [.71,{ln:-6,hx:-3,hy:5,wa:-63,ax:10,ay:6,two:1,tw:-.6,nod:-7,f1x:9,f2x:-6}],
      [.88,{ln:9,hx:3,hy:5,wa:-32,ax:18,ay:8,two:1,tw:.84,nod:11,f1x:9,f2x:-6}],
      [1.29,{ln:7,hx:3,hy:4,wa:-41,ax:14,ay:7,two:1,tw:.79,nod:5,f1x:9,f2x:-6}],
      [1.58,{ln:2,hx:1,hy:3,wa:-67,ax:8,ay:5,two:.62,tw:.2,nod:13,f1x:8}],
      [1.99,{}]
    ]),.71,.88,1.58],
    shot:[keyframes('sgBoneWake',helm,[
      [0,{}],[.42,{ln:-2,nod:-4,wa:-112,ax:-4,ay:1,bx:14,by:1,op2:.3}],
      [.81,{ln:-3,hx:-3,hy:1,tw:-.55,nod:-14,wa:-122,ax:-6,ay:3,bx:16,by:-14,op2:1,bb:-2}],
      [.97,{ln:8,hx:5,hy:6,nod:28,wa:-99,ax:-4,ay:6,bx:13,by:13,op2:1,bb:-3,f1x:7}],
      [1.23,{ln:6,hx:4,hy:4,nod:21,wa:-95,ax:-3,ay:4,bx:11,by:14,op2:.9,bb:2,f1x:7}],
      [1.81,{}]
    ]),.81,.97,1.25],
    pose(e,r,s,p){
      /* Ступни держатся на помосте, пока палуба уходит из-под них. */
      p.stepping=true;
      /* Для волны посох уходит за спину. При звоне кормчий берёт
         древко двумя руками, затем отпускает его дальней кистью. */
      if(s.act==='shot'&&s.going&&p.ax<8.5)p.wback=true;
      if(s.act==='cast'&&s.going){
        const h=s.w?step(.03,.38,s.u):s.hit?1-step(.03,.29,s.u):0;
        p.ax+=3.8*h;p.ay+=3.2*h;p.tw+=.24*h;
        p.two=s.w?step(.04,.31,s.u):s.hit?1-step(.26,.55,s.u):0;
      }
      if(e.state==='sleep'||e.state==='wake'){
        const h=e.state==='sleep'?1:1-step(.04,.71,s.u);
        p.hy+=5*h;p.ln+=6*h;p.nod+=21*h;p.wa+=27*h;p.lid=1-h;
      }
      if(e.state==='change')Object.assign(p,sample('grToll',.7+2.5*s.u));
      if(s.act==='cast'&&s.going||e.state==='change'){
        const h=r.ship.shallow*(s.w?step(0,.46,s.u):s.hit?1:1-step(.25,1,s.u));
        p.wa+=35*h;p.ay+=5*h;
      }
      if(e.state==='kneel'){
        const h=step(0,.19,s.u)*(1-step(.72,1,s.u));
        p.hy+=8*h;p.ln+=5*h;p.nod+=18*h;p.wa+=46*h;p.lid=1-h;
      }
      ferryFeeling(e,s,p);
    },
    front(e,r,s){
      if(s.die)return;
      const {bell,ship:b,time:t}=r;
      const toll=s.act==='cast'&&s.going,change=e.state==='change';
      const charge=toll?s.light:change?1-step(.23,.82,s.u):0;
      const [x,y]=bell;
      orb(x,y,15,'#ffe79d',.13+.48*charge);
      if(charge>.1)addLight(e.x+x*r.face,e.y+y,51,'#f1ffc4',charge*.73,.14);
      const shot=s.going&&s.act==='shot';
      if(shot){
        const [u,v]=b.at(-16,-9);
        const load=s.w?step(.32,.93,s.u):s.hit?1-step(.32,.6,s.u):0;
        /* Перед волной искры стекают с пальцев в глазницы на борту. */
        if(load>.02&&!G.calm){
          const [X,Y]=r.off;
          g.save();g.globalAlpha*=load;
          for(let i=0;i<14;i++){
            const f=(t*2.7+i/14)%1,d=sin(f*pi);
            const a=lerp(X,-u,f)+d*(4*sin(14*f+t*5)-2),
              h=lerp(Y,v,f)-d*(5+2*cos(14*f+t*5));
            dot(a,h,i%3?'#ac8ac2':'#efe2ff',i%3?1:2);
          }
          g.restore();
        }
        orb(...r.off,15,'#d0baff',load*.66);
        orb(-u,v,21,'#c9afff',load*.9);
        if(load>.3)sparkle(-u,v,'#e1ccff',rn(load*3));
      }
      if(s.w){
        const mark=DUEL.ferryman?.mark(e,r,bell)||(shot?r.off:toll?bell:r.fang);
        glintAt(warningPoint(r,r.screenX,r.screenY,mark,shot?r.head:toll?r.hand:[-b.eye[0],b.eye[1]]),
          e.unblock,windFlash(e,s));
      }
      if(!toll&&!change)return;
      const age=change?e.t:s.hit?e.t-.295*e.dur:s.cool?e.t+.36:-1;
      if(!(age>0))return;
      for(let j=0;j<3;j++){
        const u=(age-j*.125)/.54;
        if(u<=0||u>=1)continue;
        g.save();g.globalAlpha*=(1-u)*.74;
        const d=5+u*50,n=rn(d*5);
        for(let i=0;i<n;i++){
          if(i%15<3)continue;
          const h=i/n*TAU+t*.32;
          dot(x+cos(h)*d,y+sin(h)*d*.74,j?'#8ead68':'#daffab',2);
        }
        g.restore();
      }
    }
  });
  /* Громовник. Крылья и наносник поворачиваются вместе с шеломом.
     У косиц свои цепочки, закреплённые под усами. */
  const cloud=vmat(GD.storm);
  function stormHead(c){
    const {p}=c,sc=.61,at=(x,y,z=0)=>c.at(x*sc,y*sc,z*sc);
    const {dome,plate,line}=detail(at);
    const rod=(a,b,r,s,m,v)=>volStrand(at(...a),at(...b),r*sc,s*sc,m,v);
    dome(-1,1,1,12.6,12.6,7,cloud,12,-.7);
    dome(2,1.7,5,9.34,9.36,6.8,D.ochre,11,.16);
    const jaw=3.45*(p.jaw||0);
    for(let i=0;i<6;i++){
      const x=-6.1+i*3;
      rod([x,4.7,10],[x*.68+1.9,13+jaw+2.7*sin(i*.57),11],3.24,.47,cloud,.13+i*.18);
    }
    plate([[-1,8.2],[9,8],[8,9.4+jaw],[1,9.75+jaw]],13,D.black,.38);
    rod([.8,10.36+jaw,13],[8.1,10.08+jaw,13],1.53,1.26,D.fur,-.33);
    rod([4,6,14],[-4,9.9,13],2.08,.46,D.fur,.14);
    rod([4,6.4,14],[11,8.2,12],2.04,.46,D.fur,.19);
    for(const [x,w] of [[-.8,3],[7.2,3]]){
      dome(x,1.9,12,w+.54,3.6,1.6,D.black,8,-2.14);
      rod([x-3.1,-.38,15],[x+2.7,.1,15],1.21,.86,D.iron,.52);
      eye({...c,at},x+.35,2.3,16.3,2,2,EYE_STORM);
    }
    /* Три гребня на воронёной стали. Дальнее крыло видно из-за лба. */
    dome(-.5,-5.7,4,12.56,8.91,8.3,cloud,14,-.27);
    for(const x of [-7,1,8]){
      rod([-.6,-14,8],[x*.8,-9,12],.67,1.31,D.brass,-.7);
      rod([x*.8,-9.4,12],[x,-2,14],1.31,1.26,D.brass,-.38);
    }
    for(const d of [-1,1]){
      const z=d<0?14:1;
      for(let j=0;j<3;j++){
        const x=d*(18.7+1.6*j),y=-18.7+6.6*j;
        rod([d*10,-3+j*1.6,z+j],[x,y,z+j],2.48,.13,D.fur,(d>0?-.3:.4)-.21*j);
      }
      dome(d*10.4,-2,z+2,2.89,2.69,2.43,D.brass,8);
    }
    rod([-10,-2,15],[4,-2,15],1.72,1.76,D.brass,.07);
    rod([4,-2,15],[11,-1,15],1.78,1.52,D.brass,.02);
    rod([3.5,-2,16],[4.4,6.1,16],1.56,1.12,D.brass,.17);
    plate([[3.5,-7],[6,-3],[3.6,.1],[.8,-3]],17,D.brass,4.1);
    line([[3,-5],[4,-3],[3,-3],[4,-1]],18,D.ice,5);
    braid(c,0,15,D.fur,D.brass,1.12);
    braid(c,1,15,cloud,D.brass,1.05);
  }
  function stormHarness(c){
    const {B,k,p,R}=c;
    volCape(c,cloud,{w:[5.6,9.88],d:[6.44,7.63],from:[113,78],rag:.81,trim:D.brass});
    const hem=volKilt(c,D.wood,{r:[4.9,4.8,5.25],t:.03,len:5.7,long:1.6,thigh:2.6,n:14,fold:.85,v:-.4});
    for(let i=1;i<13;i+=2){
      volLine([hem[1][i],hem[4][i]],D.black,1.2);
      volLine([hem[3][i],hem[3][i+1]],D.brass,3.4);
    }
    collar(c,.04,[4.96,5,5.16],.105,D.wood,.42);
    const pin=B(.08,3.22,4.9);
    volume(id3,...pin,2.54,2.21,1.55,D.brass,7);
    volLine([[0,-2],[-1,0],[1,0],[0,2]].map(([x,y])=>move3(pin,x,y,3)),D.ice,5.2);
    /* Каждая пластина огибает грудь в её повороте. */
    for(const t of [.29,.49,.69]){
      collar(c,t,[4.54+t,4.42,5.8],.098,cloud,.41);
      const edge=[];
      for(let i=0;i<8;i++){
        const a=i*.39;
        edge.push(B(t-.071,(4.97+t)*cos(a),6.21*sin(a)));
      }
      volLine(edge,D.fur,3.2);
    }
    collar(c,.89,[5.8,4.53,6.1],.18,D.fur,.85);
    for(const arm of [c.arm1,c.arm2]){
      sleeveBand(arm,4,7,D.wood,.24);
      sleeveBand(arm,4,5,D.brass,.37);
      sleeveBand(arm,6,7,D.brass,.38);
    }
    for(const leg of [c.leg1,c.leg2]){
      sleeveBand(leg,4,8,D.wood,.23);
      sleeveBand(leg,4,5,D.brass,.24);
      sleeveBand(leg,6,7,cloud,.38);
    }
    for(const [S,z,v] of [[R.S2,-c.z1,-1.44],[R.S1,c.z1+.93*k,0]]){
      const [x,y]=S;
      volume(id3,x,y,z,4.52,4.05,3.6,D.brass,10,v-.12);
      volume(id3,x-.32,y-.21,z+1,3.61,3.11,3.62,cloud,10,v-.25);
      volLine([[0,-2],[-1,0],[1,0],[0,2]].map(([u,w])=>[x+u,y+w,z+5]),D.brass,v+4.75);
    }
    if(p.charge>.12)c.warm=[...R.H1,38,p.charge*.52,cold[4],c.zh1];
  }
  // Подвижный хват длинного копья. В седле древко пропущено за локоть,
  // на земле переходит в обе руки. Острие и след идут по одной оси.
  const stormBolt={...WEAPON.bolt,len:73,hw:4.7};
  function thunderSpear(c,H,a,wl,z){
    const at=toolSpace(H,a,wl,z-.48),{rod,line,dome}=detail(at),n=c.R.W.len;
    const butt=-Math.min(14,(c.Y-H[1]-1)/Math.max(.01,-sin(a)));
    rod([butt,0,0],[n-19,0,0],1.46,1.29,D.wood,-.6);
    line([[butt+1,-.8],[n-20,-.8]],1,D.brass,2.7);
    for(const i of [butt+1,-6,-4,4,6,16,18,n-27,n-25,n-22]){
      rod([i,-1.2,1],[i+.6,1.2,1],.75,.71,D.brass,.38);
    }
    dome(butt,0,0,1.9,1.9,1.64,D.brass,7);
    rod([n-22,0,0],[n-15,0,0],2.27,1.74,cloud,.24);
    for(const d of [-1,1]){
      const lip=[[n-20,2],[n-16,5.6],[n-16,2.3],[n-9,3.8],[n-10,1.1],[n,0]];
      for(let i=0;i<lip.length-1;i++){
        const [u,v]=lip[i],[U,V]=lip[i+1];
        volPoly([at(u,v*d,0),at(U,V*d,0),at(U,0,2.1),at(u,0,2.1)],D.brass,
          (d*cos(a)<0?4.6:2.43)+.47*(i%2));
      }
      line([[n-20,d],[n-17,d*2.7],[n-16,d],[n-10,d*1.72],[n,0]],2.3,D.ice,3.9+c.p.charge*1.4);
    }
    dome(n-20,0,2.7,2.54,2.65,1.67,D.brass,7);
    dome(n-20,0,4.1,1.34,1.35,1,D.ice,7,c.p.charge);
  }
  bulk('sgThunder',{k:1.035,w:6.11,sh:.8,palm:.96,headY:7,neckY:8,headX:1,weapon:'bolt',
    cape:trio(GD.storm,1),hang:{rest:[33,35,32,28,21],blow:.72},
    tails:[0,4].map((x,i)=>({at:'head',x,y:6,len:i?1.64:1.8,rest:[4,3,0],air:.29,
      k:[.28,.2,.17],blow:.41,lo:-.59,hi:.68}))},{
    seed:204,skin:cloud,legSkin:cloud,hand:D.ochre,foot:huntingBoot,arm:humanArm,leg:humanLeg,
    armSkin:()=>D.ochre,headZ:7.1,armZ:7.35,handZ:6.64,farZ:4.7,hipZ:2.92,sw:5.1,
    span:18.3,yaw:.14,neck:[1,4.5,4,-1,5.2],
    body:[[-.2,4,4,4],[.08,4.7,4.1,4.9],[.36,4.54,4.2,5.03],[.77,6,4.4,6.2],
      [.94,5.24,4.46,5.86],[1.08,3.74,4.08,4.7]],
    dress:stormHarness,head:stormHead,tool:thunderSpear
  });
  _heads.sgThunder=new Buf(24,24);
  const thunder=POSE_OF.storm;
  /* Удерживает на весу копьё одной рукой. Другая лежит на холке,
     при вздохе змея передаёт ему заряд. */
  const ride={...thunder,hx:-1,hy:4.7,ln:2,nod:11,ax:8,ay:1,wa:-72,bx:11,by:13,bb:1,f1x:3,f1y:-2,f1p:.45,f2x:-1,f2y:-5};
  const alight=keyframes('sgStormLeapOff',thunder,[
    [0,ride],[.09,{...ride,ln:-4,hx:-3,hy:5.4,nod:-9,wa:-105,ax:-4,ay:-4}],
    [.205,{...ride,ln:8,hx:1,hy:7.8,nod:14,wa:-144,ax:-9,ay:2,bx:10,by:12,f1x:8}],
    [.39,{hy:1,ln:5,tw:-.5,nod:18,wa:-134,ax:-13,ay:-4,bx:13,by:-3,op2:1,f1x:-8,f1y:-4,f1p:-.72,f2x:12,f2y:-7}],
    [.54,{hy:3,ln:-1,tw:.27,nod:16,wa:-86,ax:3,ay:-9,bx:-9,by:-5,op2:1,f1x:10,f1y:-4,f2x:-9,f2y:-6,f2p:-.46}],
    [.699,{hy:1.6,hx:1,ln:6,tw:.5,nod:10,ax:11,ay:4,wa:-85,bx:5,by:14,op2:.67,f1x:8,f2x:-8,f2p:-.7}],
    [.747,{hy:8.8,hx:2,ln:9,tw:.65,nod:27,ax:10,ay:-4,wa:-86,bx:3,by:15,op2:1,f1x:10,f2x:-9,f2p:-.6}],
    [.84,{hy:7.8,hx:2,ln:7,tw:.65,nod:3,ax:11,ay:-5,wa:-86,bx:2,by:15,op2:.7,f1x:10,f2x:-9,f2p:-.6}],
    [1,{}]
  ]);
  function riderGlance(e,r,s,p){
    if(s.die||e.state==='change')return;
    const t=e.duelT-e.feltAt,scale=G.calm?.63:1;
    if(e.state==='tide'){
      // Зов, взгляд к показавшемуся гребню, затем команда к броску.
      const turn=step(.16,.56,e.t)*(1-step(.9,1.08,e.t));
      const shout=step(.84,1.02,e.t)*(1-step(1.16,1.41,e.t));
      p.nod+=turn*28*scale;p.hdx+=turn*1.6*scale;p.jaw=Math.max(shout,p.jaw||0);
      p.face=e.t<.92?'keen,0,1':e.t<1.46?'fury,0,0':'mad,0,-1';
      p.bx=lerp(p.bx,15,turn);p.by=lerp(p.by,6,turn);p.op2=turn;
      return;
    }
    if(t>=0&&t<.84){
      const k=scale*step(0,.13,t)*(1-step(.38,.84,t));
      if(e.feeling==='break'||e.feeling==='wound'||e.feeling==='parried'){
        p.nod+=k*(t<.3?-14:13)*sin(pi*step(t<.3?0:.3,t<.3?.3:.84,t));
        p.hdx-=k*1.45;p.jaw=.82*k;
        p.face=t<.21?'pain,0,0':e.feeling==='break'?'tired,0,1':'mad,0,0';
      }else if(!s.w){
        const proud=e.feeling==='hit';
        p.nod+=(proud?-9:9)*k;p.face=proud?'keen,0,1':'doubt,0,0';
      }
    }else if(!s.hot&&e.state==='move'){
      const watch=step(.32,.54,e.t)*(1-step(.69,.94,e.t));
      p.nod+=watch*16;p.hdx+=watch;
    }
  }
  const stormDive=keyframes('sgStormDive',thunder,[
    [0,{}],[.12,{ln:-4,hx:-1,nod:-9,wa:-111,ax:-4,ay:-7,bx:9,by:-3,op2:.8}],
    [.34,{ln:-3,nod:-18,wa:-86,ax:8,ay:-12,bx:13,by:-9,op2:1,jaw:.46}],
    [.45,{ln:8,hx:3,hy:4,nod:18,wa:-42,ax:13,ay:5,bx:9,by:13,op2:1,f1x:9}],
    [.56,{ln:6,hy:4,nod:9,wa:-32,ax:12,ay:4,bx:10,by:11,op2:.69,f1x:9}],
    [.78,{ln:-6,nod:-21,wa:-89,ax:8,ay:-11,bx:13,by:-8,op2:1,jaw:.83}],
    [.855,{ln:8,hy:6,nod:15,wa:-46,ax:11,ay:5,bx:5,by:16,op2:1,f1x:8}],
    [1,{ln:5,hy:5,nod:21,wa:-36,ax:9,ay:5,bx:5,by:15,f1x:7}]
  ]);
  Object.assign(lords.thunder,{
    cast:[keyframes('sgStormCall',thunder,[
      [0,{}],[.41,{ln:-4,hx:-2,nod:-9,wa:-65,ax:11,ay:-4,bx:9,by:4,op2:.85}],
      [.84,{ln:-6,hx:-1,nod:-22,wa:-79,ax:12,ay:-11,bx:16,by:-6,op2:1,jaw:.73}],
      [1,{ln:7,hy:4,nod:18,wa:-50,ax:11,ay:5,bx:5,by:15,op2:1,f1x:8}],
      [1.32,{ln:6,hy:5,nod:7,wa:-58,ax:10,ay:4,bx:6,by:15,op2:.8,f1x:8}],
      [2,{}]
    ]),.84,1,1.38],
    shot:[keyframes('sgStormHand',thunder,[
      [0,{}],[.31,{ln:-4,hx:-2,nod:-7,wa:-103,ax:1,ay:-9,bx:7,by:-5,op2:.4}],
      [.73,{ln:-5,hx:-4,hy:3,tw:.2,nod:4,wa:-114,ax:-7,ay:-6,bx:10,by:0,bb:5,op2:.21,f2x:-7}],
      [.85,{ln:6,hx:3,hy:2,tw:-.9,nod:1,wa:-101,ax:-12,ay:5,bx:17,by:-1,bb:1,op2:1,f1x:10,f2x:-7}],
      [1.32,{ln:5,hx:4,hy:4,tw:-.8,nod:4,wa:-116,ax:-10,ay:7,bx:15,by:3,op2:.75,f1x:10,f2x:-7}],
      [1.99,{}]
    ]),.73,.85,1.28],
    rush:[keyframes('sgStormSpear',thunder,[
      [0,{}],[.38,{hx:-3,hy:3,ln:3,tw:-.33,ax:1,ay:5,wa:-8,bx:12,by:4,op2:.84,f2x:-6}],
      [.72,{hx:-5,hy:6,ln:6,tw:-.81,ax:-8,ay:7,wa:-2,bx:13,by:4,op2:.7,f1x:8,f2x:-8}],
      [.86,{hx:7,hy:3,ln:7,tw:.9,ax:16,ay:4,wa:4,bx:-9,by:1,f1x:14,f2x:-6,f2y:-4,f2p:-.9}],
      [1.21,{hx:8,hy:5,ln:7,tw:.76,ax:16,ay:5,wa:7,bx:-9,by:6,f1x:14,f2x:-5,f2p:-.44}],
      [1.8,{}]
    ]),.72,.86,1.24],
    leap:[keyframes('sgStormCrash',thunder,[
      [0,{}],[.44,{ln:-3,hx:-3,hy:3,tw:-.61,ax:0,ay:-9,wa:-110,bx:10,by:5,f1x:8,f2x:-8}],
      [.83,{ln:5,hx:-3,hy:6,tw:-.75,nod:-9,ax:-8,ay:-11,wa:-136,bx:12,by:6,op2:1,f1x:8,f2x:-9}],
      [.94,{ln:-4,hx:0,hy:1,tw:.55,nod:22,ax:11,ay:-14,wa:-75,bx:-11,by:-3,op2:1,f1x:12,f1y:-6,f2x:-9,f2y:-4,f2p:-.6}],
      [1.05,{ln:9,hx:14,hy:4,tw:1,ax:20,ay:6,wa:18,bx:3,by:5,two:1,nod:16,f1x:16,f2x:-2,f2p:-.6}],
      [1.37,{ln:8,hx:9,hy:7,tw:1,ax:19,ay:6,wa:18,bx:3,by:5,two:1,nod:7,f1x:16,f2x:-2,f2p:-.6}],
      [2,{}]
    ]),.83,1.05,1.4],
    pose(e,r,s,p) {
      const {going,w,hit,u,act,hot}=s;
      p.arm9=stormBolt;p.charge=s.light;
      if(e.state==='tide'){
        Object.assign(p,sample(stormDive,u));
        s.light=p.charge=step(.05,.34,u)*(1-step(.42,.51,u))+step(.54,.79,u)*(1-step(.85,.96,u));
      }else if(e.state==='kneel'){
        const k=step(0,.14,u)*(1-step(.7,1,u));
        p.hy+=8*k;p.nod+=23*k;p.ln+=5*k;p.wa=lerp(p.wa,-28,k);
        p.by+=9*k;p.ay+=2*k;
      }else if(e.state==='change'){
        Object.assign(p,sample(alight,u));
        const duck=step(.16,.33,u)*(1-step(.52,.67,u))*unit((212-V.h)/43);
        p.hy+=clamp((184-V.h)*.14,0,3.5)*duck;
        p.wa=lerp(p.wa,-162,duck);
        p.ax-=6*duck;p.ay+=5*duck;
        p.stepping=u<.82; p.face=u<.16?'wow,0,1':'mad,0,0';
      }else if(!hot){
        const rear=w?step(.05,.94,u):hit?1-step(.045,.29,u):0;
        const dive=hit?step(.06,.285,u):s.cool?1-step(.12,.98,u):0;
        const y=sin(r.time*2.7),shot=act==='shot',rush=act==='rush',leap=act==='leap';
        const hurt=s.hurt;
        if(going&&act==='cast'){
          const q=w?step(0,.29,u):s.cool?1-step(.52,1,u):1;
          p.hx*=.27;p.hy=ride.hy+.35*p.hy;
          Object.assign(p,{f1x:ride.f1x,f1y:-2,f2x:-1,f2y:-5});
          for(const k in ride)p[k]=lerp(ride[k],p[k]??ride[k],q);
        }else{
          Object.assign(p,ride);
          p.hx+=-rear+1.9*dive;
          p.ln+=-5*rear+(rush?8:shot?4:6)*dive-5*hurt;
          p.hy+=.37*y+1.61*dive;
          p.nod+=-13*rear+7*dive-23*hurt;
          p.wa+=-rear*(leap?67:rush?36:20)+dive*(shot?-28:leap?27:rush?59:18)+2*y;
          p.ax+=(leap?-14:3)*rear+(shot?-16:rush?6:1)*dive;
          p.ay+=-9*rear+3*dive;
          p.op2=shot?rear+dive:.24*dive;
          p.bx+=3*dive;p.by-=2.2*dive;
          p.f1x+=1.3*y+3*rear-3*dive;
          p.smear=null;
        }
        p.stepping=true;
      }else if(going){
        if(act==='shot'||act==='cast'){
          const wave=act==='cast';
          p.smear=null;
          p.gk=hit?step(.025,.25,u)*(1-step(.35,.8,u)):0;
          p.g2x=wave?16:27;p.g2y=wave?-6:-31;
          p.hx+=(wave?2.8:5.8)*p.gk;p.hy+=(wave?3:-2.3)*p.gk;
          if(wave){p.up2=p.gk;p.op2-=.57*p.gk;}
        }
        if(act==='leap'||act==='rush')p.stepping=hit&&u<.6;
        if(!s.ranged&&(hit||s.cool)){
          const jump=act==='leap';
          p.gk=hit?step(jump?.16:.085,.285,u):1-step(0,.37,u);
          p.g1x=jump?36:20;p.g1y=jump?-18:-20;
          p.ln=lerp(p.ln,jump?12:6,p.gk);p.hx=lerp(p.hx,jump?10:4,p.gk);
          p.hy=lerp(p.hy,jump?4.5:2,p.gk);
          p.wa=lerp(p.wa,jump?10:5,p.gk);
          p.two=lerp(p.two||0,act==='rush'?0:.88,p.gk);
        }
      }
      if(hit&&act==='leap'){
        // В седле отводит древко к хвосту, пешим заносит за дальнее плечо.
        const air=unit(-(e.lift||0)/59),tuck=air*unit((224-V.h)/36);
        if(hot){
          p.hy+=clamp((185-V.h)/3,0,7)*tuck;
          p.ay+=3*air+8*tuck;
          p.ax-=12*air;
          p.wa=lerp(p.wa,-167,.69*air+.24*tuck);
        }else{
          p.ax-=6*air;
          p.ay+=3*air+3*tuck;
          p.wa=lerp(p.wa,-169,air*.66+tuck*.26);
        }
      }
      // При соскоке рука проходит над седлом. Когда древко встаёт
      // вертикально, наклоняем его в глубину, не меняя хват и момент удара.
      if(e.state==='change'||!hot){
        const {H1,wa,W,k}=rigOf(0,0,p,r.a.L),up=-W.len*sin(wa);
        const room=V.gy+(G.cam.h||0)+r.a.y+H1[1]-10;
        if(up>0&&up>room){
          p.ay+=Math.min(10,up-room)/k;
          const wrist=rigOf(0,0,p,r.a.L).H1[1]-H1[1];
          p.wl=clamp((room+wrist)/up,.25,1);
        }
      }
      if(!hot||e.state==='change')p.wl=Math.min(p.wl??1,.74);
      riderGlance(e,r,s,p);
      const pain=sin(pi*r.backfire);
      if(pain>.02){
        p.ln-=pain*4.5; p.nod-=pain*21; p.jaw=.61*pain;
        p.face='pain,0,0';
      }
    },
  });
  lords.thunder.front=(e,r,s)=>{
    const q=r.backfire;
    if(q>0){
      const u=1-q;
      const origin=r.mouth||r.off, via=r.dragonEye||r.hand;
      const spark=(a,b,h)=>[lerp(a[0],b[0],h),lerp(a[1],b[1],h)];
      const bolt=u<.26?spark(origin,via,step(0,.26,u)):spark(via,r.tip,step(.26,.66,u));
      g.save();g.globalAlpha*=1-step(.6,1,u);
      if(!G.calm) {
        discharge(origin,u<.26?bolt:via,r.time,8);
        if(u>.26)discharge(via,bolt,r.time,11);
      }
      orb(...bolt,22,'#fff5b0',.79);sparkle(...bolt,'#fffbe4',6);
      g.restore();
    }
    if(e.state==='change'&&s.u>=.705&&s.u<.93) {
      const h=step(.705,.93,s.u);
      g.save();g.globalAlpha*=1-h;
      for(const d of [-1,1])discharge([0,-3],[d*(18+43*h),-2],r.time,13);
      g.restore();
    }
    if(s.hot&&s.going&&s.ranged){
      orb(...r.off,20,'#bcedff',s.light*.82);
      if(s.light>.62&&!G.calm)discharge(r.hand,r.off,r.time,9);
    }
    if (!s.light || G.calm || s.die) return;
    const {tip,hand,time:t}=r;
    if (s.light>.45) {
      g.save(); g.globalAlpha*=s.light;
      const a=r.a.wa;
      for(const f of [-1,1]) {
        const j=(4+2*sin(t*19+f))*f;
        const end=[lerp(hand[0],tip[0],.35)-sin(a)*j,lerp(hand[1],tip[1],.35)+cos(a)*j];
        discharge(tip,end,t+f*.23,10);
      }
      g.restore();
    }
    orb(...tip,26,'#88bdff',.44*s.light);
  };

  /* Камень здоровья пропускает залп с башни, бросок Града и замах
     над головой. Сверяем уже спроецированные точки. */
  draw.stoneView=(x,y,stone,dt)=>{
    const b=G.foes.find(v=>v.boss&&!v.dead),king=b?.saga==='lordking';
    const r=king?b:b&&rigs.get(b);
    const noon=r?.name==='noon'&&V.gy<149;
    const boat=r?.name==='ferryman';
    const vault=r?.name==='jailer'||r?.name==='cook'||r?.name==='skadi';
    if(!b?.saga)return 1;
    const maskAt=(u,v,d)=>{
      if(u<-d||v<-d||u>stone.w+d||v>stone.h+d)return 0;
      // У нижней борозды иной край. Берём фактический силуэт камня.
      const mask=stone.stone;
      if(mask.get(u,v))return 1;
      for(let i=2;i<d;i+=2){
        if(mask.get(u-i,v)||mask.get(u+i,v)||mask.get(u,v-i)||mask.get(u,v+i))return 1-i/d;
      }
      return 0;
    };
    let cover=0;
    if(king){
      if(b.state==='atk'&&b.atk===KRA.hail&&b.arm&&b.tip){
        cover=maskAt(b.wx(b.tip[0])-V.ex-x,b.wy(b.tip[1])+V.gy+V.eh-y,10);
      }
    }else if(boat&&r.time===G.ft&&r.head&&r.bell){
      // Восковые огни двигаются вместе с головой, колокол — на цепи.
      // Держим их видимыми также между двумя взмахами посоха.
      const overlap=([u,v],d)=>maskAt(r.screenX+r.face*u-x,r.screenY+v-y,d);
      cover=Math.max(overlap(r.head,14),overlap([r.head[0],r.head[1]-19],11),
        overlap(r.bell,10),r.tip?overlap(r.tip,9):0);
    }else if(r?.time===G.ft&&(r.name==='surt'&&b.state==='hurt'&&b.duelT-b.quenchedAt<1.12||
             r.name==='siege'&&b.ramStone)){
      const overlap=([u,v],d)=>maskAt(r.screenX+r.face*u-x,r.screenY+v-y,d);
      cover=Math.max(overlap(r.head,17),overlap([r.head[0],r.head[1]-18],13),overlap(r.off,10));
    }else if(!b.dual&&r?.time===G.ft&&(b.state==='wind'||b.state==='attack')){
      if(noon){
        if(b.action==='leap')for(const e of [b,...b.copies]){
          const q=rigs.get(e);
          if(!q||q.time!==G.ft)continue;
          const overlap=(point,d)=>maskAt(q.screenX+q.face*point[0]-x,q.screenY+point[1]-y,d);
          cover=Math.max(cover,overlap(q.head,16),overlap(q.tip,10));
        }
      }else if(r.name==='siege'){
        const m=b.towerMount;
        if(m&&b.action==='shot'){
          const u=b.x+m.dx-V.ex-x,v=b.y+m.dy+V.gy+V.eh-y;
          cover=smooth((stone.w+24-u)/24)*smooth((u+26)/20)*smooth((stone.h+32-v)/18);
        }
      }else if(vault||r.name==='surt'||r.name==='thunder'||r.name==='spinner'){
        const overlap=(point,d)=>maskAt(r.screenX+r.face*point[0]-x,r.screenY+point[1]-y,d);
        const size=r.name==='cook'?20:vault?13:8;
        if(r.head)cover=Math.max(cover,overlap(r.head,r.name==='surt'?14:size));
        if(r.blade||r.tip)cover=Math.max(cover,overlap(r.blade||r.tip,size));
        if(vault&&b.action==='leap'){
          /* Верх каски и древко должны быть видны уже на взлёте.
             При подъёме подхватываем камень чуть раньше. */
          const up=b.state==='wind'?step(.77,1,b.anim):1-step(.03,.16,b.anim);
          if(up)for(const [u,v] of [r.head,r.tip]){
            cover=Math.max(cover,up*overlap([u,v-40],size+10));
          }
        }
      }
    }
    if(r?.time===G.ft&&r.name==='thunder'){
      const points=r.surfHead||(r.mouth&&[r.mouth,r.dragonEye]);
      if(points)for(const [u,v] of points)
        cover=Math.max(cover,maskAt(r.screenX+r.face*u-x,r.screenY+v-y,17));
    }
    // На низком экране прыжок над лунной волной проходит прямо за
    // шкалой. Проверяем ещё и шлем героя, а на размене — обоих близнецов.
    if(P.air){
      const u=P.x-V.ex-x,v=P.y+V.gy+V.eh-y;
      cover=Math.max(cover,maskAt(u,v-39,20),maskAt(u,v-26,15));
    }
    if(b.dual)for(const twin of northR().pair||[]){
      if(twin.dead)continue;
      const p=rigs.get(twin);
      if(p?.time!==G.ft)continue;
      for(const q of [p.head,p.tip])if(q)cover=Math.max(cover,
        maskAt(p.screenX+p.face*q[0]-x,p.screenY+q[1]-y,13));
    }
    b.stoneShade=lerp(b.stoneShade||0,cover,1-Math.exp(-(P.air&&cover?19:11)*dt));
    return 1-.61*b.stoneShade;
  };

  draw.actor=e=>rigs.get(e)?.a;
  /* для своих приёмов каждого владыки: таблица, сборка движений, кисти и живой рисунок */
  Object.assign(draw,{lords,keyframes,rig:e=>rigs.get(e),tools:{orb,dot,stroke,sparkle,wisps,step,unit,ease,glintAt,windFlash,sickle,harvestTool,volume,id3,detail,bulk,D}});
  return draw;
})();
