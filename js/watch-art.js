'use strict';
/* Дождь над сводами вымыл из кованых щитов краску. На каждом —
   знак хозяина. Удар отзывается тонкой дрожью железа и цепей. */
function watchPlaque(i,lit){
  return made0('watchPlate'+i+lit,()=>{
    const b=new Buf(86,111),f=LASTHALL.floor,p=LASTHALL.steel;
    const c=lit?[...FALL.gold,hex('#fff7d1')]:LASTHALL.ash,x=43,y=54;
    const band=(l,v,w,h)=>{b.rect(l,v,w,h,f[1]);b.rect(l+1,v+2,w-2,h-4,f[2]);b.rect(l,v,w,1,f[4]);};
    for(const d of [-1,1]){
      band(x+d*21-5,24,10,78);
      linkUp(b,x+d*17,20,47);
      const u=x+d*21;
      b.ellipse(u,y,2,2,p[0]);b.set(u,y-1,p[6]);
      b.rect(u-2,80,5,4,c[3]);b.rect(u-1,81,3,2,p[2]);
      b.rect(u-5,79,11,2,p[1]);b.rect(u-4,79,9,1,c[4]);
      b.rect(u-1,74,3,5,FALL.gold[3]);b.rect(u,74,2,5,hex('#e2c998'));
      b.set(u,73,f[1]);
    }
    band(12,21,62,7);band(9,88,68,8);
    b.rect(24,22,38,1,f[5]);b.line(25,92,62,92,c[3]);
    for(let j=0;j<3;j++){
      const u=x-6+j*6;
      b.rect(u-2,88,5,7,f[1]);
      b.line(u-1,93,u+1,89,c[j<=NIGHTWATCH.order.indexOf(i)?5:2]);
    }
    hallShield(b,x,y,20,[5,8,2][i],lit?.1:.64);
    b.ellipse(x,y,15,15,(u,v)=>tn(p,1.3+(v-y+16)/16+vnoise(u*.17,v*.13,i)*.6));
    b.ellipse(x,y,13,13,(u,v)=>tn(f,1.4+(y+13-v)/24+(u%6===0?-.3:0)));
    for(let j=0;j<12;j++){
      const a=j*TAU/12,u=rn(x+Math.sin(a)*17),v=rn(y+Math.cos(a)*17);
      b.rect(u-1,v-1,2,2,c[3]);b.set(u,v-1,c[6]);
    }
    if(i===0){
      b.rect(x-1,y-4,2,16,c[4]);b.rect(x,y-4,1,16,c[6]);
      b.poly([x-4,y-5,x,y-14,x+4,y-5,x,y-1],c[4]);b.line(x,y-13,x,y-4,c[7]);
      b.line(x,y-12,x+3,y-5,c[6]);b.rect(x-2,y-1,5,2,c[5]);
    }else if(i===1){
      b.rect(x-1,y-13,3,7,c[4]);b.rect(x-2,y-12,5,2,c[6]);
      b.poly([x-3,y-5,x+3,y-5,x+3,y+8,x,y+13,x-3,y+8],c[5]);
      b.rect(x-2,y-3,1,11,c[7]);b.rect(x,y-3,1,13,c[3]);b.rect(x+2,y-4,1,11,c[6]);
      b.line(x-7,y-5,x+7,y-5,c[5],3);b.line(x-7,y-6,x+7,y-6,c[7]);
    }else{
      b.rect(x-4,y-11,3,23,c[4]);b.rect(x-4,y-10,1,22,c[6]);b.rect(x-7,y-9,8,6,c[5]);
      b.poly([x-1,y-9,x+6,y-11,x+10,y-4,x+10,y+3,x,y+7,x+2,y+2,x+1,y-2,x-1,y-3],c[5]);
      b.path([x+6,y-10,x+9,y-4,x+9,y+3],c[7],2);b.line(x-1,y-8,x-1,y-4,c[3]);
    }
    if(!lit)b.map(col=>hallCoal(col,.41));
    b.outline(f[0]);return b.canvas();
  });
}
function watchCinders(v,X,Y,w){
  if(X(902)<-35||X(742)>w+35)return;
  for(const [i,x] of NIGHTWATCH.seats.entries()){
    const rest=G.taken.watchRest;
    if(!v.dead[i]&&!rest)continue;
    for(const [j,d] of [-12,0,12].entries()){
      const u=X(x+d),y=Y(-10);
      northPixel(u-6,y,12,2,'#762d19');
      for(let n=-5;n<=5;n+=3)northPixel(u+n,y+rn(Math.sin(G.ft*5+n+x)),2,1,n>0?'#d7571b':'#f98b23');
      const f=rest&&!d?fireMid:fireSm;
      f.put(u,y,j*.17+i*.27,rest?(d?.74:1):.44);
    }
    addLight(x,-19,82,'#e99852',(rest?.91:.44)*(.67+.12*Math.sin(G.t*6+i)),.27);
  }
}
function watchHelmet(done){
  return made0('ashHelmet'+done,()=>{
    const b=new Buf(68,56),p=LASTHALL.ash,r=FALL.gold;
    watchBench(b,31,53);
    const x=24,y=32;
    b.rect(x-9,y,18,9,p[2]);b.rect(x-10,y+5,20,3,p[1]);
    b.ellipse(x,y,10,9,(u,h)=>tn(p,3.8+(y-h)*.16+Math.sin((u+2)*.3)*1.3));
    b.rect(x-11,y-1,22,3,r[3]);b.rect(x-10,y-1,20,1,r[5]);
    for(let i=0;i<5;i++)b.set(x+i*4-8,y,r[6]);
    b.rect(x-1,y-10,3,18,r[3]);b.rect(x,y-10,1,17,r[5]);
    b.rect(x-8,y+2,6,3,p[0]);b.rect(x+2,y+2,6,3,p[0]);
    b.path([x-6,y-8,x-3,y-5,x-6,y-1,x-5,y+2],p[0],2);
    b.path([x-5,y-8,x-2,y-5,x-4,y-2],p[6]);
    const q=done?FALL.gold:p;
    b.line(37,39,55,36,q[4],3);b.line(37,38,55,35,q[6]);b.line(49,31,51,40,r[4],2);
    b.line(55,36,60,35,r[3],2);b.rect(59,33,3,4,r[5]);
    b.outline(LASTHALL.floor[0]);return b.canvas();
  });
}
function watchSigil(j){
  return made0('rackedShield'+j,()=>{
    const b=new Buf(44,46),x=22,y=24,r=FALL.wood,g=FALL.gold,p=LASTHALL.ash;
    hallShield(b,x,y,17,5+j,.43);
    if(j!==2){
      b.line(x-8,y+15,x+7,y-13,r[0],2);
      b.map(c=>hallCoal(c,.65));
    }else{
      // Меч под сломанным венцом. В медной окантовке
      // прорублена та же косая выемка, что на шлеме у скамьи.
      b.ellipse(x,y,15,15,(a,z)=>p[1+Number(z>y-7)+Number(z>y+8)+Number((a-x+22)%6===1)]);
      for(const d of [-1,1]){
        b.path([x+3*d,y-6,x+9*d,y-10,x+8*d,y-4,x+4*d,y-2],g[1],3);
        b.path([x+3*d,y-6,x+9*d,y-10,x+8*d,y-4,x+4*d,y-2],g[5]);
        b.line(x+3*d,y,x+8*d,y-2,g[3]);
        b.set(x+12*d,y,g[6]);b.set(x+10*d,y+7,g[4]);
      }
      b.rect(x-1,y-12,3,7,g[2]);b.rect(x,y-11,1,6,g[5]);
      b.rect(x-6,y-6,13,3,g[2]);b.rect(x-5,y-6,11,1,g[6]);
      b.poly([x-2,y-3,x+3,y-3,x+2,y+7,x,y+12,x-2,y+7],p[6]);
      b.line(x,y-3,x,y+9,p[4]);b.line(x-1,y-2,x-1,y+7,p[7]);
      b.path([x-11,y-13,x-8,y-10,x-9,y-8,x-7,y-6],p[0],2);
      b.line(x-11,y-14,x-8,y-11,g[6]);
    }
    b.rect(x-3,y-19,7,5,r[0]);b.rect(x-2,y-19,5,4,g[3]);
    b.set(x,y-17,g[6]);b.set(x+1,y-17,r[1]);
    return b.canvas();
  });
}
function watchShieldAt(v,j){
  const q=v.tolls[j],t=q?G.t-q.t:20;
  const a=G.calm||t>3?0:-q.d*.48*Math.sin(10.5*t)*Math.exp(-2.66*t);
  const x=NIGHTWATCH.rail[j],y=-104;
  return {x,y,a,mx:x-rn(Math.sin(a)*16),my:y+rn(Math.cos(a)*16),t};
}
function watchShields(v,X,Y,w){
  if(X(1741)>w+31||X(2180)<-31)return;
  for(let j=0;j<5;j++){
    const q=watchShieldAt(v,j),u=X(q.x),r=Y(q.y);
    if(u< -27||u>w+27)continue;
    const reveal=j===2&&v.echo?.first;
    const alpha=j!==2?1:!G.taken.watchEcho?0:reveal?smooth((v.echo.t-.62)/.51):1;
    if(j===2&&!G.taken.watchEcho&&G.taken.watchRest&&northTaleDone('throne')){
      glowAt(g,u,r,21,'238,174,88',.34+.1*Math.sin(G.t*5));
      northPixel(u,r-1,2,2,'#ffd77e');
    }
    if(alpha>0){
      g.save();g.translate(u,r);if(q.a)g.rotate(q.a);
      g.globalAlpha=alpha;g.drawImage(watchSigil(j),-22,-8);
      g.restore();
      if(q.t<1)addLight(q.mx,q.my,56,'#e7be75',.52*(1-q.t),.19);
    }
    if(reveal&&v.echo.t<1.6&&!G.calm){
      for(let i=0;i<36;i++){
        const t=(v.echo.t-i%17*.023)/1.17;if(t<=0||t>=1)continue;
        const x=rn(lerp(X(i%2?1741:2180),u,t));
        const y=rn(r+14+Math.cos(i*13)*12-22*Math.sin(t*Math.PI));
        northPixel(x,y,1+i%2,1,i%3?'#ffc068':'#fff1c8');
      }
    }
  }
}
function watchDraw(s,X,Y,w){
  if(!s?.watch)return;
  const v=s.watch,q=v.lamp,t=G.t,y=Y(0);
  watchCinders(v,X,Y,w);watchShields(v,X,Y,w);
  if(X(NIGHTWATCH.ka)>-83&&X(NIGHTWATCH.ka)<w+83){
    addLight(NIGHTWATCH.ka,-17,97,'#c98e56',NPCS[0].talk>0?.77:.29,.23);
  }
  if(NPCS[0].talk>0&&X(500)>-77&&X(500)<w+77){
    for(let i=1;i<=6;i++){
      const [d,b,l]=LUSW[i];
      fireWax.put(X(500)+d,y-116+b-7-l,i*.31,1);
    }
    addLight(500,-129,84,'#ffb463',.44,.2);
  }
  const u=X(q.x),h=y-rn(q.y),a=swingOf(q);
  const dx=q.s==='hang'?rn((ASH_EAVES.loft-q.h)*Math.sin(a)):rn((q.drift||0)*q.y/q.h);
  ashLift(q,X,Y,w,h,a,dx);
  if(u<w+91&&u> -91){
    g.save();g.translate(u+dx,h);if(Math.abs(a)>.02)g.rotate(-a);
    g.drawImage(lustreArt(),-56,-60);
    if(q.s==='hang'){
      for(const i of [1,4,6]){
        const [d,b,l]=LUSW[i];fireWax.put(d,b-7-l,i*.074,1);
      }
      addLight(q.x+dx,-q.y-13,89,'#ffb463',.44,.24);
    }
    g.restore();
  }
  const z=Y(LASTHALL.low);
  if(z-123>V.h)return;
  for(const [i,x] of NIGHTWATCH.marks.entries()){
    const X0=X(x),lit=!!G.taken.watchRest||v.count>NIGHTWATCH.order.indexOf(i);
    if(X0< -62||X0>w+62)continue;
    const step=t-(v.strokes[i]??-13),k=smooth(1-step/.55);
    const dx=rn(k*Math.sin(step*53)*3);
    g.drawImage(watchPlaque(i,lit),X0-43+dx,z-103);
    if(lit)for(const d of [-1,1])fireWax.put(X0+dx+21*d,z-29,3+i*.17+d*.11,1);
    addLight(x+dx,LASTHALL.low-48,lit?102:69,lit?'#e7a256':'#74749f',lit?.7:.27,.23);
  }
}
/* Лезвие в ножнах, как на втором щите под настилом.
   Одна и та же чеканка над туманом и за спиной рыцаря. */
function kariGuard(){
  if(!G.taken.watchRest)return 0;
  return G.won.throne||LAND.id==='throne'&&G.inBoss&&KFX.k?.saved?2:1;
}
function kariShield(warm){
  return made0('kariguard'+warm,()=>{
    const b=new Buf(34,34),x=17,y=17,f=LASTHALL.floor,p=LASTHALL.steel;
    const c=warm?FALL.gold:LASTHALL.ash;
    hallShield(b,x,y,15,8,warm?0:.5);
    b.ellipse(x,y,13,13,f[0]);
    b.ellipse(x,y,12,12,(u,v)=>p[clamp(rn(1.7+(v-u+14)/12-Number((u+2)%5===0)),1,4)]);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=x+rn(14*Math.sin(a)),v=y+rn(14*Math.cos(a));
      b.rect(u-1,v-1,2,2,f[0]);b.set(u-1,v-1,c[6]);b.set(u,v-1,c[4]);
    }
    b.rect(x-1,y-10,3,7,c[2]);b.rect(x,y-10,1,7,c[4]);
    b.rect(x-2,y-10,5,2,c[3]);b.rect(x-2,y-11,4,1,c[6]);
    b.poly([x-3,y-3,x+3,y-3,x+3,y+6,x,y+11,x-3,y+6],f[1]);
    b.poly([x-2,y-3,x+2,y-3,x+2,y+5,x,y+10,x-2,y+5],c[4]);
    b.line(x,y-3,x,y+8,c[6]);b.line(x-1,y-3,x-1,y+5,c[5]);
    b.line(x-6,y-4,x+6,y-4,c[2],3);b.line(x-6,y-5,x+6,y-5,c[6]);
    if(warm){b.rect(x-1,y-4,2,2,hex('#fff3bc'));b.line(x,y,x,y+5,hex('#ffedac'));}
    return b.canvas();
  });
}
