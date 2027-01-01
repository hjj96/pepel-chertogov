'use strict';
/* Две задние решётки для бойцов, две преграды по краям для зрителей. */
function cupPin(b,x,y,r=2){
  const c=COPPER.ox;
  b.ellipse(x,y+1,r+.7,r+.7,c[0]);
  b.ellipse(x,y,r,r,(u,v)=>tn(c,4.6-.8*(u-x+v-y)));b.set(x-1,y-1,c[6]);
}
function cupSash(b,x,y,w,h,lean=1){
  const r=COPPER.red,m=COPPER.ox;
  for(let i=0;i<w;i++){
    const u=x+i,n=rn(h-8*Math.abs((2*i+1)/w-1)-(i%5===3?2:0)),p=rn(1.6*Math.cos(i*.44));
    for(let j=0;j<n;j++){
      const v=y+j;
      b.set(u+rn(lean*j/28),v,(i===1||i===w-2||n-j===4)?m[4]:tn(r,2.7+.6*p-j/h));
    }
  }
  b.line(x-3,y-1,x+w+3,y-1,m[1],3);b.line(x-3,y-2,x+w+3,y-2,m[4]);
  runeStroke(b,x+rn(w/2),y+9,lean>0?5:3,4,m[5]);
}
// Наклонные тесины идут внахлёст. Края кровли выступают над
// резным торцом, а звери на коньке вырезаны из концов стропил.
function cupRoof(b,x,y,w,h,seed){
  const r=COPPER.wood,m=COPPER.ox,f=COPPER.iron,R=rng(seed),top=y-h,loft=w>80;
  const edge=i=>top+rn(h*i/w);
  staves(b,x-w+4,x+w-3,top,y+2,seed+7,{k:1.9,w:7,r,miss:(u,v)=>v<edge(Math.abs(x-u))});
  for(const d of [-1,1]){
    const a=x+d*(loft?54:39),z=x+d*(loft?26:15),v=edge(Math.abs(z-x));
    brace(b,a,y,z,v,7,seed+d,{r,k:-1});
    if(loft){
      stanchion(b,a,y,edge(54),6,seed,{r,k:-1});
      // Слуховые окна на чердаке оружейной.
      const u=x+d*31;
      b.rect(u-9,y-20,19,17,r[0]);
      for(let j=-1;j<=1;j++){
        const t=u+j*5;
        b.rect(t-1,y-17,3,13,(i,v)=>tn(m,3+(v-y+16)/6-(i===t+1)));
        b.rect(t-1,y-11,3,2,r[1]);
      }
      joist(b,u-12,u+13,y-5,4,u,{r,k:-1});
    }
    // Кромка каждого ряда видна в косом свете над трибунами.
    for(let i=w-4;i>=-2;i-=6){
      const u=x+i*d,t=edge(i),l=R.int(1,3);
      b.line(u,t-9,u+6*d,t+1,f[0],8);
      b.line(u,t-10,u+6*d,t,f[l],5);
      b.line(u-d,t-12,u+3*d,t-10,f[l+2]);
      b.line(u-2*d,t-10,u+3*d,t-2,f[l+1]);
    }
    const e=x+w*d;
    b.line(x,top+2,e,y+2,r[0],10);
    brace(b,x,top,e,y,7,seed+d,{r,k:-1});
    b.line(x,top-3,e,y-3,m[5]);
    b.line(x,top+1,e,y+1,m[1]);
    for(let i=loft?16:21;i<w-3;i+=19){
      const u=x+d*i,t=edge(i);
      b.line(u+d,t-4,u-d,t+3,f[1],4);
      b.line(u+d,t-5,u-d,t+2,f[4]);cupPin(b,u,t,1.3);
    }
  }
  carvedBeam(b,x-w,x+w,y,9,{dim:.44,p:12});
  for(const d of [-1,1]){
    beamWolf(b,x+(w-5)*d,y+3,d,.56,.45);
    const u=x+d*13;
    brace(b,x-d*8,top+4,u,top-15,6,seed+d,{r});
    b.line(x-d*7,top+1,u,top-18,m[4]);
    beamWolf(b,u,top-15,d,.6,.1);
  }
  stanchion(b,x,y+7,top-7,10,seed,{r});
  for(const t of [top-4,y+2]){
    b.rect(x-7,t-3,15,7,f[1]);b.rect(x-7,t-3,15,1,m[4]);
    cupPin(b,x,t,2.4);
  }
  if(loft){
    b.ellipse(x,y-17,14,14,r[0]);cupWard(b,x,y-18,12,1);
  }
}
function cupTotem(b,x,y,boar){
  const c=COPPER.ox,f=COPPER.iron;
  // Правые ворота — клык, левые — волчье ухо. Ближние плоскости
  // масок отлиты из светлой меди, у щёк осталась тёмная окалина.
  b.ellipse(x,y,20,19,c[0]);b.ellipse(x,y,19,18,c[3]);
  b.ellipse(x,y,17,16,f[1]);
  for(const d of [-1,1]){
    const p=(...l)=>l.map((n,i)=>i%2?n+y:x+n*d),l=d<0?1:0;
    b.poly(p(0,-11,5,-11,16,-18,14,-4,17,4,9,10,4,15,0,15),c[1+l]);
    b.poly(p(5,-9,15,-16,11,-4),c[4+l]);
    b.poly(p(9,-9,14,-14,11,-7),c[1]);
    b.poly(p(0,-12,6,-11,14,-4,5,0,0,5),c[3+l]);
    b.poly(p(0,-10,7,-8,12,-4,5,-1),c[2+l]);
    b.poly(p(2,1,7,-1,12,-1,8,2,3,3),f[0]);
    b.path(p(2,2,5,-2,14,-4,13,-2,7,0),c[5]);
    b.rect(x+(d<0?-8:6),y+1,2,1,c[7]);
    b.poly(p(10,2,15,-1,14,6,6,12,8,7),c[3+l]);
    b.path(p(15,-1,12,4,8,8),c[5]);
    b.poly(p(0,-8,3,1,6,9,3,14,0,14),c[3+l]);
    if(boar){
      b.poly(p(4,10,10,9,16,5,17,1,17,10,12,14,6,14),c[4]);
      b.path(p(5,12,11,11,15,8,17,2),c[7],2);
    }else b.path(p(4,8,7,6,8,11,6,15,6,11),c[6]);
  }
  b.path([x,y-11,x,y+6],c[5]);
  b.ellipse(x,y+9,boar?7:4,boar?4:3,f[0]);
  b.line(x-3,y+7,x+2,y+7,c[4]);
  if(boar)for(const d of [-1,1])b.ellipse(x+d*2.7,y+9,1.3,1.8,c[2]);
}
function cupPort(b,x,y,j){
  const r=COPPER.wood,m=COPPER.ox,f=COPPER.iron;
  b.rect(x-48,y-78,96,79,r[0]);b.rect(x-31,y-76,62,76,f[0]);
  // За решёткой ступени уходят к узкому дальнему проходу.
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const u=x+d*(24-i*5),v=y-68+7*i;
      b.rect(u-2,v,5,64-i*10,f[1]);b.rect(u-d,v,1,62-i*10,r[3]);
      b.line(u,v+11,u-d*11,v,r[3],2);
      b.line(u,v,x,v,f[1],4);
      b.rect(u-2,v+15,5,2,m[2]);
    }
  }
  for(let i=0;i<6;i++){
    const n=28-i*3;
    b.rect(x-n,y-i*3-3,2*n+1,3,f[1]);
    b.rect(x-n,y-i*3-3,2*n+1,1,r[i<3?4:2]);
  }
  for(const d of [-1,1]){
    const a=x+d*40,z=x+d*20,t=y-29;
    b.path([z+7*d,t+18,z,t+7,z,t+1],f[1],4);
    b.path([z+7*d,t+15,z,t+7,z,t+2],f[4]);
    b.poly([z-5,t,z+5,t,z+3,t+6,z-3,t+6],m[2]);
    b.rect(z-6,t-1,12,2,m[4]);b.rect(z-4,t+2,8,2,f[2]);b.set(z,t+4,m[5]);
    b.line(x+d*15,y-74,a,y-55,r[2],6);
    hallColumn(b,a,y,17,88,x+d,{bands:[[4,9],[60,8]],dim:.68});
    hallCap(b,a,y-78,18,.75);
    for(const z of [11,60])cupPin(b,a,y-z);
    b.rect(x+27*d-3,y-67,6,65,f[1]);b.rect(x+26*d-2,y-64,3,58,f[2]);
    b.line(x+25*d,y-68,x+25*d,y-4,r[4]);
    cupSash(b,a-6,y-54,13,35,-d);
    for(const i of [-1,1])cupPin(b,a+i*6,y-55,1.3);
    // Железные башмаки направляющих врезаны в порог.
    for(const v of [y-65,y-11]){
      b.rect(x+d*29-3,v,7,9,f[1]);b.rect(x+d*29-3,v,7,1,m[4]);
      cupPin(b,x+d*30,v+4,1.5);
    }
    b.rect(a-13,y-5,27,6,f[2]);b.rect(a-13,y-5,27,1,m[3]);
    b.rect(a-10,y-9,21,4,f[2]);b.rect(a-10,y-9,21,1,m[4]);
  }
  cupRoof(b,x,y-86,58,j?33:29,x);
  b.rect(x-53,y-79,107,6,r[2]);b.rect(x-52,y-79,104,1,m[4]);
  // Поперечина закрывает верхний край скользящей решётки.
  joist(b,x-32,x+33,y-73,10,x,{r,k:-2});
  b.rect(x-29,y-65,59,2,m[3]);
  b.ellipse(x,y-86,22,22,r[0]);
  cupTotem(b,x,y-88,j);
  for(const d of [-1,1])for(let i=0;i<3;i++)cupPin(b,x+d*(25+i*10),y-76,1.6);
}
function cupGrate(){
  const b=new Buf(54,80),r=COPPER.iron,c=COPPER.ox;
  for(let i=0;i<7;i++){
    const x=3+8*i;
    b.rect(x-2,1,5,70,r[0]);b.rect(x-1,1,3,69,r[2]);
    b.rect(x-1,1,1,69,r[3]);
    b.poly([x-3,68,x+4,68,x+1,78],r[2]);
    b.line(x-2,68,x,76,r[4]);
  }
  for(const y of [7,26,54,65]){
    b.rect(0,y-1,54,5,r[0]);b.rect(1,y,52,3,r[3]);b.rect(0,y,52,1,r[4]);
    for(let i=3;i<54;i+=8){b.rect(i-1,y+1,2,2,c[1]);b.set(i-1,y+1,c[4]);}
  }
  return b.canvas();
}
function cupDepot(b,x,y){
  const r=COPPER.wood,m=COPPER.ox;
  // У очага коновязь, за ней прилавок. Свидетельство Снорри
  // остаётся и тогда, когда сам он ещё в дороге.
  b.rect(0,y-87,186,87,r[0]);
  staves(b,0,186,y-87,y,7541,{w:9,k:2.2,r});
  // Один косяк под коньком несёт и конец прилавка. Подкосы
  // с двух сторон проёма сходятся с нижней гранью притолоки.
  const wood={r,k:-1};
  b.rect(16,y-64,60,64,r[0]);
  for(let i=0;i<4;i++)joist(b,22+i*2,72-i*2,y-5-i*4,4,7542+i,{r,k:-3});
  for(const [u,d] of [[16,1],[76,-1]])brace(b,u,y-40,u+d*19,y-61,6,u,wood);
  joist(b,15,79,y-62,7,7546,wood);
  joist(b,76,185,y-26,6,7547,wood);
  for(const u of [16,76,185]){
    hallColumn(b,u,y,u===185?9:12,88,u,{bands:[[4,6],[54,6]],dim:.79});hallCap(b,u,y-79,13,.4);
  }
  for(const u of [46,109,150]){
    b.rect(u-1,y-80,3,6,r[4]);hallShield(b,u,y-71,8,u,.5);
  }
  // Дубовый прилавок выступает на два коротких консольных бруса.
  for(const u of [89,172]){
    brace(b,u,y-7,u+(u===89?15:-15),y-23,5,u,wood);
    stanchion(b,u,y,y-22,5,u,wood);
    cupPin(b,u,y-9,1.4);
  }
  joist(b,81,181,y-26,6,7833,{r});
  for(const u of [89,172])cupPin(b,u,y-23,1.5);
  // Два копья на стенных скобах над прилавком.
  for(const u of [109,150])stanchion(b,u,y-33,y-57,5,u,wood);
  for(const h of [40,51]){
    const v=y-h;
    b.rect(99,v-1,64,4,r[0]);b.rect(99,v-1,64,2,r[4]);
    b.line(100,v-1,162,v-1,r[5]);
    b.poly([161,v-1,166,v-3,175,v,166,v+3,161,v+1],COPPER.iron[3]);
    b.path([161,v-1,166,v-3,174,v],COPPER.iron[5]);
    for(const u of [109,150]){
      b.rect(u-2,v-2,5,5,m[1]);b.rect(u-1,v-2,2,4,m[3]);b.set(u-1,v-2,m[5]);
    }
  }
  for(const u of [16,76,185]){
    for(const d of [-1,1]){
      if(u===185&&d>0||u===16&&d<0)continue;
      brace(b,u,y-61,u+20*d,y-80,6,u,{r,k:-1});
    }
    b.rect(u-5,y-85,11,13,COPPER.iron[1]);cupPin(b,u,y-75,2);
    b.rect(u-7,y-63,15,5,m[1]);b.rect(u-7,y-63,15,1,m[4]);
    cupPin(b,u,y-61,1.6);
  }
  cupRoof(b,75,y-87,122,51,7543);
}
function cupBanks(b,y){
  const r=COPPER.wood,m=COPPER.ox;
  staves(b,0,LEVEL_W,y-44,y+2,7591,{r,k:2,w:9});
  for(let i=0;i<LEVEL_W;i+=79){
    brace(b,i,y-34,i+32,y-4,6,i,{r,k:-1});
    stanchion(b,i,y+1,y-49,10,i,{r,k:-1});
    b.rect(i-6,y-50,13,5,r[1]);b.rect(i-6,y-50,13,1,m[4]);
    b.rect(i-5,y-38,11,6,r[3]);
  }
  for(const u of [7,41]){
    b.rect(0,y-u,LEVEL_W,4,r[0]);b.rect(0,y-u,LEVEL_W,1,r[3]);
  }
  b.rect(0,y-45,LEVEL_W,2,r[4]);b.rect(0,y-44,LEVEL_W,1,m[2]);
  for(let i=0;i<LEVEL_W;i+=79){
    b.rect(i-4,y-44,9,10,r[1]);b.rect(i-4,y-44,9,1,r[4]);
    cupPin(b,i,y-40,1.6);cupPin(b,i+31,y-5,1.4);
  }
  for(const [j,x] of COPPER.doors.entries())cupPort(b,x,y,j);
  cupDepot(b,61,y-8);cupDais(b,COPPER.bell,y);
  // Левая преграда приходится на край пандуса. Губки обеих прорезей
  // идут по доскам, без щели с низкой стороны.
  for(const x of COPPER.stops){
    for(let i=-14;i<=14;i++){
      const v=y+rn(ground(x+i));
      b.rect(x+i,v-3,1,4,r[0]);b.set(x+i,v-3,m[3]);b.set(x+i,v-1,m[4]);
    }
    for(const d of [-1,1]){
      const u=x+d*12;
      b.rect(u-2,y+rn(ground(u))-5,5,6,r[2]);cupPin(b,u,y+rn(ground(u))-3,1.4);
    }
  }
  b.map((c,u,v)=>mix(c,r[0],.17+.18*smooth((v-y+68)/44)));
}
function cupTimber(){
  const b=new Buf(LEVEL_W,FRONT_H),c=COPPER,R=rng(7544);
  const a=c.ox,r=c.wood,I=c.iron,y=FRONT_UP;
  b.rect(0,y,LEVEL_W,FRONT_H-y,I[0]);
  // Левые стойки доходят до одного цоколя, в том числе под пандусом.
  // В погребе тот же настил несут настоящие столбы из cupCellar.
  staves(b,0,c.lo,y+13,y+c.depth,7545,{w:17,k:1.55,r});
  b.rect(0,y+c.depth,c.lo,2,I[1]);b.rect(0,y+c.depth,c.lo,1,I[3]);
  b.rect(c.lo,y,c.hi-c.lo,c.depth,0);
  const posts=[];
  for(let i=0;i<c.lo;i+=79){
    const Y=y+ground(i);
    posts.push(i);
    for(const d of [-1,1]){
      const u=Math.min(i+36*d,c.lo-7),v=y+ground(u)+21;
      b.line(i,Y+72,u,v,r[0],13);
      b.line(i,Y+71,u,v,r[2],8);
      b.line(i-3*d,Y+66,u-4*d,v,r[3],2);
    }
    hallColumn(b,i,y+c.depth,13,c.depth-ground(i)-4,7546+i,{bands:[[94,8],[111,6]],dim:1});
  }
  posts.push(...c.walls);
  b.rect(c.lo,y+24,c.hi-c.lo,10,r[0]);
  b.rect(c.lo,y+25,c.hi-c.lo,5,r[1]);b.rect(c.lo,y+29,c.hi-c.lo,1,r[3]);
  for(const [x0,x1] of [[0,LEVEL_W],[c.lo,c.hi]]){
    // На спуске от рога кромка, насечки и медные ромбы идут по одной доске.
    const top=x0===0,level=x=>y+(top?rn(ground(x)):c.depth);
    for(let i=x0;i<x1;i++){
      const v=level(i);
      if(!top)b.rect(i,v+8,1,FRONT_H-v,I[0]);
      const n=vnoise(i/43,17,7547),cut=i%41===0||posts.includes(i);
      b.rect(i,v,1,26,r[0]);
      b.rect(i,v,1,cut?1:4,cut?r[2]:tn(r,3+n*2));
      if(!cut)b.set(i,v,tn(a,n*2+3+(R()>.91)));
      for(let j=6;j<23;j++){
        const f=vnoise((i+14)/22,j/1.6,7548)+.3*n;
        b.set(i,v+j,tn(r,1+f*2-(i%79<2?1:0)));
      }
      b.set(i,v+6,r[4]);b.set(i,v+21,r[4]);b.set(i,v+23,r[2]);
    }
    for(const [j,x] of posts.entries()){
      if(x<x0||x>=x1)continue;
      const v=level(x),z=posts[j+1]??x1;
      // Тяжёлая оковка над стойкой, узкие накладки в длинном пролёте.
      const spans=Math.max(1,rn((z-x)/72));
      for(let k=1;k<spans;k++){
        const u=x+rn(k*(z-x)/spans);
        b.rect(u-3,v+5,7,20,I[1]);b.rect(u-2,v+6,5,17,I[2]);
        cupPin(b,u,v+9,1.3);cupPin(b,u,v+20,1.3);
      }
      if(!top){b.rect(x-4,v+5,9,20,r[1]);cupPin(b,x,v+9);cupPin(b,x,v+18);continue;}
      b.rect(x-7,v+5,15,20,I[1]);b.rect(x-6,v+5,13,20,I[3]);
      b.rect(x-5,v+6,10,19,I[2]);
      b.poly([x-7,v+24,x+8,v+24,x+1,v+32],I[2]);
      b.path([x-7,v+5,x-7,v+24,x,v+32,x+7,v+24,x+7,v+5],I[4]);
      for(const d of [-1,1])cupPin(b,x+d*3,v+8,1.3);
      cupPin(b,x,v+22,2);
      if(x>=235&&z<=c.hatch){
        for(let i=0;i<spans;i++){
          const mid=x+rn((i+.5)*(z-x)/spans),n=Math.floor(((z-x)/spans-30)/22);
          for(let k=-n;k<=n;k++){
            const u=mid+k*11,p=level(u)+11+(Math.abs(k)%2)*2;
            b.path([u-4,p+1,u,p-3,u+5,p+1,u,p+5,u-4,p+1],a[1]);
            b.set(u,p+1,a[3]);
          }
        }
      }
      for(let i=0;i<5;i++){
        const u=x+R.int(11,67),w=R.int(4,14);
        if(u+w<z-8){
          const shade=r[R.int(1,3)];
          for(let j=u;j<=u+w;j++)b.set(j,level(j)+9+i*2,shade);
        }
      }
    }
  }
  // Оставляем сквозной лаз. Цепь и ступени непрерывны до самого низа,
  // идущего по ним рыцаря не закрывает лицевая доска.
  for(const d of [-1,1]){
    const x=c.hatch+d*17;
    b.rect(x-2,y,5,34,I[1]);b.rect(x-1,y+1,3,30,I[3]);
    b.rect(x-2,y+1,5,2,a[3]);b.line(x-d,y+4,x-d,y+29,I[5]);
    for(const dy of [6,25])cupPin(b,x,y+dy,1.3);
  }
  b.rect(c.hatch-14,y,29,34,0);
  for(const x of [...c.lamps,...c.shields.map(p=>p[0])]){
    b.rect(x-3,y+21,7,14,I[1]);b.rect(x-2,y+22,5,11,I[3]);
    b.rect(x-2,y+29,5,5,I[1]);b.line(x-2,y+33,x+2,y+33,a[4]);
    cupPin(b,x,y+24,1.45);
  }
  return b.canvas();
}
function cupLaurel(done){
  return made0('cupLaurel'+Number(!!done),()=>{
    const b=new Buf(42,53),x=21,y=30,c=COPPER.ox,f=COPPER.iron;
    for(const d of [-1,1]){
      b.line(x+d*5,y+2,x+d*12,y+20,c[1],5);
      b.line(x+d*5,y+2,x+d*12,y+20,c[3],2);
    }
    b.rect(5,49,32,3,c[0]);b.rect(7,48,28,2,c[3]);
    hallShield(b,x,y,17,1,.05);
    b.ellipse(x,y,14,14,f[1]);
    runeStroke(b,x,y,5,7,c[done?6:4],2);
    for(const d of [-1,1]){
      const R=done?c:ramp('#272318 #423020 #574422 #755931 #917435 #ac8043 #d49843 #dcbd64');
      for(let j=0;j<8;j++){
        const q=j*.32+.43,v=rn(y+15*Math.cos(q)),u=x+d*rn(14*Math.sin(q));
        b.line(u,v,u+d*rn(4*Math.sin(q-.22)),v+rn(4*Math.cos(q)),R[2],2);
        b.line(u,v,u+d*rn(4*Math.sin(q-.63)),v+rn(3*Math.cos(q-.9)),R[4],2);
        b.set(u,v,R[6]);
      }
    }
    if(done){
      b.path([x-2,y+14,x-6,y+21,x,y+18,x+7,y+21,x+1,y+14],COPPER.red[4],2);
      b.rect(x-1,y+13,3,3,c[6]);
    }
    return b.canvas();
  });
}
async function bakeCup(step){
  const blank=new Buf(1,1).canvas();blank.base=0;
  const w={ring:{},far:blank,near:blank,hill:blank,mid:blank,fog:blank,dark:blank,dark2:blank,tufts:blank};
  const H=w.ring;
  w.sky=w.skyDusk=cupSky();H.sun=cupSun();
  await step(.15);
  H.alps=cupHill();H.dale=cupDale();
  await step(.29);
  H.fans=cupFans();H.grate=cupGrate();H.latch=layer(28,92,b=>cupLatch(b,14,90));H.marshal=cupMarshal();H.penny=[0,1].map(cupPenny);H.gong=[0,1].map(cupGong);await step(.43);
  const a=new Buf(LEVEL_W,WORLD_UP+COPPER.depth+68);
  cupBanks(a,WORLD_UP);
  cupCellar(a,WORLD_UP);H.shield=layer(42,42,b=>cupWard(b,21,21,17,.94));
  await step(.69);
  w.back=a.canvas();w.front=cupTimber();
  return w;
}
function cupBack(X,Y,w,dt,SX,SY){
  const s=northR();if(!s?.cup)return;
  for(const j of [0,1])cupMouth(s,j,X,Y,w);
  cupLocks(s,X,Y,w);
  cupCellarLife(s,X,Y,w);
  cupGallery(s,X,Y,w);sagaBehind(X,Y,w,dt,SX,SY);
}
function cupFront(X,Y,w,dt,SX,SY,show,vis){
  sagaFront(X,Y,w,dt,SX,SY,show,vis);
}
(function dressCup(){
  const d=LANDS.ring,t=d.tables,c=COPPER;
  Object.assign(d.nums,{FRONT_UP:144,FRONT_H:534,WORLD_UP:390,surfaceAt:()=> 'bridge'});
  Object.assign(d,{far:cupFar,build:bakeCup,lays:[[0,0],[0,0],[0,0],[0,0]],
    soilDepth:1384,dust:()=>true,gold:NONE,back:cupBack,front:cupFront,water:null,rays:[],dusk:()=>0,
    atEase:()=>P.y>50&&!northR()?.battle?.active,
    floorAt:(x,y)=>y>5&&x>c.lo-2&&x<c.hi+2?c.depth:ground(x),
    cameraFloor:()=>P.y>5?-c.depth*smooth((P.y-4)/99):heightAt(P.x),
    hold:x=>P.y>5?clamp(x,c.lo+13,c.hi-13):northHold(x),
    lid:(x,old,y)=>old>7&&y<75});
  t.PLACES.push(['barrel',585,{on:-144}],['crate',852,{on:-144,tag:'cup-kit'}],['jar',852,{on:-144,over:'cup-kit'}],['amphora',893,{on:-144}]);
  t.FORE=[];t.RAVENS=[];t.RATS=[];t.SHAFTS=[];t.MISTS=[];t.PUDDLES=[];
  t.AIR=[[0,'#efddc4','#9d715d',.5],[328,'#ead3bf','#8a6e68',.56],
    [661,'#ebd4c2','#957261',.52],[1080,'#e1cfc3','#716064',.59]
  ].map(([x,mul,low,dark])=>({x,mul,low,sun:'#120710',rain:0,dark}));
  for(const l of t.LADDERS)Object.assign(l,{k:'chain',r:15,noArt:true});
})();
// Холщовая кровля судейской ложи натянута на мачты с растяжками.
// Средняя дуга выше боковых, помост остаётся на просвет.
const CUP_SCONCE={dx:44,h:94};
function cupAwning(b,x,y){
  const {wood:r,red,ox:c,iron:f}=COPPER;
  for(const d of [-1,1]){
    const a=x+78*d;
    stanchion(b,a,y-75,y-126,6,a,{r});
    brace(b,a,y-87,a-d*31,y-115,5,a,{r,k:-1});
    b.line(a,y-126,a+d*26,y-114,f[0]);b.line(a,y-127,a+d*26,y-115,c[4]);
  }
  joist(b,x-82,x+83,y-119,6,x,{r,k:-1});
  for(let i=-85;i<=85;i++){
    const u=x+i,t=Math.abs(i)/85,v=y-135+rn(17*(1-(1-t)**1.55));
    const a=i/17,j=Math.floor(a),z=y-114+rn(4*Math.sin((a-j)*Math.PI));
    for(let q=v;q<z;q++){
      const k=2.8+.65*Math.sin(i*.48)+.7*(j&1)-1.2*(q-v)/(z-v);
      b.set(u,q,tn(red,k));
    }
    b.set(u,v,c[5]);b.set(u,v+1,c[2]);
    b.set(u,z-2,c[4]);b.set(u,z-1,r[0]);
    if(i%17===0)b.rect(u,v+2,1,z-v-3,red[1]);
  }
  // Две плошки в скобах на распорках освещают места у судьи.
  for(const d of [-1,1]){
    const u=x+CUP_SCONCE.dx*d,v=y-CUP_SCONCE.h+5;
    brace(b,x+78*d,v+12,u+6*d,v+2,4,u,{r,k:-1});
    b.path([x+d*78,v,u,v,u,v+3,x+d*78,v+3],r[0],3);
    b.line(u,v+2,x+78*d,v+2,c[3]);
    b.poly([u-7,v-4,u+8,v-4,u+4,v+1,u-3,v+1],f[1]);
    b.rect(u-6,v-3,13,1,c[4]);b.rect(u-2,v-5,5,2,c[2]);
    b.rect(u,v-6,1,2,f[0]);
  }
  for(const u of [x-78,x+78]){
    b.rect(u-5,y-120,11,11,f[1]);cupPin(b,u,y-114,2.5);
  }
  b.ellipse(x,y-129,8,8,r[0]);cupWard(b,x,y-130,7,1);
}
function cupDais(b,x,y){
  const c=COPPER.ox,r=COPPER.wood,f=COPPER.iron;
  cupAwning(b,x,y);
  staves(b,x-88,x+88,y-70,y-41,7550,{k:1.55,w:7,r});
  for(const d of [-1,1]){
    const a=x+d*78;
    hallColumn(b,a,y,13,91,a+22,{bands:[[4,5],[42,8],[77,5]],dim:.86});
    brace(b,a,y-18,a-25*d,y-45,8,a,{r,k:-1});
    for(const v of [y-18,y-86]){
      b.rect(a-8,v-3,17,7,f[1]);b.rect(a-8,v-3,17,1,c[4]);cupPin(b,a,v);
    }
    b.line(a,y-117,a,y-129,c[3],2);
    b.poly([a-3,y-127,a,y-138,a+4,y-127],f[1]);b.path([a-3,y-127,a,y-138,a+3,y-127],c[4]);
    b.line(a-1,y-131,a-1,y-127,c[5]);
    const v=a+d*14;
    b.line(a,y-113,a+d*29,y-113,r[0],3);b.line(a,y-114,a+d*30,y-114,c[3]);
    cupSash(b,v-9,y-112,19,54,d);
    for(let i=0;i<2;i++){
      const n=a+d*(8+13*i);
      b.rect(n,y-112,2,6,c[5]);b.rect(n,y-111,1,6,c[1]);
    }
    cupPin(b,a+d*29,y-114,1.8);
    hallCap(b,a,y-80,11,.52);
    // Поручень откинут только у места судьи.
    staves(b,x+d*47-27,x+d*47+24,y-74,y-58,7552+d,{w:6,r,k:2.1});
    b.line(a,y-76,x+d*21,y-76,r[2],4);b.line(a,y-78,x+d*21,y-78,c[3]);
    for(let i=0;i<3;i++)hallShield(b,x+d*(29+i*17),y-70,6,3*i+2,.98);
    b.rect(x+d*21-3,y-84,7,30,r[1]);b.rect(x+d*21-2,y-84,3,28,r[3]);
    cupPin(b,x+d*21,y-78,2);
  }
  b.rect(x-19,y-80,38,21,r[0]);
  carvedBeam(b,x-94,x+95,y-64,9,{dim:.48,p:14});
  // Передняя часть балкона отливает голубым. Под ней
  // почти всюду тень, чтобы красный блик врага был заметен.
  b.rect(x-98,y-59,197,17,f[1]);
  b.rect(x-96,y-59,193,1,c[4]);b.rect(x-96,y-44,193,1,r[4]);
  for(let i=-4;i<=4;i++){
    const u=x+i*21;
    b.ellipse(u,y-51,9,9,c[1]);hallShield(b,u,y-51,7,i+6,.92);
    b.line(u-3,y-59,u+3,y-59,c[4]);b.set(u-1,y-51,c[4]);
  }
  for(const d of [-1,1]){
    const a=x+96*d;
    b.rect(a-3,y-61,7,20,r[0]);b.rect(a-2,y-61,5,19,c[2]);
    for(const v of [y-58,y-45])cupPin(b,a,v,1.6);
  }
  for(const d of [-1,1]){
    const u=x+d*10;
    b.rect(u-2,y-50,5,8,f[2]);cupPin(b,u,y-48,1.5);
  }
}
function cupMarshal(){
  const b=new Buf(44,40),c=COPPER.ox,r=COPPER.red,W=COPPER.iron;
  b.poly([5,40,7,23,11,18,33,18,37,23,40,40],r[1]);
  b.poly([10,39,12,23,19,18,31,20,37,38],r[3]);
  b.path([12,22,18,28,30,18],c[4],2);
  for(const d of [-1,1]){
    b.ellipse(22+d*10,21,5,4,W[1]);b.ellipse(22+d*10,20,5,4,W[3]);
    b.path([22+d*7,19,22+d*11,17,22+d*14,19],W[5]);
  }
  b.ellipse(22,14,7,9,c[1]);b.rect(18,9,9,10,c[3]);
  b.poly([15,12,18,14,22,18,27,15,28,12,29,18,27,23,21,29,17,24,16,19],W[5]);
  b.path([16,14,19,19,22,27,25,22],W[6]);b.rect(18,12,8,2,W[0]);
  b.set(19,13,c[6]);b.set(24,13,c[6]);b.rect(21,12,2,5,c[5]);
  b.ellipse(22,9,7,6,W[3]);b.rect(14,9,16,3,c[2]);b.rect(15,9,14,1,c[4]);b.rect(21,3,2,8,c[4]);
  b.path([19,5,25,2,31,3,35,6,36,12],r[4],2);
  b.rect(17,31,10,6,c[2]);cupPin(b,22,27,2);
  b.outline(W[0]);return b.canvas();
}
function cupGong(lit){
  const b=new Buf(42,43),x=21,y=21,c=COPPER.ox,i=COPPER.iron;
  b.ellipse(x,y+1,19,19,i[0]);
  b.ellipse(x,y,18,18,(u,v)=>{
    const a=Math.hypot(u-x,v-y),q=Math.atan2(v-y,u-x);
    const k=2.2+Math.cos(q*2+.4)*.79+.56*Math.sin(1.16*a)+Number(!!lit);
    return tn(c,k+(a>16?1.48:a>13?-.4:a>12?1.2:0));
  });
  for(let j=0;j<12;j++){
    const t=j*TAU/12,u=rn(x+14*Math.cos(t)),v=rn(y+14*Math.sin(t));
    b.set(u-1,v,i[1]);b.set(u,v,lit?c[6]:c[4]);
  }
  b.ellipse(x,y,9,9,i[1]);
  b.ellipse(x,y,7,7,(u,v)=>tn(c,5.75-.04*((u-x+2)**2+(v-y+3)**2)-(lit?0:1.7)));
  b.rect(x-3,y-4,2,1,lit?c[7]:c[5]);
  return b.canvas();
}
function cupGallery(s,X,Y,w){
  const H=W.ring,C=COPPER,x=X(C.bell),y=Y(0),T=G.calm?0:G.ft;
  const b=s.battle,a=s.cup||{},lit=b?.active?!b.rest&&!b.gong:true;
  const j=Math.sin(T*1.52),back=a.chime||0;
  if(x< -132||x>w+132)return;
  for(const d of [-1,1]){
    const u=x+CUP_SCONCE.dx*d,v=y-CUP_SCONCE.h;
    fireSm.put(u,v,.32+d*.11,.44);
    glowAt(g,u,v-3,23,'247,108,32',.36+.05*Math.sin(8*T+d));
  }
  const bob=rn(j*.88),arm=smooth(a.signal||0);
  g.drawImage(H.marshal,x-22,y-99+bob);
  for(const d of [-1,1]){
    const u=x+d*10,v=y-78+bob;
    const [ex,ey,hx,hy]=bones(u,v,x+d*16,v+6-arm*(15+2*Math.sin(T*7)),6.4,6.4,d,4.6);
    for(const n of [2,1]){
      const c=n===2?'#301a20':'#793125';
      northLine(u-n,v-n,ex-n,ey-n,c,n*2+1);
      northLine(ex-n,ey-n,hx-n,hy-n,c,n*2+1);
    }
    northPixel(hx-2,hy-2,4,4,'#a36b4c');
  }
  northPixel(x-20,y-66,41,7,'#33201c');northPixel(x-20,y-66,41,1,'#a16a38');
  for(let i=0;i<9;i++){
    const u=x+(i-4)*21;
    const gold=b?.active?i<b.n-(!b.rest?1:0):i<(G.taken.ringBest||0);
    const hot=b?.active&&!b.rest&&i===b.n-1;
    if(gold||hot){
      g.drawImage(H.penny[gold?1:0],u-9,y-60);
      if(hot)glowAt(g,u,y-51,19,'248,115,31',.28+.18*Math.sin(T*5));
    }
  }
  const drift=back>0?rn(6*back*Math.sin(T*28)):0;
  let space=P.y<20?Math.abs(P.x-C.bell):90;
  for(const f of G.foes)if(!f.dead)space=Math.min(space,Math.max(0,Math.abs(f.x-C.bell)-f.r*.5));
  const shine=.43+.57*smooth((space-14)/27);
  g.globalAlpha=shine;
  for(const d of [-1,1]){
    const u=x+d*10,v=x+drift+d*9;
    northLine(u-1,y-45,v-1,y-37,'#1e1011',3);
    northLine(u,y-44,v,y-36,'#a56c3b');
    northPixel(u-1,y-45,3,2,'#b67b45');
  }
  g.drawImage(H.gong[lit?1:0],x-21+drift,y-44);g.globalAlpha=1;
  if(lit&&b?.active)addLight(C.bell,-27,62,'#ffc565',.29*shine,.17);
}
function cupPenny(k){
  const b=new Buf(18,18),c=COPPER.ox;
  hallShield(b,9,9,7,6);
  b.ellipse(9,9,6,6,k?c[3]:COPPER.red[3]);
  b.ellipse(9,9,4,4,k?c[2]:COPPER.red[2]);
  b.path(k?[5,9,8,12,13,6]:[8,5,10,8,8,12],k?c[6]:c[5],2);
  return b.canvas();
}
/* За преградой фигура проходит последние шаги в глубине. Затем
   ровно на том же месте её принимает обычный рендер бойцов. */
function cupMouth(s,j,X,Y,w){
  const u=COPPER.doors[j],x=X(u),y=Y(0);
  if(x<-106||x>w+106)return;
  const H=W.ring,a=s.cup,b=s.battle,e=b?.entry;
  const show=e&&e.j===j,r=a.open[j],n=rn(74*r);
  const F=show?clamp(e.t/e.span,0,1):0,hot=show?Math.min(1,F*5):r*.62;
  if(hot>0){
    glowAt(g,x,y-86,46,'236,65,21',hot*.54);
    for(const d of [-1,1]){
      g.globalAlpha=hot;
      northPixel(x+6*d-1,y-87,3,1,'#ffec93');g.globalAlpha=1;
    }
    addLight(u,-32,102,'#ed7431',.58*hot,.23);
    g.save();g.beginPath();g.rect(x-28,y-66,56,66);g.clip();
    glowAt(g,x,y-28,58,'191,64,16',.59*hot);
    g.globalAlpha=hot;
    for(const d of [-1,1])fireSm.put(x+d*20,y-29,j*.4+(d+1)*.07,.26+hot*.33);
    g.restore();
  }
  if(show&&e.kind!=='bones'){
    const f=e.f;
    f.draw();
    const k=smooth((F-.14)/.86),z=.52+.48*k;
    g.save();
    if(k<.77){g.beginPath();g.rect(x-29,y-69,58,70);g.clip();}
    g.globalAlpha=.28+.72*k;
    g.translate(x,y-rn(14*(1-k)));
    g.scale(f.face*z,z);g.drawImage(f.cv,-rn(f.rx),-rn(f.ry));g.restore();
  }else if(show){
    for(let i=0;i<6;i++)northPixel(x+rn(17*Math.sin(i+F)),y-rn((i*3+9*F)%13),1,2,'#efe0a5');
  }
  if(n<64)g.drawImage(H.grate,0,14+n,54,64-n,x-27,y-64,54,64-n);
}
function cupLatch(b,x,y){
  const r=COPPER.iron,c=COPPER.ox;
  for(let i=0;i<5;i++){
    const u=x+i*3-6,h=82-Math.abs(i-2)*4;
    b.rect(u-1,y-h,3,h,r[1]);b.rect(u,y-h,1,h,r[4]);
    b.poly([u-2,y-h+5,u,y-h-5,u+2,y-h+5],r[4]);
    b.line(u-1,y-h,u-1,y-h+5,c[5]);
  }
  for(const h of [61,32,14]){
    b.rect(x-10,y-h-5,21,10,c[0]);b.rect(x-9,y-h-4,19,7,c[2]);
    b.line(x-9,y-h-4,x+9,y-h-4,c[5]);
    for(const d of [-1,1])cupPin(b,x+d*6,y-h,2);
  }
  b.rect(x-12,y-8,25,9,r[0]);b.rect(x-11,y-7,23,4,c[2]);b.rect(x-11,y-7,23,1,c[4]);
}
function cupLocks(s,X,Y,w){
  const k=smooth(s.cup.shut);
  for(const u of COPPER.stops){
    const x=X(u),y=Y(ground(u));
    if(x<-30||x>w+30)continue;
    if(k<.09){
      for(const d of [-1,1])northPixel(x+12*d-1,Y(ground(u+12*d))-4,2,1,'#eca559');
    }
    if(!k)continue;
    const v=y+rn(88*(1-k));
    g.save();g.beginPath();g.rect(x-13,y-94,26,92);g.clip();
    g.drawImage(W.ring.latch,x-14,v-90);
    g.restore();
    // От тона крайних фонарей зависит, можно ли покинуть круг.
    if(v-62<y-5){
      g.globalAlpha=k;northPixel(x-4,v-62,9,3,'#b73826');northPixel(x-2,v-62,5,1,'#ffb251');
      g.globalAlpha=1;addLight(u,ground(u)+v-y-62,62,'#fe6d34',.36,.16);
    }
  }
}
