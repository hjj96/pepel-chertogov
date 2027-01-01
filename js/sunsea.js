'use strict';
/* Осколки неба. Дно долины видно даже между камнями под ногами.
   Обрыв, верх дернины и точка отрыва берутся из одной линии берега. */
const AERIE = {
  west:1056,east:2622,catch:2031,nest:2210,loft:294,keeper:1687,docks:[1590,1810],
  farBase:370,nearBase:265,
  springs:[[605,-83,8,137],[1289,-65,11,166],[1699,-96,5,131]],
  toll:Math.PI, // пять полных качаний с частотой 10 рад/с
  tackle:[[295,1,0],[360,-1,0],[547,-1,2],[829,1,1],[1223,1,0],[2494,-1,1],[2908,1,2]],
  slate:ramp('#0d1419 #171f21 #262e2e #38403d #505a51 #737964 #9a9872 #c3bc8c'),
  turf:ramp('#101911 #1a2a19 #314220 #485b27 #627934 #839447 #b5ba61 #e3ce77'),
  flint:ramp('#131818 #1c2322 #323831 #494c39 #6e6c46 #8d8452 #a99a60 #ddc886'),
  bronze:ramp('#201413 #462317 #6d3e1f #995c2e #bd8846 #deb660 #f3d87c #fff0b0'),
  rail:ramp('#130f11 #241916 #38251b #543424 #71482f #985e3a #c08c50 #e6b778'),
  blue:ramp('#121d23 #152e36 #21414d #315966 #47787f #68a2a1 #9acabd #cee5c9'),
  silk:ramp('#28161e #45181c #692327 #93352e #bf5036 #da7042 #e59455 #f7c97c')
};
function swiftEdges(){
  return PITS.map((p,i)=>[i?PITS[i-1].x1:0,p.x0]).concat([[PITS.at(-1).x1,LEVEL_W-1]]);
}
function swiftWash(b,x,y,w,h,seed,r){
  // Скол у рёбер, глубокая тень под выпуклой гранью и тонкие прослойки кварца.
  const R=rng(seed),twist=R.int(-11,9),u=R.int(4,8)/10,hi=R.int(2,4),d=R.int(0,4);
  const a=R.range(.11,.35),L=R.int(-5,5);
  for(let j=0;j<h;j++){
    const t=j/h,s=smooth(t);
    const f=1-Math.pow(t,1.71)*.88;
    const k=x+twist*s+L*Math.sin(t*5)+vnoise(1,j/6,seed)*2;
    const u0=rn(k-f*w*u),u1=rn(k+f*w*(1-u)),v=rn(k-f*w*.15);
    const m=Math.floor(t*4+vnoise(x/7,j/5,seed)*.42);
    for(let i=u0;i<=u1;i++){
      const n=vnoise((i-j*.24)/8,j/6,seed),q=vnoise(i/3,(j+i*.52)/3,seed+7);
      const l=i<v?0:i>u1-(u1-v)*a?1:2;
      let c=hi+l-2-(t>.32?1:0)-(j>h-7?1:0)+Number(n>.67)-Number(n<.24)+Number(q>.76&&n>.55);
      if(i===u0||j===h-1||i===u1&&l===0)c=0;
      else if(i===v&&t<.62)c++;
      if(m===d&&q<.32)c--;
      b.set(i,y+j,r[clamp(c,0,6)]);
    }
  }
}
function swiftStone(b,x,y,w,h,seed,r=AERIE.slate){
  const R=rng(seed),peak=R.int(-3,4),ledge=R.int(-2,3);
  const hull=[x,y+1,x+rn(w*.2),y-1,x+w-2,y+peak,x+w,y+rn(h*.4),x+w+ledge-3,y+h-2,
    x+rn(w*.29),y+h+1,x+2,y+h-1,x-1,y+rn(h*.5)];
  b.poly(hull,(a,v)=>{
    const u=(a-x)/w,t=(v-y)/h;
    let k=2+(t<.28?1:0)+(u>.28?1:0)+(u>.8?1:0);
    if(u<.11||t>.7)k-=2;
    const n=vnoise(a/7,v/4,seed);
    return r[clamp(k+(n>.69?1:n<.31?-1:0),0,6)];
  });
  b.line(x+3,y,x+rn(.49*w),y-1,r[5]);
  if(w>12&&h>8)b.path([x+rn(w*.6),y+1,x+rn(w*.53),y+4,x+rn(w*.58),y+6,x+rn(w*.5),y+h-2],r[1]);
}
function swiftVine(b,x,y,h,s,r){
  const R=rng(s);
  let a=x;
  for(let i=0;i<h;i++){
    if(i%4===0)a+=R.int(-1,1);
    const k=rn(5-i/h*4);
    b.set(a,y+i,r[Math.max(1,k-2)]);
    if(R()<.41){
      const d=R()>.43?1:-1,z=R.int(1,2);
      b.line(a,y+i,a+d*z,y+i+2,r[k],2);
      b.set(a+d*z,y+i+1,r[k+1]);
      if(R()<.07)b.set(a+d*z,y+i+3,AERIE.silk[5]);
    }
  }
}
function swiftStrata(b,lo,hi,base,j){
  const w=hi-lo+1,mid=rn((lo+hi)/2),s=3380+349*j,R=rng(s),at=x=>base-rn(heightAt(x));
  const stone=AERIE.slate,turf=AERIE.turf,clay=AERIE.flint;
  const depth=rn(31+Math.min(w*.38,74)+R.int(-5,8)),cornice=x=>Math.abs(x-mid)/(w*.5);
  const fall=x=>.31+.69*Math.sqrt(clamp(1-cornice(x)**1.5,0,1));
  // За остриём остаются отколовшиеся пластины. Форма разная у каждого острова.
  for(let x=lo+6;x<hi-6;){
    const l=R.int(11,28),k=clamp(x+rn(l*.5),lo+8,hi-6);
    swiftWash(b,k,at(k)+5,l+6,rn(depth*R.range(.54,.99)*fall(k)),s+x,stone);x+=l;
  }
  for(let x=lo;x<=hi;x++){
    const y=at(x),e=Math.min(x-lo,hi-x),n=vnoise(x/17,3,s);
    const h=rn(Math.min(9+e*(.71+n*.4),depth*(.43+n*.39)*fall(x)))+5;
    b.rect(x,y+3,1,h,stone[1+(n>.75)]);
  }
  for(let x=lo+3;x<hi-6;){
    const l=Math.min(hi-x,R.int(13,31)),h=rn((.35+.37*R())*depth*fall(x+l/2));
    swiftWash(b,x+rn(l*.5),at(x)+1,l,h,s+71*x,stone);x+=l-1;
  }
  // Дёрн держится на слое сухой глины, под ней торчат отдельные пластины.
  for(let x=lo+1;x<hi-4;){
    const l=Math.min(hi-x,R.int(11,29)),h=R.int(8,18),y=at(x);
    swiftStone(b,x,y+5,l,h,s+x+3,stone);x+=l-1;
  }
  for(let x=lo;x<=hi;x++){
    const y=at(x),e=Math.min(x-lo,hi-x);
    const n=vnoise(x/9,1,s),m=vnoise(x/23,5,s);
    const face=rn(3+n*5+m*7),cap=rn(1+n*3.6+Math.max(0,3-e));
    for(let i=0;i<=face;i++){
      const c=vnoise(x/6,(i+x*.23)/2.8,s);
      let k=rn(2+c*2+m*.6);
      if(i>face-3||i<=cap+1||e<1)k-=2;
      if(i===face)k=0;
      b.set(x,y+i,clay[clamp(k,0,6)]);
    }
    for(let i=0;i<=cap;i++){
      const k=i===0?rn(4+n*2+m):i===cap?0:rn(2+2*n-i*.38+m);
      b.set(x,y+i,turf[clamp(k,0,7)]);
    }
    if(R()<.5){
      const h=R.int(1,4);b.line(x,y-1,x+R.int(-1,2),y-h,turf[R.int(3,5)]);
      if(R()<.21)b.set(x,y-h,turf[R.int(5,7)]);
    }
    if(e>7&&e<20&&n<.32) b.set(x,y+2,clay[5]);
  }
  // Встречные корни стягивают глыбы. Не дублируем их под каждой кромкой.
  if(j%3!==1){
    const d=j%2===0?1:-1,x=d>0?lo+11:hi-10,y=at(x)+5;
    const bark=AERIE.rail;
    for(const [a,q] of [[-8,20],[10,32],[17,16]]){
      const p=[x,y,x+d*2,y+14,x+d*(a-2),y+q-4];
      b.noodle(...p,2.4,.51,bark[0]);
      b.noodle(...p.map((t,i)=>t+(i%2?0:1)),1.6,.57,bark[3]);
      b.line(x+d*(a-2),y+q-4,x+d*(a+1),y+q,bark[2]);
    }
    for(let i=0;i<4;i++){
      const p=x+d*R.int(-8,23);
      swiftVine(b,p,at(p)+2,R.int(9,i===0?33:24),s+p,turf);
    }
  }
  for(let i=0;i<Math.floor(w/54);i++){
    const x=R.int(lo+5,hi-6);
    if(R()<.58)swiftVine(b,x,at(x)+2,R.int(6,20),s+x+77,turf);
  }
  if(w<205){
    for(let i=0;i<R.int(2,5);i++){
      const x=R.int(lo+8,hi-8),y=at(x)+rn(depth*fall(x))+R.int(5,14),a=R.int(2,6);
      b.poly([x-a,y,x+1,y-2,x+a,y,x+a-1,y+a,x-1,y+a+3],stone[R.int(2,3)]);
      b.line(x+1,y-1,x+a-1,y,stone[5]);b.line(x-1,y,x-1,y+a+1,stone[1]);
    }
  }
}


/* Обрыв с подветренной стороны острова. Каждая базальтовая грань
   начинается от общей кромки, корни уходят в землю. На краю
   над водопадом нет деревьев. */
function swiftRift(b,x,y,w,h,seed,opt={}){
  const R=rng(seed),p=opt.p||AERIE.blue;
  const left=x-rn(w/2),tip=R.range(.33,.68),spring=opt.spring;
  const top=X=>{
    if(spring&&X>=spring[0]&&X<spring[0]+spring[2])return AERIE.nearBase+spring[1];
    return y+rn((vnoise(X/17,4,seed)-.5)*5+(vnoise(X/7,4,seed+6)-.5)*2+Math.abs(X-x)*.086);
  };
  const firs=[p[1],p[3]];
  if(!opt.clear)for(let i=0;i<w/9;i++){
    const X=x+R.int(-rn(w*.43),rn(w*.43)),Y=top(X)+3;
    if(opt.hut&&Math.abs(x-X)<20||spring&&Math.abs(spring[0]+spring[2]/2-X)<10)continue;
    const H=R.int(8,Math.max(11,rn(w*.34)));
    highFir(b,X,Y,H,seed+i*11,firs);
  }
  if(opt.hut)highLodge(b,x,top(x)+1,[p[0],p[1],p[3],p[5]],AERIE.bronze[6],p[6]);
  for(let i=0;i<w;i++){
    const u=i/w,t=top(left+i),rise=1-Math.abs(u-tip)/(u<tip?tip:1-tip);
    const blade=vnoise(i/12,1,seed),run=rn(h*(.14+.59*rise+.2*blade+.12*vnoise(i/5,1,seed+2)));
    for(let d=0;d<run;d++){
      const v=d/h,U=rn(left+i+v*(tip-u)*w*.41);
      const f=vnoise((i+v*5)/21,d/48,seed+1);
      const vein=vnoise((i+v*9)/6,d/17,seed+13);
      const k=(u>tip+.04*v?3:1)+Number(f+.38*vein>.69)+Number(blade+.42*vein>.9)-Number(v+.19*vein>.54);
      b.rect(U,t+d,2,1,p[k]);
    }
    const a=left+i,lip=2+rn(blade*4);
    b.rect(a,t,1,lip,p[(u>tip?4:3)-Number(blade<.37)]);
    b.set(a,t,p[u>tip?6:5]);
    if(blade>.67)b.rect(a,t-1,1,2,p[5]);
  }
}
function swiftBanks(seed,lit,shade){
  const w=744,h=133,b=new Buf(w,h),R=rng(seed);
  // Вереница облаков. Каждое рисуется также в соседнем периоде,
  // чтобы край не выдавал повтор при движении камеры.
  for(let i=0;i<57;i++){
    const ax=R.int(0,w-1),y=rn(22+vnoise(ax/104,1,seed)*38)+R.int(-9,6);
    const rx=R.int(17,77),ry=R.int(12,21),k=R.range(.84,1);
    for(const x of [ax-w,ax,ax+w]){
      if(x+rx<0||x-rx>=w)continue;
      for(let j=-rx;j<rx;j++){
        const s=j/rx,f=1-Math.abs(s)**1.58;
        const h=rn(Math.sqrt(f)*ry*(.68+vnoise(j/16,i,seed+7)*.55));
        if(!h)continue;
        for(let l=-h;l<h;l++){
          const a=h+l,g=vnoise(j/7,l/4,seed+i);
          const m=clamp((a+ry-h)/(ry+h)+.07*(g-.5),0,1);
          const c=mix(lit,shade,1-(1-Math.floor(m*6)/6)*(1-Math.floor(m*6)/6)*k);
          b.set(x+j,y+l,c);
        }
      }
    }
  }
  for(let x=0;x<w;x++){
    let first=0;
    for(let y=0;y<91;y++){
      if(b.get(x,y))first=1;
      else if(first)b.set(x,y,shade);
    }
    b.rect(x,89,1,h-89,shade);
  }
  return b.canvas();
}
/* Нижнее море. На узком экране виден склон над слоем облаков
   и ещё один, уже в синеве. Панорама темнеет к самому низу,
   дальние края не выглядят как площадки для прыжка. */
function swiftBelow(){
  const w=744,h=254,b=new Buf(w,h),base=hex('#618882'),night=hex('#172f41');
  const fog=hex('#a6beac'),stone=hex('#1a424c');
  const sky=Array.from({length:h},(_,i)=>mix(base,night,rn(smooth((i-24)/212)*28)/28));
  const strength=Array.from({length:h},(_,i)=>smooth((i-28)/34)*(1-smooth((i-132)/58)));
  const circle=(x,p,y,s)=>lerp(vnoise(x/p,y,s),vnoise((x-w)/p,y,s),smooth(x/w));
  for(let x=0;x<w;x++){
    const edge=circle(x,117,6,40)*64+circle(x,41,5,50)*26;
    const crest=rn(edge+57),mist=rn(112+circle(x,54,1,71)*18);
    const top=crest+3-rn(13*circle(x,17,1,340)+9*circle(x,6,4,386));
    for(let i=0;i<h;i++){
      let c=sky[i];
      if(i>22&&i<198){
        const q=circle(x,42,i/8,97)*.7+circle(x,105,i/22,118)*.3;
        const sparkle=(q-.42)*strength[i];
        c=mix(c,sparkle>0?fog:night,Math.abs(rn(sparkle*6))*.073);
      }
      if(i>top&&i<Math.min(top+45,mist+36)){
        const k=1-smooth((i-top)/45),v=Math.floor(circle(x,9,i/27,341)*5);
        c=mix(c,stone,k*(.13+.037*v));
      }
      b.set(x,i,c);
    }
  }
  return b.canvas();
}
// Далёкие звёзды над верхней кромкой облаков. Старый рисунок
// начинается на той же высоте, где начинается его тёмная полоса.
function swiftZenith(){
  const b=new Buf(620,380),R=rng(6528),star=hex('#f6e5bb'),blue=hex('#87b7c4');
  for(let i=0;i<610;i++){
    const x=R.int(0,b.w-1),y=R.int(0,b.h-1),s=R();
    const c=mix(blue,star,R());
    b.set(x,y,rgb(c&255,c>>8&255,c>>16&255,rn(23+110*s*s*s)));
    if(s>.98){
      for(const d of [-1,1]){
        b.set(x+d,y,rgb(166,197,196,45));b.set(x,y+d,rgb(215,217,192,49));
      }
    }
  }
  return b.canvas();
}
function swiftSky(){
  const s=ramp('#101c30 #172e44 #21475a #35677a #598e92 #95b0a1 #dbca93 #f1d8a4');
  const sea=ramp('#234257 #34596a #437282 #6c9594 #96b5a4 #c2cba8 #dfd6a0 #ffeba8');
  const sky=skyArt(620,367,s,1768,{cloud:ramp('#305467 #416e79 #6d9793 #a7b49c'),cover:.53});
  const R=rng(652);
  for(let x=0;x<620;x++)for(let y=0;y<130;y++){
    const c=mix(s[0],sky.get(x,y),smooth(y/120));sky.set(x,y,R()<.003?mix(c,sea[7],R()*.48):c);
  }
  const ridge=new Buf(931,236);
  highSpurs(ridge,205,[
    [18,79,.78,.85],[106,109,1.08,.82],[155,94,.54,1.28],[235,63,.56,.52],
    [317,90,.88,.57],[437,120,.63,1.27],[478,93,.86,1.13],[617,64,.55,.44],
    [733,98,.62,.97],[867,122,.78,.62]
  ],ramp('#567981 #698b87 #7e9c90 #95ac95 #b2bf98 #c7caa0 #d9d3a7'),sea[5],158,94);
  const far=new Buf(1220,452),near=new Buf(1964,548),base=AERIE.farBase;
  for(const [x,y,w,h,n] of [[43,164,92,55,17],[238,112,59,39,158],[345,67,33,34,48],[458,94,58,43,16],[667,84,34,26,10],[881,86,49,44,91],[975,165,144,76,290],[1042,120,67,43,114],[1155,95,34,27,84]]){
    swiftRift(far,x,base-y,w,h,n,{p:sea});
  }
  const straw=hex('#d5c996');
  far.map((c,x,y)=>mix(c,straw,.38+smooth((y-base+60)/71)*.21));
  // С земли на узком экране виден ещё один ярус. По пути к почте
  // эти острова проплывают за лебёдками. В тени нет золотой кромки.
  const shade=ramp('#142936 #1b3444 #223f50 #2b4a57 #32535f #436570 #698583');
  for(const [x,y,w,h,n] of [[81,277,94,58,208],[246,321,57,38,172],[313,292,31,26,12],
      [522,302,128,62,229],[758,257,62,41,20],[941,312,110,68,295]]){
    swiftRift(far,x,base-y,w,h,n,{p:shade});
  }
  for(const [x,y,w,h,n,hut] of [[13,84,153,129,927,0],[392,41,97,54,211,0],[578,85,157,105,216,1],
      [836,34,116,71,57,0],[1157,108,58,74,37,0],[1266,66,156,102,879,0],[1423,130,47,37,738,0],[1702,98,195,99,423,0],[1902,63,246,152,654,0]]){
    const spring=AERIE.springs.find(([u])=>Math.abs(u-x)<w/2);
    swiftRift(near,x,AERIE.nearBase-y,w,h,n,{hut,spring});
  }
  const air=hex('#98b5a6');
  near.map((c,x,y)=>(c>>>24)<255?c:mix(c,air,.23+.46*smooth((y-AERIE.nearBase+77)/113)));
  const glow=new Buf(204,204);
  for(let x=-101;x<102;x++)for(let y=-101;y<102;y++){
    const d=Math.hypot(x,y),a=smooth(1-d/101);
    if(d<18.4)glow.set(x+102,y+102,d<17?hex('#fffad0'):hex('#fff3bc'));
    else if(d<101)glow.set(x+102,y+102,rgb(255,232,140,rn(185*a*a+73*a)));
  }
  const top=sky.canvas(),back=swiftBanks(619,hex('#eadb9d'),hex('#a7b49c')),low=swiftBanks(417,hex('#c7cca6'),hex('#618882'));
  return {top,shade:s[0],sun:glow.canvas(),back,low,ridge:ridge.canvas(),far:far.canvas(),near:near.canvas()};
}
function swiftWing(x,y,d,f,size=1,ink='#233332',chest='#d6d496'){
  const high=Math.sin(f),q=rn(high*size*3);
  northLine(x-3*d*size,y,x+d*size,y,ink,size);
  northLine(x-3*d*size,y,x-5*d*size,y+size,ink);
  northLine(x-2*d*size,y,x-5*d*size,y-size,ink);
  northLine(x,y,x+d*size,y-q,ink,size);
  northLine(x+d*size,y-q,x-2*d*size,y-q-size,ink);
  northLine(x,y,x-d*size,y+q,ink);
  northLine(x-d*size,y+q,x-3*d*size,y+q+size,ink);
  northPixel(x+d*size,y-size,2*size,2*size,ink);
  if(size>1){northPixel(x,y+size-1,2*size,size,chest);northPixel(x+d*3*size,y,size,1,'#e1a34d');northPixel(x+d*size+1,y-1,1,1,'#fff9ac');}
}
function swiftSpring(x,y,d,fall,seed,t){
  g.save();
  for(let i=0;i<d;i++){
    const f=i/d,p=hash2(i,seed,18),n=rn(fall*(.63+p*.36));
    for(let a=0;a<n;a+=3){
      const k=a/n,X=x+i+rn(k*k*22+Math.sin(k*6+t+i*.3)*k*2);
      g.globalAlpha=(1-k*k)*(.24+.54*p);
      northPixel(X,y+a,2,3,f<.28?'#9cc9bb':'#c8d6bf');
      if(((t*(33+p*39)+67*p-a+270)%27)<4){
        g.globalAlpha=(1-k)*.85;
        northPixel(X,y+a,1,2,'#eff0cd');
      }
    }
  }
  g.restore();
}
function swiftDistance(ex,eh,w,gy){
  const a=W.north?.aerie;if(!a)return;
  const t=G.calm?0:G.t,dy=gy+rn(eh*.036),eh0=rn(eh*.24);
  g.save();g.fillStyle=murkInk('north.aerie.top',a.shade);g.fillRect(0,0,w,V.h+1);
  function loop(cv,x,y){
    for(let i=-rn((x%cv.width+cv.width)%cv.width);i<w;i+=cv.width)g.drawImage(cv,i,y);
  }
  const offset=t*1.03+ex*.024;
  if(dy>367){
    const high=a.zenith??=swiftZenith();
    for(let v=dy-367;v>0;v-=high.height)loop(high,offset,v-high.height);
  }
  loop(a.top,offset,dy-367);
  const x0=rn(w*.69-ex*.049+7),y0=dy-rn(Math.min(124,gy*.7));
  g.drawImage(a.sun,x0-102,y0-102);
  g.drawImage(a.ridge,rn(-ex*.104),gy+rn(eh*.104)-201);
  loop(a.back,t*2.22+ex*.14,gy-83+rn(eh*.135));
  // При подъёме к почте низ ближней гряды отстаёт от дальней.
  // Между ними продолжается охра дальних облаков, без прямой черты.
  g.fillStyle=murkInk('north.aerie.back','#a7b49c');g.fillRect(0,gy+40+rn(eh*.135),w,V.h+1);
  const x1=rn(-ex*.227);
  g.drawImage(a.far,x1,gy-AERIE.farBase+eh0);
  for(let j=0;j<2;j++){
    const u0=rn((t*(15+j*3)+j*352+ex*.16)%845);
    for(let i=0;i<6-j;i++){
      const x=rn(690-u0+i*13+2*Math.cos(i+t*2)),y=gy-93-j*53+eh0+rn(Math.sin(i*1.8+t*1.3)*5-i*1.4);
      if(x>0&&x<w)swiftWing(x,y,-1,t*9+i,1,'#3f5b5c');
    }
  }
  const lowY=gy-38+rn(eh*.31);
  loop(a.low,ex*.34+t*3.1,lowY);
  // Стая в полёте меняет заливку контекста. Замыкаем небо своей
  // палитрой независимо от того, видна в этом кадре птица или нет.
  const base=lowY+86;
  if(base<=V.h){
    const depth=a.below??=gloomLate(swiftBelow(),'north.aerie.below');
    loop(depth,ex*.34+t*3.1,base);
    if(base+depth.height<=V.h){
      g.fillStyle=murkInk('north.aerie.below','#172f41');g.fillRect(0,base+depth.height,w,V.h+1);
    }
  }
  const X=rn(-ex*.506),Y=gy+rn(eh*.506);
  g.drawImage(a.near,X,Y-AERIE.nearBase);
  for(const [x,y,d,h] of AERIE.springs){
    if(x+X<-45||x+X>w)continue;
    swiftSpring(x+X,Y+y,d,h,x,t);
  }
  swiftRelayLife(a,ex,eh,w,gy,t);
  const late=smooth((G.cam.x-2120)/720);
  if(late>.001){
    g.globalAlpha=late*.48;
    g.fillStyle='#233249';g.fillRect(0,0,w,V.h+1);
  }
  g.restore();
}


async function bakeSunsea(step){
  const w={},l=w.north={id:'isles',seed:6831,lit:'#ffe89b',w:LEVEL_W,r:AERIE.slate,sky:AERIE.blue,live:[],pits:PITS,
    y:Int16Array.from({length:LEVEL_W},(_,i)=>rn(heightAt(i)))};
  l.aerie=swiftSky();await step(.34);
  l.aerie.relay=swiftRelay();
  if(V.h-V.gy>=48)l.aerie.below=swiftBelow();
  if(V.gy>352)l.aerie.zenith=swiftZenith();
  await step(.38);
  const blank=new Buf(1,1).canvas();blank.base=0;
  Object.assign(w,{sky:blank,skyDusk:blank,far:blank,near:blank,hill:blank,mid:blank,fog:blank,dark:blank,dark2:blank});
  const b=new Buf(LEVEL_W,WORLD_UP+132),f=new Buf(LEVEL_W,FRONT_H),at=x=>WORLD_UP-l.y[x];
  l.chime=swiftBellMetal();l.vanes=[];l.fray=[];
  for(const [x,side,k] of AERIE.tackle){
    swiftTackle(l,b,x,at(x),side,k);
  }
  swiftAlcove(l,b,1570,at(1570));
  swiftWreck(l,b,2024,at(2024));
  swiftHearth(l,b,108,at(108));
  swiftBellHouse(l,b,AERIE.west,at(AERIE.west),false);
  swiftBellHouse(l,b,AERIE.east,at(AERIE.east),true);
  swiftTree(l,b,1371,at(1371),428);
  swiftTree(l,b,1821,at(1821),123,true);
  await step(.5);
  for(const [i,[x0,x1]] of swiftEdges().entries())swiftStrata(f,x0,x1,FRONT_UP,i);
  await step(.72);
  for(const x of [19,193,371,566,837,1194,1299,1435,1541,1805,1936,2120,2196,2491,2770,2924]){
    shrub(x,11+x%18,5+x%9,x*41,{r:x===1805?HUE.rust:HUE.pine,berry:x%2===0});
  }
  swiftLoft(l,b);
  perch(b,at);w.back=b.canvas();w.front=f.canvas();await step(.91);
  return w;
}
function swiftBack(X,Y,w,dt,SX,SY){
  northArtBack(X,Y,w);swiftBellDraw(X,Y,w);swiftRigging(W.north,X,Y,w);swiftLife(X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);
}
(function skyIsles(){
  const d=LANDS.isles,t=d.tables;
  t.FORE=[];t.RAVENS=[];t.MISTS=[];t.SHAFTS=[];
  t.AIR=[[0,'#e1e2d9','#98a299','#0d0e0b'],[1250,'#e8e5d6','#a69c88','#0e0d07'],
    [2040,'#f2dfca','#9b8b7c','#161008'],[2900,'#c6d6df','#898e9c','#0c0e18']].map(([x,mul,low,sun])=>({x,mul,low,sun,dark:.56,rain:0}));
  Object.assign(d,{indoor:true,soilDepth:1800,gold:NONE,dust:NONE,build:bakeSunsea,far:swiftDistance,back:swiftBack,hush:()=>1.22,
    rays:[],dusk:()=>1,lays:[[.104,0],[.227,0],[.34,0],[.506,0]]});
  d.nums.surfaceAt=x=>'grass';
  d.nums.WORLD_UP=510;
})();

/* В посёлке сохранились только почтовая клеть и причалы.
   Заклёпки и перехваты приходятся на стык двух брусьев. */
function swiftRivet(b,x,y){
  const r=AERIE.bronze;
  b.ellipse(x,y,2,2,r[0]);b.rect(x-1,y-1,2,2,r[4]);b.set(x,y-1,r[6]);
}
function swiftTimber(b,x,y,h,s,width=8){
  stanchion(b,x,y,y-h,width,s,{r:AERIE.rail});
  const k=rn(width/2);
  for(const z of [y-12,y-h+6]){
    bind(b,x-k-1,z,width+2);b.line(x-k-1,z-1,x+k,z-1,AERIE.rail[1]);
  }
  b.rect(x-k,y-h,width,2,AERIE.rail[5]);b.rect(x-k,y-h+2,width,2,AERIE.rail[1]);
}
// Небольшой резной конец бруса. Первая засечка лежит на самом
// стыке, а под клювом остаётся открытое небо.
function swiftFinial(b,x,y,d,r,edge){
  const at=v=>v.map((q,j)=>j%2?y+q:x+q*d);
  b.poly(at([-4,0,9,-14,14,-15,18,-13,22,-9,22,-6,16,-8,12,-7,4,3,-3,3]),r[0]);
  b.poly(at([-2,0,10,-13,14,-14,18,-12,21,-8,16,-10,11,-9,3,2,-2,2]),r[3]);
  b.path(at([-2,0,10,-13,14,-14,18,-12,20,-10]),edge[6]);
  b.path(at([2,0,11,-10,16,-10]),edge[4]);
  b.path(at([14,-9,10,-7,4,1]),r[1]);
  b.rect(x+14*d-1,y-13,3,3,r[1]);b.set(x+14*d,y-12,AERIE.bronze[6]);
}
// Короткий скат поперёк волокон. Нижняя доска перекрывает
// продольные швы верхней, свет остаётся на торцах и кромке.
function swiftShingles(b,x,y,w,h,r,seed){
  const n=Math.ceil(h/8);
  for(let j=0;j<n;j++){
    const v=y-h+j*8,span=w-5*(n-1-j);
    for(let i=-span;i<=span;i++){
      const k=i+w+8+(j%2)*4,u=k%8;
      const d=Math.min(u,7-u),len=6+Math.min(d,2);
      const c=rn(hash2(k>>3,j,seed)*2)+2;
      b.rect(x+i,v,1,len+2,r[0]);
      b.rect(x+i,v+1,1,len-1,r[u===0?1:u===1?c+1:c]);
      b.set(x+i,v+len,r[u===0?2:c+1]);
      if(u===6)b.rect(x+i,v+3,1,3,r[c-1]);
    }
  }
  for(const d of [-1,1]){
    const a=x+d*(w-5*(n-1));
    b.line(a,y-h,x+w*d,y,r[0],5);
    b.line(a,y-h,x+w*d,y,r[4],3);
    b.line(a,y-h-1,x+w*d,y-1,r[6]);
  }
  joist(b,x-w+5*(n-1)-3,x+w-5*(n-1)+4,y-h-3,5,seed,{r});
}

function swiftCorbel(b,x,y,d,w,r){
  const z=AERIE.bronze;
  const path=[x,y+26,x+6*d,y+17,x+9*d,y+9,x+w*d,y+3];
  b.path(path,r[0],8);b.path(path,r[3],6);b.path(path,r[5],3);
  b.path([x,y+21,x+6*d,y+12,x+11*d,y+7,x+w*d,y+3],r[2],2);
  b.rect(x-7,y,15,7,r[1]);b.rect(x-6,y+1,13,3,r[4]);
  b.rect(x-7,y,15,1,z[4]);swiftRivet(b,x,y+3);
}

function swiftRoof(b,x,y,w,h,top,seed){
  const r=AERIE.rail,q=AERIE.turf,R=rng(seed);
  b.poly([x-w+8,y,x+top,y-h,x+w-8,y],r[2]);
  for(let i=-w+8;i<w-8;i+=5){
    const y0=y-rn(h*(1-Math.abs(i-top)/(w-5-Math.sign(i-top)*top)));
    b.rect(x+i,y0,4,y-y0,r[R.int(2,4)]);
    b.rect(x+i+4,y0,1,y-y0,r[0]);
  }
  const cap=x+top;
  for(const d of [-1,1]){
    const end=x+w*d;
    brace(b,cap,y-h+7,end-d*9,y+6,5,seed+d,{r});
    brace(b,cap-d*6,y-h-5,end,y+2,9,seed-d*12,{r});
    b.line(cap,y-h-5,end,y-2,r[6],2);
    b.line(cap,y-h+2,end,y+5,r[1],1);
    const distance=Math.abs(end-cap);
    for(let i=0;i<distance;i++){
      const X=cap+i*d,Y=y-h+rn(i/distance*h)-5;
      const H=rn(5*vnoise(X/6,2,seed));
      b.rect(X,Y-H,1,H+2,q[3]);b.rect(X,Y-H,1,1,q[R.int(4,6)]);
      if(R()<.25)b.set(X,Y-H-1,q[5]);
    }
    b.rect(end-3,y-2,7,5,r[2]);b.rect(end-3,y-4,7,2,r[4]);
    swiftRivet(b,end,y-1);
  }
  // Дальний скат виден слева от конька. Под ним вставлены
  // короткие стропила и резной пояс из окрашенных досок.
  for(const d of [-1,1]){
    const end=x+w*d;
    const rise=y-h;
    for(let i=0;i<Math.abs(end-cap);i++){
      const t=i/Math.abs(end-cap),u=cap+i*d;
      const v=rise+rn(h*t)-9;
      const c=i%8;
      b.rect(u,v-7,1,9,AERIE.blue[c===0?0:c===1?4:c===7?1:3]);
      b.set(u,v-7,AERIE.turf[c<2?3:5]);
      b.rect(u,v-1,1,3,r[1]);
    }
    brace(b,cap,rise-10,end,y-8,5,seed+20+d,{r});
    brace(b,cap+d*6,rise+7,cap+d*4,y,4,seed+d,{r});
    brace(b,cap+d*33,y-1,cap+d*11,rise+12,4,seed+d,{r,k:-1});
    joist(b,end-4,end+5,y-7,9,seed+d,{r});
    b.line(end-d*3,y-7,end-d*3,y+1,AERIE.bronze[5]);
  }
  joist(b,x-w-1,x+w+2,y,7,seed,{r});b.rect(x-w-2,y,2*w+4,1,r[6]);
  b.rect(x-w-2,y+7,2*w+4,2,r[0]);
  for(const d of [-1,1]){
    swiftFinial(b,cap,y-h-14,d,r,AERIE.bronze);
    swiftRivet(b,x+d*(w-8),y+3);
  }
  b.ellipse(cap,y-h-13,5,5,r[0]);b.ellipse(cap,y-h-13,4,4,AERIE.bronze[4]);
  swiftRivet(b,cap,y-h-13);
}
function swiftLantern(l,b,x,y,u=24){
  const r=AERIE.rail,br=AERIE.bronze,s=AERIE.blue;
  b.line(x,y-u,x,y-5,r[0],2);b.line(x+1,y-u,x+1,y-4,br[3]);
  b.ellipse(x,y-5,3,3,s[1]);b.ellipse(x,y-5,2,2,br[4]);
  b.rect(x-5,y-3,11,15,r[0]);
  b.rect(x-4,y-2,9,12,br[4]);b.rect(x-3,y,7,10,br[2]);b.rect(x-2,y+2,5,7,br[3]);
  for(const d of [-1,1]){
    b.rect(x+d*3,y+1,1,7,br[5]);b.rect(x+d*3,y+2,1,2,br[7]);
    b.rect(x+d*4-1,y+4,3,2,r[2]);b.rect(x+d*4-1,y+4,3,1,br[4]);
  }
  b.rect(x-2,y+9,5,1,br[5]);b.set(x,y+9,r[0]);
  b.path([x-6,y-2,x,y-7,x+6,y-2],s[0],3);
  b.path([x-6,y-3,x,y-8,x+6,y-3],br[4]);
  for(const i of [-2,10]){
    b.rect(x-6,y+i,13,2,r[2]);b.rect(x-5,y+i,11,1,br[3]);
  }
  l.live.push({x,y:y+4-WORLD_UP,kind:'skylamp',phase:l.live.filter(q=>q.kind==='skylamp').length/14,r:39,color:'#ffbe4b',a:.86});
}
function swiftHearth(l,b,x,y){
  const r=AERIE.rail,q=AERIE.blue,z=AERIE.bronze,roof=y-102,base=y-60,seed=300;
  // Под клетью — сухая ниша для сумок торговца и весеннего костра.
  for(const d of [1,-1]){
    const X=x+d*37;
    brace(b,X,y-36,X-d*19,base+1,6,seed+d,{r});
    swiftTimber(b,X,y+2,69,seed+d,9);
    swiftStone(b,X-7,y-7,16,12,965+d);
    swiftCorbel(b,X,base+4,d,20,r);
    swiftRivet(b,X,y-36);
    swiftStone(b,X-10,y-8,21,10,488+d);
    b.rect(X-11,y-11,23,4,AERIE.slate[2]);b.rect(X-11,y-12,23,2,AERIE.slate[5]);
  }
  for(let i=0;i<7;i++){
    const Y=base-5-i*6;
    joist(b,x-53,x+54,Y,6,seed+i,{r});
    for(const d of [1,-1]){
      const X=x+49*d;
      b.ellipse(X,Y+2,3.8,3.6,r[2]);b.ellipse(X,Y+2,2.5,2.3,r[5]);b.set(X,Y+1,r[1]);
    }
  }
  // Небольшие гнёзда в тёмных проёмах. Один стриж беспрестанно косится вниз.
  for(let j=0;j<4;j++){
    const u=x-35+j*23,v=base-19;
    b.rect(u-8,v-10,17,17,r[1]);
    b.rect(u-7,v-9,15,15,r[0]);
    b.ellipse(u,v,8,7,r[0]);
    for(let i=-8;i<9;i++){
      const k=rn(3-Math.abs(i)*.56);
      b.rect(u+i,v+2-k,1,k+3,r[3+(i*i%3)]);
      b.set(u+i,v+1-k,z[3]);
    }
    b.rect(u-10,v+6,22,3,r[5]);b.rect(u-10,v+9,22,2,r[1]);b.rect(u-10,v+6,22,1,z[4]);
    if(j===0||j===3){
      b.ellipse(u,v-3,5,5,q[2]);b.ellipse(u,v-1,3,3,q[6]);b.set(u+3,v-5,z[7]);b.set(u-2,v-5,z[7]);b.rect(u,v-4,2,2,z[4]);
    }
  }
  joist(b,x-61,x+62,base-3,8,89,{r});
  for(const d of [1,-1])swiftRivet(b,x+d*37,base+1);
  // Широкая кровля почтовой клети ниже острого щипца на верхнем причале.
  // Между синими скатами выступает отдельный фронтон над гнёздами.
  swiftShingles(b,x,roof-4,69,32,q,77);
  joist(b,x-68,x+69,roof-1,8,734,{r});
  for(const d of [-1,1]){
    const u=x+54*d;
    swiftFinial(b,u,roof-37,d,r,z);
    swiftRivet(b,u,roof-37);
    brace(b,x+49*d,roof+16,x+62*d,roof+3,4,392+d,{r});
    swiftRivet(b,x+49*d,roof+3);
  }
  const ridge=x-5;
  for(let i=-38;i<=38;i++){
    const v=roof-44+Math.abs(i),k=(40+i)%6;
    b.rect(ridge+i,v,1,roof-v,r[k===0?1:k===1?4:3]);
  }
  for(const d of [-1,1]){
    brace(b,ridge-5*d,roof-49,ridge+42*d,roof,7,571+d,{r});
    b.line(ridge-5*d,roof-53,ridge+42*d,roof-4,z[5]);
    brace(b,ridge+12*d,roof-24,ridge+28*d,roof-1,4,591+d,{r});
    swiftRivet(b,ridge+40*d,roof-2);
  }
  b.ellipse(ridge,roof-44,5,5,r[1]);b.ellipse(ridge,roof-44,4,4,q[5]);
  swiftRivet(b,ridge,roof-44);
  joist(b,ridge-39,ridge+40,roof-2,7,716,{r});
  for(const i of [-49,-27,-4,19,42])swiftRivet(b,x+i,base);

  // Срезанное слуховое окно под медным почтовым рожком.
  b.ellipse(x-5,roof-12,13,13,r[0]);b.ellipse(x-5,roof-12,11,11,q[3]);
  b.ellipse(x-5,roof-12,9,9,q[1]);
  for(const d of [-1,1]){
    b.line(x-5+11*d,roof-15,x-5+d*23,roof-10,q[4],3);
    b.line(x-5+11*d,roof-14,x-5+d*23,roof-9,q[6]);
  }
  // Медная труба, тонкий блик на раструбе.
  const X=x-5,Y=roof-11;
  b.ellipse(X,Y,9,9,r[0]);b.ellipse(X,Y,7,7,z[4]);b.ellipse(X,Y,5,5,r[3]);
  b.line(X-4,Y-6,X+10,Y-6,z[6],2);b.poly([X+8,Y-6,X+14,Y-10,X+14,Y-2],z[4]);
  b.rect(X+13,Y-10,2,9,z[6]);b.path([X-5,Y+2,X-2,Y+5,X+2,Y+5],z[6]);
  b.rect(X-5,Y-4,10,6,q[1]);
  // На левом свесе ветер треплет обрывок полотна.
  l.vanes.push([x-62,roof+1-WORLD_UP,-1,23,1]);swiftRivet(b,x-63,roof+3);
  b.rect(x+58,roof+4,8,4,r[1]);b.rect(x+58,roof+4,8,1,r[5]);
  swiftLantern(l,b,x+63,roof+21,15);
  swiftRivet(b,x+63,roof+5);
}
function swiftBellHouse(l,b,x,y,east){
  const r=AERIE.rail,br=AERIE.bronze,sl=AERIE.slate,q=east?AERIE.silk:AERIE.blue;
  const cap=y-98,a=east?31:37;
  for(const d of [-1,1]){
    const X=x+d*a,s=x+23*d;
    // Наружная наклонная нога входит в общий каменный башмак.
    // Внутреннюю грань столба оставляем свободной для чаши.
    const heel=X+14*d;
    brace(b,heel,y-9,X,cap+12,7,231+d,{r,k:-1});
    brace(b,X,cap+55,heel-d*3,y-21,4,451+d,{r});
    swiftStone(b,heel-10,y-10,21,14,753+d);
    for(let i=0;i<2;i++)swiftStone(b,X-11+i,y-10-i*7,23-i*2,9,38+i+d);
    b.rect(X-10,y-19,21,3,sl[2]);b.rect(X-10,y-20,21,2,sl[5]);
    brace(b,X,cap+29,X-d*20,cap+7,5,s,{r});
    swiftTimber(b,X,y-19,83,s,10);
    swiftCorbel(b,X,cap+6,d,east?14:21,r);
    for(const h of [25,54]){
      b.rect(X-6,y-h,13,4,br[1]);b.rect(X-6,y-h,13,1,br[5]);
    }
    b.rect(X-3,y-51,7,24,q[1]);b.rect(X-2,y-50,5,22,q[3]);rune9(b,X-1,y-46,east?2:6,br[5]);
    for(const o of [-2,3])b.rect(X+o,y-51,1,24,q[5]);
    b.rect(X-4,y-29,9,1,br[5]);swiftRivet(b,X,cap+29);
  }
  if(east){
    swiftRoof(b,x,cap,a+16,31,3,214);
    // Расправленные крылья на красном фронтоне.
    for(const d of [-1,1]){
      b.poly([x,cap-10,x+d*10,cap-17,x+d*23,cap-10,x+d*11,cap-9,x,cap-4],q[2]);
      b.path([x,cap-9,x+d*10,cap-16,x+d*23,cap-10],br[5],2);
      b.line(x+d*5,cap-8,x+d*13,cap-12,br[3]);
    }
    b.ellipse(x,cap-13,7,7,r[0]);b.ellipse(x,cap-13,6,6,q[4]);rune9(b,x-1,cap-16,2,br[7]);
  }else{
    // На западной звоннице сквозной ярус с короткими
    // раскосами под широкой крышей из синей дранки.
    for(const d of [-1,1]){
      const u=x+30*d;
      stanchion(b,u,cap+1,cap-19,7,u,{r});
      brace(b,u,cap-1,x+13*d,cap-18,5,413+d,{r});
      bind(b,u-4,cap-14,9);
    }
    stanchion(b,x,cap+1,cap-19,7,522,{r});
    joist(b,x-55,x+56,cap-22,7,775,{r});
    swiftShingles(b,x,cap-22,56,22,q,640);
    for(const d of [-1,1]){
      swiftFinial(b,x+39*d,cap-45,d,r,br);
      swiftRivet(b,x+39*d,cap-45);
    }
    b.ellipse(x,cap-10,8,8,br[1]);b.ellipse(x,cap-10,6,6,q[3]);
    rune9(b,x-1,cap-13,6,br[6]);
    joist(b,x-60,x+61,cap,9,x,{r});b.rect(x-61,cap,122,1,r[6]);
    for(const d of [-1,1]){
      const u=x+d*57;bind(b,u-4,cap,8);swiftRivet(b,u,cap+4);
    }
    for(const d of [1,-1]){
      const u=x+37*d;b.rect(u-6,cap-6,13,4,r[1]);b.rect(u-6,cap-6,13,1,r[5]);
      bind(b,u-6,cap+1,13);swiftRivet(b,u,cap+5);
      swiftRivet(b,u-5*d,cap+1);
    }
    for(let i=0;i<5;i++)rune9(b,x-21+10*i,cap+1,i+1,br[5]);
  }
  for(const d of [1,-1]){
    // Серьга сидит на раскосе. Под ним виден шнур, у чаши остаётся ход.
    const u=x+d*(a-10),base=cap+18;
    b.line(u,base,u,base+9,r[1],2);swiftRivet(b,u,base);
    b.rect(u-2,base+8,5,3,br[3]);b.rect(u-3,base+11,7,2,br[5]);
    b.line(u,base+13,u,base+16,br[2]);b.set(u,base+16,br[6]);
    if(east&&d===1)swiftLantern(l,b,x+d*(a+13),cap+27,23);
  }
  b.rect(x-8,cap+5,17,5,r[1]);b.rect(x-6,cap+5,13,3,br[4]);
  swiftRivet(b,x,cap+6);
}
function swiftBellMetal(){
  const b=new Buf(41,36),m=AERIE.bronze,q=AERIE.blue;
  for(let j=0;j<26;j++){
    const s=rn(6+3*Math.sin(smooth(j/8)*1.57)+4.6*smooth((j-12)/13)),h=6+j;
    for(let i=-s;i<=s;i++){
      const t=i/s;
      let v=t<-.88?0:t<-.6?2:t<-.25?4:t<0?6:t<.3?5:t<.65?3:t<.86?2:1;
      if(j<5)v+=1;
      if(j===6||j===20)v-=2;
      if(j===5||j===21||j===24)v+=1;
      if(j>6&&j<21&&Math.abs(i)>3&&hash2(i,j,53)<.11)v--;
      b.set(i+20,h,m[clamp(v,0,7)]);
    }
  }
  b.ellipse(20,5,5,5,m[1]);b.ellipse(20,5,3,3,m[5]);b.ellipse(20,4,2,2,m[2]);
  b.rect(15,6,11,3,m[4]);b.rect(15,8,11,1,m[7]);
  b.ellipse(20,31,15,3,m[0]);b.ellipse(20,31,13,1.3,m[3]);
  b.rect(6,29,29,2,m[4]);b.rect(9,29,14,1,m[7]);
  b.ellipse(20,20,6,6,m[3]);b.ellipse(20,20,5,5,q[2]);rune9(b,19,17,4,m[6]);
  b.outline(INK);return b.canvas();
}


function swiftBellDraw(X,Y,w){
  const s=northR();
  if(!s)return;
  for(const u of [AERIE.west,AERIE.east]){
    const x=X(u),east=u===AERIE.east;
    if(x<-98||x>w+98)continue;
    // У восточной стойки пролёт уже. Когда стих звон, отблеск пера
    // на западном берегу не должен вновь раскачивать тяжёлую чашу.
    const y=Y(ground(u))-89,calling=(east?s.eastT:s.westT)||0;
    const wind=G.calm?0:.034*Math.sin(G.t*2.7+vnoise(u,1,6));
    const strength=smooth(calling/2),phase=calling*10;
    const phi=Math.sin(phase)*(east?.225:.36)*strength+wind;
    const lag=.067*Math.cos(phase)*strength*smooth((AERIE.toll-calling)*8)+wind*.47;
    const live=east?G.taken.skyCall:northTaleDone('isles');
    g.save();g.translate(x,y);g.rotate(phi);
    northLine(-2,-1,-1,6,'#442e22',2);northLine(1,-1,1,7,'#be9154',2);
    g.drawImage(W.north.chime,-20,4);
    if(live){
      northPixel(-1,21,2,6,'#fff2a1');
      northPixel(-2,24,5,1,'#ffec8c');
      glowAt(g,0,24,26,'255,197,75',.4);
    }
    // Шнур привязан к ободу. Свободный конец следует за ним с запозданием.
    g.translate(east?0:-11,east?37:33);g.rotate(lag-phi);
    if(east){
      northLine(0,0,5,21,'#492d20',2);northLine(1,0,6,21,'#e1ba64');
      northLine(4,21,8,27,'#953d2b',3);northLine(5,23,8,27,'#e6ad58');
    }else{
      northLine(0,0,-4,8,'#382318',2);northLine(-4,8,-4,23,'#b49561',2);
      northLine(-6,22,-3,22,'#602219',3);
    }
    g.restore();
  }
}

function swiftTackle(l,b,x,y,side,kind=0){
  const r=AERIE.rail,i=AERIE.slate,br=AERIE.bronze;
  const h=kind===2?78:kind===1?52:32,Y=y-h,u=x+side*(kind?19:8);
  swiftTimber(b,x,y+1,h,x,kind?7:5);
  if(kind){
    brace(b,x,Y+20,u,Y+1,4,386,{r});
    joist(b,Math.min(x-5,u-7),Math.max(u+7,x+5),Y+2,5,938,{r});
    b.ellipse(u,Y+4,6,6,r[0]);b.ellipse(u,Y+4,5,5,i[4]);b.ellipse(u,Y+4,4,4,r[3]);swiftRivet(b,u,Y+4);
    const v=kind===2?Y+55:y-9;
    b.line(u+5*side,Y+3,u+5*side,v,r[2],2);b.line(u+5*side+1,Y+3,u+5*side+1,v,br[4]);
    b.line(x,Y+26,u-3*side,Y+6,br[3]);swiftRivet(b,x,Y+5);
    if(kind===2){
      const U=u+5*side;
      b.rect(U-2,v,5,7,i[2]);b.rect(U-1,v,1,7,i[5]);b.path([U,v+6,U+4,v+9,U+4,v+13,U,v+16,U-5,v+14,U-6,v+11],i[2],3);
      b.path([U+1,v+6,U+5,v+9,U+5,v+13,U,v+16,U-4,v+14],i[5]);
    }else{
      b.rect(u+5*side-3,v-6,7,5,r[4]);bind(b,u+5*side-4,v-7,9);
    }
    l.vanes.push([x,Y+9-WORLD_UP,side,kind===1?24:31,kind]);
  }
  // Верёвка висит на оставшемся башмаке, конец давно ушёл под остров.
  if(!kind){
    const U=u+13*side;
    b.noodle(x,Y+7,U,Y+8,U,y+9,1.3,1.2,r[1]);b.noodle(x,Y+6,U+1,Y+8,U+1,y+9,.7,.7,br[4]);
    l.fray.push([U,y-WORLD_UP+9,side]);
    b.rect(x-3,Y-1,8,2,r[3]);swiftRivet(b,x,Y+7);
  }
  swiftStone(b,x-6,y-5,14,9,38+x);
}
function swiftWreck(l,b,x,y){
  const r=AERIE.rail,i=AERIE.slate,z=AERIE.bronze,S=907;
  // Порыв порвал снасти. Одна уцелевшая оттяжка держит обломок реи.
  const X=x-33,Y=y-111;
  b.noodle(x-79,y-36,X-38,y-52,X,Y+8,1,1,r[2]);
  b.noodle(x+77,y-37,x+34,y-63,X,Y+11,1,1,r[3]);
  b.noodle(x+76,y-37,x+34,y-64,X+1,Y+11,.5,.5,z[3]);
  brace(b,x-9,y-7,X,Y,7,S,{r});
  brace(b,X-13,Y+17,x+51,Y+2,5,S+5,{r});
  // Парус держится на кольцах вдоль наклонной реи. Левое полотнище
  // сорвано ниже, правое оборвано у троса, на котором висит клетка.
  for(let n=0;n<=76;n++){
    const u=X-12+n,t=Y+17-rn((n+1)*15/97),k=n%13;
    if(n%12===5){
      b.rect(u-1,t-3,3,8,r[1]);b.rect(u,t-3,1,8,z[5]);
    }
    const q=(n/13|0)%2?AERIE.silk:AERIE.flint;
    if(n===23||n===48||n===55||n===69)continue;
    const h=rn([26,38,31,43,35,19,9,16,6,24,17,28,21][n/6|0]+6*vnoise(n*.3,0,5));
    for(let j=3;j<h;j++){
      const ofs=rn(Math.sin(j/45*Math.PI)*4),a=(k+rn(j*.1))%13;
      const shade=a<3?2:a<5?3:a<9?5:4;
      b.set(u+ofs,t+j,q[j===3||j===h-1?2:shade-Number(j<9)+Number(j===6)]);
    }
  }
  // Передний край реи остаётся непрерывным, даже где вырвана ткань.
  b.line(X-12,Y+15,x+51,Y,r[5]);
  bind(b,X-1,Y+12,9);bind(b,X+3,Y+24,9);swiftRivet(b,x+48,Y+3);
  b.line(AERIE.catch,Y+6,AERIE.catch,y-53,r[0],2);b.line(AERIE.catch,Y+6,AERIE.catch,y-54,z[4]);
  b.ellipse(AERIE.catch,Y+6,3,3,r[1]);swiftRivet(b,AERIE.catch,Y+6);
  for(const a of [-70,59]){
    const u=x+a;
    brace(b,u,y,u+15,y-47,5,S+a,{r});
    b.poly([u+8,y-42,u+18,y-56,u+20,y-54,u+16,y-40],i[4]);
  }
  const boat=drakkar(b,x,y+4,r.map(c=>mix(c,AERIE.blue[2],.24)),{L:83,H:26,s:.66,dir:1,up:47,planks:5,seed:155,eye:z[5],skip:(i,h)=>i<-31&&i>-42&&h>8+hash2(i,1,18)*17});
  swiftRivet(b,x-79,y-36);
  for(const [j,n] of [-.69,-.39,.46,.74].entries()){
    const [X,Y]=boat.at(n);
    wallShield(b,rn(X),rn(Y+3),10,j%2?PAINT.red:PAINT.blue,PAINT.black,j);
  }
  for(const d of [1,-1])swiftStone(b,x+d*64-10,y-9,24,16,302+d);
  // Флаг на вершине мачты не сливается с верхней кромкой паруса.
  brace(b,X,Y+4,X-4,Y-19,5,S+48,{r});
  bind(b,X-6,Y-19,6);
  l.vanes.push([X-4,Y-WORLD_UP-17,1,39,2]);
}
function swiftAlcove(l,b,x,y){
  const r=AERIE.slate,m=AERIE.turf,R=rng(411);
  const a=44;
  // Второй ряд кладки уходит вглубь проёма. Нижний свод
  // подрезан по окружности, свет виден над колпаком фонаря.
  for(let i=-63;i<=63;i++){
    const v=y-58-rn(Math.sqrt(63**2-i*i));
    const t=y-55-rn(Math.sqrt(Math.max(0,29**2-i*i)));
    b.rect(x+i,v,1,t-v,r[Math.abs(i)>55?2:1]);
    b.set(x+i,v,r[6]);b.rect(x+i,v+1,1,2,r[4]);
    b.rect(x+i,t-2,1,2,r[0]);
    if(Math.abs(i)<29)b.set(x+i,t-3,r[3]);
  }
  for(const d of [-1,1]){
    const u=x+d*a,s=d>0?4:5;
    // Боковой контрфорс шире у земли, чем у начала дуги.
    // Хвостовик левой пяты врублен в торец скалы.
    if(d===-1){
      b.poly([u-23,y-5,u+6,y-5,u+6,y+20,u-5,y+20,u-16,y+11],r[1]);
      b.poly([u-18,y-5,u+3,y-5,u+1,y+17,u-4,y+17,u-13,y+9],r[3]);
      b.line(u-21,y-4,u-12,y+10,r[5],2);
      b.rect(u-10,y+3,10,5,r[2]);
    }
    b.rect(u-15,y-58,31,60,r[1]);
    for(let i=0;i<5;i++){
      const v=y-i*11,w=22-i*2;
      swiftStone(b,u+12*d-(w>>1),v-10,w,12,651+i,d<0?r:AERIE.flint);
      b.rect(u+12*d-(w>>1),v-10,w,1,r[5]);
    }
    b.rect(u-14*d,y-56,2,55,r[3]);
    for(const h of [6,12,55]){
      const w=h===6?45:39;
      b.rect(u+4*d-(w>>1),y-h,w,6,r[1]);
      b.rect(u+4*d-(w>>1),y-h+1,w,3,r[4]);
      b.rect(u+4*d-(w>>1),y-h,w,1,r[6]);
    }
    // Сквозь сколы облицовки видна тёмная кладка от пяты до капители.
    b.rect(u-8,y-58,17,59,r[1]);
    for(let i=0;i<5;i++){
      const u1=u+R.int(-1,1);
      const t=y+1-i*12;
      swiftStone(b,u1-9,t-11,19,12,477+i+d);
      b.rect(u1-9,t-10,18,1,r[4]);b.rect(u1-10,t+1,20,1,r[1]);
      if(i===2||i===3)rune9(b,u1-1,t-7,s-i,HUE.carve[6]);
    }
    for(const i of [1,5,53]){
      b.rect(u-12,y-i-4,25,5,r[1]);b.rect(u-12,y-i-4,25,1,r[6]);
      b.rect(u-12,y-i-3,25,2,r[4]);
    }
    b.rect(u-10,y-63,21,5,r[3]);b.rect(u-11,y-64,23,2,r[5]);
  }
  for(let i=0;i<12;i++){
    const p=(t,r)=>[x+rn(Math.cos(t)*r),y-58-rn(Math.sin(t)*r)];
    const s=i/12*Math.PI,t=(i+1)/12*Math.PI;
    const h=R.int(54,58),mid=(s+t)/2;
    b.poly([...p(s,h),...p(t,h),...p(t,33),...p(s,33)],r[i%3===0?4:3]);
    b.poly([...p(s,h-3),...p(t,h-3),...p(t,42),...p(s,42)],r[3+i%3]);
    b.line(...p(s,40),...p(t,40),r[1],2);
    b.line(...p(s,38),...p(t,38),r[5]);
    b.line(...p(s,62),...p(s,h+1),r[0],2);
    b.line(...p(s,h+4),...p(t,h+4),r[5],2);
    if(i===1||i===3||i===8||i===10){
      const [a,v]=p(mid,48);
      b.ellipse(a,v,5,5,r[1]);b.ellipse(a,v,4,4,AERIE.blue[2]);
      rune9(b,a-1,v-3,i,AERIE.bronze[5]);
    }
    b.line(...p(s,h),...p(s,32),r[1]);b.line(...p(t,h),...p(s,h),r[5],2);
    b.line(...p(t,32),...p(s,32),r[1],3);
    b.line(...p(t,34),...p(s,34),r[4]);
    if(i>9||i<5)swiftVine(b,...p(t,h+2),R.int(11,28),61+i,m);
  }
  const z=AERIE.bronze;
  b.poly([x-9,y-117,x+9,y-117,x+6,y-85,x-6,y-85],r[1]);
  b.poly([x-7,y-116,x+7,y-116,x+4,y-87,x-4,y-87],r[4]);
  b.line(x-6,y-116,x+6,y-116,r[6]);rune9(b,x,y-108,5,z[5]);
  // У замка отёсанный шестигранник, полка и загнутые
  // бронзовые крылья. Ушко фонаря остаётся на нижнем клине.
  for(const d of [-1,1]){
    b.path([x,y-121,x+d*13,y-127,x+d*18,y-136,x+d*26,y-136,x+d*32,y-132],r[0],7);
    b.path([x,y-121,x+d*13,y-127,x+d*18,y-136,x+d*26,y-136,x+d*32,y-132],z[3],4);
    b.path([x,y-123,x+d*13,y-129,x+d*18,y-138,x+d*26,y-138,x+d*32,y-134],z[6]);
    b.line(x+d*20,y-133,x+d*14,y-119,r[2],4);
  }
  b.poly([x-13,y-121,x,y-135,x+13,y-121,x+9,y-99,x,y-92,x-9,y-99],r[1]);
  b.poly([x-11,y-120,x,y-132,x+11,y-120,x+7,y-100,x,y-95,x-7,y-100],r[4]);
  b.poly([x-9,y-119,x,y-128,x+9,y-119,x,y-100],AERIE.blue[1]);
  b.path([x-8,y-119,x,y-127,x+8,y-119,x,y-102,x-8,y-119],z[4]);
  rune9(b,x-1,y-119,5,z[6]);
  b.line(x-6,y-78,x,y-85,r[2]);b.line(x+6,y-78,x,y-85,r[2]);
  swiftLantern(l,b,x,y-67,18);
}
function swiftRigging(l,X,Y,w){
  const t=G.calm?0:G.t;
  for(const [x,y,d] of l.fray){
    const u=X(x),v=Y(y);if(u<-32||u>w+32)continue;
    // Над узким разрывом порыв доходит до второго конца чуть позже.
    // Перекладины не перехлёстываются даже на обратном ходе.
    const pair=l.fray.find(([p,,side])=>side===-d&&d*(p-x)>0&&d*(p-x)<35);
    const lean=pair?.7:1.35,phase=pair?(x+pair[0])*.5+.14*d:x;
    let a=u,k=v;
    for(let i=1;i<=5;i++){
      const U=rn(u+d*i*lean+Math.sin(t*1.78+i*.34+phase)*i*.7),V=v+i*7;
      northLine(a,k,U,V,'#2e2018',2);northLine(a+1,k,U+1,V,'#a08652');
      if(i===3||i===5){
        northLine(U-4,V,U+5,V-(x%4),'#201d1b',4);
        northLine(U-4,V,U+5,V-(x%4),'#815637',2);
        northPixel(U,V,2,2,'#d7ad60');
      }
      a=U;k=V;
    }
  }
  for(const [x,y,d,len,q] of l.vanes){
    const u=X(x),v=Y(y);if(u<-52||u>w+52)continue;
    const r=(q===1?AERIE.blue:AERIE.silk).map(css);
    for(let i=0;i<len;i++){
      const p=i/len,z=rn(v+4*p+Math.sin(t*6-i*.26+x)*p*3+Math.sin(t*3-i*.2)*1.3);
      const h=rn((1-p*.62)*7)-(i>=len-5?2:0);
      northPixel(u+d*i,z,1,h,r[2+(i%11>3)]);
      northPixel(u+d*i,z,1,1,r[i<2?6:5]);northPixel(u+d*i,z+h,1,1,r[1]);
      if(i<11||i%11<5)northPixel(u+d*i,z+2,1,1,r[6]);
    }
  }
}
