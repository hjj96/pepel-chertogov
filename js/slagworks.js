'use strict';
function slagStart(s){
  s.lavarise=.5;s.forgeT=0;s.heatT=0;
  slagChannels(s);shopStart(s);
}
function slagRest(){
  if(!owns('winter'))gain('winter');
  drawArm('winter');snd('iceUp',P.x,.66);
  if(P.x>SMELT.racks[1]-65)northTell(G.won.forge?'Горнило умолкло. Иней на стали больше не тает.':
    'Сталь над воротами посинела. Теперь твой клинок возьмёт Сурта.',4);
  else northTell('У берега повернись к лаве и зажми сильный удар. Отпусти, когда клык засияет.',6);
}
function slagPrompt(s){
  const craft=shopPrompt(s);if(craft)return craft;
  if(northNear(534,0,26)){
    if(s.heatT>0&&BAG.arm==='winter'&&!G.taken.slagSeed)return {x:534,s:'Закалить льдом',run:()=>slagMark(s)};
    if(!G.taken.slagSeed)return {x:534,s:'Осмотреть заготовку',run:()=>northTell('Когда боёк ударит и железо побелеет, ударь по нему «Зимним клыком».',5)};
    return {x:534,s:'Клеймо под молотом',run:()=>northTell(G.taken.slagCast?'Здесь отливали крылатых коней.':'Крылатый конь. Такое клеймо ставили на формах для отливки.',4)};
  }
  if(G.roam&&BAG.arm!=='winter')for(const x of SMELT.racks){
    if(northNear(x,0,25))return {x,s:'Взять «Зимний клык»',run:slagRest};
  }
}
function slagAlive(X,Y,w,dt,SX,SY){
  const s=northR();
  if(X(366)>-5&&X(174)<w)slagWinter(s,X,Y);
  if(X(614)>-5&&X(423)<w)slagHammer(s,X,Y);
  shopAlive(s,X,Y,w);
  kilnAlive(s,X,Y,w);
  slagStreams(X,Y,w);
  surtRider(s,X,Y);
  if(G.roam)for(const x of SMELT.racks){
    if(X(x)>-40&&X(x)<w+40&&BAG.arm!=='winter')slagGlyph(X(x),Y(ground(x))-36,false);
  }
}
function slagShop(b,at,l){
  l.lanterns=[];
  shopGallery(b,at,l);
  singingKiln(b,at);
  slagHall(b,at,l);
  for(const x of SMELT.racks)greatAnvil(b,x+4,at(x),.62);
}
/* Ледяная кромка. Ворота спуска со стороны туч и ниша
   в стене сделаны теми же камнерезами, что зал Брокка. */
function slagEntry(b,at){
  const r=SMELT.cold,z=SMELT.frost,c=SMELT.bronze,m=SMELT.plate;
  const g=at(48),x=SMELT.sword,y=at(x),R=rng(2824);
  facedWall(b,0,89,g+2,g-193,358,{lo:2,h:17});
  zigBelt(b,0,89,g-117,12,339);
  stepArch(b,48,g+1,56,89,773,{t:11,kw:13});
  facedPost(b,8,g,19,185,541,{r,lo:3});
  facedPost(b,86,g,15,154,542,{r,lo:3});
  forgeFlag(b,57,g-177,28,47,371);
  passDust(b,52,g-119,36,6,6,214);
  for(let i=12;i<74;i+=R.int(4,13))passTip(b,i,g-103,R.int(7,28),i%2);
  // Последняя ель перед зоной золы.
  passFir(b,119,at(119),127,678,.237,.17,.04,true);
  for(const [a,w,h] of [[85,17,5],[109,23,9],[135,10,5],[241,22,6],[259,12,9],[338,23,6],[350,11,8]])
    passDust(b,a,at(a),w,h,6,a);
  // Под снегом остались вбитые костыли. Восточный поручень
  // держит ещё три пролёта, на нём греет лапы ворон.
  for(const [x0,x1] of [[191,238],[363,421]]){
    const y=at(x0)-22;
    const posts=x0===191?[x0,x1]:[x0,379,407,x1];
    for(const a of posts){
      const v=at(a),h=R.int(21,27);
      b.rect(a-2,y-2,5,v-y+3,r[1]);b.rect(a,y-2,2,v-y+2,r[4]);
      b.rect(a-3,y-3,7,3,r[1]);b.rect(a-2,y-3,5,1,FIRN[6]);
      b.rect(a-3,v-4,7,5,r[1]);b.rect(a-3,v-4,7,1,m[5]);
      b.set(a-1,v-h+7,c[4]);
    }
    for(const t of [y+2,y+12]){
      b.rect(x0-2,t,x1-x0+5,4,r[1]);b.rect(x0-2,t,x1-x0+5,2,r[4]);
      for(const a of posts)b.set(a,t+1,c[6]);
    }
    for(let i=x0;i<=x1;i++)if(hash2(i,1,389)>.25)b.set(i,y+1,FIRN[5]);
  }
  // Ниша для клыка — железо в ледяной породе. Гнездо в своде
  // после открытия останется пустым.
  const a=x-52,d=x+52;
  facedWall(b,a,d,y,y-92,347,{lo:2,h:17});
  b.poly([a,y-91,x,y-134,d,y-91],(u,v)=>r[2+rn(1.7*vnoise(u/9,v/8,131))]);
  stepArch(b,x,y,58,77,162,{t:11,kw:11,low:12,fill:(u,v)=>{
    const a=rn(vnoise((u+v*.45)/14,v/6,42)*1.8);
    return z[v>y-27?1:Math.abs(u-x)<5?a:1+a];
  }});
  for(const dir of [-1,1]){
    const u=x+dir*45;
    facedPost(b,u,y,12,98,93+dir,{r});
    const p=[x,y-134,u+dir*15,y-92];
    b.path(p,r[0],10);b.path(p,r[3],7);
    b.path([x,y-130,u+dir*15,y-88],m[5],2);
    b.path([x,y-139,u+dir*15,y-97],FIRN[6],4);
    b.line(x,y-142,u+dir*15,y-100,FIRN[7],2);
    for(let i=0;i<48;i+=R.int(2,7)){
      const xi=x+dir*i,v=rn(y-129+i*.697);
      if(i>21)passTip(b,xi,v+2,R.int(3,20),dir>0);
      b.set(xi,v,r[6]);
    }
    const side=x+dir*55;
    b.rect(side-5,y-94,11,5,c[1]);b.rect(side-5,y-94,11,1,c[4]);
    passDust(b,u,y-100,11,5);
    for(let i=0;i<4;i++){
      const a=x+dir*(18+i*4),h=R.int(4,15);
      b.poly([a-5,y-1,a-2*dir,y-h,a+3,y],z[2]);
      b.line(a-1,y-1,a-2*dir,y-h,z[5]);
    }
  }
  b.path([x-9,y-113,x,y-125,x+9,y-113,x,y-102,x-9,y-113],c[1],5);
  b.path([x-9,y-113,x,y-125,x+9,y-113,x,y-102,x-9,y-113],c[5],2);
  b.path([x,y-118,x,y-108],z[6],2);
  b.rect(x-2,y-153,5,21,r[0]);b.rect(x-1,y-153,2,20,r[5]);
  b.rect(x-6,y-149,13,3,c[4]);
  for(let i=x-20;i<=x+19;i+=R.int(2,7))passTip(b,i,y-72,R.int(3,9),i%2);
  // Рудный навес. Стойки опираются на плиты у излома спуска.
  const v=at(534);
  const piers=[490,582],roof=v-126;
  for(const a of piers){
    const base=at(a);
    beam(b,a,base,a,roof,11,a,{k:3});
    beam(b,a,roof+37,a+(a===490?32:-32),roof+3,8,a+1,{k:4});
    for(const j of [base-7,base-23,roof+31,roof+18])slagBand(b,a,j,15);
    b.rect(a-9,base-6,19,11,m[0]);b.rect(a-7,base-5,15,8,m[3]);
    b.rect(a-8,base-6,17,2,m[5]);
  }
  beam(b,453,roof,616,roof,14,771);
  beam(b,488,roof+32,588,roof+32,7,440,{k:2});
  beam(b,480,v-57,590,v-57,8,689,{k:3});
  // Ось медной шестерни врезана в выступ нижней перекладины.
  cramp(b,482,v-61,12,9);
  b.rect(450,roof-8,169,3,m[2]);b.rect(450,roof-9,169,1,m[6]);
  for(let i=470;i<610;i+=24){
    b.rect(i-4,roof-5,7,11,m[1]);b.rect(i-3,roof-5,5,10,m[3]);
    b.rect(i-1,roof-2,2,2,m[6]);
  }
  // Кожух привода. Верхняя стяжка лежит на оси каждой стойки,
  // между ними оставлен просвет для движения тяг.
  const crown=roof-35;
  for(const d of [-1,1]){
    const x=535+d*45,u=535+d*13;
    b.poly([x+22*d,roof-8,u,crown+3,535,crown+3,535,roof-8],(i,j)=>r[i%7?2:1]);
    beam(b,x+25*d,roof-7,u,crown,7,u,{r:m,k:3});
    b.line(x+25*d,roof-11,u,crown-4,c[5],2);
    beam(b,x,roof-9,u,roof-28,5,x,{r:c,k:3});
    slagBand(b,x,roof-12,16,c);
    b.rect(u-2,crown,5,29,m[1]);b.rect(u+1,crown,2,29,m[4]);
    cramp(b,x-5,roof-5,11,10);
  }
  for(let k=0;k<3;k++){
    const y=crown+5+6*k;
    b.rect(525,y,21,5,m[0]);b.rect(526,y,19,2,c[3]);b.rect(526,y,19,1,c[5]);
  }
  slagBand(b,535,crown-5,34,c);
  for(const u of [508,560]){
    b.rect(u-3,roof-4,7,83,m[0]);b.rect(u-2,roof-4,5,82,m[2]);b.rect(u+1,roof-4,2,82,m[4]);
    b.rect(u-5,roof+66,11,5,c[3]);
  }
  // Под колодой на склоне лежит вырубленная в плите ступень.
  for(let u=519;u<=559;u++){
    b.rect(u,v-4,1,at(u)-v+6,m[1]);
    b.set(u,v-4,m[4]);
  }
  greatAnvil(b,539,v+2,.803);
  // Крюки свешиваются за пределами обоих зубчатых венцов.
  for(const u of [459,609]){
    const s=u<534?-1:1,end=roof+(s<0?48:71);
    cramp(b,u-4,roof+3,8,6);
    linkUp(b,u,roof+8,end);
    b.path([u,end-1,u,end+6,u+s*4,end+8,u+s*7,end+4],m[0],3);
    b.path([u,end-1,u,end+6,u+s*4,end+7,u+s*6,end+4],m[4]);
  }
  for(const u of [611,623])oreHeap(b,u,at(u),22,9,u);
}
function slagBand(b,x,y,w,c=SMELT.plate){
  x=rn(x-w/2);b.rect(x,y,w,6,c[0]);b.rect(x+1,y+1,w-2,4,c[3]);
  b.rect(x+1,y,w-2,1,c[5]);
  for(const i of [x+2,x+w-5]){
    b.rect(i,y+2,3,3,c[1]);b.set(i+1,y+2,c[6]);
  }
}
function slagGlyph(x,y,shrine=false){
  const d=shrine?0:rn(Math.sin(G.ft*3)*1.8);
  const k=y+d;
  g.save();
  glowAt(g,x,k,36,'71,177,223',.27);
  const beam=(u,v,a,b,c,s=1)=>northLine(x+u,k+v,x+a,k+b,c,s);
  const ice='#c3ffff';
  beam(-1,-14,-1,5,'#12324c',4);beam(0,-14,0,5,'#67bad6',2);
  beam(1,-13,1,4,ice);beam(0,-17,0,-12,'#d7faff');beam(-1,-14,0,-16,ice);
  for(const a of [-1,1]){
    beam(a*2,3,a*6,5,'#5e3622',3);beam(a*2,3,a*6,5,'#e1aa54',2);
    beam(a*7,4,a*9,2,ice);
  }
  beam(-1,5,-1,12,'#4e2824',3);beam(0,6,0,13,'#eda54a');
  northPixel(x-1,k+3,3,3,'#fff5cd');northPixel(x-1,k+12,3,2,'#bf9357');
  for(let i=0;i<6;i++){
    const u=(G.ft*.49+i/6)%1;
    g.globalAlpha=Math.sin(Math.PI*u)*.8;
    northPixel(x+Math.sin(7*i+u*1.9)*14,k+16-u*39,1,2,ice);
  }
  g.restore();
}
function slagWinter(s,X,Y){
  const x=SMELT.sword,v=ground(x);
  if(!G.taken['forge-chest0']){
    slagGlyph(X(x),Y(v)-46,true);
    addLight(x,v-24,72,'#7adffc',.65+.08*Math.sin(G.ft*2),.23);
  }else if(!s.opened){
    s.opened=true;
    if(Math.abs(x-P.x)<46&&!owns('winter'))snd('iceUp',x,.42);
  }
}
// Молот движется по двум направляющим. Точную позу обоих маховиков
// задаёт высота бойка: шатун постоянной длины соединяет две цапфы.
function slagCranks(time){
  const a=(time/3.2)%1,k=smooth((a-.08)/.54)*(1-smooth((a-.64)/.084));
  const top=-34-42*k;
  const arms=[];
  for(const [u,dir,r,length] of [[-44,1,16,43],[48,-1,15,46.5]]){
    const v=-94,q=-15*dir,h=top-10,D=Math.hypot(q-u,h-v);
    const t=Math.atan2(h-v,q-u)-dir*Math.acos(clamp((r*r+D*D-length*length)/(2*r*D),-1,1));
    arms.push({u,v,q,h,r,length,t,p:u+r*Math.cos(t),z:v+r*Math.sin(t)});
  }
  return {top,k,arms};
}
function slagHammer(s,X,Y){
  const x=X(534),y=Y(ground(534)),q=slagCranks(s.time);
  const top=y+rn(q.top),v=y-94,k=q.k;
  const [left,right]=q.arms;
  whirl(cogWheel(21,12),x-44,v,left.t);
  // От зуба к впадине вдоль линии центров, передаточное отношение 12:8.
  const dx=-2,dy=37,phi=Math.atan2(dy,dx);
  whirl(cogWheel(13,8,1),x+left.u+dx,v+dy,2.5*phi-Math.PI/8-left.t*1.5);
  whirl(cogWheel(18,9),x+48,v,right.t);
  for(const [a,b] of [[x+left.u,v],[x+right.u,v],[x+left.u+dx,v+dy]]){
    northPixel(a-2,b-2,4,4,'#221b1d');northPixel(a-1,b-1,2,2,'#b89563');
    northPixel(a-1,b-1,1,1,'#eed0a6');
  }
  // Гильзы закреплены под балкой. Внутренние тяги идут до обуха.
  for(const d of [-1,1]){
    const u=x+14*d;
    northPixel(u-2,v-31,5,top-v+19,'#211819');
    northPixel(u-1,v-31,3,top-v+19,'#716052');
    northPixel(u+1,v-30,1,top-v+17,'#b59d70');
    northPixel(u-3,v-32,7,9,'#292632');northPixel(u-2,v-31,5,5,'#615654');
    northPixel(u-3,v-25,7,2,'#ac793e');
    northPixel(u-3,top-23,7,10,'#252128');northPixel(u-2,top-22,5,5,'#67432d');
    northPixel(u-2,top-21,5,1,'#e1aa5c');
  }
  northPixel(x-6,top-40,13,35,'#171722');northPixel(x-4,top-39,9,35,'#4d4750');
  northPixel(x+3,top-40,2,34,'#837965');
  for(const [w,h,c] of [[48,17,'#171721'],[45,15,'#413e46'],[39,13,'#5b5255']]){
    northPixel(x-(w>>1),top-h,w,h-1,c);
  }
  northPixel(x-22,top-16,45,2,'#9b7955');northPixel(x-17,top-4,36,3,'#211d24');
  for(let i=-8;i<=8;i+=8){
    northPixel(x+i-1,top-11,4,5,'#27232d');northPixel(x+i,top-11,2,3,'#bf8c52');
  }
  for(const arm of q.arms){
    const a=rn(x+arm.p),b=rn(y+arm.z),u=x+arm.q,z=top-10;
    northLine(a-3,b-3,u-3,z-3,'#211d21',7);northLine(a-2,b-2,u-2,z-2,'#766147',5);
    northLine(a-1,b-1,u-1,z-1,'#b49561');
    for(const [p,h] of [[a,b],[u,z]]){
      northPixel(p-3,h-3,7,7,'#231c1e');northPixel(p-2,h-2,5,5,'#8e542d');
      northPixel(p-2,h-2,5,1,'#dca95e');northPixel(p-1,h-1,2,2,'#dfbd8e');
    }
  }
  const heat=k<.25?.9:.6;
  northPixel(x-15,y-35,31,3,s.heatT>0?'#fff5b0':'#b74519');northPixel(x-13,y-35,24,1,s.heatT>0?'#fffeff':'#ffb145');
  addLight(534,ground(534)-34,38,'#ff7b32',heat,.17);
}
/* Машина работает в три такта. Заготовка белеет в момент удара,
   у остывающего железа есть ещё полсекунды на встречный взмах. */
function slagStep(s,dt,active){
  fireWax.step(dt);shopTime(s,dt,active);surtClock(s,dt);
  s.heatT=Math.max(0,s.heatT-dt);
  const a=(s.time/3.2)%1,k=Math.floor(s.time/3.2+.276);
  if(k!==s.forgeT){
    s.forgeT=k;s.heatT=.72;
    if(Math.abs(P.x-534)<277){
      const x=534,y=ground(x)-36;
      FX.sparks(x,y,-1,6);FX.sparks(x,y,1,6);
      lamp(x,y,63,'#ff9947',.18);snd('bong',x,.46);
    }
  }
  if(active&&Math.abs(P.x-534)<72&&!G.taken.slagSeed&&BAG.arm==='winter'&&a>.47&&a<.59&&!s.once.blank){
    s.once.blank=1;
    northTell('Вмятина от удара. Железо белеет на одно мгновение.',3.1);
  }
  if(active&&!s.once.rim&&P.x>603&&P.x<729){
    s.once.rim=1;
    northTell(BAG.arm==='winter'?'Встань у берега лицом к лаве. Зажми сильный удар и отпусти после звона.':
      owns('winter')?'Возьми «Зимний клык» в руку. Морозная волна перекинет мост через лаву.':'Сундук с клыком остался позади. Поищи его под обледенелым сводом.',6);
  }
  if(active&&!G.taken['forge-chest0']&&BAG.arm!=='winter'&&!s.once.left&&P.x>352&&P.x<456){
    s.once.left=true;northTell('В нише под сосульками остался «Зимний клык». Без него реку шлака не перейти.',5);
  }
  if(active&&G.roam&&BAG.arm!=='winter'&&!s.once.rack&&SMELT.racks.some(x=>Math.abs(x-P.x)<89&&Math.abs(P.y-ground(x))<34)){
    s.once.rack=true;
    northTell(P.x>2400&&!G.won.forge?'Сурта берёт лишь холод. Над воротами ещё краснеет сталь.':
      'На наковальне блеснул «Зимний клык». Можно сразу взять его в руку.',4);
  }
}
function slagSmite(s,x0,x1,y0,y1,w,o){
  if(!s.poured&&x0<1073&&x1>1048&&y0<ground(1061)-9&&y1>ground(1061)-47&&!o.foe){shopPour(s);return 1;}
  const x=534,y=ground(x)-35;
  if(G.taken.slagSeed||o.foe||o.blast||x1<x-14||x0>x+14||y0>y+11||y1<y-8||Math.abs(P.x-x)>98)return 0;
  if(BAG.arm!=='winter'||!s.heatT){
    if(!s.once.dull){
      s.once.dull=true;
      northTell(BAG.arm!=='winter'?'Сталь слишком мягкая. Попробуй ледяной клинок.':'Вспыхнут искры — бей «Зимним клыком».',3.3);
    }
    return 0;
  }
  return slagMark(s);
}
function slagMark(s){
  const x=534,y=ground(x)-35;
  G.taken.slagSeed=1;
  s.heatT=0;
  iceBurst(x,y+15,19);lamp(x,y,64,'#afebf5',.41);
  snd('iceBrk',x,.84);snd('got',x);
  FX.ring(x,y,54,'#e1faff',.54);northWhisper(x,'Серебряное перо');
  northTell('Кусочек металла напоминает перо. На обороте клеймо крылатого коня.',6);
  saveGame();return 1;
}
