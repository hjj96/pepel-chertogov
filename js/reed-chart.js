'use strict';
/* Дорога внизу — ходишь по ней. Маленький след на воде выше кромки
   появляется лишь после того, как сам пустишь детскую ладью. */
function chMoss(){
  const M=CHLAND.delta.M,B=new Buf(M.w,M.h),T=G.taken,P=CHPAL,R=rng(584);
  const X=x=>rn(chX(M,x)),Y=h=>rn(M.y-h/M.k),G0=x=>Y(chLow(M,x)),sea=x=>x>864&&x<3525;
  chGround(B,M,{gap:sea});
  for(let x=28;x<848;x+=R.int(29,83))chFir(B,X(x),G0(x),R.int(19,46),R.int(0,2));
  for(const [x,w,h] of [[144,7,56],[271,5,50],[471,8,66],[604,5,53]])chTrunk(B,X(x),G0(x),w,h,0);
  for(const [a,z] of [[297,424],[555,661]]){
    const l=X(a),r=X(z);
    for(let i=0;i<5;i++){
      const n=rn(lerp(l,r,i/5)),y=rn(lerp(G0(a),G0(z),i/5));B.rect(n,y,4,2,P.s);
      B.line(n,y,n+3,y,TUSH);B.line(n,y-6,n,y,TUSH);
    }
    B.line(l,G0(a)-6,r,G0(z)-6,TUSH);
  }
  B.rect(X(450),Y(83),13,7,P.n);B.rect(X(450),Y(83),13,2,P.G);
  for(const [x,h] of [[1060,36],[1364,24],[1475,17],[2094,36],[2175,51],[2682,48],[2789,39],[2960,66],[3041,41],[3100,39],[3203,62],[3277,25],[3497,39]])chDead(B,X(x),M.y,h);
  for(const x of [3556,3606,3644])chFir(B,X(x),G0(x),R.int(41,58),R.int(0,2));
  for(let i=X(860);i<=X(3525);i++){
    for(let j=0;j<16;j++){
      if(j>=12&&hash2(i>>1,j,51)<(j-12)/4)continue;
      B.set(i,M.y+j,j===0?TUSH:j<=2?P.c:hash2(i>>2,j,81)>.74?P.c:mix(P.b,TUSH,j*.014));
    }
  }
  for(const [a,z] of MOSS_ISLES){
    for(let i=X(a);i<=X(z);i++){
      const t=G0(i*M.s+M.x0),u=(i-X(a))/(X(z)-X(a));
      const d=Math.max(2,rn(Math.sin(Math.PI*u)*9));
      B.rect(i,t,1,d+2,(_,y)=>y===t||y>=t+d?TUSH:y===t+1?P.l:y===t+2?P.g:P.G);
    }
  }
  // Небольшие заводи с камышом.
  for(const x of [879,1055,1386,1480,1589,1879,2168,2619,2760,2978,3217,3446])chReeds(B,X(x),M.y,7,x);
  {
    const x=X(951),y=M.y;
    chStones(B,x,y,[-16,0,-15,-24,-10,-37,2,-42,10,-31,13,0]);chIdol(B,x,y-1,8,21,0,1,T.mossFace);
    for(let i=-6;i<7;i++){
      if(T.mossFace&&Math.abs(i)<4)continue;
      B.rect(x+i,y-35,1,34,i%3===0?P.b:i%4===0?P.w:P.c);
    }
    B.rect(x-8,y-36,15,2,P.G);for(const d of [-6,-4,4,6])B.rect(x+d,y-3,3,2,P.w);
  }
  for(const q of MOSS_WALKS)chGat(B,X(q.x0),X(q.x1),Y(q.h),Y(q.h1??q.h));
  function gable(x,y,w,h,top){
    B.rect(x-w,y-h,w*2+1,h,P.N);B.rect(x-w,y-h,w*2,2,P.n);
    for(let i=3;i<h;i+=3)B.rect(x-w,y-i,w*2+1,1,P.n);
    B.rect(x-1,y-7,4,7,TUSH);B.rect(x-5,y-7,3,3,P.y);
    B.path([x-w,y,x-w,y-h,x+w,y-h,x+w,y],TUSH,1);
    chShape(B,[x-w-3,y-h+2,x+1,y-h-10,x+w+3,y-h+2],top);
    for(let j=0;j<9;j++)B.line(x-w-2+j,y-h+2-j,x+w+2-j,y-h+2-j,j%2?P.G:top);
    B.line(x-2,y-h-12,x+3,y-h-7,TUSH);B.line(x+3,y-h-12,x-2,y-h-7,TUSH);
  }
  const up=X(1208),down=Y(76);
  B.rect(X(1147),down,19,19,P.n);
  for(let i=2;i<18;i+=3)B.rect(X(1147),down+i,19,1,P.N);
  B.rect(up-4,down+7,4,8,TUSH);B.rect(up+4,down+6,4,3,P.Y);
  B.rect(X(1100),down,29,3,TUSH);B.rect(X(1100),down+1,29,1,P.N);
  for(const x of [1147,1308,1339])B.rect(X(x),down,1,18,TUSH);
  gable(up,down,7,14,P.N);
  gable(X(1668),Y(24),8,16,P.g);B.path([X(1690),Y(130),X(1686),Y(143),X(1722),Y(160)],TUSH2,2);
  chShip(B,X(1921),Y(12),30);chShip(B,X(3450),Y(7),15,{sail:0});
  for(const [i,q] of MOSS_SHIELDS.entries()){
    const x=X(q.tree),a=X(q.x),y=Y(q.h),v=Y(q.hook);
    chTrunk(B,x,M.y,6,[58,77,69][i],0);
    B.path([x,v+12,a,v,a-5,v-8],TUSH,3);B.line(a,v,a,y,TUSH);
    chCrown(B,a-4,v-8,6,['G','g','l'],77+i);
    B.ellipse(a,y,5,5,TUSH);B.ellipse(a,y,4,4,[P.o,P.b,P.g][i]);B.ellipse(a,y,1.5,1.5,T.mossSpan?P.Y:P.d);
  }
  for(const l of LANDS.delta.tables.LEDGES.slice(2,6)){
    B.rect(X(l.x0),Y(l.h),X(l.x1)-X(l.x0)+1,3,TUSH);B.rect(X(l.x0),Y(l.h)+1,X(l.x1)-X(l.x0)+1,1,P.n);
  }
  for(const a of LANDS.delta.tables.LADDERS)chLadder(B,X(a.x),Y(a.h1),Y(a.h0));
  for(const [a,z] of MOSS_MARKS)B.rect(X(a),Y(3),X(z)-X(a),4,(x,y)=>P[(x+2*y)%4?'l':'G']);
  if(T.mossSpan)chGat(B,X(2692),X(3000),Y(9),Y(10));
  if(T['tale-delta']){
    const a=X(REED_FARE[0]),z=X(REED_FARE[1]);
    for(let x=a;x<=z;x+=5){
      const u=(x-a)/(z-a);B.rect(x,M.y+8+rn(Math.sin(u*3.14)*4),3,1,TUSH);
    }
    for(const x of [a,z])B.rect(x-1,M.y+7,3,3,P.y);
  }
  for(let i=0;i<4;i++){
    const x=156+i*14,y=34+rn(Math.sin(i*2.7)*3);
    B.path([x,y,x+3,y-1,x+5,y+2,x+7,y-1,x+10,y-1],TUSH,1);
  }
  return B;
}
function mossNotes(){
  const t=G.taken;
  const a=[[955,0,t.mossFace?'Сытый хранитель':t.mossFish?'Отнести рыбу за водопад':'Последний водопад',t.mossFace?'tale':null,32],
    [1186,18,'Дом рыбака · костяная чайка'],[1280,76,'Сундук на сушильне'],
    [1592,24,refugeHere('helga')?'Сруб травницы':'Хельга · травы'],
    [2050,16,refugeHere('ferrier')?'Пристань':'Паромщик · водные пути'],
    [2620,86,'Сундук на дереве']];
  for(const q of MOSS_SHIELDS)a.push([q.x,q.base,'Щит · '+q.name+(t.mossSpan?' · гать поднята':'')]);
  for(const [i,[x,h]] of MOSS_WICKS.entries())if(!(i===0&&t.mossSpan))a.push([x,h,'Ложный огонь · трясина',t['snuff'+i]?'false':null,6]);
  if(t['tale-delta'])for(const [i,x] of REED_FARE.entries())a.push([x,i?15:12,i?'Паром к деревне':'Паром к последнему очагу']);
  return a;
}
Object.assign(CHLAND.delta,{art:chMoss,notes:mossNotes});
CHLAND.delta.M.y=106;
