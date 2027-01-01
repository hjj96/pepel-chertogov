'use strict';
/* Выстрелы, предупреждения и чары. Координата знака фиксируется заранее.
   Внутри замедления время полёта и время знака замедляются вместе. */
const NORTH_COL = {ice:'#97e4ff',fire:'#ff8a36',storm:'#92c7ff',blood:'#ff5865',venom:'#a9d970',web:'#fff0cc',toll:'#92d3b9',rock:'#e6b987',shackle:'#cc9551',dark:'#c9afff',arrow:'#edcf82'};
const northR = ()=>LAND.runtime;
function northPixel(x,y,w,h,c){g.fillStyle=c;g.fillRect(rn(x),rn(y),w,h);}
function northLine(x,y,u,v,c,w=1){
  const n=Math.max(Math.abs(rn(u-x)),Math.abs(rn(v-y)),1);
  g.fillStyle=c;
  for(let i=0;i<=n;i++)g.fillRect(rn(lerp(x,u,i/n)),rn(lerp(y,v,i/n)),w,w);
}
function northLineBolt(x,y,v,t,c){
  const n=Math.max(2,Math.ceil(Math.abs(y-v)/12));
  let a=x,b=y;
  for(let i=1;i<=n;i++){
    const q=i/n, u=x+(i===n?0:rn((hash2(i,t,13)-.5)*22)),r=rn(lerp(y,v,q));
    g.globalAlpha=.35;northLine(a-2,b,u-2,r,c,5);g.globalAlpha=1;
    northLine(a-1,b,u-1,r,c,3);northLine(a,b,u,r,'#fcffff');
    if(i%4===2){const z=u+(i%3?16:-19);northLine(u,r,z,r-8,c);northLine(z,r-8,z+5,r-16,c);}
    a=u;b=r;
  }
}
function northOmen(kind,x,delay=1,r=17,o={}){
  const q={x,y:ground(x),t:0,delay,r,kind,dmg:17,...o};
  northR().marks.push(q);return q;
}
function northBolt(src,kind,x,y,vx,vy,dmg=14,o={}){
  const q={src,kind,x,y,vx,vy,dmg,age:0,beat:src?.beat,...o};
  northR().bolts.push(q);return q;
}
function northAtP(f,kind,speed,dmg=14,offset=0,o={}){
  const x=o.x??f.x,y=o.y??(f.y-f.mid-7),dx=P.x-x,dy=P.y-22-y,dist=Math.max(1,Math.hypot(dx,dy));
  return northBolt(f,kind,x,y,dx/dist*speed,dy/dist*speed+offset,dmg,o);
}
function northWound(f,n,o={}){
  if(!f||f.dead||!foeAlive(f)||still(f)&&f.boss)return 'none';
  const d=Math.sign(f.x-P.x)||P.face;
  return f.hurt({dmg:rn(n),dir:d,poise:13,cut:-8,w:1,push:50,...o});
}
function northDamage(kind,o){
  const r=strikePlayer(o);
  if(o.parry||r==='hit'||r==='broken')o.src?.readDefence?.(r,o.it?.beat??o.src.beat);
  if(r!=='parry')o.src?.reactTo?.(r==='hit'||r==='broken'?'hit':r==='block'?'block':'miss');
  if(r==='hit'&&P.hp>0){
    if(ELC[kind])soakEl(P,kind,kind==='ice'?.6:.42);
    if(kind==='web'||kind==='shackle') {
      northR().snare=kind==='shackle'?2.4:1.55;
      northR().rope=kind==='shackle'?o.src:null;
      if(kind==='shackle')snd('chain',P.x,.92);
    }
  }
  return r;
}
function northReflect(m){
  if(!P.air||P.state==='die'||!(ATK[P.state]||P.state==='art'||P.state==='plunge'||P.state==='air'))return false;
  const s=northR();
  const target=G.foes.filter(f=>!f.dead&&(!f.boss||G.inBoss)&&f.state!=='sleep').sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0];
  const x=P.x,y=P.y-28;
  if(s.id==='storm'){m.reflectedY=y;m.reflectedX=x;}
  if(m.chain&&m.src?.saga==='thunder')thunderOpen(m.src,m.chain,true);
  if(target){
    const dx=target.x-x,dy=target.y-target.mid-y,d=Math.max(1,Math.hypot(dx,dy));
    northBolt(null,'storm',x,y,540*dx/d,540*dy/d,130,{friend:true,target,returned:true});
    if(target.saga==='thunder'&&G.taken.stormVoice&&!s.once.echo){
      s.once.echo=true;
      later(.29,()=>{
        if(northR()!==s||!G.inBoss||target.dead)return;
        northBolt(null,'storm',x-11,y-22,540*dx/d,540*dy/d,130,{friend:true,target,returned:true});
        snd('gem1',x);FX.ring(x-11,y-22,26,'#edc175',.37);
      });
    }
  }else { P.might=1;s.charged=8; }
  P.inv=Math.max(P.inv,.45);snd('parry');FX.ring(x,y,56,'#acddff',.38);FX.text(x,y-38,'Возвращено!',hex('#bceaff'));
  freeze(.09);G.slow=.36;buzz('parry');return true;
}
function northImpact(m){
  const s=northR(), {x,y,r,kind,src}=m,c=NORTH_COL[kind];
  if(m.safe)return;
  if(m.scree&&innImpact(m))return;
  if(kind==='storm'){
    if(s.id==='storm'&&wireCheck(s,m))return;
    if(Math.abs(x-P.x)<r+6&&northReflect(m))return;
    snd('rumble',x);snd('thunder',x);G.glare=G.calm?.08:s.id==='storm'?.15:.32;
    shake(3);kick(0,4);lamp(x,y-35,123,'#a8dafa',.37);FX.sparks(x,y,-1,18);
    for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-x)<r+f.r)northWound(f,85,{poise:65,heavy:true,over:true});
  }else if(kind==='rock'){
    FX.stone(x,y,16,95);kick(0,3);snd('stone',x);
    for(const f of G.foes)if(!f.boss&&!f.dead&&Math.abs(f.x-x)<r)northWound(f,110,{poise:55});
  }else{
    FX.ring(x,y-4,r,c,.29);snd(kind==='fire'?'fire':'swing2',x,.55);
    lamp(x,y-22,60,c,.34);
    if(kind==='web'&&m.eggs)sagaCall('spider',brink(x,20),{aware:true,minion:true});
  }
  if(Math.abs(x-P.x)<r+5&&(kind==='storm'||kind==='rock'||Math.abs(P.y-y)<(m.low?42:77))){
    const hit=northDamage(kind,{dmg:m.dmg,x,src,stam:27,push:m.push||96,unblock:m.unblock??true,low:m.low,parry:false,fell:m.fell});
    if(hit==='hit')m.onHit?.();
  }
}
function northMagicStep(dt){
  const s=northR();
  for(const m of s.marks){
    m.t+=dt;
    if(m.t>=m.delay&&!m.done){m.done=true;northImpact(m);}
  }
  s.marks=s.marks.filter(m=>m.t<m.delay+.34);
  for(const b of s.bolts){
    if(b.dead)continue;
    if(b.kind==='shackle'&&!b.friend&&b.src?.dead){b.dead=true;continue;}
    b.age+=dt;
    if(b.watch&&b.friend&&passReturn(b))continue;
    // Если всадник нырнул в тучу, вести ответный разряд над её краем.
    // Он догонит всадника сразу после выныривания или касания земли.
    if(b.friend&&b.kind==='storm'&&b.target?.saga==='thunder'&&!b.target.dead&&
      (b.target.state==='bank'||b.target.state==='change'&&b.target.immune())){
      const f=b.target,dx=f.x+18*f.face-b.x,dy=-42-b.y;
      const k=Math.min(1,dt*480/Math.max(1,Math.hypot(dx,dy)));
      b.x+=dx*k;b.y+=dy*k;
      continue;
    }
    if(b.target&&!b.target.dead){
      const dx=b.target.x-b.x,dy=b.target.y-b.target.mid-b.y,d=Math.max(1,Math.hypot(dx,dy));
      b.vx=dx/d*480;b.vy=dy/d*480;
    }
    b.x+=b.vx*dt;b.vy+=(b.gravity||0)*dt;b.y=b.low?ground(b.x)-6:b.y+b.vy*dt;
    if(DEEP&&(rockAt(b.x,-b.y)||shutAt(b.x-b.vx*dt,b.x,-b.y-1,-b.y+1))){b.dead=true;continue;}
    if(b.age>4||b.x<0||b.x>LEVEL_W||(!DEEP&&!b.low&&b.y>ground(b.x)+8)){b.dead=true;continue;}
    if(b.friend){
      for(const f of G.foes)if(!f.dead&&foeAlive(f)&&(!f.boss||G.inBoss)&&(!b.target||b.target===f)&&Math.abs(b.x-f.x)<(f.r||9)+9&&Math.abs(b.y-f.y+f.mid)<f.mid+12){
        if(f.saga==='thunder'&&b.kind==='storm')f.reboundUntil=G.ft+.52;
        northWound(f,b.dmg,{poise:61,w:1.6,heavy:true,dir:Math.sign(b.vx)});
        if(ELC[b.kind])soakEl(f,b.kind,.74);
        b.dead=true;
        if(b.ford&&b.kind!=='storm'){FX.sparks(b.x,b.y,Math.sign(b.vx),3);snd('hitMail',b.x,.34);}
        else{FX.ring(b.x,b.y,42,NORTH_COL[b.kind],.23);snd('hitBig');}
        break;
      }
    }else if(Math.abs(b.x-P.x)<(b.kind==='shackle'?13:11)&&Math.abs(P.y-b.y-21)<25){
      const hit=northDamage(b.kind,{src:b.src,x:b.x-Math.sign(b.vx)*16,dmg:b.dmg,stam:20,push:b.push||70,parry:!b.unblock,unblock:b.unblock,low:b.low,it:b});
      if(hit==='parry'){
        northFanGuard(b,s.bolts);
        b.friend=true;b.dmg=rn(b.dmg*3.4);b.vx*=-1.42;b.vy*=-1.42;b.gravity=0;b.age=0;
        if(!b.low&&b.src&&!b.src.dead)b.target=b.src;
      }else b.dead=true;
    }else if(b.hunt&&!b.passed&&(b.x-P.x)*Math.sign(b.vx)>12){
      b.passed=true;b.src?.reactTo?.('miss');
    }
  }
  s.bolts=s.bolts.filter(b=>!b.dead);
}
function northMagicDraw(X,Y,w){
  const s=northR(),t=G.ft;
  for(const m of s.marks){
    const x=X(m.x),y=Y(m.y),r=m.r,u=clamp(m.t/m.delay,0,1),c=NORTH_COL[m.kind];
    if(x<-100||x>w+100)continue;
    if(m.slag){surtMark(m,x,y);continue;}
    if(m.kind==='storm'&&s.id==='storm'){wireMark(m,X,Y);continue;}
    if(m.hail)huntHail(m,X,Y);
    if(!m.done){
      const blink=.58+.34*Math.sin(10*t+u*5);
      g.globalAlpha=.25+.42*u;northPixel(x-r,y-2,2*r,3,c);g.globalAlpha=1;
      for(const d of [-1,1]){
        northPixel(x+d*r-1,y-6,2,6,c);northPixel(x+d*r*(1-u)-1,y-3,3,2,'#fff6d8');
        for(let i=0;i<5;i++){
          const a=((t*1.35+i*.21)%1);g.globalAlpha=(1-a)*.91;
          northPixel(x+d*(i*3+2)+Math.sin(a*8),y-6-24*a,1,2,c);
        }
      }
      g.globalAlpha=1;
      if(m.kind==='storm'){
        if(!G.calm)glowAt(g,x,y,34,'116,187,255',blink*.6);
        for(let i=0;i<11;i++){const k=(i*.107+t*.8)%1;northPixel(x+Math.sin(k*21)*4,y-8-122*k,1,2,'#c6f4ff');}
        if(u>.75)northLineBolt(x,y-29,y-4,rn(t*11),c);
      }
      if(m.kind==='web'&&m.src?.saga!=='spinner'){const k=rn(y-20-104*(1-u));northLine(x,0,x,y,'#b32c37');northLine(x-4,k-22,x,k+12,'#ffc4c5',2);northLine(x+4,k-22,x,k+12,'#db6862',2);}
      if(m.kind==='rock'){
        const v=y-8-195*(1-u*u*u);
        if(m.scree){innBoulder(x,v,u,rn(m.x)%3);continue;}
        for(let j=-13;j<=12;j++){const h=rn(Math.sqrt(178-j*j));northPixel(x-h,v+j,2*h,1,j<-9?'#b8a585':j<2?'#766650':'#463d34');}
      }
    }else{
      const k=Math.max(0,1-(m.t-m.delay)/.34);
      if(m.kind==='storm'&&k>.35)northLineBolt(x,y,-10,rn(t*16),c);
      if(m.kind==='ice'||m.kind==='fire'){
        g.globalAlpha=k;for(let i=-2;i<=2;i++){const j=x+i*rn(r*.37);northLine(j,y,j+rn(Math.sin(i)*6),y-12-26*k,c,4);northLine(j,y,j+rn(Math.sin(i)*6),y-12-26*k,'#ffeec7');}
      }
      g.globalAlpha=k;northPixel(x-r,y-2,r*2,3,c);g.globalAlpha=1;
    }
  }
  for(const b of s.bolts){
    const x=X(b.x),y=Y(b.y),c=NORTH_COL[b.kind],d=Math.sign(b.vx)||1;
    if(x<-50||x>w+50)continue;
    if(b.ford&&b.kind==='rock'){
      northPixel(x-2,y-2,5,4,'#221b19');northPixel(x-1,y-2,3,3,'#9b8c74');northPixel(x,y-2,2,1,'#e1d3b1');continue;
    }
    if(b.slag){surtTongue(b,x,y,d);continue;}
    if(b.hunt){passArrow(X,Y,b);continue;}
    if(b.towerShot){siegeArrow(X,Y,b);continue;}
    if(b.shuttle){silkGateShot(X,Y,b);continue;}
    if(b.kind==='shackle'){ironsThrown(X,Y,b);continue;}
    if(b.kind==='web'){silkThrown(X,Y,b);continue;}
    if(b.kind==='arrow'){
      northLine(x-16*d,y-b.vy*.04,x,y,'#bf9561');northPixel(x-14*d,y-2-b.vy*.04,3,4,'#98432c');
    }else{
      const tone=b.kind==='ice'||b.kind==='storm'?'126,181,255':b.kind==='fire'?'255,104,30':'244,212,159';
      glowAt(g,x,y,b.friend?23:14,tone,.66);
      const tail=b.src?.school?Math.min(b.age,.052):.052;
      northLine(x-b.vx*tail,y-b.vy*tail,x,y,c,2);
      if(b.kind==='storm'&&(!b.src?.school||b.age>.047))northLineBolt(x,y-12,y+10,rn(G.ft*18),c);
      if(b.low)for(let i=0;i<6;i++)northLine(x-i*3*d,y+4,x-(i*3+4)*d,y-12+i*2,c,2);
    }
    northPixel(x-2,y-2,5,5,c);northPixel(x-1,y-1,3,3,'#fffbe8');
  }
  if(s.snare>0&&s.rope){if(!s.rope.dead)ironsHeld(X,Y,s);}
  else if(s.snare>0){
    silkBound(X,Y,s.snare);
  }
}


/* Маги различаются цветом нити и вырезом капюшона. Колдовство видно по
   начертанию знака. Задетый маг теряет заклинание и отпускает нить. */
const NORTH_MAGES = {rune:'fire',seer:'venom',dark:'dark',clerk:'toll',mirror:'ice',puppet:'blood',spitter:'web'};
const NORTH_SIGILS = {
  fire:[-6,5,-4,-1,0,-8,2,1,6,-3,6,5,0,8,-6,5],
  ice:[-7,1,0,-8,7,1,0,8,-7,1,7,1],
  storm:[-4,9,3,-8,6,-2,3,-8,-4,-6],
  venom:[-8,-4,0,5,8,-4,1,-1,0,7],
  dark:[-5,-7,-5,7,0,2,5,7,5,-7,-5,2],
  blood:[-6,7,-4,-7,0,1,4,-7,6,7]
};
function northSigil(x,y,kind,t){
  const points=NORTH_SIGILS[kind]||NORTH_SIGILS.dark,c=NORTH_COL[kind];
  const n=points.length/2-1;
  // Тонкая тень сохраняет начертание на светлом небе и на снегу.
  for(let edge=1;edge>=0;edge--){
    g.globalAlpha=edge?.45:1;
    for(let i=0;i<n;i++){
      const u=clamp(t*n-i,0,1);if(!u)break;
      const j=i*2,a=points[j],b=points[j+1];
      northLine(x+a-edge,y+b-edge,x+lerp(a,points[j+2],u)-edge,y+lerp(b,points[j+3],u)-edge,edge?'#1a1323':c,2+edge*2);
    }
  }
  if(t>.92)northPixel(x,y,2,2,'#fffada');
}
// Ветви навершия расходятся на конце посоха. Сердце камня ещё
// на две точки дальше кончика и на одну выше оси древка.
function northStaffGem(f){
  if(!f.tip||!Number.isFinite(f.wa))return {x:f.x+f.face*10,y:f.y-61};
  const [a,b]=f.tip,c=Math.cos(f.wa),s=Math.sin(f.wa);
  return {x:f.wx(a+2*c+s),y:f.wy(b+2*s-c)};
}
// Складки приглушены в тени плаща. По поясу можно узнать ремесло,
// даже когда руны над посохом ещё нет.
function northMageRobe(b,q,role,D,trim){
  const at=gown(b,q,D,{y0:-2,w1:9.4,lift:1,lines:[-.66,-.3,.1,.6]});
  const x=rn(q.hx),y=rn(q.hy);
  seam(b,at,.94,-.94,.94,D[1]);
  b.rect(x-6,y-1,12,2,D[0]);b.rect(x-1,y-1,3,2,trim);
  if(role==='rune'){
    for(const i of [-1,0,1]){
      const u=x+i*4,v=y+(i?4:6);
      b.rect(u,y+1,1,v-y-1,GD.linen[1]);
      b.rect(u-1,v,3,4,GD.bone[3]);b.rect(u,v+1,1,2,D[1]);
    }
  }else if(role==='seer'){
    b.rect(x-5,y,5,5,GD.felt[2]);b.rect(x-4,y,3,1,GD.gold[2]);
    for(let i=0;i<3;i++){
      const u=x+2+i,v=y+6-i;
      b.path([x+3,y,u,v,u+1,v+2],D[3]);b.set(u+1,v+1,trim);
    }
  }else if(role==='puppet'){
    for(const i of [-1,1])b.path([x+i*5,y,x+i*4,y+4,x+i*2,y+5,x,y],trim);
    b.rect(x-1,y+3,2,6,D[2]);b.rect(x-2,y+8,4,1,trim);
  }else if(role==='mirror'){
    const [u,v]=at(.1,.69);
    b.path([x,y,u-3,v-3,u,v,u+3,v-3,x,y],D[4]);
    b.set(rn(u),rn(v)-3,trim);seam(b,at,.88,-.92,.92,D[3]);
  }else{
    for(const i of [-1,1]){
      const [a,z]=at(i*.25,.9);
      b.path([x+i,y+1,a,z,a+i*2,z-2],D[3]);
    }
    b.rect(x,y+2,1,3,trim);
  }
}
// Силуэт задаётся до того, как Actor построит скелет и цепочки ткани.
// Поэтому при повороте и падении у каждой школы остаётся своя одежда.
const NORTH_COWL={},NORTH_STAFF={};
const NORTH_CUT={
  rune:  {k:1.02,w:5.9,capeW:6.8,lean:-2,angle:-81,step:5},
  seer:  {k:.935,w:5.6,capeW:5.3,lean:5,angle:-74,step:4},
  dark:  {k:1.15,w:6.1,capeW:8.1,lean:-3,angle:-92,step:6},
  mirror:{k:1.08,w:5.2,capeW:5.9,lean:-1,angle:-85,step:4},
  puppet:{k:.97,w:5.8,capeW:6.4,lean:6,angle:-69,step:7}
};
{
  function hood(role,eye,tints,top){
    const c=ramp(tints),head='cowl'+role,cut=NORTH_CUT[role];
    headArt(head,[...top,
      '..122233343321...',
      '.12332234443321..',
      '.12323441114332..',
      '1232341000001431.',
      '12324100kkkkk043.',
      '1223410kwwkkww04.',
      '1232410kwwkkww03.',
      '1233410001110013.',
      '1222342122331131.',
      '112223434443231..',
      '12111223332341...',
      '11...11122a21....'
    ],{0:hex('#181421'),1:c[0],2:c[1],3:c[2],4:c[3],a:c[4],w:eye});
    THIN.add(head);
    const coat=c.map((p,i)=>mix(p,GD.crypt[i],.42)),trim=mix(c[3],c[4],.17);
    const tails=role==='rune'?LOOK.runner.tails:
      role==='seer'?[tress(-4,4,4,three(GD.linen,1),{w:[2,1.3],rest:[10,5,2],end(b,e){
        b.rect(e.x-1,e.y-2,3,2,GD.gold[2]);b.set(e.x,e.y-2,GD.gold[4]);
      }})]:
      role==='puppet'?[tress(-5,-4,4,three(c,1),{rest:[48,25,12],w:[1.6,.72]})]:null;
    NORTH_COWL[role]=LOOK[head]={
      ...LOOK.runner,k:cut.k,w:cut.w,capeW:cut.capeW,tails,
      head,headY:1,cape:c.slice(0,3),torso:cloth(three(coat,0)),sleeve:three(coat,0),
      cuff:three(c,1),belt:[coat[0],trim],
      fx:{limb:bellSleeve(coat,c[2]),chest:(b,q)=>northMageRobe(b,q,role,coat,trim)}
    };
  }
  hood('rune',EYE_SOL,'#301915 #623015 #a4501c #e49835 #ffde93',[
    '...44............','..42344..........','..4123344........',
    '.a1.1233343......','....12332343.....','...1223343343....'
  ]);
  hood('seer',EYE_GRAVE,'#132521 #244639 #457045 #94b954 #ead992',[
    '...3.....44......','...343..34.......','....343343.44....',
    '....23334a43.....','...123434332.....','..12233334432....'
  ]);
  hood('puppet',HEADPAL.o,'#2d1220 #5c172d #932038 #e4564a #ffd691',[
    '....3444.........','...4332344.......','..432123234......',
    '..31.1232344.....','..a..12323343....','....112322234....'
  ]);
  hood('dark',EYE_KING,'#171125 #302046 #5b4080 #a173df #eed3ff',[
    '..3..........4...','..23........34...','..123..4...34....',
    '..1234.34.334....','..12334323434....','...1123334333....'
  ]);
  hood('mirror',EYE_RUNE,'#18243a #2a4968 #507da1 #a3d8e9 #e8fafa',[
    '........4........','.......4a3.......','......43a23......',
    '.....4334323.....','....433242323....','...33323432323...'
  ]);
  // Ладонь и фокус заклинания занимают одни и те же клетки при любой
  // форме навершия. Камень лежит в точке (53,9) до поворота древка.
  const base=WEAPON.runestaff;
  for(const kind in NORTH_SIGILS){
    const c=hex(NORTH_COL[kind]),b=new Buf(base.b.w,base.b.h);
    b.blit(base.b,0,0,false,(p,x)=>x<49?p:p===GD.teal[2]?mix(c,INK,.66):
      p===GD.teal[3]?mix(c,INK,.36):p===GD.teal[5]?c:p===EYE_RUNE?hex('#fff9dc'):p);
    NORTH_STAFF[kind]={...base,b};
  }
  function focus(role,shade,rows,pal){
    const b=new Buf(base.b.w,base.b.h);
    b.blit(base.b,0,0,false,(p,x)=>x<42?p:0);
    for(const i of [9,28,30,32,40]){
      b.set(i,9,pal[3]);b.set(i,10,pal[1]);
    }
    const gem=hex(NORTH_COL[shade]);
    const tip=Buf.art(rows,{1:pal[0],2:pal[1],3:pal[2],4:pal[3],5:pal[4],
      g:mix(gem,INK,.55),G:gem,w:hex('#fff9dc')});
    b.blit(tip,42,9-(rows.length>>1));
    const staff={...base,b};
    NORTH_COWL[role].fx.tool=()=>staff;
  }
  // Развилка лозы, полумесяц, серебряное зеркало и поперечина нитей.
  focus('seer','venom',[
    '......43.........','.....3432..44....','......234.432....',
    '.......2332.34...','......34gggg2.3..','3444343ggGwGg....',
    '22223233gGGgg....','......233gg33....','.......42.23.43..',
    '..........2332...','...........2.....'
  ],FKR.wood);
  focus('dark','dark',[
    '...........34444.','.........3432....','.......3432......',
    '......342........','.....342..ggg....','....343..gGGGg...',
    '444343344gGwGg...','2222332..gGGGg...','.....232..ggg....',
    '......232........','.......2321......','.........2321....','...........22333.'
  ],GD.crypt);
  focus('mirror','ice',[
    '.........3443....','.......3452234...','......342.gg.34..',
    '.....342.gGGg.34.','....342.gGwGGg.34','4443433.gGGwGg.34',
    '2222321.gGGGgg.32','.....232.gGgg.32.','......232.gg.32..',
    '.......2321132...','.........2222....'
  ],GD.bone);
  focus('puppet','blood',[
    '...........43....','.......2222432...','...........43....',
    '..........3433...','.........3gGg3...','4444433443GwG34..',
    '2222222223gGg32..','..........2322...','...........32....',
    '.......2222322...','...........32....'
  ],GD.gold);
}
// Руна в воздухе, лёд под ногами, копейный бросок. Снаряд и кисть
// считают один и тот же кадр броска, даже если его пропустил экран.
function northThrowPose(f,t){
  const move=f.spell==='ice'?'ruIce':f.spell==='storm'?'ruSpear':'ruCast';
  const p=sample(move,t),k=smooth(t/.35)*(1-smooth((t-1.18)/.12));
  p.ay-=k*7;p.ax+=3;
  const gather=smooth(t/.65)*(1-smooth((t-1.06)/.22));
  if(f.school==='rune'&&f.spell!=='ice'){
    p.bx+=5*smooth(t/.65)*(1-smooth((t-1.18)/.1));
  }else if(f.school==='seer'){
    // Зелье набирают снизу, перед броском локоть прижат к боку.
    p.by+=7*gather;p.bx+=5*gather;p.nod+=9*gather;p.wa+=8*gather;
  }else if(f.school==='puppet'){
    p.bx+=7*gather;p.by-=3*gather;p.wa+=12*gather;p.nod-=5*gather;
  }else if(f.school==='mirror'){
    p.wa-=6*gather;p.bx+=4*gather;p.nod+=6*gather;
  }
  // В упор не перекидывать снаряд за спину героя.
  if(t>1.18&&f.spell!=='ice'){
    const close=(1-smooth((Math.abs(P.x-f.x)-14)/23))*smooth((t-1.18)/.1);
    p.bx=lerp(p.bx,5,close);p.hx*=1-close;p.ln*=1-close;
  }
  return p;
}
function northCastOrigin(f){
  const {H2}=rigOf(0,0,northThrowPose(f,1.28),f.L);
  const reach=Math.min(H2[0]+2,Math.max(0,Math.abs(P.x-f.x)-1));
  return {x:f.x+f.face*reach,y:f.y+H2[1]};
}
// Руки остаются на костях куклы. Во время чтения не меняем
// точку вылета снаряда, в оглушении не сдвигаем стопы.
function northEchoPose(f,p){
  const t=G.ft-f.recoilAt;
  if(!(t>=0&&t<.84))return;
  const k=smooth(t/.105)*(1-smooth((t-.32)/.52));
  if(f.school==='puppet'){
    // Держит в кулаке обрывки, пробует дважды потянуть за нить.
    const pull=k*(.55-.45*Math.cos(21*t));
    p.bx+=8*k;p.by-=10*pull+3*k;p.op2=pull;p.nod+=12*k-6*pull;p.wa-=9*k;
  }else if(f.school==='dark'){
    // Закрывает лицо от вспышки тыльной стороной ладони.
    p.ln-=6*k;p.nod-=14*k;p.bx+=3*k;p.by-=15*k;p.op2=k;p.wa-=10*k;
    if(t<.22)p.lid=0;
  }else if(f.school==='seer'){
    const slip=f.wardLost;
    p.nod+=(slip?18:-12)*k;p.ln+=(slip?4:-6)*k;
    p.bx-=(slip?4:7)*k;p.by+=(slip?8:-5)*k;p.wa+=(slip?12:-9)*k;p.op2=slip?k:1-k;
  }else if(f.school==='clerk'){
    // Дьяк прислушивается и заглядывает в потухшее кадило.
    p.bx+=5*k;p.by-=8*k;p.nod+=21*k;p.ln+=5*k;p.wa-=7*k;
  }else if(f.school==='mirror'){
    if(t<.5)p.face='wow';
    p.ln-=5*k;p.nod-=9*k;p.hdx-=2*k;p.wa-=13*k;p.bx+=8*k;p.by-=6*k;p.op2=k;
    if(t<.16)p.lid=0;
  }
}
function northFanGuard(b,row){
  // Один жест щита против веера одного заклинателя. Боковые
  // искры рассыпаются, назад летит лишь пойманный огонь.
  if(!b.fan)return;
  for(const other of row)if(!other.dead&&other!==b&&other.fan===b.fan&&!other.friend){
    other.dead=true;
    FX.embers(other.x,other.y,G.calm?2:6,42);
  }
  snd('hiss',b.x,.42);
}
class NorthMage extends Draugr {
  constructor(role,x,o={}){
    const hood=NORTH_COWL[role];
    super(x,{look:hood?.head||(role==='clerk'?'diak':'runner'),hpMax:44,poiseMax:6,sight:245,souls:84,melee:false,whole:true,raised:true,...o});
    if(role!=='spitter')this.high=role==='clerk'?84:88;
    this.school=role;this.spell=NORTH_MAGES[role];this.cycle=0;this.slumber=.96;
    this.castAt=-1;this.aura=0;
    if(hood){
      this.eyeR=4;
      if(role==='rune')this.L={...hood,fx:{...hood.fx,tool:()=>NORTH_STAFF[this.spell]}};
    }
    this.castT=role==='clerk'?1.38:role==='spitter'?.65:role==='mirror'?1.25:1.04;
    this.cool=.32+hash2(x,3,1)*.7;
  }
  severWard(lost){
    this.release();this.cool=1.46;this.wardLost=lost;this.recoilAt=G.ft;
    this.set('chase');foeFeels(this,lost?'sad':'wow',.71,5);
    if(lost&&this.school==='seer')northMutter(this,'lost-warrior','Встань же…');
  }
  braceWard(f,a){
    if(!a.heavy||!a.blade||this.pupil!==f)return;
    const t=G.ft-this.bracedAt;
    if(t<.21)return;
    const x=f.x-(f.r+5)*a.dir,y=f.y-f.mid;
    if(t<1.85){
      this.severWard(false);snd('crack',x,.55);
      FX.ring(x,y,25,'#d0ffad',.32);FX.sparks(x,y,a.dir,9,NORTH_BONE);
    }else{
      this.bracedAt=this.recoilAt=G.ft;this.wardLost=false;
      snd('tapIron',x,.52);FX.ring(x,y,14,'#dcff9e',.24);
    }
  }
  brokenGlass(){
    // Осколки показывают, где был двойник. Вздрагивает живой,
    // другое отражение сохраняет неподвижное лицо.
    const f=this.owner;
    if(!f||f.dead)return;
    for(let i=0;i<(G.calm?3:10);i++)
      part(this.x+rnd(-7,7),this.y-rnd(9,42),rnd(-41,41),rnd(-62,-6),rnd(.22,.44),NORTH_BONE[i%3+4],{g:210});
    f.recoilAt=G.ft;
    if(!G.foes.some(q=>q.owner===f&&!q.dead&&q!==this))northMutter(f,'last-glass','Теперь нас двое.');
  }
  hurt(o){
    const was=this.aura||this.state==='chant',res=super.hurt({...o,poise:Math.max(o.poise||0,was?24:0)});
    if(res==='hit'||res==='kill'){
      if(was){
        this.release();this.cool=1.6;
        if(this.school==='clerk'){
          const [a,b]=diakCenser(this.hand2||[this.rx+15,this.ry-36]);
          FX.sparks(this.wx(a),this.wy(b),1,9);
        }else{
          if(this.school==='spitter')this.tornAt=G.ft;
          else{
            const p=northStaffGem(this);
            FX.sparks(p.x,p.y,1,9);
          }
        }
        snd('crack',this.x,.5);
      }
      if(this.fake){this.brokenGlass();this.gone=this.dead=true;this.hp=0;}
      if(!this.fake&&this.school==='mirror')for(const q of G.foes)if(q.owner===this)q.gone=q.dead=true;
    }
    return res;
  }
  release(){
    if(this.pupil&&this.pupil.northGuard===this)this.pupil.northGuard=null;
    this.pupil=null;this.ward=null;this.aura=0;this.relic=null;this.bracedAt=undefined;
  }
  die(o){this.release();if(this.fake){this.gone=this.dead=true;this.hp=0;return;}super.die(o);}
  friend(){
    if(this.school==='puppet'&&this.doll){
      const f=this.doll;
      return !f.dead&&!f.northGuard&&Math.abs(f.x-this.x)<230?f:null;
    }
    // Сейдконы могут петь в один такт. Каждая выбирает свободного
    // воина перед началом жеста, иначе заранее готовит бросок яда.
    const free=f=>f&&f.northKind&&!f.dead&&!f.school&&!f.boss&&!f.northGuard&&Math.abs(f.x-this.x)<200;
    if(this.state==='chant'&&(this.school==='seer'||this.school==='puppet'))return free(this.ward)?this.ward:null;
    return G.foes.filter(f=>free(f)&&!G.foes.some(q=>!q.dead&&q.state==='chant'&&q.ward===f))
      .sort((a,b)=>Math.abs(a.x-this.x)-Math.abs(b.x-this.x))[0];
  }
  reflections(){
    // Сдвигается вся тройка. Отдельная отсечка каждой фигуры у края
    // поставила бы две из них на одну точку.
    const real=this.cycle%3-1,span=Math.min(69,(this.hi-this.lo)/2);
    const mid=clamp(this.x,this.lo+span,this.hi-span);
    for(const d of [-1,0,1]){
      const x=mid+d*span;
      const q=d===real?this:sagaCall('mirror',x,{owner:this,fake:true,hpMax:1,souls:0,aware:true,
        lo:this.lo,hi:this.hi,ledge:this.ledge});
      q.set('chase');q.cool=this.cool;q.castAt=G.ft;
      q.x=x;q.y=q.floor(x);q.face=q.pf=q.toP();q.turnT=-1;
      // После переноса плащ и стопы не тянутся к прежнему месту.
      q.sewn=false;q.ft2=q.nk=null;
    }
  }
  cast(){
    const role=this.school, x=this.x;
    const ally=role==='seer'||role==='puppet'?this.friend():null;
    this.ward=null;
    this.cool=2.35+hash2(this.cycle,x,19)*.55;this.cycle++;
    this.set('chase');
    if(this.fake){this.castAt=G.ft;return;}
    if(role==='dark'){this.aura=6;this.cool=7;return;}
    if(role==='mirror'&&!G.foes.some(f=>!f.dead&&f.owner===this))this.reflections();
    if(role==='clerk'){diakToll(this);return;}
    if(ally){
      this.pupil=ally;ally.northGuard=this;ally.aware=true;
      this.aura=role==='puppet'?30:5;this.cool=this.aura+1;return;
    }
    if(role==='spitter'){this.spitAt=G.ft;northAtP(this,'web',151,12,0,silkMouth(this));return;}
    this.castAt=G.ft;
    if(this.spell==='ice'){
      for(const d of [-36,0,36])northOmen('ice',this.targetX+d,.51+Math.abs(d)*.006,16,{src:this,low:true,dmg:17});
      return;
    }
    const palm=northCastOrigin(this);
    if(this.spell==='fire'){
      const fan={};
      for(const q of [-36,0,36])northAtP(this,'fire',189,13,q,{...palm,fan});
    }
    else northAtP(this,this.spell,this.spell==='storm'?325:187,15,0,palm);
  }
  update(dt) {
    this.base(dt);
    if(this.dead||this.limp(dt)){this.release();return;}
    if(this.owner?.dead){this.gone=this.dead=true;return;}
    if(this.aura>0){
      this.aura-=dt;
      const swing=ATK[P.state];
      if(this.school==='dark'&&this.dist()<93&&Math.abs(P.y-this.y)<52&&
        P.face===-this.toP()&&swing&&!swing.airy&&!swing.over&&
        (swing.hits||[swing]).some(hit=>P.t>=hit.from&&P.t<=hit.to)&&
        (P.burn>0||P.coat?.k==='fire'||arm().hot||northBless()==='fire')&&
        (!DEEP||!walled(this.x,P.x,this.y,P.y))){
        // На взмах горящего клинка за краем досягаемости зажмурится.
        this.recoilAt=G.ft;this.release();this.cool=1.86;
        foeFeels(this,'fear',.78,5);northR().firstLight=G.ft;
        snd('hiss',this.x,.47);FX.embers(this.x,this.y-41,7,30);
      }else if(this.school==='seer'&&this.pupil?.dead)this.severWard(true);
      else if(this.aura<=0||this.pupil&&(this.pupil.dead||Math.abs(this.x-this.pupil.x)>244)){this.release();this.cool=.66;}
    }
    this.vx*=.8;
    if(this.state==='chant'){
      if(this.school==='clerk')diakBeat(this,dt);
      else if(this.school==='rune')this.face=this.toP();
      else if(this.school==='seer'||this.school==='puppet'){
        const ally=this.friend();
        if(this.ward&&!ally){this.severWard(!!this.ward.dead);return;}
        if(!ally)this.face=this.toP();
        else if(Math.abs(ally.x-this.x)>16)this.face=Math.sign(ally.x-this.x);
      }
      if(this.t>=this.castT)this.cast();return;
    }
    if(!this.aware&&this.sees())this.wake();
    if(!this.aware||P.state==='die'||this.dist()>350||Math.abs(P.y-this.y)>162)return;
    const towards=this.toP();
    if(!this.pupil)this.face=towards;
    else if(Math.abs(this.x-this.pupil.x)>16)this.face=Math.sign(this.pupil.x-this.x);
    if(this.cool<=0&&!this.aura){
      if(this.school==='clerk'&&!diakChoose(this)){this.cool=.54;return;}
      if(this.school==='rune')this.spell=['fire','ice','storm'][this.cycle%3];
      if(this.school==='seer'||this.school==='puppet')this.ward=this.friend();
      this.set('chant');this.vx=0;this.targetX=P.x;
      if(!this.fake)snd('glint',this.x,.62);
    }else if(this.dist()<66&&!this.aura)this.vx=-this.face*30;
    else if(this.dist()>203)this.vx=towards*27;
    if(this.school==='mirror'&&this.vx){
      const owner=this.owner||this;
      for(const q of G.foes)if(q!==this&&!q.dead&&(q===owner||q.owner===owner)&&
        (q.x-this.x)*this.vx>0&&Math.abs(q.x-this.x)<54)this.vx=0;
    }
  }
  draw(){
    if(this.school==='spitter')return northSpiderDraw(this);
    if(this.limpNow()){
      if(this.school==='puppet'&&this.state==='stun'&&G.ft-this.recoilAt<.84){
        const p=this.limpPose();northEchoPose(this,p);this.paint(p,this.limpKey());return;
      }
      return super.draw();
    }
    if(this.school==='clerk')return diakDraw(this);
    const chant=this.state==='chant',k=chant?smooth(this.t/this.castT):this.aura>0?1:0;
    const t=G.ft-this.castAt;
    const casting=chant?this.school==='rune'||this.school==='mirror'||
      (this.school==='puppet'||this.school==='seer')&&!this.friend():t<.34;
    let p;
    if(casting)p=northThrowPose(this,chant?1.28*this.t/this.castT:1.28+t*3.1);
    else{
      const cut=NORTH_CUT[this.school],h=this.school==='dark'?1.5:0;
      p=pose({...D_IDLE,ax:13+k*2,ay:5-k*11,ab:4,bx:9+k*11,by:10-k*(14+h),
        bb:4,wa:cut.angle+Math.sin(G.ft*2)*3,ln:cut.lean*(1-k*.7),nod:-8*k,
        f1x:cut.step,f2x:-cut.step,op2:k});
      if(this.school==='seer'){
        p.ln+=3*k;p.by+=6*k;p.nod+=9*k;p.wa-=6*k;
      }else if(this.school==='dark'){
        p.by-=4*k;p.bx-=4*k;p.ln-=2*k;p.nod-=7*k;
      }else if(this.school==='puppet'){
        p.wa-=14*k;p.bx-=2*k;p.ay+=5*k;
      }
      if(this.school==='puppet'&&this.pupil){
        p.by+=1.8*Math.sin(G.ft*4.1+this.home);
        p.bx+=.9*Math.cos(G.ft*4.1+this.home);
      }
    }
    // Посох держит дальней рукой. Рукав не закрывает глаза перед броском.
    p.wback=true;if(!casting)this.life(p,1.9);
    p.lid=this.fake||((G.ft+this.home*.03)%2.42)>.13?1:0;
    if(this.school==='mirror'||this.school==='dark'&&this.aura>0)p.face='calm';
    if((!casting||this.school==='mirror')&&this.state!=='chant')northEchoPose(this,p);
    if(Math.abs(this.vx)>6)gait(p,this.ph,this.vx,this.L.k,{sa:1,sb:1,sway:1,wa:2});
    // После пропуска кадров не начинать поворот заново поверх броска.
    if(casting&&G.ft-this.shownT>.12)this.pf=this.face;
    this.paint(p,casting?'runeCast':undefined);
  }
}
class NorthSpider extends Draugr{
  constructor(x,o={}){
    super(x,{hpMax:23,poiseMax:6,speed:83,whole:true,raised:true,r:10,mid:12,souls:24,...o});
    this.type='weaver';this.high=this.pitQueen?80:this.haymaker?64:this.hatch?32:40;
  }
  think(){return [DR.low];}
  start(a){
    const high=!!this.haymaker;this.rattle=false;
    super.start({...a,near:high?24:14,reach:high?43:32,low:!high,
      push:high?121:78,hop:high?[.34,.59,8]:[.34,.58,5],
      on:(f,r)=>{if(r==='hit')soakEl(P,'venom',high?.36:.24);}});
  }
  attackTick(a){
    const first=!this.g1;
    super.attackTick(a);
    if(first&&this.g1)this.warning=G.glints.at(-1);
    // После последнего кадра укуса. Пока не ясно, попал ли паук,
    // вся стая доводит укус до конца. Вдова бьёт медью о камень.
    if(this.state!=='atk'||this.done||this.t<=a.to)return;
    if(this.pitQueen){
      if(!this.rattle){
        this.rattle=true;snd('tapIron',this.x,.54);
        FX.sparks(this.x+this.face*(a.reach-5),this.y-2,-this.face,5);
      }
    }else if(!this.haymaker){
      const u=(this.t-a.to)/(animLen(a.anim)*.92-a.to);
      this.vx=-this.face*(this.hatch?96:43)*Math.sin(Math.PI*clamp(u,0,1));
    }
  }
  draw(){
    northSpiderDraw(this);
    if(this.warning?.t<.26){
      if(this.state!=='atk'||this.dead)this.warning.t=.26;
      else{this.warning.x=this.wx(this.tip[0]);this.warning.y=this.wy(this.tip[1]);}
    }
  }
}
// Защитная нить касается ближнего края оберега.
// Рука, край и движущаяся по нити искра следуют за обоими бойцами.
function northWard(f){
  const p=f.pupil,[a,b]=f.hand2||[f.rx+16,f.ry-32];
  const x=f.wx(a),y=f.wy(b),u=p.x,v=p.y-p.mid;
  const rx=clamp(p.r+9,15,27),ry=clamp(p.mid-1,12,30);
  const k=Math.max(1,Math.hypot((x-u)/rx,(y-v)/ry));
  return {x,y,u,v,rx,ry,endX:u+(x-u)/k,endY:v+(y-v)/k};
}
function northWardDraw(f,X,Y){
  const {x,y,u,v,rx,ry,endX,endY}=northWard(f),c=NORTH_COL.venom;
  const dot=(a,b,color)=>{
    if(Math.abs(a-P.x)<24&&P.buf.get(rn(P.rx+(a-P.x)*P.face),rn(P.ry+b-P.y)))return;
    northPixel(X(a),Y(b),1,1,color);
  };
  const n=Math.max(1,Math.ceil(Math.hypot(endX-x,endY-y)));
  for(let i=0;i<=n;i++){
    const t=i/n,h=4*t*(1-t)*Math.sin(i*.22-G.ft*7)*1.6;
    dot(lerp(x,endX,t),lerp(y,endY,t)+h,Math.abs((G.ft*1.28)%1-t)*n<3?'#fffbd9':c);
  }
  g.globalAlpha=.72;
  const m=Math.ceil(Math.max(rx,ry)*TAU),strain=G.ft-f.bracedAt;
  for(let i=0;i<m;i++){
    const t=i*TAU/m;
    if(strain<1.85&&i%13<3)continue;
    dot(u+rx*Math.cos(t),v+ry*Math.sin(t),strain<.24||Math.sin(t*4+G.ft*3)>.91?'#edffcf':c);
  }
  g.globalAlpha=1;
  addLight(x,y,20,c,.57,.23);addLight(u,v,38,c,.32,.12);
}
// В боевом прищуре светлая точка может быть выше середины глазницы.
// Оставляем сами глаза и край забрала с текущего кадра, включая моргание.
function northVisor(SX,SY,k){
  const p=P.lastP;
  if(!p||!P.head||p.rear||P.state==='die')return;
  const h=headAt(P.L.head,(p.rot||0)+(p.nod||0),p.jaw||0,1);
  const F=P.face<0?-1:1,flip=p.flip?-1:1;
  const x=rn(P.head[0]-h.ox*flip),y=rn(P.head[1]-h.oy);
  const j=G.stop>0&&G.jit===P&&!G.calm?(G.t*60|0)%2?2:-1:0;
  g.save();
  g.translate(SX(P.x-P.rx*F)+j,SY(P.y+(P.lag||0)+(P.sink||0)-P.ry));g.scale(F,1);
  k*=P.fade??1;
  for(let i=0;i<h.eyes.length;i+=2){
    const u=x+h.eyes[i]*flip-2,v=y+h.eyes[i+1]-2;
    g.globalAlpha=k*.86;g.fillStyle='#ffefc2';
    for(let b=v;b<v+3;b++)for(let a=u;a<u+4;a++)if(litEye(P.buf.get(a,b)))g.fillRect(a,b,1,1);
    g.globalAlpha=k*.54;g.drawImage(P.cv,u,v-1,4,1,u,v-1,4,1);
  }
  g.restore();
}
function northMageDraw(X,Y,w){
  for(const f of G.foes)if(!f.dead&&(f.school||f.newSoul&&f.state==='rise')){
    if((X(f.x)<-60||X(f.x)>w+60)&&(!f.pupil||X(f.pupil.x)<-46||X(f.pupil.x)>w+46))continue;
    if(f.newSoul){diakCoals(f,X,Y,1,boneU(f));continue;}
    const c=NORTH_COL[f.spell];
    if(f.school==='clerk'){diakFlame(f,X,Y);continue;}
    if(f.state==='chant'){
      const k=clamp(f.t/f.castT,0,1);
      if(f.school==='spitter'){
        if(f.tip)addLight(f.wx(f.tip[0]),f.wy(f.tip[1]),27,c,.69*k,.29);
        continue;
      }
      const at=northStaffGem(f),a=X(at.x),b=Y(at.y);
      northSigil(a,b,f.spell,k);
      ringAt(g,a,b,14-k*2,c,.4+k*.55,1);addLight(at.x,at.y,40,c,.29+k*.55,.2);
      if(f.school==='puppet'&&f.doll&&f.friend())silkRod(silkControl(f),X,Y,smooth((k-.55)/.4));
    }
    if(f.school==='dark'&&f.aura>0){
      const p=northStaffGem(f),a=X(p.x),b=Y(p.y);
      const k=Math.min(1,f.aura*4)*(G.calm?.72:.69+.17*Math.sin(G.ft*5));
      glowAt(g,a,b,7,'153,99,235',k*.61);
      g.globalAlpha=k;northPixel(a-1,b-1,3,2,'#b99be4');northPixel(a,b-2,1,3,'#ebd4ff');g.globalAlpha=1;
    }
    if(f.spell==='ice'&&G.ft-f.castAt<.18&&f.hand2&&!f.limpNow()){
      const a=f.wx(f.hand2[0]),b=f.wy(f.hand2[1]),u=(G.ft-f.castAt)/.18;
      addLight(a,b,24,c,.83*(1-u),.5);
      for(const d of [-1,0,1]){
        const x=X(a)+d*(3+u*7),y=Y(b)+1;
        northLine(x,y,x+d*2,y-1-(1-u)*(d?5:9),c);
      }
    }
    if(f.pupil&&!f.pupil.dead){
      if(f.school==='puppet')silkStrings(f,X,Y);
      else northWardDraw(f,X,Y);
    }
  }
}


const NORTH_BONE=ramp('#171616 #47413d #756754 #b19d79 #ddcda4 #fff2ca #92e4dd');
function northSkull(b,x,y,k=1,eye=true) {
  const B=NORTH_BONE;
  x=rn(x);y=rn(y);b.ellipse(x,y,5.6*k,5.4*k,B[0]);b.ellipse(x,y-.8*k,4.7*k,4.4*k,B[3]);
  b.ellipse(x+1.4*k,y-2*k,3.3*k,3*k,B[4]);b.path([x-3*k,y-3*k,x,y-4*k,x+2*k,y-4*k],B[5]);
  b.rect(x-2*k,y+k,6*k,5*k,B[0]);b.rect(x-1*k,y+2*k,5*k,3*k,B[4]);
  for(const a of [-1,3]){
    b.ellipse(x+a*k,y,1.66*k,1.67*k,B[0]);if(eye)b.set(rn(x+a*k),y,B[6]);
    b.set(rn(x+(a*.5+.5)*k),y+4,B[2]);
  }
  b.set(x+1,y+2,B[1]);
}
class NorthHusk extends Draugr{
  constructor(x,o={}){super(x,{look:'skull',raised:true,noname:true,hpMax:26,poiseMax:6,souls:20,whole:true,voice:'crumble',...o});this.type='bones';boneAssign(this,o);}
  rise(origin=this.x,lag=0,kind='earth'){boneWake(this,origin,lag,kind);}
  attackTick(a){
    super.attackTick(a);
    // Звенящие кости продолжают дрожать даже когда меч уже
    // прошёл мимо. Ушедший от рубки успеет наказать промах.
    if(!this.minion&&!this.done&&this.t>a.to)this.plan.length=0;
  }
  rigging(p){
    if(this.dead)return;
    if(this.state==='stun'){
      const u=smooth(this.t/.1)*(1-smooth((this.t-.18)/.55)),k=u*Math.sin(this.t*26);
      p.nod+=k*24;p.hdy-=3.4*u;p.jaw=.5*(u+k);p.wa-=k*15;
    }
    if(this.state!=='atk')return;
    const a=this.atk,t=this.t,back=a.anim==='dBack',chop=a.anim==='dChop';
    const u=smooth((t-a.from)/(a.to-a.from));
    const w=smooth((t-a.from+.055)/.055)*(1-smooth((t-a.to)/.13));
    // У ржавого меча короткая рукоять. При рубке обе кисти идут
    // за ней, при обратном ударе клинок обходит колено сбоку.
    const angle=back?12-u*77:a.low?4-u*28:a.thrust?2:chop?-12+smooth(u*3)*31:-24+u*46;
    const h=back?14+u*12:a.low?8+u*2:a.thrust?17:chop?10:17-u*6;
    p.wa=lerp(p.wa,angle,w);
    if((back||a.low)&&p.wa>0)p.flat=smooth((Math.sin(p.wa*RAD)-.3)/.6);
    p.gk=w;p.g1x=a.reach-WEAPON.rusty.len*Math.cos(angle*RAD);p.g1y=-h;
    if(!this.done&&t>a.to){
      const q=smooth((t-a.to)/.13)*(1-smooth((t-a.to-.15)/.21));
      p.nod+=21*q;p.ln+=6*q;p.jaw+=q*.64;p.bx-=9*q;p.by+=q*2;
    }
  }
  update(dt){
    if(this.state==='rise')boneStep(this,dt);
    else{if(this.state!=='sleep')this.mid=22;super.update(dt);}
  }
  draw(){if(!this.dead&&(this.state==='rise'||this.state==='sleep'))boneDraw(this);else super.draw();}
  die(o) {
    if(this.dead)return;
    const s=northR();
    super.die(o);
    if(!this.dry&&(this.ledge||!inPit(this.x))){
      const [a,z]=this.head||[this.rx,this.ry-(this.mid===9?8:37)];
      const sx=this.wx(a),sy=Math.min(this.y,this.wy(z)+8);
      s.bones.push({x:this.x,y:this.floor(this.x),t:0,back:9,sx,sy,drop:.34,face:this.face,
        ledge:this.ledge,minion:this.minion,waveUnit:this.waveUnit,crewName:this.crewName,birth:this.birth,returning:(this.returning||0)+1});
    }
    const chips=NORTH_BONE.slice(2,5);
    for(let i=0;i<10;i++)part(this.x,this.y-this.mid,rnd(-42,42),rnd(-80,-24),rnd(.5,1.1),pick(chips),{g:340});
    this.gone=true;
  }
}
function skullFlight(q){
  const u=q.drop?clamp(q.t/q.drop,0,1):1;
  return u<1?[lerp(q.sx,q.x,u),lerp(q.sy,q.y,u)-Math.sin(u*Math.PI)*16,u]:[q.x,q.y,1];
}
function northRingBones(x=0,r=Infinity,y=ground(x),crew=false){
  let n=0;
  for(const h of northR().bones) if((!crew||h.minion)&&Math.abs(x-h.x)<r&&!h.broken&&(!DEEP||Math.abs(h.y-y)<112)){
    if(!h.rang){h.t=h.back+1;h.rang=true;h.origin=x;h.lag=Math.min(.36,Math.abs(h.x-x)/1000)+.07*(n%4);n++;}
  }
  if(n){snd('rumble',x);FX.ring(x,y-10,60,'#a6d4c2',.47);}
  return n;
}
function northBones(dt){
  const s=northR();
  for(const h of s.bones){
    if(h.broken)continue;
    if(s.id==='bone'&&s.lit>0&&Math.hypot(P.x-h.x,P.y-h.y)<124){
      h.t=clamp(h.t+dt,(h.drop||0),h.back-1.6);h.rang=false;continue;
    }
    h.t+=dt;
    if(h.drop&&h.t<h.drop)continue;
    if(h.minion&&!h.rang)continue;
    if(h.t>h.back&&(h.rang||Math.abs(P.x-h.x)<480&&(!DEEP||Math.abs(P.y-h.y)<103))){
      const side=h.minion?{lo:ARENA.x0+7,hi:ARENA.x1-9,minion:true,sight:600}:
        h.waveUnit?{lo:246,hi:965,waveUnit:true,sight:740}:null;
      const crew=h.crewName?graveCrew(GRAVES.stones[h.crewName-1]):null;
      const f=sagaCall('bones',h.x,{ledge:h.ledge,on:-h.y,returning:h.returning,birth:h.birth,...crew,...side,souls:0,noLoot:true});
      f.rise(h.origin??h.x,h.lag||0,h.rang?'bell':'skull');h.broken=true;
    }
  }
  s.bones=s.bones.filter(h=>!h.broken);
  if(LAND.id==='barrows'){
    /* Ряды поднимаются по мере продвижения, за пределами кадра они спят. */
    for(const row of s.bands)if(!row.up&&Math.abs(row.x-P.x)<268){
      row.up=true;
      // При возвращении к очагу или из склепа ряд уже в кадре.
      // Спящие слышат шаги, как при подходе пешком с края кладбища.
      const sheltered=YARD_GATES.some(x=>Math.abs(P.x-x)<35)||
        northFires('barrows').some(f=>G.fires[f.i]&&Math.abs(P.x-f.x)<27);
      for(let i=0;i<row.n;i++){
        const x=row.x+(i-(row.n-1)*.5)*34;
        const f=sagaCall('bones',x,{sleep:true,sight:135,birth:(i+s.bands.indexOf(row))%3});
        if(!sheltered&&Math.abs(P.x-f.x)<138)f.rise(P.x,.06*i+Math.abs(P.x-x)/780);
      }
    }

  }
}
// Складень приподнимает палицу, вынимает камень из осыпи у ступней
// и разжимает пальцы в начале полёта (38, −78) на 1,2 с.
{
  const a=ANIM.mThrow,hold={ax:-6,ay:3.5,wa:2,bb:-4};
  ANIM.heapThrow=[
    a[0],K(.3,{...a[1][1],...hold,bx:1.9,by:10.2}),
    K(.56,{...a[2][1],...hold,bx:3.1,by:8.6}),
    K(.72,{...sample('mThrow',.72),bx:11,by:3,bb:-4}),
    a[3],K(1.07,a[4][1]),
    K(1.18,{...sample('mThrow',1.16),bx:10.5,by:-9.6,bb:-4},whipL),
    K(1.32,{...a[5][1],ln:8,hx:3,bx:16,bb:-3},smooth),
    K(1.42,a[6][1],easeOut),a[7]
  ];
}
// У старого бревна, булавы, скалки и сковороды разный конец.
// Одна и та же длина ведёт модель от ладони, блик и упор в землю.
function northTrollRig(f,modelLen,len,width){
  const L=f.L,tool=L.mesh.tool,weapon={...WEAPON.post,len,hw:width,hb:width};
  f.acts={...f.acts,hurl:'heapThrow'};
  f.L={...L,wk:1,fx:{tool:()=>weapon},mesh:{...L.mesh,
    tool(c,H,a,wl,z){tool(c,H,a,wl*len/modelLen,z);},
    last({b,X,Y,p}){
      // Подол, борода, пальцы и обод могут лечь на настил. Обе
      // прорисовки ног заканчиваются на одной и той же ступени.
      for(let x=0;x<b.w;x++){
        const end=rn(Y+clamp(p.low(x-X),-7,7));
        for(let y=end+1;y<b.h;y++)b.d[y*b.w+x]=0;
      }
    }
  }};
  f.rigging=p=>{
    const k=L.k,t=f.t;
    // Кисти лежат на коленях. При вставании вес переходит на пальцы.
    if(!p.rot){
      p.hy=Math.min(p.hy,9.3);
      const cy=spineOf(p,k,true,L.bone)[3];
      p.ay=Math.min(p.ay,(-9-cy)/k);
      p.by=Math.min(p.by,(-8-cy)/k);
    }
    // Короткое древко держим ближе к телу. Запястье и конец
    // утвари доходят до цели к первому кадру урона.
    if(f.state==='atk'&&f.atk.anim!=='mKick'){
      const sweep=f.atk.anim==='mSweep',from=f.atk.from;
      const hit=smooth((t-from+.075)/.075)*(1-smooth((t-f.atk.to)/.21));
      if(hit){
        const u=smooth((t-from)/(f.atk.to-from));
        const x=f.atk.reach-len+Math.sin(Math.PI*u)*2,y=sweep?-19-10*u:-width;
        p.gk=hit;p.g1x=x;p.g1y=y;
        p.wa=lerp(p.wa,sweep?-360:0,hit);
        p.flat*=1-hit;
      }
    }
  };
}
class NorthTroll extends MossTroll{
  constructor(x,o={}){super(x,o);northTrollRig(this,69,67,11);}
  update(dt){
    super.update(dt);
    this.shieldEyes=Math.max(0,(this.shieldEyes||0)-dt);
    if(this.dead||this.limpNow())return;
    if(this.state!=='hurl'&&this.state!=='chase')return;
    if(G.hurls.some(h=>h.src===this&&h.back&&!h.gone)){
      this.shieldEyes=.46;this.cool=Math.max(this.cool,.55);
    }
  }
  trim(p,s){
    super.trim(p,s);
    if(!this.shieldEyes||s!=='hurl'&&s!=='chase')return;
    const k=smooth(this.shieldEyes/.43);
    p.nod-=19*k;p.ln-=6*k;p.bx=lerp(p.bx,9,k);p.by=lerp(p.by,-5,k);
    p.jaw+=.64*k;
  }
}
class NorthHeap extends MossTroll{
  constructor(x,o={}){
    super(x,{hpMax:535,souls:720,title:'Складень',gore:NORTH_BONE.slice(1,4),...o});
    this.heap=true;this.pendants=[];
    this.L={...YARD_BODY,lost:0,
      maskAt:(b,j,[x,y])=>{
        // У нижнего буфера ступней другая точка отсчёта.
        if(b===this.buf)this.pendants[j]=[this.wx(x),this.wy(y)];
      }
    };
    northTrollRig(this,76,68,17);
    this.mini=true;this.shownBar=()=>!this.dead&&this.aware&&this.dist()<281;
  }
  releaseMask(n){
    const x=clamp(this.x+(n%2?1:-1)*(26+9*n),this.lo,this.hi);
    const y=ground(x);
    // Снимает с пояса по одной, начиная с последней. Траектория
    // ведёт нижний край черепа, подвеска держит его за центр.
    const [sx,cy]=this.pendants[4-n]||[this.x,this.y-21];
    northR().bones.push({x,y,t:0,back:6.2,shed:true,waveUnit:this.waveUnit,drop:.45,sx,sy:cy+8});
    snd('crumble',x,.71);FX.stone(sx,cy,6,47);
  }
  hurt(o){
    const res=super.hurt(o);
    if(LAND.id==='barrows'&&!this.dead){
      const lost=Math.min(4,Math.floor(5*(1-this.hp/this.hpMax)));
      while(this.L.lost<lost)this.releaseMask(++this.L.lost);
    }
    return res;
  }
  update(dt) {
    super.update(dt);
    if(this.dead||this.state!=='atk'||!this.boomed){this.chiming=false;return;}
    if(this.atk===MT.smash&&!this.chiming){
      this.chiming=true;
      const x=this.x+this.face*118;
      snd('hall',x,.72);
      FX.ring(x,ground(x)-13,95,'#a8e8d4',.66);
      this.unanswered=!northRingBones(x,255);
    }
  }
  trim(p,s){
    super.trim(p,s);
    if(s==='atk'&&this.atk===MT.smash&&this.boomed&&this.unanswered){
      // Если герой разбил все черепа, после удара Складень
      // нащупывает подвески на поясе и прислушивается к тишине.
      const k=smooth((this.t-1.42)/.26)*(1-smooth((this.t-1.96)/.36));
      p.nod+=k*28;p.hdx-=k*2;p.bx=lerp(p.bx,-3,k);p.by=lerp(p.by,6,k);p.jaw+=k*.38;
    }
  }
  die(o){
    super.die(o);
    if(LAND.id==='barrows'){
      for(let j=this.L.lost;j<4;j++)this.releaseMask(j+1);
      this.L.lost=4;
      if(!G.taken.heapKey){
        G.taken.heapKey=1;northWhisper(this.x,'Ключ на шнуре');
        northTell('Среди костей нашёлся ключ со знаком склепа. За спиной исполина остались следы маленьких ног.',7);
        saveGame();
      }
    }
  }
}
const NORTH_KINDS={
  soldier:Draugr,spear:Levy,axe:Huscarl,bow:Archer,wolf:Warg,torch:Torcher,berserk:Berserk,troll:NorthTroll,
  spider:NorthSpider,bones:NorthHusk,heap:NorthHeap,ashen:Ashen,ashDog:SootDog,boar:Boar,mud:Bog,shade:Wail
};
// В Гнезде и на арене нос, хвост и поступь относятся к одному волку.
// Белый вожак из старых земель крупнее и ходит другим шагом.
WARG.sleet={...WARG.white,k:1.26};
// Фиксируем исход броска до set('land'). Перемахнувший через
// товарища волк не споткнётся, даже если герой у него за спиной.
function northLanding(f,p){
  const u=smooth((f.t-.08)/.14)*(1-smooth((f.t-.34)/.26));
  if(f.turnBack==='shield'){
    p.cx-=4*u;p.na-=23*u;p.hd-=13*u;p.ear+=.52*u;p.jaw+=.63*u;
  }else if(f.turnBack==='miss'){
    if(f.rye){
      // В колосьях ложится почти плашмя, хвост под живот.
      p.cy+=4.5*u;p.py+=4*u;p.ear+=.52*u;p.tl-=42*u;p.f1x+=6*u;
    }else if(f.look==='brown'||f.look==='ash'){
      p.hd-=u*(22+14*Math.sin(f.t*30));p.na-=15*u;p.jaw+=.52*u;p.tl-=24*u;
    }else if(f.look==='drift'){
      p.cx-=3*u;p.f1y-=7*u;p.f1x-=6*u;p.hd-=16*u;p.ear-=.6*u;
    }else if(f.look==='hoar'){
      p.na-=34*u;p.hd-=17*u;p.jaw+=.62*u;p.hk+=.5*u;p.tl+=27*u;
    }else if(f.look==='hail'){
      p.cy+=3*u;p.cx-=4*u;p.f1x+=8*u;p.f2x+=4*u;p.tl+=40*u;p.hd-=23*u;
    }else if(f.look==='sleet'){
      p.ear-=.74*u;p.hd-=20*u;p.na-=9*u;p.tl-=32*u;p.jaw*=1-u;
    }else{
      p.cx+=5*u;p.cy+=3*u;p.h1x-=7*u;p.f2x+=6*u;p.tl+=37*u;p.ear+=.47*u;
    }
  }
}
function northWolf(f){
  const draw=f.draw,flow=f.flow,boar=f.type==='boar';
  const set=f.set;
  f.set=function(s){
    if(s==='land')this.turnBack=this.state!=='leap'?null:!this.done?'miss':this.lv<0?'shield':null;
    set.call(this,s);
  };
  if(!boar&&!f.minion){
    // Серый не щёлкает зубами второй раз по пустому месту.
    // Мокрый пёс давится золой даже при удачном первом укусе.
    const tick=f.attackTick;
    f.attackTick=function(a){
      tick.call(this,a);
      if(this.t>a.to&&(!this.done&&this.look==='grey'&&!this.rye||this.wetT>G.t))this.again=false;
    };
  }
  f.flow=function(p,key,mix,dur){
    if(this.state==='land'&&this.turnBack)northLanding(this,p);
    if(boar&&this.state==='skid'&&!this.hit){
      // Промахнулся на разгоне. Пропахивает землю клыком и
      // вскидывает рыло, пока копыта ещё скользят по настилу.
      const u=Math.sin(Math.PI*smooth(this.t/.56));
      p.hd-=41*u;p.na-=27*u;p.cx-=4*u;p.jaw+=.51*u;p.tl+=27*u;p.ear-=.48*u;
    }
    if(this.look==='ash'&&this.wetT>G.t&&['alert','chase','idle'].includes(this.state)){
      const age=G.t+8-this.wetT,u=smooth(age/.09)*(1-smooth((age-.5)/.32));
      p.na-=19*u;p.hd+=u*Math.sin(age*31)*27;p.ear+=.64*u;p.jaw+=.52*u;p.tl-=37*u;
    }
    // Дальняя граница укуса у северных волков общая. При броске
    // крупный зверь больше сгибает передние лапы и меньше вытягивает шею.
    if(!boar&&this.state==='atk'&&this.atk?.snap){
      const a=this.atk,u=smooth((this.t-a.from+.085)/.085)*(1-smooth((this.t-a.to)/.19));
      const d=Math.max(0,48-(a.reach+7)/this.k)*u;
      p.cx-=d*.58;p.px-=d*.29;p.nl-=d*.33;p.na+=d*.68;p.hd+=d*.51;
      p.f1x-=d*.56;p.f2x-=d*.48;
    }
    // Тяжёлый зверь заваливается на бок, лёгкий успевает перевернуться.
    // Завершаем кувырок за оставшееся до пола время по закону падения Foe.
    if((this.state==='down'||this.dead)&&p.rot&&this.alt>0&&!this.hitG){
      const v=this.vz,left=(v+Math.sqrt(v*v+1800*this.alt))/900;
      const u=this.t/(this.t+left),roll=!boar&&this.k<=1.4&&v+900*this.t>115;
      const rot=roll?-180*(u+smooth(u)):p.rot;
      p=mixPose(p,sample(boar?'vLie':'wLie',0),smooth((u-.71)/.29),WCH);
      p.rot=lerp(rot,roll?-360:0,smooth((u-.78)/.22));
    }
    return flow.call(this,p,key,mix,dur);
  };
  f.draw=function(){
    draw.call(this);
    this.high=boar?42:rn(50*this.k);
    this.noname=this.state==='over'&&V.gy<this.high+103;
    if(this.sunk||!this.lastP?.rot&&this.state!=='down'&&!this.dead)return;
    // Во вращении опорой становится плечо, бок или морда. Меняем
    // только начало отсчёта рисунка, удар и высоту полёта не трогаем.
    const b=this.buf;
    let d=0;
    for(let x=0;x<b.w;x++)for(let y=b.h-1;y>this.ry-9;y--)if(b.d[y*b.w+x]){
      d=Math.max(d,y-this.ry-1+this.y-this.floor(this.x+(x-this.rx)*this.face));
      break;
    }
    if(d>0){this.cut=0;this.ry+=d;}
    this.high+=rn(d+10*smooth(this.alt/9));
  };
}

// От факела за голову и по верхней дуге вперёд. Через 0,8 с
// середина горшка на ладони совпадает с точкой выпуска Torcher.
ANIM.northToss=[
  ...ANIM.tToss.slice(0,5),
  [.72,sample('tToss',.76)],
  K(.8,{ln:4,hx:3,hy:1,tw:-.45,hdx:1,ax:7,ay:13,ab:4,wa:-46,bx:6,by:-11,bb:-2,op2:1,f1x:13,f1y:-2,f2x:-8}),
  [.86,sample('tToss',.84)],
  ...ANIM.tToss.slice(-2)
];
// Память взмаха своя у каждого факельщика. Куклу рисуют ещё раз
// в нижнем буфере для ступней, там не меняем ни историю, ни свет.
function northTorch(f){
  let last,drift=0;
  const blade=(b,h,a,z,k,front)=>{
    if(!front)return;
    const x=h[0]+Math.cos(a)*17*z,y=h[1]+Math.sin(a)*17*z;
    if(b===f.buf){
      const u=f.wx(x),dt=last?G.ft-last.t:0;
      if(!last||dt!==0){
        drift=dt>0&&dt<.12&&last.dir===f.face?
          clamp((last.u-u)*f.face/(dt*60)*1.4,-9,9):0;
        last={u,t:G.ft,dir:f.face};
      }
      f.torchLight={x:u,y:f.wy(y)+(f.lag||0)+(f.sink||0)-3};
    }
    flameAt(b,x,y,drift,1,f.home*.19);
  };
  f.acts.toss='northToss';f.high=68;
  const tick=f.update;
  let wick;
  f.update=function(dt){
    const first=this.state==='toss'&&!this.g1;
    tick.call(this,dt);
    if(first&&this.g1)wick=G.glints.at(-1);
    if(wick?.t<.26&&this.state!=='toss')wick.t=.26;
  };
  const limb=(b,s,e,h,r,kind,far)=>{
    if(kind!=='arm'||!far||b!==f.buf||!(wick?.t<.26))return;
    wick.x=f.wx(h[0]);wick.y=f.wy(h[1])+(f.lag||0)+(f.sink||0)-11;
  };
  f.L={...f.L,fx:{...f.L.fx,blade,limb}};
}
// Ремни щита остаются на предплечье и при двуручном хвате.
const NORTH_SHIELD=(()=>{
  const b=new Buf(30,30),wood=ramp('#291719 #49251f #6d3225 #93452d #bb643b');
  const R=ramp('#18161a #3a3333 #6c6151 #ae8c58 #dec286 #fff0c1');
  b.ellipse(15,15,14,14,R[0]);
  b.ellipse(14.65,14.6,13,13,(u,v)=>R[clamp(rn(2.4+(30-u-v)/14),1,4)]);
  b.ellipse(15,15,11.8,11.8,(u,v)=>{
    const a=(u-14.5)/14,d=(v-14.5)/14;
    if(Math.abs(a)<.14||Math.abs(d)<.09)return R[d<-.15||a<-.2?4:3];
    return wood[clamp(rn(2-.8*a-d-(Math.abs(Math.abs(a)-.45)<.07)),0,4)];
  });
  for(let j=0;j<8;j++){
    const a=j*TAU/8;
    b.set(15+12.4*Math.cos(a),15+12.4*Math.sin(a),R[j>3?5:3]);
  }
  b.ellipse(15,15,5,4,R[1]);b.ellipse(15,14.6,4,3,R[3]);
  b.ellipse(14.5,13.6,3,1.6,R[4]);b.set(14,13,R[5]);
  return b;
})();
function northBuckler(f){
  f.L={...f.L,shield:{r:14,art(b,x,y,r,s){
    if(b!==f.buf&&b!==f.low)return b.blit(NORTH_SHIELD,x-15,y-15);
    const p=f.lastP,low=b===f.low;
    // При подсечке и на склоне нижний обод разворачивается вдоль земли.
    const room=(low?f.lowY:f.ry)+p.low(x-(low?f.ox:f.rx))-y-1;
    const a=Math.max((1-f.shieldUp)*(.57+.23*p.tw),Math.acos(clamp((room-3)/(r-3),0,1)));
    spin(b,NORTH_SHIELD,x,y,15,15,a,r/14,null,s);
  }}};
  f.shieldUp=1;f.high=61;
  f.rigging=p=>{
    const t=smooth(f.shieldUp),[,,cx,cy]=spineOf(p,1,false);
    p.bx=lerp(p.bx,12+.3*(p.bx-7),t);
    if(!p.rot)p.by=Math.min(lerp(p.by,6+.17*(p.by-12),t),clamp(p.low(cx+p.bx),-5,0)-11-5*t-cy);
    p.sf=lerp(.375,.625-.13*(f.run||0),t);
    if(f.guarding()&&f.rimT!=null){
      const u=1-smooth((G.ft-f.rimT)/.27);
      p.bx-=4*u;p.by-=2*u;p.sf+=.25*u;p.nod+=12*u;
    }
    if(f.state==='atk'&&f.atk===NORTH_RIM){
      const u=smooth(f.t/.18)*(1-smooth((f.t-.41)/.13));
      p.bx=lerp(p.bx,14,u);p.by=lerp(p.by,4,u);p.sf=lerp(p.sf,.74,u);
      p.ay=lerp(p.ay,10,u);p.nod+=11*u;
    }
  };
}
// Раскалённый или заиндевевший дол поворачивается вместе с клинком.
// Гарда, рукоять и заслонившие лезвие доспехи сохраняют свой цвет.
const NORTH_EDGES=(()=>{
  const w=WEAPON.rusty;
  const edge=c=>{
    const b=new Buf(w.b.w,w.b.h),v=hex(c);
    b.d.set(w.b.d);
    for(let x=w.px+4;x<w.px+w.len;x++)b.set(x,w.py,v);
    return {...w,b};
  };
  return {fire:edge(NORTH_COL.fire),ice:edge(NORTH_COL.ice)};
})();
// Кормчий берёт веретено на шесть пикселей ближе к лапам.
// Длина до ледяной пятки и ширина лап относятся к этому хвату.
const DROWNED_HOOK={...WEAPON.anchor,px:28,len:43,hw:22.5,hb:22.5};
function anchorBrace(p){
  // На низком экране возглас ниже камня здоровья рыцаря.
  this.high=Math.min(90,V.gy-74);
  if(this.haltTime>0&&!p.rot&&this.state==='alert'){
    // Услышав имя Астрид, Кормчий опускает щит и склоняет голову.
    const u=smooth((1.8-this.haltTime)/.4)*smooth(this.haltTime/.28);
    p.nod+=26*u;p.hdy+=2*u;p.bx-=5*u;p.by+=6*u;p.sf=lerp(p.sf,.4,u);
    p.ay=lerp(p.ay,9,u);p.wa=lerpAng(p.wa,-157,u);
  }
  northRecoil(this,p,'drowned');
  p.arm9=DROWNED_HOOK;
  const k=this.L.k,[,,,y]=spineOf(p,k);
  let top=-23;
  // При падении опирается на лапу и кольцо, рука остаётся на древке.
  if(p.rot){
    const u=smooth(Math.abs(p.rot)/24),d=Math.sign(p.rot);
    const {S1}=rigOf(0,0,p,this.L);
    p.gk=u;p.g1x=S1[0]+d*12;p.g1y=lerp(-27,-16,u);
    p.wa=lerpAng(p.wa,(d>0?-23:-157)-p.rot,u);
  }
  // В рубящем ударе передняя лапа ложится у выбитой из досок щепы.
  if(this.state==='atk'&&this.atk.slam){
    const t=this.t-this.atk.slam,u=smooth(1+t/.07)*(1-smooth((t-.18)/.21));
    p.ax=lerp(p.ax,Math.min(p.ax,9),u);
  }
  // Во вращении след и пятка описывают один овал. Перед собой
  // уводит древко в глубину, иначе при развороте лапы уходят под настил.
  if(p.ring){
    const r=p.ring,c=Math.cos(r.a)*r.f,s=Math.sin(r.a);
    p.ring={...r,rx:r.r*k+DROWNED_HOOK.len,ry:10};
    p.wa=Math.atan2(.16*s,c)/RAD;
    p.wl=Math.hypot(c,.16*s);
    top=-25;
  }else{
    const s=Math.sin((p.wa+(p.rot||0))*RAD);
    if(s>.18)p.flat=Math.max(p.flat||0,smooth((s-.18)/.5));
    top-=4*Math.max(0,-s);
  }
  p.ay=Math.min(p.ay,(top-y)/k);
}

// Общий слой мимики вызывает Actor.paint напрямую. У северных
// бойцов до него выбираем штатную стойку парирования и отвода.
function northFence(f){
  // При отводе клинок проходит над шлемом под шкалой здоровья.
  if(f.enchant||f.type==='draugr'&&!f.northShield)f.high=68;
  const paint=f.paint;
  f.paint=function(p,key){
    const s=this.state;
    if((s==='fend'||s==='foil')&&key!==s){
      const q=this.fencePose();
      if(p.noShield)q.noShield=true;
      p=q;key=s;
    }
    return paint.call(this,p,key);
  };
}
// От зарубки на тетиве до острия 17 клеток. До выпуска стрела лежит
// на кисти лучника, а кончик доходит до начала траектории из Archer.
function northBow(p){
  const loose=this.state==='loose';
  if(this.state==='draw'||loose){
    const t=this.t+(this.quick?.46*smooth(this.t/.24):0);
    const u=loose?1-smooth(this.t/.1):smooth((t-.35)/.15);
    if(!u)return northRecoil(this,p,'bow');
    const flight=Math.abs(P.x-this.x)/270;
    const vy=(P.y-this.y+3)/Math.max(.15,flight)-30*flight;
    const a=clamp(Math.atan2(vy,270),-.92,.92),c=Math.cos(a),s=Math.sin(a);
    const draw=loose?1:p.draw,d=4.4+7.6*draw;
    p.wa=lerpAng(p.wa,a/RAD,u);
    p.hx+=2.5*u*draw;
    p.hy-=2.2*u;p.hdy-=.5*u;
    if(u>.75)p.ab=4;
    p.gk=u;p.g2x=20-5*c;p.g2y=-24-5*s;
    p.g1x=p.g2x-c*d;p.g1y=p.g2y-s*d;
  }else if(p.rot){
    // Упав, поворачивает лук концами вверх.
    const u=smooth(Math.abs(p.rot)/52),{S2}=rigOf(0,0,p,this.L);
    p.gk=u;p.g2x=S2[0]+Math.sign(p.rot)*6;p.g2y=-6;
    p.wa=lerpAng(p.wa,90-p.rot,u);
  }
  northRecoil(this,p,'bow');
}

// У опрокинутого бойца древко и обод ложатся рядом с плечом.
// Задаём цель кисти после поворота корпуса. До неё дотягивается
// обычный скелет, вторая кисть при двуручном хвате следует за первой.
function northLaid(f,p){
  const u=smooth(Math.abs(p.rot)/46),dir=Math.sign(p.rot);
  const {S1,S2,W}=rigOf(0,0,p,f.L),r=(f.L.shield?.r||0)*(f.L.k||1);
  p.gk=u;p.g1x=S1[0]+dir*7;
  p.g1y=Math.min(-5,-(W.hw||1)-1)+clamp(p.low(p.g1x),-6,1);
  p.wa=lerpAng(p.wa,(dir>0?0:-180)-p.rot,u);
  const tilt=Math.sin((p.wa+p.rot)*RAD);
  if(f instanceof Levy){
    p.g1y-=23*(1-u);
    p.gk=Math.max(u,smooth((-tilt-.4)/.4));
  }else if(tilt>.1)p.flat=Math.max(p.flat||0,smooth((tilt-.1)/.4));
  if(r&&!p.noShield){
    p.g2x=S2[0]-dir*6;p.g2y=-r+clamp(p.low(p.g2x),-6,1);
  }
}

// Для длинного древка нужен запас и спереди в выпаде, и сзади при падении.
// Запас для выпадов и кувырка через грудь, не меняет дальность удара.
const NORTH_ARM_SPAN={
  spear:[182,124,91,100],axe:[170,124,85,100],ashen:[198,132,97,102],
  boar:[140,110,70,72],wolf:[132,100,62,74],ashDog:[132,100,62,74]
};
// Ответ из-за щита только на два близких удара. Один короткий шаг
// вместо обычной связки, без ускорения замаха или скрытого блока.
const NORTH_RIM={...DR.lunge,dmg:14,stam:22,dash:[.46,.57,114],push:100};
function northRim(f){
  const think=f.think;
  f.think=function(){
    if(this.rimReady>G.ft&&this.dist()<46){
      this.rimReady=0;
      return [NORTH_RIM];
    }
    return think.call(this);
  };
}
function northKnock(f,a){
  f.jolt(a.dir,.6);
  if(!a.blade)return;
  f.rimT=G.ft;
  if(f.knockUntil>G.ft){
    f.knockUntil=0;f.rimReady=G.ft+1.25;
    foeFeels(f,'keen',.66,5);
  }else f.knockUntil=G.ft+1.14;
}

// На обратном пути стрела пугает только своего лучника. Он опускает
// лук вместо скорого второго выстрела. Факельщик заслоняется от масла.
// Ни тот ни другой не уходит с траектории возвращённого снаряда.
function northReturn(f,bow){
  const step=f.update;
  f.update=function(dt){
    step.call(this,dt);
    if(this.dead||!this.aware||this.limpNow())return;
    if(!(bow?['loose','draw','chase']:['toss','chase']).includes(this.state))return;
    const q=(bow?G.shots:G.hurls).find(q=>q.src===this&&q.back&&!q.dead&&!q.gone&&!q.stuck&&q!==this.returned);
    if(!q)return;
    this.returned=q;this.recoilT=G.ft;
    foeFeels(this,bow?'wow':'fear',.48,6);
    if(bow){
      if(this.state==='draw')this.set('chase');
      this.asked=this.state==='loose';this.quick=false;
      this.cool=Math.max(this.cool,.68);
    }else this.tossT=Math.max(this.tossT,1.35);
  };
}

// Замах завершён. Окно касания уже закрыто, а следующая часть
// связки ещё не началась. Не даём развернуть её мгновенно за спину.
function northMiss(f,kind){
  const tick=f.attackTick;
  f.attackTick=function(a){
    tick.call(this,a);
    if(this.state!=='atk'||this.atk!==a||this.done||this.t<=a.to||
      this.missed===this.swept||P.state==='die'||this.dist()>155)return;
    this.missed=this.swept;
    const behind=this.toP()!==this.face;
    if(kind==='soldier'&&behind){
      this.plan=[];foeFeels(this,'doubt',.45,6);
    }else if(kind==='spear'&&a===LV.jab){
      if(behind)this.plan=[];
      foeFeels(this,behind?'wow':'keen',.36,6);
    }else if(kind==='axe'&&a===HU.charge){
      this.vx*=.18;FX.dust(this.x+this.face*8,6,6,27,this.y);
      snd('step',this.x,.85);foeFeels(this,'wow',.41,6);
    }else if(kind==='berserk'&&a===BZ.leap){
      this.wind--;foeFeels(this,'tired',.53,6);
    }else if(kind==='drowned'&&a.slam){
      this.plan=[];foeFeels(this,'mad',.56,6);
      const x=this.x+this.face*(a.reach-6);
      for(let i=0;i<8;i++)part(x,this.y-3,rnd(-39,39),rnd(-83,-24),.32,pick(C.water),{g:320});
    }
  };
}
function northRecoil(f,p,kind){
  if(p.rot||f.limpNow())return;
  if(kind==='bow'||kind==='torch'){
    const t=G.ft-f.recoilT;
    if(!(t>=0&&t<.45)||!['loose','chase','toss'].includes(f.state))return;
    const u=smooth(t/.095)*(1-smooth((t-.18)/.27));
    p.hx-=3*u;p.ln-=6*u;p.nod-=12*u;p.jaw=Math.max(p.jaw||0,u);
    if(kind==='bow'){
      p.wa=lerpAng(p.wa,43,u);p.by=lerp(p.by,10,u);p.ax-=5*u;
    }else{
      p.bx=lerp(p.bx,9,u);p.by=lerp(p.by,-5,u);p.op2=u;
      p.wa=lerpAng(p.wa,-118,u);
    }
    return;
  }
  if(f.state!=='atk'||!f.swept||f.missed!==f.swept)return;
  const a=f.atk,t=f.t-a.to,u=smooth(t/.12)*(1-smooth((t-.16)/.27));
  if(kind==='soldier'&&f.toP()!==f.face){
    p.hdx-=4*u;p.nod-=13*u;p.tw-=.58*u;p.bx-=7*u;
  }else if(kind==='spear'&&a===LV.jab){
    p.ax-=7*u;p.bx+=3*u;p.nod+=12*u;
  }else if(kind==='axe'&&a===HU.charge){
    p.hx+=5*u;p.ln+=13*u;p.nod+=12*u;p.by+=4*u;
  }else if(kind==='berserk'&&a===BZ.leap){
    p.hy+=3*u;p.ln+=5*u;p.nod+=17*u;
  }else if(kind==='drowned'&&a.slam){
    p.nod+=17*u;p.hdx-=3*u;
  }
}
function northSteel(f,kind){
  if(kind==='bow'||kind==='torch')northReturn(f,kind==='bow');
  if(['soldier','spear','axe','berserk','drowned'].includes(kind))northMiss(f,kind);
  if(kind==='guard')northRim(f);
  if(kind==='bow'){f.rigging=northBow;return;}
  if(FENCE[f.type])northFence(f);
  if(kind==='drowned')return;
  const before=f.rigging;
  f.rigging=function(p){
    before?.call(this,p);
    northRecoil(this,p,kind);
    if(p.rot){northLaid(this,p);}
    if(p.ring)return;
    const k=this.L.k||1,a=this.state==='atk'&&this.atk;
    if(kind==='spear'&&!p.rot){
      // Не теряем наконечник в конце укола. В стойке пятка
      // поднята на толщину обмотки над полом.
      const [,,x,y]=spineOf(p,k);
      p.ax=Math.min(p.ax,28-x);
      if(this.aware&&['chase','alert','brace','wall'].includes(this.state))p.ay+=2.8*smooth((p.wa+56)/46);
      p.ay=Math.min(p.ay,(-2+22*Math.sin(p.wa*RAD)-y)/k);
    }else if(kind==='axe'&&a.slam){
      // Центр лезвия, а не конец топорища, попадает в зарубку.
      const u=smooth((this.t-a.slam+.09)/.09)*(1-smooth((this.t-a.slam-.2)/.26));
      p.ln=lerp(p.ln,9,u);p.hx=lerp(p.hx,4,u);
      p.ax=lerp(p.ax,7,u);p.ay=lerp(p.ay,7,u);
    }else if(kind==='berserk'&&!p.rot){
      // При перекрёстном ударе оба топора остаются над настилом.
      const [,,,y]=spineOf(p,k);
      p.ay=Math.min(p.ay,(-11-y)/k);p.by=Math.min(p.by,(-11-y)/k);
    }else if(a===DR.chop||a===DR.lunge||a===NORTH_RIM){
      const u=smooth((this.t-a.from+.07)/.1)*(1-smooth((this.t-a.to-.1)/.28));
      p.ln=lerp(p.ln,9,u);p.hx=lerp(p.hx,5,u);
      p.ax=lerp(p.ax,a.thrust?10:5,u);
    }
    // У переноса клинка под рукой есть глубина. Древко уходит
    // вперёд от зрителя, не прорезая пол под ступнями.
    const s=Math.sin((p.wa+(p.rot||0))*RAD);
    if(a===DR.back||a===TC.back){
      // Нижняя половина обратного взмаха — одна плавная дуга.
      p.flat=Math.max(p.flat||0,.74*smooth(s/.3));
    }else if(s>.72&&kind!=='spear')p.flat=Math.max(p.flat||0,smooth((s-.72)/.25));
  };
}

function sagaFoe(kind,x,o={}){
  let f;
  if(NORTH_MAGES[kind])f=new NorthMage(kind,x,o);
  else if(kind==='enchanted'){
    f=new Draugr(x,{helm:true,...o});f.enchant=hash2(x,5,92)>.48?'fire':'ice';f.coatT=1;
    f.L={...f.L,k:1.07,pauldron:ramp('#303945 #67757e #c2d3d4'),fx:{...f.L.fx,tool:()=>f.dulled>0?WEAPON.rusty:NORTH_EDGES[f.enchant]}};
    const parry=f.parried;
    f.parried=function(line){
      parry.call(this,line);
      // Сбить чары можно вместе с клинком. За оглушением остаётся
      // время для одной обычной атаки, прежде чем дол вспыхнет снова.
      if(this.dulled>0)return;
      this.dulled=4.2;
      if(this.tip)FX.ring(this.wx(this.tip[0]),this.wy(this.tip[1]),18,NORTH_COL[this.enchant],.29);
    };
  }else if(kind==='reaper'){
    f=new RyeReaper(x,o);
    f.rigging=p=>{
      // За плечом. Верхняя рука больше не пересекает глаза под полями шляпы.
      if(!p.rot&&p.two)p.ax+=3.5*smooth((-p.wa-60)/48);
    };
  }else if(kind==='longlegs')f=new NorthSpider(x,{haymaker:true,hpMax:76,mid:20,r:14,...o});
  else if(kind==='white'){
    const look=!o.look||o.look==='white'?'sleet':o.look;
    f=new Warg(x,{hpMax:85,speed:122,dims:[166,114,82,82],...o,look,k:WARG[look].k});
  }else if(kind==='guard'){
    f=new Draugr(x,{helm:true,poiseMax:35,hpMax:94,...o});f.northShield=true;northBuckler(f);
    f.guarding=()=>!f.dead&&!f.limpNow()&&f.state!=='atk'&&f.state!=='rise';
  }else if(kind==='drowned'){
    f=new Huscarl(x,{hpMax:370,souls:750,poiseMax:70,whole:true,dims:[192,124,94,100],...o});
    f.title='Утопленник с якорем';f.mini=true;f.shownBar=()=>f.aware&&!f.dead&&Math.abs(P.x-f.x)<320;
    f.L={...f.L,weapon:'anchor',cape:ramp('#0b2228 #143a40 #236568'),
      collar:ramp('#19252b #445d5b #83ac9d'),pauldron:ramp('#254143 #548082 #c1e3d3')};f.gift='anchor';f.rigging=anchorBrace;
  }else{
    const Ctor=NORTH_KINDS[kind],dims=NORTH_ARM_SPAN[kind];
    f=new Ctor(x,dims?{dims,...o}:o);
  }
  f.northKind=kind;
  if(kind==='torch')northTorch(f);
  if(kind==='white'||kind==='wolf'||kind==='ashDog'||kind==='boar')northWolf(f);
  if(['soldier','spear','axe','bow','torch','berserk','guard','enchanted','drowned'].includes(kind))northSteel(f,kind);
  const hit=f.hurt.bind(f),die=f.die.bind(f),step=f.update.bind(f);
  f.title=f.title||({rune:'Рунник',seer:'Провидица',dark:'Чернокнижник',clerk:'Костяной дьяк',mirror:'Зеркальщик',
    puppet:'Кукловод',spitter:'Плевальщица',enchanted:'Зачарованный',reaper:'Косец',longlegs:'Долгоног',
    white:'Белый волк',guard:'Щитоносец',bones:'Скелет',heap:'Костяной исполин',spider:'Паук'})[kind];
  f.hurt=a=>{
    if(f.dead)return 'none';
    if(f.northGuard&&!f.northGuard.dead){
      if(a.heavy&&f.northGuard.school==='puppet')silkSnap(f.northGuard,f.x,f.y-28);
      else {if(f.northGuard.school==='seer')f.northGuard.braceWard(f,a);return 'immune';}
    }
    if(f.northShield&&f.guarding()&&f.face===-a.dir&&!a.crit&&!a.heavy){northKnock(f,a);return 'guard';}
    return hit(a);
  };
  f.update=dt=>{
    if(!f.dead&&!f.aware&&!f.callT&&Math.abs(P.x-f.x)>420)return;
    if(f.enchant&&f.dulled>0){
      f.dulled-=dt;f.coatT=0;
    }else if(f.enchant&&!f.dead){
      f.coatT-=dt;
      if(f.coatT<0){
        f.enchant=f.enchant==='ice'?'fire':'ice';f.coatT=5.5;
        if(Math.abs(P.x-f.x)<225){snd('glint',f.x,.52);FX.ring(f.x,f.y-30,22,NORTH_COL[f.enchant],.24);}
      }
    }
    const hp=P.hp;step(dt);
    if(f.northShield)f.shieldUp=clamp(f.shieldUp+(f.guarding()?1:-1)*dt*8,0,1);
    if(f.enchant&&!(f.dulled>0)&&P.hp<hp)soakEl(P,f.enchant,.58);
  };
  f.die=o=>{
    if(f.dead)return;
    die(o);if(kind==='drowned'&&!G.taken.drowned){G.taken.drowned=1;if(!owns('anchor'))gain('anchor');saveGame();}
    if(f.waveUnit){const q=northR().battle;if(q)q.slain++;}
  };
  return f;
}
function sagaCall(kind,x,o={}){const f=sagaFoe(kind,x,o);G.foes.push(f);return f;}
/* Рисуем только то, что держится поверх брони и движется вместе с ней. */
function northTrim(X,Y,w){
  const s=northR();
  for(const f of G.foes){
    if(f.dead||X(f.x)<-80||X(f.x)>w+80)continue;
    if(f.enchant&&!(f.dulled>0)&&f.tip){
      const x=X(f.wx(f.tip[0])),y=Y(f.wy(f.tip[1])+(f.lag||0)+(f.sink||0));
      glowAt(g,x,y,13,f.enchant==='fire'?'245,77,26':'128,199,255',.83);
    }
  }
  for(const q of s.bones){
    const [ax,ay,u]=skullFlight(q),x=X(ax),y=Y(ay);
    if(x<-20||x>w+20)continue;
    const bone=made('north-skull',()=>{const b=new Buf(20,17);northSkull(b,10,9,1.16);b.outline(INK);return b.canvas();});
    if(u<1) {
      g.save();g.translate(x,y-8);g.rotate(rn(16*u)*Math.PI/8);
      if(q.shed&&q.t<.12){const k=lerp(.64,1,smooth(q.t/.12));g.scale(k,k);}
      g.drawImage(bone,-10,-8);g.restore();
    }else g.drawImage(bone,x-10,y-16);
    if((!q.minion||q.rang)&&q.back-q.t<3)glowAt(g,x,y-8,20,'156,245,219',.55+.25*Math.sin(G.ft*10));
  }
}

