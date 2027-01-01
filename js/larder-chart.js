'use strict';
/* На полях записной книги Лейва — медный котёл. Под заклёпками
   отмечены три припаса. Можно ткнуть в рисунок, чтобы найти полку. */
const PANTRY_SIGNS={
  loaf:chSign(['....####....','..##yo#o##..','.#yo#yo#y+#.','#yyo#yoyoo+#','#NyyyyyyoNN#','.###NNNN###.','...######...']),
  cellar:chSign(['.....#.....','...##c#....','..#cpbc##..','.#bcpcpcb#.','###########','#NNNyyNNN+#','.#N++++++#.','..#######..']),
  plum:chSign(['.......ggg.','.....g+gg..','..g...+....','...+##.##..','.##RRr#Rr#.','#R#prr#prr#','#r#Rrr#Rr+#','.#+rr++r+#.','..##++###..','....##.....'])
};
Object.assign(CHSIGN,{bread:PANTRY_SIGNS.loaf,salt:PANTRY_SIGNS.cellar,fruit:PANTRY_SIGNS.plum});
function larderTokens(){
  const {A,B,C}=LARDER;
  return [['loaf',563,A+64,'bread'],['cellar',661,B,'salt'],['plum',2557,B,'fruit']].map(([key,x,h,k],i)=>{
    if(key==='plum'&&!chPlace('burrow',x,h)?.on){
      if(chPlace('burrow',1255,C+30)?.on){x=1255;h=C+30;}
      else if(chPlace('burrow',1778,C+62)?.on){x=1778;h=C+62;}
    }
    const took=!!G.taken['dish-'+key],found=took||chPlace('burrow',x,h)?.on;
    const label=LARDER_FARE[key][0]+' · '+(took?(G.taken.plumSupper?'в пироге':'в сумке'):LARDER_FARE[key][1]);
    return {i,key,x,h,label,k,took,found,u:348+27*i,v:83};
  });
}
function larderInk(b,X,Y,r,i){
  const y=Y(r.bot),a=X(r.x0),z=X(r.x1);
  function circle(x,v,r,c=TUSH2){
    b.ellipse(x,v,r,r,c);b.ellipse(x,v,r-1,r-1,VEL[6]);
    b.set(x,v,c);
  }
  function oven(x){
    b.rect(x-4,y-22,9,10,TUSH2);b.rect(x-3,y-21,6,9,VEL[5]);
    chShape(b,[x-12,y,x-12,y-11,x-7,y-16,x+7,y-16,x+12,y-11,x+12,y],VEL[5]);
    for(let i=0;i<5;i++){
      const v=y-i*3;
      b.rect(x-11,v,23,1,TUSH2);b.rect(x-8+i%2*4,v-2,1,3,TUSH2);
    }
    b.ellipse(x,y-5,7,6,TUSH);b.rect(x-7,y-6,15,6,TUSH);
    chAt(b,CHSIGN.fire,x,y-1);
  }
  function row(x,t){
    b.rect(x-1,y-t,3,t,TUSH2);b.rect(x,y-t+2,1,t-3,VEL[5]);
    b.rect(x-3,y-t,7,2,TUSH);
  }
  if([0,5,11,14].includes(i)){
    for(let u=a+5;u<z-3;u+=10){
      const h=rn(5+11*hash2(u,i,8)),v=Y(r.hi(u*CHLAND.burrow.M.s-183));
      b.path([u-2,v+2,u,v+h,u+2,v+1],i===5?CHPAL.b:VEL[4]);
      if(i===11||i===14){
        const x=u+3,t=y-rn(h*.56);
        b.line(x,y-1,x-1,t,TUSH2);b.ellipse(x-1,t,3,2,i===14?CHPAL.r:TUSH2);
        b.set(x-2,t,VEL[7]);
      }
    }
  }
  if([1,4,6,13,14].includes(i))for(const [x,u,h,v] of LARDER.steps){
    if(h!==r.bot||x<r.x0||u>r.x1)continue;
    for(const j of [X(x)+1,X(u)-1])b.rect(j,Y(h+v),1,y-Y(h+v),TUSH2);
  }
  if([2,7,8].includes(i))oven(X(({2:1145,7:1136,8:1888})[i]));
  if(i===3){
    b.rect(a+4,y-19,z-a-8,1,TUSH);
    for(let u=a+7;u<z-3;u+=8){
      const v=y-13+u%3;b.line(u,y-19,u,v,TUSH2);
      circle(u,v+1,3,u%3?TUSH:CHPAL.r);
    }
  }
  if(i===4||i===9){
    const u=X(2364);
    for(const j of [-7,6]){
      b.rect(u+j,y-19,1,18,TUSH2);circle(u+j,y-17,4,TUSH);
    }
    b.rect(u-9,y-20,19,1,TUSH);
  }
  if(i===6){
    for(let u=a+5;u<z-3;u+=6){
      const v=y-14-rn(hash2(u,y,91)*6);
      b.line(u,v-3,u,v+5,TUSH2);b.ellipse(u,v+3,1,3,VEL[4]);
      b.set(u,v+6,TUSH);
    }
  }
  if(i===10){
    b.rect(a+3,y-10,z-a-5,2,TUSH2);
    if(!G.taken.openPantry){b.rect(a-2,y-9,2,9,TUSH);chAt(b,CHSIGN.lock,X(2462),y-4);}
  }
  if(i===12){
    for(const x of [560,767]){
      b.rect(X(x)-7,y-11,14,1,TUSH2);
      for(const d of [-3,3])circle(X(x)+d,y-15,3);
    }
    circle(X(570),y-5,4,CHPAL.r);
  }
  if(i===13){
    b.path([a+3,y-19,z-4,y-19],TUSH);
    for(let x=a+5;x<z-6;x+=7)b.path([x,y-18,x+1,y-9,x+5,y-8,x+6,y-18],x%2?TUSH2:VEL[4]);
  }
  if(i===15){
    for(const [x,w] of [[2121,8],[2492,10]]){
      const u=X(x);
      circle(u,y-w,w,TUSH2);circle(u,y-w,w-3,VEL[4]);
      for(let j=0;j<7;j++){
        const a=TAU*j/7;
        b.line(u,y-w,u+Math.cos(a)*w,y-w+Math.sin(a)*w,TUSH2);
      }
    }
  }
  if(i===16){
    for(const j of [X(2658),X(2777)])b.path([j-2,y,j,y-12,j+2,y],TUSH);
    b.rect(X(2634),y-9,19,1,TUSH);b.ellipse(X(2716),y-9,5,2,CHPAL.r);
  }
  if(i===17){
    for(const x of [3142,3316,3525,3672])row(X(x),21);
    const x=X(3420);b.path([x-9,y-21,x-5,y-8,x+5,y-8,x+9,y-21],TUSH2);
    b.ellipse(x,y-9,7,4,TUSH);b.rect(x-7,y-11,15,1,CHPAL.o);
    chAt(b,CHSIGN.fire,x,y);
  }
  if(![0,5,11].includes(i))return;
  const n=i===0?1:i===5?2:3;
  b.ellipse(14,y-7,7,7,TUSH);b.ellipse(14,y-7,6,6,VEL[7]);
  for(let j=0;j<n;j++)b.rect(15-n+j*2,y-10,1,7,CHPAL.r);
}

function larderLegend(b){
  const u=375,v=41;
  // Поварской знак. Рукоять из-под цепи, две косы на дужке и
  // круглая чаша с подвесками из старых ложек.
  const bowl=(x,y,n)=>{
    const rim=[x-34,y,x-30,y+14,x-22,y+21,x-11,y+25,x+9,y+25,x+20,y+21,x+30,y+14,x+34,y];
    chShape(b,rim,n?TUSH2:VEL[4]);
    for(let i=8;i<61;i+=4)b.line(x+i-34,y+3,x+i-33+(i<31?3:-4),y+9+rn(Math.sin(i/64*Math.PI)*9),TUSH2);
    b.ellipse(x,y,36,6,TUSH);b.ellipse(x,y-1,35,5,VEL[6]);b.ellipse(x,y,31,3,n?CHPAL.o:TUSH2);
    for(let i=0;i<18;i++)b.set(x+rn(hash2(i,6,9)*52-26),y-rn(hash2(i,12,8)*2),VEL[7]);
    const q=[];
    for(let i=0;i<=10;i++)q.push(x-30+i*6,y+7+rn(Math.sin(Math.PI*i/10)*4)+(i%2?4:0));
    b.path(q,TUSH,2);b.path(q,VEL[7]);
    for(const d of [-1,1]){
      b.ellipse(x+d*36,y+3,6,5,TUSH);b.ellipse(x+d*36,y+3,4,3,VEL[5]);
      for(let j=0;j<5;j++){
        const a=x+d*(37-j*2),v=y+2-j*6;
        b.ellipse(a,v,2,4,TUSH2);b.ellipse(a,v,1,3,VEL[6]);b.rect(a-d,v-5,1,6,TUSH);
      }
    }
  };
  b.path([u-32,15,u-23,13,u+22,13,u+32,15],TUSH,2);
  b.rect(u-20,14,39,1,VEL[6]);
  for(const d of [-1,1]){
    b.path([u+d*21,14,u+d*26,19,u+d*31,12,u+d*37,9],CHPAL.r);
    b.path([u+d*36,13,u+d*30,14,u+d*22,19],TUSH2);
    for(let i=0;i<3;i++)b.rect(u+d*(30+i*3),9,2,2,TUSH);
  }
  for(const j of [0,1,2]){
    const x=u+j*10-17;
    b.path([x,37,x-5,32,x-5,28,x+1,24,x+1,20,x-3,18],VEL[4],2);
    b.path([x,36,x-3,32,x-3,29,x+3,25,x+3,22],VEL[7]);
  }
  b.path([u+14,v,u+25,v-21,u+22,v-21,u+11,v],TUSH,2);
  b.ellipse(u+24,v-22,3,4,TUSH);b.ellipse(u+24,v-22,1,2,VEL[6]);
  bowl(u,v,!!G.taken.plumSupper);
  if(G.taken.dinnerPaw){
    b.ellipse(u+2,v+14,9,9,TUSH);b.ellipse(u+2,v+14,8,8,CHPAL.r);
    b.ellipse(u+2,v+14,6,6,TUSH2);galleyPaw(b,u+2,v+15,VEL[7]);
  }
  for(const token of larderTokens()){
    const {u:x,v:y,k,took,found}=token;
    b.line(u+rn((x-u)*.62),v+(x===u?24:21),x,y-8,TUSH2);
    b.ellipse(x,y,11,11,took?CHPAL.r:TUSH2);b.ellipse(x,y,10,10,took?CHPAL.o:VEL[4]);
    b.ellipse(x,y,9,9,TUSH);b.ellipse(x,y,8,8,found?VEL[7]:VEL[5]);
    chAt(b,CHSIGN[k],x,y+4,0);
    if(took){
      b.ellipse(x+7,y+7,4,4,TUSH);b.ellipse(x+7,y+7,3,3,CHPAL.r);
      b.path([x+5,y+7,x+7,y+9,x+9,y+5],VEL[7]);
    }
  }
  for(const d of [-1,1])b.path([u+d*34,96,u+d*12,98,u+d*6,96,u,98],TUSH2);
}
function larderSelect(u,v){
  if(G.taken.dinnerPaw&&Math.hypot(u-377,v-55)<=10){
    const s='Поварёнок · позвонить к ужину';
    return {s,on:true,target:{x:SUPPER_PLATE,h:LARDER.C,label:s}};
  }
  for(const p of larderTokens()){
    if(Math.hypot(u-p.u,v-p.v)>12)continue;
    const {label,x,h,found,key}=p;
    const s=found?label:LARDER_FARE[key].join(' · ');
    return found?{s,on:true,target:{x,h,label:s}}:{s,on:true,noPin:true};
  }
  if(Math.abs(u-375)<=34&&v>=34&&v<=66){
    const x=2821,h=LARDER.C,on=chPlace('burrow',x,h)?.on;
    const s=G.taken.plumSupper?'Готовый пирог · за жерновами':'Пирог к ужину · '+(3-larderList().length)+'/3';
    return on?{s,on:true,target:{x,h,label:s}}:{s,on:true,noPin:true};
  }
}
function larderPlaces(){
  const {A,B,C,ladders}=LARDER;
  const list=[[570,C,'Головка сыра · толкни ударом'],[1154,A,'Тихий шаг · пекарь спит'],
    [1691,A,'Звон посуды · укройся за кувшином'],[1818,B,'Спор у очага'],
    [2478,B,G.taken.openPantry?'Подъёмник открыт':'Петля кладовой · переруби верёвку'],
    [2641,B,refugeHere('leiv')?'Лейв вернулся во двор':'Лейв Лоскут',refugeHere('leiv')?null:'roof',13],
    [2821,C,G.taken.plumSupper?'Сливовый пирог испечён':'Медное блюдо · '+(3-larderList().length)+'/3','bowl',2],
    [SUPPER_PLATE,C,'Медная сковорода · позвонить к ужину'],
    [KETTLE_X,C,'Котёл Поварихи · прыжок спасает от кипятка']];
  for(const q of larderTokens())list.push([q.x,q.h,q.label,q.took?null:q.k,2]);
  for(const l of ladders){
    const shut=l.locked&&!G.taken[l.id];
    list.push([l.x,l.h0,shut?'Открыть короткий путь':'Подняться']);
    list.push([l.x,l.h1,shut?'Люк заперт снизу':'Спуститься']);
  }
  return list;
}
