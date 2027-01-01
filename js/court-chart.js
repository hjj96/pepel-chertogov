'use strict';
/* На грамоте солнечный ход записан над дорожкой, куда можно прийти.
   Светила и корона на столбах показывают, кому сейчас принадлежит край. */
const COURT_SUN=chSign([
  '.......+.......','...+...y...+...','....o..y..o....','.+...#####...+.',
  '..o.#oyYyo#.o..','...#oyYYYyo#...','...#yYYYYYy#...','+yy#yYYwYYy#yy+',
  '...#yYYYYYy#...','...#oyYYYyo#...','..o.#oyYyo#.o..','.+...#####...+.',
  '....o..y..o....','...+...y...+...','.......+.......'
]);
const COURT_MOON=chSign([
  '.....#####.....','...##cww#..c...','..#cwwc#..cwc..','.#cwwc#....c...',
  '.#cww#.........','#cwwc#.........','#cwwc#.....b...','#cwwc#.........',
  '#cwwwc#......+#','.#cwwwc#....#c#','.#bcwwwc####cc#','..#bcwwwwwwcc#.',
  '...#bbcccccbb#.','....##bbbbb##..','......#####....'
]);
const COURT_HEAD=chSign([
  '..#........##.','..##.....##p#.', '#.#s##.##ps#..','####ss#pss#...',
  '.#dsss#ks#....','..#dssss###...','..#ddsssss#...','..#ddsss##....',
  '...#dds#......','..##dd#.......','.##y##y#......'
]);
function courtPhase(){
  const s=LAND.id==='twins'&&northR();
  return (s&&s.track!=null?Math.round(s.track):+northTaleDone('twins'))%2;
}
function twinsChartNotes(){
  const s=LAND.id==='twins'&&northR(),won=G.won.twins;
  const last=G.taken.lastTwin,clock=won?'Двор опустел · '+(last==='sol'?'Солнце закатилось последним':'Месяц зашёл последним')
    :s?.rite||s?.pair?.some(f=>f.inherits)?'Сила павшего перешла к близнецу':'Стрелка вверх · близнецы поменяются местами';
  return [
    [282,0,G.taken.twoHeights?'Две зарубки · Соль и Мани одного роста':'Под навесом два фонаря · до них можно допрыгнуть'],
    [387,0,northTaleDone('twins')?'Затмение · два следа на бронзе':'Солнечные часы · в камне паз для клинка'],
    [518,0,won?'Врата открыты':s?.pair?'Уйди от обеих стихий подряд, чтобы вернуть силы':'Сквозь туман во двор'],
    ...MERIDIAN.vessels.map((x,j)=>[x,0,s&&G.props.find(p=>p.x===x)?.s==='gone'?'Остались осколки':j?'Серебряная чаша · защита от одной волны льда':'Золотая чаша · защита от одной дуги огня']),
    [MERIDIAN.bell,0,clock],
    ...MERIDIAN.posts.map((x,j)=>{
      const sun=!(j^courtPhase());
      const f=s&&s.pair?.find(a=>a.saga===(sun?'sol':'mani'));
      const label=won||f?.dead?sun?'Безмолвный страж солнца':'Безмолвный страж луны':
        sun?'Соль · уйди под огненную дугу перекатом':'Мани · перепрыгни ледяную волну';
      return [x,0,label];
    })
  ];
}
function twinsSealSpots(){
  return MERIDIAN.posts.map((x,j)=>({x,u:rn(chX(CHLAND.twins.M,x))+(j?-13:13),v:39}));
}
function twinsChartTap(u,v){
  const m=CHLAND.twins.M;
  const seal=twinsSealSpots().find(k=>Math.hypot(u-k.u,v-k.v)<19);
  const x=seal?.x??(Math.hypot(u-rn(chX(m,MERIDIAN.bell)),v-55)<27?MERIDIAN.bell:null);
  if(!x)return;
  if(!chPlace('twins',x,0).on)return {on:false};
  const label=twinsChartNotes().find(q=>q[0]===x)[2];
  return {on:true,s:label,target:{x,h:0,label}};
}
function chTwins(){
  const {M:m}=CHLAND.twins,c=CHPAL,b=new Buf(m.w,m.h),R=rng(731);
  const X=x=>rn(chX(m,x)),y=m.y,cx=X(MERIDIAN.bell),n=courtPhase();
  const s=LAND.id==='twins'&&northR();
  // Долина за столбами оставлена цветом бумаги, с редкими штрихами снега.
  for(const [x,v,a,h] of [[37,55,31,34],[73,35,43,47],[106,42,30,37],[124,32,31,40],
    [169,38,55,48],[189,51,32,31],[246,61,23,22],[334,59,25,24],[390,31,29,53],[416,55,22,32]]){
    const Y=u=>v+rn(Math.abs((u-x)/a)*h+(vnoise(u/6,x,v)-.39)*4);
    for(let i=Math.max(x-a,11);i<Math.min(x+a,429);i++){
      const d=Math.min(h,v+h-Y(i)),j=Y(i);
      if(d<1)continue;
      b.set(i,j,i<x?VEL[3]:VEL[4]);
      for(let k=1;k<d;k++){
        if(k<4+R.int(0,2)&&d>h*.59)b.set(i,j+k,i<x?VEL[6]:VEL[7]);
        else if(i<x&&(i+j+k)%5===0)b.set(i,j+k,VEL[4]);
      }
    }
  }
  chGround(b,m,{stone:()=>true});
  for(const x of [24,33,65,123,132,155,163,407,417])
    chFir(b,x,y-1,R.int(18,34),x%2);
  // Крыша у большого костра.
  const x=X(231);
  for(const u of [-21,21]){
    b.rect(x+u-2,y-26,5,26,TUSH);b.rect(x+u-1,y-25,2,24,c.N);
    b.line(x+u,y-14,x+rn(u*.58),y-23,TUSH,2);
  }
  chShape(b,[x-27,y-25,x-22,y-30,x,y-39,x+22,y-30,x+27,y-25],c.n);
  for(let j=-22;j<=22;j+=3)b.line(x+j,y-26,x+j,y-37+rn(Math.abs(j)*.39),j%2?c.N:VEL[4]);
  b.path([x-29,y-34,x-26,y-28,x-18,y-25,x+18,y-25,x+26,y-28,x+29,y-34],TUSH,2);
  b.path([x-14,y-26,x,y-37,x+14,y-26],TUSH,2);b.line(x-25,y-24,x+25,y-24,c.y);
  for(const i of [-15,15]){
    b.line(x+i,y-23,x+i,y-18,TUSH);b.rect(x+i-2,y-19,5,6,TUSH);
    b.rect(x+i-1,y-18,3,4,i<0?c.o:c.b);b.set(x+i,y-18,i<0?c.Y:c.w);
  }
  const clock=X(MERIDIAN.dial);
  chPillar(b,clock,y-1,5,7);b.ellipse(clock,y-8,8,2,TUSH);
  b.ellipse(clock,y-9,7,2,c.y);b.line(clock,y-9,clock+(northTaleDone('twins')?3:-3),y-14,TUSH,2);
  const door=X(518);
  for(const d of [-1,1]){
    chPillar(b,door+11*d,y-1,6,36);
    const u=door+11*d;
    b.ellipse(u,y-41,4,4,TUSH);b.ellipse(u,y-41,3,3,d===1?c.c:c.y);
    if(d===1)b.ellipse(u+1,y-42,2,2,TUSH);
    else b.set(u,y-41,c.Y);
  }
  chShape(b,[door-15,y-38,door+15,y-38,door+15,y-31,door-15,y-31],c.s);
  for(let j=-11;j<=11;j+=4)b.line(door+j,y-36,door+j+1,y-33,TUSH2);
  if(!G.won.twins)chMist(b,door,y-1,29);
  // Полукруг ограды и тонкая плетёнка на кромке.
  for(let i=0;i<24;i++){
    const t=i*Math.PI/24,u=rn(cx-97*Math.cos(t)),v=y-7-rn(12*Math.sin(t));
    const a=rn(cx-97*Math.cos(t+Math.PI/24)),j=y-7-rn(12*Math.sin(t+Math.PI/24));
    b.line(u,v+1,a,j+1,VEL[3]);b.line(u,v,a,j,c.s);
    if(i>2&&i<22){b.rect(u-1,v-3,3,4,TUSH2);b.set(u,v-3,c.p);}
  }
  for(const [j,z] of twinsSealSpots().entries()){
    const u=X(z.x),u0=z.u,t=z.v,sun=!(j^n);
    chPillar(b,u,y-1,10,26);
    b.rect(u-6,y-29,13,4,TUSH);b.rect(u-6,y-28,13,2,c.s);
    chAt(b,COURT_HEAD,u,y-28,!!j);
    b.ellipse(u,y-20,5,5,TUSH);b.ellipse(u,y-20,4,4,sun?c.o:c.b);
    b.ellipse(u,y-20,2,2,sun?c.Y:c.c);
    for(let i=0;i<13;i++){
      const p=rn(lerp(u0,cx,i/13)),q=rn(lerp(t,36,i/13)-Math.sin(Math.PI*i/13)*10);
      b.set(p,q,i%2?VEL[2]:VEL[3]);
    }
    b.ellipse(u0,t,15,15,TUSH);b.ellipse(u0,t,14,14,sun?c.y:c.c);
    b.ellipse(u0,t,13,13,TUSH2);b.ellipse(u0,t,12,12,sun?c.n:c.d);
    chAt(b,sun?COURT_SUN:COURT_MOON,u0,t+8);
  }
  for(const [j,x] of MERIDIAN.vessels.entries()){
    if(s&&G.props.find(p=>p.x===x)?.s==='gone')continue;
    const a=X(x);
    b.ellipse(a,y-5,4,5,TUSH);b.ellipse(a,y-5,3,4,j?c.b:c.o);
    b.rect(a-3,y-10,7,2,TUSH);b.rect(a-1,y-6,3,3,j?c.c:c.Y);
  }
  const cy=55;
  for(const d of [-21,21])chPillar(b,cx+d,y-1,6,25);
  b.rect(cx-26,y-28,53,5,TUSH);b.rect(cx-25,y-27,51,3,c.s);
  for(const [r,k] of [[24,TUSH],[23,c.y],[22,c.n],[20,TUSH],[19,VEL[6]],[17,VEL[3]],[16,VEL[5]]])
    b.ellipse(cx,cy,r,r,k);
  for(let i=0;i<48;i++){
    const a=i/48*TAU,x=rn(cx+21*Math.sin(a)),v=rn(cy-21*Math.cos(a));
    b.set(x,v,i%4?TUSH2:c.Y);if(i%4)continue;
    const k=rn(cx+16*Math.sin(a)),h=rn(cy-16*Math.cos(a));
    b.line(k,h,rn(cx+12*Math.sin(a)),rn(cy-12*Math.cos(a)),TUSH2);b.set(k,h,c.p);
  }
  const a=(s?.wheel||0)*TAU;
  b.line(cx,cy,rn(cx+17*Math.sin(a)),rn(cy-17*Math.cos(a)),TUSH,2);
  for(let d of [-1,1])b.line(cx,cy,cx+15*d,cy+4*d,n===(d>0?1:0)?c.r:c.b,2);
  b.ellipse(cx,cy,4,4,TUSH);b.ellipse(cx,cy,3,3,c.o);b.ellipse(cx+1,cy-1,1,1,c.Y);
  for(let i=-89;i<=89;i++){
    const v=y+8+rn(Math.sin(i/3)*2);
    b.set(cx+i,v,c.n);b.set(cx+i,2*(y+8)-v,TUSH2);
  }
  return b;
}
Object.assign(CHLAND.twins,{art:chTwins,notes:twinsChartNotes,tap:twinsChartTap,end:MERIDIAN.bell,up:10});
