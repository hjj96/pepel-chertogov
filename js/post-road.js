'use strict';
/* Дорога на дальних отрогах. Здесь нет площадок для ног.
   Внизу видны обветренная пристань и сосны, вверху — приводы
   одной канатной дороги. Трос и колёсико ходят по одной кривой. */
const POST_RANGE={
  l:1039,r:1397,y0:-271,y1:-286,sag:48,p:.678,base:395,
  timber:ramp('#20323a #253d42 #385052 #4c6057 #697762 #858868 #ac9f77 #dcca90'),
  pine:ramp('#18373d #214748 #335751 #456a5b #65866b #8b9b75 #aeae77 #cbc899'),
  slate:ramp('#183139 #223f46 #345158 #3b5f62 #507775 #739188 #a8ad84 #dcca90')
};
function swiftCordY(u){
  const a=POST_RANGE;
  return rn(lerp(a.y0,a.y1,u)+a.sag*4*u*(1-u));
}
function swiftForest(b,x,y,seed,trees){
  const p=POST_RANGE;
  for(const [i,[u,h]] of trees.entries()){
    const X=x+u,Y=y+rn(Math.abs(u)*.086)+3;
    fir(b,X,Y,h,seed+141*i,{r:p.pine,bark:p.timber,k:3+Number(i%2===1),soft:true,wide:.16+.03*(i%3)});
  }
}
function swiftWinch(b,x,y,d,n){
  const r=POST_RANGE.timber,k=POST_RANGE.slate;
  const X=x-19*d,A=y+37;
  // Две ноги лебёдки охватывают вал. К кровле привязана таль.
  b.rect(X-28,A-22,57,22,r[1]);
  for(let i=0;i<5;i++)joist(b,X-26,X+27,A-21+4*i,4,n+i,{r});
  for(const u of [-21,17]){
    b.rect(X+u-2,A-23,4,24,r[1]);b.rect(X+u,A-23,1,24,r[4]);
  }
  b.rect(X-7,A-18,14,18,k[0]);
  const light=X-16*d;
  b.rect(light-5,A-18,11,9,r[0]);b.rect(light-3,A-17,7,6,r[d>0?6:3]);
  b.rect(light,A-17,1,7,r[1]);b.rect(light-3,A-14,7,1,r[2]);
  b.poly([X-33,A-21,X-13,A-39,X+13,A-36,X+32,A-20],k[1]);
  b.poly([X-30,A-22,X-13,A-37,X+1,A-22],r[2]);
  for(let i=0;i<6;i++)b.line(X-12+i*4,A-38+rn(i/2),X+1+i*5,A-22,k[2+i%2]);
  b.path([X-33,A-21,X-13,A-39,X+14,A-36,X+32,A-20],r[5],2);
  b.line(X-33,A-21,X+32,A-20,r[1],3);
  joist(b,X-30,X+32,A,4,n+14,{r});
  brace(b,x-10*d,A,x,y,4,n+4,{r});
  brace(b,x+10*d,A,x,y,4,n+5,{r});
  b.ellipse(x,y,6,6,r[0]);b.ellipse(x,y,4,4,r[4]);b.ellipse(x,y,2,2,r[1]);
  b.set(x,y-1,r[6]);
  b.line(x,y+5,X,A-9,r[1]);
}
function swiftQuay(b,x,y,d,n){
  const r=POST_RANGE.timber;
  // Передняя часть понтона разобрана. Рейки заканчиваются на поперечине.
  const floor=y-2,u=x+d*37;
  brace(b,x-9*d,y+19,u,floor,4,n+2,{r});
  joist(b,Math.min(x-18*d,x+44*d),Math.max(x-18*d,x+44*d),floor,4,n,{r});
  for(const a of [-12,10,33]){
    b.rect(x+d*a-1,floor-11,3,14,r[1]);b.set(x+d*a,floor-11,r[5]);
  }
  b.line(x-12*d,y-11,x+33*d,y-11,r[2]);
  b.line(x-12*d,y-12,x+33*d,y-12,r[4]);
  const mast=x-5*d;
  brace(b,mast,y,mast,y-61,5,n+22,{r});
  brace(b,mast,y-27,x+d*31,y-51,3,n+23,{r});
  brace(b,x-12*d,y-44,x+d*44,y-54,4,n+24,{r});
  b.line(mast,y-60,x+d*43,y-54,r[2]);
  b.line(mast,y-60,x-33*d,y,r[2]);
  b.line(u+5*d,y-50,u+5*d,y-16,r[1]);b.ellipse(u+5*d,y-52,3,3,r[1]);
  b.set(u+5*d,y-53,r[6]);
  const v=u+5*d,Y=y-17;
  b.path([v,Y,v-2,Y+2,v,Y+4,v+3,Y+3,v+3,Y+1],r[0]);
  for(let a=0;a<3;a++){
    const X=x+11*d+a*5;
    b.rect(X-3,floor-6,5,6,r[2+a%2]);b.rect(X-3,floor-6,5,1,r[4]);
  }
}
function swiftRelay(){
  const p=POST_RANGE,b=new Buf(2180,p.base+132);
  const x=p.l,X=p.r,y=p.base+p.y0,Y=p.base+p.y1;
  function island(x,y,w,h,n,trees){
    swiftRift(b,x,y,w,h,n,{clear:true,p:p.slate});
    swiftForest(b,x,y,n+77,trees);
  }
  island(240,p.base-27,118,99,974,[[-40,51],[-30,77],[-19,55],[-10,38],[1,24]]);
  swiftQuay(b,271,p.base-24,1,365);
  island(1871,p.base-51,131,102,716,[[-49,34],[-36,66],[-21,38],[-12,51],[10,76],[19,42],[33,90],[48,38]]);
  island(x-41,y+36,138,84,301,[[-53,23],[-36,61],[-27,44],[-11,26]]);
  island(X+53,Y+36,151,108,447,[[5,27],[24,56],[39,78],[52,37]]);
  swiftWinch(b,x,y,1,223);
  swiftWinch(b,X,Y,-1,741);
  // Слабый блик остаётся только на скрученном вдвое участке.
  for(let i=0;i<=X-x;i++){
    const u=i/(X-x),v=p.base+swiftCordY(u);
    b.set(x+i,v,p.timber[1]);if(i%8===1)b.set(x+i,v+1,p.timber[5]);
  }
  const sea=hex('#9bb8a4'),air=hex('#90b1ae');
  b.map((c,x,y)=>mix(c,y>p.base-136?sea:air,.38+.34*smooth((y-p.base+(y>p.base-136?48:274))/96)));
  return b.canvas();
}
function swiftCourier(sent,mail){
  return sent?lerp(.052,.95,smooth(1-(mail||0)/4)):.052;
}
function swiftRelayLife(a,ex,eh,w,gy,t){
  const r=POST_RANGE,ox=rn(-ex*r.p),oy=gy+rn(eh*r.p);
  g.drawImage(a.relay,ox,oy-r.base);
  const s=northR();
  if(!s||oy+r.y0+r.sag<-25||ox+r.l>w+16||ox+r.r<-41)return;
  // В дальнем окошке отодвигают ставню, когда приходит короб.
  const sent=!!G.taken.skyInk;
  const u=swiftCourier(sent,s.mail);
  const light=ox+r.r+35,win=oy+r.y1+20;
  const raised=sent?rn(6*smooth(1-(s.mail||0)/.58)):0;
  if(raised>0){
    for(const dx of [-3,1])northPixel(light+dx,win+6-raised,3,raised,'#e1c383');
    if(raised>2)northPixel(light-3,win+3,7,1,'#6e7869');
  }
  const d=rn(lerp(r.l,r.r,u)),x=ox+d,y=oy+swiftCordY((d-r.l)/(r.r-r.l));
  const U=x+rn((s.mail?1.72:.63)*Math.sin(t*3));
  northPixel(x-2,y-2,5,4,'#405757');northPixel(x-1,y-1,3,2,'#acb491');
  northLine(x,y+1,U-5,y+7,'#435e5d');northLine(x,y+1,U+5,y+7,'#435e5d');
  northPixel(U-5,y+7,11,7,'#405859');northPixel(U-4,y+8,9,5,'#768879');
  northPixel(U-5,y+7,11,1,'#9b9e81');northPixel(U-1,y+8,2,5,'#4f6c68');
  if(sent)northPixel(U-1,y+9,3,2,'#f1d996');
  if(G.taken.skyAnswer){
    northPixel(U-2,y+4,4,3,'#294648');northPixel(U-3,y+3,2,2,'#355257');
    northPixel(U-5,y+4,2,1,'#d7c58c');northLine(U+2,y+6,U+4,y+5,'#455e5b');
  }
}
