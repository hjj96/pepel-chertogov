'use strict';
/* Двор на кромке гор. Две половины одной долины пишутся по одной
   высотной сетке. В момент размена меняется только направление света.
   Внутренний круг отмечен двенадцатью камнями и медной нитью. */
const MERIDIAN={
  dial:387, lamps:[182,280], posts:[623,1173], vessels:[710,1086], bell:898,
  stone:ramp('#110f15 #211c24 #302b32 #443c3f #5b5051 #76686a #94837b #c0aa8d'),
  ash:ramp('#17141b #292532 #363340 #4d4954 #5b5c69 #777687 #91929c #abaeaa'),
  brass:ramp('#241516 #39221a #5c3923 #7b522b #a87338 #c5934d #eab96a #fce0a2'),
  steel:ramp('#0d121f #151e2f #223047 #354965 #556e8f #7396b7 #99bfd3 #d4efeb'),
  sun:ramp('#671e14 #9c371e #d26021 #ed8b2f #ffad39 #ffd863 #ffed98 #fffbd4'),
  moon:ramp('#212d58 #355085 #476bad #678fca #80c4fd #a3dffc #d6f3ff #fffeec')
};
const HELIAC=[
  {sky:ramp('#1d1b32 #302437 #422c42 #5e3b4a #864953 #a95746 #d4774c #f99f59 #ffc168 #ffda8f'),
    cloud:ramp('#442537 #593344 #854753 #e27f53'),
    ridge:ramp('#563744 #734553 #995656 #be694c'),snow:ramp('#99565a #e18858 #ffb267'),air:hex('#e29a62'),
    bank:ramp('#302333 #463240 #63404a #87534d #b46948 #ed8a4c')},
  {sky:ramp('#080f20 #0a1021 #0e162a #151e38 #192946 #21385b #324f77 #536791 #697d9e #8192a3'),
    cloud:ramp('#171c34 #253251 #40547e #7f95aa'),
    ridge:ramp('#1e2746 #273254 #35466d #485f86'),snow:ramp('#475c81 #708baa #9db9ca'),air:hex('#7b87ac'),
    bank:ramp('#141828 #20243c #262f47 #30405e #46587c #809bb1')}
];
function twinRoom(id,cv,base){cv.base=base;return cv;}
function twinSlopes(n,layer){
  const c=HELIAC[n],h=layer===1?184:235,w=layer===1?930:1160;
  const R=rng(763+layer),b=new Buf(w,h+47),r=c.bank;
  const distance=u=>Math.min(Math.abs(u-263),Math.abs(u-498));
  const top=u=>{
    if(layer===1){
      // Два мыса с зимовьями по краям чаши. При смене сторон
      // граница проходит сквозь те же стволы и скаты.
      const rise=distance(u);
      return h-39-rn(23*(1-smooth((rise-19)/69))+9*vnoise(u/53,layer,716));
    }
    return h-9-rn(17*Math.cos(u/56)+15*vnoise(u/79,layer,712));
  };
  if(layer===1){
    const firs=[r[1],r[2]];
    for(let i=3;i<w;i+=R.int(3,9)){
      if(distance(i)<18)continue;
      const H=rn((.35+vnoise(i/36,1,825))*R.int(10,33));
      highFir(b,i,top(i)+2,H,i,firs);
    }
    const timber=[r[1],r[2],r[3],r[4]];
    // Короткое крыло дозорной избы обращено к середине долины.
    for(const [x,d] of [[263,1],[498,-1]]){
      const y=top(x),u=x+16*d;
      b.rect(u-7,y-7,15,12,r[1]);
      b.poly([u-10,y-7,u,y-15,u+11,y-7],r[2]);
      b.path([u-10,y-7,u,y-15,u+11,y-7],r[4]);
      highLodge(b,x,y+1,timber,hex(n?'#e1ab72':'#f5bc68'),c.air);
    }
  }else{
    for(let i=1;i<w;i+=R.int(4,13)){
      const H=rn(vnoise(i/43,1,344)*R.int(17,58));
      if(H>7)highFir(b,i,top(i)+2,H,i,r);
    }
  }
  for(let x=0;x<w;x++){
    const y=top(x),stone=layer===1?1:0;
    b.rect(x,y,1,b.h-y,r[stone]);
    for(let d=0;d<23;d++){
      if(d<2||vnoise((x-.86*d)/17,d/12,37)>.56)b.set(x,y+d,r[stone+(d<2?2:1)]);
    }
  }
  if(layer===2){
    for(const [x,H] of [[37,113],[103,67],[120,133],[162,106],[221,65],[238,99],[323,138],[361,75],[391,67],
      [415,55],[610,56],[697,83],[734,104],[807,103],[1018,114],[1030,92],[1100,114],[1132,122]]){
      const palette=HUE.teal.map((a,i)=>mix(r[1],r[3],Math.min(1,i*.164)));
      fir(b,x,top(x)+6,H,x+353,{wide:.201,r:palette,bark:palette,bare:.39});
    }
  }
  for(let x=0;x<w;x++){
    for(let y=h-100;y<h+27;y++){
      const a=b.get(x,y);
      if((a>>>24)===255)b.set(x,y,mix(a,c.air,(layer===1?.54:.3)*smooth((y-h+92)/74)));
    }
  }
  return twinRoom(layer,b.canvas(),h);
}
function twinDisc(n){
  const q=new Buf(128,128),x=64,y=64;
  const c=n?MERIDIAN.moon:MERIDIAN.sun,R=rng(78);
  const r=n?19:18;
  for(let j=-54;j<=54;j++)for(let i=-54;i<=54;i++){
    const d=Math.hypot(i,j),m=Math.hypot(i-8,j+3),v=vnoise(i/6,j/5,127);
    if(d>r){
      if(n&&m<r-1)continue;
      const a=.43*(1-smooth((d-r)/33));
      q.set(x+i,y+j,(c[n?2:3]&0xffffff)|(rn(a*255)<<24));
      continue;
    }
    const s=n&&m<r-2?mix(HELIAC[1].sky[4],c[2],.1+.24*v):c[d>r-1?6:n||v>.61?7:d>r-3?5:6];
    q.set(x+i,y+j,s);
  }
  if(n){
    for(const [u,v] of [[-13,1],[-12,-7],[-7,12],[-4,13]])q.ellipse(x+u,y+v,R.range(1,2),1,c[6]);
    q.line(x+6,y-3,x+12,y-3,c[4]);q.line(x+9,y-7,x+9,y+1,c[5]);
    q.rect(x+8,y-4,2,2,c[7]);
  }else{
    for(let i=0;i<32;i++){
      const a=i/32*TAU,d=i%4?i%2?25:27:33;
      q.line(x+21*Math.cos(a),y+21*Math.sin(a),x+d*Math.cos(a),y+d*Math.sin(a),i%4?c[5]:c[6]);
      if(i%4===0)q.ellipse(x+36*Math.cos(a),y+36*Math.sin(a),1,1,c[4]);
    }
  }
  return q.canvas();
}
function twinScape(n){
  const a=HELIAC[n],b=skyArt(620,415,a.sky,91,{cloud:a.cloud,cover:.51}),R=rng(284);
  for(let y=0;y<86;y++)for(let x=0;x<620;x++)b.set(x,y,mix(a.sky[0],b.get(x,y),smooth(y/86)));
  if(n){
    for(let i=0;i<447;i++){
      const x=R.int(2,618),y=R.int(3,316),v=R.int(1,5);
      if(v===5&&R()<.22){
        b.line(x-2,y,x+2,y,MERIDIAN.moon[2]);b.line(x,y-2,x,y+2,MERIDIAN.moon[3]);
      }
      b.set(x,y,MERIDIAN.moon[v]);
    }
  }
  const ridge=new Buf(856,240);
  highSpurs(ridge,214,[
    [61,101,.7,.56],[149,78,.75,.66],[235,97,.58,1.12],[267,86,.74,.72],
    [360,77,.53,.44],[437,112,1.16,.65],[474,90,.56,.58],[581,137,.94,.85],
    [739,114,.73,.75],[833,78,.66,.56]
  ],a.ridge.concat(a.snow),a.air,518,68);
  return {sky:b.canvas(),pack:[twinRoom(0,ridge.canvas(),214),twinSlopes(n,1),twinSlopes(n,2)],disc:twinDisc(n)};
}
function twinHighStars(n){
  const b=new Buf(620,300),R=rng(112);
  for(let i=0;i<273;i++){
    const x=R.int(0,618),y=R.int(0,299),k=R();
    const color=mix(HELIAC[n].sky[0],n?MERIDIAN.moon[5]:MERIDIAN.sun[3],k*(n?.65:.25));
    b.set(x,y,color);
    if(k>.95&&n){b.set(x+1,y,color);b.set(x,y-1,color);}
  }
  return b.canvas();
}
function twinHours(s){
  if(!s)return 0;
  return s.track??+northTaleDone('twins');
}
function twinSkyParts(l,w,h){
  if(l.courts?.[0]?.width===w&&l.courts[0].height===h)return l.courts;
  return l.courts=[paper(w,h),paper(w,h)];
}
function twilightView(ex,eh,w,gy){
  const a=W.solar,l=northR(),h=V.h+1;
  if(!a)return;
  const [west,east]=twinSkyParts(a,w,h);
  const m=LAND.axis-ex,t=G.ft,v=G.calm?0:t;
  const pos=clamp(.5*w+(m-.5*w)*.43,.5*w-107,w-33);
  const verge=smooth((FOGX+88-ex)/365),mid=rn(lerp(pos,Math.min(w+57,pos+58),verge));
  const span=rn(Math.min(119,Math.max(56,w*.264))),rh=rn(Math.min(186,gy*.704));
  const cycle=twinHours(l),alpha=Math.cos(cycle*Math.PI),k=clamp(alpha*1.36,-1,1);
  const orbX=mid-rn(span*alpha),orbY=gy-rh+rn(2.4*Math.cos(v*.52));
  for(let n=0;n<2;n++){
    const surf=n?east:west,ctx=surf.getContext('2d'),imgs=a[n],C=HELIAC[n];
    ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=murkInk('solar.'+n+'.sky',C.sky[0]);ctx.fillRect(0,0,w,h);
    const shift=rn(((ex*.018+v*1.83)%620+620)%620);
    for(let i=-shift;i<w;i+=620)ctx.drawImage(imgs.sky,i,gy-415);
    if(gy>415){
      const points=imgs.stars??=twinHighStars(n);
      for(let y=gy-415;y>0;y-=300)for(let i=-shift;i<w;i+=620)ctx.drawImage(points,i,y-300);
    }
    // В тени оба светила ещё различимы. Облачный мост скрывает только нижний край светила.
    // Остался один: светило павшего плывёт к живому и закрывает его.
    const E=smooth(l.eclipse||0),live=(l.hunt||l.gulp?.hunt||1)-1,fly=l.fly??1;
    const spot=j=>[j?2*mid-orbX:orbX,orbY+rn((j?-1:1)*19*Math.sin(Math.PI*cycle))+(j?-4:7)];
    const [lx,ly]=spot(live);
    if(E>.01){ctx.fillStyle='rgba(7,6,18,'+.46*E+')';ctx.fillRect(0,0,w,h);}
    if(!(l.gulp&&l.gulp.t>l.gulp.bite&&l.gulp.t<l.gulp.spit))for(const j of [0,1]){
      const [x0,y0]=spot(j),z=j===live?0:E,u=easeOut(fly),bx=lx,by=ly+4;
      const x=fly<1?lerp(bx,x0,u):lerp(x0,lx,z),y=fly<1?lerp(by,y0,u)-44*Math.sin(Math.PI*u):lerp(y0,ly,z);
      if(E<.98||live===1&&j===0)ctx.drawImage(a[j].disc,rn(x)-64,rn(y)-64);
    }
    if(E>.01||l.gulp)DUEL.sol?.heaven?.(ctx,lx,ly,n,E,w,gy);
    for(let i=0;i<3;i++){
      const rate=[.083,.185,.446][i],q=imgs.pack[i];
      ctx.drawImage(q,rn(-ex*rate),rn(gy-q.base+rate*eh));
      if(i===1&&l.gulp)DUEL.sol.beast(ctx,lx,ly,w);
    }
  }
  // Небо сходится к границе с перспективным сдвигом. По мостовой
  // граница всегда проходит строго сквозь сердцевину солнечного круга.
  const ctx=east.getContext('2d'),f=ctx.createLinearGradient(mid-58,0,mid+58,0);
  f.addColorStop(0,'rgba(0,0,0,'+((1-k)*.5)+')');f.addColorStop(1,'rgba(0,0,0,'+((1+k)*.5)+')');
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=f;ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation='source-over';
  g.drawImage(west,0,0);g.drawImage(east,0,0);
}


function twinBeam(b,x,y,w,h,r,index=0){
  const u=x-(w>>1);
  b.rect(u-1,y-1,w+2,h+2,r[0]);
  b.rect(u,y,w,h,(i,j)=>{
    const a=i-u,d=j-y,k=a<=1?1:a>=w-2?3:d===0?6:d===h-1?1:d===h-2?2:4;
    return r[clamp(k+index,0,7)];
  });
  b.rect(u+2,y,Math.max(1,w*.54),1,r[clamp(6+index,0,7)]);
}
function twinPost(b,x,y,h,k=0){
  const a=MERIDIAN,r=k?a.stone:a.ash,z=y-h,m=a.brass;
  const w=k?21:15;
  for(let u=-w;u<=w;u++){
    const d=Math.abs(u),j=u>0?1:0;
    for(let i=0;i<h;i++){
      const n=vnoise(u/8,(i-u*.18)/22,255+x);
      let c=d>w*.76?1+j:d>w*.6?4+j:d>w*.51?2:d<w*.29?3+j:2+j;
      if(i<14||i>h-15)c--;
      if(n>.7)c++;else if(n<.24)c--;
      b.set(x+u,z+i,r[clamp(c,0,6)]);
    }
  }
  for(const d of [1,-1]){
    const f=x+rn(w*.65)*d;
    b.rect(f+1,z+7,2,h-13,m[d===1?4:3]);
    b.rect(f+1,z+16,1,h-21,m[d===1?5:4]);
    for(let i=21;i<h-16;i+=15){
      b.ellipse(f+1,z+i,2,2,r[1]);b.set(f+2,z+i-1,m[5]);
    }
  }
  const span=k?17:15;
  for(let j=26;j<h-20;j+=span){
    b.poly([x-6,z+j,x,z+j-6,x+6,z+j,x,z+j+6],r[1]);
    rune9(b,x-1,z+j-3,((x+j)/3)|0,r[5]);
  }
  for(const [u,e,n] of [[5,4,0],[10,4,-1],[h-10,6,-1],[h-4,9,0]]){
    twinBeam(b,x,z+u,w*2+(e===9?10:4),e,r,n);
  }
  twinBeam(b,x,z,w*2+10,5,r);
  twinBeam(b,x,z-3,w*2+12,3,m,-1);
  for(const d of [-1,1]){
    const a=x+d*(w-1),k=rn(w*.54);
    b.poly([a-k,z-3,a,z-8,a+k,z-3],r[1]);b.poly([a-k+2,z-3,a,z-7,a,z-3],r[3]);
    b.poly([a,z-3,a,z-7,a+k-2,z-3],r[5]);
  }
}
// Каменщик вёл порог от пятки дальней стойки до ближнего
// откоса. Плоскость прохода уходит от ног героя на те же 4 пикселя,
// на которые дальний край поднят растровой проекцией passY.
function meridianCrown(far,near){
  const {ox,oy,x0,x1,cap}=PASS,a=MERIDIAN;
  const r=a.ash,m=a.brass,c=a.steel,s=a.stone;
  const cx=x0-ox,nx=x1-ox,foot=rn(passY(0,0))-oy,top=rn(passY(1,1))-oy;
  // Гранитный порог и цоколь. На кромке продолжение часов двора.
  for(let i=cx-22;i<=nx+cap+2;i++){
    const t=passT(i+ox),Y=rn(passY(t,0))-oy;
    const floor=clamp(Y,foot,-oy);
    for(let j=floor;j<=-oy+1;j++)far.set(i,j,r[j===floor?4:j===floor+1?2:1]);
    if(i<cx+15){
      const base=rn(passY(-.33,0))-oy;
      far.rect(i,base,1,-oy-base+1,s[i<cx?1:2]);
    }
  }
  far.rect(cx-21,foot-3,21,4,r[1]);far.rect(cx-21,foot-3,21,1,r[4]);
  far.rect(cx,foot-4,17,5,r[2]);far.rect(cx,foot-4,17,1,r[6]);
  far.rect(cx+1,foot,15,1,m[3]);
  // Две ступени у каждого косяка. Задние плиты остаются
  // за путником, ближние опираются на тот же наклонный порог.
  for(const [b,u,t,w,k] of [[far,cx,0,15,m],[near,nx,1,cap,c]]){
    const y=rn(passY(t,0))-oy,v=rn(passY(t,.8))-oy;
    const a=u+(w>>1);
    twinBeam(b,a,y-6,w+10,6,r,-1);
    twinBeam(b,a,y-11,w+6,5,r);
    twinBeam(b,a,v+4,w+6,6,r,-1);
    twinBeam(b,a,v,w+9,4,r);
    for(const d of [-1,1]){
      const x=a+d*((w>>1)-2);
      b.rect(x-1,v+10,3,y-v-22,r[1]);b.rect(x,v+10,1,y-v-22,k[4]);
      b.rect(x-2,v+11,5,3,k[3]);b.rect(x-2,y-14,5,3,k[3]);
    }
  }
  const bright=[m,c];
  // Два колеса стоят в литых вилках. Их крепления на одной балке,
  // и на каждом тот же знак, что на чаше у стелы.
  for(let j=0;j<2;j++){
    const b=near,x=j?nx+(cap>>1):rn(passX(-.18))-ox,
      y=j?top-5:rn(passY(-.18,1))-oy-5,rad=j?11:9,d=j?1:-1,k=bright[j];
    const v=y-rad-4;
    twinBeam(b,x,y-3,rad*2+2,5,r,-1);
    twinBeam(b,x,y-5,rad*2-2,3,k,-1);
    for(const z of [-1,1]){
      const u=x+z*(rad-3);
      b.line(u-z*4,y-3,u+z*2,v,r[0],4);
      b.line(u-z*4,y-3,u+z*2,v,k[4],2);
      b.set(u-z*4,y-4,k[6]);
    }
    twinCarving(b,x,v,rad,104,j===1);
    for(const h of [-1,1]){
      b.ellipse(x+h*rad,v,2,2,r[1]);
      b.set(x+h*rad,v,k[6]);
    }
    b.set(x+d*2,v-rad+1,k[7]);
  }
  for(const [b,u,t,w,k] of [[far,cx,0,15,m],[near,nx,1,cap,c]]){
    const y=rn(passY(t,0))-oy;
    for(const [v,h] of [[y-11,4],[rn(passY(t,t?.42:.44))-oy-2,3]]){
      b.rect(u-1,v,w+2,h,k[1]);b.rect(u,v,w,1,k[4]);
      for(const i of [1,w-2])b.set(u+i,v+1,k[6]);
    }
    const tip=rn(passY(t,.34))-oy;
    b.rect(u+w-2,tip,1,y-14-tip,k[3]);
    b.set(u+w-2,tip,k[6]);b.set(u+w-2,y-15,k[6]);
  }
  // Две бронзовые накладки соединяют край перемычки с откосом.
  for(let i=rn(passX(-.38));i<x1;i++){
    const t=passT(i+.5),v=rn(passY(t,.8))-oy,u=i-ox,k=t<.42?m:c;
    near.set(u,v-2,k[3]);if((i-x0)%7===0)near.set(u,v-2,k[5]);
  }
  for(const f of [-.08,.72]){
    const x=rn(passX(f))-ox,y=rn(passY(f,1))-oy-5,h=rn(passY(f,.8))-oy-y;
    near.rect(x-2,y,5,h,r[0]);near.rect(x-1,y,3,h,r[2]);
    for(const v of [3,h-4]){near.rect(x-1,y+v,2,2,m[3]);near.set(x,y+v,m[6]);}
  }
}
function meridianEyes(d,Y){
  const x=LAND.axis;
  return [[x+d*49,Y-46],[x+d*(d===1?254:260),Y-31]];
}
function twinRampart(b,Y){
  const r=MERIDIAN.ash,s=MERIDIAN.stone,m=MERIDIAN.brass;
  const x=LAND.axis,w=356,base=u=>Math.sqrt(Math.max(0,1-((u-x)/w)**2));
  for(let a=x-w;a<=x+w;a++){
    const z=base(a),offset=a-x,v=rn(Y-z*23);
    const top=v-10,t=rn(Math.acos(clamp(offset/w,-1,1))*173);
    for(let y=top;y<=Y;y++){
      const n=y-top;
      const seam=(t+rn(y/7)*14)%21===1,k=n<1?6:n===1?4:n===2?3:n===3?1:n===5?4:n<10?2:1;
      const val=clamp(k-(seam?1:0)+(vnoise(a/19,n/7,944)>.68?1:0),0,6);
      b.set(a,y,r[val]);
    }
    if(t%9<4)b.set(a,top+2,m[4]);
  }
  // Шесть пар камней. Места для знаков оставлены между свечами
  // и чашами. Медная цепь начинается на раме и оканчивается в
  // проушинах стел. Координаты петель те же, что у звеньев.
  for(const d of [-1,1]){
    const [[first,high],[a,low]]=meridianEyes(d,Y);
    let z=first,t=high;
    const pins=[];
    for(const [i,p] of [70,98,126,153,181,209].entries()){
      const u=x+p*d,y=Y-rn(23*base(u))-9;
      const tall=i===1||i===3;
      const h=tall?15:9,v=y-h;
      twinBeam(b,u,v,12,h+2,r,-2);
      twinBeam(b,u,v-2,tall?17:15,3,r,-1);
      twinBeam(b,u,y-1,15,4,s,-2);
      if(tall){
        b.ellipse(u,v-5,4,4,m[1]);b.ellipse(u,v-5,3,3,m[3]);
        b.set(u+1,v-7,m[6]);b.set(u+2,v-6,m[5]);
      }
      const c=v+3;
      pins.push([u,c]);
      b.noodle(z,t,rn((z+u)*.5),rn((t+c)*.5)+9,u,c,1,1,s[0]);
      b.noodle(z,t,rn((z+u)*.5),rn((t+c)*.5)+8,u,c,.46,.46,m[3]);
      z=u;t=c;
    }
    b.noodle(z,t,rn((z+a)*.5),Y-21,a,low,1.3,1.3,s[0]);
    b.noodle(z,t,rn((z+a)*.5),Y-22,a,low,.47,.47,m[3]);
    for(const [u,v] of pins){
      b.ellipse(u,v,2,2,r[1]);b.set(u,v-1,m[4]);b.set(u+1,v,m[6]);
    }
  }
}
function twinChapel(b,Y){
  const x=231,y=Y-1,R=rng(898),m=MERIDIAN.brass,s=MERIDIAN.stone,w=HUE.wood;
  for(const [u,h] of [[17,235],[81,194],[98,109],[408,154],[393,181],[450,126],[1280,206],[1301,155]]){
    if(u===98||u===393){
      const q=new Buf(176,243);deadFir(q,89,239,h,u);
      b.blit(q,u-89,y-239,false,t=>mix(t,s[2],.54));
    }else{
      const k=HUE.pine.map(c=>mix(c,s[u>500?2:4],.58));
      fir(b,u,y+1,h,u*2,{wide:.241,bare:.21,sway:9,r:k,bark:k,sprigs:true});
    }
  }
  for(const [u,v] of [[285,15],[27,13],[322,9],[362,7],[1210,7],[1290,16]]){
    rstone(b,u,y+2,43,v,u,{r:s});
  }
  const roof=y-112;
  for(let i=-6;i<=6;i++){
    const u=x+i*12,h=rn(62+R()*3);
    b.rect(u-6,y-h,12,h,w[1]);b.rect(u-4,y-h,9,h,w[2]);b.rect(u+4,y-h,1,h,w[3]);
  }
  joist(b,x-80,x+81,y-63,6,897,{r:w,k:-1});
  for(const d of [1,-1]){
    const u=x+d*77;
    // Подкос встречает подбалку за серьгой, у фонаря остаётся просвет.
    brace(b,u,y-60,u-28*d,roof+16,7,881+d,{r:w});
    stanchion(b,u,y+5,roof+8,11,871+d,{r:w});
    joist(b,u-8,u+9,roof+22,6,891+d,{r:w,k:-1});
    bind(b,u-6,y-23,13);
    twinBeam(b,u,y-13,17,14,s);
    twinBeam(b,u,y-15,19,3,s);
  }
  // В ложбине между скатами тёмный тёс задней стенки.
  for(let i=-96;i<=96;i++){
    const u=x+i,top=roof-14+rn(Math.abs(i)*.14);
    const k=hash2(Math.floor(i/9),0,901);
    for(let j=top;j<=roof+7;j++){
      const n=(i+99)%9,shade=vnoise(u/3,j/10,909)<.27?1:0;
      b.set(u,j,w[n===0?1:j<top+7?2:n===8?5:(k>.64?4:3)-shade]);
    }
  }
  joist(b,x-91,x+92,roof+4,13,911,{r:w,k:-1});
  joist(b,x-86,x+87,roof+16,7,912,{r:w,k:-1});
  joist(b,x-30,x+31,roof-17,5,937,{r:MERIDIAN.ash});
  for(const d of [-1,1]){
    const u=x+8*d;
    b.rect(u-1,roof-15,3,14,w[1]);
    b.set(u,roof-15,m[5]);
  }
  // Над каждым из двух пролётов свой щипец. Тёплая медь
  // и синяя сталь дублируют пару живых светильников внизу.
  for(const d of [-1,1]){
    const a=x+d*49,z=d<0?m:MERIDIAN.steel,top=roof-46;
    const stone=d<0?s:MERIDIAN.ash;
    for(let i=-49;i<=49;i++){
      const v=top+rn(Math.abs(i)*.97),k=(i+51)%8;
      b.rect(a+i,v,1,roof+6-v,w[k===0?0:k===1?4:k===7?1:2]);
      b.rect(a+i,v-5,1,10,stone[k===0?1:k===1?6:3]);
    }
    for(const e of [-1,1]){
      const u=a+e*51;
      brace(b,a-e*7,top-6,u,roof+4,8,734+d+e,{r:w});
      b.line(a-e*7,top-10,u,roof,z[4],2);
      b.line(a-e*7,top-12,u,roof-2,z[6]);
      brace(b,a+e*4,top+14,a+e*29,roof+4,5,344+e,{r:w});
      b.line(a+e*3,top+17,a+e*25,roof+4,z[3]);
    }
    b.ellipse(a,top+1,5,5,w[0]);b.ellipse(a,top+1,3,3,z[4]);
    const v=roof-15;
    b.ellipse(a,v,16,16,w[0]);b.ellipse(a,v,14,14,z[4]);
    b.ellipse(a,v,12,12,stone[1]);
    if(d<0){
      b.ellipse(a,v,6,6,z[4]);b.ellipse(a-1,v-1,4,4,z[6]);
      for(let j=0;j<12;j++){
        const t=j*TAU/12,c=Math.cos(t),h=Math.sin(t);
        b.line(a+7*c,v+7*h,a+11*c,v+11*h,z[5]);
      }
    }else{
      b.ellipse(a,v,9,9,z[5]);b.ellipse(a+4,v-3,8,8,stone[1]);
      b.rect(a+4,v-6,1,6,z[7]);b.rect(a+2,v-4,5,1,z[7]);
    }
    const u=x+d*77;
    joist(b,a-22,a+23,roof+1,5,757+d,{r:w});
    // Резной внешний подкос под выносом карниза.
    brace(b,u,y-60,u+d*21,roof+11,8,628+d,{r:w});
    b.line(u,y-61,u+d*21,roof+10,z[4],2);
    twinBeam(b,u+d*14,roof+8,26,6,w);
    twinBeam(b,u+d*14,roof+7,27,2,z,-1);
    // Кованую пару держат крайние балки. У каждой головы
    // длинный загнутый наружу клюв.
    const tip=x+d*98;
    const edge=(...a)=>a.map((v,j)=>j%2?roof+v:tip+d*v);
    b.poly(edge(-7,7,5,-2,9,-14,17,-16,25,-10,25,-6,16,-9,13,-1,4,10),w[0]);
    b.poly(edge(-4,7,7,-2,10,-13,17,-14,23,-9,15,-11,11,-1,4,8),z[3]);
    b.path(edge(-5,6,6,-3,10,-13,17,-15,23,-10),z[5]);
    b.path(edge(3,5,9,-3,12,-10,14,-10),z[6]);
    b.rect(tip+14*d-1,roof-13,3,3,z[1]);b.set(tip+14*d,roof-12,z[7]);
    b.ellipse(tip,roof+8,4,4,w[0]);b.ellipse(tip,roof+8,3,3,z[4]);
    b.set(tip,roof+7,z[7]);
    for(const k of [-1,1])b.set(u+d*14+k*9,roof+11,z[5]);
    twinBeam(b,u,y-20,21,5,stone);
    twinBeam(b,u,y-7,25,7,stone);
    for(const h of [26,76]){
      twinBeam(b,u,y-h,15,4,z,-1);
      b.set(u,y-h+1,z[7]);
    }
  }
  twinBeam(b,x,roof-5,14,8,w,-1);
  b.ellipse(x,roof-2,4,4,w[1]);b.ellipse(x,roof-2,3,3,m[5]);
  b.rect(x,roof-4,2,5,MERIDIAN.steel[5]);
  for(let i=-4;i<=4;i++)rune9(b,x+10*i-1,roof+7,12+i,m[5]);
  // На первом венце лежат пяты двух коротких подкосов.
  // Их дальние концы не доходят до дуги качания ламп.
  for(const d of [-1,1]){
    const z=d<0?m:MERIDIAN.steel;
    brace(b,x+7*d,roof+44,x+25*d,roof+20,5,790+d,{r:w});
    twinBeam(b,x+7*d,roof+42,7,5,z,-1);
    const u=x+d*69;
    b.rect(u-2,y-54,5,43,w[1]);b.rect(u-1,y-53,3,41,w[3]);b.rect(u,y-54,1,42,w[4]);
    twinBeam(b,u,y-53,7,4,z,-2);twinBeam(b,u,y-16,7,4,z,-2);
  }
  // Справа от костра Снорри снимает поклажу. На стене остаются подвесы.
  for(const i of [25,41,57]){
    b.rect(x+i,y-58,3,7,w[1]);b.rect(x+i+1,y-58,1,7,m[4]);
    b.rect(x+i-1,y-52,4,2,m[2]);b.set(x+i,y-52,m[6]);
  }
  // Вертикальная стойка входит в гнездо балки и упирается в
  // каменный порог. На тыльной стороне — засечки двух детей.
  b.rect(x-8,roof+15,18,98,w[0]);
  b.rect(x-7,roof+15,16,96,w[2]);b.rect(x-6,roof+16,2,94,w[3]);b.rect(x+6,roof+16,2,94,w[4]);
  for(let i=0;i<31;i++){
    const u=x+R.int(-5,5),v=y-R.int(13,88);
    b.rect(u,v,1,R.int(1,9),w[R.int(1,3)]);
  }
  for(const [u,h] of [[x-4,36],[x-3,41],[x+5,35],[x+6,40],[x-4,43],[x-4,46],[x+6,46]]){
    b.line(u-3,y-h,u+2,y-h,w[1],2);
    b.line(u-3,y-h,u+2,y-h-1,w[4]);
  }
  twinBeam(b,x,roof+22,23,5,w,-1);twinBeam(b,x,roof+26,19,3,w,-1);
  twinBeam(b,x,y-7,21,7,s,-1);
  // За очагом дерево защищает выступ из сланца с закопчённой серединой.
  joist(b,x-72,x+73,y-9,10,888,{r:w,k:-1});
  const fire=LAND.fires[0].x;
  b.rect(fire-19,y-32,40,33,s[0]);
  for(let i=0;i<5;i++){
    const v=y-7-i*6;
    for(let d=-18;d<=19;d++){
      if((d+26+(i&1)*6)%15===0)continue;
      const n=Math.abs(d)<11?1:2;
      b.rect(fire+d,v,1,6,s[n]);b.set(fire+d,v,s[n+1]);b.set(fire+d,v+5,s[0]);
    }
  }
  twinBeam(b,fire+1,y-33,42,3,s,-1);
  b.rect(fire-11,y-31,22,1,s[1]);
  for(const i of [-5,6]){
    b.set(x+i,y-60,m[5]);b.set(x+i,roof+24,m[5]);
  }
  for(const i of [-1,1]){
    const a=x+i*77;
    b.rect(a-5,y-63,11,6,w[1]);b.rect(a-4,y-62,9,4,m[2]);b.set(a,y-61,m[5]);
    meridianHood(b,x+49*i,Y-92,i===1);
  }
}

// Колода на двух башмаках. На тёплой стороне видны торцы,
// на дальней — тёмная кора и железные ограничители поленьев.
function meridianLogs(b,x,y){
  const r=HUE.wood,m=MERIDIAN.brass;
  for(const d of [-1,1]){
    b.rect(x+11*d-2,y-5,5,5,r[1]);b.rect(x+11*d-1,y-4,2,4,r[4]);
    b.rect(x+15*d-1,y-13,3,11,r[0]);b.rect(x+15*d,y-13,1,10,m[3]);
  }
  b.rect(x-16,y-6,33,4,r[1]);b.rect(x-15,y-6,31,2,r[4]);
  for(let j=2;j>=0;j--){
    for(let i=0;i<4-j;i++){
      const u=x+rn(7*(i+(j-3)*.5)),v=y-9-j*6;
      b.ellipse(u+2,v-2,4.2,4.6,r[1]);
      b.line(u+3,v-3,u+5,v-4,r[3]);
      b.ellipse(u,v,4.1,4.1,r[0]);b.ellipse(u,v,3,3,r[(i+j)%2?5:4]);
      b.ellipse(u,v,1.5,1.5,r[3]);b.set(u+1,v-1,r[6]);
      b.set(u+2,v-2,r[5]);b.set(u-2,v+2,r[3]);
    }
  }
  for(const d of [-1,1])b.set(x+15*d,y-4,m[6]);
}
function meridianHood(b,x,y,night){
  const m=night?MERIDIAN.steel:MERIDIAN.brass,w=HUE.wood;
  // Накладная скоба огибает нижнюю доску карниза.
  b.rect(x-4,y-8,9,10,w[0]);b.rect(x-3,y-7,7,9,m[1]);
  b.rect(x-2,y-7,5,8,m[3]);b.set(x+1,y-5,m[6]);b.set(x,y-1,w[0]);
  b.rect(x-2,y,5,4,m[1]);b.rect(x-1,y+1,3,2,w[0]);b.set(x,y+3,m[5]);
}
function meridianGlass(night){
  const b=new Buf(21,27),x=10,y=13;
  const a=MERIDIAN,c=night?a.steel:a.brass,h=night?a.moon:a.sun;
  b.ellipse(x,y-10,2,3,c[2]);b.set(x+1,y-11,c[6]);
  b.poly([x-9,y-7,x,y-11,x+10,y-7],c[2]);
  b.rect(x-7,y-7,15,14,c[0]);
  b.rect(x-5,y-6,11,13,h[5]);b.rect(x-4,y-6,9,12,h[6]);
  b.rect(x-3,y-4,7,8,h[7]);b.set(x+4,y-1,h[6]);
  for(const d of [-1,1]){
    b.line(x-4*d,y-6,x+4*d,y+6,c[3]);
    b.rect(x+6*d,y-5,1,10,c[4]);
    b.rect(x-8,y+d*7-1,17,3,c[0]);
    b.rect(x-7,y+d*7,15,1,c[4]);b.rect(x+3,y+d*7,4,1,c[6]);
  }
  b.rect(x-4,y+9,9,2,c[1]);b.rect(x-1,y+10,3,2,c[5]);
  b.ellipse(x,y,2,2,c[3]);b.set(x+1,y-1,c[6]);
  return b.canvas();
}
function meridianSwing(s,j){
  const x=MERIDIAN.lamps[j],h=-89;
  const hit=s.hoods?.[j],t=hit?Math.max(0,G.t-hit.t):10;
  const a=t>=2.7||G.calm?0:hit.dir*.62*Math.exp(-t*1.6)*Math.sin(t*9);
  return {x,h,t,u:x+rn(13*Math.sin(a)),v:h+rn(13*Math.cos(a))+10};
}
// Два светильника отзываются поочерёдно. Поперёк косяка видны
// старые и новые зарубки. Когда звон совпадает, проступают имена.
function meridianClink(s,x0,x1,y0,y1,dir,seen){
  if(x1<160||x0>300||y1< -79||y0> -53)return 0;
  let n=0;
  for(let j=0;j<2;j++){
    const {x,t,u,v}=meridianSwing(s,j);
    if(t<.32||x0>u+8||x1<u-8||y0>v+11||y1<v-11)continue;
    const mark='hood-'+x;
    if(seen?.has(mark))continue;
    seen?.add(mark);
    s.hoods??=[];s.hoods[j]={t:G.t,dir:dir||1};
    snd(j?'foil':'wardB',x,.62);lamp(u,v,69,j?'#8cd2ff':'#ffb346',.46);
    FX.sparks(u,v+6,dir||1,3);n++;
    if(s.hoods[1-j]&&!G.taken.twoHeights){
      G.taken.twoHeights=1;s.heights=G.t;
      snd('glint',233,.7);
      northTell('На стойке две зарубки вровень. Под именем Мани приписано «Сними сапоги!»',6.2);
      saveGame();
    }
  }
  return n;
}
function meridianLamps(s,X,Y,w){
  if(X(165)>w||X(301)<0)return;
  const B=W.solar;
  if(!B.glass)B.glass=[meridianGlass(false),meridianGlass(true)];
  for(let j=0;j<2;j++){
    const {x,h,t,u,v}=meridianSwing(s,j);
    const f=X(x),e=Y(h),left=X(u),y=Y(v);
    northLine(f-1,e,left-1,y-10,'#170f11',3);
    northLine(f,e,left,y-10,j?'#7795ae':'#b77f3a');
    for(let i=0;i<4;i++){
      const k=(i+.5)*.25;
      northPixel(lerp(f,left,k)+.6,lerp(e,y-10,k),1,1,j?'#acc6d6':'#f1c179');
    }
    g.drawImage(B.glass[j],left-10,y-13);
    const power=.53+.36*Math.exp(-t*2.7)+.035*Math.sin(G.ft*6+x);
    addLight(u,v,52,j?'#81beff':'#ffbe64',power,.24);
  }
  if(G.taken.twoHeights){
    const t=G.t-(s.heights??-20),k=G.calm?0:clamp(1-t/2.5,0,1);
    const x=X(232),y=Y(-47);
    for(const d of [-1,1]){
      const u=x+d*5;
      northPixel(u-3,y,7,1,d===1?'#8ebbe0':'#dfaa5b');
      northPixel(u,y-1,1,3,'#f1d998');
      if(k>0)addLight(232+d*5,-47,32,d>0?'#99cbff':'#ffc35c',k*.52,.24);
    }
  }
}

function twinCarving(b,x,y,r,s,night,k=0){
  const c=night?MERIDIAN.steel:MERIDIAN.brass;
  // Литая кромка в три уступа. Боковой свет у двух чаш встречный.
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    const d=Math.hypot(i,j),v=(night?-i:i)-j;
    const t=Math.atan2(j,i),step=(t/TAU+1.5)*24;
    if(d>r+.1)continue;
    let n=1;
    const shine=v>r*.82?2:v>0?1:0;
    if(d>r-1)n=0;
    else if(d>r-2)n=4+shine;
    else if(d>r-4)n=2+shine;
    else if(d>r-6)n=step%1>.23?1+shine:4+shine;
    else if(d>r-7)n=4+shine;
    else if(d>r-8)n=2;
    else{
      if(k)continue;
      if(night)n=d<r*.57&&Math.hypot(i-r*.23,j+r*.07)>r*.45?4+shine:1+(v>3?1:0);
      else{
        const o=(Math.cos(t*10)+1)*.5;
        n=d<r*.31?5+shine:d<r*.37?1:d<r*(.43+.19*o)?4+shine:1+shine;
      }
    }
    b.set(x+i,y+j,c[n]);
  }
}
// Неподвижная мерная дуга. Между ней и подвижными сферами
// остаётся просвет, нижние концы опираются на пяты у циферблата.
function twinArc(b,x,y){
  const a=MERIDIAN,h=a.ash;
  const point=(i,r)=>[x+rn(r*Math.sin(i*Math.PI/24)),y-rn(r*Math.cos(i*Math.PI/24))];
  for(const d of [-1,1]){
    const z=d<0?a.brass:a.steel;
    const u=x+d*48;
    twinBeam(b,u,y,9,31,h,-1);
    twinBeam(b,u,y+29,15,4,z,-2);
    b.line(u,y+4,u,y+26,z[4],2);
    for(let i=0;i<12;i++){
      const p=r=>point(d*i,r),q=r=>point(d*(i+1),r);
      b.poly([...p(44),...p(52),...q(52),...q(44)],h[1]);
      b.line(...p(47),...q(47),z[2],4);
      b.line(...p(51),...q(51),z[5],2);
      b.line(...p(44),...q(44),z[4]);
      if(i%3)b.line(...p(47),...p(50),z[5]);
      else if(i){
        b.poly([...p(56),...point(d*i-.6,49),...p(43),...point(d*i+.6,49)],h[0]);
        b.line(...p(46),...p(53),z[5],2);
        b.set(...p(50),z[7]);
      }
    }
    twinBeam(b,u,y-3,13,7,z,-1);
    b.ellipse(u,y,3,3,h[0]);b.ellipse(u,y,2,2,z[4]);b.set(u,y-1,z[7]);
  }
  const v=y-49;
  b.poly([x,v-14,x-7,v,x,v+9,x+7,v],h[0]);
  for(const d of [-1,1]){
    const z=d<0?a.brass:a.steel;
    b.poly([x,v-10,x+5*d,v,x,v+6],z[4]);
    b.line(x,v-10,x+5*d,v,z[6]);
  }
  b.ellipse(x,v,3,3,h[0]);b.ellipse(x,v,2,2,a.brass[6]);b.set(x,v-1,a.moon[7]);
}
function twinScale(b,x,y){
  const m=MERIDIAN.brass,r=MERIDIAN.ash,s=MERIDIAN.stone;
  // Закладные камни поддерживают тяжёлое кольцо часов.
  for(const d of [-1,1]){
    const a=x+41*d;
    for(let j=0;j<5;j++){
      const v=y-8-j*9,w=27-j*4;
      twinBeam(b,a+d*(w>>1),v,w,8,s,j%2?-1:-2);
    }
    twinBeam(b,a+d*11,y-8,43,9,r,-1);
    twinBeam(b,a+d*6,y-15,37,6,r);
    const p=[a+18*d,y-16,a+10*d,y-42,a,y-47];
    b.path(p,s[0],6);b.path(p,s[4],4);b.path(p,m[3]);
  }
  for(let d of [1,-1]){
    const a=x+d*41;
    twinBeam(b,a,y-45,17,46,s,-1);
    for(let j=1;j<=3;j++)twinBeam(b,a,y-27+j*7,16,6,s,j%2?-1:-2);
    twinBeam(b,a,y-5,19,4,r,-1);
    b.path([a-4,y-19,a,y-25,a+4,y-19,a,y-14,a-4,y-19],m[3]);
    b.set(a,y-19,m[6]);
    twinBeam(b,a,y-49,19,6,r);
    twinBeam(b,a,y-38,19,4,r,-1);
    twinBeam(b,a,y-28,19,4,r,-1);
    b.path([a,y-44,x+d*11,y-76,x+d*14,y-85],s[0],8);
    b.path([a,y-44,x+d*11,y-76,x+d*14,y-85],s[4],5);
    b.path([a,y-47,x+d*9,y-76],m[4],2);
  }
  twinArc(b,x,y-87);
  twinBeam(b,x,y-54,101,7,s);
  twinBeam(b,x,y-56,104,2,m,-1);
  twinBeam(b,x,y-49,65,21,r,-2);
  for(let j=-3;j<=3;j++)rune9(b,x+8*j,y-46,8+j,m[4]);
  // Боковые цапфы обхватывают обод на уровне оси.
  for(const d of [1,-1]){
    const u=x+d*36;
    twinBeam(b,u,y-88,7,33,s,-1);
    twinBeam(b,u,y-60,11,5,m,-2);
    b.ellipse(u,y-87,5,5,m[1]);b.ellipse(u,y-87,4,4,m[4]);
    b.ellipse(u+d,y-88,2,2,m[6]);
  }
  // На концах вилки — общая втулка. Орбиты вращаются
  // перед шкалой, но спицы всегда достают до оси.
  for(const d of [-1,1]){
    const u=x+d*14,v=y-85;
    b.ellipse(u,v,6,6,s[0]);b.ellipse(u,v,4,4,m[3]);
    b.set(u+1,v-2,m[6]);b.rect(u-1,v-1,3,3,s[1]);
    b.line(u,v,x,y-87,s[0],4);b.line(u,v,x,y-87,m[3],2);
    b.line(u,v-1,x,y-88,m[4]);
  }
  b.ellipse(x,y-87,6,6,m[1]);b.ellipse(x,y-87,4,4,m[3]);
  b.ellipse(x,y-87,2,2,s[0]);
  twinCarving(b,x,y-87,34,13,false,1);
  for(let j=-2;j<=2;j++){
    const a=.5*Math.PI+Math.PI*j/5,u=x+rn(30*Math.cos(a)),v=y-87+rn(30*Math.sin(a));
    b.ellipse(u,v,2,2,m[2]);b.set(u+1,v-1,m[7]);
  }
}
function twinStairs(b,Y){
  const a=MERIDIAN,s=a.stone,r=a.ash,m=a.brass,x=LAND.axis,R=rng(529);
  twinRampart(b,Y);
  for(const [j,u] of a.posts.entries()){
    const n=j===1,d=n?-1:1;
    const y=Y-6;
    twinPost(b,u,y,89,j);
    const c=n?a.steel:m;
    const A=(...q)=>q.map((v,i)=>i%2?y-v:u+v*d);
    // Шея уходит за ошейник и входит в паз. Старые угловые
    // скосы капители не должны выступать перед нижней челюстью.
    b.poly(A(-16,92,-14,112,4,104,12,93,12,90,-16,90),r[1]);
    b.poly(A(-14,93,-12,108,5,101,9,93),r[3]);
    b.poly(A(-14,93,-12,108,-8,104,-10,93),r[5]);
    twinBeam(b,u,y-95,n?38:34,4,c,-1);
    // Вершины стел — профили двух псов. Щель пасти смотрит в небо.
    for(const [p,k] of [
      [[-15,93,-17,116,-23,123,-11,123,-9,134,-2,124,10,124,18,130,23,129,24,121,17,112,23,114,11,101,12,93],1],
      [[-13,94,-13,110,-18,121,-10,117,-9,129,-1,121,12,121,20,127,22,125,16,115,9,112,17,111,8,105,6,94],4],
      [[-13,94,-13,110,-18,121,-1,108,4,94],2],
      [[0,120,9,123,20,127,17,122,6,117],6],
      [[-9,127,-6,116,-3,119],1],
      [[10,116,22,122,17,114,11,112],2],
      [[-1,114,6,117,6,114,1,112],0],
      [[9,108,18,111,11,104],6]
    ])b.poly(A(...p),r[k]);
    b.path(A(-11,103,7,93,15,99),s[0],5);
    b.path(A(-11,104,7,94,15,100),c[5],3);
    b.path(A(-4,118,5,118,9,121),r[6],2);b.set(u+3*d,y-114,c[7]);
    // Морда и нижняя челюсть вырезаны из одного блока. Остаются
    // сколы на носу, тёмная линия нёба и узкий отблеск на клыке.
    b.poly(A(-12,108,-4,115,8,113,4,108,11,101,0,97),r[3]);
    b.poly(A(-13,107,-8,114,-8,105,-1,96,-11,102),r[2]);
    b.poly(A(-11,115,-6,121,-2,119,-6,115),r[5]);
    b.poly(A(5,115,14,119,20,126,21,121,15,115,8,112),r[5]);
    b.poly(A(18,130,23,129,24,124,20,123,17,126),r[1]);
    b.line(...A(19,129,22,128),r[6]);b.line(...A(9,113,17,116),r[1]);
    b.path(A(-11,107,-7,109,-10,102,-5,104,-4,98),r[4]);
    b.path(A(-6,114,-2,111,-2,108,5,106,7,102),r[2]);
    b.line(...A(6,113,13,116),r[7]);
    b.poly(A(13,116,16,117,14,112),r[7]);
    b.poly(A(13,109,16,111,14,112),r[6]);
    b.poly(A(-5,113,1,117,6,117,3,111),r[1]);
    b.line(...A(-4,115,4,117),r[5]);
    b.set(u+3*d,y-114,c[7]);
    b.line(...A(-7,100,4,95),c[3],2);
    b.line(...A(-4,99,4,95),c[5]);
    for(const z of [-8,-2,3]){
      b.set(u+z*d,y-101+rn((z+8)/2),c[7]);
    }
    // За ухом у Скёлля цела грива. У Хати остался обломанный
    // гребень с синим сколом. Обе скулы ловят свет срезом.
    const cut=n?4:0;
    b.poly(A(-14,117,-22-cut,112,-19,109,-24,102+cut,-16,104,-18,98,-12,96,-10,108),r[1]);
    b.poly(A(-14,115,-20-cut,112,-16,110,-21,104+cut,-12,107),r[4]);
    b.path(A(-14,114,-20-cut,112,-15,111),r[5]);
    b.path(A(-13,107,-15,102,-10,100),r[3],2);
    b.path(A(-5,110,1,108,6,108),r[5]);
    b.line(...A(1,114,4,114),c[5],2);b.set(u+3*d,y-114,c[7]);
    b.ellipse(u+7*d,y-95,4,4,r[1]);b.ellipse(u+7*d,y-95,3,3,c[4]);
    b.set(u+6*d,y-96,c[7]);
    // Вертикальная цапфа на двух медных скобах.
    b.ellipse(u,y-60,18,18,r[1]);b.ellipse(u,y-60,16,16,r[2]);
    b.rect(u-2,y-81,5,43,r[0]);b.rect(u-1,y-81,3,43,m[2]);
    for(const i of [-1,1]){
      const v=y-60+20*i;
      b.rect(u-5,v-2,11,5,r[0]);b.rect(u-4,v-1,9,3,m[2]);b.rect(u-2,v,5,1,m[4]);
      for(const z of [-3,3])b.set(u+z,v-1,m[6]);
    }
    for(let i=0;i<4;i++)rstone(b,u-20+14*i,y+9,R.int(14,32),R.int(8,19),i+u,{r:s});
  }
  twinScale(b,x,Y-18);
  for(const d of [-1,1]){
    for(const [u,v] of meridianEyes(d,Y)){
      b.rect(u-2,v-3,5,7,s[0]);b.rect(u-1,v-2,3,5,m[2]);
      b.rect(u-1,v-1,3,3,s[1]);b.set(u,v-2,m[5]);
    }
  }
  // Во дворе, у самой границы, тонкие плиты идут по эллипсу.
  for(let j=553;j<1250;j++){
    const p=(j-x)/347,w=rn(5+11*Math.sqrt(Math.max(0,1-p*p))),h=Y-w;
    const slab=rn(Math.acos(clamp(p,-1,1))*296);
    for(let d=0;d<=w+3;d++){
      const n=(slab+rn(p*d*.86))%28;
      const k=d===0?4:d===1?2:n===1?2:n===0?5:3;
      b.set(j,h+d,s[k]);
    }
    b.set(j,h+4,m[3]);
  }
}
function clockFloor(b){
  const x=LAND.axis,y=FRONT_UP,k=MERIDIAN,r=k.stone,m=k.brass;
  frontPaving(b,0,LEVEL_W,()=>y,715,{r,moss:0});
  for(let i=535;i<1261;i++){
    const d=Math.abs(i-x),s=rn(Math.acos(clamp((i-x)/374,-1,1))*102);
    for(let j=0;j<20;j++){
      const c=j<1?6:j===1?4:j<5?2:j<7?3:j<15?1:j===15?5:j===16?3:2;
      if(j<5&&s%8===0)continue;
      b.set(i,y+j,r[c]);
    }
    const a=rn(Math.sin(i/15)*2),n=rn(4*Math.sin((i-x)*Math.PI/22));
    b.set(i,y+6,m[3]);b.set(i,y+14,m[3]);
    b.set(i,y+10+n,m[d%9===1?5:3]);b.set(i,y+10-n,r[4]);
    if(d%22===11)b.rect(i-1,y+9,3,3,m[2]);
    if(d%29===3)b.set(i,y+a+3,r[5]);
  }
  for(const dx of [-275,-143,0,143,275]){
    const u=x+dx,t=y+11,c=k.ash;
    b.path([u-12,t,u,t-9,u+12,t,u,t+9,u-12,t],r[0],3);
    b.poly([u-12,t,u,t-9,u+12,t,u,t+9],c[3]);
    b.path([u-11,t,u,t-8,u+11,t],m[4],2);
    b.path([u+11,t,u,t+8,u-11,t],m[2],2);
    b.ellipse(u,t,5,5,r[1]);b.ellipse(u,t,4,4,c[2]);b.ellipse(u+1,t-1,2,2,c[4]);
  }
}
async function bakeMeridian(step){
  const w={},U=WORLD_UP,b=new Buf(LEVEL_W,U+100),f=new Buf(LEVEL_W,FRONT_H);
  const a=w.solar=[];
  a[0]=twinScape(0);await step(.24);
  a[1]=twinScape(1);await step(.5);
  const bare=new Buf(1,1).canvas();bare.base=0;
  Object.assign(w,{sky:bare,skyDusk:bare,near:bare,hill:bare,mid:bare,far:bare});
  twinChapel(b,U);await step(.61);
  twinStairs(b,U);await step(.72);
  perch(b,()=>U);w.back=b.canvas();
  clockFloor(f);w.front=f.canvas();await step(.87);
  w.fog=bare;w.dark=w.dark2=bare;
  await step(.96);
  return w;
}


(function winterLight(){
  const d=LANDS.twins,t=d.tables;
  t.FORE=[[115,'stone',0],[431,'stone',1],[1282,'stone',0]];
  t.RAVENS=[];t.SHAFTS=[];t.MISTS=[];
  t.AIR=[0,1310].map(x=>({...northAir(x,0,.49,false),low:'#a4a0a9',mul:'#e6e2dc',sun:'#0d0a07'}));
  REFUGE_PATHS.twins=[289];
  Object.assign(d,{
    indoor:true,build:bakeMeridian,far:twilightView,back:sagaBehind,
    after:()=>buildPassage({fit:true,stone:MERIDIAN.ash,crown:meridianCrown}),
    focusHeight:()=>{const t=(northR()?.turnT||0)/TWIN_TURN;return t?clamp(182-V.gy,0,24)*smooth(t/.21)*smooth((1-t)/.55):0;},
    gold:NONE,dust:NONE,rays:[],hush:()=>.48,dusk:()=>1,
    lays:[[.08,0],[.18,0],[.45,0],[.8,0]]
  });
})();

/* На чаше у порога тень уходит в паз под трофейный меч.
   Узкая часть камня отлита по тому же профилю, что и шкала в бою. */
function meridianDial(s,x,y,t,done){
  const k=MERIDIAN,m=k.brass,r=k.ash;
  let c=W.solar.dial;
  if(!c){
    const b=new Buf(54,58),u=27,v=57;
    twinBeam(b,u,v-5,33,5,r,-1);twinBeam(b,u,v-8,29,3,m,-1);
    twinBeam(b,u,v-20,20,12,r,-1);twinBeam(b,u,v-12,24,3,r);
    for(const i of [-5,0,5]){
      b.rect(u+i-1,v-20,4,9,r[2]);b.rect(u+i,v-20,1,7,r[6]);
      b.set(u+i+1,v-13,m[5]);
    }
    twinBeam(b,u,v-23,28,5,r,-1);
    b.ellipse(u,v-23,20,7,m[0]);b.ellipse(u,v-24,19,6,m[3]);
    b.ellipse(u,v-25,19,6,m[6]);b.ellipse(u,v-25,17,5,m[1]);
    b.ellipse(u,v-25,12,4,m[4]);b.ellipse(u,v-25,10,3,m[2]);
    for(let i=0;i<24;i++){
      const a=i/24*TAU;
      b.line(u+rn(17*Math.sin(a)),v-25+rn(5*Math.cos(a)),u+rn((i%3?15:11)*Math.sin(a)),v-25+rn((i%3?4:3)*Math.cos(a)),m[i%3?4:7]);
    }
    c=W.solar.dial=b.canvas();
  }
  g.drawImage(c,x-27,y-57);
  const a=done?s.dialTurn>0?smooth(1-s.dialTurn/1.94):1:0,j=2*a-1;
  const u=x+rn(10*j),v=y-43-rn(2*Math.sin(Math.PI*a)),b=y-25;
  northLine(x,b,u,b+2,'#241516',2);
  northLine(x-1,b,u-1,v,'#26171b',4);
  northLine(x,b,u,v,done?'#80a7d7':'#9f6931',2);
  northLine(x+1,b,u+1,v,done?'#d9fbff':'#f4cc84');
  northLine(u-3,v+4,u+4,v+4,'#432921',3);northLine(u-2,v+4,u+4,v+4,'#e7ab53');
  northPixel(u,v-1,2,2,'#fce5a2');
  if(done){
    addLight(k.dial,-27,46,'#9bdbff',.72+.1*Math.sin(t*5),.34);
    northPixel(x-4,b+2,9,1,'#ffec91');northPixel(x,b-1,1,5,'#fff8ca');
  }
}
function meridianUrn(b,x,y,seed,o){
  const a=MERIDIAN,r=o.blue?a.steel:a.brass,h=o.blue?a.moon:a.sun;
  for(let i=0;i<23;i++){
    const q=(i-11)/11,w=i<2?6:i>19?5:rn(5+4*(1-q*q));
    for(let j=-w;j<=w;j++){
      const v=y-1-i,bar=i===4||i===15||i===19;
      const k=Math.abs(j)===w?0:bar||i===1||i===21?4:1;
      b.set(x+j,v,r[k===0?0:clamp(k+rn((1-((j-3)/w)**2)*2.8),1,7)]);
    }
  }
  b.ellipse(x,y-23,7,2,r[1]);b.ellipse(x,y-24,7,2,r[5]);b.ellipse(x,y-24,5,1,r[1]);
  b.ellipse(x,y-11,6,6,r[0]);b.ellipse(x,y-11,5,5,r[4]);
  b.ellipse(x,y-11,4,4,r[1]);b.ellipse(x,y-11,3,3,h[5]);
  if(o.blue)b.ellipse(x+1,y-12,2,2,r[1]);
  else for(let j=0;j<8;j++)b.set(x+rn(4*Math.sin(j*Math.PI/4)),y-11+rn(4*Math.cos(j*Math.PI/4)),h[6]);
}
function meridianUrnLight(p,x,y){
  if(p.s!=='ok')return;
  const moon=p.o.blue,col=moon?'#87caff':'#ffb44d',a=G.calm?0:G.ft;
  const n=rn(Math.cos(a*2.7)*1.5);
  for(let j=0;j<3;j++){
    const v=(a*.39+j/3)%1;
    g.globalAlpha=(1-v)*.8;
    northPixel(x+n+rn(4*Math.sin(v*7)),y-25-v*10,1,2,col);
  }
  g.globalAlpha=1;
  addLight(p.x,p.y-17,40,col,.66+.07*n,.17);
}
function meridianBand(x,y,r,ry,angle,col,w=1){
  let a=x+r,b=y;
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<=36;i++){
    const t=i*Math.PI/18,p=Math.cos(t)*r,q=Math.sin(t)*ry;
    const u=rn(x+p*c-q*s),v=rn(y+p*s+q*c);
    if(i)northLine(a,b,u,v,col,w);
    a=u;b=v;
  }
}
function meridianWheel(s,x,y,phase){
  const t=G.calm?0:G.ft,wind=s.readyTurn||0,k=phase*Math.PI;
  const a=k+(s.wheel||0)*Math.PI*2;
  const line=northLine;
  // Наклонный лунный круг, экватор и большая стрелка. Поворот
  // большого обода идёт в ту же сторону, что и сами близнецы.
  meridianBand(x-1,y-1,24,10,k+.56,'#281c20',3);
  meridianBand(x,y,24,10,k+.56,'#b17f43');
  meridianBand(x-1,y-1,23,11,-k-.56,'#14223a',3);
  meridianBand(x,y,23,11,-k-.56,'#6895ab');
  for(let i=0;i<12;i++){
    const b=i*Math.PI/6+k,u=rn(x+25*Math.sin(b)),v=rn(y-25*Math.cos(b));
    northPixel(u-1,v-1,3,3,'#201626');
    northPixel(u,v,1,1,(i+1)/12<=(s.wheel||0)?'#ffe598':i%3?'#a27643':'#e4be76');
  }
  const u=x+rn(Math.sin(a)*22),v=y-rn(Math.cos(a)*22);
  line(x-1,y-1,u-1,v-1,'#28161b',3);line(x,y,u,v,wind?'#fff5b0':'#b79258');
  const q=rn(Math.cos(k)*18),r=rn(Math.sin(k)*10);
  line(x-q-1,y+r-1,x+q-1,y-r-1,'#24191c',3);line(x-q,y+r,x+q,y-r,'#d7ad6e');
  for(const d of [-1,0,1]){
    const u=x+q*d,v=y-r*d;
    const c=d===1?'#8fc2df':d?'#ffcd68':'#936338';
    northPixel(u-3,v-3,7,7,'#231920');northPixel(u-2,v-2,5,5,c);
    if(!d)northPixel(u-1,v-1,3,3,'#432518');
    if(d===1)northPixel(u,v-2,3,3,'#272633');
    northPixel(u-2,v-1,1,1,d===1?'#f1ffff':'#ffdd9c');
  }
  if(wind){
    addLight(MERIDIAN.bell,-105,68,'#ffbb62',wind,.41);
    for(const j of [-1,1])northLine(x+j*35,y+40,x+j*(35+rn(4*wind)),y+40,'#ffdc7f');
  }
}
// Каменные псы неподвижны. За один переход от заката к ночи
// печать совершает пол-оборота на сквозной оси.
function twinMedallion(j,t){
  const k=Math.cos(t*Math.PI)*(j?-1:1);
  return {night:((rn(t)%2)^j)===1,r:rn(Math.abs(k)*17)+1};
}
function meridianFaces(s,X,Y,w){
  const a=MERIDIAN,b=W.solar;
  const phase=twinHours(s),y=Y(-66);
  for(const [j,x] of a.posts.entries()){
    const u=X(x);
    if(u< -27||u>w+27)continue;
    if(!b.seals)b.seals=[a.brass,a.steel].map((r,i)=>{
      const q=new Buf(37,37);
      twinCarving(q,18,18,18,0,i===1);
      q.set(18,1,r[7]);q.set(18,35,r[4]);
      return q.canvas();
    });
    const m=twinMedallion(j,phase),k=m.night?a.steel:a.brass;
    if(m.r<17){
      const offset=rn(5*Math.sin(phase*Math.PI));
      // Торец примыкает к лицу даже при повороте печати строго ребром.
      northPixel(u-m.r+Math.min(0,offset),y-12,2*m.r+1+Math.abs(offset),25,css(k[0]));
      northPixel(u+offset,y-11,1,22,css(k[3]));
    }
    g.drawImage(b.seals[+m.night],u-m.r,y-18,2*m.r+1,37);
    for(const d of [-1,1]){
      northPixel(u-1,y+18*d-1,3,3,css(k[2]));northPixel(u,y+18*d,1,1,css(k[6]));
    }
    const p=u+(j?-3:3),t=Y(-120);
    northPixel(p-1,t,3,1,css(k[4]));northPixel(p,t,1,1,css(k[7]));
    if(s.readyTurn>0){
      const c=m.night?'#92dfff':'#ffb96e';
      addLight(x+(j?-3:3),-120,24,c,s.readyTurn*.68,.36);
    }
  }
}
function meridianScene(X,Y,w,dt,SX,SY){
  const s=northR();
  if(!s)return;
  const x=X(MERIDIAN.bell),y=Y(-105),phase=twinHours(s);
  meridianLamps(s,X,Y,w);meridianFaces(s,X,Y,w);
  if(x>=-60&&x<=w+60)meridianWheel(s,x,y,phase);
  if(G.inBoss)twinsAir(s,X,Y,w);
  sagaBehind(X,Y,w,dt,SX,SY);
}
function meridianEdge(X,Y,w,dt,SX,SY,show,vis){
  const s=northR();
  if(!s)return;
  const x=X(MERIDIAN.bell),y=Y(11),phase=twinHours(s);
  const shine=s.readyTurn||0;
  g.save();
  for(let j=0;j<2;j++){
    const d=j?1:-1,m=clamp(.5+d*.5*Math.cos(phase*Math.PI),0,1);
    const r=m>.5?MERIDIAN.moon:MERIDIAN.sun,c=css(r[4]);
    const q=m>.5?'#90bfff':'#ff8b38';
    const a=rn(x+d*346),b=rn(x+d*7);
    if(Math.max(a,b)<0||Math.min(a,b)>w)continue;
    g.globalAlpha=.12+.08*shine;
    northPixel(Math.min(a,b),y-11,339,5,c);
    g.globalAlpha=.6+.2*shine;
    northPixel(Math.min(a,b),y-10,339,1,c);
    g.globalAlpha=.7;
    for(const l of [143,275]){
      const u=x+d*l;
      northPixel(u-2,y-2,5,5,c);northPixel(u-1,y-1,3,3,css(r[6]));northPixel(u+1,y-2,1,1,'#fffbee');
      addLight(MERIDIAN.bell+d*l,11,48,q,.39+shine*.45,.2);
    }
    if(shine>0){
      const u=x+d*rn(346*(1-shine));
      northPixel(u-3,y-10,7,1,css(r[7]));
      northPixel(u+1,y-12,1,5,css(r[6]));
    }
    g.globalAlpha=1;
    for(let i=0;i<3;i++)northPixel(x+d*i,y-3+i,1,7-2*i,css(r[4+i]));
  }
  g.restore();
  sagaFront(X,Y,w,dt,SX,SY,show,vis);
  if(G.inBoss)twinsFront(s,X,Y,w);
}
(function setMeridian(){
  KIND.hourLogs={w:33,h:28,mat:'wood',hp:1,n:9,g:'h',art:meridianLogs};
  KIND.hourUrn={w:19,h:26,mat:'clay',hp:1,n:7,heroOnly:true,art:meridianUrn,live:meridianUrnLight};
  const d=LANDS.twins;
  for(const q of d.tables.PLACES){
    const i=MERIDIAN.vessels.indexOf(q[1]);
    if(i===-1)continue;
    q[0]='hourUrn';q[2].width=19;q[2].blue=i===1;
    delete q[2].lit;delete q[2].loot;
  }
  d.tables.PLACES.push(['hourLogs',184,{width:33,on:0,seed:322}]);
  d.smite=(x0,x1,y1,w,o,y0,dir,seen)=>{
    const hit=sagaSmite(x0,x1,y1,w,o,y0,dir,seen),s=northR();
    return hit+(!s||o.foe||o.soft?0:meridianClink(s,x0,x1,y0,y1,dir,seen));
  };
  d.back=meridianScene;d.front=meridianEdge;
})();
