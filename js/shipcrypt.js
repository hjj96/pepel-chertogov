'use strict';
/* Склеп под Погостом. От арок на кладбище можно спуститься в один
   подземный дом. В щиты ладьи возвращаются огни шести гребцов. */
const GRAVES=(()=>{
  const A=285,B=16,LEN=2360,U=575,H=690,shipX=1548,rooms=[],cuts=[],lamps=[];
  const stones=[
    [497,A,'Аслауг','Без неё в запасах всегда недоставало одного яблока.'],
    [788,A,'Кетиль','Знал все отмели. В темноте считал их по запаху.'],
    [1406,A,'Эйнар','Перед бурей привязывал к мачте медный колокольчик.'],
    [215,B,'Фрейдис','Чинила парус красной нитью. Чтобы было видно, сколько раз уцелели.'],
    [669,B,'Орвар','Зарывал на каждом берегу по серебряной монете. На обратную дорогу.'],
    [2152,B,'Руна','Оставила зарубку на весле. От неё отмеряли рост сына.'],
    [2240,A,'Туми','На седьмой плите выбита сегодняшняя дата. Из-за неё кто-то стучит.']
  ].map(([x,h,name,line],i)=>({x,h,name,line,i,key:'rower'+i}));
  const exits=[120,990,1950],tide={x:458,h:96};
  const air=(m,s,d)=>({x:0,mul:hex(m),low:hex(m),sun:hex(s),dark:d,rain:0});
  const jade=air('#99b6ab','#0a1512',.74),night=air('#8ba0ba','#071120',.85),gold=air('#cdb69d','#170d08',.71);
  for(const [h,row] of [[A,[
    ['БЕРЕГ ПАМЯТИ',36,370,167,jade],['БЕРЁЗОВЫЕ ВЁСЛА',392,880,161,jade],
    ['ПРОЛЁТ ЦЕПИ',902,1212,185,night],['ЗВОНИЛО',1234,1626,155,gold],
    ['КОСТЯНОЙ ЗАМОК',1648,2038,160,night],['СЕДЬМОЕ ИМЯ',2060,2324,179,gold]
  ]],[B,[
    ['ИГЛЫ И НИТИ',36,417,177,gold],['ПОДАТЬ МОРЮ',tide.x+20,876,159,jade],
    ['ПЛАЧУЩИЕ СВОДЫ',898,1272,216,night],['КАМЕННАЯ ЛАДЬЯ',1294,1900,241,night],
    ['ЗАРУБКА НА ВЕСЛЕ',1922,2324,181,jade]
  ]]]){
    for(const [i,[name,x0,x1,H,air]] of row.entries()){
      rooms.push({id:'oars-'+rooms.length,name,x0,x1,bot:h,top:h+H,lo:()=>h,hi:()=>h+H,air,open:(x0!==36?'l':'')+(x1!==2324?'r':'')});
      // До удара по кладке герой остаётся в коридоре. Соседний
      // зал не открывается на карте от касания стены плечом.
      if(i+1<row.length){
        const next=row[i+1][1];
        cuts.push([x1,next,h,h+(next===tide.x+20?tide.h:82)]);
      }
    }
  }
  rooms[9].cam=28;
  const doors=cuts.slice();
  const stairs=[326,1141,1783].map((x,i)=>({x,h0:B,h1:A,id:'oars-stair'+i,k:i===1?'chain':'wood'}));
  for(const l of stairs)cuts.push([l.x-13,l.x+13,rooms.find(r=>r.bot===B&&r.x0<l.x&&r.x1>l.x).top,A]);
  const tables={
    HPTS:[[0,0],[LEN,0]],ROOMS:rooms,AIR:[jade,{...jade,x:LEN}],
    WALLS:[{id:'seventh',x0:2044,x1:2054,h0:A,h1:A+82},{id:'jar-breach',x0:tide.x-8,x1:tide.x+8,h0:B,h1:B+tide.h}],
    LADDERS:stairs,LEDGES:[slab('oars-a',36,2324,A),slab('oars-b',36,2324,B)],
    CHESTS:[{x:580,h:A,id:'grave-pitch',loot:'oil',n:3},{x:68,h:B,id:'grave-stitches',loot:'amber',n:3},
      {x:1710,h:A,id:'grave-ash',loot:'embers',n:432},{x:2290,h:B,id:'grave-hoard',loot:'rime',n:5}],
    FINDS:[],SECRETS:[],RATS:[[77,A],[752,A],[959,A],[1294,A],[1338,A],[1934,A],[703,B],[1088,B],[1874,B]],
    MISTS:[[1080,1210,A+13,27,.39,8,122],[49,433,B+10,23,.4,6,69],[918,1778,B+2,37,.32,-5,117],[1748,2251,B+5,28,.26,7,56]],PLACES:[]
  };
  for(const [h,row] of [[A,'candela:174,432,717,922,1251,1493,1838,2143 jar:290,405,539,1366,1562,1808,2000 urn:619,845,1032,1063,1527,2177 blade:385,1095,1657,2021 bones:355,875,1170,1458,1751,2108 web:1679'],
      [B,'candela:382,579,818,967,1326,1841,2001,2217 bones:294,753,935,1176,1740,2093,2250 urn:244,264,614,724,782,998,1110,1216,1385,1708,1956,2180 blade:851,1502,2065 crate:177,546,1246,1356,2037 web:352']]){
    for(const part of row.split(' ')){
      const [k,list]=part.split(':');
      for(const x of list.split(',').map(Number))tables.PLACES.push([k,x,{on:h,seed:x+h,lit:KIND[k].live?1:0}]);
    }
  }
  KIND.tideSeal={...KIND.wall,w:24,h:tide.h,box:9,n:19,art:graveSeal};
  tables.PLACES.push(['tideSeal',tide.x,{on:B,seed:981,once:'tideBreach'}]);
  function mask(){
    const n=LEN*H,rock=new Uint8Array(n),own=new Uint8Array(n);
    rock.fill(1);
    const air=(a,z,f,c)=>{
      for(let y=U-c;y<U-f;y++)rock.fill(0,y*LEN+a,y*LEN+z);
    };
    for(const r of rooms)air(r.x0,r.x1,r.bot,r.top);
    for(const cut of cuts)air(...cut);
    return {rock,own,H};
  }
  return {A,B,LEN,U,H,shipX,rooms,cuts,doors,lamps,stairs,stones,tables,exits,mask,tide};
})();
const rowerCount=()=>GRAVES.stones.filter(o=>G.taken[o.key]).length;
const YARD_WAX=ramp('#392d23 #65513a #8e7650 #c6a567 #efd18e #fffac5');


const GRAVE_SWATCH=[PAINT.ochre,PAINT.blue,PAINT.bone,PAINT.red,PAINT.ochre,PAINT.red,PAINT.blue];
function graveShip(b,x,y) {
  const ash=ramp('#0b1014 #10171b #232e35 #344448 #425860 #587476 #809290 #a2b3a5');
  const cloth=[ramp('#20181b #50252a #743139 #934333'),ramp('#2d302a #5d5947 #868069 #b1aa8d')];
  const R=rng(507),rope=hex('#9b8861');
  // Низкая рея, крашеные полосы, разорванные до самого каната.
  pole(b,x-3,y-196,y-23,7);
  for(const a of [-1,1]){
    b.noodle(x+a*140,y-72,x+a*86,y-92,x,y-186,1,1,rope);
    b.line(x,y-189,x+a*89,y-162,rope);
    const u=x+a*117;
    strut(b,[u+a*18,y-3,u,y-43],7);
    const foot=u+a*17;
    b.rect(foot-8,y-5,17,5,ash[2]);b.rect(foot-7,y-6,15,2,ash[5]);
    b.rect(foot-4,y-8,9,3,ash[3]);b.rect(foot-3,y-8,6,1,ash[6]);b.set(foot,y-6,ash[1]);
  }
  // Брасы идут от концов реи к кнехтам. Под провисшей тканью
  // открывается мачта, на которой осталась медная обойма.
  for(const d of [-1,1]){
    const a=x+d*89;
    b.noodle(a,y-161,x+d*114,y-124,x+d*140,y-72,1,1,rope);
    b.noodle(a,y-161,x+d*43,y-93,x,y-108,1,1,HUE.wood[4]);
  }
  for(let i=-85;i<85;i++){
    const band=cloth[(i+85)/16&1];
    const side=i< -32||i>22;
    const edge=rn(y-(side?123:151)+vnoise((i+85)/6,2,152)*(side?26:6))+R.int(0,4);
    for(let j=y-160;j<edge;j++){
      const n=(i+85)%16,f=n+Math.sin(j*.1+i*.012)*1.6;
      const u=x+i+rn(Math.sin((j-y+160)*.067)*2);
      const c=band[f<2?0:f<5?1:f>12?3:2];
      b.set(u,j,j===y-149||j===y-146?mix(c,YARD_WAX[3],.65):c);
    }
  }
  // Обвязки перекинуты через рею и зашиты в верхнюю кромку паруса.
  const wood=HUE.wood;
  b.rect(x-92,y-164,185,8,wood[0]);
  joist(b,x-91,x+92,y-163,6,412,{r:wood,k:-1});
  for(const a of [-82,-69,-50,-34,-19,10,26,42,58,74]){
    const u=x+a;
    b.rect(u-2,y-165,5,11,wood[1]);
    b.rect(u-1,y-164,3,9,wood[4]);
    b.rect(u-1,y-164,1,7,rope);
    b.rect(u-1,y-158,4,1,wood[6]);
  }
  for(const a of [-89,89]){
    b.rect(x+a-2,y-164,5,8,HUE.wood[2]);
    for(const d of [-1,1])b.line(x+a+d,y-164,x+a+d,y-157,rope);
    b.set(x+a,y-159,ash[7]);
  }
  b.rect(x-6,y-198,13,6,ash[1]);b.rect(x-5,y-197,11,4,YARD_WAX[2]);
  b.rect(x-5,y-197,11,1,YARD_WAX[4]);
  b.ellipse(x,y-108,9,9,ash[1]);b.ellipse(x,y-108,8,8,YARD_WAX[3]);
  b.ellipse(x,y-108,6,6,ash[2]);runeStroke(b,x,y-108,8,4,YARD_WAX[4]);
  bind(b,x-4,y-191,9);
  bind(b,x-5,y-161,11);
  for(const u of [-107,115])boulderOf(b,x+u,y+1,36,13,x+u,{r:ash});
  for(let i=0;i<7;i++){
    const q=x+(i-3)*34,v=y-[102,108,105,106,101,100,105][i];
    b.line(q,y-22,q+18,v+13,wood[0],4);
    b.line(q+1,y-22,q+19,v+13,wood[4],2);
    b.line(q+2,y-22,q+20,v+13,wood[5]);
    b.poly([q+14,v+16,q+17,v,q+25,v+1,q+22,v+17,q+19,v+22],ash[0]);
    b.poly([q+15,v+15,q+18,v+1,q+24,v+2,q+21,v+16,q+19,v+20],ash[3]);
    b.line(q+23,v+2,q+20,v+16,ash[5]);b.line(q+20,v+4,q+18,v+15,ash[2]);
    b.line(q+15,v+13,q+21,v+14,YARD_WAX[2],2);b.set(q+20,v+13,YARD_WAX[4]);
  }
  const boat=drakkar(b,x,y-14,ash,{L:172,H:44,s:.94,dir:1,up:66,planks:6,seed:921,eye:hex('#81d7cf')});
  // Ванты уходят за борт и огибают по кнехту на каждом конце.
  for(const d of [-1,1]){
    const [u,v]=boat.at(d*140/172),a=rn(u),t=rn(v);
    b.rect(a-2,t-3,5,8,ash[1]);b.rect(a-1,t-4,3,8,ash[4]);
    b.rect(a-3,t-5,7,2,ash[5]);b.rect(a-2,t-5,5,1,ash[7]);
    b.rect(a-2,t-2,5,1,rope);b.rect(a-2,t,5,1,rope);
  }
  for(const q of GRAVES.stones){
    const u=lerp(-.621,.621,q.i/6),[X,Y]=boat.at(u);
    q.rim=[rn(X),rn(Y+3)];
    wallShield(b,rn(X),rn(Y+3),15,GRAVE_SWATCH[q.i],PAINT.black,q.i);
    runeStroke(b,rn(X)-6,rn(Y)+4,q.i,4,YARD_WAX[4]);
  }
  for(let i=-5;i<=5;i++){
    const a=x+23*i,v=y-33;
    b.path([a-11,v-3,a-6,v+1,a,v-3,a+6,v+1,a+11,v-3],ash[1],2);
    b.path([a-11,v-4,a-6,v,a,v-4,a+6,v,a+11,v-4],ash[5]);
    b.set(a,v-1,YARD_WAX[3]);
  }
  // Две опоры держат киль над затопленным полом.
  for(const u of [x-80,x+70]){
    b.rect(u-21,y-16,42,19,ash[2]);b.rect(u-23,y-17,46,5,ash[4]);b.rect(u-20,y-12,9,10,ash[3]);
    b.rect(u-22,y-17,44,1,ash[6]);b.rect(u-21,y-12,42,1,ash[1]);
    for(const d of [-1,1]){
      const a=u+d*16;
      b.rect(a-2,y-20,5,10,ash[2]);b.rect(a-1,y-20,3,9,ash[4]);
      for(const j of [14,19])b.set(a,y-j,ash[7]);
    }
    for(let i=0;i<9;i++)b.set(u+R.int(-18,17),y-R.int(0,4),ash[6]);
  }
}
// В средней чаше тлеет холодный огонь. Вернувшееся имя зажигает
// два светильника по краям плиты, а синий язык переходит на щит.
const ROW_LAMP=32,ROW_WICK=46,ROW_CUP=35;
function graveLamps(b,x,y){
  const m=YARD_WAX;
  for(const d of [-1,1]){
    const u=x+d*ROW_LAMP,v=y-ROW_WICK;
    b.rect(u-5,y-34,11,4,m[0]);b.rect(u-4,y-34,9,1,m[3]);
    b.rect(u-2,v+3,5,9,m[1]);b.rect(u+1,v+4,1,8,m[4]);
    b.rect(u-3,v+8,7,2,m[2]);b.rect(u-3,v+8,7,1,m[3]);
    b.poly([u-6,v,u+7,v,u+3,v+6,u-2,v+6],m[1]);
    b.rect(u-6,v,13,2,m[2]);b.rect(u-5,v,11,1,m[4]);b.rect(u+2,v+2,2,2,m[3]);
    b.rect(u-1,v-1,3,1,m[0]);
  }
  const v=y-ROW_CUP;
  b.poly([x-9,v,x+10,v,x+6,v+4,x-5,v+4],m[1]);
  b.rect(x-9,v,19,1,m[3]);b.rect(x-7,v-1,15,1,m[0]);b.rect(x+3,v+1,3,1,m[2]);
}
// Два медных колокольчика в Звониле отвечают на возвращение Эйнара.
// Высота отвечает оси под последним звеном, а не краю чаши.
const GRAVE_BELLS=[[1300,91],[1554,98]];
function graveBellChain(b,x,t,v){
  const m=HUE.iron,w=HUE.wood;
  b.rect(x-13,t,27,6,w[2]);b.rect(x-12,t+1,25,3,w[4]);
  for(const d of [-1,1]){
    const u=x+d*9;
    b.rect(u-2,t,5,7,m[2]);b.rect(u-1,t+1,3,5,m[3]);b.set(u,t+4,m[5]);
    b.line(u,t+5,x,t+11,m[2],2);
  }
  b.rect(x-3,t+4,7,10,m[2]);b.rect(x-2,t+6,3,6,m[4]);
  linkUp(b,x,t+11,v);
  b.rect(x-2,v-5,5,7,m[1]);b.rect(x-1,v-4,2,6,m[4]);
}
function graveBellArt(i){
  return made('grave-chime-'+i,()=>{
    const b=new Buf(35,34),x=17,p=YARD_WAX,m=HUE.iron;
    b.rect(x-3,0,7,10,m[1]);b.rect(x-1,1,3,7,m[4]);
    for(let j=0;j<21;j++){
      const w=rn(5-i+j*.23+5*Math.pow(j/20,5)-3*(1-smooth(j/4))),v=j+6;
      for(let d=-w;d<=w;d++){
        const a=d/w,k=1.6+2*Math.cos((a-.34)*3.3)+.4*Math.cos(a*11);
        b.set(x+d,v,p[clamp(rn(k),0,4)]);
      }
      if(j===5||j===17){b.rect(x-w,v,w*2+1,2,p[1]);b.rect(x-2,v,w-1,1,p[4]);}
    }
    const w=16-i;b.rect(x-w,26,2*w+1,4,p[0]);b.rect(x-w,26,2*w+1,2,p[2]);
    b.rect(x-4,26,w+3,1,p[5]);b.rect(x-4,6,9,2,p[2]);b.rect(x-1,6,6,1,p[4]);
    return b.canvas();
  });
}
function graveChimes(s,X,Y,w){
  for(const [i,[x,h]] of GRAVE_BELLS.entries()){
    const u=X(x),v=Y(-GRAVES.A-h);
    if(u< -28||u>w+28||v< -40||v>V.h+9)continue;
    const t=2-(s.toll||0)-i*.16,k=t>0&&t<1.84?(1-t/1.84)**2:0;
    const a=rn(Math.sin(t*(10+i))*k*7)*.043,cl=rn(Math.sin(t*12-.6)*k*6);
    g.save();g.translate(u,v);g.rotate(i?-a:a);
    northLine(-1,19,cl-1,31,'#412b22',3);northLine(0,19,cl,31,'#936244');
    northPixel(cl-2,28,5,5,'#744629');northPixel(cl-1,28,3,3,'#ce9e5e');
    g.drawImage(graveBellArt(i),-17,-3);g.restore();
    northPixel(u-1,v-1,3,3,'#5e4936');northPixel(u,v-1,1,2,'#d7c68a');
  }
}
// Влага проела только заглушку. Над ней остаётся настоящая перемычка
// на двух косяках, за ней — тёмный проход к комнате с дарами морю.
function gravePortal(b,f){
  const {U,B,tide:{x,h}}=GRAVES,y=U-B,t=y-h,r=TOMB.blue;
  b.rect(x-19,t,39,h,r[0]);b.rect(x-10,t+9,21,h-12,TOMB.deep);
  b.rect(x-10,y-3,21,3,r[3]);b.rect(x-10,y-3,21,1,r[4]);
  for(const d of [-1,1]){
    const a=x+d*14;
    b.rect(a-4,t,9,h,r[1]);
    for(let v=t+8;v<y-9;v+=13){
      b.rect(a-3,v,7,12,r[3]);b.rect(a+2*d,v,2,12,r[2]);
      b.rect(a-3,v,7,1,r[5]);b.rect(a-d*3,v+1,1,10,r[4]);
    }
    for(const v of [t,y-9]){
      b.rect(a-5,v,11,9,r[0]);b.rect(a-4,v+1,9,7,r[3]);
      b.rect(a-4,v+1,9,1,r[5]);b.rect(a-4,v+6,9,2,r[2]);
      b.path([a-3,v+5,a,v+2,a+3,v+5],r[1]);b.set(a,v+4,r[6]);
    }
  }
  // Передний торец не заступает в воздух даже на один ряд.
  f.rect(x-19,t-12,39,12,r[0]);f.rect(x-18,t-11,37,9,r[3]);
  f.rect(x-18,t-11,37,1,r[5]);f.rect(x-18,t-3,37,2,r[2]);
  for(const u of [x-16,x+6]){
    f.path([u,t-6,u+3,t-8,u+7,t-5,u+10,t-7],r[1]);
    f.path([u,t-5,u+3,t-7,u+7,t-4,u+10,t-6],r[5]);
  }
  f.poly([x-6,t-12,x+7,t-12,x+4,t,x-3,t],r[1]);
  f.poly([x-5,t-11,x+6,t-11,x+3,t-1,x-2,t-1],r[4]);
  f.rect(x-4,t-11,9,1,r[6]);runeStroke(f,x-2,t-9,3,4,r[1]);
}
function graveSeal(b,x,y,seed){
  const R=rng(seed),r=TOMB.blue,t=y-this.h;
  b.rect(x-9,t,19,this.h,r[1]);
  const rows=[0,12,22,32,49,60,71,84,this.h];
  for(let i=1;i<rows.length;i++){
    const v=y-rows[i],z=y-rows[i-1];
    const a=x-R.int(9,11),w=x+R.int(9,11),k=R.int(3,4);
    b.poly([a+2,v+1,w-1,v+1,w,v+3,w-1,z-1,a+1,z-1,a,z-4],r[k]);
    b.path([a,v+4,a+2,v+1,w-1,v+1,w,v+3],r[k+1]);
    b.rect(a+1,z-3,w-a-1,2,r[2]);b.rect(a+2,z-3,4,1,r[3]);
    if(i===4){
      b.ellipse(x,y-40,8,7,r[2]);volute(b,x,y-40,5,r,5);
    }else{
      const u=x+(i%2?1:-1)*R.int(3,6);
      b.rect(u,v+1,1,z-v-2,r[1]);b.rect(u+1,v+1,1,z-v-4,r[5]);
      b.rect(a+3,v+1,3,1,r[6]);
    }
  }
  // Жилки расходятся от трещины под раковиной. Свет из щелей
  // совпадает с рисунком в нижней части стены (wallDraft).
  for(const p of [[-5,96,-3,84,1,80,-2,72,3,64,2,51,-3,44,1,38,-1,31,2,24,0,17,1,9,-3,1],
      [-1,31,-6,26,-9,27],[2,24,6,20,9,14],[2,51,7,56,10,56],[-2,72,-6,68,-9,68]]){
    const path=p.map((v,i)=>i%2?y-v:x+v);
    b.path(path.map((v,i)=>i%2?v:v+1),r[6]);b.path(path,TOMB.deep);
  }
  for(const u of [-12,-6,6]){
    b.poly([x+u,y,x+u+1,y-4,x+u+4,y-3,x+u+6,y],r[3]);
    b.line(x+u+1,y-4,x+u+3,y-3,r[6]);
  }
}
function graveGrout(){
  return made('grave-grout',()=>{
    const b=new Buf(17,GRAVES.tide.h),r=TOMB.blue,R=rng(981);
    b.rect(0,0,b.w,b.h,r[0]);
    for(let y=0;y<b.h;y+=7)for(let x=R.int(-7,-1);x<b.w;x+=8){
      b.poly([x,y+3,x+1,y+1,x+6,y,x+7,y+5,x+4,y+6,x+1,y+6],r[R.int(1,2)]);
      b.line(x+1,y+2,x+4,y+1,r[3]);
    }
    return b.canvas();
  });
}

// У выходов ступени уходят за второй свод. В глубине видна только
// узкая полоса наружного света, номера ходов выбиты на общей плите.
function graveStair(b,x,y,n){
  const r=HUE.carve,g=YARD_WAX;
  openArch(b,x,y,51,96,x,{low:0});
  // Заполняем лишь просвет арки, оставляя прежнюю толщину откосов.
  for(let v=y-96;v<y;v++)for(let u=x-26;u<=x+26;u++)if(!b.get(u,v))
    b.set(u,v,r[u<x-12||u>x+18?1:0]);
  const c=x+2;
  for(let i=-12;i<=12;i++){
    const t=y-66-rn(Math.sqrt(144-i*i));
    b.rect(c+i,t,1,y-t-27,r[2]);
    b.rect(c+i,t,1,1,r[4]);
    if(Math.abs(i)<9){
      b.rect(c+i,t+6,1,y-t-33,mix(r[5],r[7],.5));
      b.rect(c+i,t+11,1,y-t-38,r[5]);
    }
  }
  for(const d of [-1,1]){
    for(let i=0;i<5;i++){
      const v=y-72+i*11,u=c+d*12;
      b.line(u,v,c+d*21,v-5+i*2,r[2]);
    }
    const a=x+d*31;
    for(const v of [y-77,y-13]){
      beltCourse(b,a-8,a+9,v,7,a);
      b.rect(a-6,v+7,13,5,r[3]);b.rect(a-6,v+7,13,2,r[2]);
    }
    for(let i=0;i<3;i++){
      const v=y-63+i*16;
      b.line(a,v,a,v+14,r[1]);b.line(a+1,v,a+1,v+14,r[5]);
      b.path([a,v+3,a-3,v+7,a,v+11,a+3,v+7,a,v+3],r[1],2);
      b.set(a,v+7,g[3]);
    }
  }
  for(let i=0;i<12;i++){
    const w=i<7?24-i*2:12-(i-6),v=y-5-i*4,off=rn(i/6);
    b.rect(x-w+off,v,2*w,i?4:5,r[i>7?2:i%2?1:2]);
    b.rect(x-w+off,v,2*w,1,r[i>7?5:4]);
    b.rect(x+off,v,Math.min(w,6),1,r[i>7?7:5]);
  }
  const w=n*7+14,v=y-119;
  b.poly([x-9,v+6,x+9,v+6,x+6,y-95,x-5,y-95],r[2]);
  b.rect(x-4,v+6,9,16,r[5]);b.rect(x-3,v+8,7,12,r[3]);
  b.rect(x-w,v-10,2*w+1,21,r[0]);b.rect(x-w+1,v-9,2*w-1,18,r[4]);
  b.rect(x-w+3,v-8,2*w-5,16,r[1]);b.rect(x-w,v-10,2*w+1,1,r[6]);
  for(const d of [-1,1])b.ellipse(x+d*(w-5),v,1.4,1.4,g[3]);
  for(let j=0;j<=n;j++)runeStroke(b,x+(j-n*.5)*14,v,j,6,g[4]);
}

// Одинаковые зарубки служат подсказкой и в тёплых, и в холодных залах.
function graveShrine(b,x,y,i){
  const r=HUE.carve,g=YARD_WAX,m=HUE.iron;
  const top=y-124;
  b.poly([x-47,y-97,x-20,top-5,x+20,top-5,x+47,y-97],r[0]);
  for(const d of [-1,1]){
    const a=x+d*44;
    b.line(a,y-100,x+17*d,top,r[3],7);
    b.line(a,y-103,x+17*d,top-3,r[6]);
    b.line(a,y-100,x+17*d,top,g[2]);
  }
  b.rect(x-24,top,49,22,r[0]);b.rect(x-23,top+1,47,19,r[3]);
  b.rect(x-21,top+2,43,15,r[1]);
  beltCourse(b,x-26,x+27,top-4,5,x);
  for(let j=0;j<=i;j++){
    const u=x-3*i+j*6;
    b.line(u-1,y-111,u+1,y-119,r[0],3);
    b.line(u,y-112,u+2,y-120,g[4],2);
  }
  berth(b,x,y-28,77,65,338+i);
  for(const d of [-1,1]){
    const a=x+d*42;
    for(const v of [y-89,y-39]){
      b.rect(a-5,v,11,8,r[1]);b.rect(a-5,v,11,1,r[6]);
      b.rect(a-4,v+2,9,4,r[4]);b.rect(a-3,v+4,7,1,g[3]);
    }
    // Концы полки лежат на двух невысоких пятах.
    const u=x+37*d;
    b.rect(u-7,y-20,15,20,r[2]);b.rect(u-4,y-19,10,19,r[4]);
    b.rect(u-6,y-19,13,3,r[1]);b.rect(u+4,y-16,2,12,r[6]);
    beltCourse(b,u-10,u+11,y-7,7,u);
    const v=x+d*15;
    b.line(v,y-91,x,y-77,m[0],3);b.line(v,y-91,x,y-77,g[2]);
    b.rect(v-2,y-92,5,5,m[1]);b.set(v,y-91,m[5]);
  }
  wallShield(b,x,y-71,15,GRAVE_SWATCH[i],PAINT.black,i);
  runeStroke(b,x-6,y-72,i,4,g[4]);
  b.rect(x-33,y-32,66,4,r[3]);b.rect(x-33,y-32,66,1,r[5]);
  graveLamps(b,x,y);
}

function graveBellFrame(b,y){
  const r=HUE.wood,m=HUE.iron,c=HUE.carve,top=y-139;
  for(const [x,d] of [[1260,1],[1595,-1]]){
    stanchion(b,x,y-9,top,13,x,{r});
    brace(b,x,top+47,x+29*d,top+9,8,x,{r});
    beltCourse(b,x-11,x+12,y-11,10,x);
    for(const v of [top+44,y-23]){
      b.rect(x-8,v-4,17,9,m[1]);b.rect(x-7,v-3,15,6,m[3]);
      b.rect(x-7,v-3,15,1,m[4]);
      for(const a of [-4,4])b.set(x+a,v,m[5]);
    }
    b.rect(x-3,y-39,7,10,c[1]);rune9(b,x-1,y-37,6,YARD_WAX[3]);
  }
  joist(b,1246,1609,top,14,378,{r});
  for(const x of [1260,1290,1565,1595]){
    b.rect(x-5,top,11,15,m[1]);b.rect(x-4,top,9,13,m[3]);b.rect(x+2,top,2,13,m[4]);
    for(const d of [3,10]){
      b.rect(x-1,top+d-1,3,3,m[1]);b.set(x,top+d-1,m[5]);
    }
  }
  for(const [x,h] of GRAVE_BELLS)graveBellChain(b,x,top+11,y-h);
}
// Планки держат древко, сквозь петли ткани виден его верхний край.
function graveCloth(b,x,y,w,h,seed){
  const c=HUE.carve,g=YARD_WAX;
  const a=rn(x-w/2),n=rn(w/13);
  for(const u of [a-6,a+w+5]){
    b.rect(u-4,y-11,9,17,c[1]);b.rect(u-3,y-10,7,14,c[4]);
    b.rect(u-3,y-10,7,1,c[6]);b.set(u,y-8,c[7]);b.set(u,y+2,c[7]);
  }
  tapestry(b,x,y,w,h,seed);
  for(let i=0;i<n;i++){
    const u=a+rn((i+.5)*w/n);
    b.rect(u-2,y-6,5,10,PAINT.red[0]);b.rect(u-1,y-5,3,8,PAINT.red[2]);
    b.rect(u-1,y-5,3,1,g[3]);
  }
}

// Облицовка центрального свода следует эллипсу проёма.
// На пяте лежит первая плита, над мачтой — клин с узлом.
function graveCrown(b,x,y){
  const r=HUE.carve,g=YARD_WAX,cy=y-121;
  for(let j=0;j<=32;j++){
    const u=j*Math.PI/33,z=(j+1)*Math.PI/33;
    const at=(a,k)=>[rn(x+Math.cos(a)*(104+k)),rn(cy-Math.sin(a)*(89+k))];
    b.poly([...at(u,11),...at(z,11),...at(z,18),...at(u,18)],r[j%2?2:3]);
    b.line(...at(u,12),...at(z,12),r[1]);
    b.line(...at(u,17),...at(z,17),r[5]);
    const a=at((u+z)/2,15);
    b.path([...at(u,13),...a,...at(z,13)],g[2]);
    b.set(...a,g[4]);
  }
  for(const d of [-1,1]){
    const a=x+d*115;
    b.rect(a-6,cy,13,y-cy-16,r[1]);b.rect(a-4,cy,9,y-cy-16,r[3]);
    b.rect(a+2,cy,2,y-cy-16,r[5]);
    beltCourse(b,a-13,a+14,cy,9,a);beltCourse(b,a-10,a+11,cy+10,5,a);
    for(const v of [cy+16,cy+47])chisel(b,a-4,v,9,29,'oct',r,3,1);
  }
  b.poly([x-15,y-232,x+16,y-232,x+10,y-205,x-9,y-205],r[1]);
  b.poly([x-13,y-231,x+14,y-231,x+9,y-207,x-8,y-207],r[4]);
  chisel(b,x-8,y-226,17,17,'knot',r,4,1);
  beltCourse(b,x-16,x+17,y-234,5,x);
}
function graveRoom(b,r){
  const {U,A,B,stones,lamps,exits,shipX}=GRAVES;
  const y=U-r.bot,a=r.x0,z=r.x1,t=U-r.top,R=rng(71+a),n=Number(r.id.split('-')[1]);
  const hall=n===9,stone=n===3||n===5||n===6?TOMB.warm:n===1||n===7?TOMB.stone:TOMB.blue;
  const torch=(x,h=64)=>lamps.push([x,r.bot+h,n===2||n===9]);
  inTone(stone,()=>{
    blocks(b,a,z,y,t,a+27,{k:hall?-1.5:-.72});slabs(b,a,z,y,13,a+7);
    beltCourse(b,a+5,z-5,y-108,7,a);
    for(const x of [a+9,z-10])stonePier(b,x,y,t,20,x);
    for(let x=a+21;x<z-14;x+=R.int(49,138))rootsUp(b,x,t-3,R.int(14,47),x+27);
    if(n===0||n===2||n===4){
      const x=exits[n/2];
      graveStair(b,x,y,n/2);
      for(const d of [-1,1])torch(x+d*48,81);
      if(n===0){shipSignBig(b,229,y-92);graveCloth(b,287,y-130,54,93,433);}
      if(n===2)for(const d of [-1,1])openArch(b,1140+d*44,y,48,122,516+d);
      if(n===4){for(let j=0;j<2;j++)berth(b,1721,y-48-j*45,72,29,60+j);torch(1810,79);}
    }
    if(hall){
      // Мачта и рея читаются в одном пролёте. Малые своды
      // по сторонам не разрезают парус и не заходят на лестницу.
      for(const [x,w,h] of [[shipX-166,79,159],[shipX,208,210],[shipX+166,79,159],[1834,70,149]]){
        openArch(b,x,y,w,h,x,{low:22});
      }
      graveCrown(b,shipX,y);graveShip(b,shipX,y);torch(1325,100);torch(1888,100);
    }
    if(n===8){
      for(const x of [977,1111,1226])openArch(b,x,y,x===1111?117:78,162,x,{low:10});
      for(const x of [933,1034,1201])stonePier(b,x,y,t,19,x+1);
      torch(1042,79);torch(1209,79);
    }
    if(n===1){
      openArch(b,636,y,87,119,242,{low:19});torch(578);torch(698);
    }
    if(n===7){
      for(const x of [542,812])graveCloth(b,x,y-133,84,104,x);
      hoard(b,507,y,48,19,67);hoard(b,825,y,57,25,67);
    }
    if(n===6||n===10){
      // Соседние ячейки делят плиту. Резьба на её торце видна целиком.
      for(const x of n===6?[93,358]:[1982,2270])for(const h of [124,88,52]){
        const flip=h===88;
        berth(b,x,y-h,59,25,x+h);
        layDead(b,x+(flip?-12:15),y-h-1,'skull',{dark:.55,flip});
      }
    }
    if(n===3){
      graveBellFrame(b,y);
      for(const [x] of GRAVE_BELLS)torch(x+Math.sign(x-1406)*33,83);
    }
    if(n===5){graveCloth(b,2123,y-138,68,107,436);torch(2078,85);}
    for(const q of stones){
      if(r.bot!==q.h||q.x<=a||q.x>=z)continue;
      graveShrine(b,q.x,y,q.i);
      // Пламя не должно закрывать угол резной перемычки.
      const u=q.x-59;
      if(n!==1&&n!==3)torch(u,80);
    }
    // Подсвечники стоят перед пятами ниши Туми.
    if(n===5){belowWax(b,2127,y,3);belowWax(b,2289,y,5);}
    duskUp(b,a,z,()=>y,y-t-34,y-t,.82);
  });
}


// Внутренние скобы уходят за лестницу. Верхние проушины опираются
// на кромку плит, слева от деревянной крышки виден конец шарнира.
function graveBraces(b,f,x,y,t,chain){
  const m=HUE.iron;
  for(const d of [-1,1]){
    const a=x+d*12;
    b.rect(a-4,t-4,9,7,m[1]);b.rect(a-4,t-4,9,2,m[4]);
    b.set(a,t,m[5]);
    if(chain){
      const u=x+d*13;
      b.rect(u-6,y-3,13,5,m[1]);b.rect(u-5,y-3,11,2,m[4]);
      b.rect(u-2,y-5,5,5,m[3]);b.set(u,y-4,m[5]);
      b.rect(u-d*5-2,y-5,5,6,m[2]);b.rect(u-d*5-1,y-5,3,1,m[5]);
      f.rect(x+d*16-2,y,5,6,m[2]);f.rect(x+d*16-1,y,3,4,m[3]);f.set(x+d*16,y+2,m[5]);
    }
  }
  if(!chain){
    f.rect(x-19,y,6,6,m[1]);f.rect(x-18,y+1,5,4,m[3]);f.set(x-15,y+2,m[5]);
  }
}
async function graveBuild(step){
  const {LEN,U,H,rooms,cuts,lamps}=GRAVES;
  const m=GRAVES.mask(),b=new Buf(LEN,H);
  await step(.11);const f=cutaway(new Buf(LEN,H),m);
  lamps.length=0;await step(.34);
  // duskUp ведёт тень к верху буфера. Если писать верхний ярус первым,
  // тени нижнего гасят светильники и щиты в нишах верхнего.
  for(const r of [...rooms].reverse())graveRoom(b,r);
  for(const c of cuts){
    const [a,z,h,t]=c;
    b.rect(a,U-t,z-a,t-h,hex('#101317'));
    if(GRAVES.doors.includes(c)){
      for(const x of [a,z-3])b.rect(x,U-t,3,t-h,hex('#1a2229'));
      b.rect(a,U-t,z-a,6,hex('#2d373f'));b.rect(a,U-h-3,z-a,3,hex('#434f58'));
    }else{
      const R=rng(a);
      for(let y=U-t;y<U-h;y+=R.int(9,12))for(const x of [a,z-4])b.rect(x,y,4,8,TOMB.stone[1]);
      const l=GRAVES.stairs.find(q=>q.x===(a+z)/2);
      graveBraces(b,f,l.x,U-t,U-h,l.k==='chain');
    }
  }
  gravePortal(b,f);
  for(const [x,h,cold] of lamps)belowSconce(b,x,U-h,cold);
  await step(.62);
  const c=new Buf(1460,231),r=TOMB.air,R=rng(1862),cups=[];
  for(let j=0;65+82*j<c.w;j++){
    const x=65+82*j;
    c.rect(x,0,13,213,r[1]);c.rect(x+10,0,3,212,r[2]);
    for(let d of [-1,1]){
      c.path([x+6,115,x+6+22*d,69,x+6+44*d,56],r[1],11);
      c.path([x+6,113,x+6+22*d,67,x+6+44*d,55],r[2],2);
    }
    const a=R.int(23,36),t=R.int(26,56);
    c.rect(x+22,198-t,a,t,r[2]);c.rect(x+20,191-t,a+4,7,r[1]);c.rect(x+21,191-t,a+3,1,r[3]);
    c.rect(x+22,198-t,5,t,r[1]);c.rect(x+18+a,198-t,4,t,r[3]);
    c.rect(x+22,198-t,a,3,r[1]);c.rect(x+20,194,a+4,4,r[1]);
    c.rect(x+20,193,a+4,1,r[3]);
    for(const y of [103,185]){
      c.rect(x-4,y,21,7,r[1]);c.rect(x-4,y,21,1,r[4]);
      c.rect(x-2,y+7,17,3,r[2]);
    }
    if(j%3){
      const u=x+22+(a>>1),v=188-t;
      c.rect(u-7,v-2,15,5,r[1]);c.rect(u-2,v-8,5,7,r[3]);
      c.poly([u-7,v-11,u+8,v-11,u+3,v-6,u-2,v-6],r[1]);
      c.rect(u-7,v-11,15,1,YARD_WAX[2]);
      cups.push([u,v-11]);
      vaultDistance.glow(c,u,v-16,20,YARD_WAX[3],.29);
    }
    for(let i=0;i<12;i++)c.rect(x+R.int(-11,44),198+R.int(1,35),R.int(5,37),1,r[R.int(2,4)]);
  }
  const art={rock:m.rock,rockH:H,back:b.canvas(),front:f.canvas(),holes:holesOf(b,f),fog:mistArt(),well:vaultDistance.inlet(3,c,198),cups,flames:lamps.slice()};
  for(const k of ['sky','skyDusk','far','near','hill','mid','dark','dark2'])art[k]=paper(2,2);
  await step(.94);return art;
}
function graveDepths(ex,eh,w,h,gy){
  g.fillStyle='#061017';g.fillRect(0,0,w,h);
  for(const d of [GRAVES.A,GRAVES.B]){
    const v=farY(gy+eh-d);if(v<-35||v>h+224)continue;
    const left=vaultDistance.show(W.well,ex,v-225);
    // Пламя смещается вместе с чашей, в том числе при дробном сдвиге камеры.
    for(const [x,y] of W.cups){
      const u=left+x,t=v-225+y;
      if(u< -6||u>w+6)continue;
      const bend=rn(Math.sin(x+G.ft*6)),rise=rn(1.5*Math.sin(G.ft*11+x));
      g.fillStyle='#dd934c';g.fillRect(u-4,t-3,8,3);g.fillRect(u-2,t-6,5,4);
      g.fillRect(u+bend-1,t-9-rise,2,4+rise);
      g.fillStyle='#fff0ad';g.fillRect(u-2,t-4,4,4);g.fillRect(u-1,t-6-rise,2,3+rise);
    }
    for(let i=0;i<29;i++){
      const u=(i*67+rn(Math.sin(G.ft*.6+i)*8))%641;
      northPixel(u,v-27+i%8*3,4+i%9,1,i%3?'#3e5b68':'#5f777e');
    }
  }
}
function graveSpawn(){
  LAND.runtime={id:LAND.id,time:0,legendT:0,bolts:[],marks:[],bones:[],webs:[],ice:[],once:{},trails:[],lit:[]};
  G.taken['been-shipcrypt']=1;
  wallBy('seventh').off=!!G.taken.seventh;
  wallBy('jar-breach').off=!!G.taken.tideBreach;
  for(const l of LADDERS){l.lid=0;l.shut=false;}
  const troops=[];
  for(const q of GRAVES.stones.slice(0,6))if(!G.taken[q.key]){
    const f=sagaFoe('bones',q.x,{...graveCrew(q),sleep:true,souls:59});
    troops.push(f);
  }
  for(const [x,on,kind] of [[679,GRAVES.A,'guard'],[1206,GRAVES.A,'spear'],[1599,GRAVES.A,'bow'],[1909,GRAVES.A,'soldier'],
      [141,GRAVES.B,'soldier'],[504,GRAVES.B,'bow'],[900,GRAVES.B,'spear'],[1295,GRAVES.B,'bones'],[1922,GRAVES.B,'guard']])
    troops.push(sagaFoe(kind,x,{on,...kind==='soldier'?{sleep:true}:{}}));
  return troops;
}
function graveDraw(X,Y,w){
  const s=northR();if(!s)return;
  belowStairs(X,Y,w);
  const {A,B,U,shipX,stones,tide}=GRAVES;
  if(!G.taken.tideBreach&&X(tide.x)>-12&&X(tide.x)<w+12)
    g.drawImage(graveGrout(),X(tide.x)-8,Y(-B)-tide.h);
  for(const x of GRAVES.exits)if(X(x)>-86&&X(x)<w+86&&Y(-A)>-24&&Y(-A)<V.h+175)
    addLight(x+2,-A-62,82,'#a6dddd',.71,.19);
  graveChimes(s,X,Y,w);
  belowTorches(X,Y,w,W.flames);
  for(const q of stones){
    const u=X(q.x),v=Y(-q.h),lit=!!G.taken[q.key];
    if(u>-105&&u<w+105&&v>-60&&v<V.h+157){
      addLight(q.x,-q.h-101,93,'#edc586',.48,.1);
      if(lit){
        for(const d of [-1,1]){
          const x=q.x+d*ROW_LAMP;
          fireSm.put(u+d*ROW_LAMP,v-ROW_WICK,x*.31,.46);
          addLight(x,-q.h-ROW_WICK-4,69,'#ffb545',.75+.06*Math.sin(G.ft*8+x),.12);
        }
      }else if(q.i!==6){
        g.globalAlpha=.78+.15*Math.sin(G.t*3+q.i);
        fireCold.put(u,v-ROW_CUP,q.x*.19,.49);g.globalAlpha=1;
        addLight(q.x,-q.h-ROW_CUP-5,68,'#66c7df',.62,.14);
      }
    }
    if(lit&&q.rim){
      const [x,y]=q.rim,u=X(x),v=Y(y-U);
      if(u<-80||u>w+80||v<-20||v>V.h+50)continue;
      fireCold.put(u,v-14,q.i/14,.7);addLight(x,y-U-19,55,'#73ffe9',.68+.037*Math.sin(G.ft*6+q.i),.11);
    }
  }
  // Швы между нижними плитами сочатся морской водой. Низкий свет
  // оставляет щиты тёмными, пока не вернулся их хозяин.
  if(Math.abs(X(shipX)-w/2)<w/2+278&&Math.abs(Y(-B)-V.h/2)<V.h/2+67){
    for(const dir of [-1,1]){
      const x=shipX+dir*56,v=Y(-B);
      for(let j=0;j<7;j++){
        const a=rn(7*Math.sin(G.ft*.94+j*3+dir)),u=X(x+dir*(j%3*18-19)+a);
        northPixel(u,v+1+j%4,8+rn(5*Math.sin(G.ft*1.1+j)) ,1,j%3?'#3f5d69':'#809599');
      }
      addLight(x,-B-9,104,'#82ccee',.63+.057*Math.sin(G.ft*2+dir),.17);
    }
    addLight(shipX,-B-48,195,'#84aadd',.33,.16);
    addLight(shipX,-B-162,154,'#a4d5dd',.8,.14);
    for(const d of [-1,1])addLight(shipX+d*162,-B-113,112,'#8bdac8',.59,.13);
  }
  graveEcho(s,X,Y,w);
  const u=X(2049),v=Y(-A);
  if(u> -44&&u<w+44&&!wallBy('seventh').off){
    const h=Math.ceil(82*(1-smooth((s.lift||0)/.81))),y=v-82+h;
    // Поднимается вся решётка, замок и стяжки уходят под притолоку.
    g.save();g.beginPath();g.rect(u-11,v-82,22,82);g.clip();
    for(let j=-1;j<=1;j++){
      northPixel(u+j*8-2,v-82,5,h,'#10151a');northPixel(u+j*8-1,v-82,2,h,'#53605e');
    }
    for(const z of [y-6,y-39]){
      northPixel(u-11,z,22,6,'#473f33');northPixel(u-11,z,22,2,'#90764f');
      for(const d of [-8,0,8]){
        northPixel(u+d-2,z,5,5,'#352f29');northPixel(u+d-1,z+1,3,2,'#b8996a');
      }
    }
    northPixel(u-6,y-44,13,15,'#875939');northPixel(u-3,y-42,7,10,'#cd9752');northPixel(u-1,y-39,3,7,'#261e14');
    g.restore();
  }
}
function graveStep(dt){
  const s=northR();if(!s)return;
  s.time+=dt;
  if(!G.trans&&!G.banner&&!G.tip&&!G.lesson&&!(V.touch&&G.cards.length))s.legendT-=dt;
  belowHatches(dt);updNears(dt);northBones(dt*lullNow());graveQuiet(s,dt);
}
function graveBroke(p){
  if(p.once==='tideBreach'){
    const pin=northPin();
    if(pin?.id==='shipcrypt'&&pin.h===GRAVES.B&&Math.abs(pin.x-p.x)===25)G.taken.routeMark=null;
    G.taken.tideBreach=1;wallBy('jar-breach').off=true;refence();saveGame();
  }
}
function gravePlace(x,h){
  const {B,tide,rooms,doors}=GRAVES;
  if(Math.abs(x-tide.x)<38&&h>=B-12&&h<B+tide.h+8){
    const l=chSeen(rooms[6]),r=chSeen(rooms[7]);
    if(l||r){
      const east=r&&(!l||LAND.id==='shipcrypt'&&P.x>tide.x);
      const label=G.taken.tideBreach?'Проход к ладье':'Неплотная кладка';
      const u=tide.x+(G.taken.tideBreach?0:east?25:-25);
      return {s:label,on:true,target:{x:u,h:B,label}};
    }
  }
  // Значок замка попадает ровно в просвет между комнатами.
  for(const [a,z,u,v] of doors){
    if(x<a||x>z||h<u-12||h>v+8)continue;
    const r=rooms.find(q=>q.bot===u&&(q.x1===a||q.x0===z)&&chSeen(q));
    if(r)return {s:chRoomName(r),on:true};
  }
}
const GRAVE_CRACK=chSign(['#######','#SS#pS#','#S#pSS#','#+S#p+#','#SSS#p#','#SS#pS#','#+#p++#','#S#pSS#','#Ss#pS#','#######']);
function graveMap(){
  const m=CHLAND.shipcrypt.M,b=new Buf(m.w,m.h),
    X=x=>rn(chX(m,x)),Y=h=>rn(chY(m,h));
  for(const r of GRAVES.rooms){
    if(!chSeen(r))continue;
    const x=X(r.x0),a=Y(r.top),w=X(r.x1)-x,y=Y(r.bot);
    b.rect(x-1,a-1,w+2,y-a+3,TUSH);b.rect(x,a,w,y-a,VEL[5]);
    for(let u=0;u<w;u++)for(let v=1;v<y-a-1;v++)
      b.set(x+u,a+v,VEL[5+rn(1.7*vnoise((u+x)/13,v/5,911))]);
    for(let u=x;u<x+w;u+=6)b.line(u,y+1,u-2,y+3,TUSH);
    if(r.id==='oars-9')chShip(b,X(GRAVES.shipX),y-2,39,{sail:0});
  }
  for(const [a,z,h,t] of GRAVES.doors){
    if(!GRAVES.rooms.some(r=>r.bot===h&&(r.x1===a||r.x0===z)&&chSeen(r)))continue;
    const x=X(a)-1,w=X(z)-x+1,v=Y(t),height=Y(h)-v;
    b.rect(x,v-1,w,height+2,TUSH);b.rect(x,v,w,height,VEL[6]);
    if(!G.taken.tideBreach&&z===GRAVES.tide.x+20)
      chAt(b,GRAVE_CRACK,X(GRAVES.tide.x),Y(h));
  }
  for(const l of GRAVES.stairs){
    if(!GRAVES.rooms.some(r=>chSeen(r)&&r.x0<l.x&&r.x1>l.x))continue;
    const x=X(l.x);
    b.rect(x-1,Y(l.h1),3,Y(l.h0)-Y(l.h1),VEL[3]);
    for(let j=Y(l.h1)+1;j<Y(l.h0);j+=3)b.rect(x-1,j,3,1,VEL[6]);
  }
  return b;
}
{
  const {LEN,U,H,A,B,tables,cuts,rooms,exits}=GRAVES;
  HARSH.shipcrypt=HARSH.barrows;
  addLand({id:'shipcrypt',name:'Ладейный склеп',title:'ЛАДЕЙНЫЙ СКЛЕП',sub:'Семь пустых могил',
    music:'calm',indoor:true,north:true,hush:()=>.28,barred:()=>true,lo:45,hi:2313,
    fires:[{x:233,h:A,name:'Ступени к лодке'},{x:1049,h:B,name:'Каменная заводь'}],
    nums:{LEVEL_W:LEN,FOGX:LEN+3,WORLD_UP:U,FRONT_UP:U,FRONT_H:H,DEEP:true,surfaceAt:()=> 'stone'},
    things:{ARENA:{x0:36,x1:2324}},tables,cuts,
    spawn:graveSpawn,upd:graveStep,build:graveBuild,back:graveDraw,fore:drawNears,depths:graveDepths,
    smite:sagaSmite,prompt:gravePrompt,over:sagaHud,broke:graveBroke,front:northTrim,
    exits:exits.map((x,j)=>({x,h:A,r:21,s:['К семи могилам','К склепу младших','К Складню'][j],
      north:true,arch:true,to:'barrows',at:YARD_GATES[j],face:1,walk:27}))});
  CHLAND.shipcrypt={M:{w:324,h:95,x0:-120,top:594},len:LEN,seed:182,rooms,art:graveMap,place:gravePlace,lists:tables};
  Object.assign(NEARS,{'oars-1':[480,20,124],'oars-9':[581,31,195],'oars-6':[384,25,142],'oars-3':[495,20,121]});
  NORTH_PINS.shipcrypt=[243,363];
  NORTH_GUIDE.shipcrypt='Пройди под каменными арками Погоста. На нижнем ярусе осталась ладья.';
  for(const [i,x] of YARD_GATES.entries()){
    // С восточной лестницы сходят за спину уснувшего у свечей.
    const [at,face,walk]=[[exits[0],1,28],[exits[1],-1,26],[exits[2]+22,1,3]][i];
    graveyard.exits.push({x,r:19,to:'shipcrypt',s:'Спуститься в склеп',north:true,arch:true,at,up:A,face,walk});
  }
}

const TUMI_SEAT=1376;
function graveCrew(q){
  return {on:q.h,crewName:q.i+1,title:q.name,noname:false,hpMax:55,poiseMax:12};
}
function graveRemember(h,x,y){
  const q=GRAVES.stones[h.crewName-1];
  if(G.taken[q.key])return;
  G.taken[q.key]=1;
  // Второй удар может застать череп на дуге, задолго до приземления.
  northR().lit.push({x,y,q,t:0});
  FX.ring(x,y,32,'#79eff2',.53);
  northTell(q.name+' · '+q.line,6.1);
  if(northPin()?.id==='shipcrypt'&&northPin().x===q.x)G.taken.routeMark=null;
  saveGame();
}
function gravePrompt(){
  if(P.air||G.trans||P.state!=='move')return null;
  const {A,B,stones,shipX}=GRAVES,s=northR(),T=G.taken;
  if(!T.seventh&&northNear(2024,A,23))return {x:2048,s:T.heapKey?'Повернуть ключ':'Потрогать замок',run:()=>{
    if(!T.heapKey){
      snd('chain',2049);T.sawLock=1;
      northTell('В щели застрял обрывок шнура. Второй конец болтается на поясе Складня.',6);saveGame();
    }else{
      T.seventh=1;s.lift=.01;snd('chain',2049);snd('rumble',2049);
      northTell('Кто-то обронил маленький колокольчик и замолк.');saveGame();
    }
  }};
  if(!T.tideBreach&&northNear(GRAVES.tide.x,B,42))return {x:GRAVES.tide.x,s:'Осмотреть камни',run:()=>northTell('За неплотной кладкой пахнет морем. Удар сюда, между плит.')};
  if(northNear(shipX,B,49)){
    return {x:shipX,s:T.lastOar?'Вспомнить гребцов':'Положить ладони на киль',run:graveKeel};
  }
  for(const q of stones){
    if(!northNear(q.x,q.h,29))continue;
    if(q.i===6){
      if(T['house-tumi'])return {x:q.x,s:'Прочесть приписку',run:()=>northTell('Мелким почерком под датой добавлено «поторопились».')};
      return {x:q.x,s:T.tumiFound?'Туми · Звонарь':'Постучать в плиту',run:()=>{
        T.tumiFound=1;snd('knock',q.x);saveGame();tumiTalk();
      }};
    }
    return {x:q.x,s:'Прочесть имя',run:()=>{
      if(T[q.key])northTell(q.name+' · '+q.line,6);
      else {
        const h=s.bones.find(t=>t.crewName===q.i+1);
        if(h)northMark('shipcrypt',h.x,q.h,'Череп · '+q.name);
        northTell(q.name+' · '+(h?'Череп ещё цел. Его место отмечено на карте.':'Без тебя в ладье пустует место. Разбей череп, и огонь займёт его.'),5.4);
      }
    }};
  }
  return null;
}
function graveKeel(){
  const T=G.taken,missing=GRAVES.stones.find(q=>!T[q.key]);
  if(missing){
    northMark('shipcrypt',missing.x,missing.h,missing.name);snd('knock',GRAVES.shipX);
    northTell('Горит щитов · '+rowerCount()+' из 7. '+(missing.i===6?'За решёткой на востоке слышен звон.':'На весле вырезано имя «'+missing.name+'». Выемка на карте укажет место.'),6);return;
  }
  const s=northR();if(s.song>0)return;s.song=5.5;s.note=0;
  if(T.lastOar){northTell('За кормой плещется всё то же невидимое море.',6);return;}
  T.lastOar=1;T.offerings=northRelics()+2;
  northCoin(777);northWhisper(GRAVES.shipX,'Два дара · 777 углей');
  northTell('Вёсла коснулись воды. На каменном берегу остались два серебряных яблока.',7);saveGame();
}
function tumiTalk(){
  const T=G.taken,home=LAND.id==='refuge';
  const actions=el('div','saga-actions');
  const words=home?(T.lastOar?'А говорят, у камня голоса нет. Семь щитов, и у каждого свой.':'Я дома, а моя нота всё ещё в склепе. Сходи к ладье, как будут гореть все семь щитов.'):
    'Пришёл менять язычок колокола. Услышал топот, лёг в нишу. Прихожу в себя, а по камню уже стучат. Йорунн вечно торопится.';
  const group=[el('h2','','Туми'),sagaNode('north-status','Звонарь'),sagaNode('north-talk','«'+words+'»')];
  if(!home){
    actions.append(sagaBtn('Позвать ко двору',()=>{
      T['house-tumi']=T.rower6=1;snd('got');saveGame();sagaClose();
      northTell('Звонарь занял скамью между могильщицей и кузнецом. Седьмой щит вспыхнул внизу.',6.7);
    },'main'));
  }else{
    courtLostBell(group);
    group.push(sagaBtn('Где погасли огни?',()=>{
      const q=GRAVES.stones.find(q=>!T[q.key])||{x:GRAVES.shipX,h:GRAVES.B,name:'Ладья'};
      northMark('shipcrypt',q.x,q.h,q.name);sagaClose();
      northTell('Звонарь отметил на карте место. '+q.name+' · Ладейный склеп.',5);
    }));
    if(T.lastOar){
      actions.append(sagaBtn('Попросить перезвон',()=>{
        sagaClose();northR().peal=4.7;northR().pealNote=0;
        P.might=1;P.hp=P.chip=maxHp();
        northTell('Семь голосов вернули тебе силы.',5);
      },'main'));
    }
  }
  actions.append(sagaBtn('Отойти',sagaClose));group.push(actions);
  sagaOpen('refuge-invite',group,'play');
}
function graveQuiet(s,dt){
  const {A,stones}=GRAVES;
  if(G.taken.seventh&&!wallBy('seventh').off){
    s.lift=Math.min(1,(s.lift||0)+dt*.81);
    if(s.lift>.81){wallBy('seventh').off=true;refence();snd('thunk',2045);}
  }
  if(G.taken.seventh&&!G.taken.tumiFound&&northNear(2190,A,90)&&!s.once.knock){
    s.once.knock=1;snd('knock',2240);northTell('Три быстрых удара из-за плиты. Потом один, очень осторожный.');
  }
  if(!s.once.visit&&!G.banner&&!G.trans&&P.state==='move'&&rowerCount()===0){
    s.once.visit=1;northTell('Сломай череп, чтобы вернуть гребца к веслу. Сколько огней, столько и щитов.',6);
  }
  if(s.toll>0)s.toll=Math.max(0,s.toll-dt);
  for(const a of s.lit)if(a.t<1&&(a.t+=dt*1.12)>=1){
    if(a.q.i===2)s.toll=2;
    const q=a.q;snd('gem1',q.x);lamp(q.x,-q.h-ROW_CUP-5,82,'#a0ffee',.61);
    northWhisper(q.x,q.name+' · '+rowerCount()+' из 7');
  }
  if(s.song>0){
    s.song-=dt;
    if(s.note<7&&s.song<5.44-s.note*.53){
      const q=stones[s.note++],[x,y]=q.rim;
      snd(['gem1','gem2','glint'][q.i%3],x,.67);
      FX.ring(x,y-GRAVES.U,54,'#77f1e2',.73);lamp(x,y-GRAVES.U,109,'#70ded8',.8);
      if(s.note===7)snd('splash',x,.89);
    }
  }
}
function graveEcho(s,X,Y,w){
  if(!G.taken['house-tumi']&&G.taken.tumiFound&&Math.abs(X(2240)-w/2)<w/2+55)refugeFolk('tumi',2240,-GRAVES.A,P.x<2240?-1:1);
  if(!G.taken.tumiFound&&G.taken.seventh&&Math.abs(P.x-2240)<117){
    for(let i=0;i<3;i++){
      const a=rn(G.ft*11+i*5)%17;
      northPixel(X(2234+7*i),Y(-GRAVES.A-43-a),2,2,'#f7d974');
    }
  }
  for(const a of s.lit)if(a.t<1) {
    const {q,t}=a,u=lerp(a.x,q.x,smooth(t)),v=lerp(a.y,-q.h-ROW_CUP,t)-39*Math.sin(Math.PI*t);
    fireCold.put(X(u),Y(v),q.i/14,.73);addLight(u,v-5,51,'#8efbed',.84);
  }
  if(s.song>0){
    const v=Y(-GRAVES.B),a=s.song;
    const spread=136*smooth(clamp((5.5-a)/2,0,1))+27;
    for(let i=0;i<76;i++){
      const k=hash2(i,41,85),px=X(GRAVES.shipX)+rn((k-.5)*spread*2),py=v-rn(i%8+3+Math.sin(k*17+a*4)*2);
      northPixel(px,py,i%5+1,1,i%3?'#3f7a8c':'#80c8c0');
    }
  }
}
function tumiChime(s,dt){
  if(!(s.peal>0))return;
  s.peal-=dt;
  if(s.pealNote<7&&s.peal<4.64-s.pealNote*.56){
    courtRing(s,s.pealNote++,true);
  }
}
