'use strict';
/* Дьяк. Под рясой на цепочке есть маленькое кадило. При взмахе посохом
   язык бьёт в колокол, угли из кадила указывают на названную могилу. */
headArt('diak',[
  '......11.........',
  '.....14a1........',
  '....143a31.......',
  '...143aA321......',
  '...1344a3321.....',
  '..14233224421....',
  '..13aaaAaabb1....',
  '.123a322211b31...',
  '.13a32110001a2...',
  '.13a210000001a1..',
  '134a1000kkk001b..',
  '123a10kwwk0ww0a..',
  '123a11kwwk0ww0b..',
  '1234a10223k2241..',
  '133a3104454541...',
  '13aa1.0333331....',
  '121....12221.....'
],{'0':hex('#161218'),1:GD.crypt[0],2:GD.crypt[1],3:GD.crypt[3],4:GD.crypt[4],
  a:GD.gold[2],b:GD.gold[4],A:GD.bone[5],w:EYE_BONE});
THIN.add('diak');
const diakCenser=H=>[H[0]+Math.sin(G.ft*3)*2,H[1]+13];
LOOK.diak={...LOOK.grave,k:1.04,head:'diak',headY:3,seed:311,w:5.7,arm:1.9,capeW:5.8,
  fx:{...LOOK.grave.fx,head:null,limb(b,S,E,H,r,part,far,k){
    LOOK.grave.fx.limb(b,S,E,H,r,part,far,k);
    if(!far||part!=='arm')return;
    const [a,v]=diakCenser(H),c=GD.gold;
    for(const d of [1,-1])b.line(H[0],H[1]+1,a+d*3,v-1,c[2]);
    for(let i=0;i<5;i++){b.set(lerp(H[0],a-3,i/5),H[1]+2+i*2,c[4]);}
    b.ellipse(a,v+1,4,3,c[1]);b.ellipse(a+1,v,2.4,2,c[3]);
    b.rect(a-4,v-1,9,1,c[4]);b.rect(a-2,v+3,5,1,c[3]);
    b.rect(a-1,v-2,3,2,hex('#7cc4ad'));b.set(a,v-3,GD.bone[5]);
  }}};
function diakDraw(f){
  const u=f.t/f.castT;
  const p=f.state==='chant'?sample('grToll',u<.55?u*1.29:.71+(u-.55)*4.8):
    sample('grIdle',(G.ft+f.home*.45)%2.6);
  if(f.state==='chant'){
    // Дьяк ниже кормчего. При наклоне приподнимает хват, чтобы конец
    // посоха стукнул о землю, и выносит кадило вперёд за древко.
    p.ay=clamp(p.ay,-5.5,4.6)-Math.max(0,p.hy)*1.8;
    p.bx+=4*knitEase(u,.49,.69)*(1-knitEase(u,.87,1));
  }else if(Math.abs(f.vx)>6)gait(p,f.ph,f.vx,1,{sa:1,sb:1,sway:1,wa:1});
  p.lid=(G.ft+f.home*.027)%3.57<.095?0:1;
  if(f.state!=='chant')northEchoPose(f,p);
  f.paint(p);
}
function diakChoose(f){
  const s=northR();
  // У ещё пустой могилы нет тела для проверки столкновений. Держим место
  // за поющим дьяком до конца молитвы или до прерывающего её удара.
  const held=G.foes.filter(v=>v!==f&&!v.dead&&v.state==='chant'&&v.relic).map(v=>v.relic);
  const open=(x,y,blank=false)=>Math.abs(f.x-x)<258&&Math.abs(f.y-y)<100&&(!DEEP||!walled(f.x,x,f.y,y))
    &&!held.some(q=>Math.abs(q.x-x)<(blank||q.blank?40:32)&&Math.abs(q.y-y)<44);
  const targets=s.bones.filter(h=>!h.rang&&!h.broken&&open(h.x,h.y));
  targets.sort((a,b)=>Math.abs(f.x-a.x)-Math.abs(f.x-b.x));
  f.relic=targets[0]||null;
  f.tolled=false;
  if(f.relic)return true;
  const sleeper=G.foes.find(v=>v.type==='bones'&&!v.dead&&v.state==='sleep'&&open(v.x,v.y));
  if(sleeper){f.relic=sleeper;return true;}
  if(f.bound?.some(v=>!v.dead)||f.waveUnit&&northR().battle?.rest)return false;
  // Если некого будить, достаёт косточки из сумы. Не ставим на игрока,
  // в стену или на край помоста. Пока жив прежний, вторую душу не зовём.
  const posts=[-73,74,-113,110,-49,48,-156,152],candidates=[];
  if(held.length)posts.push(-94,94,-132,132);
  for(const off of posts){
    const x=rn(clamp(P.x+off,Math.max(f.lo+12,61),Math.min(f.hi-12,LEVEL_W-49)));
    const y=f.floor(x);
    if(Math.abs(x-P.x)<46||Math.abs(x-f.x)<28||!open(x,y,true)
      ||f.ledge?.off||!f.ledge&&[x-12,x+12].some(u=>inPit(u))||DEEP&&(rockAt(x,35-y)||rockAt(x,3-y))
      ||northFires(s.id).some(o=>Math.abs(o.x-x)<34&&Math.abs(yOf(o)-y)<64)
      ||G.foes.some(q=>!q.dead&&Math.abs(q.x-x)<25&&Math.abs(q.y-y)<54))continue;
    candidates.push({x,y,blank:true,ledge:f.ledge});
  }
  if(!candidates.length)return false;
  f.relic=candidates[(hash2(f.home,f.cycle,3)*candidates.length)|0];return true;
}
function diakBeat(f,dt){
  if(!f.tolled&&f.t>=f.castT*.54){
    f.tolled=true;snd('hall',f.x,.6);
    const x=f.hand?f.wx(f.hand[0]-23*Math.cos(f.wa)):f.x+f.face*15;
    FX.dust(x,5,6,40,f.floor(x));
    const q=f.relic;
    if(q&&!q.broken&&!q.dead){q.fleck=G.ft;FX.ring(q.x,q.y-3,16,'#c8d697',.33);}
  }
}
function diakToll(f){
  const q=f.relic;f.relic=null;
  f.cool=2.7+.61*hash2(f.cycle,f.home,401);
  if(q?.smashed){
    f.recoilAt=G.ft;foeFeels(f,'doubt',.77,4);f.cool+=.68;snd('tapIron',f.x,.36);
    northMutter(f,'empty-grave','Некому встать.');
  }
  if(!q||q.broken||q.dead||q.ledge?.off||DEEP&&walled(f.x,q.x,f.y,q.y))return;
  if(q.type==='bones'){
    if(q.state==='sleep')q.rise(f.x,0,'bell');
  }else if(!q.blank)northRingBones(q.x,18,q.y);
  else{
    f.pledges=(f.pledges||0)+1;
    const v=sagaCall('bones',q.x,{on:-q.y,ledge:q.ledge,souls:0,noLoot:true,dry:true,slaved:true,
      hpMax:20,lo:f.lo,hi:f.hi,waveUnit:f.waveUnit,birth:(rn(f.home)+f.pledges)%3});
    v.rise(f.x,0,'summon');f.bound=[v];f.cool+=2.6;
  }
}
function diakFlame(f,X,Y){
  const q=f.relic;
  if(f.state!=='chant'||!q||q.dead||q.broken)return;
  const [a,z]=diakCenser(f.hand2||[f.rx+15,f.ry-36]);
  const t=clamp(f.t/f.castT,0,1),start=f.wx(a),v=f.wy(z)-2;
  addLight(start,v,37,'#aff2c2',t*.72,.21);
  if(f.sewn&&t>.49&&t<.73){
    const clapper=attach(f.loc(f.tails[0]),f.roots[0]).at(-1);
    const x=f.wx(clapper.x),y=f.wy(clapper.y)+7;
    const k=knitEase(t,.49,.54)*(1-knitEase(t,.54,.73));
    addLight(x,y,31,'#ffde87',k*.77,.3);
    if(k>.38)northPixel(X(x)-1,Y(y),3,1,'#fff0bd');
  }
  if(q.type==='bones'&&q.state!=='sleep'&&q.state!=='rise')return;
  for(let i=0;i<14;i++){
    const u=(t-.32-.011*i)*2.12;if(u<=0||u>=1)continue;
    const k=hash2(i,rn(f.home),93),arc=Math.sin(Math.PI*u);
    const x=lerp(start,q.x,u)+Math.sin(u*9+i)*3.2*arc;
    const y=lerp(v,q.y-4,u)-arc*(7+17*k);
    northPixel(X(x),Y(y),i%4?1:2,2,i%5?'#86c6aa':'#fffcc9');
  }
  if(t>.41)diakCoals(q,X,Y,knitEase(t,.41,1));
}
// Последние угли из кадила продолжают двигаться, пока сквозь землю
// пробивается первая кость. Метка стягивается к её основанию и гаснет.
function diakCoals(q,X,Y,m,u=0){
  if(u>=.39)return;
  const x=X(q.x),k=1-knitEase(u,0,.39),age=q.newSoul?q.t:0;
  const earth=dx=>Y(q.ledge?-hOf(q.ledge,q.x+dx):DEEP?q.y:ground(q.x+dx));
  addLight(q.x,q.y-9,43,'#94c9b8',.72*m*k,.15);
  for(let i=0;i<11*k;i++){
    const d=(i%2?1:-1)*rn(4+hash2(i,rn(q.x),183)*17);
    const l=(m+i*.32+age*1.25)%1;
    northPixel(x+d*k,earth(d*k)-2-rn(l*m*k*22),1,2,i%3?'#86c6aa':'#c7c893');
  }
  for(const d of [-1,1]){
    const dx=d*(19-2*m)*k,ax=x+dx,ay=earth(dx)-1-4*k;
    northLine(ax+d*6*k,earth(dx+d*6*k)-2,ax,ay,'#4e7260');
    northLine(ax,ay,ax-d*3*k,earth(dx-d*3*k)-1,'#b3deb1');
  }
}

/* В земле не лежат шесть готовых воинов. У каждого отдельно череп, пояс,
   грудина и четыре пары костей. Замыкаем их в суставах той же модели,
   которой они потом дерутся. Движение начинается с пальцев, с меча
   или с головы. Общий звон проходит вдоль ряда волной. */
function boneAssign(f,o){
  const n=rn(f.home*7)+(f.crewName||0);
  f.fleck=0;f.birth=o.birth??Math.floor(hash2(n,43,75)*3);
  f.whistle=hash2(n,17,29);
  f.angle=(f.whistle-.5)*.8;
  if(f.state==='sleep')f.mid=9;
}
const boneU=f=>f.state==='sleep'?0:clamp((f.t-f.gap)/f.lengthT,0,1);
function boneWake(f,origin,delay,kind){
  if(f.dead||f.state==='rise')return;
  f.set('rise');f.face=f.toP();f.aware=true;f.vx=0;f.cool=1.5;
  f.bend=(f.birth+(f.returning||0))%3;
  f.gap=delay||f.whistle*.26;
  f.newSoul=kind==='summon';f.fromSkull=kind==='skull'||!!f.returning;
  if(f.newSoul){
    // Два соседних дьяка могут ударить в колокольцы в один и тот же кадр.
    // Первый начинает сам, остальные подхватывают иным движением.
    const near=G.foes.filter(v=>v!==f&&!v.dead&&v.type==='bones'&&v.state==='rise'&&v.t<.55
      &&Math.abs(v.x-f.x)<340&&Math.abs(v.y-f.y)<60);
    const free=[0,1,2].map(n=>(n+f.bend)%3).find(k=>!near.some(v=>v.bend===k));
    if(free!==undefined)f.bend=free;
    f.gap=[f.gap,.05,.17,.29,.41].find(t=>!near.some(v=>Math.abs(t-v.gap+v.t)<.09))??f.gap;
  }
  f.lengthT=[1.41,1.66,1.28][f.bend]+.16*f.whistle;
  f.callDir=Math.sign(origin-f.x)*f.face||1;
  f.stir=0;f.mid=9;f.alarm();
}
function boneStep(f,dt){
  f.base(dt);if(f.dead||f.state!=='rise')return;
  const u=boneU(f);f.mid=rn(8+14*smooth((u-.24)/.54));
  const cues=[.035,.32,.6,.77,.94],i=f.stir;
  if(i<cues.length&&u>=cues[i]){
    const x=f.x,y=f.y;f.stir++;
    if(Math.abs(x-P.x)<V.w*.55&&Math.abs(y-P.y)<V.h){
      if(!i){snd('crumble',x,.26);FX.dust(x,5,8,36,y);}
      if(i===1){
        snd('crunch',x,.32);
        for(let j=0;j<7;j++)part(x+rnd(-14,14),y-2,rnd(-18,18),rnd(-51,-13),rnd(.22,.37),pick(C.dust),{g:205,floor:false});
      }
      if(i===2){
        const [a,z]=f.hand||[f.rx+8,f.ry-4];
        snd('tapIron',x,.39);FX.sparks(f.wx(a),f.wy(z),f.face,3);
      }
      if(i===3){
        const [a,z]=f.head||[f.rx,f.ry-28];
        snd('groan',x,.32);lamp(f.wx(a),f.wy(z),42,'#93d3b6',.4);
      }
      if(i===4)snd('tapStone',x,.24);
    }
  }
  if(u>=1){f.set('chase');f.mid=22;f.cool=.31+f.whistle*.22;f.lungeT=1.06;}
}
const knitEase=(x,a,b)=>smooth(clamp((x-a)/(b-a),0,1));
function bonePose(f,u,k){
  const grip=sample('skRise',.37),end=pose({...D_IDLE,stepping:true});
  const a=[
    {ln:14,hx:-4,hy:10,hdx:2,hdy:3,nod:21,ax:8,ay:9,wa:-106,bx:17,by:13,op2:1,bb:2,f1x:11,f2x:-8,kn:5},
    {ln:-3,hx:-4,hy:8,tw:-.74,hdx:1,hdy:1,nod:-11,ax:11,ay:-3,ab:1,wa:-114,bx:9,by:5,f1x:9,f2x:-10,kn:2},
    {ln:10,hx:2,hy:6,tw:.78,nod:14,ax:16,ay:6,wa:8,bx:-9,by:10,op2:1,f1x:7,f2x:-13,kn:1}
  ][k];
  if(f.slaved&&f.newSoul&&k===2)Object.assign(a,{ax:13,ay:9,wa:-39,hx:0});
  const start=pose({...grip,...a,stepping:true}),rise=sample('skRise',1.03);
  rise.f1x=a.f1x*.85;rise.f2x=a.f2x*.85;rise.jaw=.95;
  Object.assign(rise,[
    {ax:10,ay:9,wa:-49,ln:6,hy:3.1,nod:12,bx:14,by:13,op2:1,tw:.63,kn:3},
    {ax:8,ay:8,wa:-14,ln:-6,hy:1,nod:-23,bx:-9,by:7,op2:1,tw:-.4},
    {ax:13,ay:-5,wa:-68,ln:-4,hx:5,nod:1,bx:-6,by:9,op2:1,tw:1,kn:2}
  ][k]);
  const p=u<.87?mixPose(start,rise,knitEase(u,.6,.87)):mixPose(rise,end,knitEase(u,.87,1));
  p.stepping=true;p.jaw=Math.sin(knitEase(u,.64,1)*Math.PI);
  if(k===2&&u<.91)p.wa-=Math.sin(Math.PI*knitEase(u,.45,.91))*21;
  return p;
}
function boneDraw(f){
  const u=boneU(f),k=f.state==='sleep'?f.birth:f.bend;
  const p=bonePose(f,u,k);
  const ring=f.newSoul,call=ring&&f.slaved,shrunk=ring||f.fromSkull;
  const skull=call?[.08,0,.12][k]:0;
  const eye=call?skull+.11:ring?.08:f.fromSkull?.03:.24;
  p.lid=u>eye?1:0;
  // Последнюю четверть подъёма уже держит обычный скелет. При передаче
  // совпадают его шея, хват, стопы, колени и угол меча.
  f.paint(p,'bone-stand'+k);
  if(u>=.735)return;
  f.cut=0;
  const q=rigOf(f.rx,f.ry,f.lastP,f.L),b=f.buf.clear(),x=f.rx,y=f.ry;
  const rand=i=>hash2(i,rn(f.home),728);
  const h=f.whistle,d=f.face,turn=f.callDir||1;
  const ease=(a,z)=>knitEase(u,a,z),B=GD.bone;
  const open=i=>!shrunk||u>i*.54+.015;
  // Положение кости до подъёма находит поверхность даже на склоне.
  const enemy=f.type==='bones',limit=enemy?10:4;
  const floor=u=>clamp(f.floor(f.x+d*u)-f.y,-limit,limit);
  const left=(f.lo-f.x)*d,right=(f.hi-f.x)*d;
  const span=ring?1.34:f.fromSkull?.92:.65;
  const lone=(order,a,v)=>{
    // В начале призыва кости ещё под слоем земли. Каждая выходит
    // сквозь линию склона в своё время, затем её увлекает общий взмах.
    const z=order*.54+.015;
    const h=call?lerp(-8,v,ease(z,z+.12)):v;
    // У провала первые обломки поднимаются с твёрдой стороны края.
    const dx=enemy?clamp(a*span,Math.min(0,left,right),Math.max(0,left,right)):a*span;
    return [x+dx,y+floor(dx)-h];
  };
  const path=(target,start,w,bow,side=0)=>[lerp(start[0],target[0],w)+side*Math.sin(w*Math.PI),
    lerp(start[1],target[1],w)-bow*Math.sin(w*Math.PI)];
  const sockets=[];
  // Отдельные плечо и предплечье, бедро и голень, без растягивания кости.
  function partTo(a,z,i,order,far){
    if(!open(order))return;
    const j=i>>1,alpha=rand(i),phi=(alpha>.5?0:Math.PI)+(rand(i+9)-.5)*.42;
    const w=ease(order,.545+order*.39),o=(i%2?-1:1);
    const dx=z[0]-a[0],dy=z[1]-a[1],len=Math.hypot(dx,dy);
    const ax=(a[0]+z[0])/2,ay=(a[1]+z[1])/2;
    const start=lone(order,(rand(i+25)*27-13)+o*6,2+rand(i+30)*3);
    const [cx,cy]=path([ax,ay],start,w,(ring?8:2)+alpha*8,o*4);
    const dir=lerpAng(phi/RAD,Math.atan2(dy,dx)/RAD,w)*RAD;
    const radius=len*.5,cs=radius*Math.cos(dir),sn=radius*Math.sin(dir);
    const c=far?B[1]:B[3],top=far?B[3]:B[5];
    b.capsule(cx-cs,cy-sn,1.17,cx+cs,cy+sn,1.09,c);
    b.line(cx-cs,cy-sn-.46,cx+cs,cy+sn-.46,top);
    for(const n of [1,-1]){
      b.ellipse(cx+cs*n,cy+sn*n,1.52,1.44,c);
      b.ellipse(cx+cs*n+.25,cy+sn*n-.51,1.28,.83,top);
    }
    if(i%2===1){
      if(j<2){
        b.line(cx+cs-2,cy+sn+1,cx+cs+3,cy+sn+1,c,2.1);
        b.line(cx+cs-.5,cy+sn,cx+cs+3,cy+sn,top);
      }else if(j===2){
        b.rect(cx+cs-1,cy+sn-1,4,3,c);
        for(let z=0;z<3;z++)b.line(cx+cs+1,cy+sn+z-2,cx+cs+4,cy+sn+z-3-w*2+z,top);
      }
    }
  }
  const leg0=[.22,.025,.18][k],arm0=[.02,.21,.23][k],steel=[.3,.28,.015][k];
  const L=q.l1,R=q.l2;
  partTo(q.J(R.a),q.J(R.m),0,leg0+.12,true);
  partTo(q.J(R.m),q.J(R.e),1,leg0,true);
  partTo(q.J(L.a),q.J(L.m),2,leg0+.07,false);
  partTo(q.J(L.m),q.J(L.e),3,leg0+.015,false);
  partTo(q.S2,q.E2,4,arm0+.09,true);partTo(q.E2,q.H2,5,arm0,true);
  const chest=[.14,.19,.085][k];
  if(open(chest)){
    const c=ease(chest,.61),v=ease(leg0,.64);
    const [cx,cy]=path([q.cx,q.cy],lone(chest,-5+10*h,9),c,5+7*h,turn*3);
    const [hx,hy]=path([q.hx,q.hy],lone(leg0,-7,4),v,2,-turn*4);
    const size=lerp(.83,1,c);
    f.L.fx.chest(b,{cx,cy,hx,hy,w:q.w*size});
    if(c<1)b.set(cx,cy+3,hex('#a6d9bb'));
  }
  const start=shrunk?0:((k===2?-12:9)+h*3),roll=ease([.19,.02,.28][k],.686);
  if(call?open(skull):!ring||u>.02){
    const src=lone(skull,start,8.5);
    const a=path(q.gc,src,roll,k===1?10:4,turn*(k===0?8:-4));
    const angle=(k===0?.73:k===2?-.69:.18)+f.angle;
    const ht=q.HT;
    const angleNow=angle*(1-roll)+.14*Math.sin(roll*TAU)*(1-roll);
    spin(b,ht.b,...a,ht.ox,ht.oy,angleNow);
    f.head=a;
    if(u>eye){
      // У каждой глазницы свой огонь, даже если на неё приходится
      // четыре светлых пикселя. Вместе с черепом поворачиваем и зрачки.
      for(let i=0;i<ht.eyes.length;i+=2){
        const x=ht.eyes[i]-ht.ox,y=ht.eyes[i+1]-ht.oy;
        sockets.push([a[0]+x*Math.cos(angleNow)-y*Math.sin(angleNow),a[1]+y*Math.cos(angleNow)+x*Math.sin(angleNow)]);
      }
    }
  }
  if(open(steel)){
    const v=ease(steel,.69);
    const w=q.W,pt=path(q.H1,lone(steel,-8,4),v,k===2?10:3.1,-3);
    const a=lerpAng(-3,q.wa/RAD,v)*RAD;
    spin(b,w.b,pt[0]+.5,pt[1]+.5,w.px,w.py,a,q.wk,null,q.wl);
    f.hand=pt;f.tip=[pt[0]+w.len*Math.cos(a),pt[1]+w.len*Math.sin(a)];
    b.rect(pt[0]-1,pt[1]-2,3,4,B[2]);b.rect(pt[0],pt[1]-2,2,2,B[4]);
  }
  partTo(q.S1,q.E1,6,steel+.075,false);partTo(q.E1,q.H1,7,steel,false);
  // Buf.set пропускает прозрачный цвет. Освобождаем и строку самой
  // поверхности под однопиксельную обводку, которую даст finish().
  if(enemy)for(let i=rn(x)-42;i<=rn(x)+57;i++){
    const lo=rn(y+floor(i-x));
    for(let j=lo;j<b.h;j++)b.d[j*b.w+i]=0;
  }
  f.eyes=[];
  // Рука с мечом проходит перед головой, огонь не проступает сквозь неё.
  for(const [x,y] of sockets){
    let best=4,spot;
    for(let i=rn(x)-2;i<=x+2;i++)for(let j=rn(y)-2;j<=y+2;j++){
      const d=(i+.5-x)**2+(j+.5-y)**2;
      if(d<best&&b.get(i,j)===EYE_BONE){best=d;spot=[i,j];}
    }
    if(spot)f.eyes.push(...spot);
  }
  f.finish();
}
