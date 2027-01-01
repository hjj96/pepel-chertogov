'use strict';
/* Дежурная застава на северной скале. Мокрые скобы на мачтах и
   медные башмаки у свай отражают синеву за мгновение до разряда. */
function squallBand(b,x,v,w,r=STORM.bronze){
  const u=x-(w>>1);
  b.rect(u-1,v-1,w+2,6,r[0]);
  for(let i=0;i<w;i++){
    const a=rn(5.5-(i/w-.36)**2*13);
    b.rect(u+i,v,1,3,r[clamp(a,1,5)]);b.set(u+i,v,r[clamp(a+1,2,7)]);
  }
  for(const d of [-1,1]){
    const a=x+d*(rn(w*.35)-1);b.rect(a,v+1,2,2,r[1]);b.set(a,v+1,r[6]);
  }
}
function squallWire(b,x,y,u,v,sag,w=1,r=STORM.bronze){
  // Шаг по дуге, включая обе заделки. Даже у почти вертикального
  // обломка соседние куски должны касаться друг друга в растре.
  const at=t=>[rn(lerp(x,u,t)),rn(lerp(y,v,t)+t*(1-t)*4*sag)];
  const n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)+4*Math.abs(sag)));
  for(let i=0;i<=n;i++){
    const [X,Y]=at(i/n);
    b.rect(X,Y,1,w+1,r[0]);b.set(X,Y,r[i%7===0?5:3]);
    if(w>1&&i%5===1)b.rect(X,Y+1,2,2,r[2]);
  }
  return at;
}
function squallFoot(b,x,base,top,w,s){
  const r=STORM.bark;
  stanchion(b,x,base+2,top,w,s,{r});
  swiftStone(b,x-(w>>1)-3,base-7,w+5,9,s,STORM.stone);
  squallBand(b,x,base-12,w+3,STORM.copper);
  squallBand(b,x,top+6,w+3);
}
function squallEave(l,b,x0,x1,f,at){
  const r=STORM.bark,cap=STORM.slate,c=STORM.copper,m=rn((x0+x1)/2),len=x1-x0;
  const xA=x0+13,xB=x1-13,base=f-79,up=base-36;
  for(const x of [xA,xB]){
    const d=x===xA?1:-1;
    // Наружная опора отводит нагрузку за край навеса.
    // Нижние раскосы остаются с внешней стороны фонарей.
    const foot=x-d*14;
    brace(b,foot,at(foot),x,base+8,8,154+x,{r,k:-1});
    swiftStone(b,foot-8,at(foot)-8,17,11,x,STORM.stone);
    joist(b,Math.min(x,foot)-5,Math.max(x,foot)+6,at(x)-14,6,716+x,{r:c});
    squallFoot(b,x,at(x),base+1,11,648+x);
    brace(b,x,base+37,x+d*24,base+6,7,773+x,{r});
    swiftRivet(b,x,base+36);
  }
  for(let x=x0;x<x1;x+=17)brace(b,x,base,x+6,up+3,4,451+x,{r});
  b.rect(x0+10,up+1,len-19,7,r[2]); // подбой под провисшей дранкой
  plankRoof(b,x=>x,{x0,x1,top:x=>up+Math.sin((x-x0)/len*Math.PI)*5,low:x=>base+1,
    L0:k=>x0+11-k*18,L1:k=>x1-11+k*18,seed:280,r:cap});
  joist(b,x0-7,x1+7,base+2,8,66,{r});joist(b,x0+6,x1-5,up-1,4,7,{r:c});
  for(const [x,d] of [[x0+7,-1],[x1-7,1]]){
    brace(b,x-d*4,up+1,x+d*14,base+2,6,980+x,{r});
    swiftFinial(b,x-2*d,up+4,d,r,c);
    swiftRivet(b,x-2*d,up+4);swiftRivet(b,x,base+5);
  }
  // Крутой поперечный щипец. На крыше остаются места для
  // ворона слева и флюгера справа. Под жалюзи сушат лучины.
  const peak=m-11,top=up-25;
  for(let i=-54;i<=54;i++){
    const u=peak+i,v=top+Math.abs(i);
    const k=(i+55)%8;
    b.rect(u,v,1,base-v+3,r[k===0?1:k===1?4:k===7?2:3]);
    const shade=Math.abs(i)%9;
    b.rect(u,v-5,1,10,cap[shade===0?1:shade===1?6:4]);
  }
  for(const d of [-1,1]){
    const end=peak+64*d;
    brace(b,end,base-1,peak-d*10,top-12,9,404+d,{r:c});
    b.line(end,base-6,peak-d*10,top-17,c[6],2);
    brace(b,peak+d*44,base+1,peak+d*2,top+14,5,280+d,{r});
    // Подбалка целиком над цепями, под концами не торчат
    // обрезки стропил рядом с колпаками фонарей.
    joist(b,peak+d*54-9,peak+d*54+10,base,8,375+d,{r:c});
    swiftRivet(b,peak+d*54,base+4);
    swiftRivet(b,end,base-2);
  }
  b.ellipse(peak,top,6,6,r[0]);b.ellipse(peak,top,4,4,STORM.bronze[5]);
  swiftRivet(b,peak,top);
  b.rect(peak-16,base-34,33,32,r[1]);b.rect(peak-13,base-32,27,28,cap[0]);
  for(let j=0;j<5;j++)joist(b,peak-13,peak+14,base-31+j*6,4,765+j,{r:cap,k:-1});
  for(const d of [-1,1])stanchion(b,peak+15*d,base,base-34,5,d,{r:c});
  joist(b,peak-20,peak+21,base-36,5,832,{r});
  joist(b,peak-20,peak+21,base-5,7,872,{r});
  b.poly([peak+2,base-33,peak-9,base-15,peak-1,base-15,peak-5,base-4,peak+10,base-22,peak+3,base-22],STORM.bronze[4]);
  b.path([peak+2,base-33,peak-8,base-16,peak,base-16,peak-5,base-4],STORM.bronze[6]);
  for(const [x,d] of [[xA,1],[xB,-1]]){
    const u=x+d*33;
    // Отдельное ушко за пяткой каждого подкоса. Цепь уходит
    // отвесно вниз, колпак фонаря оставляет просвет до бруса.
    swiftLantern(l,b,u,base+(d>0?20:19),d>0?11:10);
    b.rect(u-1,base+7,3,5,c[1]);b.set(u,base+11,c[6]);
    swiftRivet(b,u,base+6);swiftRivet(b,x,base+6);
    squallBand(b,x,base+42,13,c);
    for(const k of [-1,1])b.line(x+3*k,base+46,x+3*k,at(x)-14,r[k<0?2:5]);
  }
  // За кровлей стоит поворотный медный петух.
  const X=m+33,Y=up-25,p=STORM.bronze;
  stanchion(b,X,up+2,Y,4,78,{r});squallBand(b,X,up-3,9);
  b.path([X-19,Y+3,X+14,Y+3,X+17,Y+1,X+15,Y+6,X+13,Y+3],p[0],3);
  b.line(X-19,Y+2,X+14,Y+2,p[5]);b.poly([X-20,Y-2,X-15,Y+2,X-20,Y+7],STORM.flag[5]);
  b.ellipse(X,Y+1,8,4,p[2]);b.ellipse(X-1,Y-1,6,3,p[5]);
  b.path([X+4,Y,X+6,Y-7,X+9,Y-9,X+12,Y-7],p[3],4);
  b.path([X+4,Y-2,X+6,Y-8,X+9,Y-9,X+12,Y-7],p[5],2);
  b.rect(X+7,Y-12,3,3,STORM.flag[5]);b.line(X+12,Y-8,X+16,Y-7,p[6]);
  for(let i=0;i<3;i++)b.path([X-4,Y,X-10,Y-8+i,X-15,Y-8+i*2,X-17,Y-5+i*3],p[5-i],2);
  b.set(X+9,Y-9,p[7]);
  // Штифт вынесен на боковой свес, под вводом медной жилы.
  joist(b,xB,x1+12,base+3,5,129,{r});
  stanchion(b,x1+8,base+18,base+2,5,714,{r});
  squallBand(b,x1+8,base+3,8,c);
  l.flags.push([x1+8,base+9-WORLD_UP,31,9,1,3]);
}
function squallRod(b,x,y,n){
  const br=STORM.bronze,r=STORM.slate,c=STORM.copper,h=STORM.high[n];
  const U=y-h,sz=n===1?10:8;
  const R=rng(618+n);
  for(const d of [-1,1]){
    const a=x+d*(n===1?18:14);
    brace(b,a,y-3,x,U+36,5,x+d,{r});
    swiftStone(b,a-6,y-6,13,9,248+d,r);
  }
  for(let j=0;j<3;j++){
    const w=17-3*j,yy=y-6-j*5;
    b.rect(x-w,yy,w*2+1,6,r[0]);
    b.rect(x-w+1,yy+1,w*2-1,3,r[j%2?3:4]);
    b.line(x-w+1,yy,x+w-1,yy,r[6]);
  }
  const Z=U+23;
  for(let i=-sz;i<=sz;i++){
    const k=i/sz,lit=rn(1.7+3.1*(1-(k+.32)**2));
    b.rect(x+i,Z,1,y-Z-13,r[clamp(lit,0,6)]);
  }
  for(let j=y-26;j>Z+7;j-=10){
    b.line(x-sz-1,j+3,x+sz,j-3,br[1],6);
    b.line(x-sz-1,j+2,x+sz,j-4,br[4],3);
    b.line(x-sz-1,j+1,x+rn(sz*.35),j-3,br[6]);
  }
  for(const v of [y-23,Z-4,Z+2])squallBand(b,x,v,sz*2+6,c);
  for(const d of [-1,1]){
    if(n===0||n===2&&d>0)continue;
    const X=x+d*(n%2?18:13);
    const curve=[x+d*6,Z-4,X,Z-15,X+d*2,U-4-(n===3?10:0)];
    b.path(curve,br[0],7);b.path(curve,br[3],5);b.path(curve,br[5],2);
    b.line(X+1,U-2,X+d*2,U-7-(n===3?10:0),br[6]);
    swiftRivet(b,x+d*7,Z-4);
  }
  // Наконечник и изолятор. Крупный молниеотвод раздвоен у основания.
  b.rect(x-2,U-14,5,34,r[1]);b.rect(x-1,U-16,2,33,r[6]);
  b.poly([x-4,U-9,x,U-22,x+4,U-9,x,U-3],br[4]);b.line(x,U-20,x-3,U-9,br[6]);
  for(const j of [9,16]){
    squallBand(b,x,U+j,n===2?10:13,c);
    b.line(x-5,U+j+1,x,U+j+1,c[6]);
  }
  b.ellipse(x,U+2,8,8,br[0]);b.ellipse(x,U+2,7,7,br[4]);
  b.ellipse(x,U+2,6,6,r[0]);b.ellipse(x,U+2,5,5,c[3]);
  b.ellipse(x-2,U,2,2,c[6]);
  if(n===0||n===2){
    b.line(x,y-38,x,y-19,br[3],4);rune9(b,x-1,y-36,n+3,c[7]);
  }
  // Верхний крюк свободен до заземления, нижняя скоба всегда на цоколе.
  for(const h of [35,4]){
    b.rect(x-13,y-h-2,9,5,c[0]);b.rect(x-12,y-h-2,7,2,br[3]);
    b.ellipse(x-11,y-h,3,3,br[5]);b.ellipse(x-11,y-h,2,2,r[1]);b.set(x-12,y-h-3,br[6]);
  }
  for(const d of [-1,1])for(let i=0;i<4;i++)b.set(x+d*R.int(7,15),y-6-i,br[R.int(2,5)]);
}
function squallPavil(l,b,at){
  const r=STORM.bark,d=STORM.slate,c=STORM.copper,o=STORM.bronze;
  const ledge=LEDGES[0],Y=WORLD_UP-ledge.h,A=ledge.x0,B=ledge.x1,X=STORM.perch;
  // Каждый башмак под настилом уходит в грунт на своей высоте.
  for(const x of [1138,1191,1232,1415]){
    squallFoot(b,x,at(x),Y+3,x===1232||x===1415?12:9,x);
  }
  // Перед лестницей оставляем проход. Между двумя следующими
  // сваями укосины сходятся в общем гнезде, без перекреста.
  for(const [x,u,h] of [[1138,1146,20],[1191,1172,27],[1191,1211,27],
                        [1232,1211,27],[1415,1386,32]]){
    brace(b,x,Y+h,u,Y+5,6,x+u,{r});
    swiftRivet(b,x,Y+h-1);
  }
  // За ларцом стена заходит за обе несущие стойки.
  boards(b,1238,1298,at(1239)+1,Y+4,176,{r,w:9,k:-1});
  squallFoot(b,1298,at(1298),Y+3,7,380);
  brace(b,1298,Y+30,1325,Y+5,6,808,{r});
  swiftRivet(b,1298,Y+30);
  joist(b,1235,1299,Y+34,5,215,{r});
  swiftRivet(b,1237,Y+36);swiftRivet(b,1298,Y+36);
  // Имя дежурной вырезано двумя группами по сторонам лампы.
  for(const [i,x] of [1245,1254,1281,1289].entries())rune9(b,x,Y+23,i,d[6]);
  swiftLantern(l,b,1269,Y+20,14);
  // Дальний край галереи опирается на вторую пару коротких раскосов.
  // Над бочкой они входят в гнездо перекрытия, оставляя ларец на виду.
  for(const [a,d] of [[1298,1],[1415,-1]]){
    const u=a+d*38;
    joist(b,Math.min(u,a),Math.max(u,a)+1,Y+10,5,a,{r,k:-1});
    brace(b,a,Y+44,u,Y+10,5,a+1,{r,k:-1});
    squallBand(b,a,Y+40,13,c);swiftRivet(b,u,Y+11);
  }
  // На проёме перила заканчиваются собственными стойками.
  for(const x of [A+8,1147,1169,1185,1233,1360,B-5]){
    // Под кабелем катушки ограда на один венец ниже.
    const edge=x===1147||x===1169||x===1233,top=Y-(x===1360?30:x===1185||x===1233?58:39);
    stanchion(b,x,Y+1,top,edge?4:6,x,{r});
    if(x!==B-5)squallBand(b,x,top-1,edge?6:9,c);
  }
  // Между стойками над ларём проходит балка выше шлема. Справа обе секции
  // упираются в корпус счётчика, ниже вращающегося обода.
  for(const [a,z,h] of [[A+8,1147,34],[A+8,1147,18],[1169,1185,34],[1185,1233,53],
    [1169,1185,18],[1333,1360,25],[1333,1360,14],
    [1360,STORM.bell-18,20],[STORM.bell+18,B-5,20]]){
    joist(b,a-1,z+2,Y-h,4,816,{r});
    for(const x of [a,z]){b.set(x,Y-h+1,o[6]);b.set(x,Y-h+2,r[1]);}
  }
  // Смотровую будку держат длинные сваи. Наверху сухо,
  // оконце смотрит на восточный узел, где катушку оборвало.
  boards(b,X-44,X+42,Y,Y-60,863,{r,k:-1});
  for(const s of [-1,1]){
    const a=X+s*45;
    stanchion(b,a,Y,Y-63,8,881+a,{r});
    squallBand(b,a,Y-7,10,c);squallBand(b,a,Y-54,10,c);
    const u=X+s*27;
    b.rect(u-8,Y-43,17,18,d[0]);b.rect(u-6,Y-41,13,14,o[4]);
    b.rect(u-5,Y-39,11,11,o[6]);b.rect(u,Y-40,1,14,r[2]);
    b.rect(u-6,Y-35,13,2,r[1]);joist(b,u-10,u+11,Y-26,3,a,{r});
    l.live.push({x:u,y:-STORM.loft-35,kind:'wick',r:36,color:'#fca453',a:.62});
  }
  b.rect(X-13,Y-42,27,42,r[0]);boards(b,X-11,X+12,Y,Y-40,51,{r:c,k:-1,w:6});
  for(const j of [32,12])squallBand(b,X,Y-j,24,r);
  swiftRivet(b,X+7,Y-20);
  // Над дальним скатом стоит дозорная башенка. Сквозь медную
  // решётку виден огонь. Справа открыт взлёт для почтового стрижа.
  const tower=X-35,lintel=Y-120;
  boards(b,tower-13,tower+14,Y-57,lintel,584,{r,w:5,k:-1});
  b.rect(tower-11,lintel+3,23,17,d[0]);
  for(let i=-1;i<=1;i++){
    const u=tower+7*i;
    b.rect(u-2,lintel+5,5,12,o[4]);b.rect(u-2,lintel+6,4,9,o[6]);
    b.rect(u-2,lintel+10,5,1,r[1]);
  }
  l.live.push({x:tower,y:lintel+10-WORLD_UP,kind:'wick',r:34,color:'#ffb346',a:.54});
  for(const e of [-1,1]){
    stanchion(b,tower+13*e,Y-59,lintel,5,381+e,{r:c});
    squallBand(b,tower+13*e,lintel+18,7);
    brace(b,tower+12*e,lintel+39,tower,lintel+22,4,280+e,{r});
  }
  joist(b,tower-17,tower+18,lintel+18,5,581,{r});
  for(let i=-21;i<=21;i++){
    const v=lintel-26+rn(Math.abs(i)*1.12);
    b.rect(tower+i,v,1,lintel-v,c[i%4===0?1:i<0?3:4]);
    b.set(tower+i,v,c[i<0?5:7]);
  }
  for(const e of [-1,1]){
    b.line(tower,lintel-26,tower+22*e,lintel-2,d[0],4);
    b.line(tower,lintel-27,tower+22*e,lintel-3,c[e<0?5:6],2);
  }
  b.line(tower,lintel-30,tower,lintel,r[2],3);
  b.line(tower+1,lintel-28,tower+1,lintel-4,o[5]);
  b.ellipse(tower,lintel-29,3,3,o[1]);swiftRivet(b,tower,lintel-29);
  joist(b,tower-22,tower+23,lintel-2,6,137,{r:c});
  for(const s of [-1,1]){
    brace(b,tower+14*s,lintel+11,tower+21*s,lintel+1,3,114+s,{r:c});
    swiftRivet(b,tower+14*s,lintel+1);
    swiftRivet(b,tower+14*s,lintel+20);
  }
  // Неплотные дощечки под коньком и латунный диск с розой ветров.
  const peak=Y-96;
  b.poly([X-51,Y-54,X,peak-2,X+51,Y-54],r[2]);
  for(let i=-45;i<46;i+=5){
    const y=peak+rn(Math.abs(i)*.78);
    b.rect(X+i,y,4,Y-54-y,r[3+Number(i>0)]);
  }
  // За часами два коротких ската с загнутыми медными
  // концами. Вода стекает к краям, в стороне от окон.
  for(const s of [-1,1]){
    const a=X+s*59;
    for(let i=0;i<60;i++){
      const v=peak+rn(i*.74)-12;
      b.rect(X+s*i,v,1,17,d[i%7===0?1:i%7===1?5:3]);
      b.rect(X+s*i,v,1,2,d[6]);
    }
    brace(b,X+s*5,peak+3,X+s*43,Y-56,5,620+s,{r});
    brace(b,X+s*45,Y-38,X+s*55,Y-55,5,624+s,{r});
    if(s<0){
      b.path([X-46,Y-61,X-57,Y-67,X-60,Y-76],c[1],6);
      b.path([X-46,Y-62,X-57,Y-68,X-60,Y-77],c[5],3);
      b.path([X-46,Y-63,X-57,Y-69,X-60,Y-78],c[7]);
    }
    swiftRivet(b,X+s*45,Y-39);
    brace(b,X-s*11,peak-9,a,Y-52,9,664+s,{r:c});
    b.line(X-s*11,peak-13,a,Y-56,d[7]);
    swiftRivet(b,X-s*10,peak-9);swiftRivet(b,a,Y-52);
  }
  for(const s of [-1,1]){
    const u=X+s*27;
    joist(b,u-10,u+11,Y-47,5,882+s,{r});
    for(const z of [-1,1]){
      stanchion(b,u+z*10,Y-24,Y-43,3,u+z,{r:c});
      squallBand(b,u+z*10,Y-30,4,c);
    }
    b.line(X+14*s,Y-42,X,Y-51,r[1],5);
    b.line(X+14*s,Y-42,X,Y-51,r[5],2);
  }
  joist(b,X-58,X+59,Y-57,7,631,{r});squallBand(b,X,Y-55,23);
  b.ellipse(X,Y-67,14,14,r[0]);b.ellipse(X,Y-67,12,12,o[4]);b.ellipse(X,Y-67,10,10,c[1]);
  for(let i=0;i<12;i++){
    const a=i/12*TAU;b.set(X+rn(8*Math.cos(a)),Y-67+rn(8*Math.sin(a)),o[6]);
  }
  joist(b,A,B+1,Y+3,7,93,{r});squallBand(b,X,Y+2,22,c);
  const K=rng(991);
  for(let x=A;x<=B;x++){
    b.rect(x,Y,1,4,r[x%17===2?2:4]);b.set(x,Y,r[K.int(5,7)]);
  }
  ladderIn(b,1158,at(1158),Y);
  for(const x of [1138,1146,1152,1164,1172,1191,1211,1232,1269,1298,1324,1386,1415])swiftRivet(b,x,Y+5);
  for(const x of [1152,1164])b.rect(x-1,Y-8,3,2,c[5]);
  // Латунные вводы зажимают провода снаружи, параллельно настилу.
  for(const h of [76,69])swiftRivet(b,1134,at(1138)-h);
  // Вращающаяся катушка на открытом конце галереи.
  const u=STORM.bell;
  stanchion(b,u,Y,Y-49,8,172,{r});
  squallBand(b,u,Y-46,11);squallBand(b,u,Y-9,11,c);
  for(const s of [-1,1]){
    brace(b,u+s*15,Y-1,u,Y-18,5,336+s,{r});
    b.rect(u+s*15-4,Y-3,9,4,c[1]);
    b.rect(u+s*15-3,Y-3,7,2,c[4]);
    swiftRivet(b,u+s*15,Y-2);
  }
  // Четыре окошка счётчика под колесом в одном медном коробе.
  joist(b,u-18,u+19,Y-23,10,224,{r:c});
  for(const s of [-1,1])swiftRivet(b,u+s*17,Y-18);
  stanchion(b,B-5,Y-26,Y-89,6,61,{r});squallBand(b,B-5,Y-88,9);
  for(const h of [44,35]){squallBand(b,B-5,Y-h-1,9,c);swiftRivet(b,B-1,Y-h);}
  l.flags.push([B-5,Y-83-WORLD_UP,38,12,1,9]);
  squallWire(b,u,Y-43,X+49,Y-58,12,2);
  swiftRivet(b,X+49,Y-58);
  l.guides.push([X,-STORM.loft-67,u,-STORM.loft-43]);
}
function squallBankEnd(l,b,at,x,d,n){
  const y=at(x),r=STORM.bark,o=STORM.bronze,h=n?62:42;
  squallFoot(b,x,y,y-h,8,x);
  brace(b,x,y-h+20,x+18*d,y-h+2,5,x,{r});
  joist(b,x+(d<0?-24:-6),x+(d<0?6:24),y-h+2,5,349,{r});
  swiftRivet(b,x,y-h+4);
  const a=x+d*17;
  b.ellipse(a,y-h+4,5,5,r[1]);b.ellipse(a,y-h+4,4,4,o[3]);swiftRivet(b,a,y-h+4);
  b.rect(a-2,y-h+7,5,5,r[0]);
  b.rect(a-1,y-h+7,3,3,o[3]);b.set(a,y-h+9,o[5]);
  if(n)l.flags.push([x,y-h+9-WORLD_UP,29,9,-d,9]);
  l.guides.push([a,y-h+4-WORLD_UP,d,n?1:0,1]);
}
function squallWireMast(b,x,y,h,s){
  const r=STORM.bark;
  squallFoot(b,x,y,y-h,7,s);
  for(let i=0;i<2;i++){
    const v=y-h+i*13+2;
    if(i===1){
      // Раскосы заканчиваются под траверсой. Провод входит в
      // наружный изолятор, а вымпел крепится на скобе ниже.
      for(const d of [-1,1]){
        brace(b,x,y-h+36,x+d*14,v+2,4,s+d,{r});
        swiftRivet(b,x+d*13,v+3);
      }
      squallBand(b,x,y-h+33,10,STORM.copper);
    }
    joist(b,x-18,x+19,v,4,s+i,{r});
    for(const d of [-1,1])squallBand(b,x+d*14,v-4,9,STORM.copper);
  }
  swiftRivet(b,x,y-h+4);
  // Сосновая мачта опирается на два каменных башмака.
  for(const d of [-1,1]){
    brace(b,x+d*10,y-5,x,y-37,5,s+d,{r});
    swiftStone(b,x+d*10-6,y-7,13,9,s+d,STORM.stone);
  }
  squallBand(b,x,y-39,10);
}

function squallScenery(l,b,at){
  // Медная линия прерывается по обеим сторонам пропасти.
  const r=STORM.bark;
  // Обе жилы видны перед хвоей, от ввода на крыше до последней траверсы.
  for(const [x,h,s,v] of [[13,172,883,.235],[391,113,683,.21],[572,76,121,.23],[647,142,78,.28],[1446,113,49,.24],[1580,136,631,.26],[2145,133,354,.233],[2519,142,952,.226]]){
    fir(b,x,at(x)+1,h,s,{wide:v,bare:.19,sprigs:true,r:STORM.pine,bark:r});
  }
  squallWire(b,272,at(150)-100,440,at(440)-78,19);
  squallWireMast(b,506,at(506),88,359);
  squallWire(b,440,at(440)-58,492,at(506)-74,10);
  squallWire(b,1040,at(1040)-83,1138,at(1138)-76,12);
  squallWire(b,1040,at(1040)-77,1138,at(1138)-69,13);
  squallWire(b,1423,WORLD_UP-STORM.loft-44,1670,at(1670)-67,18);
  squallWire(b,1423,WORLD_UP-STORM.loft-35,1670,at(1670)-62,20);
  squallWireMast(b,2380,at(2380),88,824);
  l.feed=squallWire(b,2210,at(2210)-91,2366,at(2380)-87,16,2);
  b.rect(2366,at(2380)-87,29,2,STORM.bronze[2]);
  b.rect(2366,at(2380)-87,29,1,STORM.bronze[5]);
  squallWire(b,2210,at(2210)-78,2366,at(2380)-74,17);
  squallEave(l,b,71,275,at(150),at);
  swiftRivet(b,272,at(150)-100);
  for(const [i,x] of STORM.rods.entries())squallRod(b,x,at(x),i);
  squallCrests(l,b,at);
  squallRibs(l,b,at);
  for(const [x,d,n] of [[804,1,1],[885,-1,0],[1814,1,0],[1903,-1,1]])squallBankEnd(l,b,at,x,d,n);
  squallPavil(l,b,at);
  brassSeat(b,'storm');
  // Изолятор на последней траверсе и ввод в дальнюю опору ворот.
  // Медный провод идёт поверх хвои и выше алого вымпела.
  l.lead=squallWire(b,2394,at(2380)-87,2567,at(2567)-55,10,2);
  swiftRivet(b,2394,at(2380)-87);
  l.flags.push([2380,at(2380)-67-WORLD_UP,44,13,1,22]);
}
function squallTatter(x,y,len,h,d,s,t,speed){
  const r=STORM.flag;
  let tail=y+h;
  for(let i=0;i<len;i++){
    const u=i/len,v=y+rn(u*(2+3.1*Math.sin(t*5-i*.22)+2.5*Math.sin(t*3-i*.2)+3*(1-speed)));
    const m=Math.sin(i*.27-t*5),X=x+i*d;
    const k=rn(h-3*u+u*Math.cos(i*.41));
    const cut=i>len-11?rn((i-len+12)*.48):0;
    northPixel(X,v,1,1,'#481926');
    northPixel(X,v+1,1,Math.max(1,k-cut),css(r[clamp(rn(3.9+m*1.12+speed),2,6)]));
    if(cut>2)northLine(X-d,tail,X,v+k,'#9b3933');
    tail=v+(cut>2?k:k-cut);
    if(i>2&&i<len-11)northPixel(X,v+2,1,1,'#dd8851');
    if(i===5||i===6||i===10)northPixel(X,v+1,1,k-2,'#d7ad6e');
  }
}
function squallLiving(X,Y,w){
  const l=W.north,s=northR(),t=G.calm?0:G.ft;
  if(!s||!l)return;
  g.save();
  wireDraw(s,X,Y,w);
  squallRelay(s,X,Y,w);
  squallPendants(s,X,Y,w,t);
  refugeFolk('torhild',STORM.perch+s.keeper.offset,-STORM.loft,s.keeper.face);
  brassLive(s,X,Y,w);
  for(const q of l.live){
    if(X(q.x)<-35||X(q.x)>w+35)continue;
    addLight(q.x,q.y,q.r,q.color,q.a+.11*Math.cos(t*4.2+q.x),.19);
    if(q.kind==='skylamp')fireWax.put(X(q.x),Y(q.y)+5,q.phase,.92);
  }
  for(const [x,y,a,h,d,n] of l.flags){
    if(X(x)<-50||X(x)>w+50)continue;
    squallTatter(X(x),Y(y),a,h,d,n,t+s.id.length+n,s.gust||0);
  }
  for(const [u,v,a,z,h] of l.guides){
    const x=X(u),y=Y(v);
    if(x<-156||x>w+35)continue;
    if(h){
      const f=1+Math.sin(t*2.7+u)*.5;
      for(let j=0;j<14;j++){
        const X=x+a*rn(j*.73+f*Math.sin(j/9)*3),Y=y+6+j*5;
        northPixel(X-2,Y,5,7,'#121a22');northPixel(X-1,Y+1,3,5,'#475354');
        if(j%2)northPixel(X,Y+1,1,4,'#0e1920');else northPixel(X-1,Y+1,1,1,'#8796a2');
      }
    }else{
      const k=t*.63;
      northLine(x-6*Math.cos(k),y-6*Math.sin(k),x+8*Math.cos(k),y+8*Math.sin(k),'#f8cb75');
      northPixel(x-1,y-1,3,3,'#ec9838');
      const v=X(a),yy=Y(z);
      for(let j=0;j<10;j++){
        const A=s.wheelAngle+j/10*TAU,B=A+.53,dx=q=>v+Math.cos(q)*14,dy=q=>yy+Math.sin(q)*14;
        northLine(dx(A)-1,dy(A)-1,dx(B)-1,dy(B)-1,'#392529',4);
        northLine(dx(A),dy(A),dx(B),dy(B),'#cd8343',2);
        if(!(j%2))northLine(v,yy,dx(A),dy(A),'#9d5736',2);
      }
      northPixel(v-3,yy-3,7,7,'#332226');northPixel(v-2,yy-2,5,5,'#ecc279');
    }
  }
  g.restore();
}
// Название мачты можно угадать издали по её силуэту.
function squallCrests(l,b,at){
  const br=STORM.bronze,c=STORM.copper,r=STORM.slate;
  for(const [n,x] of STORM.rods.entries()){
    const y=at(x)-STORM.high[n];
    const arc=(a,k=1)=>{
      b.path(a,br[0],k+4);b.path(a,br[3],k+2);
      b.path(a.map((p,i)=>i%2?p-1:p),br[5],k);
    };
    if(n===0){
      // Резные крылья держат глазок.
      for(const d of [-1,1]){
        for(let i=0;i<4;i++){
          const a=x+d*(25+i*3),v=y+14-6*i;
          const p=[x+d*9,y+8-i*2,a,v-5,a-6*d,v+1,a-15*d,v+4];
          b.poly(p,c[4-i]);b.path([...p,p[0],p[1]],c[0]);
          b.line(x+d*10,y+8-i*2,a-d*2,v-5,c[6]);
        }
        arc([x+d*4,y+19,x+d*11,y+9,x+d*15,y+6,x+d*23,y+4,x+d*33,y-13,x+d*31,y-6],2);
      }
    }else if(n===1){
      // Место, куда гроза ударила впервые.
      const k=x-22,v=y+41;
      squallWire(b,x-10,y+24,k,v,3,2);
      b.ellipse(k,v,6,9,br[0]);b.ellipse(k,v,5,8,br[3]);b.ellipse(k,v,3,6,r[1]);rune9(b,k,v-2,7,c[7]);
      l.flags.push([x+9,y+61-WORLD_UP,31,9,1,16]);
    }else if(n===2){
      arc([x+5,y+18,x+15,y+11,x+20,y+4,x+21,y+9],2);
      squallWire(b,x+17,y+6,x+21,y+36,1,2);
      arc([x+21,y+36,x+28,y+43,x+25,y+55,x+22,y+50],2);
      for(let j=0;j<4;j++)b.line(x-12,y+38+j*4,x+11,y+46+j*4,c[5-j],2);
      b.path([x-9,y+6,x-5,y+12,x-8,y+18,x-3,y+25,x-8,y+29],r[0],2);
    }else{
      // Два обода и семь зубцов последней мачты.
      for(let j=0;j<32;j++){
        const a=j/32*TAU,z=(j+1)/32*TAU;
        const x1=rn(22*Math.cos(a)),y1=rn(21*Math.sin(a));
        b.line(x+x1,y+y1,x+22*Math.cos(z),y+21*Math.sin(z),c[0],6);
        b.line(x+x1,y+y1,x+22*Math.cos(z),y+21*Math.sin(z),c[4],4);
        b.line(x+x1,y+y1-2,x+22*Math.cos(z),y+21*Math.sin(z)-2,br[5]);
        if(j>=16&&!(j%2)){
          const len=j===24?13:7;
          const u=rn(x+(22+len)*Math.cos(a)),v=rn(y+(21+len)*Math.sin(a));
          b.poly([x+x1-4,y+y1+3,u,v,x+x1+4,y+y1],br[3]);
          b.line(x+x1-3,y+y1,u,v,br[6]);
        }
        if(!(j%4))swiftRivet(b,x+x1,y+y1);
      }
      for(const d of [-1,1]){
        arc([x+d*8,y+31,x+d*22,y+18,x+d*31,y+16,x+d*36,y+8],2);
        b.path([x+d*27,y+17,x+d*27,y+36,x+d*24,y+44],br[1],3);
        b.rect(x+d*27-2,y+26,5,12,br[4]);b.rect(x+d*27-1,y+27,2,7,br[6]);
      }
    }
  }
}
function squallRibs(l,b,at){
  // Каменная линька. Полукольца уходят за дорогу, внизу их
  // обломки спаяны в одну пластину, которую можно разбить.
  const r=STORM.slate,br=STORM.bronze,S=STORM.stone,R=rng(769);
  const ties=[];
  for(const [x,h,d,z] of [[1951,66,-1,20],[1987,101,-1,29],[2043,122,1,33],[2069,87,1,19],[2096,47,1,10]]){
    const base=at(x)+3;
    const p=t=>[x+d*rn(z*Math.sin(t*3.43)),base-rn(h*t)];
    for(let i=0;i<h;i++){
      const t=i/h,[u,v]=p(t),[X,Y]=p((i+1)/h),w=rn(14*Math.pow(1-t,.61)+2);
      for(let j=0;j<w;j++){
        const a=u+d*(j-w*.5),q=X+d*(j-w*.5);
        const n=vnoise((u-i*.34+j)/13,v/7,x);
        const k=rn(1.3+2.9*Math.sin((j/w+.15)*Math.PI)+n+(t>.84?.46:0));
        b.line(a,v,q,Y,j===w-1||!j?r[1]:S[clamp(k,1,6)],2);
      }
      if(i<h*.8&&R()<.06)b.line(u+d*w*.43,v,u+d*2,v-2,r[1]);
    }
    for(let i=0;i<4;i++){
      const [u,v]=p(.11+i*.068);
      b.line(u-3,v-2,u+d*8,v-1,i===3?br[3]:r[5],2);
    }
    if(x===1987||x===2043)ties.push([...p(.895),d]);
    swiftStone(b,x-13,base-15,26,13,x,r);
  }
  // Носившие чешуйки зовут это место «семь клятв». Шнур привязан
  // к изгибам рёбер, каждая дощечка висит на нём за своё кольцо.
  const [[u,v],[x,y]]=ties,atTie=squallWire(b,u,v,x,y,24,1,r);
  for(const [a,h,d] of ties){
    for(let i=-1;i<=1;i++)b.line(a-d*3+i,h-2-i,a+d*3+i,h+2-i,br[3-i]);
    swiftRivet(b,a,h);
  }
  l.tokens=[];
  for(let i=0;i<7;i++){
    // Между соседними дощечками остаётся просвет при ударе и порыве.
    const [a,h]=atTie(.5+(i-3)*.15);
    b.rect(a-1,h,3,2,r[1]);b.set(a,h,br[4]);
    l.tokens.push({x:a,y:h-WORLD_UP,h:12+i%3});
  }
}
// Верхний узел берётся из готового растра шнура. Основание каждой
// подвески качается вокруг своего гвоздя, даже при резком порыве.
function squallPendants(s,X,Y,w,t){
  if(X(STORM.scale)<-58||X(STORM.scale)>w+58)return;
  const q=s.tune?.nest?s.tune:null;
  for(const [i,a] of W.north.tokens.entries()){
    const x=X(a.x),y=Y(a.y),k=wireBeatLight(q,i);
    const swing=G.calm?0:(.064*Math.sin(t*2.7-i*.76)+.115*s.gust+.21*k*Math.sin(13*(q?.age||0)-i));
    const h=rn(a.h*Math.cos(swing)),slope=Math.tan(swing),dx=j=>x+rn(j*slope);
    const c=css(STORM.flag[i%3+2]);
    northLine(x,y+1,dx(5),y+5,'#181619');
    for(let j=4;j<h;j++)northPixel(dx(j)-2,y+j,4,1,c);
    northPixel(x,y+1,1,1,'#c18343');
    northLine(dx(5)-1,y+5,dx(h-3)-1,y+h-3,k>.22?'#fff5b4':i===6&&G.taken.stormShed?'#8ecfdb':'#cc8743');
    northPixel(dx(h-1)-2,y+h-1,4,1,'#442023');
    if(k>.01&&!G.calm)glowAt(g,dx(6),y+7,10,'250,182,89',.46*k);
  }
}
/* Опоры видны перед нижней кромкой облаков и сливаются с камнем
   за дорогой. Верхняя полка врезана в порог на два ряда. */
function squallBracket(east=false){
  return made(east?'squall-east':'squall-west',()=>{
    const b=new Buf(54,48),r=STORM.stone,c=STORM.copper,o=STORM.bronze;
    const foot=east?11:8,span=east?37:47,arm=east?22:32;
    const beam=[foot,arm,foot+7,arm,span-2,10,span-5,6,foot,arm-9];
    b.poly(beam,c[0]);
    b.line(foot+3,arm-3,span-7,10,c[2],6);
    b.line(foot+4,arm-6,span-8,8,c[4],2);
    b.line(foot+5,arm-5,span-8,10,c[3],2);
    // Вторая короткая косынка входит в нижнее ребро полки.
    b.poly([foot+5,arm-8,foot+4,9,span-14,9,span-14,13],r[0]);
    b.line(foot+3,arm-12,span-17,11,c[3],4);
    b.line(foot+4,arm-14,span-19,10,c[5]);
    const l=foot-5;
    b.rect(l,2,12,arm+3,c[0]);b.rect(l+1,4,10,arm,c[2]);
    b.rect(l+2,5,7,arm-3,c[3]);b.rect(l+2,6,2,arm-4,c[4]);
    b.rect(foot,5,3,arm-4,c[2]);
    for(const j of [arm,arm-10]){
      b.rect(l,j-1,12,4,c[0]);b.rect(l+1,j,10,2,c[4]);
      swiftRivet(b,foot,j);
    }
    const slab=span-2;
    b.rect(1,1,slab+3,11,r[0]);b.rect(1,2,slab+3,7,r[2]);
    for(let i=2;i<=slab;i+=11){
      const w=Math.min(10,slab-i+2);
      b.rect(i,2,w,6,r[3]);b.rect(i,2,w,1,r[5]);b.rect(i,7,w,2,r[1]);
    }
    b.rect(0,0,slab+6,3,c[0]);b.rect(1,0,slab+4,1,c[4]);
    b.rect(1,9,slab+4,2,c[2]);b.rect(2,9,slab+2,1,c[4]);
    for(const x of [foot,span-7]){
      b.rect(x-4,0,9,14,c[0]);b.rect(x-3,1,7,12,c[3]);
      b.rect(x-3,1,2,11,c[5]);b.set(x,1,c[6]);
      swiftRivet(b,x,6);b.set(x+1,6,o[6]);
    }
    return b.canvas();
  });
}
function squallBrackets(X,Y,w){
  if(X(STORM.start)<45+w&&X(STORM.start)>-24)
    g.drawImage(squallBracket(),X(STORM.start-32),Y(5));
  if(X(STORM.end)<17+w&&X(STORM.end)>-36){
    g.save();g.translate(X(STORM.end+32),Y(4));g.scale(-1,1);
    g.drawImage(squallBracket(true),0,0);g.restore();
  }
}
// Пробегающий разряд не обозначает опасность для героя. Весь след
// лежит на токоведущей жиле и появляется только после заземления.
function squallFeedPoint(l,u){
  if(u<=2366)return l.feed((u-2210)/156);
  if(u<2394)return [u,WORLD_UP-87];
  return l.lead((u-2394)/173);
}
function squallRelay(s,X,Y,w){
  if(G.calm||!wireOn(3)||!s.rods?.[3]?.hot||X(2567)<0||X(2247)>w)return;
  const age=1.5-s.rods[3].hot;
  const u=2247+rn(437*age);
  if(u>2580)return;
  for(let i=12;i>=0;i--){
    const a=u-i;
    if(a<2247||a>2567)continue;
    const [x,y]=squallFeedPoint(W.north,a),p=X(x),v=Y(y-WORLD_UP);
    northPixel(p,v,1,2,i>7?'#26749a':i>3?'#7edaf5':'#e0ffff');
    if(!i)glowAt(g,p,v,14,'107,222,255',.68);
  }
}
