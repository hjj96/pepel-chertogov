'use strict';
/* Две перекладины на рельсах держат переход, пока горн его
   не нагреет. Закалить переход можно той же волной, что и реку. */
function slagChannels(s){
  for(const [i,p] of PITS.entries()){
    p.grate=i===1||i===3;
    p.tempered=!!G.taken['slagRail'+i];
    p.hot=0;p.clock=0;p.index=i;p.fog=0;p.fall=0;
    p.surge=0;p.lip=rim(p)+22;
  }
  s.bank=null;
}
function slagSettle(p){
  if(p.tempered)return;
  p.tempered=true;
  G.taken['slagRail'+p.index]=1;
  snd('gem2',p.x0,.66);
  lamp((p.x0+p.x1)*.5,rim(p),91,'#b3f9ff',.52);
  northTell('Синяя сталь. Этот мост устоит и после оттепели.',4);
  saveGame();
}
function slagHeat(s,dt,active){
  s.lavarise=.5+.5*Math.sin(s.time*.8);
  const x=P.x;
  for(const p of PITS){
    const l=p.x0,r=p.x1,i=p.index,near=x>l-121&&x<r+98;
    p.fog=Math.max(0,p.fog-dt);p.fall=Math.max(0,p.fall-dt);
    if(p.cold)p.cold=Math.max(0,p.cold-dt);
    p.surge=.5+.5*Math.sin(s.time*(.75+.022*i)+i*1.72);
    if(p.grate&&!p.tempered&&active&&(p.clock>0||near)){
      if(!p.clock){
        northTell('Железо плавится. Закали мост морозной волной, пока он цел.',4.5);
        snd('clang',l,.6);
      }
      const prev=p.hot;
      p.clock+=dt;
      p.hot=smooth((p.clock-.22)/5.68);
      for(const a of [.55,.81,.94])if(prev<a&&p.hot>=a){
        const u=(l+r)/2;
        if(near){
          FX.sparks(u,rim(p),i===3?1:-1,11);
          snd('creak',u,.68);snd('flame',u,.36);shake(.7);
        }
      }
      if(p.clock>6.04){
        p.grate=false;p.fall=.83;
        if(near){
          shake(1.82);snd('crumble',x,.8);snd('flame',l);
          for(let u=l+4;u<r;u+=13)FX.sparks(u,rim(p)+3,u<(l+r)*.5?1:-1,4);
        }
      }
    }
    // Перед изломом волна опадает под ещё целым настилом.
    // К первому свободному кадру уровень уже равен уровню реки.
    if(p.tempered)p.hot=Math.max(0,p.hot-dt*3);
    const extra=p.grate?p.hot*smooth((6.04-p.clock)/.4):0;
    p.lip=rim(p)+rn(29-24*Math.max(p.surge,extra));
    if(!near||!active||P.state==='die')continue;
    const over=x>l&&x<r;
    if(!p.ice&&!p.grate){
      if(over&&P.air&&P.vy>0&&P.y>=p.lip+3){
        FX.embers(x,p.lip,19,80);lamp(x,p.lip,80,'#ffb647',.44);
        northFall(p);
        return;
      }
      if(p.surge>.88&&x>l-15&&x<r+15&&!P.air)soakEl(P,'fire',dt*.74);
    }
    if(!over)s.bank=x<l?l-25:r+25;
    if(p.ice&&over&&p.cold<2.1&&!s.once.crack){
      s.once.crack=true;northTell('Трещит! К берегу или ещё раз ударь по льду.',2.4);
    }
  }
}
/* Пузырьки и корка плывут с металлом, пена держится у самых
   стен. Ширина каждого русла соответствует разрыву в геометрии. */
function slagTexture(){
  const b=new Buf(256,266),r=SMELT.seam;
  // Цилиндрические координаты дают бесшовную текстуру.
  for(let i=0;i<256;i++){
    const u=i/256*TAU,a=Math.cos(u)*4,t=Math.sin(u)*4;
    for(let j=0;j<b.h;j++){
      const n=vnoise(a+j*.18,t+j*.022,99)*.42+vnoise(t*2.8+j*.27,a*2.7+j*.04,860)*.33+
        vnoise(t+j*.04,a+j*.062,931)*.25;
      const k=n<.32?1:n<.46?2:n<.54?3:n<.66?4:n<.775?5:6;
      const h=clamp(k+1-rn(j/48),1,6);
      // У дна русло уходит в ту же тень, что нижние уступы.
      const z=smooth((j-71+13*n)/157);
      b.set(i,j,mix(r[h],r[0],z));
    }
  }
  return b.canvas();
}
function slagFlow(s,X,Y,w){
  const t=G.ft;
  for(const p of PITS){
    const l=X(p.x0),r=X(p.x1),v=Y(rim(p)),width=r-l;
    if(r<-34||l>w+34)continue;
    const k=Y(p.lip),f=p.index;
    const tex=W.north.oreTile??=slagTexture();
    g.save();
    g.beginPath();g.rect(l,v-7,width+1,V.h);g.clip();
    g.fillStyle=css(SMELT.seam[0]);g.fillRect(l,k,width+1,V.h);
    const shift=rn(t*8)%256;
    g.drawImage(tex,l-shift,k);g.drawImage(tex,l-shift+256,k);
    for(let i=0;i<=width;i++){
      const d=Math.min(i,width-i),q=.86*t+f;
      const v=k+rn(1.4*Math.sin(q*2+i*.186)+Math.sin(q*2.7+i*.41))-rn(3*smooth(1-d/6));
      const n=hash2((i+rn(t*11))>>2,1,928);
      const h=4+rn(3*Math.sin(q+i*.23)+n*2);
      northPixel(l+i,v,1,h+1,'#da4110');
      northPixel(l+i,v,1,rn(2+h*.37),n>.8?'#ff8b1a':'#ff7514');
      northPixel(l+i,v,1,2,n>.33?'#ffc03a':'#ff9b23');
      if(d<5||n>.86)northPixel(l+i,v,1,1,'#fff09c');
      if(d<3)northPixel(l+i,v+2,1,10,i%2?'#ff8d27':'#ffcd49');
    }
    for(let i=0;i<8;i++){
      const j=hash2(i,39,f),h=1+rn(j*4),u=rn((13+161*j+76*i-t*9)%(width+22)+(width+22))%(width+22)-11;
      const y=k+11+rn(43*hash2(i,1,69)+2*Math.sin(i+t));
      const a=l+u;
      for(let d=-h;d<=h;d++){
        const w=rn((h-Math.abs(d))*.92+7*j+5*hash2(i,d,669)),c=d<0?'#53201a':'#34151c';
        northPixel(a-w,y+d,2*w,1,d===h?'#ff7821':c);
        northPixel(a-w,y+d,2,1,d<0?'#c44c1f':'#9d2b18');
      }
    }
    for(let i=0;i<11;i++){
      const a=hash2(i,19,703+f),j=rn((.07+.87*a)*width),u=(t*(.55+.45*a)+i*.183)%1;
      const y=k+rn(2+u*5-22*u*(1-u)),x=l+j;
      if(u<.61){
        const d=rn(7*u);
        northPixel(x-d,k,2*d+1,1,'#ffc347');northPixel(x-d+1,y,2*d-1,2,'#ffb11b');
        northPixel(x-1,y,3,1,'#fff391');
      }
    }
    g.restore();
    g.save();
    for(let j=0;j<20;j++){
      const a=hash2(j,17,f),b=hash2(j,893,f),q=(j/20+t*(.3+a*.58))%1;
      const x=rn(l+width*b+8*Math.sin(t*.92+j)*q),y=k-rn(q*(16+41*a));
      const cold=p.ice&&q<.63;
      g.globalAlpha=(1-q)*(cold?.56:.91);
      northPixel(x,y,cold?2:1,1+rn(a),cold?'#cce8ec':q<.42?'#ffe075':'#ff7924');
    }
    g.restore();
    const cx=(p.x0+p.x1)*.5;
    addLight(cx,p.lip+7,111,'#ff641c',p.ice?.4:.58+.33*p.surge,.18);
    if(p.grate||p.fall){
      // Дальняя сторона фермы скрывается в металле сразу под пеной.
      g.save();g.beginPath();g.rect(l,v,width,k-v+2);g.clip();
      slagRail(p,l,r,v);g.restore();
    }
    if(p.fog>0){
      const h=1-p.fog/1.27;
      g.save();
      for(let j=0;j<25;j++){
        const a=hash2(j,1,f),u=h*(.7+.3*a),x=rn(l+width*a+9*Math.sin(6*u+j));
        const y=v+4-rn(u*(42+19*hash2(j,91,f)));
        g.globalAlpha=.5*Math.sin(Math.PI*h)*(1-u);
        northPixel(x-1,y-1,3+rn(9*u),2+rn(4*u),'#dae3dd');
        northPixel(x-3,y+1,8+rn(7*u),3+rn(4*u),'#cddce3');
      }
      g.restore();
    }
  }
}
function slagRail(p,l,r,v){
  const n=10,w=(r-l)/n,t=G.ft,hot=p.tempered?0:p.hot;
  const cold=p.tempered,dt=p.grate?0:.83-p.fall;
  for(let i=0;i<n;i++){
    const a=rn(l+i*w),b=rn(l+(i+1)*w),c=b-a,d=Math.abs(i-4.5)/4.5;
    // До разрушения опорная кромка остаётся под сапогами.
    // Коробится ферма снизу. Первой уходит в расплав середина.
    const sag=rn((1-d*d)*hot*(3+(hot>.8?Math.sin(i+t*28):0)));
    const y=v+rn(dt*(32+68*(1-d)+12*hash2(i,41,553)+dt*JUMP.g*.5));
    if(y>=v+p.lip-rim(p)+2)continue;
    const z=hot>.53&&hash2(i,9,953)<hot;
    const fill=cold?'#306077':z?'#c84119':'#594943';
    const edge=cold?'#a1ebff':z?'#ffd95e':'#c79462';
    for(const dir of [-1,1]){
      const x=dir<0?a:b;
      northLine(x,y+3,x-dir*rn(c/2),y+11+sag,cold?'#254054':'#22161c',2);
    }
    northPixel(a,y,c,6+sag,'#15141c');northPixel(a+1,y+1,c-1,3+sag,fill);
    northPixel(a+1,y,c-2,1,edge);northPixel(a+2,y+2,1,1,cold?'#84c2d6':'#9e7a5a');
    northPixel(a,y+9+sag,c,2,fill);
    if(z)northPixel(a,y+1,1,rn((2+6*hot)*hash2(i,rn(t*5),3)),'#ffaa30');
    if(cold&&i%3===0)northPixel(a+2,y+5,1,5,'#84cbda');
  }
}
function slagCracks(s,X,Y,w){
  for(const q of FLOES){
    const p=q.p;if(!p.lava||q.t<6.4||X(p.x0)>w||X(p.x1)<0)continue;
    const n=q.t<7.6?3:q.t<8.4?5:8;
    for(let i=0;i<n;i++){
      const x=lerp(p.x0,p.x1,((i*3)%8+.5)/8),a=X(x),v=Y(-heightAt(x));
      northLine(a-3,v,a+1,v+4,'#1c344b');
      northLine(a+1,v+4,a-2,v+6,'#1c344b');
      northLine(a-2,v+6,a+2,v+11,'#1c344b');
      if(n>4){
        northLine(a-2,v+6,a+1,v+10,'#ee853e');
        northPixel(a+1,v+10,1,2,'#ffee92');
      }
    }
  }
}
