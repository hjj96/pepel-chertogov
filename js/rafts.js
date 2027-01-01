'use strict';
/* Деревня на плаву. Первый дом собран на двух ярусах прямо на мостках.
   У травницы внизу плот из смолёных брёвен. Третий дом — паром. */
const RAFT_R=ramp('#17130e #292017 #3d2c20 #5b402a #755738 #90704a #af8d55 #d8b274');
const RAFT_L=ramp('#572c1c #984526 #c47937 #f6ac51 #ffdf87 #fff0bc');
const RAFT_NET=ramp('#36261a #58492d #93794d #bda06b');
const RAFT_FISH=ramp('#1a2225 #364849 #627774 #909f95 #c6ccae #e0dec4');
const MOSS_SHED={id:'net-loft',land:'delta',x0:1147,x1:1308,reveal:16,under:()=>72,
  face:()=>({x:1140,y:-73,cv:MOSS_SHED.wall})};
HOMES.push(MOSS_SHED);
function raftCord(b,x0,y0,x1,y1,h,r=RAFT_NET){
  const at=x=>{
    const u=(x-x0)/(x1-x0);
    return rn(lerp(y0,y1,u)+Math.sin(Math.PI*u)*h);
  };
  for(let x=x0;x<=x1;x++){
    const y=at(x);
    b.set(x,y+1,r[0]);b.set(x,y,r[x%3?2:1]);
  }
  return at;
}
// Скошенный торец нагеля на затенённой стороне бруса.
function raftPin(b,x,y){
  b.rect(x-1,y-1,3,3,RAFT_R[1]);b.rect(x,y-1,1,2,RAFT_R[5]);b.set(x,y-1,RAFT_R[7]);
}
function raftLamp(B,x,h){
  const U=WORLD_UP,w=PLANKC,y=U-h;
  // Две опоры уже есть на месте: угол галереи и тумба парома.
  const s=x===1376||x===1083||x===3368?1:-1,z=x===1083?1105:x+s*14;
  const foot=heightAt(z),base=foot>0?U-rn(foot)+3:U+14;
  const share=x===2017||x===1083,top=x===2017?U-48:U-75;
  stanchion(B,z,share?top+5:base,y-14,share?7:6,x,{r:w});
  if(share||foot<=0){
    const t=share?top+1:U-15;
    joist(B,z-5,z+6,t,4,x,{r:w,k:-1});
    raftPin(B,z,t+2);
  }
  joist(B,z-4,z+5,y-15,2,x,{r:w});
  // Подкос заходит под поперечину до крюка, сбоку от стекла.
  brace(B,z,y+3,x+s*5,y-9,3,x,{r:w});
  raftPin(B,z,y+2);
  joist(B,Math.min(x,z)-4,Math.max(x,z)+5,y-11,4,x,{r:w});
  for(let j=0;j<4;j++)B.rect(z-4,y-11+j*2,9,1,RAFT_NET[j%2?2:3]);
  B.rect(x-1,y-8,3,6,w[0]);B.rect(x,y-8,1,5,w[4]);
  B.rect(x-2,y-10,5,3,w[1]);B.set(x,y-9,w[6]);
  B.rect(x-3,y-5,7,2,w[2]);B.rect(x-4,y-3,9,12,w[0]);
  B.rect(x-3,y-2,7,9,RAFT_L[3]);B.rect(x-2,y-2,5,8,RAFT_L[1]);
  B.rect(x-1,y-2,3,7,RAFT_L[2]);B.rect(x-2,y+5,5,2,RAFT_L[1]);
  B.set(x,y+5,RAFT_L[0]);
  B.poly([x-6,y-3,x-1,y-7,x+2,y-7,x+6,y-3],w[2]);
  B.line(x-1,y-7,x+5,y-4,w[6]);B.rect(x-5,y-4,11,2,w[5]);
  B.rect(x-5,y+7,11,2,w[3]);B.rect(x-3,y+8,7,1,w[6]);
}
// Толщина откосов, тень от очелья и свет у нижнего края стекла.
function raftWindow(b,x,y,w=24,h=18,r=RAFT_R){
  const u=w>>1,t=y-(h>>1),a=x-u,z=x+u;
  b.rect(a-4,t-4,u*2+9,h+11,r[0]);
  b.rect(a,t,2*u+1,h,(X,Y)=>{
    const g=Y-t,v=Math.abs(X-x);
    return RAFT_L[clamp(4-rn(v/u)+(g>h*.55?1:0)-(g<3?2:g<5?1:0)-(v>=u-1?1:0),1,5)];
  });
  for(const p of [a-2,z+2]){
    stanchion(b,p,t+h+1,t-1,4,p,{r});
    b.rect(p-2,t,4,2,r[2]);
    b.rect(p-2,t+h+4,4,3,r[1]);b.rect(p-1,t+h+4,3,2,r[4]);
  }
  b.rect(x-1,t,3,h,r[1]);b.rect(x+1,t,1,h,r[5]);
  b.rect(a,y-1,2*u+1,2,r[2]);b.rect(a,y-1,2*u+1,1,r[5]);
  joist(b,a-6,z+7,t-5,5,x,{r});joist(b,a-6,z+7,t+h,5,x+4,{r});
  b.rect(a-5,t+h,2*u+11,1,r[7]);
}
// Врезанные петли, тёмный проём между косяками. Верхняя доска выступает
// за проём, её концы опираются на скошенные подушки.
function raftDoor(b,x,y,h,r=RAFT_R){
  const t=y-h,iron=HUE.iron;
  b.rect(x-17,t-3,35,h+3,r[0]);
  boards(b,x-11,x+12,y-2,t+1,x+72,{r,w:6,k:-1});
  for(const s of [-1,1]){
    const a=x+14*s;
    stanchion(b,a,y-1,t,5,503+s,{r});
    b.rect(a+1,t+5,1,h-8,r[6]);
    for(const v of [t+4,y-8])joist(b,a-3,a+4,v,4,x,{r,k:-1});
    b.poly([a-5,t+1,a+6,t+1,a+3,t+6,a-2,t+6],r[4]);
  }
  for(const v of [y-12,t+11]){
    b.rect(x-14,v-2,16,5,iron[0]);b.rect(x-13,v-2,14,3,iron[2]);
    b.rect(x-13,v-2,13,1,iron[4]);b.ellipse(x+1,v,3,2,iron[1]);
    for(const p of [x-10,x-5,x+1])b.set(p,v-1,iron[5]);
  }
  joist(b,x-19,x+20,t-4,6,279,{r});
  b.rect(x-20,t-5,41,2,r[2]);b.rect(x-19,t-5,39,1,r[6]);
  for(const d of [-1,1])raftPin(b,x+d*14,t-1);
  const c=y-rn(h*.46);
  b.rect(x+5,c-6,5,10,iron[0]);b.rect(x+6,c-6,3,4,iron[3]);
  b.ellipse(x+7,c,4,4,iron[0]);b.ellipse(x+7,c,3,3,RAFT_NET[3]);b.ellipse(x+7,c,2,2,r[1]);
  joist(b,x-18,x+19,y-3,4,278,{r});
}
// Обе шеи выходят из одного замка. Внешний профиль вырезан по клеткам,
// просвет под клювом и тёмная нижняя челюсть читаются в движении.
const SHORE_BIRD=[
  '         111111',
  '       1167777611',
  '      1566665555511',
  '     1565555115555511',
  '     165544471454666611',
  '    15654444443311146661',
  '    165433333321   111461',
  '   156433322211       111',
  '  15643332111',
  ' 156433321',
  '156433321',
  '65433321',
  '5433321',
  '433321',
  '33321',
  '3321',
  '221'
];
const SHORE_WOLF=[
  '      11',
  '      1611',
  '      156611',
  '      1555661111',
  '     1564355677611',
  '     165433555555611111',
  '    15654444611555666661',
  '   156545543471445544331',
  '  1565443344433344333111',
  ' 15654432233333221111',
  '156544321543321111131',
  '655433216433333333321',
  '55433214332111111111',
  '54332133211',
  '433321211',
  '3333211',
  '333211',
  '3321',
  '221'
];
function shoreCrest(b,x,y,r,head=SHORE_BIRD){
  for(const s of [-1,1]){
    for(const [j,row] of head.entries())for(let i=0;i<row.length;i++){
      const c=+row[i];
      if(c)b.set(x+s*i,y+j,r[c]);
    }
  }
  const hub=y+head.length-4;
  b.ellipse(x,hub,6,6,r[0]);b.ellipse(x,hub-1,5,5,r[4]);
  b.ellipse(x,hub-1,4,4,r[2]);b.ellipse(x,hub-1,2,2,r[6]);
  b.set(x,hub-2,r[7]);
}
// Глубокий косяк под настилом или венцом, два плеча скреплены с лежнем.
function shoreKnee(b,x,y,s,len,r,seed){
  brace(b,x,y+len,x+s*len,y,7,seed,{r,k:-2});
  brace(b,x,y+len-2,x+s*(len-2),y,5,seed,{r});
  joist(b,x-6,x+7,y,5,seed+1,{r});
  joist(b,x-5,x+6,y+5,3,seed+2,{r,k:-1});
  raftPin(b,x,y+len-2);
}
// Изогнутые шеи нырков на коньке сарая. Клювы вырезаны выше
// ската, нижняя грань отступает к горлу на две ступени.
const RAFT_DIVER=[
  '            1111111',
  '          11677766611',
  '         16655555555611',
  '        165555511155466111',
  '       165554417144433566611',
  '      165544441114321144466611',
  '      15544333333211   11144411',
  '     1654432222211        11111',
  '     15443221111',
  '    16544321',
  '   16544321',
  '  165443321',
  ' 165443321',
  '165443321',
  '65443321',
  '5443321',
  '443321',
  '33221',
  '2211'
];
function raftGable(B,x,f,hw,rise,seed,reed=false){
  const r=RAFT_R,roof=reed?ramp('#2a1e13 #3c301c #544228 #6f5630 #8e713f #b3995e #cbb374 #e3c88a'):MIRE.moss;
  const t=f-56,peak=t-rise,l=hw+14;
  // Над лавкой низкая соломенная крыша. У травницы высокий
  // ломаный скат и более тёмная полоса земли под дёрном.
  const at=i=>peak+rn(rise*i/l+(reed?-3:6)*Math.sin(i*Math.PI/l));
  logWall(B,x-hw,x+hw+1,f,t-3,seed,{r,slime:0});
  boards(B,x-hw,x+hw+1,t+4,peak,seed,{r,w:7,k:-1,miss:(u,v)=>v<at(Math.abs(u-x))+4});
  shadeIn(B,x-hw,t,x+hw,f,(a,b)=>Math.max((11-b+t)/16,(Math.abs(a-x)-hw+14)/23,0),r[0]);
  stanchion(B,x,t,peak+5,7,seed,{r});
  for(const s of [-1,1]){
    const u=x+s*(hw-3);
    for(let i=0;i<8;i++){
      const y=f-4-i*7;
      B.ellipse(u,y,6,4,r[0]);B.ellipse(u,y-1,5,3,r[s>0?5:4]);
      B.ellipse(u,y-1,3,2,r[3]);B.set(u,y-1,r[6]);
    }
    const p=x+s*(reed?14:20);
    brace(B,p,t-1,p+s*15,t-14,4,seed,{r});
    shoreKnee(B,u,t+2,s,13,r,seed);
  }
  joist(B,x-hw-9,x+hw+10,t-2,8,seed+1,{r});
  for(const s of [-1,1]){
    for(let j=0;j<=l;j++){
      const X=x+j*s,v=at(j),k=s>0?1:0;
      const th=j<12?4:(reed?5:4)+rn(vnoise(j/6,s,seed)*6);
      for(let d=-th;d<13;d++){
        const n=vnoise(X/4,d/5,seed);
        if(d>5){
          const c=[6,4,4,3,2,1,0][d-6];
          B.set(X,v+d,r[c+k]);continue;
        }
        const c=d===-th?6:d<3-th?5:d<0?4:d<3?3:1;
        B.set(X,v+d,roof[clamp(c+k+(n>.74?1:n<.32?-1:0),0,7)]);
      }
      if(j>24&&hash2(j,seed,45)>.55){
        if(reed)B.line(X,v-th+2,X-3*s,v-th-3,roof[6]);
        else B.line(X,v-th+1,X-s,v-th-1-rn(hash2(j,seed,125)*5),roof[5+j%3]);
      }
    }
    for(const i of [l-3,l-18]){
      const a=x+s*i,v=at(i)+9;
      B.ellipse(a,v,4,4,r[1]);B.ellipse(a,v-1,3,3,r[5]);B.ellipse(a,v,2,2,r[3]);
    }
  }
  if(reed){
    shoreCrest(B,x,peak-8,r,RAFT_DIVER);
    // Парные продухи над рыбацкой клетью.
    for(const s of [-1,1]){
      const a=x+s*7;
      B.rect(a-4,t-13,9,10,r[0]);
      for(let i=0;i<3;i++)B.rect(a-3,t-12+i*3,7,1,r[5]);
    }
    joist(B,x-14,x+15,t-6,4,seed,{r});
  }else{
    // Загнутые концы досок, как завитки молодых папоротников.
    for(const s of [-1,1]){
      const p=[x-s*2,peak+12,x+s*12,peak-2,x+s*18,peak-3,x+s*22,peak+1,x+s*20,peak+6,x+s*16,peak+5];
      B.path(p,r[0],8);B.path(p,r[4],5);B.path(p.map((q,i)=>i%2?q-2:q),r[6]);
    }
    B.ellipse(x,peak+10,5,5,r[1]);B.ellipse(x,peak+10,3,3,r[6]);raftPin(B,x,peak+10);
    // Окно чердака, утопленное в широкий венец.
    const v=t-16;
    for(const [d,c] of [[13,r[0]],[11,r[5]],[9,r[2]],[7,RAFT_L[3]],[5,RAFT_L[4]]])B.ellipse(x,v,d,d,c);
    B.rect(x-1,v-8,3,17,r[2]);B.rect(x-8,v-1,17,3,r[2]);
    joist(B,x-16,x+17,t-5,5,seed,{r});
  }
  raftWindow(B,x+(reed?-19:22),f-(reed?28:23),reed?24:26,reed?17:16);
  raftDoor(B,x+(reed?20:-21),f,41);
  if(!reed){
    for(const [i,p] of [9,20,31].entries())raftDangle(B,x+p,t+4,i,true,7);
  }
}
function raftDangle(B,x,y,i,plant,length=15){
  const f=RAFT_FISH;
  B.rect(x,y,1,8,RAFT_NET[1]);B.rect(x-1,y,3,2,RAFT_NET[0]);
  B.rect(x,y,1,3,RAFT_NET[3]);
  if(plant){
    const c=[['#44482a','#849432','#b5b554'],['#4a3651','#6f5680','#ac84bc'],['#384227','#496f41','#7f925a']][i%3].map(q=>hex(q));
    for(let j=0;j<18;j++){
      const u=hash2(j,i,42)*8-4,l=length*(.4+hash2(j,i,43)*.6);
      B.line(x,y+5,x+u,y+6+l,c[j%3]);
    }
    B.rect(x-2,y+5,5,2,HUE.red[4]);B.rect(x,y+5,2,1,RAFT_L[4]);return;
  }
  const len=13+i*5%7;
  for(const s of [-1,1])B.line(x,y+7,x+s*3,y+3,f[3],2);
  for(let j=0;j<=len;j++){
    const hw=1+3*Math.sin(j/len*2.7);
    for(let a=1-hw;a<hw;a++)B.set(x+rn(a),y+7+j,f[clamp((a< -1?1:a>1?4:3)+((i+j+rn(a))%3===0?1:0),0,5)]);
  }
  B.rect(x-2,y+len+3,4,1,f[1]);B.set(x+1,y+len+4,INK);
}
function raftShed(B,U){
  const r=PLANKC,y=U-18;
  logWall(B,1147,1308,y,U-76,393,{r:RAFT_R,k:-2,slime:0});
  for(const x of [1148,1222,1308]){
    hallPost(B,x,y,y-56,9,x,-1);
    for(const s of [-1,1])shoreKnee(B,x,y-52,s,16,r,x);
  }
  joist(B,1146,1225,y-49,5,118,{r});
  for(const u of [1148,1222])raftPin(B,u,y-47);
  for(const j of [0,3])raftDangle(B,1165+j*13,y-46,j,false);
  // Снутри у переборки стол с вырезанной из кости чайкой.
  joist(B,1171,1205,y-17,4,343,{r:RAFT_R});for(const x of [1175,1198])stanchion(B,x,y,y-13,4,538,{r});
  B.ellipse(1186,y-21,6,3,IVORY[3]);
  B.path([1182,y-20,1180,y-26,1187,y-23,1193,y-25,1191,y-21],IVORY[4],2);
  B.rect(1191,y-25,2,4,IVORY[5]);B.set(1192,y-25,INK);B.rect(1193,y-24,3,1,RAFT_L[3]);
  raftWindow(B,1266,y-36,28,12);
  // У лестницы остаётся один короткий подкос, у сушилки — длиннее.
  // Уходим под рябь вместе с соседними сваями гати. Вода
  // постепенно перекрывает нижние концы на глубине 14 точек.
  for(const x of [1148,1222,1308]){
    stanchion(B,x,U+14,y-1,8,x,{r});
    for(const dir of [-1,1])brace(B,x,U+3,x+dir*21,y+4,5,x,{r,k:-1});
    joist(B,x-7,x+8,y+7,4,x,{r});
    for(let i=0;i<3;i++)B.rect(x-5,U-5+2*i,10,1,RAFT_NET[1+(i&1)]);
  }
  for(const [x,d] of [[1105,11],[1346,-19]]){
    stanchion(B,x,U+14,U-72,8,x,{r});
    brace(B,x,U-68+Math.abs(d),x+d,U-70,5,x,{r,k:-1});
    joist(B,x-6,x+6,U-68,3,x,{r});
  }
  gallery(B,1100,1353,U,76,[],531,{r});
  raftGable(B,1208,U-76,47,37,335,true);
  const c=new Buf(176,57);
  logWall(c,6,169,55,3,916,{r,k:-1,slime:0});
  for(const x of [8,82,168]){
    hallPost(c,x,56,1,9,78);
    for(const d of [-1,1])if(x+d*20>0&&x+d*20<176)shoreKnee(c,x,4,d,20,r,x);
  }
  joist(c,0,176,3,6,490,{r});
  joist(c,8,83,36,4,451,{r,k:-1});
  for(const [a,z] of [[8,28],[82,62]])brace(c,a,51,z,38,5,a,{r});
  joist(c,140,164,29,4,451,{r});
  brace(c,168,52,148,32,5,168,{r});
  for(const x of [8,82,168]){
    c.rect(x-6,40,13,8,r[1]);
    for(let j=0;j<3;j++)c.rect(x-5,41+2*j,11,1,RAFT_NET[2]);
  }
  raftWindow(c,50,27,24,13);raftDoor(c,122,55,40);
  joist(c,0,176,52,5,450,{r,k:0});
  MOSS_SHED.buf=calm(c);MOSS_SHED.wall=c.canvas();
}
function raftFerry(B,x,base,hw=64,sail=true){
  const w=RAFT_R,p=PLANKC;
  if(sail){
    const m=x+6,f=base-112;
    stanchion(B,m,base,f-18,5,79,{r:w});
    // Ванты почти отвесные. Шагаем по высоте, от топа до планширя.
    for(const d of [-1,1]){
      const top=f-13+d,bottom=base-29;
      for(let y=top;y<=bottom;y++){
        const k=(y-top)/(bottom-top),u=rn(lerp(m,x+d*(hw-9),k)-d*4*Math.sin(Math.PI*k));
        B.set(u-1,y,RAFT_NET[0]);B.set(u,y,RAFT_NET[y%3?2:1]);
      }
    }
    const cloth=ramp('#675238 #82704a #a28f64 #bfa979 #d0c28f #dfd09e');
    const dye=ramp('#431f15 #693225 #843b2d #934332 #ac5941 #cf7855');
    for(let a=-39;a<=39;a++){
      const u=a/39,h=60-.12*a+Math.cos(u*4)*4;
      for(let j=0;j<h;j++){
        const k=j/h,v=Math.sin(k*Math.PI),t=a-6*k+v*5+u*k*5;
        const c=(Math.abs(a)>32||Math.abs(a)<3||j>h-3)?dye:cloth;
        const fold=Math.sin(a*.41+v)*.6+Math.sin(a*.12-v)*.45;
        B.rect(m+t,f+9-a*.12+j,2,2,c[clamp(rn(2+v*1.6+fold-(j<4||j>h-3?1:0)),0,5)]);
      }
    }
    // Шкоты у нижних углов и петли по всей длине реи.
    for(const [a,z] of [[-48,-52],[37,47]]){
      const t=base-(a<0?43:58);
      B.line(m+a,t,x+z,base-27,RAFT_NET[0],2);B.line(m+a,t,x+z,base-27,RAFT_NET[2]);
    }
    B.line(m-45,f+14,m+43,f+3,w[1],5);B.line(m-45,f+13,m+43,f+2,w[5],2);
    for(let a=-37;a<=38;a+=9){
      const y=rn(f+8-a*.125);
      B.rect(m+a-1,y-2,3,7,RAFT_NET[0]);B.rect(m+a,y-2,1,6,RAFT_NET[3]);
    }
    for(let j=0;j<4;j++)B.line(m-4+j*2,f+3,m-2+j*2,f+10,RAFT_NET[2],2);
    B.poly([m,f-18,m+24,f-14,m+4,f-8,m,f-9],HUE.red[4]);
  }
  for(let j=-hw;j<=hw;j++){
    const u=Math.abs(j/hw),h=1-u**6,t=base-21-19*u**4;
    for(let d=0;d<25*h;d++){
      const k=d%6;B.set(x+j,t+d,w[clamp((d<2?6:k===0?1:k===1?4:k>4?2:3)+(j>0?1:0)-(d>13?1:0),0,7)]);
    }
    if(j%16===0){B.rect(x+j,t+2,2,3,p[1]);B.set(x+j,t+2,p[6]);}
  }
  swanNeck(B,x+hw-3,base-38,1,w);
  const a=x+hw;
  // Гребень, подрез клюва и втулка в месте врезки шеи в борт.
  B.ellipse(a+1,base-69,5,4,w[3]);B.ellipse(a+1,base-70,4,3,w[5]);
  B.path([a-8,base-75,a-3,base-74,a+2,base-73,a+6,base-71],w[1],3);
  B.path([a-7,base-76,a-3,base-75,a+1,base-74],w[6]);
  B.path([a+4,base-67,a+11,base-63],w[1],2);
  B.rect(a,base-70,3,3,w[0]);B.set(a+1,base-70,w[7]);
  for(const [d,c] of [[6,1],[5,4],[3,2],[2,6]])B.ellipse(a-4,base-36,d,d,w[c]);
  brace(B,x-hw+2,base-37,x-hw-4,base-52,6,hw,{r:w});
  for(let j=0;j<3;j++)B.line(x-hw-6+j,base-46+2*j,x-hw+1+j,base-49+2*j,RAFT_NET[j%2+1]);
  for(const d of [-1,1])wallShield(B,x+hw*.42*d,base-22,10,HUE.red.slice(1),MIRE.moss.slice(3),x+(d>0?1:0));
}
const MOSS_BEACONS=[[1840,53],[1927,115],[3510,49]];
function raftHomes(A,B,Y){
  const U=WORLD_UP,r=PLANKC;
  raftShed(B,U);
  // Сруб травницы с настилом для сушки трав.
  for(let j=0;j<12;j++){
    const x=1589+j*14,y=U-7;
    const k=j%4===0?-1:j%3===0?1:0;
    B.ellipse(x,y,8,8,RAFT_R[1]);
    B.ellipse(x,y-1,7,6,(a,b)=>RAFT_R[b>y+1||a<x-5?2:4+k]);
    B.ellipse(x+k,y-1,5,4,RAFT_R[3+k]);
    B.ellipse(x+k,y-1,4,3,RAFT_R[4+k]);
    B.line(x+k,y-1,x+(j%2?4:-5),y+1+j%4,RAFT_R[2]);
  }
  joist(B,1564,1762,U-24,11,112,{r});
  for(const x of [1608,1716])for(let n=0;n<3;n++)B.rect(x+n*2,U-24,1,23,RAFT_NET[2]);
  // Труба за скатом, нижний ряд камней утоплен в дёрн.
  const t=U-118,stone=HUE.rock;
  B.rect(1693,t,12,24,(x,y)=>stone[x<1696?2:x>1703?3:4]);
  for(let j=0;j<4;j++){
    const a=1696+(j%2)*5;
    B.rect(1693,t+6*j,12,1,stone[2]);B.rect(a,t+6*j,1,6,stone[2]);
    B.rect(a+1,t+6*j+1,1704-a,1,stone[5]);
  }
  B.rect(1691,t-3,16,5,stone[1]);B.rect(1691,t-3,16,3,stone[4]);B.rect(1692,t-3,14,1,stone[6]);
  // Сушилка у сходней. Правый край оставляет просвет до знака травницы.
  for(const x of [1557,1585]){
    stanchion(B,x,U-24,U-101,5,x,{r});
    B.rect(x-3,U-29,7,5,r[1]);B.rect(x-3,U-28,7,1,r[5]);
  }
  joist(B,1553,1589,U-100,5,314,{r});
  for(const x of [1557,1585]){
    raftPin(B,x,U-98);
    const d=x===1557?1:-1;
    brace(B,x,U-47,x+8*d,U-27,4,x,{r});
    joist(B,x-4,x+5,U-49,4,x,{r});
  }
  joist(B,1553,1589,U-29,5,317,{r});
  for(const [j,x] of [1562,1571,1580].entries())raftDangle(B,x,U-97,j,true);
  raftGable(B,1668,U-24,53,52,386);
  stanchion(B,1842,U+14,U-59,6,678,{r});
  brace(B,1842,U+2,1862,U-14,5,682,{r,k:-1});
  for(let i=0;i<3;i++)B.rect(1838,U-34+2*i,8,1,RAFT_NET[2+(i&1)]);
  joist(B,1836,1848,U-60,3,155,{r});
  raftFerry(B,1921,U-1);
  raftCord(B,1934,U-23,2003,U-39,6);
  stanchion(B,2003,U-3,U-46,7,883,{r});
  for(let j=0;j<4;j++)B.rect(1999,U-42+j*2,8,1,RAFT_NET[3]);
  raftFerry(B,3453,U-1,42,false);
  raftCord(B,3397,U-39,3418,U-25,6);
  stanchion(B,3397,U-6,U-45,5,836,{r});
  // У ближнего парома огонь на свае и мачте. На дальней ладье
  // фонарь зацеплен за клюв, его обод не касается резной шеи.
  for(const [x,h] of MOSS_BEACONS){
    const y=U-h;
    if(x===3510){
      B.path([x-5,y-17,x-1,y-17,x,y-16,x,y-4],RAFT_NET[0],2);
      B.line(x,y-15,x,y-5,RAFT_NET[2]);B.set(x-3,y-17,RAFT_NET[3]);
    }
    B.rect(x-3,y-4,7,9,RAFT_NET[1]);B.rect(x-2,y-3,5,7,RAFT_NET[0]);
    B.rect(x-4,y-4,9,1,RAFT_R[2]);B.rect(x-3,y-5,7,1,RAFT_R[4]);
    B.rect(x-3,y+4,7,1,RAFT_R[2]);B.rect(x-2,y+3,5,1,RAFT_R[4]);
  }
}


const MOSS_SHIELDS=[
  {x:2236,h:78,hook:101,tree:2298,base:52,c:'#f5ba66',name:'солнце',r:ramp('#8d4827 #c68a3a #eac364')},
  {x:2370,h:118,hook:148,tree:2444,base:91,c:'#99d4df',name:'река',r:ramp('#234354 #397583 #85bbc1')},
  {x:2559,h:78,hook:108,tree:2590,base:52,c:'#a7c874',name:'лес',r:ramp('#334222 #658338 #abc26b')}
];
function mossBoughs(A,B,Y){
  const U=WORLD_UP,r=MIRE.bark;
  for(const [i,{x,h,hook,tree:t}] of MOSS_SHIELDS.entries()){
    const b=i===1?U+6:Y(t)+3;
    northernPine(B,t,b,[50,59,48][i],0,628+i,{r,moss:.48,stubs:4,roots:[[1,52,30],[-1,42,38]],boughs:[[218,1,86],[275,-1,96,'front'],[298,1,68],[345,-1,97,'front']]});
    const v=U-hook;
    // Сучок утолщается у развилки. Тени и мох считаем сразу на всём силуэте.
    const j=[0,7,-4][i];
    timber(B,[
      bough([[t,v+46,14],[t-14,v+23,10],[x+13+j,v+3,6],[x-8,v-3,4],[x-17-j,v-16,3],[x-27,v-22,1]]),
      bough([[x-12,v-8,3],[x-10,v-23,1.7],[x-4,v-32,1]]),
      bough([[x-9,v-17,2],[x+2,v-19,1],[x+13,v-30,1]]),
      bough([[t-16,v+21,5],[t-21,v-1,3],[t-16,v-13,1]])
    ],r.slice(1),x,{moss:(X,Y,a)=>a<2&&vnoise(X/6,Y/3,x)>.42&&MIRE.moss[a?3:4]});
    for(const d of [-22,13])if(i!==2||d<0)leafage(B,[[x+d,v-23,14,7],[x+d+6,v-30,9,6]],MIRE.moss.slice(1,5),x+d);
    for(const a of [-4,3])B.line(x+a,v-4,x+a,v,RAFT_NET[2],2);
    B.rect(x-7,v-2,14,2,RAFT_NET[1]);
    fungi(B,t+23,b-64,4,678+i,1);
    if(i===2)fungi(B,t-22,b-24,3,683,-1);
  }
  perchDeck(B,2202,2312,U-52,U-11,74,{braces:[[2290,-1,32],[2302,1,11]]});
  perchDeck(B,2337,2477,U-91,U,82,{braces:[[2437,-1,43],[2448,1,22]]});
  stumpArt(B,2508,2563,U-52,Y(2530)+4,833,{roots:[[-1,27,24],[1,13,16]]});
  perchDeck(B,2586,2660,U-86,U-10,84,{braces:[[2598,1,49]]});
  for(const [x,h] of [[2298,52],[2444,91],[2590,86]]){
    const y=U-h;
    B.rect(x-4,y,9,7,HUE.iron[1]);B.rect(x-3,y+1,7,4,HUE.iron[3]);
    for(const d of [-2,2])B.set(x+d,y+2,HUE.iron[5]);
  }
  const w=ramp('#3f251c #6e3428 #954835'),dark=ramp('#1b1a13 #2d2b24 #433e33');
  // Пятки упираются в ствол под настилом.
  for(const [x,h] of [[2290,10],[2302,31],[2437,38],[2448,59],[2598,27]]){
    const y=U-h;
    B.rect(x-3,y-4,7,8,HUE.wood[1]);B.rect(x-2,y-4,5,6,HUE.wood[3]);
    B.rect(x-3,y-5,7,1,HUE.wood[5]);raftPin(B,x,y-1);
  }
  for(const [x,h,t] of [[2200,140,2298],[2322,163,2298],[2475,180,2444],[2656,147,2590]]){
    const y=U-h,k=x<t?-1:1;
    const q=t+(x-t)*.6;
    timber(B,[bough([[t,y+24,9],[q,y-19,5],[x-k*11,y-26,3],[x,y-24,2.4],[x+15*k,y-31,1]]),
      bough([[q,y-18,3.8],[q-4*k,y-36,2],[q+3*k,y-44,1]])],r,x);
    B.line(x,y-24,x,y,RAFT_NET[2],2);
    wallShield(B,x,y,12,w,dark,x);
  }
  boardSign(B,2129,U-14);
}


KIND.hangFish={w:44,h:45,mat:'wood',g:'v',hp:1,n:9,art(B,x,y){
  for(const [a,h] of [[x-20,41],[x+20,45]]){
    stanchion(B,a,y,y-h,4,34,{r:PLANKC});B.rect(a-3,y-2-h,6,3,PLANKC[6]);
  }
  const cord=raftCord(B,x-20,y-37,x+20,y-41,5);
  for(const u of [x-20,x+20]){
    B.rect(u-2,cord(u)-1,5,4,RAFT_NET[0]);B.rect(u-2,cord(u),5,1,RAFT_NET[2]);
  }
  for(let j=0;j<3;j++){
    const u=x-12+j*12;
    raftDangle(B,u,cord(u),j+3,false);
  }
}};
function mossPiles(B,q,U,near,seed){
  const n=Math.max(2,rn((q.x1-q.x0)/37));
  for(let i=0;i<n;i++){
    const x=rn(lerp(q.x0+9,q.x1-9,i/(n-1)));
    if(x===1772||x===1838)continue; // Стойки фонарей доходят до воды.
    if(heightAt(x)>0||x>1140&&x<1351||x>=1580&&x<=1750||x>1890&&x<1990||x>3411&&x<3495)continue;
    const h=walkBase(q,x);
    if(!near){
      const y=U-rn(h);
      for(const d of [-1,1]){
        const end=clamp(x+d*16,q.x0+2,q.x1-2);
        if(Math.abs(x-end)>9)brace(B,x,y+20,end,y+4,4,seed+x,{r:PLANKC,k:-1});
      }
    }
    walkPiles(B,{...q,x0:x-8,x1:x+2,h,h1:undefined},U,near,seed+i);
    if(near){
      const t=U-rn(h)+5;
      joist(B,x-5,x+6,t,4,x,{r:PLANKC,k:-1});
      raftPin(B,x,t+1);
    }
  }
}
