'use strict';
/* Медный круг. Деревянные трибуны поставлены на склоне над лугом.
   Из ложи видны обе калитки, из погреба слышны удары по доскам. */
const COPPER={
  horn:219, stops:[274,951], doors:[345,880], centre:612, wreath:783,
  hatch:1030, lo:420, hi:1068, depth:144, bell:605, elder:731, plaque:480,
  lamps:[592,759,933], walls:[431,618,816,967,1058], shields:[[659,1],[690,3],[790,11]],
  wood:ramp('#130f10 #231719 #342024 #442c27 #57382c #745039 #9d6940 #cd9153'),
  ox:ramp('#1e1011 #3e1f19 #65351d #965329 #b8743b #d9964d #efbf70 #ffe6a0'),
  red:ramp('#1a1016 #391821 #552027 #742326 #9b3024 #bb4f29 #ea8845 #ffc074'),
  iron:ramp('#0e0e15 #1b1821 #292732 #3e3a40 #595252 #796d62 #af9a78 #e4c691'),
  mist:ramp('#271d2d #332337 #452c3a #55373e #70443f #895046 #a7624a #bb785a')
};
function cupSky(){
  const p=ramp('#171b30 #242038 #3c2b43 #643645 #984849 #cb6643 #f68745 #efae5c #f8c56f');
  return skyArt(620,480,p,7501,{cover:.56,cloud:ramp('#372037 #54253a #73343d #aa5246')}).canvas();
}
function cupSun(){
  const b=new Buf(146,102),m=73,n=51,r=27;
  const a=ramp('#ffad45 #ffce63 #ffe899 #fff0ae #ffffce');
  b.ellipse(m,n,r,r,(x,y)=>tn(a,3.8-(y-n+r)*.066));
  // Чуть розового дыма от верхних костров.
  for(const [dy,w] of [[-8,20],[5,26],[14,20],[18,30],[21,47]]){
    const c=dy>0?'#e26f3b':'#da7346';
    const u=m+(dy%3?-w:5);
    b.rect(u,n+dy,w+4,1,hex(c));
    if(w>24)b.rect(u+10,n+dy-1,w-8,1,a[0]);
  }
  return b.canvas();
}
function cupHill(){
  const q=COPPER.mist,Y=288,w=824;
  const a=alps(w,381,Y,{seed:7511,lo:75,amp:84,n:8,steep:.95,haze:hex('#d67e55'),hazeK:.77,
    ramp:ramp('#743c4b #8f4e4e #ac624e #bd714d #d38855 #e9af71'),
    snow:ramp('#ab6053 #c27657 #e59b69')});
  const R=rng(7512);
  for(let i=0;i<w;i++){
    const v=rn(Y-65-22*vnoise(i/95,2,21)+5*Math.sin(i/50)+R.range(-1,1));
    a.rect(i,v,1,381-v,q[4]);
    if(R()<.31)talePine(a,i,v+4,R.int(7,23),q[R.int(4,5)]);
  }
  // Сосны на склоне замыкают чашу по краям. Между вершинами
  // оставляем седловину для солнца, когда игрок выходит к гонгу.
  for(const [x0,d,len] of [[-12,1,196],[554,-1,208]]){
    for(let i=0;i<len;i++){
      const t=1-i/len,x=x0+i*d,y=Y-80-rn(45*t+12*vnoise(x/43,13,16));
      a.rect(x,y,1,Y-y,q[3]);
      if(R()<.27)talePine(a,x,y+3,rn(10+t*R.int(8,38)),q[3]);
    }
  }
  return a.canvas();
}
// Галереи дальнего яруса стоят на той же дуге, что и сиденья.
// Через пролёты виден лес. Солнце не закрываем сплошной крышей.
function cupCanopy(b,x,ridge){
  const c=COPPER.mist,Y=ridge(x)-31;
  for(const d of [-1,1]){
    const u=x+d*41;
    b.rect(u-2,Y,5,ridge(u)-Y+2,c[1]);b.rect(u+1,Y,1,ridge(u)-Y,c[4]);
    b.line(u,Y+14,u-d*14,Y,c[1],3);
    b.line(x,Y-12,u,Y-3,c[2],4);
    b.line(u,Y-4,u+d*9,Y-10,c[2],3);
  }
  b.poly([x-51,Y-7,x-24,Y-10,x,Y-16,x+24,Y-10,x+51,Y-7,x+44,Y,x-44,Y],c[2]);
  b.rect(x-48,Y-3,97,5,c[1]);b.rect(x-46,Y-3,93,1,c[4]);
  b.path([x-47,Y-7,x-20,Y-11,x,Y-16,x+20,Y-11,x+47,Y-7],c[6]);
  b.ellipse(x,Y-5,6,6,c[1]);b.ellipse(x,Y-5,4,4,c[4]);b.ellipse(x,Y-5,2,2,c[2]);
  for(const d of [-1,1]){
    const u=x+d*31;
    b.rect(u-3,Y+1,7,10,c[3]);b.rect(u-2,Y+2,1,9,c[5]);
    b.poly([u-3,Y+11,u+4,Y+11,u,Y+15],c[3]);
  }
}
function cupPinion(b,x,y,n,k){
  const c=COPPER.mist,dx=k%2?-1:1;
  b.line(x,y,x,y-n,c[1]);b.ellipse(x,y-n,1.8,1.8,c[7]);
  const X=j=>x+dx*j,T=y-n+4;
  b.poly([x,T,X(7),T+1,X(16),T-1,X(26),T+2,X(18),T+6,X(27),T+11,X(14),T+9,X(8),T+11,x,T+9],k%3?c[3]:c[4]);
  b.path([x,T,X(7),T+1,X(16),T-1,X(26),T+2],c[7]);
  b.path([X(6),T+2,X(9),T+5,X(6),T+8],c[6]);
}
function cupDale(){
  const w=942,Y=264,b=new Buf(w,Y+100),R=rng(7523),c=COPPER.mist;
  for(let x=0;x<w;x++){
    const y=Y-47-rn(24*vnoise(x/153,13,16));
    b.rect(x,y,1,Y-y+99,c[2]);
  }
  for(let x=0;x<w;x+=R.int(9,24)){
    const y=Y-45-rn(24*vnoise(x/153,13,16));
    if(x>365&&x<557||x>660&&x<730)continue;
    const h=R.int(16,31)+rn(vnoise(x/74,11,122)*29);
    for(let i=0;i<3;i++)talePine(b,x+i*4,y+3,h-R.int(0,20),c[3+i%2]);
  }
  const ridge=x=>Y-87-rn(19*Math.cos(x/142));
  // Силуэты над самой дальней жердью. Небольшие просветы видны
  // между группами, длинные булавы и копья убраны с линии боя.
  for(let x=0;x<w;x+=R.int(5,9)){
    const y=ridge(x),t=R.int(3,8),p=c[R.int(2,3)];
    if(R()<.19)continue;
    b.rect(x-2,y-t,5,t,p);b.ellipse(x,y-t-1,2.1,2.4,p);
    if(R()<.1)b.line(x+3,y,x+4,y-t-6,c[2]);
  }
  for(let x=0;x<w;x+=3){
    const y=ridge(x);
    b.rect(x,y,3,Y+85-y,c[2]);b.rect(x,y,3,1,c[4]);
    if(x%27===0)b.rect(x,y+3,4,43,c[1]);
  }
  for(const x of [156,508,750])cupCanopy(b,x,ridge);
  for(const [i,x] of [44,249,423,604,837].entries())cupPinion(b,x,ridge(x)+3,R.int(30,47),i);
  return b.canvas();
}
function cupFans(){
  const w=1040,b=new Buf(w,326),Y=234,Q=COPPER.mist,R=rng(7524);
  const crowd=[],top=x=>Y-69-rn(9*Math.cos((x-40)/114));
  // Зрители с двух ярусов поднимают кружки и щиты в разном темпе.
  for(const j of [0,1]){
    for(let i=0;i<w;i++){
      const v=top(i)+j*21;
      b.rect(i,v,1,Y-v+60,Q[j?1:2]);b.set(i,v,Q[5]);b.set(i,v+1,Q[3]);
      if(i%41<5)b.rect(i,v+2,1,46,Q[0]);
    }
    for(let i=0;i<w;){
      const x=i+=R.int(10,15)+(R()>.885?R.int(12,21):0),y=top(x)+j*21-1;
      const h=R.int(6,12),d=R()<.53?-1:1,cap=R.int(0,5),r=R.pick([
        ramp('#251a28 #352136 #523048 #7d443c'),ramp('#241a27 #292031 #383145 #54404a'),
        ramp('#251928 #332030 #552736 #783138'),ramp('#221928 #2d2437 #333346 #4a4350')]);
      b.poly([x-6,y+1,x-5,y-h+1,x-2,y-h-2,x+3,y-h-2,x+5,y-h+1,x+6,y+1],r[2]);
      b.line(x-5,y-1,x-5,y-h+3,r[1]);b.line(x+5,y-1,x+5,y-h+3,r[1]);
      b.line(x-3,y-h,x+1,y-h+6,r[1]);b.set(x+1,y-h+5,r[3]);
      b.ellipse(x,y-h-4,3.6,4.2,r[0]);
      b.rect(x+(d===-1?-3:0),y-h-5,3,4,Q[R.int(4,5)]);
      b.rect(x+(d===-1?-3:1),y-h-4,2,1,r[1]);
      if(cap<4){
        b.ellipse(x,y-h-6,3,2,cap===3?r[3]:Q[3]);
        b.rect(x-4,y-h-6,9,1,cap===2?r[1]:Q[4]);b.set(x-1,y-h-8,Q[5]);
        if(cap===1)b.rect(x,y-h-6,1,4,Q[4]);
      }else b.rect(x-3,y-h-7,6,2,r[1]);
      if(R()<.61)crowd.push({x,y:y-h+2,d,phase:R()*6.28,kind:R.int(0,4),tint:r});
      else if(R()<.37)b.rect(x+d*5,y-h-7,1,h+7,Q[4]);
    }
  }
  return {cv:b.canvas(),crowd};
}
function cupAudience(H,dx,dy){
  const {chant,mood}=northR().cup;
  for(const a of H.fans.crowd){
    const x=dx+a.x,d=a.d,y=dy+a.y;
    if(x< -15||x>V.w+15)continue;
    // Положение зрителя в ряду, а не на экране. Кисть идёт
    // по дуге, при опускании щита локоть сгибается.
    const k=Math.sin(chant+a.phase*4+a.x*.03);
    const up=1+7*mood+k*(2+mood);
    const u=x+d*rn(5+1.4*Math.sin(up*.24)),v=y-rn(up);
    const [ex,ey]=bones(x+d*3,y,u,v,6,6,d,3.8);
    northLine(x+d*3,y,ex,ey,'#291d2c',2);
    northLine(ex,ey,u,v,a.kind%2?'#492836':'#312738',2);
    northPixel(u-1,v-1,3,3,'#835140');
    if(a.kind===2){
      northPixel(u-2,v-4,4,5,'#4e3034');northPixel(u-2,v-4,4,1,'#a76c47');
    }else if(a.kind===1){
      // Между лицами щит виден с ребра.
      const r=rn(4-2*Math.sin(Math.max(0,up)*.28));
      northPixel(u-r+1,v-4,r*2-1,9,'#362337');northPixel(u-r,v-3,r*2+1,7,'#342b35');
      northPixel(u-r+2,v-2,r*2-3,5,'#65313a');northPixel(u-1,v-1,2,2,'#9b5942');
    }
  }
}
function cupFar(ex,eh,w,gy){
  const H=W.ring;
  // Если телефон вытянут вверх, небо продолжается тем же краем,
  // который в обычном кадре выше рамки.
  const ceiling=Math.ceil(gy-464+eh*.03);
  if(ceiling>0){
    const shift=(G.t*1.6+ex*.02)%620;
    for(let i=-shift;i<w;i+=620)g.drawImage(W.sky,0,0,620,1,farX(i),0,620,ceiling+1);
    for(let i=0;i<38;i++){
      const n=rn(hash2(i,7,5)*720-ex*.016),v=rn(hash2(i,3,6)*252+ceiling-178);
      if(v<ceiling+100)northPixel(n,v,1,1,i%3?'#5c5267':'#9d7874');
    }
  }
  const u=rn(w*.5+(405-ex)*.15),v=rn(gy-Math.min(148,gy*.72)+eh*.04);
  g.drawImage(H.sun,u-73,v-51);glowAt(g,u,v,94,'253,117,43',.49);
  const lay=(q,p,base)=>g.drawImage(q,farX(-ex*p),farY(gy-base+eh*p));
  lay(H.alps,.11,288);lay(H.dale,.4,264);
  const dx=rn(-ex*.67),dy=rn(gy-234+eh*.67);
  g.drawImage(H.fans.cv,dx,dy);cupAudience(H,dx,dy);
}
