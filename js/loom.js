'use strict';
/* Деревянный ткацкий гребень поверх тёмного камня Лога.
   Три веретена соответствуют люлькам в порядке следования,
   тетива на торце приходит в движение, когда пленник у огня. */
const LOOM_IRON=ramp('#17171e #24202b #3b333b #574550 #856b67 #b39d89 #e7d4b8');
const LOOM_BRASS=ramp('#27190e #49301e #744729 #a6753f #d1a569 #f3d9a1');
const LOOM_YARN=['#ffbd6d','#72dcc5','#ff8772'];
function silkGateBuild(p){
  const {far:f,near:b,A,B,X,Y,T,cap}=p;
  const h=HUE.wood,m=LOOM_IRON,z=LOOM_BRASS,w=SILVERWEB;
  const lip=x=>Y(Math.min(T(x),1),1)-5;
  for(const t of [-.2,.87])lintelStrap(p,t,m);
  const a=X(-.2),e=X(.87);
  // Две щеки держат верхнюю балку. Сначала сплошной замок
  // под обеими врубками, потом гребень и короткие шпильки.
  for(const u of [a,e]){
    const v=lip(u);
    b.rect(u-3,v-24,7,25,h[0]);b.rect(u-2,v-22,5,23,h[2]);
    b.rect(u-2,v-22,1,20,h[5]);b.rect(u+1,v-22,1,18,h[3]);
    lintelSocket(b,u,v,13,m);
    b.line(u-3,v-3,u+3,v-4,z[2],2);
    b.line(u-3,v-6,u+3,v-5,z[3]);
  }
  for(let u=a-4;u<=e+4;u++){
    const v=lip(u)-20;
    b.rect(u,v-3,1,7,m[0]);b.rect(u,v-2,1,5,h[3]);b.set(u,v-2,h[5]);
    b.set(u,v+1,h[2]);if((u-a+1)%5===0)b.set(u,v-1,h[4]);
  }
  for(const u of [a,e]){
    const v=lip(u)-20;
    b.rect(u-2,v-2,5,5,m[1]);b.rect(u-1,v-1,3,3,z[2]);b.set(u-1,v-1,z[5]);
  }
  // Небольшой клубок с двумя длинными костяными спицами.
  const x=B+10,y=lip(B),v=y-12;
  for(const d of [-1,1]){
    b.line(x+d*5,y,x+d*9,v-14,m[0],3);
    b.line(x+d*5,y-1,x+d*9,v-14,w[6]);
    b.ellipse(x+d*9,v-13,1.8,1.8,z[2]);b.set(x+d*9,v-14,z[5]);
  }
  for(const [k,c] of [[10,m[0]],[9,w[1]],[8,w[3]]])b.ellipse(x,v,k,k,c);
  for(let i=0;i<6;i++){
    const dx=i-3;
    b.path([x-7,v-2+dx,x-4,v+3+dx,x+3,v+5+dx],w[3+(i%3)]);
    b.path([x-4,v-5+dx,x+2,v-5+dx,x+7,v+dx],w[2+(i%3)]);
  }
  for(let i=-1;i<=1;i++)b.path([x-5+i*2,v+6,x-2+i*2,v+1,x+4+i*2,v-6],w[5-i]);
  for(const d of [-1,1])b.line(x+d*8,y-1,x+d*6,y-7,m[2],3);
  lintelSocket(b,x,y,18,m);
  const slots=[.045,.33,.62].map(t=>{
    const i=X(t),u=lip(i)-17;
    b.rect(i-2,u-3,5,6,m[0]);b.rect(i-1,u-2,3,4,z[2]);
    b.set(i-1,u-2,z[5]);b.line(i,u+2,i,u+12,z[3]);
    b.line(i-2,u+10,i+2,u+10,m[1],2);
    b.set(i,u+12,m[5]);
    return [i,u];
  });
  // Старая сеть висит с трёх точек на откосе столба.
  const top=Y(0,.74);
  const points=[[A-17,top+3],[A+5,top],[A-14,top+27]];
  for(const [u,v] of points)f.line(A-9,top+12,u,v,w[3]);
  for(const k of [.52,.83]){
    const pts=points.map(([u,v])=>[rn(lerp(A-9,u,k)),rn(lerp(top+12,v,k))]);
    f.path([...pts.flat(),...pts[0]],w[2]);
  }
  for(const [u,v] of points)f.set(u,v,w[5]);
  // Ласточкин хвост входит в самый торец столба. Жёлоб над
  // храповиком, одинаковый уровень у заряда, устья и вылета.
  const axle=B+9,hole=LOOM_RAIL-PASS.oy,d=hole+15;
  for(const n of [10,9,7,5,3,1]){
    b.ellipse(axle,d,n,n,n===9?m[4]:n===7?m[2]:n===3?z[2]:m[0]);
  }
  for(let i=0;i<8;i++){
    const dx=rn(7*Math.cos(i*TAU/8)),dy=rn(7*Math.sin(i*TAU/8));
    b.set(axle+dx,d+dy,m[5]);
  }
  for(let i=0;i<2;i++)b.rect(B+6+6*i,hole+2,2,6,m[2]);
  b.rect(B-11,hole-4,cap+12,9,m[0]);
  b.rect(B-10,hole-3,cap+10,7,m[3]);
  b.rect(B-10,hole-3,cap+10,1,m[5]);
  b.rect(B-9,hole-1,cap+10,3,m[0]);
  for(const u of [B-10,B+1,B+cap-4]){
    b.rect(u,hole-4,4,9,m[0]);
    b.rect(u+1,hole-3,2,7,z[2]);b.set(u+1,hole-3,z[5]);
    b.rect(u,hole-1,4,3,m[0]);
  }
  W.jamb.loom={slots,axle,d,hole,entry:B-3,out:B+cap+1,panel:paper(PASS.w,PASS.h)};
}
const LOOM_RAIL=-56;
function silkGateFire(f,n){
  const u=PASS.ox+W.jamb.loom.entry;
  snd('bow',u,.57);
  return northBolt(null,'arrow',u,LOOM_RAIL,310,0,n*12,{friend:true,target:f,shuttle:true});
}
// До устья жёлоб удерживает древко на одной высоте. Как только
// оперение сходит с направляющей, остриё ведёт нить самой Пряхи.
function silkGateArrowPose(b){
  const length=b.x-(PASS.ox+W.jamb.loom.out);
  const t=smooth((length-8)/28);
  return {x:b.x,y:lerp(LOOM_RAIL,b.y,t),angle:rn(Math.atan2(b.vy,b.vx)*t*64/TAU)};
}
function silkGateDart(angle){
  return made('loom-arrow-'+angle,()=>{
    const k=angle*TAU/64,u=Math.cos(k),v=Math.sin(k),b=new Buf(37,37);
    drawArrow(b,18-15*u,18-15*v,u,v,15/17);
    b.line(18-6*u,18-6*v,18,18,hex('#fed698'));
    b.set(18,18,hex('#fffdea'));b.outline(EDGE);
    return b.canvas();
  });
}
function silkGateShot(X,Y,b){
  const q=silkGateArrowPose(b),edge=X(PASS.ox+W.jamb.loom.out);
  if(X(q.x)<edge-1)return;
  g.save();
  g.beginPath();g.rect(edge,0,Math.max(0,V.w-edge),V.h);g.clip();
  g.drawImage(silkGateDart(q.angle),X(q.x)-18,Y(q.y)-18);g.restore();
}
function silkGateNear(frame){
  const T=G.taken;
  if(!T.silkSaved)return frame;
  const {slots,axle,d,hole,entry,out,panel}=W.jamb.loom;
  const q=panel.getContext('2d'),s=northR();
  q.globalCompositeOperation='copy';q.drawImage(frame,0,0);
  q.globalCompositeOperation='source-over';
  const dot=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h);};
  const winding=G.inBoss&&!G.bossDead?smooth((1.17-s.allyT)/1.15):0;
  for(const [j,[x,y]] of slots.entries()){
    if(!silkHome(SPINDLES[j]))continue;
    const c=LOOM_YARN[j],p=rn(winding*6);
    dot(x-2,y+2,5,8,'#2a1b1c');dot(x-3,y+4,7,5,'#2a1b1c');
    for(let i=3;i<10;i++){
      const r=i===3||i===9?1:2;
      dot(x-r,y+i,r*2+1,1,c);
      dot(x-r,y+i,1,1,'#794c3f');
      if((i+p)%3===1)dot(x,y+i,r,1,'#fff0c8');
    }
    dot(x-2,y+10,5,1,'#c59857');
  }
  if(G.inBoss&&!G.bossDead){
    // Три шлица. Колесо за оборот взводит ровно один челнок.
    const recoil=1-smooth((6-s.allyT)/.29);
    const turn=(winding-recoil*.072)*TAU/3;
    for(let j=0;j<3;j++){
      const k=turn+j*TAU/3;
      for(let i=3;i<=6;i++){
        dot(axle+rn(Math.cos(k)*i),d+rn(Math.sin(k)*i),1,1,silkHome(SPINDLES[j])?LOOM_YARN[j]:'#80645c');
      }
    }
    const arrow=s.bolts.find(b=>b.shuttle&&!b.dead&&b.x<PASS.ox+out+18);
    q.save();q.beginPath();q.rect(entry-6,hole-2,out-entry+6,5);q.clip();
    if(arrow){
      const o=silkGateArrowPose(arrow);
      q.drawImage(silkGateDart(o.angle),rn(o.x)-PASS.ox-18,rn(o.y)-PASS.oy-18);
    }else if(winding){
      const shift=rn(5*winding);
      q.drawImage(silkGateDart(0),entry+5-shift-18,hole-18);
    }
    q.restore();
    if(recoil>.02)dot(out-3,hole-1,3,2,recoil>.5?'#ffeb9c':'#a05f32');
  }
  return panel;
}
