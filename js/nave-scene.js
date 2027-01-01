'use strict';
/* Две вещи соединяют этажи физически. Битый колокол оставляет в полу
   привязанную к балке цепь. По водосбросу видно, сколько времени
   осталось на поиск гребня. Все часы останавливаются вместе с игрой. */
const NAVE_BRONZE=ramp('#140f0f #271814 #483122 #69462c #966335 #c48e4b #e8bc69 #ffe796');
const NAVE_ENAMEL=ramp('#0b181a #132528 #204043 #2d5551 #44816d #689f83 #92c3a2 #b2dbc2');
const NAVE_CORD=1399,NAVE_BELL=1540,NAVE_MILL=1911,NAVE_COMB=1111,NAVE_VEIL=469;
const naveChain=NAVE.ladders[4];
naveChain.hatch=false;
naveChain.hidden=()=>!G.taken.sunkenBell;

/* У подножия старого ярла. Рядом с его ступней выкопана маленькая
   гробница, только новая арка и огонь пишутся поверх старого слоя. */
{
  const rear=LANDS.tomb.back;
  LANDS.tomb.back=function(X,Y,w,dt,SX,SY){
    rear.call(this,X,Y,w,dt,SX,SY);
    const x=X(2357),y=Y(-F4);
    if(x<-95||x>w+95||y<0||y>V.h+140)return;
    const cv=made('nave-stair',()=>{
      const b=new Buf(117,121),u=58,v=117;
      const stone=TOMB.blue;
      for(const d of [1,-1]){
        boulderOf(b,u+d*35,v+1,36,d<0?37:46,523+d,{r:stone,moss:.3});
        boulderOf(b,u+d*30,v,27,d<0?71:75,27-d,{r:stone,moss:.16});
      }
      belowGate(b,u,v,46,true);
      for(const d of [1,-1]){
        boulderOf(b,u+d*43,v,27,19,233+d,{r:stone,moss:.41});
        deadcaps(b,u+d*34,v,5,378+d);
        linkUp(b,u+d*25,v-72,v-9);
        b.rect(u+d*25-3,v-65,6,7,HUE.iron[1]);b.set(u+d*25,v-64,HUE.iron[5]);
      }
      b.path([u-8,v-60,u,v-51,u+8,v-60],NAVE_BRONZE[4],2);
      b.path([u-7,v-61,u,v-53,u+7,v-61],NAVE_BRONZE[6]);
      b.rect(u-1,v-78,3,14,HUE.iron[3]);b.rect(u-1,v-76,1,11,HUE.iron[4]);
      b.rect(u-6,v-80,13,3,HUE.iron[1]);b.rect(u-4,v-77,9,2,NAVE_BRONZE[2]);
      b.rect(u-7,v-81,15,2,NAVE_BRONZE[4]);b.rect(u-5,v-81,11,1,FROST[2]);
      for(const d of [-1,1])b.set(u+d*5,v-78,NAVE_BRONZE[5]);
      return b.outline(EDGE).canvas();
    });
    g.drawImage(cv,x-58,y-117);
    fireCold.put(x,y-80,201,.75);
    addLight(2357,-F4-87,111,'#95dce8',.72+.05*Math.sin(G.ft*4),.26);
  };
}
function naveLoft(b,y){
  const m=HUE.iron,l=NAVE_CORD,r=NAVE_BELL;
  for(const [x,z,h] of [[1283,1427,37],[1600,1663,32]]){
    const t=y-h;
    for(const d of [1,-1]){
      const u=d>0?x+14:z-15;
      beam(b,u,y,u,t+3,7,u);
      beam(b,u,y-9,u+d*24,t+9,5,u+19);
      cramp(b,u-5,y-12,10,6);
    }
    beam(b,x,t+10,z,t+10,8,x+4);
    beam(b,x,t+3,z,t+3,7,x);
    for(const a of [x+9,z-15]){
      b.rect(a,t,6,15,m[2]);b.rect(a,t,6,1,m[5]);b.rect(a+4,t+2,1,11,m[3]);
      b.set(a+2,t+3,m[5]);b.set(a+2,t+9,m[5]);
    }
  }
  for(const x of [1367,1581]){
    beam(b,x,y-177,x,y-92,8,x);
    beam(b,x,y-101,x+(x<1400?46:-43),y-149,8,x+901);
  }
  beam(b,1340,y-149,1618,y-149,13,461);
  for(const x of [1367,1474,1581]){
    b.rect(x-4,y-156,9,15,m[2]);b.rect(x-3,y-156,7,1,m[5]);
    for(const n of [147,153])b.rect(x-1,y-n,3,2,m[4]);
  }
  for(const x of [l,r]){
    b.rect(x-4,y-159,9,21,m[1]);b.rect(x-3,y-159,7,21,m[3]);
    for(const d of [-1,1]){
      const u=x+d*12;
      b.rect(u-2,y-155,5,13,m[1]);b.rect(u-1,y-154,3,11,m[3]);
      b.rect(u-1,y-154,2,2,m[5]);b.set(u,y-145,m[4]);
    }
  }
  // Боковой шнур удерживает коромысло. Видно место обвязки.
  for(const x of [l-7,l+6])pole(b,x,y-72,y-37,5);
  beam(b,l-14,y-63,l+15,y-63,5,5211);
}
function naveBellArt(){
  return made('nave-funeral-bell',()=>{
    const b=new Buf(94,90),x=47,y=78;
    sculpt(b,x,y,93,76,(X,B,m)=>{
      const c=clay(X,B,90),p=stoneMat(NAVE_ENAMEL);
      const profile=[[0,42],[2,43],[4,43],[6,42],[8,37],[11,35],[12,35],[13,32],[17,29],
        [28,25],[43,22],[49,22],[50.5,23],[52,23],[53,22],[57,22],[60,18],[62,12],[63,7],[64,7]];
      for(let i=1;i<profile.length;i++)volHide(profile.slice(i-1,i+1).map(([v,r])=>clayRing(c,v,0,0,r,r,r,64)),
        i===6||i===13?p:m,{v:[2,4,8,12,14,16].includes(i)?.8:-.35});
      for(let j=-5;j<=5;j++){
        const a=j*.266;
        const at=(d,h,r)=>c.at(Math.cos(a+d)*r,h,Math.sin(a+d)*r);
        volLine([at(0,39,23.8),at(.09,33,25.1),at(0,27,26.8),at(-.09,33,25.1),at(0,39,23.8)],m,1,2.4);
        volLine([at(0,39,24.5),at(.09,33,25.6),at(0,27,27.3)],m,5.9,1.3);
        volLine([at(0,30,26.8),at(0,36,25.1)],p,5,2);
        volLine([at(-.10,45,23.1),at(0,43,23.1),at(.10,45,23.1)],m,1.2,1.5);
      }
      for(const d of [-1,1])clayTube([c.at(0,61,14*d),c.at(0,69,11*d),c.at(0,72,5*d),c.at(0,63,0)],[[0,3.8],[1,2.8],[2,2.3],[3,3]],m);
    },{r:NAVE_BRONZE,free:true,seed:733,age:{amp:.68},rim:.9});
    b.ellipse(x,y-1,41,3,hex('#160f0c'));
    b.rect(x-2,y-2,5,6,HUE.iron[3]);b.ellipse(x,y+5,6,5,NAVE_BRONZE[2]);b.ellipse(x+1,y+4,4,4,NAVE_BRONZE[4]);
    b.set(x+2,y+2,NAVE_BRONZE[7]);
    return b.outline(INK).canvas();
  });
}
const NAVE_CORD_HINT='На мостках виден красный узел. Он держит колокол.';
const NAVE_CORD_NOTE='На верёвке свежая зарубка. Переруби красную обвязку, когда стража встанет под колоколом.';
function naveCut(s,x0,x1,y0,y1){
  if(s.bell||G.taken.sunkenBell||x0>NAVE_CORD+5||x1<NAVE_CORD-5||y0> -NAVE.A-57||y1< -NAVE.A-121)return 0;
  s.bell=.001;
  if(s.legend===NAVE_CORD_HINT||s.legend===NAVE_CORD_NOTE)s.legendT=0;
  snd('rip',NAVE_CORD);snd('chain',NAVE_BELL);
  for(let i=0;i<14;i++)part(NAVE_CORD,-NAVE.A-71,rnd(-31,45),rnd(-92,0),.66,pick(HUE.wood.slice(3)),{g:234});
  return 1;
}
function naveCrash(s){
  const x=NAVE_BELL,y=-NAVE.A;
  s.bell=0;s.crash=1.5;G.taken.sunkenBell=1;naveChain.off=false;
  snd('hall',x);snd('slam',x);snd('crumble',x);FX.ring(x,y-9,107,'#ffe7a4',.67);
  shake(8);kick(2,7);
  for(const f of G.foes)if(!f.dead&&Math.abs(f.y-y)<71&&Math.abs(f.x-x)<111){
    if(f.state==='sleep')f.rise?.();
    northWound(f,Math.abs(f.x-x)<64?410:90,{poise:118,heavy:true,cut:-56,dir:Math.sign(f.x-x)||1,push:171,w:2.6});
  }
  for(const f of s.bones)if(Math.abs(f.y-y)<74&&Math.abs(f.x-x)<149)f.broken=true;
  smite(x-61,x+61,y-46,y+6,1,2.8,null,{blast:true,from:x});
  if(Math.abs(P.x-x)<53&&Math.abs(P.y-y)<72)northDamage('rock',{x:x-1,dmg:35,stam:44,unblock:true});
  for(const d of [-1,1]){
    FX.sparks(x,y-9,d,22);FX.stone(x+28*d,y-8,20,126);
    for(let i=0;i<19;i++)part(x+6*d,y-9,d*rnd(32,138),rnd(-145,-27),rnd(.4,.99),pick(NAVE_BRONZE.slice(2,7)),{g:298});
  }
  northTell('Колокол проломил пол. По цепи можно спуститься прямо к затопленному нефу.',5.8);
  northMark('bone',x,NAVE.A,'Цепь под колоколом');saveGame();
}
function naveLoftDraw(s,X,Y){
  const a=X(NAVE_CORD),r=X(NAVE_BELL),y=Y(-NAVE.A);
  if(a>V.w+69||r<-61||y< -18||y>V.h+181)return;
  const t=s.bell||0,gone=!!G.taken.sunkenBell,drop=smooth((t-.39)/.56);
  // Шнур ложится на обод обоих блоков. Последние звенья
  // разматываются по инерции, когда разбивается бронзовый венец.
  const length=r-a+124,spent=gone?length:rn(length*smooth(t/.94));
  const tail=gone?Math.min(71,rn((1.5-s.crash)*242)):0;
  for(const x of [a,r]){
    const turn=x===a?Math.min(106,spent)/12:spent/12+tail/8;
    g.save();g.translate(x+.5,y-148.5);g.rotate(G.calm?0:turn);
    g.drawImage(pulleyArt(),-12.5,-12.5);g.restore();
  }
  const h=rn(Math.pow(clamp((t-.39)/.56,0,1),2)*60);
  const v=gone?y-81+tail:y-141+h;
  const tilt=G.calm||gone?0:(t?Math.sin(21*t)*.111:Math.sin(G.ft*1.6)*.034);
  const slack=rn(Math.sin(drop*Math.PI)*9),cs=Math.cos(tilt),sn=Math.sin(tilt);
  for(const d of [-1,1]){
    const top=r+d*8;
    const u=r-slack+d*8*cs-6*sn,w=v+6*cs+d*8*sn;
    // Отсчёт звеньев ведём от уха колокола, чтобы цепь не росла снизу.
    chainTo(top+.5,y-149+(h+tail)%6,u+.5,w);
    northPixel(top-2,y-144,5,5,'#17171b');northPixel(top-1,y-144,3,4,'#615954');
    northPixel(top,y-143,1,1,'#b19b7c');
    if(gone){
      northPixel(top-2,w-3,5,6,'#17171b');northPixel(top-1,w-2,3,4,'#615954');
      northPixel(top,w-1,1,1,'#b19b7c');
    }
  }
  if(!gone){
    const cv=made('nave-stone-seal',()=>{
      const b=new Buf(33,18),r=TOMB.stone;
      b.rect(0,0,33,8,r[2]);b.rect(1,1,31,2,r[5]);b.rect(3,8,27,9,r[1]);b.rect(4,8,23,7,r[3]);
      b.path([12,1,17,5,14,9,19,12,16,15],r[0]);
      b.rect(6,7,3,7,r[2]);b.rect(22,7,3,7,r[2]);return b.canvas();
    });
    g.drawImage(cv,r-16,y);
  }
  if(gone){
    const cv=made('bell-shards',()=>{
      const b=new Buf(123,36),m=NAVE_BRONZE;
      for(const d of [-1,1]){
        const x=61+d*14;
        for(let i=0;i<6;i++){
          const a=x+d*(5+i*4),h=i>3?5:12-i;
          b.poly([a-5,34,a,34-h,a+7,34],m[2+i%2]);
          b.line(a,34-h,a+5,32,m[5]);
        }
        const u=x+30*d;
        b.poly([u,34,u-19*d,34,u-12*d,27,u-9*d,22,u-2*d,25,u+d*5,12,u+d*9,13,u+3*d,31],m[3]);
        b.path([u-17*d,33,u+2*d,31,u+8*d,13],m[5],2);
        b.path([u-13*d,28,u-8*d,22,u,26,u+4*d,13],m[1],1);
      }
      return b.outline(INK).canvas();
    });
    g.drawImage(cv,r-61,y-35);
    return;
  }
  // Обрезанный конец проходит по ребру шкива. До удара сам шнур
  // совпадает с полосой, на которой naveCut проверяет клинок.
  const path=[[a,y-65],[a,y-121],[a-12,y-149],[a-9,y-158],[a,y-161],[r,y-161],[r+9,y-158],[r+12,y-149]];
  let left=spent;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,w]=path[i],n=Math.hypot(u-x,w-z);
    if(left>=n){left-=n;continue;}
    const X=lerp(x,u,left/n),Y=lerp(z,w,left/n);
    northLine(X-1,Y-1,u-1,w-1,'#24160d',3);
    northLine(X,Y,u,w,'#bc8f55');
    left=0;
  }
  if(t===0){
    for(let i=0;i<5;i++)northPixel(a-6,y-72+i*3,11,2,i%2?'#ae5532':'#f3bf78');
    northLine(a-6,y-75,a+4,y-56,'#9b2518',3);
    addLight(NAVE_CORD,-NAVE.A-68,39,'#ffb261',.38+.10*Math.sin(G.ft*4),.13);
  }
  g.save();g.translate(r-slack,v);g.rotate(tilt);g.drawImage(naveBellArt(),-47,-3);g.restore();
  if(t>0)for(let j=-43;j<44;j+=5)northPixel(r+j,y-4,4,2,t%.18<.09?'#efba66':'#b85523');
}


/* Водосброс. Колесо между двумя опорами. Нижние доски утоплены
   в желоб, над верхней лопастью выступает конец каменного лотка. */
function naveMill(b,y,t){
  const x=NAVE_MILL,m=HUE.iron,r=HUE.carve,T=NAVE_ENAMEL;
  for(let i=0;i<5;i++){
    const u=x-56+i*22;
    beam(b,u,y-14,u+16,y-64,5,721+i);
    pole(b,u,y-68,y,7);
    b.rect(u-1,y-61,9,7,m[2]);b.rect(u,y-61,6,2,m[4]);
  }
  beam(b,x-57,y-58,x+54,y-58,12,324);
  for(const [a,w] of [[x-55,29],[x-49,19]]){
    b.rect(a,t,w,y-114-t,r[1]);b.rect(a+4,t,w-7,y-114-t,T[2]);
    for(let d=t;d<y-121;d+=17){
      b.rect(a-2,d,w+4,7,r[2]);b.rect(a-2,d,w+4,1,r[4]);b.rect(a,d+2,2,2,r[5]);
    }
  }
  b.rect(x-63,y-127,46,16,r[1]);b.rect(x-62,y-126,45,11,r[3]);b.rect(x-62,y-126,44,2,r[6]);
  b.rect(x-48,y-121,26,10,r[0]);b.rect(x-44,y-120,19,9,T[2]);
  for(let j=0;j<3;j++)b.rect(x-45+j*10,y-123,2,13,m[3]);
  beam(b,x+39,t,x+39,y-128,8,x+39);cramp(b,x+34,y-158,10,8);
  b.rect(x-53,y-11,100,10,r[0]);b.rect(x-52,y-10,98,4,T[2]);
  cramp(b,x+24,y-14,10,7);
  for(const a of [x-50,x+42]){
    b.rect(a,y-18,8,18,r[2]);b.rect(a,y-18,7,2,r[5]);b.rect(a+5,y-16,2,12,r[4]);
  }
}
function naveWheel(){
  return made('nave-wheel',()=>{
    const b=new Buf(117,117),r=HUE.wood,m=HUE.iron;
    bigWheel(b,58,58,46,1901);
    for(let j=0;j<16;j++){
      const a=TAU*(j+.5)/16,c=Math.cos(a),s=Math.sin(a);
      const pt=(u,v)=>[rn(58+c*u-s*v),rn(58+s*u+c*v)];
      beam(b,...pt(42,0),...pt(53,0),4,661+j);
      beam(b,...pt(53,-7),...pt(53,7),6,981+j);
      b.line(...pt(55,-7),...pt(55,7),r[5]);
      for(const d of [4,49,42]){
        const [u,v]=pt(d,0);
        b.ellipse(u,v,1.8,1.8,m[1]);b.set(u+1,v,m[5]);
      }
    }
    b.ellipse(58,58,11,11,m[1]);b.ellipse(58,58,9,9,m[3]);
    b.ellipse(58,58,7,7,m[2]);
    for(let j=0;j<7;j++){
      const a=TAU*j/7;
      b.rect(57+8*Math.cos(a),57+8*Math.sin(a),2,2,m[5]);
    }
    return b.outline(INK).canvas();
  });
}
function naveMillDraw(s,X,Y){
  const x=X(NAVE_MILL),v=Y(-NAVE.B);
  if(x<-79||x>V.w+80||v<-2||v>V.h+159)return;
  const k=s.drain,t=G.calm?0:G.ft,wind=G.calm?0:s.spin;
  g.save();
  // Блок затвора на отдельной тяге. Лопасти не должны задевать обод.
  const shift=rn(12*smooth(k)),z=v-140,u0=x+49,v0=z+14+shift;
  chainTo(x+29.5,z+5-shift%6,x+29.5,v-10);
  chainTo(u0+.5,z+shift%6,u0+.5,v0);
  g.save();g.translate(x+39.5,z+.5);g.rotate(shift/10);
  g.drawImage(pulleyArt(),-12.5,-12.5);g.restore();
  northPixel(u0-2,v0-2,5,4,'#342821');northPixel(u0-4,v0,9,13,'#16171a');
  northPixel(u0-3,v0+1,7,10,'#514436');northPixel(u0+1,v0+2,2,9,'#806650');
  for(const d of [1,9]){
    northPixel(u0-5,v0+d,11,2,'#655f57');northPixel(u0+1,v0+d,2,1,'#b19e7f');
  }
  fallsAt(x-48,v-112,v-9,24,.23+.2*k,1.27+k*.6);
  g.globalAlpha=1;
  g.save();g.translate(x+.5,v-58.5);g.rotate(rn(wind*90)/90);g.drawImage(naveWheel(),-58.5,-58.5);g.restore();
  fallsAt(x-45,v-111,v-9,6,.46+.32*k,.55+k);
  fallsAt(x-28,v-111,v-9,3,.37,.74+k);
  g.globalAlpha=1;
  for(let j=0;j<5;j++)northPixel(x-54,v-8+j,102,1,['#607f7f','#274e56','#173338','#2d5051','#121a20'][j]);
  for(let i=0;i<36;i++){
    const e=(t*(i%2?.87:1.55)*(1+k)+i*.371)%1,off=38*Math.sin(i*10.1);
    g.globalAlpha=Math.min(.91,(1-e)*1.3);
    northPixel(x+off+Math.sin((i+1)*1.9)*e*12,v-8-rn((.4+.62*Math.sin(i*.25))*Math.sin(e*Math.PI)*(8+k*11)),2,2,i%3?'#a1c9ca':'#5b9294');
  }
  g.globalAlpha=1;
  northPixel(x-6,v-65,13,13,'#100d0b');northPixel(x-4,v-64,11,11,'#64503c');northPixel(x-3,v-64,10,2,'#b29770');
  northPixel(x-7,v-52,14,52,'#1b1715');northPixel(x-5,v-51,11,49,'#433323');northPixel(x+3,v-51,2,49,'#836146');
  for(const d of [-1,1]){
    northLine(x-3,v-40,x+d*17-3,v-6,'#1d1914',6);northLine(x,v-37,x+d*17,v-3,'#735439',2);
  }
  const angle=lerp(.72,-.86,smooth(k)),u=x+rn(26*Math.sin(angle)),y=v-20-rn(26*Math.cos(angle));
  northLine(x-3,v-23,u-3,y-3,'#1d1913',6);northLine(x-1,v-21,u-1,y-1,'#a1784e',3);
  northPixel(u-5,y-3,10,8,'#2c140f');northPixel(u-4,y-2,8,6,k>.7?'#79baac':'#a83922');
  northPixel(u-3,y-2,7,1,'#ffecb3');
  northPixel(x-5,v-24,10,9,'#292321');northPixel(x-3,v-23,7,7,'#8e7758');northPixel(x-2,v-22,4,4,'#48463e');
  addLight(NAVE_MILL+u-x,-NAVE.B+y-v,92,k>.7?'#95cad8':'#eab978',.56,.14);
  g.restore();
}
function naveBanks(b,y){
  const r=HUE.carve;
  for(const [a,d] of [[780,1],[1436,-1]]){
    for(let i=0;i<4;i++){
      const u=a+d*(i*4-1),k=10+i;
      boulderOf(b,u,y+1,k+3,33-i*7,u,{r,moss:.43});
    }
    for(const j of [9,20]){
      b.rect(a-j*d-12,y-j,25,9,r[2]);b.rect(a-j*d-12,y-j,25,1,r[5]);
    }
  }
  // Два каменных льва на опорах спускают воду за надгробия.
  for(const x of [972,1242]){
    const v=y-132;
    for(const u of [x-9,x+9]){
      linkUp(b,u,v-49,v+2);
      cramp(b,u-3,v-53,7,6);
    }
    b.rect(x-17,v-10,34,26,r[1]);b.rect(x-16,v-10,32,1,r[5]);
    b.ellipse(x,v+2,15,12,r[3]);b.ellipse(x,v+3,8,13,r[4]);
    for(const d of [-1,1]){
      b.poly([x+3*d,v-3,x+13*d,v-14,x+12*d,v+1],r[4]);
      b.path([x+d,v,x+9*d,v-3,x+13*d,v-1],r[1],3);
      b.rect(x+6*d-1,v,2,2,r[6]);
      b.path([x+4*d,v+1,x+10*d,v+5,x+8*d,v+10],r[2],2);
      b.line(x+3*d,v+1,x+8*d,v+4,r[5]);
    }
    b.ellipse(x,v+10,9,7,r[1]);b.ellipse(x,v+11,7,6,TOMB.deep);
    b.path([x-3,v+4,x,v+6,x+3,v+4],r[0],2);
  }
}
function naveBridal(b,x,y){
  const r=TOMB.stone,m=NAVE_BRONZE;
  const base=y-14;
  for(let i=0;i<4;i++){
    const v=base+4*i;
    b.rect(x-27-i,v,54+2*i,4,r[1]);b.rect(x-27-i,v,54+2*i,1,r[5]);
  }
  for(const u of [x-13,x,x+13]){
    b.rect(u-2,base-41,5,40,r[2]);b.rect(u+1,base-40,1,39,r[4]);
  }
  for(let j=0;j<9;j++){
    const w=19+j;
    b.rect(x-w,base-37-j,2*w,1,r[3+(j===8?3:j%4===0?1:0)]);
  }
  b.ellipse(x,base-46,27,4,r[3]);b.ellipse(x,base-47,25,3,TOMB.blue[5]);
  b.ellipse(x+2,base-47,12,1,TOMB.blue[7]);
  // Фата висит на трёх гвоздиках над купелью. Верх уцелел.
  for(let i=-21;i<=21;i++){
    const l=20+Math.abs(i)*1.49+rn(vnoise(i/3,1,584)*5),u=x+i;
    b.rect(u,base-102,1,l,r[clamp(4+rn(1.7*Math.sin(i*.59)),2,6)]);
    b.set(u,base-103+l,m[4]);
  }
  b.rect(x-24,base-104,49,3,m[2]);b.rect(x-23,base-104,47,1,m[5]);
  for(const i of [-17,0,17])b.rect(x+i,base-103,2,4,m[6]);
}
function naveSprings(s,X,Y){
  const v=Y(-NAVE.B);
  if(v<0||v>V.h+148||X(770)>V.w||X(1448)<0)return;
  g.save();
  if(s.drain<.97)for(const x of [972,1242]){
    const u=X(x);
    for(const [d,span,h] of [[-5,9,0],[-7,3,7],[3,4,9]]){
      const w=rn(span*(1-s.drain));
      if(w<1)continue;
      fallsAt(u+d,v-122+h,v-46,w,.74*(1-s.drain),1.2);
    }
    if(!G.calm)foam(u,v-46,13,7,x);
    const surface=v-23+rn(17*s.drain);
    for(let j=0;j<4;j++)fallsAt(u-15+10*j,v-44,surface+3+rn(2*Math.sin(j)),2,.55*(1-s.drain),.64);
  }
  if(s.drain>.7&&!G.taken.comb){
    g.globalAlpha=smooth((s.drain-.7)/.3);naveComb(X(NAVE_COMB),v-10);
    addLight(NAVE_COMB,-NAVE.B-11,68,'#edc68d',.89,.23);
  }
  g.restore();
}
function naveComb(u,v){
  for(let j=-4;j<=4;j++){
    northPixel(u+j*2,v-5,1,8,'#f1cd7f');northPixel(u+j*2,v+2,1,1,'#b26f41');
  }
  northPixel(u-9,v-7,19,4,'#8b5338');northPixel(u-8,v-7,17,1,'#ffeba0');
  for(const i of [-6,0,6]){
    northPixel(u+i-1,v-9,3,4,'#6dada5');northPixel(u+i,v-8,1,2,'#dafff4');
  }
}


/* Сотник. На одном колене у собственного надгробия. Те же поверхности,
   что у ярла в верхних залах. Щит, подол, шлем и кисти пишутся в общий
   буфер, потому гребень отбрасывает тень на лицо, копьё — на рукав. */
function naveGuard(b,x,y){
  sculpt(b,x,y-4,164,168,(X,B,m)=>{
    const k=1.39,c=clay(X+2,B-14,73,-1,k);
    const S=(a,h,z=0)=>c.at(z,h,-a);
    const robe=stoneMat(TOMB.blue),edge=stoneMat(TOMB.warm);
    const tube=(p,r,material=m,v=0)=>clayTube(p.map(q=>S(...q)),r.map(([a,b,d=b])=>[a,b*k,d*k]),material,{v,n:12});
    const band=(l,v=0,mat=m,at=c)=>volHide(l.map(([h,u,s,d])=>clayRing(at,h,u,0,d,d,s,40)),mat,{v});
    clayPlinth(c,m,39,9,{runes:13});
    stoneCloak(c,robe,[[65,-4,9,10,17,51],[58,-6,9,12,25,55],[39,-9,9,16,30,61],[19,-13,15,20,34,64],[.5,-17,23,22,44,74]],{amp:.13,folds:11,v:-.27,seed:812});
    tube([[-9,31,0],[-13,9,3],[-13,4,-21]],[[0,9],[.7,9],[1,8],[1.23,7],[1.92,5],[2,4]]);
    tube([[10,32,1],[11,35,22],[12,7,23],[16,5,33]],[[0,9],[.82,9],[1,8.5],[1.43,7],[1.97,5.6],[2.5,6.1,4.2],[3,4,3.8]]);
    for(const d of [-1,1]){
      band([[28,2,17,12],[32,2,17,13],[37,1,16,12],[51,2,19,13],[55,3,20,14],[61,3,17,12],[65,3,9,9]],d*.2);
      band([[31,2,17,13],[32,2,18,14],[37,2,18,14],[38,2,17,13]],.1,edge);
      const n=d>0,w=n?[27,53,18]:[-14,46,24];
      const joints=[[d*18,55,4],[d*24,n?44:38,9],w];
      tube(joints,[[0,8],[.45,7.8],[.89,6.2],[1,7],[1.18,6],[1.8,4.2],[2,4]]);
      for(let j=0;j<3;j++){
        const a=1.26+j*.24;
        tube(joints,[[a,6.4-j*.42],[a+.09,6.7-j*.42],[a+.14,6-j*.42]],j===1?edge:m,.5);
      }
      for(let i=0;i<3;i++){
        const a=d*(19+i*2),h=62-i*3;
        const cap=[[a-d*7,h+2,3],[a,h+1,3],[a+d*6,h-4,4]];
        tube(cap,[[0,6],[1,9.3,5.4],[2,7.4,2.1]],m,i===1?-.7:.49);
        volLine([S(a-d*4,h+1,11),S(a,h,12),S(a+d*5,h-3,11)],m,5.1,1.3);
      }
      tube([[d*14,59,12],[d*9,54,16],[0,52,16]],[[0,2],[1,1.3],[2,1.3]],edge,.53);
    }
    const H=clayHead(c,6,63,0,1,19,9),h=(a,y,z)=>H.at(z,y,-a);
    band([[-6,0,8,7],[0,1,10.6,10],[13,1,11,11],[15,1,11,10]],-1.6,m,H);
    band([[10,0,13,13],[14,0,13,13],[19,0,12,12],[24,0,9,9],[27,0,5,5],[28,0,1,1]],.3,m,H);
    band([[9,0,13.2,13.6],[10,0,14.2,14.4],[13,0,14.2,14.4],[14,0,12,12]],.7,edge,H);
    for(const d of [-1,1]){
      volPoly([h(d*1,9,14),h(d*11,9,10),h(d*10,3,11),h(d,3,13)],m,.15);
      volPoly([h(d*3,2,14),h(d*13,8,9),h(d*12,-6,8),h(d*3,-10,13)],m,d<0?4.7:2.1);
      volLine([h(d*11,9,11),h(d*10,4,12),h(d*4,2,14),h(d*3,-9,14)],m,5.7,1.4);
      volLine([h(d*4,6,14),h(d*7,6,12.9)],m,4.6,2);
      for(let j=0;j<3;j++)volLine([h(d*6,-1-j*2.6,14),h(d*8,1-j*2.6,12)],m,.65,1.6);
    }
    volBar(h(0,12,14),h(0,-3,15),2.1*k,1.8*k,edge);
    clayTube([h(0,12,13),h(0,23,9),h(0,29,1),h(0,24,-10),h(0,12,-14)],[[0,2],[1,2.4],[2,3],[3,2.8],[4,2]],m);
    for(let i=-1;i<2;i++)clayTube([h(i*2,28,2),h(i*3,36,-4),h(i*3,37,-16),h(i,24,-28),h(i,16,-24)],[[0,1.1],[1,3.1],[2,4.4],[3,2.8],[4,.3]],robe,{v:i*.45});
    // Дерево и железный наконечник. Пальцы обхватывают древко.
    volBar(S(30,0,23),S(30,91,23),2.6,2.3,robe);
    for(const e of [17,43,61,83,86])volBar(S(30,e,23),S(30,e+2,23),3.3,3.4,edge);
    for(let j=-2;j<=2;j++)tube([[26,53+j*1.72,19],[27,53+j*1.72,24],[31,53+j*1.72,25]],[[0,1.7],[1,1.1],[2,.89]],m,j*.2);
    for(const d of [-1,1])volPoly([S(30,84,24),S(30+d*5.7,93,23),S(30,107,23),S(30,96,26)],m,d===1?6:3);
    // Умбон, обечайка и солнечный крест вырезаны из одной глыбы.
    const shield=(r,a,z)=>S(-14+Math.cos(a)*r,24+Math.sin(a)*r,27+z);
    const disc=(v,r)=>({c:shield(0,0,v),p:Array.from({length:52},(_,j)=>shield(r,TAU*j/52,v))});
    volHide([disc(-3,23),disc(0,24),disc(1,23),disc(2,3)],robe,{v:.2});
    volHide([disc(.8,21),disc(1.7,21.5),disc(2,22.3),disc(1.4,24)],edge,{v:.73});
    for(let i=0;i<4;i++){
      const a=i*TAU/4;
      volPoly([shield(3,a-.8,3),shield(20,a-.12,2.1),shield(20,a+.12,2.1),shield(3,a+.8,3)],m,4.9);
      volLine([shield(5,a+.58,3),shield(17,a+.79,2),shield(5,a+.98,3)],m,5.5,1.8);
      for(let j=0;j<3;j++){
        const u=a+j*TAU/12;
        volBar(shield(22,u,1),shield(22,u,3),1.2,1.1,m);
      }
    }
    volHide([disc(2.5,8),disc(3,8.1),disc(5,6),disc(8,4.6),disc(9.4,.8)],m,{v:.6});
    stoneCast(13,.91,2);
    return q=>calm(q);
  },{r:TOMB.stone,moss:.22,gap:3.1,rim:.87,seed:1539,age:{amp:.41}});
}
function naveHost(A,r){
  const q=A(hostRow(756,300,246,948,{r,h:51,step:25,rows:4}),.32,.37,246,39);
  const eyes=HOSTEYES.slice();
  q.eyes=(x0,x1,y,p,mx,mid)=>{
    if(G.taken.shieldMarch||G.calm)return;
    const w=p.cv.width,t=G.ft;
    const o=((mx-mid)*p.k%w+w)%w;
    const a=rn(V.w/2-o);
    g.save();
    for(const [u,v,s,tick] of eyes){
      const x=rn((a+u+w)%w),e=rn(y+v);
      if(x<0||x>=V.w||tick<.6||s<.86)continue;
      g.globalAlpha=.52*smooth((Math.sin(t*1.7+tick*42)-.32)*1.9);
      northPixel(x-2,e,1,1,'#ffb46c');northPixel(x+2,e,1,1,'#ffba80');
    }
    g.restore();
  };
  return q;
}
function naveBanner(x,y,quiet){
  const cv=made('nave-standard',()=>{
    const b=new Buf(51,103),m=NAVE_BRONZE,r=ramp('#180a0a #370e10 #621d1e #8f2f25 #b54b33');
    for(let i=0;i<50;i++){
      const cut=rn(84+Math.abs(i-25)*.47+vnoise(i/3,1,1487)*6);
      for(let j=0;j<cut;j++){
        const f=Math.sin(i/3.2+.49*Math.cos(j/18)),a=Math.abs(i-25),v=rn(f);
        const trim=a>22||a===19||j===4||j===6||j===cut-7;
        if(!trim&&vnoise(i/3,j/4,132)>.86&&j>64)continue;
        b.set(i,j,trim?m[4+v]:r[2+v+(j<16?-1:0)]);
      }
    }
    const G=m[5],L=m[2];
    for(const d of [1,-1]){
      for(let j=0;j<3;j++){
        const u=25+d*(15-4*j),h=30+j*7;
        b.path([25,h+6,u,h-10,u,h-1,25,h+14],L,3);
        b.path([25,h+5,u,h-11,u,h-2,25,h+12],G,2);
      }
      b.path([25,48,25+d*11,56,25,65],m[5],2);
      for(let i=0;i<5;i++)b.rect(25+d*21-1,12+i*14,2,2,m[6]);
    }
    b.path([25,14,25,72],m[3],4);b.path([25,15,25,69],m[6],2);
    b.ellipse(25,39,4,4,m[3]);b.ellipse(26,38,2,2,m[6]);
    return b.outline(INK).canvas();
  });
  const a=G.calm?0:G.ft;
  northPixel(x-32,y-136,65,5,'#311e13');northPixel(x-31,y-136,63,1,'#d7ad64');
  for(const d of [-1,1]){
    northPixel(x+d*30-2,y-138,4,8,'#976431');northPixel(x+d*30-1,y-138,2,2,'#dab45f');
    northLine(x+d*20,y-136,x,y-148,'#2f261c',2);
  }
  g.save();
  if(quiet)g.globalAlpha=.52;
  for(let i=0;i<cv.height;i++){
    const u=i/cv.height,dx=G.calm?0:rn(u*u*(3.7*Math.sin(a*2.9-u*5)+1.4*Math.cos(a*4.4-u*6)));
    g.drawImage(cv,0,i,cv.width,1,x-25+dx,y-133+i,cv.width,1);
  }
  g.restore();
  // Столик с приказом и красной восковой печатью.
  const k=x+16;
  for(const d of [-1,1])northLine(k+d*6,y-23,k+d*12,y-2,'#342315',4);
  northLine(k-13,y-25,k+14,y-28,'#624022',5);
  northPixel(k-9,y-38,19,15,'#2d1f13');northPixel(k-8,y-38,17,14,'#bba46d');
  northPixel(k-9,y-37,19,2,'#dfc792');
  for(let i=0;i<3;i++)northPixel(k-6,y-33+i*3,8-i,1,'#705540');
  northPixel(k+4,y-29,3,9,'#752216');northPixel(k+3,y-31,5,5,quiet?'#b49054':'#a82a19');
}


function naveMechanisms(s){
  Object.assign(s,{bell:0,crash:0,spin:0,drain:0,openTime:0,spate:0,fading:0,blessed:false});
  naveChain.off=naveChain.hidden();
}
function naveExtraPrompt(s){
  const t=G.taken;
  if(!t.sunkenBell&&!s.bell&&northNear(NAVE_CORD,NAVE.A+37,23))
    return {s:'Осмотреть узел',x:NAVE_CORD,run(){
      northTell(NAVE_CORD_NOTE,6);
    }};
  if(northNear(NAVE_MILL,NAVE.B,24))return {s:s.openTime?'Запереть затвор':'Открыть затвор',x:NAVE_MILL,run(){
    s.openTime=s.openTime?0:41;s.spate=s.openTime?5.4:0;
    snd('creak',NAVE_MILL);snd('rumble',NAVE_MILL);snd('splash',NAVE_MILL);
    if(!s.openTime)northTell('Затвор сел в пазы. В зале вновь слышен шум водопадов.');
    else if(!t.comb){
      t.sluiceRead=1;northMark('bone',NAVE_COMB,NAVE.B,'Золотой блеск на дне');
      northTell('Поток уносит призраков. Под средней плитой что-то блеснуло. Вода скоро вернётся.',7);
    }else northTell('Вода спадает. Пока затвор открыт, у тебя есть время перейти вброд.');
  }};
  if(!t.comb&&s.drain>.7&&northNear(NAVE_COMB,NAVE.B,23))return {s:'Подобрать гребень',x:NAVE_COMB,run(){
    snd('got');t.comb=1;
    northMark('bone',NAVE_VEIL,NAVE.B,'Купель у костра');
    northTell('В зубцах гребня зажата белая нить. Такая же фата висит над купелью на Острове света.',6.5);
    FX.ring(NAVE_COMB,-NAVE.B-8,43,'#ffdea6',.59);
  }};
  if(northNear(NAVE_VEIL,NAVE.B,20))return {s:t.combHome?'Умыться у купели':t.comb?'Вернуть гребень':'Приподнять фату',x:NAVE_VEIL,run(){
    if(!t.comb){
      t.sluiceRead=1;northMark('bone',NAVE_MILL,NAVE.B,'Затвор водосброса');
      northTell('Под фатой записка. «Открой затвор, брат. Пока вода не ушла, я не могу найти наш гребень».',7);
      return;
    }
    if(!t.combHome){
      t.combHome=1;s.fading=6.9;
      for(const f of s.brides)if(!f.dead){f.dead=f.gone=true;f.hp=0;}
      t.offerings=northRelics()+1;snd('sob',NAVE_VEIL,.51);
      northWhisper(NAVE_VEIL,'Гребень сестёр · дар ворону');
      northTell('«Три сестры примерили одну фату. Пора и нам за водой». Невесты больше не сторожат неф.',7.1);
      if(northPin()?.id==='bone'&&northPin().x===NAVE_VEIL)t.routeMark=null;
      saveGame();
    }else if(s.blessed){northTell('Капли в чаше собираются заново. Возвращайся после отдыха.');return;}
    else if(P.hp===maxHp()&&P.flasks>=flaskMax()){northTell('В тёмной воде видно лицо твоей матери. Ты полон сил.');return;}
    else northTell('Сёстры наполнили твой рог и смыли кровь с ран.');
    s.blessed=true;P.hp=P.chip=maxHp();P.flasks=Math.min(flaskMax(),P.flasks+1);clearEl(P);snd('heal');FX.back(P.x,P.y-16,14);
  }};
}
function naveMoving(s,dt){
  if(s.bell>0&&(s.bell+=dt)>=.95)naveCrash(s);
  s.crash=Math.max(0,s.crash-dt);s.fading=Math.max(0,s.fading-dt);
  s.openTime=Math.max(0,s.openTime-dt);
  s.spate=Math.max(0,s.spate-dt);
  s.drain=clamp(s.drain+dt*(s.openTime?.29:-.32),0,1);
  s.spin=(s.spin-dt*(.19+s.drain*.47+s.spate*.13))%TAU;
  if(s.spate&&s.drain>.07)for(const f of s.brides)if(!f.dead&&f.x>787&&f.x<1512){
    if(f.state!=='stun'){f.set('stun');f.trip=false;f.stunDur=.91;f.fade=1;f.away=false;f.cool=2;}
    f.vx=-109;
  }
  if(!G.taken.sunkenBell&&!s.once.bell&&!s.bell&&Math.abs(P.y+NAVE.A)<52&&P.x>1270&&P.x<1418){
    s.once.bell=1;northTell(NAVE_CORD_HINT,4.5);
  }
  if(naveWet()&&s.spate>0&&P.state==='move')P.vx-=23;
  if(s.wet&&Math.abs(P.vx)>6&&(s.splashT=(s.splashT||0)-dt)<0){
    s.splashT=.22;
    const h=-NAVE.B-23+rn(17*s.drain);
    for(let i=0;i<5;i++)part(P.x,h,-P.vx*.48+rnd(-14,14),rnd(-49,-21),.35,pick(TOMB.blue.slice(4)),{g:240});
  }
}
function naveVeilDraw(s,X,Y){
  const v=Y(-NAVE.B),u=X(NAVE_VEIL);
  if(u>V.w+69||u< -148||v>V.h+157||v<0)return;
  if(!G.taken.combHome)return;
  naveComb(u+2,v-61);
  addLight(NAVE_VEIL,-NAVE.B-65,91,'#b3e4e6',s.blessed?.44:.78,.23);
  if(s.fading<=0)return;
  const shades=s.drowned??=[];
  for(let i=0;i<3;i++){
    const t=6.9-s.fading-i*.76,h=smooth(t/2.5);
    if(t<0||t>=5)continue;
    const a=shades[i]??=new Actor(NAVE_VEIL,'wail',142,117,71,91);
    const sway=Math.sin(t*2.7+i*2),reach=smooth(t/1.26)*(1-smooth((t-1.7)/2));
    a.x=NAVE_VEIL+21+i*35-h*29+sway*1.6;a.y=-NAVE.B-16-h*43;a.face=-1;
    const dt=clamp(G.ft-(a.at??G.ft-1/60),0,.05);
    a.at=G.ft;a.floor=()=>a.y;if(dt)a.simCloth(dt);
    // Сначала тянется к гребню, вторая прижимает руку к сердцу,
    // последняя прощается с тем, кто принёс гребень обратно.
    const thanks=smooth((t-.52)/.51)*(1-smooth((t-2.22)/1.07));
    const bow=i===1?thanks:0,bye=i===2&&Math.abs(P.x-NAVE_VEIL)<132?thanks:0;
    a.paint(pose({...W_FLOAT,ln:6*h+5*bow,hy:-h*3+sway,nod:11+10*h-12*reach+14*bow-6*bye,
      ax:9+6*reach-10*bow,ay:10-9*reach+sway*2-4*bow,bx:10+i+4*bye,
      by:9-4*reach-sway*2-14*bye+bye*2*Math.sin(t*7),op2:bye}),'drift');
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=smooth(t*2)*smooth((5-t)/1.9)*.58;
    g.translate(X(a.x),Y(a.y));g.scale(-1,1);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();
  }
}
function naveMachinery(s,X,Y,w){
  naveLoftDraw(s,X,Y);naveMillDraw(s,X,Y);naveSprings(s,X,Y);naveVeilDraw(s,X,Y);
  const x=X(383),v=Y(-NAVE.C);
  if(x> -62&&x<w+88&&v>0&&v<V.h+157){
    naveBanner(x,v,G.taken.shieldMarch);
    addLight(404,-NAVE.C-49,93,s.salute?'#b4e8ff':'#ffb74c',s.salute?.87:.5,.16);
  }
  if(s.salute)for(const f of s.steel)if(!f.dead)addLight(f.x,f.y-23,65,'#89e8fa',.38+.48*Math.sin(s.salute),.17);
  if(!G.taken.shieldMarch&&v>0&&v<V.h+176&&X(741)>-72&&X(741)<w+72)
    addLight(757,-NAVE.C-106,108,'#abcad8',.52+.08*Math.sin(G.ft*2.7),.12);
}
