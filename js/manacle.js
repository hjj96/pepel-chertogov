'use strict';
/* Глухая дужка из кованого железа, шарнир с медной заклёпкой.
   Раскрывается в полёте. В свободной руке висит на четырёх звеньях. */
const GAOL_IRON=ramp('#130d0b #2b2321 #514841 #827971 #b2aa98 #f6e5bc');
function ironsBow(b,x,y,a,spread,unit=1){
  const A=GAOL_IRON,B=GD.gold,c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[x+(u*c-v*s)*unit,y+(u*s+v*c)*unit];
  for(const d of [1,-1]){
    const rt=d*spread*.83,p=[],ca=Math.cos(rt),sa=Math.sin(rt);
    for(let i=0;i<11;i++){
      const r=i/10*3.1,u=7-Math.cos(r)*7,v=Math.sin(r)*7*d;
      p.push(...at(u*ca-v*sa,u*sa+v*ca));
    }
    b.path(p,A[0],5*unit);b.path(p,A[2],3.2*unit);
    b.path(p.map((q,i)=>i%2?q-unit:q),A[d<0?5:3],1.3*unit);
    b.ellipse(...p.slice(-2),2.3*unit,2.4*unit,B[2]);b.ellipse(...p.slice(-2),unit,unit,B[4]);
  }
  b.ellipse(x,y,3.8*unit,3.4*unit,A[0]);b.ellipse(x,y,2.9*unit,2.8*unit,B[2]);
  b.ellipse(x+unit,y-unit,1.35*unit,1.4*unit,B[5]);b.set(x,y,A[0]);
}
function ironsCarry(b,x,y,spread,reel=0,overhead=0){
  /* В момент броска собирает свободные звенья в кулак. Ось скобы
     совпадает со стартом снаряда, в полёте дужки начнут расходиться. */
  const a=lerp(1.57+.32*Math.sin(G.ft*3.71)-.77*spread,-2.9,overhead);
  const n=clamp(b.sgFloor-y-14,1,13)*(1-reel);
  let p=[x,y];
  for(let i=1;i<=4;i++){
    const t=i*.25,h=[x+Math.cos(a+.38*t)*n*t,y+Math.sin(a+.38*t)*n*t];
    b.line(...p,...h,GAOL_IRON[0],3.7);b.line(...p,...h,GAOL_IRON[i%2?3:4],2);p=h;
  }
  ironsBow(b,...p,lerp(a+.27,.12,reel),(.04+.2*spread)*(1-reel),.8+.2*reel);
}
/* Перед выпуском на несколько кадров фиксируем запястье. Бой может
   сделать несколько шагов без отрисовки или пройти весь замах за кадром. */
function ironsPalm(e){
  return e.action==='cast'?[43,-43]:[46,-27];
}
function ironsOrigin(e){
  const q=e.fetterHand||ironsPalm(e);
  return [e.x+q[0]*e.face,e.y+q[1]];
}
function ironsCast(e,v,dmg){
  e.fetterHand=ironsPalm(e);
  const [x,y]=ironsOrigin(e);
  // Ушедшего за локоть не ловим броском сквозь собственный доспех.
  if((P.x-x)*e.face<0){
    northBolt(e,'shackle',x,y,e.face*v,0,dmg);e.reactTo?.('miss');
  }else northAtP(e,'shackle',v,dmg,0,{x,y});
  snd('chain',x,.91);
}
function ironsLine(a,c,x,y,drag){
  const dx=x-a,dy=y-c,n=Math.max(2,rn(Math.hypot(dx,dy)/5.5));
  const bow=Math.min(16,n*.6)*(drag?.32:1),v=G.ft*11;
  for(let i=0;i<=n;i++){
    const t=i/n,s=Math.sin(Math.PI*t),u=a+dx*t,z=c+dy*t+s*(bow+.82*Math.sin(v+t*6)),r=Math.atan2(dy+bow*Math.cos(Math.PI*t)*Math.PI,dx);
    const cs=Math.cos(r),sn=Math.sin(r),ax=cs*3,ay=sn*3;
    if(i%2){
      northLine(u-ax,z-ay,u+ax,z+ay,'#171313',3);
      northLine(u-ax+1,z-ay+1,u+ax+1,z+ay+1,'#afa28f',1);
    }else{
      for(const d of [-1,1]){
        const F=u-sn*d*1.5,H=z+cs*d*1.5;
        northLine(F-ax,H-ay,F+ax,H+ay,'#211d1c',3);
        northLine(F-ax+1,H-ay+1,F+ax+1,H+ay+1,d<0?'#cbc2ad':'#817264',1);
      }
    }
  }
}
function ironsSprite(x,y,a,k){
  const angle=Math.round(a/TAU*32),q=rn(k*7);
  const cv=made('iron-bow-'+angle+'-'+q,()=>{
    const b=new Buf(44,44);ironsBow(b,21,21,angle*TAU/32,q/7);
    return b.canvas();
  });g.drawImage(cv,rn(x)-21,rn(y)-21);
}
function ironsThrown(X,Y,b){
  const x=X(b.x),y=Y(b.y),a=Math.atan2(b.vy,b.vx),s=b.src;
  if(s&&!s.dead&&!b.friend){
    const [u,v]=ironsOrigin(s);ironsLine(X(u),Y(v),x,y,false);
  }
  ironsSprite(x,y,a,smooth(b.age/.21));
}
/* В перекате скоба сидит на поясе. Берём нижнюю точку
   хребта после поворота корпуса и поправки на касание пола. */
const GAOL_BAND=(()=>{
  const b=new Buf(15,7),a=GAOL_IRON;
  b.rect(0,0,15,7,a[0]);b.rect(1,1,13,5,a[2]);b.rect(1,1,13,1,a[4]);
  b.rect(1,5,13,1,a[1]);b.set(3,3,a[4]);b.set(7,3,a[4]);
  b.rect(10,1,4,5,hex('#a26337'));b.rect(11,1,2,2,hex('#f5cb6b'));b.set(12,4,a[0]);
  return b;
})();
function ironsBelt(f){
  const p=P.lastP,q=rigOf(P.rx,P.ry,p,P.L),[u,v]=q.at(q.hx,q.hy-1);
  const F=p.flip?-P.face:P.face,side=f.x<P.x?-1:1;
  const x=P.wx(p.flip?2*P.ox-u:u),y=P.wy(v)+(P.lag||0)+(P.sink||0);
  return {x,y,a:rn(q.rot*F*side/15)*15,side};
}
/* Медный штифт в первом длинном звене. Обе половины цепи сходятся
   к нему даже в перекате. Место удара не зависит от отрисовки кисти. */
function ironsPin(f){
  const t=Math.min(.48,27/Math.max(1,Math.abs(f.x-P.x)));
  return [lerp(P.x,f.x,t),lerp(P.y-(P.state==='roll'?7:17),f.y-29,t)];
}
function ironsCut(s,x0,x1,y0,y1,dir){
  const f=s.rope;
  if(!f||f.saga!=='jailer'||f.dead||s.snare<=0||(f.x-P.x)*dir<0)return 0;
  const [x,y]=ironsPin(f);
  if(x<x0-4||x>x1+4||y<y0-4||y>y1+4)return 0;
  s.snare=0;s.rope=null;
  FX.sparks(x,y,dir,12);FX.ring(x,y,21,'#ffd484',.22);snd('clang',x,.69);
  if(!f.immune()&&f.state!=='kneel'){
    f.linkTip=[x,y];f.linkLostAt=f.duelT;f.reactTo('miss');lordSpeak(f,'loose');f.begin('hurt',.64);f.cd=.23;
  }
  return 1;
}
function ironsHeld(X,Y,s){
  const anchor=ironsBelt(s.rope),[u,v]=ironsOrigin(s.rope);
  const j=G.stop>0&&!G.calm?(G.t*60|0)%2?2:-1:0;
  const x=X(anchor.x)+(G.jit===P?j:0),y=Y(anchor.y),a=anchor.a*RAD;
  const belt=turned('gaol-band',GAOL_BAND,anchor.a),d=belt.w>>1;
  g.save();
  if(!P.air&&y+d>Y(P.y)){g.beginPath();g.rect(0,0,V.w,Y(P.y)+1);g.clip();}
  const [px,py]=ironsPin(s.rope),i=X(px),k=Y(py);
  ironsLine(X(u)+(G.jit===s.rope?j:0),Y(v),i,k,true);
  ironsLine(i,k,x+5*anchor.side*Math.cos(a),y+5*Math.sin(a),true);
  northPixel(i-4,k-3,9,7,'#22171a');northPixel(i-3,k-4,7,9,'#22171a');
  northPixel(i-3,k-2,7,5,'#bc642d');northPixel(i-2,k-3,5,7,'#d9973e');
  northPixel(i-2,k-2,5,5,'#6b3927');northPixel(i-1,k-1,3,3,'#ffec92');
  northPixel(i-2,k-3,4,1,'#fff5ba');glowAt(g,i,k,14,'255,138,31',.6+.24*Math.cos(s.snare*14));
  g.translate(x,y);g.scale(anchor.side,1);
  g.drawImage(belt.cv||(belt.cv=belt.canvas()),-d,-d);
  g.restore();
}
function silkThrown(X,Y,b){
  const x=X(b.x),y=Y(b.y);
  // Волокна тянутся за сгустком и раскрываются при подлёте.
  const a=Math.atan2(b.vy,b.vx),c=Math.cos(a),s=Math.sin(a),q=2+smooth(b.age/.61)*7;
  const point=(u,v)=>[x+u*c-v*s,y+u*s+v*c];
  // В первые мгновения длина следа ограничена пройденным расстоянием.
  const trail=b.src?.school==='spitter'&&!b.friend?Math.min(1,b.age*Math.hypot(b.vx,b.vy)/20):1;
  for(const i of [-1,0,1]){
    const f=Math.sin(11*b.age+i)*4,neck=point(-6*trail,i*q*.3*trail);
    northLine(...point((-17+3*i)*trail,(i*q+f)*trail),...neck,'#d0bea5');
    northLine(...neck,x,y,'#fff2d6');
  }
  for(const r of [.64,1]){
    let start;
    for(let i=0;i<=7;i++){
      const angle=i*TAU/7+b.age*2,t=point(Math.cos(angle)*q*r*.65,Math.sin(angle)*q*r);
      if(start)northLine(...start,...t,r===1?'#c3ab93':'#ffefd2');
      if(r===1)northLine(...t,x,y,'#e1cfb0');start=t;
    }
  }
  northPixel(x-2,y-2,4,4,'#fffbee');
}

function silkBound(X,Y,left){
  const x=X(P.x),y=Y(P.y);
  const n=1+Math.ceil(clamp(left,0,1.35)*3);
  for(let i=0;i<n;i++){
    const d=i%2?1:-1,z=y-5-i*4;
    northLine(x-9,z-2*d,x-1,z+2,'#907d6d',3);
    northLine(x-2,z+2,x+10,z+d*3,'#a39182',3);
    northLine(x-9,z-2*d,x-1,z+2,'#f3e8cd');
    northLine(x-2,z+2,x+10,z+d*3,'#f8f2d8');
    northLine(x-3,z+1,x+6,z+3,'#dcd0b1');
  }
  for(const d of [1,-1]){
    northLine(x+9*d,y-3*n,x+12*d,y-3,'#e1cfb0');
    northLine(x+12*d,y-3,x+15*d,y-1,'#c9bca1');
  }
}
