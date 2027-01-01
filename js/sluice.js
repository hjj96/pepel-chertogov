'use strict';
/* Две цистерны. Выпустить воду можно с любого берега. Освобождённая
   плотница оставит клин. Забить его в ворот можно только один раз. */
function gaolFlood(s){
  const {C}=GAOL;
  s.basins=GAOL.basins.map(({h,a,z,l,r},i)=>({
    h,a,z,l,r,speed:i?2.16:1.75,level:G.taken.sluicePin===h?2:i?15:9,
    time:0,daze:0,wake:0,turn:0,phase:0,wobble:0,wet:0
  }));
  s.drained=G.taken.sluicePin===C?1:0;
}
function gaolDrainMouth(b,x,v){
  const r=GAOL_BAR;
  berth(b,x,v-3,47,51,x);
  for(let i=-2;i<=2;i++){
    const u=x+i*7;
    b.rect(u-1,v-54,3,51,r[0]);b.rect(u-1,v-52,1,47,r[3]);b.rect(u-1,v-41,1,6,r[4]);
  }
  for(const z of [8,42]){
    b.rect(x-23,v-z-2,46,5,r[1]);b.rect(x-21,v-z-2,42,1,r[4]);
    for(const i of [-20,20])b.rect(x+i,v-z,2,2,r[3]);
  }
  gaolChain(b,x,v-54,v-93);
  b.ellipse(x,v-91,7,7,r[0]);b.ellipse(x,v-91,6,6,r[3]);b.ellipse(x,v-91,3,3,r[1]);
}
function gaolWheel(){
  return made('gaol-wheel',()=>{
    const r=GAOL_RUST,m=GAOL_BAR,b=new Buf(44,44);
    const point=(a,d)=>[rn(22+Math.cos(a)*d),rn(22+Math.sin(a)*d)];
    for(let i=0;i<8;i++){
      const a=i*TAU/8,[x,y]=point(a,20),[u,v]=point(a,13);
      b.line(22,22,x,y,r[1],5);b.line(22,22,x,y,r[3],3);b.line(22,21,x,y-1,r[5]);
      b.rect(x-1,y-1,3,3,r[4]);b.rect(x-1,y-1,2,1,r[6]);
      b.rect(u-2,v-2,5,5,m[1]);
    }
    for(let y=4;y<40;y++)for(let x=4;x<40;x++){
      const d=Math.hypot(y-22,x-22);if(d<11||d>16)continue;
      b.set(x,y,r[d<12||d>15?1:d<13?6:d<14?5:3]);
    }
    for(let i=0;i<8;i++){
      const [x,y]=point(i*TAU/8,14);b.rect(x-1,y-1,3,3,m[0]);b.set(x,y,m[5]);
    }
    b.ellipse(22,22,6,6,m[0]);b.ellipse(22,22,5,5,r[4]);b.rect(19,19,6,6,m[2]);b.rect(20,20,3,3,m[4]);
    b.set(20,20,m[6]);return b.outline(INK);
  });
}
// В старой записи известен только ярус. На нём клин остаётся слева.
function gaolPinAt(q){
  const t=G.taken;
  return t.sluicePin===q.h?(t.sluiceWheel===q.r?q.r:q.l):null;
}
function gaolTurn(s,q,x){
  const t=G.taken;
  if(t.sluicePin===q.h){
    northTell(x===gaolPinAt(q)?'Клин держит. На этом ярусе вода больше не поднимется.':
      'Клин на другом берегу держит затвор открытым.');snd('knock',x,.48);return;
  }
  if(t['find-prison-3']&&!t.sluicePin&&q.time>0){
    t.sluicePin=q.h;t.sluiceWheel=x;q.turn=0;
    saveGame();snd('clang',x);FX.dust(x+(x===q.l?18:-18),8,7,48,-q.h-50);
    northTell('Дубовый клин встал в паз. Этот затвор останется открытым.');return;
  }
  q.time=23;q.turn=1.1;s.drained=q.h===GAOL.C?q.time:s.drained;q.wobble=1;
  snd('chain',x,.8);snd('rumble',x,.57);shake(1.3);
  northTell(t['find-prison-3']&&!t.sluicePin?'Вода уходит. Нажми ещё раз, чтобы забить клин.':q.h===GAOL.C?
    'Под плеском слышен стук. На стене за аркой кто-то считает дни.':'Вода уходит. Успей перейти до второго удара цепи.',4.2);
}
function gaolSluicePrompt(s){
  const t=G.taken;
  for(const q of s.basins)for(const x of [q.l,q.r])if(northNear(x,q.h,23)){
    const verb=t.sluicePin===q.h?(x===gaolPinAt(q)?'Осмотреть клин':'Осмотреть затвор'):
      t['find-prison-3']&&!t.sluicePin&&q.time>0?'Забить клин':q.time>0?'Подтянуть ворот':'Спустить воду';
    return {s:verb,x,run:()=>gaolTurn(s,q,x)};
  }
}
function gaolSlosh(x,y,size){
  for(let j=0;j<size;j++){
    part(x+rnd(-5,5),y,rnd(-39,39),rnd(-58,-12),rnd(.22,.38),
      pick([hex('#499498'),hex('#89bac1'),hex('#b4cfd2')]),{g:234,floor:false});
  }
}
function gaolFlow(s,dt,active){
  for(const q of s.basins){
    const pinned=G.taken.sluicePin===q.h,on=P.x>=q.a&&P.x<=q.z&&-P.y>=q.h-3&&-P.y<q.h+132;
    const was=q.time,wasWet=q.wet;
    q.time=Math.max(0,q.time-dt);
    if(was>0&&q.time===0&&!pinned&&on){snd('chain');northTell('Цепь сорвалась. Вода возвращается!',2.5);}
    if(was>3&&q.time<=3&&!pinned&&on)snd('chainTick',P.x,.85);
    if(q.h===GAOL.C)s.drained=pinned?1:q.time;
    const empty=pinned||q.time>0,speed=empty?-30:on&&active?q.speed:0;
    q.level=clamp(q.level+dt*speed,2,63);
    q.turn=Math.max(0,q.turn-dt);
    if(!pinned)q.phase+=dt*(q.turn*6+(empty&&q.level>2?1:0));
    q.wobble=Math.max(0,q.wobble-dt*.72);
    q.wet=on?Math.max(0,q.h+q.level+P.y):0;
    q.wake=Math.max(0,q.wake-dt*1.35);
    if(!on||!active){q.daze=0;continue;}
    const v=-q.h-q.level;
    if(q.wet>3){
      if(wasWet<=3||Math.abs(P.vx)>26&&s.time-q.last>.18){
        q.last=s.time;gaolSlosh(P.x,v,wasWet<=3?10:4);
        if(wasWet<=3||s.time-(q.voice||0)>.44){snd('plash',P.x,.44);q.voice=s.time;}
        q.wake=Math.min(1,q.wake+.47);
      }
      if(q.wet>14){P.burn=0;if(!P.air&&P.state==='move')P.vx*=q.wet>26?.86:.95;}
      if(q.wet>29&&wasWet<=29&&s.time-(q.hint||-10)>6){
        northTell('Уходи на выступы или крути медное колесо!',3);q.hint=s.time;
      }
    }
    if(q.wet>42){
      if(Math.random()<dt*12)part(P.x+rnd(-5,5),P.y-38,0,-28,.48,hex('#b3d5d9'),{g:-62,floor:false});
      if((q.daze+=dt)>1.65){
        q.daze=0;northDamage('ice',{x:P.x-2,dmg:12,unblock:true,stam:14});snd('splash');gaolSlosh(P.x,v,8);
      }
    }else q.daze=0;
  }
}
function gaolValves(s,X,Y,w){
  for(const q of s.basins){
    const v=Y(-q.h)-27;if(v< -34||v>V.h+107)continue;
    const at=gaolPinAt(q),pinned=at!==null;
    for(const x of [q.l,q.r]){
      const u=X(x);if(u< -24||u>w+24)continue;
      // Парные колёса запираются вместе. В паз у края кладки
      // деревянный клин входит между двумя соседними спицами.
      const d=x===q.l?1:-1,z=u+18*d;
      const step=pinned?(36+d*2)%36:rn(q.phase*36/TAU)%36;
      const wheel=made('gaol-turn'+step,()=>{
        const b=new Buf(46,46);spin(b,gaolWheel(),23,23,22,22,step*TAU/36);return b.canvas();
      });
      g.drawImage(wheel,u-23,v-23);
      northPixel(z-5,v-27,11,9,'#171a1b');
      northPixel(z-4,v-26,9,7,'#52514d');northPixel(z-4,v-26,9,1,'#858076');
      for(const i of [-4,3])northPixel(z+i,v-24,2,2,'#b3a58a');
      northPixel(z-2,v-25,5,6,'#151616');
      if(x===at){
        northLine(u+4*d-2,v-7,z-2,v-25,'#2c2015',5);
        northLine(u+4*d-1,v-6,z-1,v-24,'#d7a862',3);
        northLine(u+4*d,v-6,z,v-24,'#ffe5a7');
        northPixel(z-2,v-26,5,2,'#aa6935');northPixel(z-2,v-26,5,1,'#ffe5a7');
      }
      const green=q.time>0||pinned;
      for(let j=0;j<4;j++){
        const a=pinned||q.time>j*5.7;
        northPixel(u-10+6*j,v-33,4,4,'#16191b');
        northPixel(u-9+6*j,v-33,2,3,a?'#9aecc6':'#926840');
      }
      addLight(x,-q.h-26,61,green?'#71ccbc':'#ffc264',.58+.04*Math.sin(G.ft*4.5+x),.25);
    }
  }
}
function gaolSurface(s,X,Y,w,h){
  const t=G.calm?0:G.ft;
  for(const q of s.basins){
    const a=Math.max(0,X(q.a)),z=Math.min(w,X(q.z)),v=Y(-q.h);
    if(z<=a||v<0||v>h+70)continue;
    const hero=X(P.x),top=v-rn(q.level),left=X(q.l),right=X(q.r);
    g.save();g.beginPath();g.rect(a,v-68,z-a,68);g.clip();
    for(let i=a;i<z;i++){
      const u=i-left,d=Math.abs(i-hero),dist=Math.min(Math.abs(i-left),Math.abs(i-right));
      const rim=top+rn(.86*Math.sin(t*2.7+u/28)+.48*Math.sin(t+u/11)+
        q.wake*2.7*Math.sin(t*9-d*.21)*Math.max(0,1-d/94)+
        q.wobble*3*Math.sin(t*10-dist*.27)*Math.max(0,1-dist/104));
      const tint=dist<15&&q.time>0;
      g.globalAlpha=.52;northPixel(i,rim,1,v-rim,'#173443');
      g.globalAlpha=.79;northPixel(i,rim,1,1,tint?'#cef6c1':'#77b1bc');
      g.globalAlpha=.47;northPixel(i,rim+1,1,2,'#386670');
      if(v>rim+16){g.globalAlpha=.31;northPixel(i,rim+16,1,v-rim-16,'#071625');}
      if(u%13===5){
        g.globalAlpha=.47;northPixel(i+rn(Math.sin(u+t*2)*4),rim+4+rn(4*Math.sin(u+t)),4,1,'#85b9bd');
      }
    }
    for(const [x,k] of [[q.l,1],[q.r,1],...GAOL.lamps.filter(([,h])=>h>q.h&&h<q.h+145).map(([x,,ice])=>[x,ice?2:0])]){
      const u=X(x);if(u<a-28||u>z+28)continue;
      for(let j=0;j<9;j++){
        const n=rn(Math.sin(j+x+t*4)*6);g.globalAlpha=(9-j)*.059;
        northPixel(u-7+n,top+2+j*3,11+j,2,k===2?'#8fdfef':k===1?'#96dccb':'#ffc673');
      }
    }
    if(q.wet&&q.wet<39)for(const d of [1,-1])for(let i=1;i<4;i++){
      const k=(t*1.6+i*.33)%1;g.globalAlpha=(1-k)*.64;
      northPixel(hero-3+d*(8+k*22),top+rn(Math.sin(k*6)*2)+2,6,1,'#e1faff');
    }
    g.restore();
  }
}
/* Лотки по краям бассейна уходят в вырубленные под проходами стоки.
   Малый слив слышен раньше, чем колесо появится в кадре. */
function gaolSpillway(b,x,y){
  const r=HUE.carve,m=GAOL_BAR;
  b.rect(x-13,y-111,26,34,r[1]);b.rect(x-13,y-113,26,3,r[3]);b.rect(x-13,y-113,26,1,r[5]);
  b.ellipse(x,y-98,12,10,m[0]);b.ellipse(x,y-98,11,9,r[3]);
  b.ellipse(x,y-97,8,7,r[0]);b.ellipse(x,y-98,7,5,m[1]);
  for(let i=0;i<5;i++){
    b.rect(x-5+i*3,y-103,1,11,m[2]);b.set(x-5+i*3,y-102,m[4]);
  }
  b.poly([x-9,y-94,x-8,y-87,x-6,y-82,x+7,y-82,x+9,y-94],m[1]);
  b.rect(x-8,y-89,16,2,r[4]);b.rect(x-10,y-84,20,3,r[2]);b.rect(x-11,y-85,22,1,r[5]);
  b.rect(x-6,y-84,12,4,r[0]);
  const R=rng(x);
  for(let j=0;j<14;j++){
    const u=x+(j%2?1:-1)*R.int(6,14),h=R.int(3,18);
    b.line(u,y-80,u,y-80+h,TOMB.lichen[R.int(0,2)]);
  }
}
function gaolFlowArt(s,X,Y,w){
  for(const q of s.basins){
    const y=Y(-q.h);if(y<0||y>V.h+112)continue;
    const t=G.calm?0:G.ft,stop=q.time>0||G.taken.sluicePin===q.h;
    for(const [x,d] of [[q.a,1],[q.z,-1]]){
      const u=X(x),v=y-rn(q.level),base=u+13*d;
      if(u< -39||u>w+39)continue;
      if(!stop){
        pourAt(base-4,y-81,v,9,G.calm?0:77,.39,3);
        pourAt(base-2,y-81,v,4,G.calm?0:112,.56,1);
        for(let i=0;i<5;i++){
          const a=(t*2+i*.2)%1,n=rn(Math.sin(i*3+t*4)*10);
          northPixel(base+n,v-rn(4*Math.sin(a*Math.PI)),i%2?2:1,1,'#93b7b3');
        }
      }else{
        const n=(t*.76+x*.011)%1;
        northPixel(base-2,y-80+(y-v<79?80+v-y:0)*n*n,1,3,'#789fa8');
      }
    }
  }
}
function gaolSill(s,X,Y,w,h){
  const t=G.calm?0:G.ft;
  for(const q of s.basins){
    const v=Y(-q.h),top=v-rn(q.level);
    if(v<0||top>h)continue;
    for(const [x,d] of [[q.a,1],[q.z,-1]]){
      const u=X(x);if(u< -36||u>w+36)continue;
      g.save();
      for(let j=1;j<=16;j++){
        const k=rn((v-top)*Math.sin(j/16*Math.PI*.5));
        const y=top+k,px=u-j*d;
        g.globalAlpha=.5;northPixel(px,y,1,Math.max(1,v-y),'#193943');
        g.globalAlpha=.72;northPixel(px,y,1,1,j<10?'#80afae':'#4a777b');
        const p=(j*31+t*3.1)%1;
        if(top<v-6&&j%3===0)northPixel(px-1,y+p*(v-y-5),2,2,'#83b0b3');
      }
      g.globalAlpha=.86;
      for(let j=0;j<10;j++){
        const px=u-d*j*2;
        northPixel(px,v-1,2,4,'#10171d');northPixel(px,v,1,3,'#657073');
        if(q.level>6&&j%2===0)northPixel(px,v+3,1,2+rn((.5+.5*Math.sin(j+t*5))*7),'#548490');
      }
      g.restore();
    }
  }
}
