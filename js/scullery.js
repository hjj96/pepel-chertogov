'use strict';
function larderInit(s,foes){
  const {A,B,C}=LARDER;
  for(const f of foes)if(f.saga==='cook'){f.on=C;f.y=-C;f.ledge=floorFor(f.x,C);}
  const add=(k,x,on,keepTo)=>foes.push(sagaFoe(k,x,{on,keepTo}));
  const troll=(...a)=>{const t=new Potboy(...a);foes.push(t);return t;};
  add('spider',622,A,[305,695]);add('spider',718,A,[480,821]);
  troll(1154,A,0,'sleep',-1,[945,1385]);
  add('spider',2160,A,[1994,2307]);add('spider',2216,A,[2015,2328]);
  const l=troll(1697,B,1,'row',1,[1570,2000]),r=troll(2033,B,2,'row',-1,[1745,2191]);
  add('spider',555,B,[480,713]);add('longlegs',980,B,[749,1013]);
  add('spider',294,C,[181,477]);add('spider',717,C,[570,851]);
  add('longlegs',793,C,[647,919]);add('spider',978,C,[750,1061]);
  troll(1964,C,3,'sleep',1,[1532,1998]);
  troll(2251,C,4,'idle',-1,[2106,2531]);
  Object.assign(s,{dishes:[],row:[l,r],line:0,reply:0,serving:0,cheese:{x:570,a:0,v:0,seen:new Set()},
    hooks:[1506,1572,1669,1714,1816,1891].map((x,i)=>({x,y:-A-[128,141,117,129,145,116][i],n:i%3})),
    lock:G.taken.openPantry?1:0});
  wallBy('dry-room').off=!!s.lock;
}
function larderBack(s,X,Y,w){
  galleyCat(s,X,Y,w);
  larderKitchenware(s,X,Y,w);larderLock(s,X,Y,w);
  larderCheese(s,X,Y,w);larderPlinth(s,X,Y,w);
  for(const [x,h] of LARDER.embers){
    const u=X(x),v=Y(-h);if(u<-94||u>w+94||v<-30||v>V.h+91)continue;
    for(const i of [-1,0,1])fireSm.put(u+i*19,v,.19*x+.13*i,i?.82:1);
    addLight(x,-h-9,127,'#ff912b',.83+Math.sin(7*G.ft+x)*.07,.3);
  }
  for(const [x,h,n] of LARDER.fume){
    if(X(x)<-61||X(x)>w+61||Y(-h)<0||Y(-h)>V.h+n)continue;
    smokeAt(X,Y,x,-h,11,n,.23);
  }
  kettleDraw(s,X,Y,w);
}

// За стеной большой барабан выбирает два локтя за один локоть тяги.
function larderPull(s){return 40*smooth(s.lock);}
function larderLock(s,X,Y,w){
  const u=X(2517),v=Y(-LARDER.B);
  if(u< -24||u>w+64||v<0||v>V.h+124)return;
  const gate=made('larder-slide',()=>{
    const b=new Buf(33,84),k=KITCH.oak,r=KITCH.iron;
    for(const a of [5,13,21]){
      b.rect(a,0,8,79,k[1]);b.rect(a+1,0,7,78,k[3]);
      b.rect(a+1,0,1,77,k[5]);
      for(let j=0;j<68;j+=13){
        const q=hash2(a,j,48);
        b.line(a+2+q*4,j,a+2+3*q,j+10,k[q<.58?4:2]);
      }
    }
    for(const t of [9,40,67]){
      b.rect(3,t,27,9,r[0]);b.rect(4,t+1,25,6,r[3]);b.rect(5,t+1,21,1,r[5]);
      for(const x of [6,14,24]){
        b.rect(x,t+3,3,3,r[1]);b.set(x,t+3,r[7]);
      }
    }
    b.rect(12,40,10,14,r[1]);b.rect(13,40,8,10,r[5]);b.ellipse(17,44,2,2,r[1]);b.rect(16,45,2,6,r[1]);
    return b.outline(EDGE).canvas();
  });
  const pull=larderPull(s),a=rn(2*pull),l=u-39;
  if(a<80)g.drawImage(gate,0,a,33,84-a,u-17,v-79,33,84-a);
  const end=v-35-rn(pull);
  northPixel(l-2,v-82,5,end-v+87,'#201510');
  for(let y=end;y>=v-82;y-=4){
    northLine(l-1,y,l+1,y+2,'#ac804e',2);northPixel(l-1,y,2,1,'#ebc382');
  }
  if(G.taken.openPantry){
    northLine(l-2,end+3,l-3,end+6,'#a37445');
    northLine(l,end+3,l,end+5,'#c49354');
    northLine(l+1,end+3,l+3,end+7,'#8e6239');
    return;
  }
  const r=l+rn(Math.sin(G.ft*2.85)*1.5);
  for(const z of [-1,1]){
    northLine(l,v-30,r+z*5,v-21,'#261412',3);
    northLine(r+z*5,v-21,r,v-15,'#2c1710',3);
    northLine(l,v-30,r+z*5,v-21,'#c89452',1);
    northLine(r+z*5,v-21,r,v-15,'#e1ba7a',1);
  }
  northPixel(l-4,v-35,9,7,'#2e1010');northPixel(l-3,v-35,7,5,'#bf4330');
  northPixel(l-5,v-35,9,1,'#f8b86c');northLine(l+1,v-34,l+12,v-26,'#a72f20',3);
  if(Math.abs(P.x-2478)<120&&Math.abs(P.y+LARDER.B)<74){
    const t=G.ft%1.56;
    if(t<.42){
      const size=rn(Math.sin(t/.42*Math.PI)*6);
      northPixel(l-size,v-32,2*size+1,1,'#ffec93');northPixel(l,v-32-size,1,2*size+1,'#fff6bb');
    }
  }
}
// Нижнюю петлю можно срубить перед створкой. Двойной блок снаружи
// кладки остаётся над проёмом, когда створка уходит за притолоку.
function larderWinch(s,X,Y,w){
  const u=X(2517),v=Y(-LARDER.B),l=u-39,y=v-88;
  if(u< -24||u>w+64||y< -20||y>V.h+16)return;
  const frame=made('larder-frame',()=>{
    const b=new Buf(71,31),m=KITCH.iron,r=KITCH.oak;
    joist(b,3,65,10,11,2478,{r});
    for(const x of [6,61]){
      b.rect(x-3,8,7,15,m[1]);b.rect(x-2,9,5,12,m[3]);
      b.rect(x-2,9,5,1,m[5]);b.rect(x-1,13,3,4,m[1]);b.rect(x-1,13,2,2,m[6]);
    }
    // Канат ложится на обод обоих блоков и входит в паз противовеса.
    for(const [dy,c,n] of [[0,r[0],5],[-1,r[4],3],[-2,r[7],1]]){
      const path=[14,27,14,15,16,10,22,7,45,7,51,10,53,15,53,27];
      for(let j=1;j<path.length;j+=2)path[j]+=dy;
      b.path(path,c,n);
    }
    for(const x of [22,45]){
      b.ellipse(x,15,8,8,m[1]);b.ellipse(x,15,7,7,r[4]);
      b.ellipse(x,15,5,5,r[1]);b.rect(x-2,8,4,1,r[6]);
    }
    // За нижней щекой уходит створка. Скоба каната сидит над щелью.
    b.rect(37,23,32,7,m[0]);b.rect(38,24,30,4,m[3]);b.rect(38,24,30,1,m[5]);
    for(const x of [40,64]){b.rect(x,25,2,2,m[1]);b.set(x,25,m[6]);}
    b.rect(48,25,11,4,m[1]);b.rect(49,25,9,1,m[5]);b.rect(52,25,3,2,r[4]);
    return b.outline(EDGE).canvas();
  });
  const wheel=made('larder-pulley',()=>{
    const b=new Buf(19,19),m=KITCH.iron,r=KITCH.oak;
    for(const [x,y] of [[9,4],[5,5],[4,9],[5,13]])b.line(x,y,18-x,18-y,r[4],2);
    b.ellipse(9,9,4,4,m[1]);b.ellipse(9,9,3,3,m[4]);
    return b.canvas();
  });
  g.drawImage(frame,l-14,y-15);
  for(const x of [l+8,u-8]){
    g.save();g.translate(x+.5,y+.5);g.rotate(larderPull(s)/8+(x===u-8?.31:0));
    g.drawImage(wheel,-9.5,-9.5);g.restore();
    northPixel(x-1,y-1,3,3,'#201612');northPixel(x-1,y-1,2,1,'#ad885c');
  }
}
function larderCheese(s,X,Y,w){
  const q=s.cheese,u=X(q.x),v=Y(-LARDER.C);
  if(q.gone||u< -46||u>w+46||v<0||v>V.h+89)return;
  if(!q.raw){
    const b=new Buf(76,75);
    cheeseWheel(b,35,37,30,817,5);
    q.raw=b;q.cv=b.outline(EDGE).canvas();
    // Вращается рисунок среза. Толщина головки видна справа при любом угле.
    const face=new Buf(57,57);
    face.ellipse(28,28,27,27,(x,y)=>b.get(x+7,y+9));
    q.face=face.canvas();
  }
  northPixel(u-21,v-1,44,2,'#1b1009');
  g.drawImage(q.cv,u-37,v-67);
  g.save();g.translate(u-1.5,v-29.5);g.rotate(q.a);
  g.drawImage(q.face,-28.5,-28.5);g.restore();
}
function larderPlinth(s,X,Y,w){
  const u=X(2821),v=Y(-LARDER.C),hot=G.taken.plumSupper;
  if(u< -50||u>w+50||v<0||v>V.h+94)return;
  const k=made('larder-offer'+(hot?1:0),()=>{
    const b=new Buf(67,63);
    larderTray(b,10,56,60,30,{small:true});
    kitchenBowl(b,33,30,39,1,KITCH.patina);
    if(hot){
      kitchenLoaf(b,33,24,713,32,12);
      for(const [x,y] of [[27,15],[38,16],[31,19]]){
        b.ellipse(x,y,3,2,KITCH.plum[3]);b.rect(x-1,y-1,2,1,KITCH.plum[7]);
      }
    }else{
      b.rect(17,21,31,2,KITCH.iron[4]);b.rect(16,20,23,1,KITCH.iron[7]);
      b.ellipse(34,20,4,2,KITCH.bronze[3]);b.rect(33,15,3,4,KITCH.bronze[5]);
      b.rect(32,14,6,2,KITCH.milk[5]);
    }
    return b.outline(EDGE).canvas();
  });
  g.drawImage(k,u-33,v-60);
  if(hot)smokeAt(X,Y,2822,-LARDER.C-47,5,37,.37);
  else if(Math.abs(P.x-2821)<95&&Math.abs(P.y+LARDER.C)<70){
    const q=v-57+rn(Math.sin(G.t*2)*2);
    northPixel(u-2,q,6,1,'#f4cd74');northPixel(u,q-3,1,7,'#fff7d3');
  }
}
function larderKittenSide(){return G.taken.lidRight?-1:1;}
function larderKittenX(x){return x+larderKittenSide()*24;}
function larderLidX(x){return x-larderKittenSide()*31;}
function larderKitten(s,x,y){
  // Сначала слетает крышка. Из-под неё в свободную сторону
  // выпрыгивает поварёнок, на полу оборачивается к гостю.
  const k=1-(s.lid||0)/.68,d=larderKittenSide();
  const u=rn(lerp(x,larderLidX(x),k)),h=rn(13+k*(144*(1-k)-11));
  g.save();g.translate(u,y-h);g.rotate(-d*k*TAU);
  northPixel(-15,-1,30,3,'#211821');northPixel(-14,-1,28,1,'#b1aa8e');
  northPixel(-12,-2,24,1,'#615f55');northPixel(-4,-5,9,4,'#352424');northPixel(-3,-6,6,2,'#c68554');
  g.restore();
  if(k<.22||s.mews!=null)return;
  const t=Math.min(1,(k-.22)/.63),a=rn(lerp(x+d*4,larderKittenX(x),t));
  const dip=G.calm?0:rn(2*Math.sin(Math.PI*smooth((k-.85)/.15)));
  const face=P.x>larderKittenX(NORTH_TALES.burrow[0])?1:-1;
  const v=y+rn(2*(1-t)-104*t*(1-t));
  g.save();
  if(t<.5){g.beginPath();g.rect(x-61,y-87,122,74);g.clip();}
  northPet(a,v,false,'burrow',s,t<1?d:face,dip,t<1?Math.sin(Math.PI*t):0);
  g.restore();
}
