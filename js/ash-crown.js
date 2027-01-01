'use strict';
/* Две короны Сурта. Конь из литейной может сбить хозяина с ног,
   ранит его только «Зимний клык». Волну можно тратить и на защиту. */
function surtFire(f,d=f.face,heavy=false){
  const x=f.x+d*16,y=ground(x)-7;
  northBolt(f,'fire',x,y,d*(heavy?198:148),0,heavy?25:18,{low:true,unblock:true,slag:true});
  lamp(x,y,54,'#fc681e',.19);
  FX.sparks(x,y,d,12);snd('flame',x,.55);
}
function surtStamp(f,drop){
  const v=northArenaX(f.x+f.face*(drop?139:124),3);
  if(f.state!=='attack')return;
  f.lastStamp=v;
  northOmen('fire',v,drop?.74:.63,drop?23:19,{src:f,dmg:17,low:true,slag:true});
  FX.sparks(v,ground(v),-f.face,18);
  if(drop&&f.phase===2)for(const d of [-1,1])surtFire(f,d,false);
}
function surtCrown(f){
  // Пропускаем недостижимые точки у стен. Сдавливать несколько
  // фонтанов в одной точке нельзя. В каждом ряду есть проходы.
  const hot=f.phase===2,step=hot?71:82,center=northArenaX(f.targetX,23);
  const x=f.x+18*f.face,crown={cold:0};
  f.eruptions=(f.eruptions||0)+1;
  for(let i=hot?-3:-2;i<=(hot?3:2);i++){
    const u=center+i*step;
    if(u<ARENA.x0+17||u>ARENA.x1-17)continue;
    const k=Math.abs(i);
    northOmen('fire',u,(hot?.87:1.04)+k*(hot?.23:.29),hot?20:19,{dmg:26,slag:true,high:true,src:f,crown});
  }
  snd('rumble',x);FX.embers(x,f.y-49,14,66);
}
function surtMelt(x,y,d){
  if(!G.inBoss||y<ground(x)-19)return;
  const s=northR();
  for(const m of s.marks)if(m.slag&&!m.done&&!m.safe&&Math.abs(m.x-x)<=m.r+7){
    m.safe=true;m.t=m.delay;m.cold=true;
    s.stopped=(s.stopped||0)+1;
    iceBurst(m.x,m.y,9,65);FX.sparks(m.x,m.y,d,6);
    lamp(m.x,m.y-6,43,'#b9e8ff',.26);snd('hiss',x,.54);
    // Два жерла одной короны отдают холод в колдующую руку.
    // Оставшиеся столбы всё ещё опасны, урона заочно не наносим.
    const f=m.src;
    if(m.crown&&++m.crown.cold===2&&f.action==='cast'&&
       (f.state==='attack'||f.state==='recover'||f.state==='move')){
      f.quenchedAt=f.duelT;f.quenchedX=m.x;lordSpeak(f,'quench');
      f.rimeUntil=Math.max(f.rimeUntil||0,G.ft+1.02);
      f.begin('hurt',1.12);f.cd=.28;
      snd('iceBrk',m.x,.64);FX.ring(m.x,m.y-8,28,'#b9f1ff',.28);
    }
  }
  for(const b of s.bolts)if(b.slag&&!b.dead&&Math.abs(b.x-x)<17){
    b.dead=true;
    s.stopped=(s.stopped||0)+1;
    steamAt(x,y-8);snd('sizzle',x,.69);iceBurst(x,y,8,56);
  }
}
function surtStart(f){
  const s=northR();
  s.marks=s.marks.filter(m=>!m.slag);
  s.bolts=s.bolts.filter(b=>!b.slag);
  f.dur=1.68;
  northBanner('ВТОРАЯ КОРОНА',1.22);
  if(s.once.foal||!G.taken.slagCast||!northTaleDone('forge'))return;
  const d=f.x<(ARENA.x0+ARENA.x1)*.5?-1:1;
  f.dur=2.2;
  s.once.foal=true;
  s.runFoal={f,t:0,d,x:f.x-48*d};
  snd('slagPipes',f.x,.53);
}
function surtChange(f){
  if(f.state!=='change')return false;
  const s=northR(),a=s.runFoal;
  if(!a||a.f!==f){
    if(f.anim>.74&&!f.crowned){
      f.crowned=true;
      for(const d of [-1,1])surtFire(f,d,false);
    }
    return false;
  }
  // Нос и передние копыта догоняют наклонённый наплечник.
  a.t=f.t;
  if(f.t>.69&&!a.called){a.called=true;snd('neigh',a.x-a.d*93,.83);}
  if(f.t<1.83)return false;
  a.struck=true;
  lamp(f.x,f.y-51,133,'#ffb539',.43);
  FX.ring(f.x,f.y-49,81,'#ffe9a8',.36);FX.sparks(f.x,f.y-52,a.d,27);
  FX.dust(f.x,12,23,54,f.y);
  snd('hitBig',f.x,.89);shake(3);
  freeze(.09);f.cd=.37;f.begin('kneel',1.87);f.crowned=true;f.stumbled=true;
  f.rimeUntil=G.ft+.29;
  return true;
}
function surtClock(s,dt){
  const a=s.runFoal;if(!a||!a.struck)return;
  a.t+=dt;
  if(a.t>2.91||!G.inBoss)s.runFoal=null;
}
function surtRider(s,X,Y){
  const a=s.runFoal;if(!a||!G.inBoss)return;
  const u=a.t,d=a.d;
  if(u<.5)return;
  const k=clamp((u-.5)/1.33,0,1),p=clamp((u-1.83)/1.02,0,1);
  const x=a.x+d*(p*324-302*(1-k));
  const y=ground(x)-rn(12+35*(1-k)+Math.sin(k*Math.PI)*13+67*p*p);
  g.save();
  g.globalAlpha=smooth(3.88*k)*smooth((1-p)/.59);
  const t=G.ft,v=X(x),b=Y(y);
  wheelHorse(v,b,t,true,true,d,true);
  for(let i=0;i<38;i++){
    const j=(i*.123+t*1.83)%1;
    northPixel(v-d*(40+j*101),b-34+rn(hash2(i,1,6)*22+j*38),i%4?2:4,1,i%3?'#ffc062':'#f3fdff');
  }
  if(!G.calm)glowAt(g,v,b-34,96,'255,168,71',.27);
  g.restore();
}
function surtMark(m,x,y){
  const u=clamp(m.t/m.delay,0,1),t=G.ft,r=m.r;
  g.save();
  if(!m.done){
    for(let i=-r;i<=r;i++){
      const n=rn(Math.cos(i*.47)*1.3);
      northPixel(x+i,y+n,1,6,'#492023');
      northPixel(x+i,y+n+1,1,3,'#c74414');
      if(Math.abs(i)/(r+1)<u)northPixel(x+i,y+n+1,1,2,u>.78?'#fff8b6':'#ffb024');
    }
    for(const d of [-1,1]){
      const a=x+d*(r-1);
      northPixel(a-1,y-6,3,7,'#ffb524');
      northPixel(a-1,y-7,3,2,'#fff7b1');
      for(let j=0;j<7;j++){
        const k=(t*1.72+j*.137)%1,b=x+d*rn((1-k)*hash2(j,11,7)*r);
        const h=12+u*(m.high?54:24);
        g.globalAlpha=(1-k)*.9;
        northPixel(b,y-rn(h*k)-4,1,3,j&1?'#ffaf31':'#ffec92');
      }
      g.globalAlpha=1;
    }
    if(!G.calm)glowAt(g,x,y,23+rn(29*u),'255,93,13',.28+.17*u);
  }else{
    const k=clamp((m.t-m.delay)/.34,0,1);
    const cols=m.cold?['#498397','#77c6d9','#c5f8ff','#fcfdf3']:['#88271e','#e6591b','#ffb43d','#fff8aa'];
    const h=(m.cold?23:m.high?78:39)*Math.min(1,.68+13*k)*(1-k**1.91);
    g.globalAlpha=Math.min(1,2-2*k);
    for(let i=-r;i<r;i+=2){
      const f=1-Math.abs(i)/r;
      const v=rn(h*(.5+.54*f)*(.74+hash2(i,rn(18*k),31)*.39));
      northPixel(x+i,y-v,2,v+2,cols[0]);northPixel(x+i,y-rn(v*.9),2,rn(v*.9),cols[1]);
      northPixel(x+i,y-rn(v*.73),2,rn(v*.73),cols[f>.76?3:2]);
    }
    if(!G.calm)glowAt(g,x,y-18,m.high?81:53,m.cold?'136,207,228':'255,152,38',.34);
  }
  g.restore();
}
function surtTongue(b,x,y,d){
  const h=rn(5+3*Math.sin(b.age*27));
  for(let i=0;i<24;i++){
    const u=x-(i-6)*d,w=rn((19+h)*(1-i/27))+(i%6<2?3:0);
    northPixel(u,y+4-w,1,w+1,'#7c241e');
    northPixel(u,y+5-rn(w*.83),1,rn(w*.8),'#f46517');
    northPixel(u,y+4-rn(w*.55),1,rn(w*.51),i<8?'#fff3a6':'#ffb128');
  }
  for(let i=0;i<7;i++){
    const k=(b.age*2+i*.141)%1;
    northPixel(x-rn(37*k)*d,y-9-rn(17*k+4*Math.sin(i)),2,2,i%2?'#ff711d':'#fff696');
  }
  if(!G.calm)glowAt(g,x,y-7,33,'255,90,12',.35);
}
