'use strict';
/* Чердак. Внизу видны те же щиты, что в первую ночь. Над ними лежит
   потемневший от копоти охлупень с отбитым крылом. Деревянные тяги
   сидят на столбах зала. Вход смотрит на сгоревший город. */
const ASH_EAVES={top:622,head:490,under:466,end:412,left:154,ridge:310,
  props:[214,344,652,984,1412,1640,1808,1997,2127,2270,2494,2886],
  cleats:[[500,116],[1092,104]],loft:300};
function ashRidge(b,U){
  const A=ASH_EAVES,w=b.w,r=FALL.wood,g=FALL.gold,Y=U-A.head;
  // Потолок продолжается в темноту. Над городом виден только свес
  // под скатом, с бронзовым зверем на торце.
  b.rect(A.left,0,w-A.left,Y+19,r[0]);
  for(let y=Y-8,k=0;y>0;k++,y-=13){
    const shift=(k%2)*37;
    for(let x=A.left-shift,i=0;x<w;x+=129,i++){
      const n=1+(hash2(k,i,4389)>.5);
      const a=Math.max(A.left,x);
      b.rect(a,y,x+127-a,11,(x0,y0)=>r[n+(y0===y+10?1:0)+(vnoise(x0/25,y0,541)>.67?1:0)]);
      for(const q of [a+4,x+122]){
        b.rect(q,y+4,2,3,r[0]);b.set(q,y+6,g[2]);
      }
    }
  }
  // Уцелевшая полоса щитов под стропилами того же чертога.
  shieldRoof(b,A.left,w,Y-11,Y-75,3901);
  for(const [i,x] of A.props.entries()){
    if(!i)continue;
    const px=A.props[i-1],m=rn((px+x)/2),h=rn(Math.min(142,32+(x-px)*.31));
    for(const z of [px,x]){
      brace(b,z,Y+1,m,Y-h,13,3230+z,{r,k:-1});
      brace(b,z,Y+1,z,Y-h-14,12,3241+z,{r,k:-1});
      brace(b,z,Y-48,z+(z< m?42:-42),Y-2,7,z+5,{r,k:-1});
    }
    if(x-px>=232){
      b.path([m-4,Y-h,m-3,Y+9,m+4,Y+9,m+3,Y-h],r[0],3);
      b.path([m-1,Y-h,m,Y+8],r[3],3);
      b.rect(m-7,Y-20,14,5,g[1]);b.rect(m-5,Y-19,10,1,g[3]);
    }
  }
  // Низкие затяжки над колоннами. Светлая грань снизу
  // ловит отсветы тех же окон, что освещают проход.
  for(const x of A.props){
    for(const d of [-1,1]){
      if(d<0&&x===FPOS.gate)continue;
      brace(b,x+d*6,Y+64,x+d*59,Y+16,14,x+d,{r,k:-1});
      b.line(x+d*5,Y+69,x+d*61,Y+19,g[3],2);
      brace(b,x+d*6,Y+50,x+d*51,Y+16,10,x+d,{r,k:-1});
      b.line(x+d*5,Y+54,x+d*54,Y+18,r[3]);
    }
    b.rect(x-9,Y+16,18,37,r[0]);
    b.rect(x-7,Y+18,14,33,r[2]);
    b.rect(x+4,Y+18,2,33,r[3]);
    hallCap(b,x,Y+24,22,1);
    beamWolf(b,x+6,Y+47,1,.75,1);
    beamWolf(b,x-6,Y+47,-1,.75,1);
    b.rect(x-11,Y+49,22,3,g[1]);
    goldKnot(b,x,Y+49,13,4);
  }
  carvedBeam(b,128,w,Y,24,{dim:1,p:14});
  for(const x of A.props){
    for(const d of [-1,1]){
      b.rect(x+d*21-2,Y-3,5,30,g[0]);
      b.rect(x+d*21-1,Y-2,3,28,g[1]);
      for(const j of [1,21])b.set(x+d*21,Y+j,g[5]);
    }
    goldKnot(b,x,Y+12,12,3,1);
  }
  for(let x=0;x<A.ridge;x++){
    const stop=clamp(rn((A.ridge-x)*.735),0,b.h);
    for(let j=0;j<stop;j++)b.d[j*w+x]=0;
  }
  brace(b,123,Y+5,346,-27,23,542,{r,k:-1});
  b.line(119,Y-5,321,-11,r[4],2);
  b.path([127,Y-4,188,Y-48,191,Y-47,252,Y-92,254,Y-94,294,Y-123],g[3]);
  // Левый кронштейн и обломанный конёк.
  brace(b,153,Y+20,187,Y+56,10,4523,{r,k:0});
  b.rect(125,Y-5,58,11,r[1]);b.rect(122,Y-3,60,2,r[4]);
  b.rect(131,Y+4,49,15,r[2]);b.rect(138,Y+17,42,3,g[1]);
  for(const x of [138,162])b.rect(x,Y-5,4,26,g[1]);
  beamWolf(b,135,Y+8,-1,1.6,.38);
  b.path([143,Y-6,124,Y-18,115,Y-32,116,Y-44,122,Y-39,124,Y-27,153,Y-15],r[3],4);
  b.path([148,Y-9,127,Y-18,118,Y-31,116,Y-41],g[3],2);
  b.path([141,Y-10,158,Y-33,164,Y-34],r[1],5);
  for(const x of [128,138,152,163,174])b.set(x,Y+12,g[5]);
}
function ashLoft(){
  const A=ASH_EAVES,U=A.top,B=new Buf(LEVEL_W,U-A.end);
  ashRidge(B,U);
  // Огни на земле остаются главным источником контраста.
  const night=hex('#090914');
  B.map((c,x,y)=>mix(hallCoal(c,.69),night,.1+.9*smooth((111-y)/111)));
  const cv=B.canvas();cv.up=U;
  return cv;
}
function ashLoftDraw(X,Y,w){
  const b=W.hall.loft;
  const x=X(0),y=Y(-b.up);
  if(y+b.height<=0)return;
  if(y>0){
    const x0=X(ASH_EAVES.ridge);
    g.fillStyle='#090914';g.fillRect(x0,0,Math.max(0,w-x0),y);
  }
  g.drawImage(b,x,y);
}

// От уха люстры до ворота идёт одна верёвка одинаковой длины.
// Перерубленный у стойки конец втягивается на столько, на сколько
// опускается колесо. Скобы и блоки лежат в координатах зала.
function ashSheave(b,x,y){
  const c=FALL.gold,r=FALL.wood;
  b.rect(x-4,y-15,9,15,r[0]);b.rect(x-2,y-14,5,16,c[1]);
  b.ellipse(x,y,7,7,r[0]);
  b.ellipse(x,y,6,6,(u,v)=>c[v>y+3?3:v<=y?1:2]);
  b.ellipse(x,y,4.7,4.7,r[1]);b.ellipse(x,y,2,2,c[3]);
  b.set(x,y+1,c[4]);b.set(x-1,y,c[2]);
}
function ashWinchFoot(b,Y){
  const c=FALL.gold,r=FALL.wood,x=NIGHTWATCH.rope;
  // Плечо заложено в правую щёку столба. Стойка под бухтой
  // каната встаёт в каменное гнездо у самой кромки пола.
  // Нижний конец раскоса сидит в скобе на каменной пяте столба.
  brace(b,x-20,Y-8,x,Y-28,6,9180,{r,k:-1});
  b.rect(x-24,Y-12,9,7,c[0]);b.rect(x-23,Y-11,7,5,c[1]);
  b.rect(x-23,Y-11,7,1,c[3]);
  for(const z of [-22,-18])b.set(x+z,Y-9,c[5]);
  b.rect(x-24,Y-30,33,12,r[0]);b.rect(x-22,Y-29,30,9,r[2]);
  b.rect(x-22,Y-29,30,2,r[4]);b.rect(x-16,Y-24,20,1,r[3]);
  b.rect(x-19,Y-32,6,16,c[0]);b.rect(x-18,Y-31,4,14,c[1]);
  for(const z of [-29,-22]){b.rect(x-17,Y+z,2,2,c[3]);b.set(x-16,Y+z,c[5]);}
  b.rect(x-6,Y-34,14,34,r[0]);b.rect(x-4,Y-33,11,30,r[2]);
  b.rect(x+4,Y-32,2,28,r[4]);b.rect(x-3,Y-11,6,6,r[1]);
  b.rect(x-8,Y-6,17,6,r[0]);b.rect(x-7,Y-6,15,2,FALL.stone[5]);
  b.rect(x-7,Y-4,15,2,FALL.stone[2]);
  for(const z of [-34,-11]){
    b.rect(x-7,Y+z,16,5,c[0]);b.rect(x-6,Y+z+1,14,3,c[2]);
    for(const i of [-4,5])b.set(x+i,Y+z+2,c[5]);
  }
}
function ashWind(left,right,y,n){
  if(y<-7||y>=V.h+8)return;
  // Внешние плечи каната касаются ободов в боковых точках.
  // Между блоками та же прядь проходит по верхним касательным.
  northPixel(left+6,y-7,right-left-11,3,'#332119');
  northPixel(left+6,y-7,right-left-11,2,'#735032');
  for(let i=left+6+n%5;i<=right-6;i+=5)northPixel(i,y-7,1,1,'#a67b4c');
  for(const [x,d] of [[left+6,-1],[right-6,1]]){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/18;
      northPixel(x+d*rn(6*Math.sin(a))-1,y-rn(6*Math.cos(a))-1,2,2,'#7c5838');
    }
    for(let i=0;i<5;i++){
      const f=TAU*(i+.33)/5+n/6;
      northPixel(x+4*Math.cos(f),y+4*Math.sin(f),1,1,i?'#634b38':'#b48552');
    }
  }
}
function ashFittings(b,Y){
  const A=ASH_EAVES,r=FALL.wood,c=FALL.gold,t=Y-A.loft;
  for(const [x] of A.cleats){
    const l=Y-A.under;
    b.rect(x-5,l-6,11,14,r[0]);b.rect(x-3,l-4,7,10,c[1]);
    b.rect(x-2,l,5,2,c[3]);b.ellipse(x,l+6,3,3,c[2]);
    b.rect(x-2,l+8,5,3,r[1]);
  }
  const left=NIGHTWATCH.rope+6,right=NIGHTWATCH.hook-6;
  // Левый подкос поджат к столбу. За кромкой блока и канатом остаётся просвет.
  brace(b,1422,t+16,left-9,t-13,8,9151,{r,k:-1});
  brace(b,1592,t+26,1541,t-12,9,9154,{r,k:-1});
  carvedBeam(b,1416,1596,t-21,13,{dim:1,p:10});
  // Башмаки опор входят за косяк. На наружной стороне
  // остались обоймы и сквозные заклёпки.
  for(const x of [1422,1577]){
    const base=t+16;
    b.rect(x-6,base-4,14,10,r[0]);b.rect(x-5,base-3,13,7,c[1]);
    b.rect(x-4,base-3,11,1,c[3]);b.rect(x-1,base,3,3,c[4]);
    b.rect(x-1,base,1,1,c[6]);
  }
  for(const x of [left-10,1474,1546,1576]){
    b.rect(x-2,t-22,5,16,c[0]);b.rect(x-1,t-21,3,14,c[1]);
    b.set(x,t-9,c[4]);
  }
  ashWinchFoot(b,Y);
  for(const x of [left,right])ashSheave(b,x,t);
}
function ashLine(x,y,u,v,phase=0){
  if(v<0||y>=V.h||v<=y)return;
  // Плетение идёт вместе с концом каната. Пропускаем ту часть,
  // которая осталась за кадром.
  let start=Math.max(y,0);
  const end=Math.min(v,V.h+1),n=v-y;
  const colors=['#332119','#735032','#a67b4c'];
  for(let i=start;i<=end;){
    const px=rn(x+(u-x)*(i-y)/n);
    let z=i+1;
    while(z<=end&&rn(x+(u-x)*(z-y)/n)===px)z++;
    northPixel(px-1,i,3,z-i,colors[0]);
    northPixel(px-1,i,2,z-i,colors[1]);
    const d=((i-y+phase)%5+5)%5;
    for(let j=i+(5-d)%5;j<z;j+=5)northPixel(px-1,j,1,Math.min(z-j,2),colors[2]);
    i=z;
  }
}
function ashLift(q,X,Y,w,h,a,dx){
  const left=X(q.rope),right=X(q.x),beam=Y(-ASH_EAVES.loft);
  if(left>w+31||right< -91)return;
  const hung=q.s==='hang',n=rn(q.h-q.y),era=hung?0:Math.max(0,G.t-q.cut);
  const flick=rn(Math.sin(era*18)*Math.sin(Math.min(1,era/.62)*Math.PI)*5);
  const loose=left+flick,z=Y(-24)-n;
  ashWind(left,right,beam,n);
  ashLine(left,beam,loose,z,n);
  if(!hung){
    for(const d of [-1,0,1])northLine(loose+d,z,loose+d*2,z+3+(d+1)%3,'#9b7950');
  }
  // Точка крепления находится на 56 клеток выше центра колеса.
  // На повороте её проекция уже не равна абсциссе центра тяжести.
  const turn=Math.abs(a)>.02?a:0;
  const ux=right+dx-rn(56*Math.sin(turn)),uy=h-rn(56*Math.cos(turn));
  ashLine(right,beam,ux,uy,-n);
  g.drawImage(cleatArt(),left-8,Y(-34));
  if(hung){
    // Конец продет под виток. Видно, за что бить.
    northLine(left+4,Y(-23),left+8,Y(-18),'#631d16',2);
    northLine(left+7,Y(-19),left+9,Y(-13),'#8f3221',2);
    northLine(left+5,Y(-22),left+8,Y(-18),'#e39958');
    northPixel(left+6,Y(-21),2,2,'#d7a353');
    addLight(q.rope,-28,43,'#ffb84e',.53+.26*Math.sin(G.t*5),.26);
  }else{
    for(const i of [-2,1,3])northLine(left+i,Y(-27),left+i*2,Y(-30)-(i&1),'#aa7951');
  }
}

// Ключ свода над каждым щитом помечен засечками караула. У
// четвёртого свода нет щита, здесь в камень заделаны скобы лестницы.
function ashWardStone(b,x,y){
  y=rn(y);
  const c=LASTHALL.ash,k=NIGHTWATCH.marks.indexOf(x);
  if(k===-1){
    b.path([x-6,y-3,x,y+3,x+6,y-3],c[2],2);
    b.path([x-5,y-3,x,y+2,x+5,y-3],c[6]);
    return;
  }
  const last=NIGHTWATCH.order.indexOf(k);
  for(let i=0;i<=last;i++){
    const u=x-last*3+i*6;
    b.line(u-2,y+5,u+1,y-4,c[1],3);
    b.line(u,y+4,u+3,y-4,c[6]);b.set(u+3,y-5,c[7]);
  }
}
function ashCellarStones(b,top,v){
  const {lo,hi,trap}=LASTHALL,c=LASTHALL.steel,f=LASTHALL.floor,p=LASTHALL.ash;
  const R=rng(9812);
  for(const x of [...NIGHTWATCH.marks,trap]){
    for(const d of [-1,1]){
      const u=x+d*52;
      facedPost(b,u,v,19,55,x+u,{lo:3,r:f,belts:[.6]});
      const line=[u,v-48,u,v-67,x+d*23,v-96,x+d*15,v-96];
      b.path(line,f[0],13);b.path(line,p[3],10);
      b.path(line.map((q,i)=>i%2?q-3:q),p[5],2);
      b.path(line.map((q,i)=>i%2?q+2:q),c[2],2);
      for(const k of [14,48,68]){
        b.rect(u-12,v-k-4,25,9,f[0]);b.rect(u-11,v-k-3,23,6,p[3]);
        b.rect(u-11,v-k-3,23,1,p[6]);b.rect(u-3,v-k-1,7,4,c[1]);
      }
    }
  }
  // Гнёзда несущих поперечин и рваная линия подтёков.
  for(let x=lo+1;x<hi;x++){
    let h=rn(7+Math.pow(vnoise(x/7,0,1247),3)*57);
    if(Math.abs(x-trap)<16)continue;
    for(let i=0;i<h;i++){
      const y=top+26+i,k=1-i/h;
      b.set(x,y,mix(b.get(x,y),c[0],k*.56));
    }
  }
  for(const x of [872,1030,1203,1358,1567]){
    const y=top+26;
    b.rect(x-13,y,26,6,f[0]);b.rect(x-13,y+1,26,3,p[3]);
    for(const d of [-1,1]){
      const u=x+d*8;
      b.rect(u-3,y-1,6,6,c[1]);b.rect(u-2,y,4,4,c[3]);
      b.set(u,y+2,c[5]);
    }
  }
  for(const x of [908,977,1058,1154,1226,1320,1378,1457,1524]){
    let u=x,t=top+R.int(29,94);
    const n=R.int(10,32);
    for(let i=0;i<n;i++){
      const d=R.int(-1,1);
      const old=b.get(u,t);
      b.set(u,t,mix(old,f[0],.68));
      if(R()>.39)b.set(u+1,t,mix(old,p[4],.34));
      if(i===6)b.line(u+d,t,u+d*5,t+6,f[1]);
      u+=d;t++;
    }
  }
  // Небольшие кучки бутового камня у кромки, в стороне от
  // лестницы, сундука, кувшина и подставок с оружием.
  for(const x of [887,979,1062,1191,1240,1319,1362,1468,1545]){
    const h=R.int(2,5);
    for(let j=0;j<21;j++){
      const u=x+R.int(-13,13),z=v-rn((h+1)*Math.pow(R(),2)*(1-Math.abs(x-u)/16));
      b.ellipse(u,z,R.range(1,3.8),R.range(.8,2.4),p[R.int(1,3)]);
      if(R()>.53)b.set(u,z-1,p[4]);
    }
  }
}

// Крытая галерея перед старыми дверями. Нижняя затяжка идёт
// от столба к столбу, длинные ноги и бронзовые тяги держат карниз.
// За средней балкой остались торцы стропил. Заглушки в вершинах
// связывают центральную стойку с обоими скатами. Контраст тише
// движущихся щитов — под ними остаётся свободный просвет.
function ashGable(b,x,y,half,rise){
  const r=FALL.wood,g=FALL.gold,t=y-rise;
  for(let i=-half+9;i<half-8;i++){
    const slope=rn((rise+3)*Math.abs(i)/half),z=t+slope+4;
    if(z>=y-7)continue;
    const k=hash2(Math.floor((x+i)/8),1,y);
    b.rect(x+i,z,1,y-z-6,r[(i+half)%8===0?0:k<.57?1:2]);
    if((i+half)%8===1)b.rect(x+i,z+2,1,Math.max(0,y-z-10),r[3]);
  }
  for(const d of [-1,1]){
    const end=rn(half*.56);
    b.line(x,t-6,x+d*half,y-3,r[1],3);
    b.line(x,t-5,x+d*half,y-2,g[d>0?2:3]);
    if(rise>31){
      brace(b,x+d*7,y-10,x+d*end,t+rn(.56*rise),5,x,{r,k:-1});
      b.line(x+d*7,y-13,x+d*end,t+rn(.56*rise)-3,g[2]);
    }
  }
  b.poly([x-9,t+2,x,t-8,x+9,t+2,x+4,t+8,x-4,t+8],r[0]);
  b.poly([x-7,t+2,x,t-6,x+7,t+2,x+3,t+6,x-3,t+6],g[1]);
  b.line(x-7,t+2,x,t-6,g[4]);b.line(x,t-6,x+7,t+2,g[3]);
  b.rect(x-1,t,3,3,g[3]);b.set(x+1,t,g[6]);
}
function ashPortico(b,Y){
  const r=FALL.wood,g=FALL.gold;
  for(const [a,z] of [[214,344],[344,652],[1412,1640],[1690,1808],[1808,1997],[1997,2127],[2127,2207]]){
    const high=z<=1640,t=Y-(high?181:130),x=rn((a+z)/2),rise=rn(Math.min(56,(z-a)*.31));
    for(const [u,d] of [[a,1],[z,-1]]){
      const v=u+d*Math.min(62,rise+7);
      brace(b,u,t+3,x,t-rise,12,u+d,{r,k:-1});
      brace(b,u,t+rise+8,v,t+1,13,u+39,{r,k:-1});
      b.line(u+5*d,t+rise+10,v+d*5,t+6,g[2],3);
      b.line(u+5*d,t+rise+11,v+d*5,t+7,g[4]);
      if(high&&u!==1412){
        brace(b,u,t+52,u+d*58,t+5,9,u+9,{r});
        beamWolf(b,u+d*24,t+25,d,1.08,.38);
      }
    }
    if(!high)ashGable(b,x,t,rn((z-a)/2),rise);
    upright(b,x,t-rise+(high?-1:5),t+3,11,x,3,{r});
    if(!high)for(const d of [-1,1]){
      const u=x+d*rn((z-a)*.32),v=t-rn(rise*.36);
      beam(b,u,v,u,t-3,5,u,{r,k:2});
      b.rect(u-3,v-2,7,4,r[0]);b.rect(u-2,v-2,5,1,g[3]);
    }
    if(high)carvedBeam(b,a,z,t-7,18,{dim:.45,p:15});
    else carvedBeam(b,a,z,t-10,9,{dim:1,p:10});
    b.ellipse(x,t-9,11,11,r[0]);b.ellipse(x,t-9,9,9,g[1]);
    goldKnot(b,x,t-9,9,4);
  }
  for(const x of [344,652,1412,1808,1997,2127]){
    const tall=x<1650,w=tall?22:14;
    facedPost(b,x,Y+1,w*2+4,34,x+441,{r:FALL.stone,lo:2,belts:[]});
    for(const d of [-1,1]){
      const u=x+d*(w-1);
      beam(b,u,Y-25,u,Y-(tall?145:116),6,u,{r,k:3});
      for(const v of [Y-30,Y-(tall?130:96)]){
        b.rect(u-5,v-6,11,13,r[0]);b.rect(u-4,v-5,9,10,g[1]);
        b.rect(u-3,v-4,7,1,g[4]);b.rect(u-1,v-1,3,3,g[3]);b.set(u,v,g[5]);
      }
    }
    hallCap(b,x,Y-(tall?178:118),w*2,.4);
  }
}

// Крылья спинки продолжают ступени по бокам от старых воронов.
// Под рунами древа оставляем просвет: их положение меняется в бою.
function ashSeatWings(b,Y){
  const x=LASTHALL.seat,r=FALL.wood,g=FALL.gold;
  for(const d of [-1,1]){
    const u=x+67*d;
    hallColumn(b,u,Y-5,17,78,u,{dim:.7,bands:[[12,7],[61,9]]});
    hallCap(b,u,Y-88,17,.4);
    // Три перьевые пластины входят в обойму под резной мордой.
    // Место стыка с высокой стойкой закрывает общий латунный хомут.
    const pin=x+39*d;
    for(let i=2;i>=0;i--){
      const v=Y-110+14*i,end=94-5*i;
      const outlined=[pin,v,x+65*d,v+24,x+end*d,v+39,x+(end-4)*d,v+45,x+64*d,v+35,pin,v+13];
      b.poly(outlined,r[0]);
      const inlay=[pin,v+3,x+65*d,v+26,x+(end-4)*d,v+40,x+64*d,v+32,pin,v+10];
      b.poly(inlay,r[3+i%2]);
      b.path([pin,v+2,x+65*d,v+26,x+(end-2)*d,v+40],g[3]);
      b.line(x+72*d,v+31,x+(end-9)*d,v+39,g[2]);
      b.set(x+62*d,v+27,g[5]);
    }
    b.rect(pin-7,Y-112,15,45,r[0]);b.rect(pin-6,Y-112,13,44,r[3]);
    b.rect(pin+4,Y-112,2,43,r[5]);
    for(const h of [111,75]){
      b.rect(pin-8,Y-h,17,6,r[0]);b.rect(pin-7,Y-h+1,15,4,g[1]);
      b.rect(pin-6,Y-h+1,13,1,g[3]);b.set(pin+4,Y-h+3,g[5]);
    }
    b.ellipse(u,Y-77,12,12,r[0]);b.ellipse(u,Y-77,10,10,g[2]);
    b.ellipse(u,Y-77,8,8,r[2]);
    goldKnot(b,u,Y-77,7,4);
    beamWolf(b,u,Y-88,d,.9,.42);
    brace(b,u,Y-16,x+41*d,Y-53,9,u,{r});
    b.line(u,Y-21,x+41*d,Y-58,g[3]);
  }
}
