'use strict';
/* На месте пожара. Парапет, две двери, столы, люстры и подклеть
   находятся там же, где в первую ночь. За дверью открылся старый
   притвор. У чертога и его воспоминания разные буферы и состояние. */
const LASTHALL={
  old:FPOS.door,veil:2270,seat:2690,low:148,lo:860,hi:1588,trap:1283,
  floor:ramp('#0b0c14 #16151b #1d1e26 #292a34 #3a3842 #554e55 #796c68 #ab9880'),
  soot:ramp('#12111b #1d1a26 #26202e #3b3340 #57444b #796461 #ad8c73 #dfb78a'),
  steel:ramp('#0c1019 #151924 #212837 #303a4d #40506a #5e758c #92aab6 #ccd2c2'),
  ash:ramp('#0d0e17 #181823 #282933 #383749 #505467 #676f7f #8a9099 #b5babc')
};
function hallCoal(c,cold){
  const r=c&255,a=c>>>24,g=c>>8&255,z=c>>16&255;
  if(!a)return 0;
  const h=r*.28+g*.55+z*.17;
  const keep=clamp((r-g-13)/65,0,1)*.25;
  const k=cold-keep;
  return rgb(rn(lerp(r,7+.82*h,k)),rn(lerp(g,9+.91*h,k)),rn(lerp(z,18+1.05*h,k)),a);
}
function hallWeather(pic,cold){
  const q=pic.getContext('2d'),img=q.getImageData(0,0,pic.width,pic.height);
  const a=new Uint32Array(img.data.buffer);
  for(let i=0;i<a.length;i++)if(a[i])a[i]=hallCoal(a[i],cold);
  q.putImageData(img,0,0);return pic;
}
// Нижняя кромка в перспективе совпадает с доской под сапогами.
// Дальний башмак уходит на три ряда за настил, ближний выходит к нам.
const hallSill=x=>rn(fgY((x+18)/52,0));
function hallThreshold(pic){
  const r=LASTHALL.floor,p=LASTHALL.steel,c=LASTHALL.soot;
  const b=new Buf(59,21);
  for(let i=0;i<59;i++){
    const x=i-28,k=hallSill(x)+6;
    b.rect(i,k-2,1,6,r[0]);b.set(i,k-2,p[4]);
    b.set(i,k-1,r[3]);b.set(i,k,c[(i%11)?3:1]);b.set(i,k+1,r[1]);
    if(i%11===8){b.set(i,k-1,c[6]);b.set(i,k,r[0]);}
  }
  const q=pic.getContext('2d');
  q.save();q.globalCompositeOperation='destination-over';
  q.drawImage(b.canvas(),FGW.ox-28,FGW.oy-6);q.restore();
}
function hallOldDoor(seed,crest){
  const b=hallDoorway(seed,{crest,dim:.09,lit:1});
  hallWeather(b.far,.74);hallWeather(b.near,.67);hallThreshold(b.far);
  return b;
}
function hallFog(){
  // Сохранена пелена родных ворот. Обе половины деревянного
  // проёма движок рисует так же, как при проходе в первую ночь.
  buildPassage();
  const gate=W.hall.last;
  const place=p=>{
    const a=document.createElement('canvas');
    a.width=PASS.w;a.height=PASS.h;
    a.getContext('2d').drawImage(p,LASTHALL.veil-PASS.ox-FGW.ox,-PASS.oy-FGW.oy);
    return a;
  };
  gateFar=place(gate.far);gateNear=place(gate.near);
  // Балка из первой ночи шире и лежит под иным углом, чем притолока
  // каменных ворот. Измеряем очертания на готовом растре один раз.
  const {w,h,ox,oy}=PASS;
  const art=gateNear.getContext('2d').getImageData(0,0,w,h).data;
  const frame=W.mistFrame={left:LASTHALL.veil-18,right:LASTHALL.veil+23,
    top:new Int16Array(w),floor:new Int16Array(w),
    crest(x,y){
      const n=kariGuard();if(!n)return;
      g.drawImage(kariShield(n===1),x+LASTHALL.veil+10-ox-17,y-152-oy-17);
    }};
  for(let u=frame.left;u<frame.right;u++){
    const i=u-ox;
    // Резные морды и обвязка лежат перед завесой. Меряем до
    // первой пустой строки под брусом, оставляя голову змея снаружи.
    let j=-121-oy;
    while(j<-103-oy&&art[4*(j*w+i)+3]>16)j++;
    frame.top[i]=j+oy;
    frame.floor[i]=hallSill(u-LASTHALL.veil);
  }
}
function hallDepth(ex,eh,w,gy){
  const H=W.hall,x0=rn(FPOS.gate-26-ex),x1=rn(LASTHALL.veil-20-ex);
  const stand=(pic,p,x)=>g.drawImage(pic,rn(x),rn(gy-FHUP+eh*p));
  const bed=rn(gy+eh);
  const mist=(x,y,n,p)=>{
    if(G.calm)return;
    const dx=((ex*p+G.ft*n)%512+512)%512;
    g.globalAlpha=.22;
    for(let i=-dx;i<w;i+=512)g.drawImage(W.fog,rn(i),rn(y));
    g.globalAlpha=1;
  };
  if(x0<w&&x1>0){
    g.save();g.beginPath();g.rect(Math.max(0,x0),0,Math.min(x1,w)-Math.max(x0,0),V.h+1);g.clip();
    const at=p=>(FPOS.gate-60-ex)*p;
    stand(H.wall,.42,at(.42));
    mist(0,gy-135+eh*.42,4,.46);
    stand(H.cols,.72,at(.72));
    g.restore();
  }
  if(x1<w){
    const mid=p=>(LASTHALL.seat-ex-w/2)*p+w/2;
    g.save();g.beginPath();g.rect(Math.max(x1,0),0,w,V.h+1);g.clip();
    stand(H.twall,.42,mid(.42)-H.twall.width/2);
    const good=G.bossDead,done=G.taken.ending;
    const k=done==='ash'?.04:done==='dawn'?.82:good?.55:G.inBoss?.14+.26*NIGHT.tree:.12;
    g.globalCompositeOperation='lighter';
    g.globalAlpha=k*(.89+.09*Math.sin(G.ft*1.72));
    stand(H.tree,.42,mid(.42)-H.twall.width/2);
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
    stand(H.tcols,.72,mid(.72)-H.tcols.width/2);
    g.restore();
  }
  // Никакой полосы неба между стеной и полом при спуске по цепи.
  g.fillStyle='#15141b';g.fillRect(0,bed,w,Math.max(0,V.h-bed));
}
function hallDustEdge(b,x,v,len,k){
  const R=rng(k),a=LASTHALL.ash;
  for(let i=0;i<len;i++){
    const dx=1+rn(vnoise(i/12,x,k)*3*(1-Math.abs(2*i/len-1)));
    b.rect(x+i,v-dx,1,dx,a[3]);if(R()>.39)b.set(x+i,v-dx,a[4+(R()>.7)]);
    if(R()>.88)b.set(x+i,v-dx-1,a[5]);
  }
}
function hallFloor(){
  const R=rng(692),a=LASTHALL.ash,U=FRONT_UP;
  const f=new Buf(LEVEL_W,FRONT_H),B=new Buf(FALLW,FRONT_H);
  fallFront(B,()=>U);
  // Удлинился только притвор, пол по сторонам от него повторяет
  // раскладку досок в первой ночи, вплоть до линии выгоревшего ковра.
  for(let y=U-4;y<f.h;y++){
    const L=y*f.w,H=y*B.w;
    f.d.set(B.d.subarray(H,H+1678),L);
    f.d.set(B.d.subarray(H+366,H+966),L+1678);
    f.d.set(B.d.subarray(H+1678,H+2420),L+2278);
  }
  f.map(c=>hallCoal(c,.69));
  for(let x=0;x<LEVEL_W;){
    const len=R.int(13,86);
    if((x<185||x>258)&&Math.abs(x-LASTHALL.trap)>105&&Math.abs(x-LASTHALL.seat)>67)
      hallDustEdge(f,x,U+1,len,x);
    x+=len+R.int(12,86);
  }
  const {lo,hi,low,trap}=LASTHALL;
  // Под полом — единое пространство. Проём в верхних досках и
  // зацеп верхней ступени находятся на одной оси.
  for(let x=lo;x<=hi;x++){
    const cut=Math.abs(x-trap)<16?U-2:U+26;
    for(let y=cut;y<U+low;y++)f.d[y*f.w+x]=0;
  }
  frontPaving(f,lo,hi+1,()=>U+low,14708,{r:a,moss:0});
  for(const d of [-1,1]){
    for(let j=0;j<20;j++){
      const x=trap+d*16,v=U+j;
      f.rect(x-(d<0?5:0),v,6,1,a[j%6<1?1:j<2?5:2]);
    }
  }
  return f.canvas();
}
function hallOuter(b,Y){
  const g=FALL.gold,r=FALL.wood,st=FALL.stone;
  for(let x=0;x<=177;x++){
    const p=x<24||x>155,h=p?26:16;
    for(let j=0;j<h;j++){
      const i=(x+(((j/8)|0)%2)*11)%23;
      b.set(x,Y-j-1,st[j===h-1?6:j===h-2?4:j%8===7||!i?1:hash2(x>>4,j>>3,4811)>.55?3:2]);
    }
  }
  // Выход ведёт обратно в вулкан, от чаши осталась чёрная кромка.
  b.path([14,Y-27,12,Y-46,23,Y-50,28,Y-31,23,Y-28],r[2],4);
  b.rect(40,Y-20,22,5,st[1]);b.rect(41,Y-19,20,3,st[4]);
  b.rect(44,Y-33,14,16,st[3]);b.rect(44,Y-33,3,15,st[2]);
  b.rect(54,Y-32,3,14,st[4]);b.rect(45,Y-31,10,1,st[2]);b.rect(41,Y-36,20,3,st[5]);
  b.poly([36,Y-45,64,Y-45,58,Y-36,43,Y-36],g[3]);
  b.rect(35,Y-46,30,3,g[4]);b.rect(39,Y-46,20,2,r[0]);
  b.line(44,Y-46,48,Y-39,st[0],2);
  // Под самой чашей выбито направление к Горнилу.
  b.rect(27,Y-16,42,13,st[0]);b.rect(28,Y-15,40,11,st[3]);
  b.rect(31,Y-14,35,1,st[5]);b.line(36,Y-10,55,Y-10,g[5],2);
  b.path([41,Y-13,34,Y-10,41,Y-6],g[6],2);
  hallShield(b,162,Y-13,10,6,.45);
  b.path([168,Y-2,177,Y-38],r[0],3);b.line(169,Y-2,178,Y-38,r[5]);
  b.poly([175,Y-36,181,Y-46,181,Y-34],st[5]);
}
function ashRemnant(b,x,Y,middle){
  // Выгоревшая подкладка. Узкие полосы полотна за ободами
  // отделяют оружие от окон и резных голов дальней колоннады.
  const r=middle?FALL.blue:FALL.red,c=FALL.gold,
    at=Y-123,w=middle?25:22;
  for(let i=-w;i<=w;i++){
    const u=x+i,p=Math.abs(i),R=hash2(i,41,x);
    const edge=rn((w-p)*.51)+rn(vnoise(u/6,.7,x)*4)+rn(R*3);
    const split=middle&&p<6?rn((6-p)*1.8):0;
    const h=(middle?75:65)-edge-split;
    for(let j=0;j<h;j++){
      const n=1.27+.54*Math.cos((i+2)/2.9)+.43*Math.sin((i+j*.035)/1.44)+.26*R;
      b.set(u,at+j,tn(r,p===w||j<5||j===h-1?0:n));
    }
    if(p===w-3&&R>.1)b.rect(u,at+5,1,h-8,c[middle?2:1]);
    if(p===w-4)b.rect(u,at+3,1,h-7,r[0]);
    if(R>.24)b.set(u,at+h-4,c[1]);
    if(R>.7)b.rect(u,at+h,1,1+rn(hash2(i,x,300)*4),r[1]);
  }
}
function ashVacantRing(b,x,y){
  // Воск выцвел под утраченным щитом. След подсказывает форму
  // возвращающейся реликвии даже до открытия отражения.
  const metal=FALL.gold,r=FALL.blue;
  for(let i=0;i<32;i++){
    const a=TAU*i/32;
    if(i===1||i===16||i===20)continue;
    const u=x+rn(16*Math.cos(a)),v=y+rn(16*Math.sin(a));
    b.line(u,v,x+rn(16*Math.cos(a+.12)),y+rn(16*Math.sin(a+.12)),r[3]);
    if(i%4===0)b.set(u,v,metal[3]);
  }
  b.path([x,y-8,x+6,y,x,y+8,x-6,y,x,y-8],r[3],2);
  b.rect(x,y-3,1,7,metal[3]);
}
function hallVestibule(b,Y){
  for(const x of NIGHTWATCH.rail)ashRemnant(b,x,Y,x===NIGHTWATCH.rail[2]);
  ashVacantRing(b,NIGHTWATCH.rail[2],Y-88);
  const r=FALL.wood,g=FALL.gold;
  for(const x of [1808,1997,2127]){
    hallColumn(b,x,Y+1,19,453,x,{dim:1,bands:[[12,9],[82,9],[132,13],[280,9],[408,9]]});
    hallCap(b,x,Y-120,19,.9);
    for(const d of [-1,1]){
      brace(b,x+7*d,Y-96,x+34*d,Y-122,6,x+d,{r,k:-1});
      b.line(x+10*d,Y-95,x+36*d,Y-121,r[4]);
    }
    b.rect(x-11,Y-99,22,6,r[0]);b.rect(x-10,Y-98,20,3,g[1]);
  }
  // Оба конца врезаны в дверные стойки. Скобы с нагелем видны
  // перед входом и за ним. Метки под пустым крюком — от старого ремня.
  carvedBeam(b,1666,2228,Y-133,13,{dim:1});
  for(const x of [1699,1808,1997,2127,2207]){
    b.rect(x-3,Y-135,7,17,r[0]);b.rect(x-2,Y-134,5,15,g[1]);
    for(const h of [123,133])b.rect(x-1,Y-h,2,2,g[4]);
  }
  for(const x of NIGHTWATCH.rail){
    b.rect(x-4,Y-125,9,7,r[0]);b.rect(x-3,Y-125,7,5,g[1]);b.set(x,Y-124,g[6]);
    linkUp(b,x,Y-121,Y-104);
    b.ellipse(x,Y-104,3,3,g[1]);b.ellipse(x,Y-104,2,2,r[0]);b.set(x+1,Y-105,g[5]);
  }
}
// Сохранилась та же чаша, что в первую ночь. Между двумя обечайками
// видно старое клеймо. Севший на бортик ворон попадает на высоту 45.
function ashBowl(b,x,Y,d){
  const c=FALL.gold,r=FALL.wood,s=FALL.stone;
  fireBowl(b,x,Y);
  b.rect(x-11,Y-2,23,2,s[1]);
  b.rect(x-9,Y-4,19,1,s[5]);
  b.rect(x-5,Y-8,11,4,c[1]);b.rect(x-4,Y-8,8,2,c[3]);
  b.rect(x-1,Y-18,2,10,c[2]);b.line(x+2,Y-17,x+2,Y-8,c[4]);
  for(const z of [-31,-22,-17,-9]){
    b.rect(x-4,Y+z,9,2,c[1]);b.rect(x-2,Y+z,5,1,c[4]);b.set(x+2,Y+z,c[5]);
  }
  b.rect(x-6,Y-34,13,3,c[0]);b.rect(x-4,Y-33,9,1,c[3]);
  b.line(x-9,Y-34,x+8,Y-34,c[1]);
  b.line(x-13,Y-41,x+13,Y-41,c[1]);b.line(x-12,Y-40,x+11,Y-40,c[3]);
  for(const k of [-1,1]){
    b.line(x+12*k,Y-41,x+7*k,Y-35,c[k===d?4:2]);
    for(const i of [4,8,12])b.set(x+k*i,Y-42,c[i===8?3:5]);
    b.set(x+8*k,Y-38,c[4]);b.set(x+6*k,Y-36,c[1]);
  }
  b.path([x-3,Y-38,x,Y-35,x+3,Y-38],c[1]);
  b.rect(x,Y-40,1,6,c[5]);
  b.rect(x-16,Y-45,33,1,c[2]);b.rect(x-14,Y-45,29,1,r[0]);
  for(const i of [-11,-8,-2,4,9,11])b.set(x+i,Y-45,s[3]);
  b.line(x-14,Y-44,x+13,Y-44,c[4]);b.line(x+8,Y-44,x+14,Y-44,c[6]);
}
function hallSeatPillars(b,Y){
  const r=FALL.wood,g=FALL.gold;
  for(const d of [-1,1]){
    const x=LASTHALL.seat+d*196;
    // Парные стойки идут от каменной пяты за чашей до кронштейна
    // над головой. Середина оставлена открытой для древа и рун.
    hallColumn(b,x,Y,19,451,x,{dim:1.55,rim:.4,bands:[[16,8],[111,7],[274,9],[413,12]]});
    hallCap(b,x,Y-416,21,1.3);
    b.rect(x-12,Y-432,24,7,r[0]);b.rect(x-11,Y-431,22,5,g[1]);
    for(const z of [-8,-4,4,8])b.set(x+z,Y-428,g[4]);
    const v=Y-91;
    b.rect(x-11,v,23,6,r[0]);b.rect(x-10,v+1,21,3,g[1]);
    for(const a of [-1,1]){
      b.line(x+5*a,v+2,x+10*a,v+7,r[1],3);
      b.set(x+8*a,v+1,g[3]);
    }
  }
}
function hallInterior(b,y){
  const a=LASTHALL,r=FALL.wood;
  hallOuter(b,y);
  ashPortico(b,y);
  for(const [x,i] of [[344,0],[652,1],[1412,3]])greatPost(b,x,y,i);
  brokenPost(b,984,y);
  hearthStones(b,y);
  b.rect(757,y-7,124,5,r[0]);
  for(let j=0;j<13;j++){
    const x=762+j*9;
    b.line(x,y-7,x+12,y-11,r[2],5);b.line(x+3,y-9,x+9,y-11,r[4]);
  }
  hallWreck(b,1134,y,57,24,4814,{hot:0});
  hallWreck(b,1340,y,48,20,4815,{hot:0});
  hallVestibule(b,y);
  ashFittings(b,y);
  // Здесь росло древо, и дождь сгноил красную дорожку.
  hallSeatPillars(b,y);
  ashSeatWings(b,y);
  kingSeat(b,a.seat,y);seatWax(b,a.seat,y);
  for(const d of [-1,1])ashBowl(b,a.seat+196*d,y,d);
  hallWreck(b,2365,y,43,17,4816,{hot:0});
  b.map(c=>hallCoal(c,.65));
  for(const [x,h,n] of [[104,14,41],[323,10,46],[972,51,13],[770,10,62],[1097,1,39],
    [1340,4,32],[1725,0,44],[2340,1,51],[2677,17,26],[2794,0,45]])hallDustEdge(b,x,y-h,n,x);
}
function hallGloom(b,y){
  const {lo,hi,trap,low}=LASTHALL,r=LASTHALL.floor,p=LASTHALL.steel;
  const v=y+low;
  b.rect(lo,y,hi-lo+1,low,r[0]);
  facedWall(b,lo,hi,v,y+26,10921,{lo:1,h:17});
  for(const x of [950,1120,1283,1434]){
    stepArch(b,x,v,103,100,x,{t:11,kw:14,fill:()=>r[1],sign:ashWardStone});
  }
  for(const x of [872,1030,1203,1358,1567]){
    facedPost(b,x,v,20,126,164+x,{lo:2,r});
  }
  ashCellarStones(b,y,v);
  b.map((c,x,j)=>j>y+18?hallCoal(c,.76):c);
  for(const d of [-1,1]){
    // Серьги боковых цепей держатся на двух пятках, вбитых в торцы люка.
    const pin=trap+d*8,edge=trap+d*19;
    linkUp(b,pin,y-6,v);
    b.rect(edge-4,y-5,9,7,p[0]);b.rect(edge-3,y-4,7,5,p[3]);
    b.rect(edge-3,y-4,7,1,p[5]);
    b.line(edge,y-3,pin,y-6,p[0],4);b.line(edge,y-4,pin,y-7,p[4],2);
    for(const [x,z] of [[edge,-3],[pin,-6]]){
      b.rect(x-2,y+z-2,5,5,p[0]);b.rect(x-1,y+z-1,3,3,p[3]);
      b.set(x,y+z,p[6]);b.set(x-1,y+z-1,p[5]);
    }
  }
  for(let j=0;j<low;j+=RUNG){
    b.rect(trap-9,v-j-4,19,4,p[0]);b.rect(trap-9,v-j-4,19,1,p[6]);
    b.rect(trap-9,v-j-3,19,2,p[3]);
  }
}
// Последняя ночь. На том же месте, где в первой сцене горели
// стены, по тёмным доскам и полу лежат отблески из выбитых окон.
// Свет рисуем в координатах стены, чтобы колонны проходили перед ним.
function hallAfterglow(pic,throne=false){
  const q=pic.getContext('2d'),img=q.getImageData(0,0,pic.width,pic.height);
  const a=new Uint32Array(img.data.buffer),w=pic.width,m=w/2;
  const ash=hex('#7885af'),warm=hex('#df9565'),pale=hex('#b4b3ce');
  for(let x=throne?m-472:59,i=0;x<w;x+=118,i++){
    if(throne&&x===m)continue;
    const d=throne?Math.sign(m-x):i%4<2?1:-1;
    const amber=!throne&&(i===1||i===5||i===8);
    const hue=amber?warm:ash,bright=amber?.33:throne?.22:i%3===0?.34:.24;
    for(let dy=0;dy<191;dy++){
      const y=FHUP-158+dy;if(y>=pic.height)break;
      const slope=Math.max(0,dy-40)*.225,dx=d*rn(slope),end=dy>=129;
      for(let j=-54;j<=54;j++){
        const X=x+j;if(X<0||X>=w)continue;
        const u=y*w+X,p=a[u];if(!(p>>>24))continue;
        const flat=Math.abs(j-dx),fall=smooth(1-Math.hypot(j/53,(dy-82)/118));
        const ray=smooth((dy-18)/66)*smooth((158-dy)/50)*smooth((20-flat)/7);
        // Пыль ловит свет с обеих сторон у сломанной решётки.
        const streak=flat<2||Math.abs(flat-9)<1.5?.24:1;
        const k=bright*(fall*.42+ray*(.22+.48*streak));
        a[u]=mix(p,hue,k);
        if(end){
          const spot=smooth((25-flat)/13)*smooth((161-dy)/19);
          const cut=.4+.6*vnoise(X/6,dy,i+812);
          a[u]=mix(a[u],amber?warm:pale,spot*cut*bright);
        }
      }
    }
  }
  q.putImageData(img,0,0);
}
// На том берегу залива огни ещё тлеют под осевшими крышами.
// Дым и оба ряда крыш остаются за окнами, на дальних планах.
function hallValley(){
  const b=alps(964,382,300,{seed:4114,n:8,lo:79,amp:67,steep:.81,
    ramp:ramp('#3b354b #473e55 #55475b #685464 #826269'),
    haze:hex('#b57969'),hazeK:.69,snow:ramp('#665065 #926b72 #bc8774')});
  const f=rng(4115);
  for(let x=0;x<b.w;x++){
    const y=rn(228-14*Math.sin(x/47)-30*vnoise(x/80,6,36));
    b.rect(x,y,1,300-y,hex('#463449'));
    if(f()<.14)talePine(b,x,y+2,f.int(6,22),hex('#463449'));
  }
  return b.canvas();
}
async function bakeLastHall(step){
  const blank=new Buf(1,1).canvas();blank.base=0;
  const w={hall:{},hill:blank,mid:blank,fog:blank,dark:blank,dark2:blank,tufts:blank};
  northernSky(w,5001,ramp('#11101e #19182c #282334 #433342 #77505a #b07367 #e8ab77 #f1c57e'),
    ramp('#171525 #211a2a #473548 #71565c'),0,false,.52,FHUP);
  w.far=hallValley();
  w.near=fallCity(1452,360,300,5003,{lo:6,amp:23,step:[34,83],s:47,hot:.26,r:ramp('#171622 #171622 #392b3e #875347')}).canvas();
  w.far.base=300;w.near.base=300;
  await step(.22);
  const H=w.hall,T={};
  H.wall=hallWeather(fallWall(1500,4101,{fires:[[236,.19],[613,.33],[921,.1]],holes:[[236,176,62,34,7],[640,120,52,30,11],[880,214,36,20,13]]}),.87);
  await step(.36);
  H.cols=hallWeather(fallCols(1956,156,60,4111,{rim:.54}),.75);
  await step(.52);
  H.twall=hallWeather(throneWall(994,T),.91);H.tree=T.cv;
  hallAfterglow(H.wall);hallAfterglow(H.twall,true);
  H.tcols=hallWeather(throneCols(1072),.82);
  H.gate=hallOldDoor(4201,5);H.door=hallOldDoor(4202,2);
  H.loft=ashLoft();H.last=hallOldDoor(4202,2);
  await step(.66);
  const b=new Buf(LEVEL_W,WORLD_UP+LASTHALL.low+60);
  hallInterior(b,WORLD_UP);hallGloom(b,WORLD_UP);
  w.back=b.canvas();
  // Буфер пелены высотой лишь в дверной проём. Остальную часть
  // той же стены кладём в неподвижный слой, точно над срезом.
  const face=w.back.getContext('2d'),height=FGW.oy+PASS.oy;
  const left=PASS.ox-LASTHALL.veil+FGW.ox;
  for(const p of [H.last.far,H.last.near])
    face.drawImage(p,left,0,PASS.w,height,PASS.ox,WORLD_UP-FGW.oy,PASS.w,height);
  // Западный угол дальней стены на пять пикселей выходит за
  // границу буфера тумана. Дорисуем его вплоть до настила.
  face.drawImage(H.last.far,0,0,left,FGW.h,PASS.ox-left,WORLD_UP-FGW.oy,left,FGW.h);
  w.mirror=bakeMirror(w);await step(.84);
  w.front=hallFloor();foreFeast();
  for(const r of RAVENS)r.y0=r.h?-r.h:ground(r.x0);
  H.posts=foreArt.fpost.map(c=>{
    const p=document.createElement('canvas');p.width=c.width;p.height=c.height;
    p.getContext('2d').drawImage(c,0,0);
    return hallWeather(p,.51);
  });
  return w;
}
function hallFate(mode,X,y,w){
  const a=LASTHALL.seat,H=W.hall,x=X(a),t=G.calm?0:G.ft;
  if(H.outcome!==mode){
    H.outcome=mode;const b=new Buf(76,38);
    taleRelic(b,37,33,mode);
    H.token=b.canvas();
  }
  g.save();
  if(mode==='ash'){
    // Ворон уселся на край левой чаши. С карниза уже капает.
    const u=X(a-196);
    g.drawImage(H.token,u-37,y-78);
    for(let i=0;i<78;i++){
      const v=rn(y-184+((i*73+t*(10+i%6))%180)),d=rn(x-231+((i*173+t*(5+i%11))%475));
      if(d<0||d>w)continue;
      g.fillStyle=i%4?'#6a798c':'#b0c6d0';g.fillRect(d,v,1,1);
    }
    for(const d of [-1,1]){
      const u=X(a+d*196),m=(t*.41+(d>0?.3:.85))%1;
      g.fillStyle='#b9daef';g.fillRect(u-15,y-45,27,1);g.fillRect(u-15,y-44,2,2);
      if(m<.34)g.fillRect(u-15,y-42+rn(m*m*332),1,3);
      if(m>.34&&m<.53)ringAt(g,u-15,y-2,2+(m-.34)*31,'#668597',.79-4*(m-.34));
      addLight(a+d*196,-56,121,'#76a3bf',.22,.04);
    }
    addLight(a,-104,151,'#77bed8',.37,.03);
  }else{
    const heat=mode==='keep';
    g.drawImage(H.token,x-37,y-77);
    for(const d of [-1,1]){
      const u=X(a+d*196);
      if(heat)fireBig.put(u,y-44,d>0?.31:0,.84);
      else{
        const dust=1+rn((Math.sin(t*1.6)+1)*.92);
        for(let i=0;i<4;i++){
          const j=rn(y-45-(i*41+t*15)%126),v=rn(u+d*(Math.sin(t*.8+i)*8+i*7));
          g.fillStyle=i%2?'#f0b666':'#ffe6a1';g.fillRect(v,j,dust,1);
        }
      }
      addLight(a+d*196,-62,136,heat?'#ff8b3a':'#ffc376',heat?.66:.23,heat?.24:.04);
    }
    if(!heat){
      // Две тонкие жилы золота идут с подлокотников к ступеням.
      const k=(t*.52)%1;
      for(const d of [-1,1]){
        for(let i=0;i<81;i++){
          const u=x+i*d,v=rn(y-44+42*Math.sqrt(i/81));
          const blink=Math.abs(k*104-i)<6;
          g.fillStyle=blink?'#fbe2a5':i<44?'#ba8442':'#846033';g.fillRect(u,v,1,i<11?3:1);
        }
      }
    }
    addLight(a,-79,165,heat?'#f6b35c':'#ffe29e',heat?.48:.76,.08);
  }
  g.restore();
}
function ashDraw(X,Y,w,dt,SX,SY){
  const a=LASTHALL,y=Y(0),H=W.hall;
  for(const [x,p] of [[FPOS.gate,H.gate],[a.old,H.door]]){
    if(X(x)<-91||X(x)>w+91)continue;
    g.drawImage(p.far,X(x)-FGW.ox,y-FGW.oy);
  }
  for(const [x,h] of ASH_EAVES.cleats){
    const u=X(x);
    if(u< -61||u>w+61)continue;
    const r=y-h;
    ashLine(u,y-ASH_EAVES.under+6,u,r-56);
    g.drawImage(lustreArt(),u-56,r-60);
  }
  if(X(a.seat)>-233&&X(a.seat)<w+233){
    const mode=G.bossDead&&G.taken.ending;
    if(mode!=='ash')for(const [d,h,l] of SEATWAX)if(mode==='keep'||Math.abs(d)>=66)fireWax.put(X(a.seat+d+1),y-h-l+1,d*.13,1);
    if(mode)hallFate(mode,X,y,w);
    else for(const d of [-1,1]){
      const x=a.seat+d*196;
      const k=G.inBoss?Math.min(Math.abs(P.x-x),Math.abs((KFX.k?.x??-1e4)-x)):1e3;
      const far=smooth((k-46)/62);
      if(G.inBoss){
        g.globalAlpha=.16+.64*far;fireVio.put(X(x),y-44,1+d*.1,.38+.62*far);g.globalAlpha=1;
      }
      addLight(x,-55,121,'#9876e8',G.inBoss?.19+.4*far:.21,.16);
    }
    if(!mode)addLight(a.seat,-111,149,G.bossDead?'#eed09b':'#9a81e9',.44,.2);
  }
  watchDraw(northR(),X,Y,w);
  vigilFloor(X,Y);
  sagaBehind(X,Y,w,dt,SX,SY);
}
function ashFront(X,Y,w,dt,SX,SY,show,vis){
  const H=W.hall,y=Y(0);
  for(const [x,p] of [[FPOS.gate,H.gate],[LASTHALL.old,H.door]]){
    if(X(x)<-91||X(x)>w+91)continue;
    const u=X(x)-FGW.ox,v=y-FGW.oy;
    const c=Math.abs(P.x-x-35)<53?passGlimpse(p,p.near,X(P.x)-u,Y(P.y)-v-23,
      FGW.oy-105,FGW.oy+1,[FGW.ox+23,FGW.ox+46]):p.near;
    g.drawImage(c,u,v);
  }
  drawLost(SX,SY);
  // Столбы на ближней стороне прохода расступаются в момент боя.
  for(const [x,i] of [[192,0],[1660,1]]){
    const c=H.posts[i],u=rn((X(x)-w/2)*1.44+w/2);
    if(u< -42||u>w+42)continue;
    const dist=Math.min(Math.abs(u-X(P.x)),...vis.filter(n=>!n.dead).map(n=>Math.abs(u-X(n.x))));
    g.globalAlpha=.11+smooth((dist-22)/74)*.74;
    g.drawImage(c,u-(c.width>>1),y+74-c.height);g.globalAlpha=1;
  }
  ashLoftDraw(X,Y,w);
  sagaFront(X,Y,w,dt,SX,SY,show,vis);
}
(function ashenRoad(){
  const d=LANDS.throne,t=d.tables,A=LASTHALL;
  Object.assign(d.nums,{FRONT_H:536,FRONT_UP:144,WORLD_UP:FHUP,surfaceAt:x=>x>239?'bridge':'stone'});
  Object.assign(d,{far:hallDepth,build:bakeLastHall,after:hallFog,lays:[[.1,0],[.26,0],[0,0],[0,0]],
    soilDepth:1611,dust:()=>true,gold:NONE,back:ashDraw,front:ashFront,water:null,rays:[],dusk:()=>0,
    floorAt:(x,y)=>y>5&&x>A.lo-2&&x<A.hi+2?A.low:0,
    cameraFloor:()=>P.y>5?-A.low*smooth((P.y-4)/99):0,
    hold:x=>P.y>5?clamp(x,A.lo+13,A.hi-13):x,
    lid:(x,old,y)=>old>7&&y<75});
  d.focusHeight=()=>{
    if(G.inBoss||P.y>5)return 0;
    const dx=Math.min(...[FPOS.gate,A.old,A.veil].map(x=>Math.abs(x-P.x)));
    return Math.max(0,Math.min(V.h-29,197)-V.gy)*smooth((V.w*.49+110-dx)/113);
  };
  t.FORE=[];
  t.RAVENS=[[78,16],[1211,0],[2803,0]];
  t.RATS=[508,883,1520,1826];
  t.PUDDLES=[];t.SHAFTS=[];t.MISTS=[];
  t.AIR=[[0,'#e6d9cd','#8f7a76',.58],[189,'#e4d7cf','#8e7c7d',.62],[322,'#d7d4da','#787387',.74],
    [918,'#e5d7cf','#948485',.65],[1297,'#c8d1df','#737788',.78],[1764,'#e2cbca','#877371',.72],
    [2240,'#ddd3dc','#7e7481',.78],[2640,'#d4cdda','#716677',.68],[3020,'#decfd9','#8c7c84',.71]
  ].map(([x,mul,low,dark])=>({x,mul,low,sun:'#0c0914',rain:0,dark}));
  for(const l of t.LADDERS)Object.assign(l,{k:'chain',r:18,noArt:true});
  t.PLACES.push(['barrel',905,{on:-A.low}],['crate',1001,{on:-A.low}],
    ['blade',1074,{on:-A.low}],['bones',1166,{on:-A.low}],
    ['barrel',1320,{on:-A.low}],['urn',1394,{on:-A.low}]);
})();
