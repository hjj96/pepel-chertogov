'use strict';
/* На листе Погоста колокола связаны с той же ладьёй, что и на воротах.
   У каждой из трёх дверей свой выход в нижнюю галерею. */
const YARD_SHEET=northSurfaceSheet('barrows',536,166,117);
function yardBoard(u,v){
  const m=YARD_SHEET.M;
  const hit=(a,h=16,w=6,k=10)=>Math.abs(u-chX(m,a))<=w&&Math.abs(v-(m.y-chLow(m,a)/m.k-h))<=k;
  const pick=(a,label,h=0)=>chPlace('barrows',a,h)?.on?
    {on:true,s:label,target:{x:a,h,label}}:{on:false};
  for(const [j,a] of YARD_BELLS.entries()){
    if(hit(a,24,6,22)){
      const line=yardMarks()[j]?.[2]||YARD_ETCH[j]+' · колокол';
      return pick(a,line);
    }
  }
  for(const [j,a] of YARD_GATES.entries())if(hit(a,14,7,17))
    return pick(a,'Ход в склеп · '+['Семь пустых могил','Склеп младших','Складень'][j]);
  const note=NORTH_TALES.barrows;
  if(northTaleSeen('barrows')&&hit(note[0],16,5.5,18))
    return pick(note[0],note[3]+' · '+note[northTaleDone('barrows')?6:5]);
  const gate=graveyard.things.PASS;
  if(hit(gate.mid,22,9,22)){
    const c=G.taken.yardFare;
    return pick(gate.x0-9,c?'Ладья · щитов горит '+(G.taken.bellCount||0)+' из 3':'Медяк на столбе · плата за перевоз');
  }
  const gone=G.taken['house-yorunn'];
  if(!gone&&hit(1064,9,4,8))return pick(1064,'Йорунн · Могильщица');
  return northChestPick('barrows',u,v);
}
function yardPine(b,x,y,H,n){
  const s=n&1?-1:1;
  b.path([x,y,x+s,y-H+8,x,y-H],VEL[3],2);
  b.path([x+s,y-1,x+s*2,y-H+9,x+s,y-H],VEL[5]);
  for(let j=7;j<H-3;j+=6){
    const a=rn((H-j)*.21),d=(j%4===1?-1:1)*s;
    const z=x+s+d*a,v=y-H+j;
    b.path([x+s,v,z,v-4,z+d*3,v-4],VEL[3]);
    b.line(z-d,v-4,z,v-7,VEL[3]);
    b.line(z+d*2,v-3,z+d*2,v+(j%3),VEL[4]);
  }
}
function yardChartBell(b,x,y,j){
  const c=CHPAL,lit=(G.taken.bellCount||0)>j;
  for(const d of [-1,1]){
    const u=x+d*5;
    b.rect(u-1,y-22,2,23,TUSH);b.rect(u,y-20,1,20,c.n);
    b.path([u,y-14,x+d*2,y-20],TUSH,2);
    b.path([u,y-8,u+d*2,y],TUSH);
  }
  const top=y-34;
  chShape(b,[x-9,y-21,x,top,x+9,y-21],c.d);
  for(const d of [-1,1])b.path([x,top,x+8*d,y-22,x+10*d,y-23],TUSH,2);
  b.line(x-6,y-23,x-1,top+3,c.S);
  b.rect(x-7,y-21,15,2,TUSH);b.rect(x-6,y-21,12,1,c.N);
  b.rect(x-1,y-19,2,5,TUSH);
  b.rect(x-1,y-7,2,3,TUSH);b.set(x,y-6,c.N);
  chShape(b,[x-3,y-7,x-2,y-11,x-2,y-15,x,y-17,x+2,y-15,x+2,y-11,x+3,y-7],lit?c.y:c.o);
  b.rect(x-3,y-8,7,1,lit?c.Y:c.y);
  b.rect(x-1,y-14,1,4,lit?c.w:c.y);
  if(lit)for(const d of [-1,1])b.line(x+d*2,y-7,x+3*d,y-5,c.y);
  b.line(x,y-32,x,y-37,TUSH);
  b.rect(x+1,y-37,5,3,c.r);b.rect(x+5,y-36,4,2,c.r);
  for(let i=0;i<=j;i++)b.rect(x+1+i*2,y-37,1,2,c.Y);
}
// Отдельный знак, чтобы шлем не заслонял три зарубки.
CHSIGN.yardCross=chSign([
  '...#####...','...#sSS#...','...#sSS#...','###########',
  '#sss#y#sss#','#sSSoooSSs#','#####y#####','..#sSSSS#..',
  '..#s###S#..','..#sSSSS#..','..#sSSSS#..','..#s###S#..',
  '..#s###S#..','..#sSSSS#..','..#sSSSS#..','..#s###S#..',
  '..#s###S#..','..#s###S#..','..#sSSSS#..','.#########.','.#########.'
]);
function yardChartArch(b,x,y,j){
  const c=CHPAL;
  for(let n=-8;n<=8;n++){
    const u=x+n;
    b.rect(u,y-21,1,21,Math.abs(n)===8?TUSH:(n+8)%5===0?c.s:c.S);
    if(Math.abs(n)>5)for(let k=4;k<=19;k+=5)b.set(u,y-k,c.d);
  }
  chShape(b,[x-10,y-21,x,y-30,x+10,y-21],c.d);
  b.path([x-9,y-21,x,y-29,x+9,y-21],c.S);
  b.ellipse(x,y-31,2,3,TUSH);b.ellipse(x,y-31,1,2,c.S);
  for(let i=0;i<=j;i++)b.rect(x-j+2*i,y-24,1,2,c.y);
  b.rect(x-7,y-21,15,2,c.s);b.rect(x-7,y-21,15,1,TUSH);
  chArch(b,x,y,12,18,TUSH);
  for(let a=-4;a<=4;a+=2){b.rect(x+a,y-4+(a&3?1:0),1,3,c.S);b.set(x+a,y-5+(a&3?1:0),c.Y);}
  b.rect(x-7,y-1,15,2,TUSH);b.rect(x-6,y-1,13,1,c.S);
}

function yardChartShip(b,x,y){
  const c=CHPAL,T=G.taken;
  for(const d of [-1,1]){
    chPillar(b,x+6*d,y,4,30);
    for(const u of [1,14,26])b.rect(x+d*6-3,y-u-1,6,2,TUSH);
  }
  if(!G.won.barrows)chMist(b,x,y,26);
  b.rect(x-9,y-32,19,6,TUSH);b.rect(x-8,y-31,17,4,c.s);
  b.rect(x-8,y-31,15,1,c.S);
  for(const u of [-6,0,6])b.rect(x+u-1,y-35,3,7,TUSH);
  for(let k=-13;k<=13;k++){
    const v=y-33-rn(4*(k/13)**4);
    b.rect(x+k,v-5,1,6,TUSH);b.rect(x+k,v-4,1,4,c.n);b.set(x+k,v-4,c.N);
  }
  for(const d of [-1,1]){
    b.path([x+d*12,y-37,x+d*14,y-43,x+d*16,y-42],TUSH,2);
    b.set(x+d*14,y-43,c.S);
  }
  for(const [i,d] of [-7,0,7].entries()){
    const k=x+d,v=y-37-(d!==0),lit=(T.bellCount||0)>i;
    b.ellipse(k,v,3,3,TUSH);b.ellipse(k,v,2,2,lit?c.y:c.b);
    b.set(k,v,lit?c.Y:c.d);
  }
  b.line(x-6,y-11,x-6,y-6,TUSH);
  b.ellipse(x-6,y-6,2,2,TUSH);b.ellipse(x-6,y-6,1,1,T.yardFare?c.Y:c.o);
}
// Ряды крестов не заходят на огни. Из-за уступа видны те же
// часовни, что стоят за дорогой. Ветер дует в сторону ладьи.
function yardChart(){
  const {M:m,lists:t}=YARD_SHEET,c=CHPAL,T=G.taken,b=new Buf(m.w,m.h);
  const X=x=>rn(chX(m,x)),Y=h=>rn(m.y-h/m.k);
  const profile=chGround(b,m,{stone:x=>x>5060}),floor=x=>profile[X(x)];
  for(const [x,h] of [[267,29],[324,25],[509,44],[1129,46],[1263,24],[2126,29],[2230,39],[2580,38],[2812,43],[2968,24],[3680,41],[3781,26],[3867,30],[4358,26],[4413,42],[4680,28],[5342,22],[5691,29]])
    yardPine(b,X(x),floor(x),h,x);
  for(const a of [650,2340]){
    const x=X(a),y=floor(a);
    b.rect(x-8,y-22,17,22,VEL[4]);b.rect(x-7,y-21,13,21,VEL[5]);
    chShape(b,[x-10,y-22,x,y-29,x+10,y-22],VEL[4],VEL[3]);
    chArch(b,x,y,7,13,VEL[3]);b.rect(x,y-33,1,4,VEL[3]);
  }
  // Разрыв в досках у могилы. Её оставили открытой для переправы.
  for(const [a,z] of [[351,492],[550,745],[1130,1293],[2098,2240],[2432,2740],[2760,2855],[3495,3610],[3729,3890],[4291,4518],[4666,4760],[5259,5337],[5699,5760]]){
    const u=X(a),v=X(z);
    for(let i=u;i<=v;i++)for(const h of [3,6])b.set(i,profile[i]-h,c.d);
    for(let i=u;i<=v;i+=4){
      const h=7+(i*19%5);
      b.rect(i,profile[i]-h,1,h+1,TUSH);b.rect(i-1,profile[i]-h+1,3,1,TUSH);
      b.set(i,profile[i]-h+1,c.S);
    }
  }
  for(const a of [134,333,482,1188,2178,2500,2700,2912,3520,3656,3818,4267,5190,5354,5684]){
    const x=X(a),y=floor(a),h=10+(a%9);
    if([134,2912,3656,5190,5684].includes(a)){
      b.rect(x-3,y-14,6,15,TUSH);b.rect(x-2,y-13,4,13,c.s);
      b.rect(x-3,y-5,6,2,c.d);b.rect(x-2,y-12,1,4,c.S);
      chAt(b,CHSIGN.skull,x,y-10);
    }else if(a%2===0){
      b.rect(x-1,y-h,3,h+1,TUSH);b.rect(x-4,y-h+3,9,3,TUSH);
      b.rect(x,y-h+1,1,h-1,c.N);b.rect(x-3,y-h+4,7,1,c.N);
    }else{
      chShape(b,[x-2,y,x-2,y-h+1,x,y-h-1,x+2,y-h,x+3,y],c.s);
      b.line(x-1,y-h+1,x-1,y-1,c.S);
    }
  }
  for(const [j,a] of YARD_GATES.entries())yardChartArch(b,X(a),floor(a),j);
  for(const [j,a] of YARD_BELLS.entries())yardChartBell(b,X(a),floor(a),j);
  for(const l of t.LEDGES){
    if(l.off&&LAND.id==='barrows')continue;
    const a=X(l.x0),z=X(l.x1),v=Y(l.h),mid=(a+z)>>1;
    for(const u of [a+1,z-1]){
      b.line(u,profile[u],mid,v+2,TUSH2);
      b.rect(u-1,v,2,profile[u]-v+1,TUSH);b.rect(u,v+1,1,profile[u]-v,c.n);
    }
    const ladder=t.LADDERS.find(q=>q.deck===l.id);
    if(ladder)chLadder(b,X(ladder.x),v+1,Y(ladder.h0)+1);
    b.rect(a-1,v,z-a+3,3,TUSH);b.rect(a,v+1,z-a+1,1,c.N);
  }
  if(!T['house-yorunn'])chAt(b,CHSIGN.weeper,X(1064),floor(1064));
  const x=X(graveyard.things.PASS.mid);
  yardChartShip(b,x,floor(graveyard.things.PASS.mid));
  const w=X(5537),y=m.y;
  if(!G.won.barrows){
    // Ладья из рёбер, весло и капюшон Мертвовода.
    const rib=TUSH;
    for(let j=-15;j<=15;j+=5){
      const u=w+j;
      b.path([u,y-4,u-1,y-11,u+1,y-14],rib,3);
      b.path([u,y-4,u-1,y-11,u+1,y-14],c.S);
    }
    chShape(b,[w-7,y-10,w-4,y-25,w+1,y-30,w+6,y-25,w+8,y-10],c.d);
    chAt(b,CHSIGN.skull,w+1,y-20);
    b.path([w+12,y-28,w-10,y-6],rib,3);b.path([w+12,y-28,w-10,y-6],c.S);
    chShip(b,w,y-1,35,{sail:0});
  }else{
    b.path([w-13,y,w+13,y-8],TUSH,2);
    b.path([w+7,y-6,w+13,y-9],c.s,3);
    chAt(b,CHSIGN.raven,w-7,y-1);
  }
  // Выше дороги только месяц и стая. Ни одна точка пути
  // не спрятана среди полупрозрачных штрихов неба.
  const a=X(2700),v=40;
  for(let k=-15;k<=15;k++){
    const h=rn(Math.sqrt(225-k*k));
    for(let n=-h;n<=h;n++){
      if((k-6)**2+(n+4)**2<205)continue;
      b.set(a+k,v+n,Math.abs(n)===h?VEL[4]:c.p);
    }
  }
  for(const [u,z] of [[a-48,43],[a-38,33],[a-29,42],[a+22,27],[a+35,35],[a+39,24],[a+60,46]]){
    b.path([u-4,z-1,u-2,z-1,u,z+1,u+2,z-2,u+4,z-2],VEL[3]);
  }
  for(const [u,z] of [[a-37,48],[a+10,45],[a+42,33],[a-16,26]]){
    b.rect(u,z,12,1,VEL[5]);b.rect(u+6,z-2,14,1,VEL[5]);
  }
  return b;
}
Object.assign(YARD_SHEET,{art:yardChart,tap:yardBoard,end:5537,up:35});
