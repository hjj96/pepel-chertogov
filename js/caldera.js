'use strict';
/* Дорога над расплавом. Гора одна. Сначала виден левый её склон,
   через проёмы литейной — кратер, у чертога мы уже внутри него.
   Небо, склон, каменоломни и старый водовод сдвигаются по-разному. */
const SMELT={
  sword:297,racks:[1673,2880],throat:2238,loft:112,tender:1564,drum:1663,stand:58,
  basalt:ramp('#0d0e17 #18161e #26232a #393338 #514441 #695654 #926f5c #b79271'),
  cold:ramp('#0d1420 #141e29 #1f303a #30424c #48616a #687d81 #8fa6ac #c3d6d5'),
  frost:ramp('#122432 #193944 #24536a #3c7f98 #6faabe #97d8e6 #c7f5fa #fffeed'),
  soot:ramp('#130f13 #1e161b #2b2023 #442b28 #653528 #88422a #b96639 #db8b46'),
  seam:ramp('#1c1015 #401c1a #752318 #b03611 #e05612 #ff9026 #fed467 #fff1ad'),
  ash:ramp('#16151d #25212a #352832 #473039 #653c3c #8b5147 #ad6651 #df8466'),
  plate:ramp('#13141b #212228 #30313b #484750 #5e5e62 #837b70 #b4a091 #ebc496'),
  bronze:ramp('#26131a #411f1c #5a3322 #814324 #a56333 #d38944 #f4b65d #ffd58a')
};
function slagGradient(x,y,B){
  const n=smooth((x-68)/305),k=smooth((x-406)/204),far=smooth((x-752)/211);
  const a=t=>mix(mix(B[0][t],B[1][t],n),mix(B[2][t],B[3][t],far),k);
  const t=clamp((y-162)/33,0,6.99),i=t|0;
  return mix(a(i),a(i+1),t%1);
}
function slagSky(){
  const C=[
    ramp('#191928 #252639 #34384a #495669 #627484 #889097 #caa880 #e0b48d'),
    ramp('#231721 #352127 #523033 #683734 #a05139 #df7739 #f8a653 #f9b359'),
    ramp('#1a1424 #2c1723 #431d23 #682822 #92381f #d15c25 #ea8638 #f59950'),
    ramp('#191219 #28161e #351920 #491c20 #632125 #8c3022 #b04a23 #cf722c')
  ],coal=hex('#2b1924'),fire=hex('#ffd16a'),night=hex('#070b16'),brim=hex('#64434a');
  // Небо тянется до верхней кромки экрана. Даже над самой высокой
  // трубой угольные гряды продолжают рисунок нижнего слоя.
  function paint(height,off){
    const b=new Buf(1460,height);
    for(let x=0;x<b.w;x++){
      const strip=Array.from({length:off?1:82},(_,j)=>slagGradient(x,151+3*j,C));
      for(let y=off;y<Math.min(440,off+height);y++){
        const n=vnoise(x/103,y/12,489),d=vnoise((x-y*.51)/39,y/6.2,314);
        const clouds=.65*n+.35*d+.13*vnoise(x/15,y/2,395);
        const j=clamp(rn((y-151+3*d)/3),0,strip.length-1);
        let c=strip[j];
        if(clouds>.55&&y<355)c=mix(c,coal,clouds>.75?.39:clouds>.62?.29:.12);
        if(y<168){
          const drift=vnoise(x/97-y*.01,y/37,553)*.37+clouds*.77;
          const amber=.06+.07*smooth(x/326);
          if(drift>.74)c=mix(c,brim,(drift>.81?amber:amber*.48)*smooth((168-y)/117));
          c=mix(c,night,.72*smooth((27-y)/309));
        }
        if(x>273&&x<940&&y>191){
          const h=Math.max(0,1-Math.hypot((x-520)/263,(y-295)/105));
          c=mix(c,fire,(.46-.18*d)*h*h);
        }
        b.set(x,y-off,c);
      }
      if(!off)b.rect(x,440,1,b.h-440,strip[81]);
    }
    return b;
  }
  const b=paint(602,0);
  const R=rng(8359);
  for(let i=0;i<54;i++){
    const x=R.int(162,842),y=R.int(212,312),len=R.int(9,65);
    const c=b.d[y*b.w+x];
    b.path([x,y,x+len*.31,y,x+len*.41,y-2,x+len*.65,y-2,x+len*.71,y-1,x+len,y-1],mix(c,i%5?coal:fire,.13));
  }
  const cv=b.canvas();
  let rim;
  cv.rim=height=>{
    if(!rim||rim.height<height){
      const size=Math.ceil((height+54)/128)*128;
      rim=paint(size,-size).canvas();
    }
    return rim;
  };
  return cv;
}
// Пепел клубится у жерла и вытягивается к западному перевалу.
// Отсчёт высоты и света один над кратером и высоко в небе.
function slagAsh(b){
  const n=168,x0=110,q=new Buf(782,n+255),stone=ramp('#241a27 #301e2a #3c2129 #51292b #69322b #8e402b #ad5131 #d2703d');
  for(let j=0;j<388;j++){
    const y=246-j,life=1-smooth((j-246)/142);
    const a=797-j*(.35+.00255*j)+Math.sin(j*.089)*3+Math.sin(j*.033)*8;
    const w=(12+j*.37+10*Math.sin(j/9))*life;
    const v=(z,u)=>vnoise(z/21,u/14,701)*.53+vnoise(z/33,u/38,348)*.47;
    for(let x=rn(a-w*1.72);x<=a+w*1.72;x++){
      const dx=(x-a)/w,e=v(x,y),z=vnoise(x/6,y/5,438);
      const d=1-Math.abs(dx)+.94*(e-.51)+.22*(z-.5);
      if(d<.02)continue;
      const t=1-smooth(j/106);
      const k=clamp(rn(t*4.4+.24+(d<.18?.67:0)+(e-.36)*2.1+(e>.6&&z>.61?.65:0)),0,7);
      const tone=mix(stone[k],hex('#100f1b'),.57*smooth((j-151)/227));
      q.set(x-x0,y+n,tone);
    }
  }
  b.blit(q,x0,-n);
  const rim=new Buf(q.w,n);
  rim.d.set(q.d.subarray(0,q.w*n));
  const cv=rim.canvas();cv.x=x0;
  return cv;
}
function slagSummit(b,x,y,w,h,top,s,c,hot=false){
  const R=rng(s),p=[];
  const profile=u=>{
    const f=Math.abs(u),a=Math.max(0,(f-top)/(1-top));
    return rn(y+h*(a**.87+(u>0?.09:-.045)*Math.sin(a*Math.PI))
      +fbm(u*6,7,s,3)*16+vnoise(u*50,3,s+11)*5-10);
  };
  for(let i=-w;i<=w;i++){
    const a=profile(i/w);
    p.push(a);
    for(let j=a;j<=y+h+104;j++){
      const k=(j-a)/h;
      const d=(i+2)/w,F=vnoise((i-Math.sign(d)*(j-y)*.77)/22,j/46,s+6);
      const rib=vnoise((i-Math.sign(d)*(j-y)*.65)/10,j/43,s);
      let v=(d<0?3:2)+(F>.58)+(F>.68)-(F<.36)-(rib<.3);
      if(j-a<2&&F>.38)v=5;
      if(!hot&&j<y+28+17*F-11*rib)v+=2;
      if(hot&&Math.abs(i)<w*top+5&&k<.095)v+=2;
      b.set(i+x,j,pal(c,v));
    }
  }
  if(!hot)return;
  // Металл идёт по узким руслам через уступы. Вдали они одного
  // тона с небом, и не сливаются с настоящей лавой в проломах.
  for(const [d,offset,length] of [[-1,-14,99],[1,15,114],[1,0,36],[-1,-5,37]]){
    let u=x+offset,z=p[w+offset],sz=3;
    for(let j=0;j<length;j++){
      const q=rn(u+d*(.65+R()*2.9)),y2=Math.max(z+R.int(-1,4),p[clamp(q-x+w,0,p.length-1)]);
      if(y2>378)break;
      sz=R()<.21?R.int(1,3):sz;
      b.line(u,z,q,y2,c[4],sz+2);b.line(u+1,z+1,q+1,y2+1,c[6],sz);
      if(R()<.31)b.set(u+1,z+2,c[7]);
      u=q;z=y2;
    }
  }
  for(let i=-rn(w*top);i<=rn(w*top);i++)b.rect(x+i,p[w+i],1,2+Math.floor(hash2(i,2,36)*3),c[7]);
}
function slagRidge(){
  const b=new Buf(1728,602),B=ramp('#343039 #403942 #49424a #59515a #6b6365 #817270 #99847a #c7a687'),
    C=ramp('#341d29 #46232a #582c2a #74342a #90432d #ad5530 #d1753a #f1a147');
  for(const [x,y,w,h,cut] of [[2,204,205,190,.05],[147,257,194,137,.05],[351,233,193,201,.025],[508,273,142,127,.02]])
    slagSummit(b,x,y,w,h,cut,x+832,B);
  for(const [x,y,w,h] of [[1180,194,237,230],[971,251,204,174],[506,291,127,140]])
    slagSummit(b,x,y,w,h,.032,x+42,C);
  const ash=slagAsh(b);
  slagSummit(b,797,239,285,188,.085,815,C,true);
  // Лёгкая воздушная перспектива разделяет планы без размытия.
  for(let y=188;y<475;y++)for(let x=0;x<1240;x++){
    const k=y*b.w+x,v=b.d[k];if(!v)continue;
    b.d[k]=mix(v,x<306?hex('#746370'):hex('#de6633'),.08+.25*smooth((y-263)/143));
  }
  const cv=b.canvas();cv.ash=ash;return cv;
}
/* Нижний город. Вместо частокола одинаковых труб — срезы породы
   и редкие огоньки в узлах акведука. */
function slagCliff(b,x,z,top,c,seed,d=0){
  const R=rng(seed);
  let u=x;
  while(u<z){
    const w=R.int(9,31),end=u+w+1,h=rn(top(u+w/2)),r=R.int(0,2),k=R.int(1,4);
    for(let i=u;i<=end;i++){
      const y=h+rn(vnoise(i/12,h/4,seed)*5)+Math.max(0,3-Math.min(i-u,end-i));
      const t=(i-u)/w;
      for(let j=y;j<b.h;j++){
        const f=vnoise(i/4,j/14,h);
        let a=t<.21?k-1:t<.82?k:k+1;
        a+=f>.79?1:f<.2?-1:0;
        if(t===0||t===1||j-y>135)a--;
        if(j-y<2)a=5+r*.5;
        if(vnoise((i+seed-j*.27)/17,j/4,u)<.15)a--;
        b.set(i,j,pal(c,a));
      }
    }
    u+=w-d;
  }
}
function slagAqueduct(b,a,z,y,w,r){
  const n=Math.max(1,rn((z-a)/w)),step=(z-a)/n;
  for(let i=0;i<n;i++){
    const l=rn(a+i*step),x=l+rn(step/2);
    b.rect(l-4,y,10,b.h-y,r[0]);b.rect(l+2,y,4,b.h-y,r[2]);
    for(let v=-step/2;v<step/2;v++){
      const h=7+rn((1-Math.sqrt(Math.max(0,1-(v/(step/2))**2)))*30);
      b.rect(x+v,y,1,h+3,r[1]);b.set(x+v,y+h+1,r[3]);
    }
    b.rect(l-6,y+14,14,4,r[3]);b.rect(l,y-8,3,9,r[2]);
  }
  b.rect(a-4,y-4,z-a+6,10,r[2]);b.rect(a-4,y-4,z-a+6,1,r[5]);
  b.rect(a-4,y,z-a+6,2,r[4]);
}
// Над разломами литейного двора проходит канат откатки.
// Координаты подвеса взяты у самого троса на той же глубине.
function slagHaul(b,a,z,y,sag,r){
  const height=x=>y+rn(4*sag*(x-a)*(z-x)/((z-a)**2));
  for(let x=a;x<=z;x++){
    const v=height(x);
    b.rect(x,v,1,2,r[1]);b.set(x,v,r[3]);
  }
  for(const x of [a,z]){
    b.rect(x-4,y,9,b.h-y,r[0]);b.rect(x+2,y,3,b.h-y,r[3]);
    for(const d of [-1,1]){
      const u=x+d*14;
      b.line(x,y+21,u,y+64,r[1],3);
      b.rect(u-2,y+63,5,b.h-y-63,r[1]);
    }
    b.rect(x-19,y+63,39,5,r[0]);b.rect(x-18,y+63,37,1,r[4]);
    b.line(x-14,y+68,x+14,y+98,r[1],3);
    b.line(x+14,y+68,x-14,y+98,r[1],3);
    b.rect(x-11,y-3,23,6,r[0]);b.rect(x-10,y-3,21,1,r[4]);
    b.ellipse(x,y-3,5,5,r[1]);b.ellipse(x,y-3,3,3,r[3]);
  }
  for(const t of [.29,a>700?.84:.74]){
    const x=rn(lerp(a,z,t)),v=height(x);
    b.rect(x-4,v-2,9,5,r[0]);b.rect(x-2,v-2,5,1,r[5]);
    for(const d of [-1,1])b.line(x,v,x+d*9,v+14,r[1],2);
    b.poly([x-11,v+13,x+11,v+13,x+7,v+25,x-7,v+25],r[1]);
    b.rect(x-11,v+13,23,3,r[0]);b.rect(x-9,v+13,19,1,r[4]);
    b.rect(x-5,v+16,4,8,r[2]);
  }
}
function slagQuarries(){
  const b=new Buf(2185,562);
  const frost=ramp('#28232b #332d35 #3c3540 #493d42 #544952 #64565a #796760');
  const brick=ramp('#341b23 #421f24 #522122 #652d26 #7a3626 #8d3f26 #a65633');
  const coal=ramp('#210f19 #27161e #351b24 #44252c #4d2930 #5c3337 #763829');
  slagHaul(b,230,550,234,25,frost);
  slagHaul(b,720,916,247,18,brick);
  slagAqueduct(b,110,371,322,56,frost);
  slagAqueduct(b,810,1224,340,66,brick);
  for(const [x,y,w,r] of [[145,320,58,frost],[373,315,56,brick],[466,347,31,brick],
      [692,297,100,brick],[856,327,68,brick],[1199,355,78,brick],[1588,332,93,coal]]){
    const R=rng(x),n=R.int(0,2);
    b.rect(x-w/2,y-2,w,b.h-y+2,r[1]);
    b.poly([x-w/2-3,y,x-w*.26,y-11,x+w*.35,y-11,x+w/2+3,y],r[2]);
    b.rect(x-w/2-3,y,w+6,3,r[4]);
    for(let i=0;i<=n;i++){
      const u=x+rn(w*((i+.5)/(n+1)-.5)),h=R.int(27,65),v=R.int(6,12),a=y-h;
      b.rect(u-2,a,v,h+1,r[1]);b.rect(u+v-6,a,4,h+1,r[3]);
      for(const j of [a,a+6,a+h-22]){
        b.rect(u-4,j,v+4,3,r[0]);b.rect(u-3,j,v+3,1,r[3]);
      }
    }
    for(let j=x-w/2+6;j<x+w/2-6;j+=9){
      const h=R.int(4,8);
      b.rect(j,y+10,5,h,r[0]);b.rect(j+1,y+11,3,h-2,R()<.37?hex('#ce6931'):r[4]);
    }
  }
  const ridge=(x,q,w,n)=>q+Math.sin(x/w)*14+(vnoise(x/109,3,n)-.5)*53;
  slagCliff(b,0,290,x=>ridge(x,346,75,7),frost,844);
  slagCliff(b,251,487,x=>ridge(x,373,66,121),brick,884);
  slagCliff(b,454,824,x=>ridge(x,352,74,728),brick,313);
  slagCliff(b,1160,1440,x=>ridge(x,342,80,74),brick,714);
  slagCliff(b,1430,2000,x=>ridge(x,354,68,414),coal,42);
  return b.canvas();
}
function slagWells(){
  const b=new Buf(2830,556),C=SMELT.basalt,S=SMELT.soot;
  const r=toned(C,hex('#562429'),.35),q=toned(S,hex('#47191a'),.31);
  for(const [x,z,y,peak,k] of [[0,85,365,45,1],[212,306,388,73,0],[449,703,370,108,0],
    [873,966,370,22,1],[1268,1509,407,112,1],[1740,1951,361,55,1],[2136,2239,407,172,0],[2478,2650,406,127,0]]){
    slagCliff(b,x,z,u=>y-peak*Math.sin((u-x)/(z-x)*Math.PI)-vnoise(u/23,5,170)*22,k?q:r,x+917,1);
  }
  // Штольня доходит до каменных башмаков по обе стороны разрыва.
  for(const [a,z,y] of [[251,514,337],[628,919,326],[1451,1862,327],[1881,2197,337]]){
    const c=a<520?r:q,n=rn((z-a)/78),step=(z-a)/n;
    for(let i=0;i<=n;i++){
      const x=rn(a+i*step);
      b.rect(x-4,y-15,9,b.h-y+15,c[1]);b.rect(x+2,y-15,3,b.h-y+15,c[3]);
      for(const d of [-1,1]){
        if(!i&&d<0||i===n&&d>0)continue;
        b.line(x,y+38,x+d*rn(step*.44),y+4,c[1],5);
        b.line(x,y+35,x+d*rn(step*.41),y+4,c[3]);
      }
      if(x%2)b.rect(x-2,y-15,5,3,c[5]);
    }
    b.rect(a-5,y,z-a+11,9,c[1]);b.rect(a-5,y,z-a+11,2,c[4]);
    b.rect(a-3,y-11,z-a+7,2,c[2]);
  }
  return b.canvas();
}
function slagVista(ex,eh,w,gy){
  const s=W.north?.ridge;if(!s)return;
  // Центры планов заданы для экрана шириной 440. Сохраняем
  // вершину на широких телефонах и при увеличении в настройках.
  for(const [i,k] of [.165,.258,.436,.629].entries()){
    const pic=s[i],x=clamp(rn((ex+w/2-220)*k+(440-w)/2),0,Math.max(0,pic.width-w));
    const y=rn(gy-367+eh*k);
    if(y>0){
      const a=i===0?pic.rim(y):pic.ash;
      if(a)g.drawImage(a,(a.x||0)-x,y-a.height);
    }
    g.drawImage(pic,-x,y);
  }
  slagGalleryView(ex,eh,w,gy);
}
function slagDeck(b,lo,hi){
  const r=SMELT.basalt,z=SMELT.plate,coal=SMELT.soot,R=rng(169+lo);
  const Y=x=>FRONT_UP-rn(heightAt(x));
  for(let i=lo;i<=hi;i++)b.rect(i,Y(i)+2,1,b.h-Y(i),r[0]);
  let x=lo;
  while(x<=hi){
    let w=Math.min(R.int(47,74),hi-x+1);
    if(w+20>hi-x)w=hi-x+1;
    const k=R.int(1,3),seed=x+78;
    const seam=x>480&&x<2930&&hash2(x,21,64)>.51;
    for(let i=x;i<x+w;i++){
      const v=Y(i)+9,wx=i-x,d=x+w-1-i,wet=Math.min(i-lo,hi-i);
      for(let j=0;j<125;j++){
        const n=vnoise((i-j*.3)/14,j/7,seed);
        const row=j<18?0:j<47?1:j<76?2:3;
        const u=(i+row*23+seed)%38;
        const gap=row===0?wx===0:u<1||j===18||j===47||j===76;
        let f=k+(row===1)-(j/31|0)+(n>.72)-(n<.24);
        if(wx<3&&row===0||u<2&&row)f++;
        if(j===0||j===19||j===48)f+=1;
        if(j>2&&row===0&&d===0)f--;
        if(gap||n<.082)f=0;
        let c=pal(r,f);
        if(wet<16)c=pal(coal,4+rn(n*3)-rn(wet*.24)-Number(gap)*2);
        // Левый и правый края основания выкрашиваются на разную глубину.
        if(wet<1+vnoise(i/23,j/11,36)*j*.077)c=coal[1];
        b.set(i,v+j,c);
      }
    }
    if(seam&&w>42){
      const a=x+rn(w*.5),v=Y(a);
      b.rect(a-17,v+20,35,22,r[0]);b.rect(a-16,v+21,33,19,SMELT.seam[1]);
      for(let i=-14;i<=14;i++){
        const k=rn(vnoise(i/6,x,618)*4);
        b.rect(a+i,v+27-k,1,13+k,SMELT.seam[3]);b.rect(a+i,v+34-k,1,6+k,SMELT.seam[5]);
      }
      for(let i=-15;i<=15;i+=5){b.rect(a+i-1,v+21,3,20,z[0]);b.rect(a+i,v+21,1,19,z[2]);}
      b.rect(a-16,v+41,33,1,r[4]);
    }
    x+=w;
  }
  for(const y of [0,1]){
    let u=lo;
    while(u<=hi){
      let w=R.int(20,43);
      if(u+w+13>hi)w=hi-u+1;
      const cr=R.int(2,3),t=u<340?SMELT.cold:r;
      for(let i=0;i<w;i++){
        const x=u+i,a=Y(x)+(y===0?7:0),cut=Math.min(i,w-1-i);
        for(let j=0;j<(y===0?7:9);j++){
          const n=vnoise(x/5,j/2,u);
          let k=j===0?6+(n>.54):j===1?cr+2:j>=7?1:cr+(n>.59)-(n<.16);
          if(!cut||cut===1&&j===0)k=j===0?2:1;
          b.set(x,a+j,pal(t,k));
        }
        if(!y&&cut===5){b.set(x,a+4,z[0]);b.set(x,a+3,z[4]);}
      }
      u+=w;
    }
  }
  for(const [u,d] of [[lo,1],[hi,-1]]){
    const x=d===1?u:u-14,a=Y(u);
    b.rect(x,a,15,12,z[0]);b.rect(x+1,a,13,9,z[3]);
    b.rect(x,a,15,1,z[6]);b.rect(u-(d<0),a+1,2,9,SMELT.seam[d<0?5:3]);
    for(const i of [3,10]){
      b.rect(x+i-1,a+3,3,3,z[1]);b.set(x+i,a+3,z[6]);
    }
    const k=u+d*5;
    b.rect(k-2,a+12,5,11,z[0]);b.rect(k-1,a+12,2,9,z[3]);
  }
}
async function bakeSlag(step){
  const w={},l=w.north={id:'forge',lit:'#fc8d28',w:LEVEL_W,seed:882,r:SMELT.basalt,
    y:Int16Array.from({length:LEVEL_W},(_,i)=>rn(heightAt(i))),lights:[],guides:[],live:[],flags:[],pits:PITS};
  const blank=new Buf(1,1).canvas();blank.base=0;
  Object.assign(w,{sky:blank,skyDusk:blank,far:blank,near:blank,hill:blank,mid:blank,fog:blank,dark:blank,dark2:blank});
  l.ridge=[slagSky(),slagRidge()];await step(.33);
  l.ridge.push(slagQuarries(),slagWells());await step(.58);
  const b=new Buf(LEVEL_W,WORLD_UP+167),f=new Buf(LEVEL_W,FRONT_H),at=x=>WORLD_UP-l.y[x];
  let x=0;
  for(const p of PITS){slagDeck(f,x,p.x0);x=p.x1;}
  slagDeck(f,x,LEVEL_W-1);
  await step(.75);
  slagEntry(b,at);slagShop(b,at,l);
  perch(b,at);
  w.back=b.canvas();w.front=f.canvas();await step(.94);
  return w;
}
(function intoFire(){
  const d=LANDS.forge,t=d.tables;
  for(const l of [...t.LEDGES,...t.LADDERS])l.noArt=true;
  t.FORE=[[85,'top',2],[428,'chain',0],[685,'stone',0],[854,'chain',1],[1480,'column',0],
    [2010,'column',0],[2398,'chain',1],[2570,'stone',0],[3568,'column',1]];
  t.RAVENS=[[191,37],[362,37],[1476,139],[2652,143]];
  t.MISTS=[];t.SHAFTS=[];t.PUDDLES=[[129,45],[241,22],[328,51],[431,23],[585,42]];
  t.AIR=[[0,'#e0e2e8','#8396a0','#0b0c14',.31],[435,'#dfdcd9','#927f80','#100914',.45],
    [740,'#ffe0d3','#a98679','#190a05',.70],[1080,'#ffd7c3','#a9857c','#2c0f06',.74],
    [1610,'#dedde1','#807688','#22120d',.56],[2265,'#ffded3','#ae7864','#2a0a07',.64],
    [2755,'#eadcdb','#8c7271','#210d09',.58],[3000,'#efd5cf','#8d6865','#200d0a',.66],
    [3670,'#d7cbd7','#826876','#170a0c',.66]
  ].map(([x,mul,low,sun,dark])=>({x,mul,low,sun,dark,rain:0}));
  Object.assign(d,{indoor:true,soilDepth:1800,gold:NONE,dust:x=>x>307,water:null,
    build:bakeSlag,far:slagVista,back(...args){slagAlive(...args);sagaBehind(...args);},
    front:sagaFront,glare:'#f89151',hush:()=>.84,rays:[],dusk:()=>1});
  d.nums.WORLD_UP=400;
  d.fence=f=>{
    if(f.boss||f.ledge)return;
    for(const p of PITS){
      if(f.lo===p.x1+15)f.lo+=22;
      if(f.hi===p.x0-15)f.hi-=22;
    }
  };
  d.eyeX=x=>{
    const s=northR(),t=s?.steam;
    if(s?.castTime>0&&Math.abs(P.y+SMELT.loft)<40){
      const u=5.1-s.castTime,p=shopFlight(Math.min(4.81,u+.17));
      const target=clamp(p.x-Math.max(30,249-V.w/2),P.x-.394*V.w,P.x+.24*V.w);
      return lerp(x,target,smooth(u/.6)*smooth(s.castTime/.41));
    }
    if(!t)return x;
    const k=smooth((3.23-t)/.73)*smooth(t/.94)*smooth((231-Math.abs(P.x-KILN.x))/92);
    return lerp(x,clamp(KILN.x+10,P.x-V.w*.31,P.x+V.w*.31),k);
  };
  // На маленьком экране в момент облёта крыши верх кадра нужен
  // Искре. Отошёл от литницы или спустился — шкалы тут же видны.
  d.hudRise=()=>{
    const t=northR()?.castTime;
    if(!t||G.inBoss||G.mode!=='play'||V.h>=225&&V.w>=408)return 0;
    const at=smooth((175-Math.abs(P.x-SMELT.drum))/53)*smooth((49-Math.abs(P.y+SMELT.loft))/27);
    return rn(76*at*smooth((5.1-t)/.55)*smooth(t/.48));
  };
  d.focusHeight=()=>{
    const s=northR();
    if(G.inBoss)return clamp(200-V.gy,0,Math.max(0,V.h-V.gy-28));
    if(s?.steam>0)return clamp(V.h-V.gy-22,28,52)*smooth((3.23-s.steam)/.57)*smooth(s.steam/.87)*smooth((248-Math.abs(P.x-KILN.x))/113);
    const u=s?.castTime||0,alt=heightAt(P.x);
    const y=lerp(268,332,smooth((5.1-u)/.77)*smooth(u/.66));
    const pad=9-4*smooth((178-V.h)/18)*smooth((5.1-u)/.48)*smooth(u/.51);
    const aim=Math.min(-P.y+V.h-pad,y)-V.gy-alt;
    const loft=Math.max(38,aim)*smooth((-P.y-alt-35)/58)*smooth((P.x-1340)/113)*smooth((1830-P.x)/118);
    // При подходе снизу видна кровля конторы и верхняя обойма
    // крана. Под ногами оставляем место для края лавового провала.
    const head=(a,z,h)=>smooth((Math.min(P.x-a,z-P.x)+192)/156)*clamp(h+16-V.gy-alt,0,Math.max(0,V.h-V.gy-32));
    const road=V.land?Math.max(head(963,1250,201),head(1501,1641,222),head(2593,2662,146)):0;
    return Math.max(road,loft);
  };
})();
