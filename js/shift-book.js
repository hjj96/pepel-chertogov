'use strict';
/* Две синие метки над добавленными входами. Нижняя привязана к
   существующей боковой выработке за помпой и гаснет при затоплении. */
{
  const rear=LANDS.mine.back;
  LANDS.mine.back=function(X,Y,w,dt,SX,SY){
    rear.call(this,X,Y,w,dt,SX,SY);
    for(const [a,bed,hi] of [[154,M0,47],[214,M4,61]]){
      const x=X(a),y=Y(-bed);
      if(!onScreen(x,w,48)||y<0||y>V.h+107||bed===M4&&!G.taken.dry)continue;
      if(bed===M0){
        const door=forged('shift-door',()=>{
          const b=new Buf(58,61);
          deepDrift(b,29,59,39,45,816,{vx:-4,far:2.7,lamp:0,rail:0});
          for(const d of [-1,1]){
            upright(b,29+d*22,12,59,4,43+d,4);cramp(b,26+d*22,46,7,5);
            druse(b,29+d*18,59,3,44+d,{r:MINE.gem,sp:32,L:[3,9]});
          }
          beam(b,3,12,55,12,6,761);return b.canvas();
        });
        g.drawImage(door,x-29,y-61);
      }
      const v=y-hi;
      northLine(x,v-2,x,v+9,'#81765c',2);
      northPixel(x-4,v+4,9,10,'#191a17');northPixel(x-3,v+5,7,8,'#56746d');
      northPixel(x-2,v+6,5,6,'#50c0ca');northPixel(x-1,v+6,2,6,'#dafff4');
      northPixel(x-4,v+4,9,1,'#c39767');northPixel(x-4,v+14,9,1,'#9b7955');
      addLight(a,-bed-hi+9,62,'#6be6de',.72+.05*Math.sin(G.ft*5.2),.27);
    }
  };
}
Object.assign(CHSIGN,{
  facet:chSign(['..##...','.#ct#..','#cTtT#.','#ctTT#.','.#TT#..','..##...','..+#...']),
  minerLamp:chSign(['..#..','.#y#.','#####','#Yco#','#Yco#','#Yco#','#####']),
  shaft:chSign(['.##..##....','#nn##nn#...','.######....','..#..#.....','.######....','#NCnnn###..','#Nynnn##n#.','#NCnnn#nnn#','.#nnn####..','..###......']),
  widow:chSign(['...#.#...','..#####..','#.#TTT#.#','#.#TTT#.#','.##ttt##.','..#rrr#..','.##rrr##.','#.####..#','#.#...#.#','..#...#..'])
});
function pitInk(b,X,Y,r,i){
  const {A,B,C,D,gaps,rail}=LOWER_PIT;
  const t=G.taken,x0=X(r.x0),x1=X(r.x1),y=Y(r.bot),P=CHPAL;
  const icon=(k,u,v=r.bot)=>chAt(b,CHSIGN[k],X(u),Y(v));
  const frame=(u,h=11,w=10)=>chArch(b,X(u),y,w,h,P.n);
  if(i===0||i===8||i===12){
    for(const x of i===0?[99,338]:i===8?[91]:[2879]){
      frame(x,10,9);
      chSteps(b,X(x)-3,y,X(x)+2,y-6,3);
    }
  }
  if(i===1){
    const high=Y(A+118);
    b.rect(X(559),high,X(926)-X(559),1,P.n);
    for(const [j,x] of LOWER_PIT.stamps.entries()){
      const u=X(x),v=y-[3,6,2][j];
      for(const d of [-1,1])b.rect(u+d*4,high,1,y-high,TUSH2);
      b.rect(u-1,high,3,v-high,P.n);b.rect(u-2,v-5,5,6,TUSH);
      b.rect(u-1,v-4,2,4,P.C);b.rect(u-3,v,7,2,TUSH);
      b.rect(u-5,high+3,11,1,TUSH2);
    }
    b.line(X(532),y-3,X(570),high,P.r,2);
  }
  if(i===2){
    const n=t.facetMask??(t.rayWound?12:3);
    const q={glass:PIT_GLASS.map(([x,offset],j)=>({x,y:A+34+offset,i:j,state:n>>j&1,turn:0})),sun:[]};
    pitLightPath(q);
    for(const [x,h,d,col] of [[1190,123,7,P.u],[1497,202,-9,P.t],[2034,174,-7,P.u]]){
      const u=X(x),v=Y(A+h);b.poly([u-3,y,u-4+d,v+9,u+d,v,u+4+d,v+5,u+4,y],col);
      b.path([u-3,y,u-4+d,v+9,u+d,v,u+4+d,v+5,u+4,y],TUSH2);
      b.line(u+d,v,u+1,y,P.p);
    }
    for(const {x,h,ex,eh} of q.sun){
      b.line(X(x),Y(h),X(ex),Y(eh),P.C,2);b.line(X(x),Y(h),X(ex),Y(eh),P.Y);
    }
    for(const [j,[x,h]] of PIT_GLASS.entries()){
      const u=X(x),v=Y(A+h+34),d=n>>j&1?-1:1;
      b.ellipse(u,v,3,3,TUSH);b.ellipse(u,v,2,2,P.T);
      b.line(u-d*2,v+2,u+d*2,v-2,P.c);
    }
    icon('naveWheel',2173,A+6);icon(t.lampLift?'candle':'held',1103,A+134);
    b.line(X(1103)-5,Y(A+131),X(1103)+5,Y(A+131),TUSH);
  }
  if(i===3){frame(2386,12,13);icon('anvil',2386);}
  if(i===4)frame(2746,18,17);
  if(i===5||i===7){
    const stop=i===5?322:2526,at=RAIL_STOPS[t.railEnd===0?0:1];
    b.rect(i===5?X(298):x0,y-1,i===5?x1-X(298):X(2558)-x0,1,P.n);
    if(stop===at)icon('tub',stop,B+8);
    else icon('naveBell',stop,B+12);
  }
  if(i===6){
    const u=X(1448),v=Y(B+28);
    b.ellipse(u,v,14,14,TUSH2);b.ellipse(u,v,12,12,VEL[6]);
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6;
      b.line(u,v,u+rn(12*Math.cos(a)),v+rn(12*Math.sin(a)),TUSH2);
    }
    b.ellipse(u,v,3,3,P.O);
    for(let x=x0;x<x1;x++){
      const a=Math.round((x-x0)*CHLAND.mine2.M.s+r.x0),y=Y(rail.at(a));
      if(gaps.some(([l,k])=>a>=l&&a<=k))continue;
      b.rect(x,y,1,2,TUSH);b.set(x,y-1,P.O);
      if((x-x0)%17===2){
        b.rect(x,y+2,2,Y(D)-y-2,P.n);
        for(const d of [-1,1])b.line(x,y+8,x+d*5,y+2,TUSH2);
      }
    }
    for(const [x,k] of RAIL_SNAGS){
      const z=Y(rail.at(x)+74);
      b.line(X(x),Y(r.hi(x)),X(x),z-3,TUSH2);
      if(k==='bar')b.rect(X(x)-4,z-3,9,2,P.r);else b.ellipse(X(x),z-4,2,3,P.O);
    }
  }
  if(i===8&&t.lampLift)icon('dwarf',PIT_LIT);
  if(i===9)for(const x of [565,663,808,917]){
    frame(x,13,9);
    for(const v of [3,8]){b.rect(X(x)-4,y-v,9,2,TUSH2);b.rect(X(x)-3,y-v,4,1,P.p);}
  }
  if(i===10){
    for(const x of [1120,1456,1530])icon('facet',x);
    for(const x of [1230,1461]){
      const u=X(x);b.rect(u,Y(r.hi(x)),1,y-Y(r.hi(x)),TUSH2);
    }
  }
  if(i===11){
    const v=Y(C+148);
    b.rect(x0+2,v,x1-x0-3,2,TUSH2);icon('shaft',1887,C+73);
    if(!t.pitQueen)icon('widow',PIT_WIDOW);
    if(!t.digThrough)b.rect(x1-1,y-10,2,11,P.r);
  }
}
LOWER_PIT.legend=(b,X,Y)=>{
  const {A,B,C}=LOWER_PIT;
  for(const [i,h] of [A,B,C].entries())if(LOWER_PIT.rooms.some(r=>r.bot===h&&chSeen(r))){
    const x=14,y=Y(h)-11;
    b.ellipse(x,y,10,10,TUSH);b.ellipse(x,y,9,9,VEL[5]);b.ellipse(x,y,8,8,VEL[7]);
    b.path([x-6-i,y-3,x-3-i,y+3,x-i,y-3],CHPAL.r);
    for(let j=0;j<=i;j++)b.rect(x-i+2+3*j,y-3,1,7,CHPAL.r);
    for(const d of [-1,1])b.rect(x-1,y-1+d*10,3,2,TUSH2);
  }
};
// Вход из Тролльих нор ведёт сразу в погреб. Замок виден и с этой
// стороны ещё до похода в буровую. Для метки нужен доступный край.
function pitApproach(){
  const {C,rooms,shaft}=LOWER_PIT;
  if(G.taken.digThrough)return (shaft[0]+shaft[1])/2;
  const east=LAND?.id==='mine2'&&P.x>PIT_SHAFT&&Math.abs(P.y+C)<175;
  return chSeen(rooms[12])&&(east||!chSeen(rooms[11]))?PIT_SHAFT+18:PIT_SHAFT-14;
}
LOWER_PIT.places=()=>{
  const {A,B,C}=LOWER_PIT,t=G.taken;
  const marks=[
    [532,A,'Тормоз трёх пестов'],
    [PIT_LENS,A,'Световод'],
    [PIT_LAMP,A+130,t.lampLift?'Пустая клеть':'Клеть ламповщика'],
    [PIT_DRUM,A,t.rayWound?'Привод заведён':'Остановленный привод'],
    [2443,A,'Альвис · кузнец'],
    [PIT_LIT,C,t.lampLift?'Лит · ламповщик':'Записка Лита','minerLamp',t.lampLift?9:2],
    [PIT_ROSTER,C,t.pitTokens?'Восемь жетонов':'Доска ночной смены',t.pitTokens?'tale':'trail',5],
    [PIT_RUN,C,'Рычаг Крота','axe',2],
    [1887,C+72,'Железный крот'],
    [pitApproach(),C,t.digThrough?'Проход в погреб':'Завал',t.digThrough?null:'lock',12]
  ];
  for(const [j,[x,v]] of PIT_GLASS.entries())marks.push([x,A+v,['Нижнее западное','Верхнее западное','Верхнее восточное','Нижнее восточное'][j]+' зеркало']);
  for(const x of RAIL_STOPS)marks.push([x,B,'Вагонетка · '+(x===322?'запад':'восток')]);
  for(const [x,k] of RAIL_SNAGS)marks.push([x,LOWER_PIT.rail.at(x)+60,k==='bar'?'Пригнись под балкой':'Подвесной груз']);
  for(const [l] of LOWER_PIT.gaps)marks.push([l,B,'Разрыв рельса']);
  if(!t.pitQueen)marks.push([PIT_WIDOW,C,'Медная вдова']);
  for(const l of LOWER_PIT.ladders.slice(0,6)){
    marks.push([l.x,l.h0,l.locked&&!t[l.id]?'Откинуть крышку снизу':'Подъём на ярус выше']);
    marks.push([l.x,l.h1,l.locked&&!t[l.id]?'Люк заперт снизу':'Спуск на ярус ниже']);
  }
  for(const q of northPrizes('mine2'))if(!t[q.key])marks.push([q.x,q.h,'Кусок руды']);
  return marks;
};
// Блеск на нижних мостках почти у пола верхних. На самом значке
// выбираем настил с находкой, даже когда выше лежит вторая руда.
CHLAND.mine2.tap=(u,v)=>{
  const chest=northChestPick('mine2',u,v);
  if(chest)return chest;
  for(const [x,h,s,icon,dy] of LOWER_PIT.places())if(icon){
    const [a,y]=chSpot('mine2',x,h),b=CHSIGN[icon];
    if(Math.abs(u-a)>b.w/2||v<y-dy-b.h||v>y-dy)continue;
    return chPlace('mine2',x,h)?.on?{on:true,s,target:{x,h,label:s}}:{on:false};
  }
  for(const {key,x,h} of northPrizes('mine2')){
    if(G.taken[key])continue;
    const [a,y]=chSpot('mine2',x,h);
    if(Math.hypot(u-a,v-y+8.5)>4)continue;
    if(!chPlace('mine2',x,h)?.on)return {on:false};
    const s='Кусок руды';
    return {on:true,s,target:{x,h,label:s}};
  }
};
