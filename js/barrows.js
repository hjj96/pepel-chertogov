'use strict';
/* Дорога над семью могилами. Места, где стоят колокола и двери, совпадают
   с точками действия, и на склоне, и после разрушения подмостей. */
const YARD_BELLS=[830,3320,4850],YARD_GATES=[1420,2000,3980];
const graveyard=LANDS.barrows;
Object.assign(graveyard,{softness:[1.05,1.43,1.29,1.12,1],soilDepth:34});
northDecks('barrows');


const YARD_GOLD=ramp('#261711 #593418 #895027 #bb803a #e7b666 #fff19e');
// Могила звонаря. От тонкой зарубки к широкой, в порядке звона.
function yardCross(at,n){
  return made('yard-cross-'+n,()=>{
    const b=new Buf(36,58),x=18,y=52,a=YARD_GOLD;
    const r=ramp('#19191b #27272d #3e4043 #53565a #74766e #9b9e8b #c9c4a4');
    const base=rn(ground(at));
    for(let i=-11;i<=11;i++){
      const u=x+i,top=y-4+Math.max(0,Math.abs(i)-9),end=y+rn(ground(at+i))-base;
      b.rect(u,top,1,end-top+2,r[i<-8?1:i<8?2:3]);b.set(u,top,r[4]);
    }
    b.rect(x-8,y-6,17,3,r[1]);b.rect(x-7,y-6,14,2,r[3]);b.rect(x-6,y-6,12,1,r[5]);
    b.rect(x-6,y-44,13,38,r[2]);b.rect(x-4,y-44,10,38,r[3]);
    b.rect(x+5,y-43,2,37,r[4]);b.rect(x+6,y-43,1,16,r[5]);
    b.rect(x-6,y-47,13,5,r[2]);b.rect(x-5,y-48,11,4,r[3]);
    b.rect(x-5,y-48,11,1,r[5]);b.rect(x+2,y-46,3,1,r[4]);
    b.rect(x-14,y-37,29,9,r[2]);b.rect(x-12,y-37,26,7,r[3]);
    b.rect(x-13,y-37,27,1,r[5]);b.rect(x+13,y-36,2,6,r[4]);
    for(const d of [-1,1]){
      const u=x+12*d;
      b.rect(u-1,y-38,3,11,r[2]);b.rect(u,y-38,2,10,r[4]);b.set(u,y-38,r[6]);
      b.set(u,y-33,r[1]);b.set(u,y-34,r[5]);
    }
    // Литой бубенец посередине перекладины.
    b.ellipse(x,y-33,7,8,r[5]);b.ellipse(x,y-33,6,7,r[1]);
    b.rect(x-1,y-39,3,2,a[2]);b.rect(x-2,y-37,5,5,a[2]);
    b.rect(x-3,y-35,7,5,a[2]);b.rect(x,y-36,2,6,a[3]);b.rect(x+1,y-35,1,3,a[4]);
    b.rect(x-4,y-31,9,2,a[2]);b.rect(x-4,y-31,9,1,a[4]);b.rect(x,y-29,2,2,a[3]);
    for(let i=0;i<3;i++)for(let j=0;j<8;j++){
      const u=x-3+j,t=y-22+i*6-rn(j/6);
      b.rect(u,t,1,i+1,i<n?a[4]:r[0]);b.set(u,t+i+1,i<n?a[5]:r[5]);
    }
    b.outline(EDGE);
    return b.canvas();
  });
}
function yardBellArt(i) {
  return made('yard-chime-'+i,()=>{
    const b=new Buf(46,68), a=YARD_GOLD;
    const r=[.81,1,.95][i],R=rng(1826+i),u=23;
    const profile=[6,8,11,13,14,15,19,21];
    for(let j=0;j<44;j++){
      const n=j/43*6.99,base=Math.floor(n),w=rn(r*lerp(profile[base],profile[base+1],n-base));
      b.rect(u-w,12+j,w*2+1,1,a[1]);
      for(let dx=1-w;dx<w;dx++){
        const d=dx/w;
        const light=.36+.51*Math.cos((d-.18)*Math.PI*1.1)+Math.sin(7.5*d)*.095;
        b.set(u+dx,12+j,a[clamp(rn(1+3.1*light+R.range(-.36,.25)-(j>36?.7:0)-i*.18),1,5)]);
      }
    }
    for(const [w,y] of [[6,13],[12,24],[14,45],[20,52]]){
      const h=rn(w*r);
      b.rect(u-h,y-1,2*h+1,4,a[1]);b.rect(u-h,y,2*h+1,2,a[3]);
      b.rect(u-rn(h*.3),y,rn(h*.8),1,a[5]);
    }
    for(let k=0;k<=i;k++){
      const x=u+(k-i*.5)*7;
      b.path([x-2,41,x-2,30,x+2,35,x-2,37],a[1],1.6);
      b.set(x-1,41,a[5]);
    }
    // Под светлым поясом видна изнанка раструба.
    const lip=rn(21*r);
    b.ellipse(u,55,lip,2.4,a[2]);
    b.ellipse(u,55,lip-2,1.5,a[0]);
    b.rect(19,8,9,5,a[2]);b.rect(20,7,6,6,a[3]);b.rect(23,8,1,6,a[5]);
    b.outline(INK);return b.canvas();
  });
}
function yardBell(s,x,d) {
  const i=YARD_BELLS.indexOf(x);s.rings??={};
  if(s.time-(s.rings[i]?.at??-10)<.76)return 0;
  s.rings[i]={at:s.time,d};
  const y=ground(x)-46;
  lamp(x,y,83,'#ffb25a',.58);snd('hall',x,.89);northChime(i,x);
  northRingBones(x);
  for(const f of G.foes)if(f.type==='bones'&&!f.dead&&f.state==='sleep')f.rise(x,Math.min(.54,Math.abs(f.x-x)/900),'bell');
  northStoryBell(x);
  return 1;
}
// Плата за перевоз. Отзвук идёт от первого щита к последнему. Малый круг не будит лежащих под большими колоколами.
const YARD_ETCH=['Могильная ограда','Звонница','Костяной причал'];
function yardRoute(){
  return G.taken.yardFare&&!northTaleDone('barrows')?clamp(G.taken.bellCount||0,0,2):-1;
}
function yardFare(s){
  const u=PASS.x0-9,v=PASS.eye+6,r=13;
  const t=s.fare?s.time-s.fare.at:9;
  const k=clamp(1-t/2.1,0,1);
  const a=G.calm?0:(s.fare?.d||1)*Math.sin(t*12)*.55*k*k;
  return {u,v,t,x:u+rn(r*Math.sin(a)),y:v+rn(r*Math.cos(a))};
}
function yardKnock(s,x0,x1,y0,y1,d){
  if(G.inBoss)return 0;
  const {x,y,t}=yardFare(s);
  if(t<.78||x<x0-8||x>x1+8||y<y0-8||y>y1+8)return 0;
  const T=G.taken;
  s.fare={at:s.time,d};
  if(!T.yardFare){T.yardFare=1;T['track-barrows']=1;saveGame();}
  const j=yardRoute();
  snd('ting',x,.62);FX.sparks(x,y,d,4);lamp(x,y,50,'#f4bc68',.36);
  northTell(j===-1?(G.won.barrows?'Три щита горят. Ладья ушла. На пристани пусто.':'Три щита горят. За пеленой ждёт лодочник.'):[
    'Первый щит. На меди вырезана могильная ограда. Ищи колокол у неё.',
    'Второй щит. За крестами видна высокая звонница.',
    'Третий щит. Костяной причал. Там, где лодочник ждёт живых.'
  ][j],5.8);
  return 1;
}
function yardMarks(){
  if(!G.taken.yardFare)return [];
  const n=G.taken.bellCount||0,j=yardRoute();
  return YARD_BELLS.map((x,i)=>[x,0,YARD_ETCH[i]+' · '+(i<n?'прозвучал':j===i?'очередной колокол':'колокол'),i<n?'tale':i===j?'trail':null,41]);
}
CHLAND.barrows.notes=yardMarks;
function yardFareArt(){
  return made('yard-fare',()=>{
    const b=new Buf(21,21),r=YARD_GOLD;
    for(const [k,i] of [[9,0],[8,3],[7,1],[6,2]])b.ellipse(10,10,k,k,r[i]);
    b.path([4,7,5,5,8,3,11,3],r[4]);
    b.path([5,9,7,12,13,12,16,8],r[0],2);b.path([5,8,7,11,13,11,15,8],r[5]);
    b.line(9,6,9,10,r[4]);b.path([11,6,13,8,11,8],r[4]);
    b.rect(8,14,5,1,r[3]);b.outline(INK);return b.canvas();
  });
}
function yardFareDraw(front,x0,y0){
  const s=northR();
  if(!s)return;
  const {x,y,u,v,t}=yardFare(s);
  if(!front){
    const l=x0+u-PASS.ox,h=y0+v-PASS.oy,i=x0+x-PASS.ox,j=y0+y-PASS.oy;
    northLine(l,h,i,j,'#1b181b',3);northLine(l,h,i,j,'#998061');
    northPixel(l-2,h-2,5,4,'#1b1716');northPixel(l-1,h-2,3,2,'#a2844f');
    g.drawImage(yardFareArt(),i-10,j-10);
    if(t<.6)glowAt(g,i,j,16,'246,182,89',.43*(1-t/.6));
    return;
  }
  const route=yardRoute();
  for(const [k,[a,h]] of W.jamb.shields.entries()){
    const X=x0+a,Y=y0+h;
    const awake=(G.taken.bellCount||0)>k,age=t-.22-k*.14;
    const flash=age>=0&&age<1.6?(1-age/1.6)**2:0;
    if(!awake&&!flash)continue;
    const c=awake?'#e1ad61':k===route?'#ffde89':'#786d59';
    g.globalAlpha=awake?1:flash;
    northLine(X-2,Y-3,X+2,Y-3,c);northLine(X-2,Y+3,X+2,Y+3,c);
    for(const d of [-1,1])northLine(X+3*d,Y-2,X+3*d,Y+2,c);
    northPixel(X-1,Y-1,2,2,k===route?'#fffbd9':'#f9d891');g.globalAlpha=1;
    if(flash)glowAt(g,X,Y,15,'255,185,59',flash*((k===route||awake) ? .75 : .18));
  }
}
function yardHit(s,x0,x1,y0,y1,d) {
  for(const x of YARD_BELLS){
    if(x<x0-12||x>x1+12||y0>ground(x)-15||y1<ground(x)-68)continue;
    return yardBell(s,x,d);
  }
  return yardKnock(s,x0,x1,y0,y1,d);
}
function yardDraw(s,X,Y,w) {
  for(const [i,x] of YARD_BELLS.entries()){
    if(X(x)<-90||X(x)>w+90)continue;
    const q=s.rings?.[i],t=q?s.time-q.at:4;
    const sway=t<3.6?(1-t/3.6)**2*q.d:0;
    // При наклоне в 0,16 рад край широкой чаши отходит на 7 клеток.
    const a=rn(Math.sin(t*7.8)*sway*10)*.018;
    const u=X(x),v=Y(ground(x))-77;
    const cl=rn(Math.sin(t*8.6-.81)*sway*13),lit=(G.taken.bellCount||0)>i;
    // Верёвка уходит за колокол. Верхняя петля на блоке у правого
    // раскоса, рукоять следует за звоном, не пересекая зарубки на меди.
    const pull=rn(cl*.11),rope=u+25;
    northLine(rope,v-6,rope+pull,v+59,'#493724',2);northLine(rope+1,v-6,rope+1+pull,v+58,'#ae8852');
    northPixel(rope-3+pull,v+58,8,4,'#392318');northPixel(rope-2+pull,v+59,6,2,'#ac6931');
    northPixel(rope+pull,v+57,2,4,'#e4b65d');
    g.save();g.translate(u,v);g.rotate(-a);
    // Язык заканчивается литой грушей. На правом взмахе
    // между ней и рукоятью по-прежнему виден просвет.
    northLine(-1,22,cl-1,53,'#242229',3);northLine(0,22,cl,53,'#90764b');
    northPixel(cl-2,49,5,10,'#301d17');northPixel(cl-3,51,7,7,'#301d17');northPixel(cl-4,53,9,4,'#301d17');
    northPixel(cl-1,50,3,8,'#855026');northPixel(cl-2,52,5,5,'#855026');northPixel(cl-3,54,7,2,'#ae7435');
    northPixel(cl,52,2,3,'#e4b25c');northPixel(cl+1,53,2,1,'#ffee9d');
    g.drawImage(yardBellArt(i),-23,-9);
    if(lit){
      for(let k=0;k<=i;k++){
        const a=(k-i*.5)*7;
        northLine(a-2,32,a-2,21,'#ffe9a7');northLine(a-2,21,a+2,26,'#ffe9a7');northLine(a+2,26,a-2,28,'#ffe9a7');
      }
    }
    g.restore();
    northPixel(rope-4,v-10,6,6,'#392c21');northPixel(rope-5,v-9,8,4,'#281d18');
    northPixel(rope-3,v-10,4,6,'#805731');northPixel(rope-4,v-9,6,4,'#966f43');
    northPixel(rope-2,v-8,2,2,'#392318');northPixel(rope-2,v-10,3,1,'#e4b65d');
    if(lit)addLight(x,ground(x)-54,39,'#ffc252',.37+.1*Math.sin(G.t*2));
  }
}
function tombRailArt(b,x,y,seed,o){
  const r=ramp('#131718 #232424 #3f4844 #64694f #97a693 #b5c3a6'),R=rng(seed);
  // Полосы куют по склону. В месте стыка двух звеньев у них общая
  // отметка высоты. У каждого звена свой край с заклёпкой.
  const h0=rn(ground(o.at)),base=dx=>y+rn(ground(o.at+dx))-h0;
  const left=base(-25),right=base(25);
  const rail=dx=>rn(lerp(left,right,(dx+25)/50));
  for(const v of [10,23]){
    for(let i=-25;i<25;i++){
      const top=rail(i)-v;
      b.rect(x+i,top,1,3,r[1]);b.set(x+i,top,r[3]);
    }
    for(const i of [-24,23]){
      const top=rail(i)-v;
      b.rect(x+i-1,top-1,3,5,r[1]);b.rect(x+i-1,top-1,3,1,r[3]);
      b.set(x+i,top+1,r[4]);
    }
  }
  for(const dx of [-20,-10,0,10,20]){
    const h=(dx===0?37:30)+R.int(-1,2),a=x+dx,foot=base(dx),t=foot-h;
    b.rect(a-1,t+3,3,foot-t-2,r[1]);b.rect(a,t+4,1,foot-t-4,r[3]);b.rect(a+1,t+7,1,5,r[4]);
    b.poly([a,t,a+3,t+6,a,t+9,a-3,t+6],r[2]);b.line(a,t,a+2,t+6,r[4]);
    for(const j of [9,22])b.set(a,rail(dx)-j,r[5]);
    b.rect(a-2,foot-2,5,3,r[2]);
    for(let k=0;k<3;k++){
      const z=R.int(-3,4);
      b.line(a+clamp(z,-2,2),foot,a+z+R.int(-2,3),foot-R.int(2,7),r[2]);
    }
  }
  if(seed%3===0)for(let i=-21;i<-11;i+=3)b.rect(x+i,rail(i)-20,1,R.int(4,7),hex('#866a36'));
}
// Выбитая полоса может унести навершие или соседний прут.
// Каждая часть без опоры летит отдельным обломком от места разрыва.
function loosePikes(p,raw,chips){
  const {w,h,d}=raw,seen=new Uint8Array(d.length),floor=rn(ground(p.x));
  for(let i=0;i<d.length;i++){
    if(!d[i]||seen[i])continue;
    const cells=[i];seen[i]=1;
    let held=false,x0=w,x1=0,y0=h,y1=0;
    for(let j=0;j<cells.length;j++){
      const k=cells[j],x=k%w,y=Math.floor(k/w);
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      if(y>=p.ay-1+rn(ground(p.x+x-p.ax))-floor)held=true;
      for(let v=Math.max(0,y-1);v<=Math.min(h-1,y+1);v++){
        for(let u=Math.max(0,x-1);u<=Math.min(w-1,x+1);u++){
          const a=v*w+u;
          if(d[a]&&!seen[a]){seen[a]=1;cells.push(a);}
        }
      }
    }
    if(held)continue;
    const b=new Buf(x1-x0+3,y1-y0+3);
    for(const k of cells){
      b.set(k%w-x0+1,Math.floor(k/w)-y0+1,d[k]);d[k]=0;
    }
    if(cells.length>=7)chips.push({b,x:(x0+x1)/2-p.ax,y:(y0+y1)/2-p.ay});
  }
}
KIND.tombrail={w:50,h:41,n:16,mat:'iron',hp:2,art:tombRailArt,detach:loosePikes};
for(const x of [411,654,704,1128,1274,1702,2089,2381,2577,2627,2849,3580,3729,3839,3889,4440,4490,4711]){
  graveyard.tables.PLACES.push(['tombrail',x,{seed:x+61,at:x}]);
}

/* Складень. Тело, плечи, черепа и булава участвуют в том же расчёте
   глубины, что и у старых великанов. У каждой головы своя точка на кости. */
const YARD_BODY = (()=>{
  const base=LOOK.mosstroll,m=base.mesh;
  const ash=vmat(ramp('#100f12 #1f2222 #2f3634 #414844 #5a5f55 #8b8b79 #a6a18b'));
  const ivory=vmat(ramp('#2a2119 #504336 #796e56 #ac9f7f #d4c6a5 #f4e3bc #fff5db'));
  const shroud=vmat(ramp('#0b1115 #101b20 #1a2a2b #23433d #416559 #5c8372'));
  const light=hex('#95ffe7'), pit=MO.k;
  const add=([x,y,z],i,j,k)=>[x+i,y+j,z+k];
  function skull(c,X,k,a,rank,chief=false){
    const sn=Math.sin(a),cs=Math.cos(a),flip=chief||rank%3?1:-1;
    const P=(u,v,d=0)=>[X[0]+(cs*u*flip-sn*v)*k,X[1]+(sn*u*flip+cs*v)*k,X[2]+k*d];
    const face=(arr,z,h,b,m,v=0)=>volSlab(arr.map(([u,j])=>P(u,j)),X[2]+z*k,h*k,b*k,m,{v});
    const v=chief?.5:((rank*83)%7)*.21-.85;
    const jaw=chief?clamp(c.p.jaw||0,0,1)*2.1:0;
    face([[-5,-2],[-3.4,-5],[0,-5.7],[3.3,-4.8],[5,-2.3],[4,1.3],[3,2.1],[2,4.2],[-2,3],[-4.5,1.5]],0,2.8,1.38,ivory,v);
    face([[-2,1.4],[4,2.3],[4,4.2+jaw],[1.3,5+jaw],[-2,4]],1.2,1.1,.53,ivory,v-.45);
    face([[-1,2.5],[3.6,2.9],[3.5,3.8+jaw],[-1,3.6+jaw]],2.8,.4,.13,pit);
    for(const [u,w] of [[-.67,1.7],[3.36,.96]]){
      const t=chief?-.82:-1;
      face([[u-w,t-.77],[u+w,t-.27],[u+w*.8,t+1.6],[u-w*.66,t+1.9],[u-w,t+.53]],2.78,.41,.42,pit);
      if(chief||rank%4===0){
        const e=P(u+.37,.03,3.5),l=chief?2.45:1;
        c.eyes.push([e[0],e[1],l,l,e[2],light]);
      }
    }
    volPoly([P(1.63,.37,3),P(.76,2,3),P(2.42,2,3)],pit,1);
    if(k>1.17){
      for(const u of [-.7,.35,1.42,2.5,3.3])volStrand(P(u,2.33,3.35),P(u+.08,3.02,3.35),k*.35,k*.21,ivory,.62);
      volLine([P(-1.7,-5,2.4),P(-2.2,-4,2.95),P(-1.3,-3.7,3),P(-1.6,-2.5,3)],pit,1.1);
    }
    if(!chief)return;
    // Лопнувший венец. Концы на висках переходят в загнутые рёбра.
    for(const d of [-1,1]){
      const f=4.4*d;
      volBar(P(f,-2,-.4),P(f+d*2.8,-4.7,-.5),3.7,2.5,ivory);
      volBar(P(f+d*2.8,-4.7,-.5),P(f+d*3.1,-8.7,-.6),2.65,.18,ivory);
      volStrand(P(f+d*2.6,-4.9,0),P(f+d*4.85,-5.8,0),1.55,.18,ivory);
      volBar(P(d*3.8,-2.4,1.2),P(d*2.8,-7,1),2,.77,MO.c);
    }
    face([[-4.68,-3],[4.77,-3.9],[4.85,-2.62],[-4.6,-1.92]],2.83,.77,.32,MO.c);
    face([[-.7,-3.5],[.5,-7.46],[1.7,-3.6],[.7,-2.4]],3.11,.7,.5,MO.c);
    volStrand(P(.64,-5.6,4.16),P(.68,-3.4,4.16),.65,.91,shroud);
  }
  function head(c){skull(c,c.at(1,-2,3.26),2.8,c.R.ha,0,true);}
  function dress(c){
    const {B,k,p}=c, sway=Math.sin(G.ft*2.4)*1.3-(p.lag||0)*.35;
    if(p.rock)moRock(c);
    // Раскрытая, пустая грудная клетка, обтянутая лоскутами.
    volKilt(c,shroud,{t:-.03,r:[5.6,4.5,6.4],len:6.7,long:3.1,mid:.4,wide:.55,rag:3,seed:4,fold:.65,thigh:4,sway:[sway,0]});
    // Ширина дуги повторяет форму туловища. Ключица идёт к самой шее.
    const rib=(i,j)=>{
      const t=.32+.145*i,angle=.06+j*.46;
      const r=6.56+.9*Math.sin(i*.62);
      const q=B(t+.076*Math.cos(angle*2),.6-i*.43+r*Math.cos(angle),r*Math.sin(angle)+.35);
      q[2]=Math.max(q[2],Math.min(q[2]+3.6,volZ(q[0],q[1])+.42));return q;
    };
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const v=.88+Math.sin(j*.48)*.82;
      volStrand(rib(i,j),rib(i,j+1),v,v*.94,ivory,-.22-j*.12);
    }
    for(let i=0;i<5;i++)volBar(rib(i,0),rib(i+1,0),1.64,1.96,ivory);
    volStrand(B(.91,5,4),B(1.26,1,7),1.1,2.62,ivory,-.1);
    for(const [a,b] of [[.18,-.21],[.235,-.28]]){
      volStrand(B(a,-4,6),B(.066,3,7),2.6,1.81,MO.h,-.25);
      volStrand(B(.066,3,7),B(b,4.7,3.5),1.83,1.3,MO.h);
    }
    function limb(r,i) {return r[Math.min(r.length-1,i)].c;}
    // Четыре голоса на загривке, три вдоль спины.
    const mount=(pt,x,y,z,n,s,a)=>skull(c,add(pt,x,y,z),s,a,n);
    for(let i=0;i<4;i++){
      const t=i*.33+.05,v=Math.sin(t*3.3);
      mount(B(1.24+v*.11,-9+12*t,4),-4,2-v*6,7,i+1,1+(i%2)*.14,t*.81-.48);
    }
    for(let i=0;i<3;i++){
      const U=.32+i*.34;
      mount(B(U,-6-i*.96,3),-5,.7,3.3,5+i,1-i*.03,-.74+i*.13);
    }
    // Три на каждом плече, по одному на колене.
    for(const j of [1,2]){
      const arm=c['arm'+j],leg=c['leg'+j],r=j===1?8:11;
      for(const z of [[1,-2,-4,0],[2,3,0,1],[3,-3,3,2]]){
        mount(limb(arm,z[0]),z[1],z[2],k*3.6,r+z[3],1.08+z[3]*.04,z[2]*.15);
      }
      const A=limb(arm,4),M=limb(arm,6),C=limb(arm,8);
      for(const d of [-1,1]){
        volBar(add(A,d*3.7,0,5),add(C,d*2,0,5),1.84,1.06,ivory,{v:-.48});
        volStrand(add(M,-6,0,6),add(M,6,0,6),2.85,2.45,MO.h,.78);
      }
      mount(limb(leg,3),1,-1,7,13+j,1.04,.22);
      for(const d of [-1,1])volStrand(add(limb(leg,3),d*3,3,5),add(limb(leg,6),d*2,0,5),2,1,ivory,-.36);
    }
    // Пояс с четырьмя подвесками. Каждая висит на собственной цепи.
    for(let j=0;j<4-(c.L.lost||0);j++){
      const A=B(.09,-5.7+j*3.67,6.75),E=add(A,sway*(1+j%2),6+(j%2)*7,3);
      c.L.maskAt?.(c.b,j,E);
      volBar(A,E,1.15,.88,MO.i);skull(c,E,.84+j%2*.13,sway*.15+.25-j*.15,16+j);
    }
    c.heart=B(.72,4.1,5.12);
  }
  function tool(c,H,a,wl,z){
    const cs=Math.cos(a),sn=Math.sin(a);
    const pos=(u,y,v=0)=>[H[0]+cs*u*wl-sn*y,H[1]+sn*u*wl+cs*y,z+u*.14+v];
    volBar(pos(-17,0),pos(64,0),2.8,4.83,ivory);
    for(let i=-1;i<5;i++){
      const u=i<0?-13:12+i*4.2;
      volBar(pos(u,-4),pos(u-1,4),1.44,1.51,MO.h);
    }
    const half=(n,r)=>({c:pos(n,0),p:Array.from({length:10},(_,i)=>pos(n,r*Math.cos(i*.628),r*Math.sin(i*.628)))});
    const layers=[[36,3],[40,6],[42,8],[50,10],[62,12],[66,15],[69,14]];
    volHide(layers.map(([u,r])=>half(u,r)),MO.i,{v:-.7});
    for(const [u,r] of [[37,5],[44,10],[61,13],[68,16]])volHide([half(u-1,r-1),half(u,r+1),half(u+2,r)],MO.c);
    for(let j=-1;j<=1;j++){
      const e=j*Math.PI*.3+c.R.tw*.41,p=(u,r)=>pos(u,r*Math.sin(e),r*Math.cos(e));
      volStrand(p(48,11),p(58,13),1.4,1.24,MO.c);volStrand(p(52,11.4),pos(55,4+12*Math.sin(e),12*Math.cos(e)),1.28,1.08,MO.c);
    }
    volBar(pos(68,-1),pos(76,-1),3.6,1.03,MO.i);
  }
  const slim=(a,x)=>a.map(([t,f,b,s,...r])=>[t,f*x,b*x,s*x,...r]);
  return {...base,seed:152,eyeHex:light,mesh:{...m,seed:154,skin:ash,armSkin:()=>ash,legSkin:ash,foot1:ash,hand:ivory,
    moss:undefined,armMoss:undefined,arm:slim(m.arm,.76),leg:slim(m.leg,.77),body:slim(m.body,.81),head,dress,tool}};
})();
