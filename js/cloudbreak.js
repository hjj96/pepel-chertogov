'use strict';
/* Гнездо змея. Полоса света между двумя шквалами тянется от
   перевала до туч. Оба дальних берега рисуются целиком, со
   скоростью ветра повторяются только слои облаков. */
const STORM = {
  rods:[440,1040,1670,2210], high:[98,120,88,111], fire:1500,
  perch:1288, loft:98, bell:1382, scale:2014, start:2652, end:3292,
  stone:ramp('#0e1219 #141c25 #202934 #313d47 #47535a #647075 #90a4a4 #c7d7c6'),
  slate:ramp('#0a1018 #141c2b #1d2b37 #2a404b #3e5863 #557782 #7e9c9b #bbccbc'),
  pine:ramp('#09181a #102426 #1c3335 #294344 #42615b #698276 #8ca797 #b5c8ac'),
  bark:ramp('#15111a #241b1e #372628 #4c3531 #704c39 #926945 #b88954 #debc75'),
  bronze:ramp('#211218 #4b251b #75321c #994820 #c37134 #dc9a49 #f4c778 #fff1b1'),
  copper:ramp('#091820 #0e2d35 #12414b #205d65 #307982 #4e9a98 #8ec6b5 #b4eace'),
  flag:ramp('#2a111b #431623 #5e2027 #88242e #ab3a36 #ca5340 #e97950 #fcba75'),
  sea:ramp('#162034 #202e44 #30435f #415c75 #52758a #7e9ba8 #a2b9bc #c3d1c8 #f2dfb6'),
  snow:ramp('#283641 #3b5064 #58718a #7396a5 #96b1b8 #baccce #dce5df #ffe7c0')
};

// По нижней кромке туч рисуем вложенные валы от дальнего
// к ближнему, кромку следующего поднимаем у самого источника света.
function squallBank(seed,r,depth=1){
  const w=724,h=177,b=new Buf(w,h),R=rng(seed);
  for(let turn=0;turn<3;turn++){
    const v=31+turn*27;
    for(let i=0;i<34;i++){
      const u=R.int(0,w-1),y=v+R.int(-11,12),D=R.int(28,78),H=R.int(10,30);
      const n=seed+turn*39+i,q=R.int(0,1),l=7-turn-q;
      for(let j=-D;j<=D;j++){
        const s=j/D,x=(u+j+w)%w,fall=Math.sqrt(Math.max(0,1-s*s));
        const shape=fall*(.68+vnoise((j+51)/22,4,n)*.34)+fall*vnoise(j/8,2,n+17)*.09;
        const top=y+9-rn(shape*H*depth+s*6*fall),low=y+9+rn(fall*16);
        const first=clamp(rn(l-(s+.5)*1.3),3,7),base=1+(turn===0?1:0);
        for(let z=top;z<low;z++){
          const k=(z-top)/(low-top),g=vnoise(j/18,(z+j*.13)/4,n+7)-.5;
          const a=clamp((k+.09*g+(1-fall)*.46)*1.1,0,1);
          const shade=rn(lerp(first,base,a*(2-a)));
          b.set(x,z,r[shade]);
        }
      }
    }
  }
  for(let x=0;x<w;x++){
    let on=0;
    for(let y=0;y<h;y++){
      const p=b.get(x,y);
      if(p)on=p;
      else if(on||y>=61)b.set(x,y,y>114?r[1]:on||r[2]);
    }
  }
  // Мягко уходим в глубину ущелья до нижней полосы буфера.
  const dark=hex('#101929');
  for(let y=116;y<h;y++)for(let x=0;x<w;x++){
    const k=smooth((y-116)/56);
    b.set(x,y,mix(b.get(x,y),dark,k));
  }
  return b.canvas();
}
// Осколки вертикального базальта. Несколько граней в каждой колонне
// сходятся на одной вершине, на ветру грани светлеют с запада.
function squallTooth(b,x,y,w,h,seed,r,lean=0,ice=true){
  const R=rng(seed),u=R.int(-3,6),kn=R.range(.33,.56);
  for(let i=0;i<w;i++){
    const f=i/w,p=Math.abs(f-kn),t0=rn(y-h+Math.pow(p,.84)*w*.73+(vnoise(i/7,2,seed)-.5)*6+u);
    const top=rn((f<kn?3.5:1.75)+vnoise(i/8,5,seed)*3);
    for(let j=t0;j<=y;j++){
      const v=(j-t0)/h,a=rn(x+i-w*.5+lean*(1-v)+v*(i-w*.5)*.49);
      const split=kn+.044*(vnoise(j/15,3,seed)-.5)+.1*v;
      const t=vnoise((i+v*5)/8,j/43,seed+7),z=vnoise((i+v*17)/17,j/8,seed-1);
      const q=rn((f<split?3.4:1.6)+t*1.35-v*.7+Number(z>.71)-Number(z<.2));
      const l=j-t0;
      const c=l<top&&ice?(l<2?r[7]:r[f<split?6:5]):r[clamp(q,0,6)];
      b.rect(a,j,2,1,c);
    }
  }
}
// Каменные полки под деревней и соснами. Перед тем как посадить
// дерево, находим верх камня именно у ствола, включая скосы откоса.
function squallShelf(b,x,y,radius,n,r){
  const peak=u=>rn(y+(vnoise(u/13,3,n)-.5)*5+smooth((Math.abs(u-x)/radius-.72)/.28)*17);
  for(let u=x-radius;u<=x+radius;u++){
    const v=peak(u),a=Math.abs(u-x)/radius;
    const h=rn(74+17*vnoise(u/9,1,n));
    for(let i=0;i<h;i++){
      const cut=vnoise(u/11,i/49,n+17),e=1+rn(2.4*cut)+Number(u<x&&a>.6);
      if(a>.83&&i<7&&hash2(u,i,n)<.22)continue;
      b.set(u,v+i,i===0?r[6]:i<3?r[5]:r[e]);
    }
  }
  return peak;
}
function squallStand(b,x,y,h,s,r){
  let base=y+40;
  for(let j=Math.max(0,y-18);j<base;j++){
    if(b.get(x,j)&&b.get(x,j+2)){base=j;break;}
  }
  if(base>=y+40)return;
  fir(b,x,base+4,h,s,{wide:.171,r,bark:r,k:3,soft:true});
}
function squallAlp(b,x,y,w,h,seed,r,trees=false){
  const R=rng(seed),m=rn(w/50);
  for(let j=0;j<m+2;j++){
    const u=x+rn((j/(m+1)-.5)*w*1.27),f=1-Math.abs((u-x)/w);
    const a=rn(h*f*R.range(.74,1.12));
    squallTooth(b,u,y,R.int(37,71),a,seed+j*13,r,R.int(-12,10),true);
    if(trees&&j&&j<m+1){
      for(let i=0;i<3;i++){
        const H=R.int(14,46);
        squallStand(b,u+R.int(-19,16),y-a+16,H,seed+i+j*4,r);
      }
    }
  }
}
function squallSpan(b,x0,x1,y,s,r){
  const R=rng(s),height=t=>y+rn(17*Math.sin(Math.PI*t));
  for(const x of [x0,x0+7,x1-7,x1])b.rect(x-1,y-22,3,38,r[1]);
  for(let i=x0;i<=x1;i++){
    const j=i-x0,t=j/(x1-x0),v=height(t);
    b.set(i,v-14,r[2]);
    b.rect(i,v,1,3,r[1]);
    if(j%8===0)b.rect(i,v-14,1,16,r[1]);
    if(j%4===0){
      const hang=R()<.085;
      b.rect(i,v,hang?2:4,hang?R.int(5,12):2,hang?r[3]:r[2]);
      b.set(i,v,r[4]);
    }
  }
}
function squallHaven(b,x,y,r,s){
  const R=rng(s),windows=[];
  for(let j=0;j<4;j++){
    const u=x-28+j*19,v=y+R.int(-6,4),h=R.int(14,23),e=v-h;
    b.rect(u-9,e,19,y+1-e,r[2]);
    for(let i=0;e+3+i*3<y;i++)b.rect(u-8,e+1+i*3,16,2,r[i%2?3:2]);
    b.rect(u-9,e,2,y-e,r[1]);b.rect(u+8,e,2,y-e,r[1]);
    if(j===0||j===2){
      b.rect(u+5,e-12,3,14,r[2]);b.rect(u+4,e-13,5,2,r[4]);
    }
    b.poly([u-12,e+1,u,e-13,u+12,e+1],r[1]);
    b.poly([u-9,e,u,e-10,u+8,e],r[3]);
    b.path([u-12,e+1,u,e-13,u+12,e+1],r[5],2);
    b.line(u-12,e,u,e-12,r[6]);
    b.line(u-10,e+1,u+10,e+1,r[1],2);
    b.rect(u-4,e+5,9,8,r[1]);b.rect(u-3,e+6,7,5,r[4]);
    b.rect(u,e+6,1,6,r[1]);b.rect(u-4,e+11,9,1,r[4]);
    windows.push([u,e+6]);
  }
  // Венцы стоят на общем срубе, врубленном в камень.
  b.rect(x-40,y,81,4,r[1]);b.rect(x-40,y,81,1,r[5]);
  for(let i=-38;i<=38;i+=19){
    b.line(x+i,y+4,x+i,y+11,r[2],2);
    b.line(x+i,y+10,x+i+(i>0?-7:7),y+3,r[1],2);
  }
  return windows;
}
// Ток приходит на дальний берег. Ставни встают вровень с окном,
// замкнутая цепь освещает один дом, четыре дома отвечают на звон.
function squallWindows(q,s,x,y,w,t){
  if(!s||x+484>w||x+572<0)return;
  for(const [i,[u,v]] of q.windows.entries()){
    if(!wireOn(i))continue;
    const X=x+u,Y=y+v;
    const note=s.turn>0?Math.max(0,1-Math.abs(5.1-s.turn-i*.35-.1)/.32):0;
    for(const d of [-3,1]){
      northPixel(X+d,Y,3,5,'#c7af78');
      northPixel(X+d,Y+1,3,3,note>.5?'#ffebc1':'#e3cf9a');
      northPixel(X+d,Y+2,3,1,'#988662');
    }
    if(!G.calm&&note>0)glowAt(g,X,Y+2,21,'238,190,103',.4*note);
    if(!G.calm&&i%2===0){
      const U=X+6,V=Y-19;
      for(let j=0;j<6;j++){
        const a=(t*.48+i*.34+j/6)%1,D=rn(1+a*3);
        g.globalAlpha=(1-a)*.53;
        northPixel(U+rn(a*a*19+Math.sin(a*6+t)*a)-D,V-rn(14*a)-D,D*2+1,D*2,'#adbdc2');
      }
      g.globalAlpha=1;
    }
  }
}

function squallHorizon(){
  const sea=STORM.sea,r=STORM.snow;
  const sky={};
  northernSky(sky,8331,ramp('#0b1120 #101927 #16243c #1b3050 #355577 #628695 #98b3b0 #edd6b4'),
    ramp('#223549 #314667 #405e7a #718e9f'),0,false,.494,367);
  if(V.gy>360)sky.sky.rim(Math.max(1,V.gy-350));
  const far=new Buf(1124,241);
  highSpurs(far,199,[
    [11,98,.62,.48],[128,140,.92,1.19],[164,114,.67,.53],[248,83,.71,.64],
    [349,123,.84,.59],[375,118,.56,1.3],[446,73,.48,.7],[492,88,1.02,.47],[590,145,.71,1.41],
    [613,119,.94,.81],[691,81,.5,.75],[764,133,1.1,.76],[908,114,.64,.59],[1037,136,1.12,.8]
  ],ramp('#344863 #435872 #536e84 #668297 #7f9aa8 #98adb2 #bac8c5'),sea[5],64,92);
  // Вертикальные сколы ближе к дороге, между ними остаются просветы.
  // Их основания уходят под движущийся вал, вершины видны над ним.
  const basalt=ramp('#213247 #304559 #354b62 #415e77 #506c83 #628198 #7795a2 #9cb3b7');
  const f=new Buf(1466,318),u=new Buf(2260,396);
  for(const [x,w,h] of [[22,124,187],[216,84,143],[270,59,196],[538,61,151],[635,57,173],[799,78,143],[943,63,202],[1143,96,164]]){
    squallAlp(f,x,300,w,h,x*131,basalt);
  }
  for(const [x,w,h] of [[211,88,166],[276,42,183],[579,68,207],[678,43,178],[1003,66,182]]){
    squallTooth(f,x,300,w,h,x+5,basalt,7);
  }
  f.map((c,x,y)=>mix(c,r[4],.14+.49*smooth((y-120)/117)));
  const qs=ramp('#14202c #1b2731 #253546 #324658 #3c5165 #536980 #648294 #84989e');
  squallAlp(u,42,349,162,165,453,qs,true);
  squallAlp(u,301,318,62,132,1745,qs,true);
  squallAlp(u,755,330,53,174,198,qs);
  squallAlp(u,1022,349,112,183,921,qs,true);
  squallAlp(u,1314,331,87,208,103,qs);
  squallAlp(u,1530,326,68,165,854,qs);
  squallAlp(u,2091,341,59,141,953,qs);
  // Деревня стоит на одном плато. За правым обрывом — её дорога.
  squallTooth(u,547,334,94,153,23,qs);
  squallTooth(u,727,334,81,153,12,qs);
  const ledge=squallShelf(u,532,186,63,2764,qs);
  for(const [x,h] of [[477,21],[484,42],[490,28],[568,31]])highFir(u,x,ledge(x)+3,h,x,qs);
  squallShelf(u,729,187,49,1215,qs);
  const windows=squallHaven(u,530,188,qs,1789);
  squallSpan(u,574,696,188,7501,qs);
  const K=rng(182);
  for(const [x,y] of [[153,228],[301,202],[745,211],[998,199],[1471,223],[1544,209]]){
    const top=squallShelf(u,x,y,52,530+x,qs);
    for(let i=0;i<5;i++){
      const X=x+K.int(-32,32),h=K.int(25,70);
      highFir(u,X,top(X)+3,h,2+x+i,qs);
      fir(u,X,top(X)+3,h,2+x+i,{wide:.178,r:qs,bark:qs,soft:true});
    }
  }
  u.map((c,x,y)=>mix(c,sea[5],.14+.59*smooth((y-172)/85)));
  const eye=new Buf(310,261);
  for(let i=0;i<310;i++)for(let j=0;j<261;j++){
    const a=1-Math.hypot((i-155)/154,(j-130)/128);
    if(a<=0)continue;
    const d=a*a*(.77+.2*vnoise(i/12,j/4,417));
    eye.set(i,j,rgb(244,215,146,rn(185*d)));
  }
  return {top:sky.sky,windows,rim:squallRim(),eye:eye.canvas(),far:far.canvas(),crags:f.canvas(),front:u.canvas(),
    bank:squallBank(173,sea,.86),low:squallBank(479,ramp('#192839 #203348 #2b4157 #3a526a #49647d #627e90 #7f99a5 #aab9ba')),
    nest:squallBank(544,ramp('#172432 #213146 #283f55 #37506d #4b6a83 #608094 #84a1af #b4c7c9'),1.14),
    lip:squallBank(251,ramp('#0b1220 #111e30 #192840 #243850 #354c65 #466078 #61839b #81a0b0'),.62)};
}
function squallLoop(cv,u,y,w){
  const x=rn((u%cv.width+cv.width)%cv.width);
  for(let i=-x;i<w;i+=cv.width)g.drawImage(cv,i,y);
}
function squallFar(ex,eh,w,gy){
  const q=W.north?.horizon;if(!q)return;
  const t=G.calm?0:G.t, y=gy+rn(eh*.06),m=ex+w*.5;
  const cloud=smooth((m-2220)/628),flame=smooth((m-3020)/310);
  const r=northR();
  g.save();
  northPixel(0,0,w,V.h+1,murkInk('north.horizon.top','#101929'));
  const edge=gy-q.top.height+rn(eh*.03),scroll=ex*.041+t*6.37;
  if(edge>0){
    const high=q.top.rim(edge);
    squallLoop(high,scroll,edge-high.height,w);
  }
  squallLoop(q.top,scroll,edge,w);
  g.globalAlpha=clamp(.97-.84*cloud+.43*flame,0,1);
  g.drawImage(q.eye,rn(w*.69-ex*.077-105),y-189);
  g.globalAlpha=1;
  g.drawImage(q.far,rn(-ex*.13),gy-204+rn(eh*.13));
  g.drawImage(q.crags,rn(-ex*.256),gy-230+rn(eh*.256));
  squallLoop(q.bank,t*9.5+ex*.342,gy-77+rn(eh*.342),w);
  if(r?.shed>0)wireShadow(r,ex,w,gy+rn(eh*.37));
  const bx=rn(-ex*.538),by=gy-242+rn(eh*.538);
  g.drawImage(q.front,bx,by);
  squallWindows(q,r,bx,by,w,t);
  r?.skyline?.draw(ex,w,gy-34+rn(eh*.54));
  squallLoop(q.low,t*11.7+ex*.627,gy-25+rn(eh*.627),w);
  if(cloud>0){
    g.globalAlpha=cloud;
    squallLoop(q.nest,t*15.3+ex*.72,gy-105+rn(eh*.72),w);
    g.globalAlpha=.22*cloud;
    northPixel(0,0,w,V.h+1,'#152341');
    g.globalAlpha=1;
  }
  if(flame>0){
    g.globalAlpha=.6*flame;
    g.drawImage(q.eye,rn(w*.89)-136,y-181);
    g.globalAlpha=1;
  }
  if(!G.calm&&r?.sheet>0){
    g.globalAlpha=.33*r.sheet;
    northPixel(0,0,w,V.h+1,'#c4f6ff');
    g.globalAlpha=1;
  }
  g.restore();
}

/* Крупные глыбы. Столб под ногами расколот по спайке базальта.
   Промежутки между верхними плитами дают меру длины прыжка. */
function squallFacet(b,x,y,w,h,seed,r,top=1){
  const R=rng(seed), k=rn(w*R.range(.21,.57)),a=R.int(1,4),m=R.int(-3,4),tilt=R.int(-5,5);
  const c=[x,y+a,x+k,y+m,x+w-5,y+1,x+w,y+8,x+w+tilt,y+h-5,x+w-k*.44,y+h+4,x+tilt,y+h-7];
  b.poly(c,(u,v)=>{
    const f=(v-y)/h,d=u-x-f*tilt;
    const vein=vnoise((d+v*.046)/7,v/13,seed),cut=vnoise(d/22,v/4,seed+7);
    const lit=d<k+vein*3+m*f;
    let n=lit?4:2;
    if(d<3)n--;
    if(cut>.79&&vein>.5||vein>.8)n++;
    if(vein<.24)n--;
    if(lit&&d>k-2&&d<k)n++;
    if(v-y<4+cut*3+Math.abs(d-k)*.15)n=lit?5:4;
    if(f>.32)n--;if(f>.8)n--;
    return r[clamp(n,0,6)];
  });
  b.path(c,r[0]);b.line(x+tilt,y+h-7,x,y+a,r[1]);
  if(top)b.path([x+2,y+a,x+k,y+m,x+w-5,y+1,x+w-1,y+7],r[6]);
  let g=x+R.int(2,w-5);
  for(let i=8;i<h-4;i+=R.int(5,13)){
    const u=g+R.int(-3,3);
    b.line(g,y+i-3,u,y+i+2,r[1]);b.set(u+1,y+i,r[4]);
    g=clamp(u,x+2,x+w-4);
  }
}
function squallGround(f,lo,hi,seed){
  const R=rng(seed),r=STORM.stone,z=STORM.slate,at=x=>FRONT_UP-rn(heightAt(x));
  for(let i=lo;i<hi;i++){
    const u=at(i),end=Math.min(i-lo,hi-i);
    f.rect(i,u,1,f.h-u,(x,y)=>end<1+(y-u)*.12?0:r[1]);
  }
  for(let j=2;j>=0;j--){
    let x=lo+3+j*5;
    while(x<hi-8){
      const w=Math.min(R.int(20,54),hi-x);
      const H=R.int(38,88),uy=R.int(19,31);
      const v=at(x)+[7,H-uy,H+16][j];
      squallFacet(f,x,v,w,H,x+j*235,(x+seed)%5>2?r:z);
      x+=w-R.int(0,4);
    }
  }
  // Передний ряд плоских камней повторяет наклон суши, даже там,
  // где плита пересекает начало подъёма или самый край расщелины.
  let x=lo;
  while(x<=hi){
    let w=Math.min(R.int(15,35),hi-x+1);
    if(w+7>=hi-x)w=hi-x+1;
    const h=R.int(6,13),k=R.int(0,2);
    for(let i=0;i<w;i++){
      const X=x+i,y=at(X),a=i/w;
      const d=h+rn(vnoise(X/6,x,seed)*4-2-Math.abs(a-.58)*6);
      for(let j=0;j<=d;j++){
        const n=vnoise((X-j)/7,j/6,x),wet=hash2(X,j,13);
        const t=i===w-1||i+j<2||d===j?0:i===0?2:j===0?6+(wet>.77):j<3?4+k:j>=d-2?1:2+Number(n>.62)+Number(n>.85);
        f.set(X,y+j,(x%2?r:z)[t]);
      }
      if(R()<.21)f.set(X,y-1,r[R.int(4,6)]);
      if(R()<.16)f.set(X,y+1,z[7]);
    }
    x+=w;
  }
}
function squallCut(f){
  const pit=[[0,PITS[0].x0],[PITS[0].x1,PITS[1].x0],[PITS[1].x1,STORM.start],[STORM.end,LEVEL_W-1]];
  for(const [a,z] of pit)squallGround(f,a,z,z*61);
  // За порталом кончается земля. Тонкая освещённая полоса отмечает
  // поверхность тучи, края пены в отрисовке идут только ниже ступней.
  // Крайние плиты уже положены. На стыке растворяется толща тучи,
  // а освещённая нить наверху тянется вплоть до камня.
  for(let x=STORM.start+1;x<STORM.end;x++){
    const y=FRONT_UP,d=Math.min(x-STORM.start,STORM.end-x),w=clamp(d/24,0,1);
    const a=rn(5+10*fbm(x/26,2,347)),u=vnoise(x/14,3,118);
    for(let j=0;j<=a;j++){
      const k=j/a,c=STORM.snow[clamp(rn(5-4*k+u*1.3),0,7)];
      const edge=j?w:.88+.12*w;
      f.set(x,y+j,(c&0xffffff)|(rn((1-k*k)*209*edge)<<24));
    }
    if(u>.47)f.set(x,y,STORM.snow[6]);
  }
}
function squallLip(X,Y,w){
  if(X(STORM.start)>w||X(STORM.end)<0)return;
  const q=W.north?.horizon;if(!q)return;
  const t=G.calm?0:G.ft,lo=Math.max(-2,X(STORM.start-8)),hi=Math.min(w,X(STORM.end+7)),y=Y(0);
  g.save();
  // Под воротами туча огибает выступы скалы ступеньками, как
  // ручная пиксельная маска. Снимем её край глубже внизу.
  const west=X(STORM.start),east=X(STORM.end);
  g.beginPath();
  const edge=[1,3,7,9,15,12,17,26,23,20,28,34,32,31,42,45,46,57,51,60];
  for(let i=0;i<edge.length;i++){
    const a=west-edge[i],d=east+edge[i];
    g.rect(a,y+1+6*i,d-a,i===edge.length-1?V.h:6);
  }
  g.clip();
  // Ближние клубы идут быстрее дальних, у ступней пена рассеивается.
  squallLoop(q.low,V.ex+t*18,y-5,w);
  squallLoop(q.lip,V.ex+t*29,y+14,w);
  for(let i=0;i<64;i++){
    const k=hash2(i,41,910),x=hi-((i*37+k*80+t*(14+k*27))%754);
    if(x<lo-13)continue;
    const v=y+1+rn(k*12+Math.sin(k*62+t)*2);
    g.globalAlpha=.35*(1-k);
    northPixel(x,v,rn(4+k*13),1,'#c7e4f0');
  }
  g.restore();
}

// Ближний уступ перед дорогой выводим от края кадра. На высоком
// телефоне за ним больше скалы, под валунами нет просвета.
function squallRim(){
  const d=ramp('#050913 #080e17 #0c131e #101b25 #14242d #1c3037 #294048 #344d54');
  return [283,590,1141,1541,1990].map((x,i)=>{
    const b=new Buf(216,130),R=rng(x*41);
    for(let j=0;j<2;j++){
      let u=8+j*4;
      for(let k=0;k<6;k++){
        const w=Math.min(R.int(24,41),b.w-u-2),t=smooth(Math.abs(u-92)/90);
        const h=rn(lerp(R.int(51,99),3,t)*(j?.55:.82));
        if(w<10||h<8){u+=w;continue;}
        squallFacet(b,u,b.h-h,w,h+13,k+552*i+j*81,d,0);
        u+=w-4;
      }
    }
    const ink=d[0];
    b.map((c,u,v)=>mix(c,ink,.19+.51*smooth((v-72)/56)));
    return {x,cv:b.canvas()};
  });
}
function squallEdge(w){
  const cam=V.ex+V.w*.5;
  for(const a of W.north.horizon.rim){
    const c=a.cv,x=farX((a.x-cam)*1.39+V.w/2-c.width/2);
    if(x>w||x+c.width<0)continue;
    const y=farY(Math.max(V.gy+V.eh*.55-24,V.h-c.height+6));
    g.drawImage(c,x,y);
  }
}

async function bakeSquall(step){
  const w={},l=w.north={id:'storm',seed:991,lit:'#cfebff',w:LEVEL_W,r:STORM.stone,sky:STORM.sea,live:[],pits:PITS,
    y:Int16Array.from({length:LEVEL_W},(_,i)=>rn(heightAt(i))),flags:[],lights:[],guides:[]};
  const blank=new Buf(1,1).canvas();blank.base=0;
  Object.assign(w,{sky:blank,skyDusk:blank,far:blank,near:blank,hill:blank,mid:blank,fog:blank,dark:blank,dark2:blank});
  await step(.25);
  l.horizon=squallHorizon();
  await step(.51);
  const b=new Buf(LEVEL_W,WORLD_UP+167),f=new Buf(LEVEL_W,FRONT_H),at=x=>WORLD_UP-l.y[x];
  squallCut(f);await step(.63);
  squallScenery(l,b,at);
  for(const [x,w,h] of [[15,32,14],[86,19,7],[260,34,11],[378,42,16],[508,27,9],[714,45,19],[796,17,7],[884,34,15],[983,21,9],[1335,37,11],[1458,26,13],[1567,51,14],[1805,27,8],[1936,28,17],[2174,32,9],[2341,44,12],[2520,47,19]]){
    shrub(x,w,h,1529+x,{r:x===378||x===1458?HUE.rust:HUE.teal,berry:x%2===0});
  }
  perch(b,at);w.back=b.canvas();w.front=f.canvas();await step(.92);
  return w;
}
function squallBack(X,Y,w,dt,SX,SY){
  squallLiving(X,Y,w);
  sagaBehind(X,Y,w,dt,SX,SY);
}
function squallFront(X,Y,w,dt,SX,SY,show,vis){
  squallLip(X,Y,w);
  squallBrackets(X,Y,w);
  squallEdge(w);
  sagaFront(X,Y,w,dt,SX,SY,show,vis);
}
(function climbStorm(){
  const d=LANDS.storm,t=d.tables;
  t.FORE=[[115,'top',2],[717,'top',2]];
  t.RAVENS=[[98,135],[665,110],[885,43],[1423,188],[1567,131],[2035,123],[2367,92]];
  t.MISTS=[];t.SHAFTS=[];
  t.PUDDLES=[[320,34],[576,16],[689,40],[902,26],[1481,48],[1630,24],[2126,34],[2390,18],[2490,31]];
  t.AIR=[[0,'#e4ddd4','#938d90','#100b0b',.26],[566,'#dfe5eb','#7d849d','#090914',.51],
    [1200,'#d7e3e7','#8d868a','#0d0b13',.71],[1560,'#dedbe2','#87838e','#140d0b',.36],
    [2000,'#c7d7e8','#878a94','#0a0c1a',.91],[2460,'#cdcde0','#7e7b90','#100f1a',.46],
    [2740,'#e2eeff','#7986a9','#0d0e18',.24],[3370,'#dbd5d4','#9a8b8b','#1b0e06',.12]
  ].map(([x,mul,low,sun,rain])=>({x,mul,low,sun,dark:.62,rain}));
  Object.assign(d,{indoor:true,soilDepth:1800,gold:NONE,dust:NONE,water:null,
    build:bakeSquall,far:squallFar,back:squallBack,front:squallFront,glare:'#95ccf3',
    hush:()=>1.44,rays:[],dusk:()=>1,lays:[[.13,0],[.256,0],[.342,0],[.538,0]]});
  d.sow=(R,put,free)=>{
    for(let i=12;i<2592;i+=R.int(7,18)){
      if(!free(i)||nearPit(i,6)||STORM.rods.some(x=>Math.abs(x-i)<20)||i>1110&&i<1430||vnoise(i/42,8,66)<.36)continue;
      put(0,i,R.pick([5,6,7,8]));if(R()<.51)put(1,i+3,11);
    }
  };
  d.nums.WORLD_UP=406;
  d.fence=f=>{
    if(f.boss||f.ledge)return;
    for(const p of PITS){
      if(f.lo===p.x1+15)f.lo+=23;
      if(f.hi===p.x0-15)f.hi-=23;
    }
  };
  d.focusHeight=()=>{
    // Обе фазы держим на одной высоте. Под ногами видны метки разрядов.
    if(G.inBoss)return clamp(181-V.gy,0,Math.max(0,V.h-V.gy-39));
    const k=clamp((-P.y-heightAt(P.x))/72,0,1);
    const top=Math.max(40,203-V.gy-heightAt(P.x));
    const base=top*smooth((k-.4)/.6)*smooth((P.x-1040)/96)*smooth((1515-P.x)/96);
    return brassFocus(northR(),base);
  };
})();
