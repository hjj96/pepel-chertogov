'use strict';
/* Гавань на листе. Домики имеют тот же пролёт, что и на улице.
   Развалившиеся кровли помечены зарубками, швартов исчезает с мачтой. */
function saltGone(i){
  return LAND.id==='holm2'&&!ledge('holm2-deck'+i);
}
function chSalt(){
  const M=CHLAND.holm2.M,T=G.taken,P=CHPAL,b=new Buf(M.w,M.h);
  const X=x=>rn(chX(M,x)),Y=h=>rn(M.y-h/M.k),G0=x=>Y(chLow(M,x));
  chGround(b,M,{gap:x=>x<247||x>1518&&x<2056});
  b.map(c=>c===P.g||c===P.l?P.S:c===P.G?P.s:c);
  const sunX=67;
  for(const [w,c] of [[15,TUSH],[14,P.R],[11,P.o],[7,P.y]])b.ellipse(sunX,43,w,w,c);
  for(const [a,y,z] of [[47,37,62],[62,35,86],[49,47,78],[65,51,95],[68,54,102]]){
    b.line(a,y,z,y,P.n);b.line(a,y+1,z,y+1,TUSH2);
  }
  for(const [a,z] of [[0,248],[1518,2056]]){
    const l=X(a),r=X(z),y=G0(a);
    for(let i=l-3;i<=r+2;i++)for(let j=0;j<=14;j++){
      if(j>6&&hash2(i,j,7)<(j-6)/9)continue;
      b.set(i,M.y+j,j===0||((i-j*3)%17<8&&(j&1))?P.c:P.b);
    }
    for(let i=l+3;i<r;i+=7){
      b.rect(i,y,3,11,TUSH);b.rect(i+1,y,1,10,P.n);
    }
    b.rect(l,y-2,r-l+1,4,TUSH);b.rect(l,y-1,r-l+1,2,P.n);
  }
  chShip(b,X(109),M.y+6,21,{sail:0,tilt:-7});
  for(const [i,x] of [271,382,661,933,1250,1490,2090].entries()){
    const u=X(x),y=G0(x),t=y-(i%2?34:47);
    b.path([u,y,u+1,t+19,u-2,t+6,u-2,t],TUSH,3);
    b.path([u+1,y,u+2,t+21,u-1,t+6,u-1,t],P.n,1);
    b.path([u,t+23,u+5,t+19,u+7,t+9,u+11,t+7],TUSH,1);
    b.path([u,t+19,u-6,t+13,u-9,t+13],TUSH,1);
  }
  for(const [x,y] of [[96,26],[105,23],[152,41],[319,35],[356,32],[385,45],[413,63]])
    b.path([x-3,y-2,x,y,x+3,y-2],TUSH,1);
  chAt(b,CHSIGN.raven,X(382),G0(382)-34);
  for(const [j,l] of LANDS.holm2.tables.LEDGES.entries()){
    const a=X(l.x0),z=X(l.x1),g0=G0(l.x0),y=Y(l.h),v=rn((a+z)/2);
    if(!j||j===5){
      const f=(!j?X(475):a),d=rn((f+z)/2);
      chHut(b,f,z-3,g0,g0-y-7,{door:d-4,win:[[d+2,'y']]});
      chRoof(b,f,z-3,y+8,y);b.rect(a,y,z-a+1,2,TUSH);
      b.rect(d+2,y-6,4,8,TUSH);b.rect(d+3,y-5,2,6,P.N);
      chSmoke(b,d+4,y-8,6,468+j,-1);
      if(!j){
        b.line(a+2,y,a+2,g0,TUSH,2);b.line(a+2,y+10,f,y+1,TUSH);
        saltDie(b,d+7,y+16,5,3);
      }else{
        const x=X(SALT_BELL);
        b.path([x-3,y,x-3,y-13,x+3,y-13,x+3,y],TUSH);
        b.line(x-4,y-13,x+4,y-13,TUSH,2);
        b.line(x,y-13,x,y-10,TUSH);
        b.rect(x-1,y-10,3,4,P.y);b.rect(x-2,y-7,5,1,TUSH);b.set(x,y-6,P.o);
      }
    }else if(!saltGone(j)){
      for(const [u,dir] of [[a,1],[z,-1]]){
        b.rect(u-1,y,3,g0-y,TUSH);b.rect(u,y,1,g0-y,P.n);
        b.line(u,y+15,u+dir*6,y+6,TUSH,2);
        b.line(u+dir,y+14,u+dir*6,y+5,P.n);
      }
      b.rect(a-1,y,z-a+3,j===4?4:8,TUSH);
      b.rect(a-1,y+1,z-a+3,2,P.n);
      if(j!==4){
        for(let x=a;x<=z;x++)for(let k=3;k<7;k++)
          b.set(x,y+k,(x+k)%4?P.d:P.n);
        b.path([v-2,y+7,v+1,y+4,v-1,y+2,v+2,y],P.R);
        chFlame(b,j===1?z-3:a+2,y+5,6);
      }
    }else{
      b.rect(a-1,g0-3,3,3,P.n);b.rect(z-1,g0-4,3,4,P.n);
      chAt(b,CHSIGN.ash,v,g0);
    }
  }
  for(const l of LANDS.holm2.tables.LADDERS)chLadder(b,X(l.x),Y(l.h1),Y(l.h0));
  chSmoke(b,X(927),Y(48),7,492);chFlame(b,X(928),G0(928),7);
  const j=X(1554),e=Y(81);
  b.path([j,Y(10),j,e,j+9,e],TUSH,2);
  b.line(j+7,e,j+7,e+8,TUSH);
  b.path([j+7,e+8,j+4,e+11,j+7,e+14,j+10,e+11,j+7,e+8],TUSH);
  chShip(b,X(1870),M.y+7,51,{sail:+!T.saltRopes,tilt:1});
  if(!T.saltRopes)b.line(X(1870),M.y-16,X(SALT_PIN),G0(SALT_PIN),TUSH);
  if(!T.drowned){
    const x=X(1835),y=63;
    b.ellipse(x,y-9,3,3,TUSH);b.ellipse(x,y-9,2,2,P.s);
    b.line(x,y-8,x,y+11,TUSH,3);b.line(x-5,y-3,x+5,y-3,TUSH,3);
    b.path([x-8,y+3,x-5,y+9,x,y+11,x+6,y+8,x+8,y+3],TUSH,3);
    b.path([x-8,y+3,x-5,y+8,x,y+10,x+6,y+7,x+8,y+3],P.s,1);
  }
  chHut(b,X(2112),X(2188),G0(2141),29,{door:X(2141)});
  b.rect(X(2100),Y(127),17,4,TUSH);b.line(X(2100),Y(127),X(2190),Y(127),P.S);
  for(let i=0;i<110;i++){
    const x=rn(22+hash2(i,1,29)*390),y=rn(22+hash2(i,2,27)*76);
    if(!b.get(x,y))b.set(x,y,i%3?P.S:P.p);
  }
  return b;
}
function saltNotes(){
  const t=G.taken;
  return [[342,0,'Дождевая бочка · вода гасит зольников'],
    [550,0,refugeHere('dice')?'Дом Гуннаров · хозяева во Дворе углей':'Гуннары · кости на угли и еду'],
    [717,saltGone(1)?0:104,saltGone(1)?'Сундук в золе':'Сундук на кровле'],
    [873,saltGone(2)?0:116,saltGone(2)?'Рухнувшая солеварня':'Солеварня · прогоревшие стропила'],
    [1010,saltGone(3)?0:99,saltGone(3)?'Остов дома':'Крыша факельщика'],
    [1379,0,'Астрид · '+(t.saltWidow?'понесла вёсла к броду':'рыбацкий сарай')],
    [SALT_BELL,87,'Рында · '+(t.saltHome?'дома':t.drowned?'один удар к возвращению':'два удара к отплытию')],
    [1871,0,t.drowned?'Кормчий нашёл покой':'Утопленник с якорем'],
    [SALT_PIN,0,t.saltRopes?'Сломанная мачта':'Просмолённая снасть · рубится у сваи']];
}
Object.assign(CHLAND.holm2,{art:chSalt,notes:saltNotes});
CHLAND.holm2.M.y=109;
CHLAND.holm2.chests['holm2-chest0']=30;
