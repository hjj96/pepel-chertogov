'use strict';
/* Хальв, бывший судья. Щит повторяет медный обод с ложи,
   утерянная заклёпка по-прежнему лежит за старой табличкой. */
function cupWard(b,x,y,r,sf){
  const c=COPPER.ox,f=COPPER.iron,w=Math.max(2,r*sf);
  b.ellipse(x,y,w,r,f[0]);
  b.ellipse(x-.35,y-.4,w-.64,r-.72,(u,v)=>tn(c,3.8+(x-u)/w+(y-v)/r));
  b.ellipse(x,y,Math.max(1,w-2),r-2,(u,v)=>tn(f,2.1-.91*Math.sin(Math.atan2(v-y,u-x)*4)));
  if(w>5){
    for(let i=0;i<8;i++){
      const v=i*TAU/8,dx=rn(Math.cos(v)*(w-2)),dy=rn(Math.sin(v)*(r-2));
      b.set(x+dx,y+dy,c[5]);
    }
    b.path([x-w*.6,y-r*.44,x,y,x+w*.44,y-r*.6],c[4]);
    b.line(x,y,x-1,y+r*.72,c[4]);
  }
  b.ellipse(x,y,w*.41,r*.43,c[1]);
  b.ellipse(x-.3,y-.3,w*.34,r*.34,c[4]);b.set(x-1,y-1,c[7]);
}
WEAR.shield.clapper={name:'Медное эхо',wt:5,def:0,at:'ring',how:'под трибунами',
  what:'Хальв отбивал этим щитом счёт. Чуть проще парировать. На блок уходит на пятую часть меньше сил.',
  look:{shield:{r:9.6,art:cupWard}}};
PERK['shield:clapper']={parry:.035,guard:-.2};
HOWTO['shield:clapper']='Судья под трибунами. Нужен венок зрителей и медная заклёпка.';
RACK.shield.push('clapper');PRIZES.push('shield:clapper');

headArt('cupJudge',[
  '.....eeeeee.....',
  '...eeffgggfe....',
  '..eeeggffgffe...',
  '..ddfeSSSSsse...',
  '.aefSSSssssSsa..',
  '.aebbkakkSkkka..',
  '.aeSSkaakskwwk..',
  '.afdSkkkSskwwk..',
  '.afeeSSSssssfe..',
  '.defefeeffffef..',
  '..adfefkkkkefe..',
  '...aeffgggffe...',
  '...adeegggfee...',
  '....adefffed....',
  '.....aefffe.....',
  '......aeed......',
  '.......ed.......'
],{},[11,7,10]);
// Старый судья сохранил повязку. Трессы и вторая борода вещего ему не нужны.
LIDS.cupJudge=[HEADPAL.S,HEADPAL.B];
const CUP_MALLET={
  b:Buf.art([
    '...........kkk..','..........kggfk.','..........kdffk.',
    '..........kdffk.','kkkkkkkkkkkdddk.','k23333333322332k',
    'k122222222k112k.','kkkkkkkkkkkdffk.','..........kdfgk.',
    '..........kdfgk.','..........kdddk.','...........kkk..'
  ],{...HEADPAL,1:hex('#4e2d26'),2:hex('#9d5833'),3:hex('#d79553'),
    d:hex('#564849'),f:hex('#ac8c68'),g:hex('#ffda90')}),
  px:4.5,py:5.5,len:10,hw:5
};
// Пластинка со счётом в дальней руке. Боёк ложится на её верхнюю кромку.
WEAPON.cupTally={b:Buf.art(['..kkk...........','..k2k...........',
  '.kk2kkkkkkkkkkk.','k23333333333332k','k12223232323231k','.kkkkkkkkkkkkkk.'],
  {...HEADPAL,1:hex('#5a3223'),2:hex('#ad632f'),3:hex('#f6b451')}),px:3,py:1};
LOOK.cupJudge={...LOOK.vis,head:'cupJudge',headY:5,weapon:null,cape:null,tails:null,k:1.04,
  fx:{chest(b,{cx,cy,hx,hy,w}){
    const c=COPPER.ox,x=rn(hx),y=rn(hy);
    b.path([cx-w+1,cy,cx-3,cy+4,cx+3,cy+5,cx+w,cy+2],c[2],2);
    b.rect(x-6,y+1,13,3,COPPER.red[1]);b.rect(x-5,y+2,11,1,COPPER.red[3]);
    b.rect(x-2,y-1,4,3,c[3]);b.rect(x-1,y,2,1,c[1]);b.set(x-2,y-1,c[4]);
  }},
  torso:cloth(COPPER.red.slice(1,4)),sleeve:COPPER.iron.slice(2,5),
  cuff:COPPER.ox.slice(2,5),legs:COPPER.wood.slice(1,4),boots:COPPER.wood.slice(0,3)};
function cupJudge(s,X,Y,w){
  const {elder:x,depth:y}=COPPER,t=G.calm?4:G.ft,a=s.cup;
  if(X(x)<-56||X(x)>w+56||Y(y)>V.h+62)return;
  if(!a.elder){a.elder=new Actor(x,'cupJudge',120,108,58,87);a.elder.floor=()=>y;}
  const f=a.elder;
  f.state='folk';f.face=P.x<x?-1:1;f.y=y;
  const near=P.y>62&&Math.abs(P.x-x)<74,breath=Math.sin(t*2.7),high=near?Math.sin(t*2):0;
  // Два удара с отскоком и пауза. При разговоре рукоять остаётся в кулаке.
  const beat=t%3.1,r=beat%.79;
  const swing=beat<1.58&&!near?smooth(r/.34)*(1-smooth((r-.35)/.13)):0;
  const recoil=beat<1.58&&!near?smooth((r-.48)/.08)*(1-smooth((r-.56)/.17)):0;
  const thanks=t-a.returnedAt,recognise=near&&thanks<1.46?smooth(thanks/.34)*(1-smooth((thanks-.74)/.72)):0;
  const lift=near?.38+high*.12+.24*recognise:swing+recoil*.23;
  f.t=t;
  f.paint(pose({ln:near?4*recognise:4-4*lift,nod:near?breath*3+13*recognise:9-lift*7,hy:breath*.54-lift,
    gk:1,g1x:11+4*lift,g1y:-15-lift*11,ab:7,g2x:12,g2y:-10,bb:4,item:'cupTally',
    wa:near?-54+high*5:8-lift*87,arm9:CUP_MALLET,
    f1x:9,f2x:-7,lid:t%4.3>4.18?0:1}),near?'listen':'count');
  g.save();g.translate(X(x),Y(y));g.scale(f.face,1);g.drawImage(f.cv,-rn(f.rx),-rn(f.ry));g.restore();
  if(near)drawText(g,'Хальв',X(x),Y(y)-62,hex('#ffd989'),.5);
}
function cupCellar(b,y){
  const c=COPPER,{lo,hi,hatch,depth}=c,r=c.wood,I=c.iron,m=c.ox;
  const v=y+depth,R=rng(7549);
  b.rect(lo,y,hi-lo+1,depth,I[0]);
  staves(b,lo,hi,y+26,v,7559,{r:I,w:13,k:2.04,lit:(x,h)=>-Math.max(0,51-(h-y))/28});
  // Глубокие ниши под трибунами. Торцы обшиты поперёк, нижняя
  // доска уходит за ближайшие столбы. Между нишами видна кладка.
  for(const [i,x] of c.walls.entries()){
    if(!i)continue;
    const a=c.walls[i-1]+9,z=x-9;
    const h=y+42;
    b.rect(a,h,z-a,depth-42,I[0]);
    staves(b,a+11,z-10,h+9,v-12,x+7562,{r,w:10,k:1.75,
      lit:(u,t)=>-1.6*smooth((h+46-t)/35)-.85*smooth((28-Math.min(u-a,z-u))/26)});
    for(const d of [-1,1]){
      const u=d<0?a:z;
      for(let j=0;j<7;j++){
        const t=h+j*13;
        b.poly([u,t,u-d*11,t+3,u-d*11,t+15,u,t+12],I[2]);
        b.line(u,t,u-d*10,t+3,I[3]);
      }
    }
    joist(b,a,z,h,9,x,{r,k:-2});
    joist(b,a,z,v-16,6,x+1,{r,k:-2});
    for(let j=0;j<3;j++){
      const t=v-10+4*j;
      b.rect(a,t,z-a,4,I[0]);b.rect(a,t,z-a,1,r[2]);
      for(let u=a+j*17;u<z;u+=53)b.set(u,t,I[0]);
    }
  }
  // Два стеллажа. До капители оставлен просвет для цепей.
  const shelves=[[545,58],[883,64]];
  for(const [x,n] of shelves){
    const l=x-n/2,z=x+n/2;
    b.rect(l,v-109,n,102,r[0]);
    staves(b,l,z,v-109,v-15,x+1263,{r,k:1.48,w:7});
    for(const u of [l,z]){
      stanchion(b,u,v,v-109,6,u,{r,k:-1});
      b.rect(u-5,v-11,11,7,I[1]);b.rect(u-5,v-11,11,1,m[3]);
      cupPin(b,u,v-8,1.5);
    }
    joist(b,l-4,z+5,v-109,4,x,{r,k:-1});
    joist(b,l-4,z+5,v-17,6,x-1,{r,k:-2});
  }
  // У пролётов разной ширины раскосы обходят подвесы ламп и щитов.
  const spans=[[0,44],[19,31],[16,31],[24,33],[14,0]];
  for(const [i,x] of c.walls.entries()){
    for(const d of [-1,1]){
      const span=spans[i][d<0?0:1];
      if(!span)continue;
      const u=x+d*span;
      b.line(x,y+87,u,y+28,r[0],11);
      b.line(x,y+87,u,y+28,r[2],8);
      b.line(x,y+82,u,y+28,r[3],2);
    }
    hallColumn(b,x,v,20,126,x,{bands:[[3,11],[61,12],[96,8]],dim:1.1});
    hallCap(b,x,y+34,x===c.walls.at(-1)?16:20,1.3);
    cupPin(b,x,v-66);
  }
  // Корешки записей отражают свет ближайшей лампы.
  // Внизу оставлено место под ящик и кувшин.
  for(const [x,n] of shelves)for(const top of [59,89]){
    for(const d of [-1,1]){
      const u=x+d*n/2;
      b.rect(u-2,v-top-4,5,17,I[1]);
      b.rect(u-1,v-top-3,3,15,I[3]);cupPin(b,u,v-top+9,1.3);
    }
    joist(b,x-n/2-4,x+n/2+5,v-top,6,x+top,{r,k:-1});
    for(const d of [-1,1])cupPin(b,x+d*n/2,v-top+2,1.3);
    for(let i=0;i<5;i++){
      const u=rn(x-n*.35+i*n*.14);
      if(i<2&&top===59){
        b.ellipse(u,v-top-5,4,5,m[1]);b.ellipse(u,v-top-5,3,4,r[0]);b.set(u,v-top-10,m[4]);
        b.rect(u-2,v-top-1,4,1,m[1]);
      }else{
        const h=R.int(6,16),col=R.pick([c.red,I,m]);
        b.rect(u,v-top-h,5,h,col[1]);b.rect(u+1,v-top-h,3,h,col[2]);
        b.rect(u,v-top-h+3,4,1,col[4]);
        b.rect(u+1,v-top-h,3,1,col[4]);b.rect(u+4,v-top-h+1,1,h-1,col[3]);
      }
    }
  }
  for(const [x,j] of c.shields){
    b.ellipse(x+2,v-71,14,14,r[0]);
    linkUp(b,x,y+32,v-86);
    b.path([x-6,v-82,x,v-89,x+6,v-82],I[1],3);
    b.path([x-6,v-82,x,v-89,x+6,v-82],m[4]);
    hallShield(b,x,v-74,12,j,.53);
    for(let i=0;i<6;i++)b.set(x+rn(Math.sin(i*TAU/6)*11),v-74+rn(Math.cos(i*TAU/6)*11),m[4]);
  }
  b.rect(lo,y+25,hi-lo+1,9,I[0]);
  // Проём за цепью, свет от верхней площадки.
  b.rect(hatch-14,y,29,34,I[0]);
  for(const d of [-1,1]){
    const u=hatch+d*16;
    stanchion(b,u,v,y,6,u,{r,k:-1});
    for(const h of [32,80,134]){
      b.rect(u-4,y+h,9,6,I[1]);b.rect(u-4,y+h,9,1,I[4]);cupPin(b,u,y+h+2,1.5);
    }
  }
  for(const d of [-1,1]){
    const x=hatch+d*8;
    b.rect(d<0?x-11:x,y-6,12,6,I[1]);
    b.rect(d<0?x-11:x,y-6,12,1,I[4]);cupPin(b,x+9*d,y-3,1.5);
    linkUp(b,x,y-6,v);
    b.rect(x-2,y-7,5,4,I[1]);b.rect(x-2,y-6,5,1,I[5]);
  }
  for(let j=0;j<depth;j+=RUNG){
    b.rect(hatch-9,v-j-4,19,4,I[0]);b.rect(hatch-9,v-j-4,19,1,I[6]);
    b.rect(hatch-9,v-j-3,19,2,I[3]);
    for(const x of [hatch-8,hatch+8]){
      b.rect(x-1,v-j-4,3,4,I[3]);b.rect(x-1,v-j-4,3,1,I[5]);
      b.set(x,v-j-2,I[5]);
    }
  }
  cupLedger(b,c.plaque,v);
  // Масляные лампы целиком подвешены на цепочках. Фитиль — последняя
  // тёмная точка над медным ободом, в ней же корень живого огня.
  for(const x of c.lamps){
    const a=68,h=v-a;
    linkUp(b,x,y+21,h-22);
    b.path([x-9,h+2,x-9,h-16,x,h-23,x+9,h-16,x+9,h+2],I[1],3);
    b.path([x-9,h+2,x-9,h-16,x,h-23,x+9,h-16,x+9,h+2],m[3]);
    b.poly([x-10,h+1,x+11,h+1,x+6,h+9,x-5,h+9],m[2]);
    b.rect(x-10,h+2,21,2,m[4]);b.rect(x-7,h+5,16,2,m[1]);
    // Кованая крышка отражает огонь. Обе дужки входят в проушины.
    b.poly([x-12,h-14,x-6,h-21,x,h-23,x+7,h-21,x+13,h-14],m[1]);
    b.path([x-11,h-15,x-6,h-20,x,h-22,x+6,h-20,x+11,h-15],m[4]);
    b.rect(x-11,h-16,23,3,I[1]);b.rect(x-11,h-14,23,1,m[5]);
    for(const d of [-1,1]){
      cupPin(b,x+9*d,h+1,1.45);
      b.line(x+8*d,h-13,x+8*d,h,m[5]);
      b.line(x+6*d,h-19,x+2*d,h-16,m[3]);
    }
    b.rect(x-4,h,9,2,I[2]);b.rect(x-1,h-1,2,2,I[0]);
    b.rect(x-5,h+7,11,2,m[4]);cupPin(b,x,h+9);
    cupPin(b,x,h-22,1.8);
  }
  for(let i=lo;i<=hi;i++)for(let j=y+34;j<v;j++){
    const a=smooth((i-lo)/37)*smooth((hi-i)/39)*smooth((j-y-6)/64);
    b.set(i,j,mix(I[0],b.get(i,j),.42+.47*a));
  }
}
function cupLedger(b,x,y){
  const c=COPPER,f=c.iron,r=c.wood;
  b.rect(x-17,y-66,34,65,r[0]);
  staves(b,x-15,x+16,y-64,y-5,7568,{k:3,w:8,r});
  b.rect(x-20,y-66,41,6,r[4]);b.rect(x-22,y-6,45,6,r[3]);b.rect(x-22,y-6,45,1,r[5]);
  for(const d of [-1,1])cupPin(b,x+16*d,y-63,1.4);
  b.rect(x-13,y-25,27,15,f[0]);b.rect(x-12,y-24,25,11,c.ox[2]);
  for(let i=0;i<7;i++){
    const u=x-9+3*i;
    b.line(u,y-15,u-1,y-22,c.ox[4]);
    if(i===4)b.line(u-8,y-21,u,y-16,c.ox[4]);
  }
  for(let j=0;j<3;j++)b.line(x-9,y-56+j*6,x+8,y-56+j*6,r[1]);
}
function cupCellarLife(s,X,Y,w){
  const c=COPPER,T=G.taken,v=Y(c.depth);
  if(v>V.h+124)return;
  for(const [j,x] of c.lamps.entries()){
    const u=X(x);
    if(u< -112||u>w+112)continue;
    glowAt(g,u,v-72,18,'255,126,37',.27+.05*Math.sin(7*G.ft+j));
    fireSm.put(u,v-68,j*.213,.56);
    addLight(x,c.depth-75,102,'#faa34e',.59+.045*Math.sin(G.ft*5+j),.27);
  }
  addLight(c.hatch,c.depth-70,106,'#ed774d',.54,.12);
  const x=X(c.plaque),y=v-45;
  if(!T.cupRivet){
    g.drawImage(W.ring.shield,x-21,y-21);
    const k=G.calm?1:Math.pow(Math.max(0,Math.sin(G.ft*2.7)),6);
    glowAt(g,x+11,y-8,21,'238,179,73',k*.7);
    northPixel(x+10,y-9,3,3,k>.22?'#fffad1':'#c2863d');
  }else if(!hasWear('shield:clapper'))g.drawImage(W.ring.shield,x-21,y-21);
  cupJudge(s,X,Y,w);
  if(Math.abs(P.x-c.elder)<149&&P.y>=c.depth-44&&!T.cupMet)
    addLight(c.elder,c.depth-26,65,'#efca8a',.28,.14);
}
function cupUnderside(s){
  const c=COPPER,T=G.taken;
  if(P.y<60||s.battle?.active)return null;
  if(northNear(c.elder,-c.depth,29))return {s:'Хальв · поговорить',x:c.elder,run:cupListen};
  if(northNear(c.plaque,-c.depth,23))return {s:T.cupRivet?'Прочесть зарубки':'Осмотреть старый щит',x:c.plaque,run:()=>{
    if(!T.cupRivet){
      T.cupRivet=1;snd('glint',c.plaque,.7);saveGame();
      FX.text(c.plaque,c.depth-67,'Медная заклёпка',C.gold[2]);
      northTell('На заклёпке выцарапано одно имя. Хальв.');
    }else northTell('За каждый бой по зарубке. Семь раз Хальв выходил к волчьим воротам.');
  }};
  return null;
}
function cupListen(){
  const T=G.taken,c=COPPER;
  T.cupMet=1;
  if(hasWear('shield:clapper')){
    northTell('Силу считай, не удары. Мой круг выдержит и за тебя.',4.6);
  }else if(!T.cupRivet){
    northTell('Слева за сундуком мой щит. Глянь, не осталось ли в нём хоть одной медной заклёпки?');
  }else if(!T['tale-ring']){
    northTell(T.cleanRing?'Теперь поклонись зрителям у венка. Он висит у правых ворот.':'Постой одну волну без раны. А потом поклонись у венка перед кабаньими воротами.',6);
  }else{
    northR().cup.returnedAt=G.calm?undefined:G.ft;
    snd('clang',c.elder,.72);gain('shield:clapper');
    northTell('Положил твою заклёпку в самую середину. Теперь и восьмая зарубка будет твоя.',6.4);
    FX.sparks(c.elder-18,c.depth-25,-1,12);
  }
  saveGame();
}
