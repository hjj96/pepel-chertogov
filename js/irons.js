'use strict';
/* Камень и дерево. Верхний караул ещё видит дневной свет.
   Внизу за бойницами остаётся только голубая вода под городом. */
const GAOL_RUST=ramp('#100f10 #29201b #433024 #68452a #926336 #c08a4d #ebbb72 #ffe4a0');
const GAOL_BAR=ramp('#0b0e12 #171d21 #26313a #414e51 #5e6a68 #84928a #a6b1a3');
function gaolChain(b,x,y,t){
  const c=GAOL_BAR;
  for(let v=t,j=0;v<y;v+=5,j++){
    const k=j%2;
    b.rect(x-1-k,v,3+2*k,7,c[0]);
    b.rect(x-k,v+1,1+2*k,5,c[k+2]);
    b.rect(x-k,v+1,1,2,c[k+4]);
    if(k)b.rect(x,v+2,1,3,c[0]);
  }
}
// Каменные щеки в железной обойме. В бойнице видна толщина стены,
// за полозьями тюремной решётки — нижняя грань каменной перемычки.
function gaolQuoins(b,x,y,w,k){
  const c=HUE.carve,r=GAOL_BAR,m=GAOL_RUST;
  for(const d of [-1,1]){
    const u=x+d*(rn(w/2)+7);
    b.rect(u-7,y-k,15,k,c[0]);
    for(let i=0;i<k;i+=16){
      const t=y-k+i,h=Math.min(15,k-i);
      b.rect(u-6,t,13,h,c[d===1?4:3]);b.rect(u+2,t,5,h,c[2]);
      b.rect(u-5,t,11,1,c[6]);b.rect(u-3,t+1,3,h-2,c[2]);
    }
    for(const j of [9,k-6]){
      b.rect(u-10,y-j-5,21,10,r[0]);b.rect(u-9,y-j-4,19,7,r[2]);
      b.rect(u-9,y-j-4,19,1,r[5]);b.rect(u+3,y-j-3,4,5,r[1]);
      b.rect(u-4,y-j-2,4,4,m[3]);b.set(u-3,y-j-2,m[6]);
    }
  }
  b.rect(x-(w>>1)-15,y-k-6,w+30,8,c[1]);
  b.rect(x-(w>>1)-13,y-k-5,w+26,5,c[4]);
  b.rect(x-(w>>1)-12,y-k-5,w+24,1,c[6]);
}
function gaolButtress(b,x,y,w,k){
  const c=HUE.carve,r=GAOL_BAR;
  const u=x+(w>>1),t=y-k;
  for(const d of [-1,1]){
    const p=u+d*(w>>1),edge=p+d*6;
    b.poly([p,t+5,edge+d*16,t+5,edge,t+34,p,t+42],c[1]);
    b.line(p,t+39,edge+d*16,t+6,c[4],5);b.line(p,t+40,edge+d*17,t+6,c[6]);
    b.rect(p-3,t+36,7,k-46,c[1]);b.rect(p-1,t+37,3,k-48,c[4]);
  }
  for(const [v,z] of [[t+35,w+10],[y-21,w+13]]){
    const l=u-(z>>1);
    b.rect(l,v,z,13,r[0]);b.rect(l+1,v+1,z-2,10,r[2]);
    b.rect(l+1,v+1,z-2,2,r[4]);b.rect(l+3,v+3,4,7,r[3]);
    for(const d of [-1,1]){
      const q=u+d*(w>>1);
      b.rect(q-1,v+5,3,3,r[1]);b.set(q,v+5,r[6]);
    }
  }
  b.ellipse(u,t+43,7,9,r[0]);b.ellipse(u,t+43,6,8,r[4]);
  b.ellipse(u,t+43,4,6,r[1]);b.rect(u-2,t+36,5,5,r[2]);
}
function gaolSlit(b,x,y,w,k,n=3){
  const r=GAOL_BAR;
  openArch(b,x,y,w,k,x+42,{low:7});
  if(w>32){
    vaultRibs(b,x,y,w,k,'gaol');
    gaolQuoins(b,x,y-5,w,k-rn(w*.43)-6);
  }
  for(let j=1;j<=n;j++){
    const u=x-w/2+w*j/(n+1),t=y-k+rn(Math.pow((u-x)/w,2)*w);
    b.rect(u-1,t,3,y-6-t,r[0]);b.rect(u,t+3,1,y-12-t,r[2]);
    b.rect(u,t+4,1,4,r[4]);
  }
  if(w>40){
    const t=y-rn(k*.46);
    b.rect(x-w/2-3,t,w+6,5,r[0]);b.rect(x-w/2-2,t,w+4,1,r[4]);
    for(let j=1;j<=n;j++){
      const u=x-w/2+w*j/(n+1);
      b.rect(u-3,t-1,7,7,r[1]);b.rect(u-2,t,5,4,r[3]);b.set(u,t+1,r[5]);
    }
  }
  b.rect(x-w/2,y-14,w,3,r[1]);b.rect(x-w/2+1,y-14,w-1,1,r[3]);
  b.rect(x-w/2-5,y-7,w+10,3,HUE.carve[1]);b.rect(x-w/2-5,y-8,w+10,2,HUE.carve[5]);
}
function gaolBed(b,x,y,seed){
  const R=rng(seed),cedar=GAOL_RUST;
  for(const d of [-27,24]){
    b.rect(x+d-1,y-16,6,16,cedar[0]);b.rect(x+d,y-15,4,15,cedar[2]);
    b.rect(x+d+1,y-15,1,13,cedar[4]);
  }
  b.rect(x-29,y-11,59,6,cedar[1]);b.rect(x-29,y-11,59,2,cedar[3]);
  for(let i=0;i<33;i++){
    const a=R.int(-25,22),v=R.int(10,14);
    b.line(x+a-5,y-v,x+a+6,y-v+R.int(-2,3),cedar[R.int(2,5)]);
  }
  b.poly([x-21,y-14,x-16,y-17,x+5,y-16,x+9,y-9,x+5,y-3,x-12,y-4],PAINT.blue[0]);
  b.path([x-21,y-14,x-16,y-17,x+5,y-16,x+9,y-9],PAINT.blue[2]);
  b.path([x-18,y-14,x-13,y-8,x-3,y-7,x+4,y-4],PAINT.blue[1],2);
  b.path([x-9,y-15,x-5,y-12,x-8,y-5],PAINT.blue[2]);
}
function gaolFetters(b,x,y,n=2,step=8){
  const r=GAOL_BAR;
  for(let j=0;j<n;j++){
    const u=x+j*21,v=y+(j%3)*step;
    b.ellipse(u,y-1,5,5,r[0]);b.ellipse(u,y-2,4,4,r[2]);b.ellipse(u,y-2,2,2,r[4]);
    gaolChain(b,u,v+24,y);
    b.ellipse(u,v+29,6,7,r[0]);b.ellipse(u,v+29,5,6,r[3]);b.ellipse(u,v+29,3,4,HUE.carve[1]);
    b.rect(u-4,v+25,3,1,r[5]);b.rect(u+4,v+29,4,3,r[1]);
  }
}
const GAOL_HEARTH=northFires('prison')[1];
function gaolStove(b,x,y,k){
  const r=TOMB.warm,w=HUE.wood;
  // Дымоход имеет собственные боковые грани. Плита над скатами
  // прижимает оба ребра и основание трубы к кладке, без просвета.
  const c=GAOL_RUST,g=GAOL_BAR;
  for(let v=141;v<k;v++){
    const row=(v-141)%12;
    b.rect(x-23,y-v,47,1,r[0]);
    for(let d=-21;d<=21;d++){
      const tone=d< -15?1:d<13?3:d<19?4:2;
      b.set(x+d,y-v,r[row===0?1:row===11?tone+1:tone]);
    }
  }
  blocks(b,x-61,x+62,y,y-107,x+7,{lo:2});
  for(let v=0;v<=36;v++){
    const side=54-rn(34*v/36),a=y-106-v;
    b.rect(x-side,a,2*side+1,1,r[0]);
    for(let i=1-side;i<side;i++){
      const edge=rn(side*.56),seam=Math.abs(i)===edge;
      const tone=i< -edge?2:i<edge?3:4;
      b.set(x+i,a,c[seam?1:tone+(i===edge-1||i===-edge-1?1:0)]);
    }
  }
  for(const f of [86,101])beltCourse(b,x-65,x+65,y-f,8,x+211,{runes:f===101});
  for(const d of [-1,1]){
    beam(b,x+d*54,y-106,x+d*20,y-142,14,x+d,{r,k:3});
    beam(b,x+d*55,y-106,x+d*20,y-142,5,x+d,{r:GAOL_BAR,k:2});
  }
  for(const [h,z] of [[106,63],[143,29]]){
    b.rect(x-z,y-h-5,2*z+1,10,g[0]);
    b.rect(x-z+1,y-h-4,2*z-1,7,g[2]);b.rect(x-z+1,y-h-4,2*z-1,1,g[5]);
    for(const d of [-1,1]){
      const u=x+d*(z-6);
      b.rect(u-2,y-h-3,5,5,c[1]);b.rect(u-1,y-h-2,3,3,c[4]);b.set(u,y-h-2,c[6]);
    }
  }
  // Заслонка и три узких продуха под ней.
  b.rect(x-13,y-132,27,17,c[1]);b.rect(x-12,y-131,25,14,c[4]);
  b.rect(x-11,y-131,23,1,c[6]);b.rect(x-12,y-118,25,2,c[2]);
  for(const d of [-7,0,7]){
    b.rect(x+d-2,y-128,5,10,g[0]);b.rect(x+d-1,y-124,3,6,c[2]);b.rect(x+d-1,y-120,3,2,c[5]);
  }
  gaolQuoins(b,x,y,89,87);
  blind(b,x,y,81,73,x+10,{lo:1});vaultRibs(b,x,y,81,73,'gaol',true);
  b.rect(x-34,y-38,68,33,INK);b.ellipse(x,y-38,34,23,INK);
  for(const [a,t] of [[31,1],[25,2],[13,3]]){
    b.ellipse(x,y-20,a,6+a*.5,c[t]);
    for(let i=-a;i<a;i+=4)b.rect(x+i,y-10,3,5,c[t+1+(i%3===0?2:0)]);
  }
  for(const d of [-1,1])b.line(x+d*21,y-10,x-d*8,y-19,w[3],4);
  for(let i=-4;i<=4;i++)b.rect(x+i*7,y-23,2,18,r[1]);
  b.rect(x-34,y-18,69,2,r[2]);b.rect(x-39,y-6,78,6,r[1]);b.rect(x-39,y-6,78,1,r[4]);
  b.rect(x-4,y-84,8,7,r[1]);b.set(x-1,y-80,r[6]);
  gaolChain(b,x,y-50,y-80);
  const m=GAOL_BAR;
  b.path([x-14,y-36,x,y-50,x+14,y-36],m[2],2);
  b.ellipse(x,y-31,14,9,m[0]);b.rect(x-15,y-38,30,4,m[1]);
  b.rect(x-14,y-38,28,1,m[4]);b.path([x-12,y-30,x-8,y-26,x-5,y-25],m[3],2);
  b.rect(x-3,y-24,8,1,GAOL_RUST[5]);
}
// В Копильню ведёт узкий проём. Тяжесть свода принимают тёсаные
// косяки и железные обоймы на концах перемычки, а не хрупкий бут.
function gaolJambs(b,f){
  const x=GAOL.coinX,y=GAOL.U-GAOL.D,h=KIND.gaolSeal.h,t=y-h,r=TOMB.stone,m=GAOL_BAR;
  b.rect(x-10,t,20,10,r[0]);b.rect(x-10,t,20,3,TOMB.deep);
  b.rect(x-20,t-10,40,10,r[0]);b.rect(x-19,t-9,38,7,r[3]);
  b.rect(x-19,t-9,36,1,r[5]);b.rect(x-17,t-3,34,2,r[1]);
  b.path([x-6,t-9,x-4,t-6,x-5,t-4],r[2]);
  // Перед героем только камень самого свода. Сбоку можно прыгать,
  // обоймы на стене не должны накрыть шлем при ударе с разбега.
  f.rect(x-10,t-10,20,10,(u,v)=>b.get(u,v));
  for(const a of [x-18,x+10]){
    b.rect(a,t,8,h,r[0]);
    for(let v=t;v<y-8;v+=13){
      b.rect(a+1,v,6,12,r[2]);b.rect(a+2,v,4,11,r[3]);
      b.rect(a+1,v,6,1,r[4]);b.rect(a+2,v+1,1,6,r[4]);
    }
    for(const v of [t,y-8]){
      b.rect(a-1,v,10,8,r[0]);b.rect(a,v+1,8,5,r[3]);
      b.rect(a,v+1,8,1,r[5]);b.rect(a,v+5,8,1,r[1]);
    }
    b.rect(a+1,t-11,6,11,m[0]);b.rect(a+2,t-10,4,9,m[2]);b.rect(a+2,t-10,1,9,m[4]);
    for(const v of [t-8,t-4]){b.rect(a+3,v,2,2,m[1]);b.set(a+3,v,m[6]);}
  }
  // Полозья соседней решётки непрерывны до самых плит пола.
  const {gate,h:height}=GAOL.cell,v=y-height;
  b.rect(gate-9,v,20,10,m[0]);
  for(const a of [gate-13,gate+11]){
    b.rect(a,v,4,height,m[0]);b.rect(a+1,v,2,height,m[2]);b.rect(a+1,v,1,height,m[4]);
    for(const z of [v,v+31,y-6]){
      b.rect(a-1,z,6,6,m[0]);b.rect(a,z+1,4,3,m[2]);
      b.rect(a,z+1,4,1,m[4]);b.set(a+2,z+2,m[5]);
    }
  }
}
function gaolSealArt(b,x,y,seed){
  const R=rng(seed),r=TOMB.stone,t=y-this.h;
  // По обе стороны разлома камни заходят за косяк на разную глубину.
  const seam=[-3,2,-1,4,0,-1,2,0,1,-1],rows=[t,t+8,t+16,t+24,t+34,y-31,y-24,y-17,y-9,y-1];
  b.rect(x-11,t,22,this.h,r[1]);
  for(let i=1;i<rows.length;i++){
    const v=rows[i-1],z=rows[i],u=x+seam[i-1],a=x+seam[i];
    for(const d of [-1,1]){
      const e=x+d*R.int(11,14),j=e-d*R.int(2,4),shade=R.int(2,3);
      b.poly([u,v,j,v,e,v+3,e-d,z-2,j,z,a,z],r[shade]);
      b.path([u+d,v+1,j,v+1,e-d,v+3],r[shade+1]);
      b.path([e-d,z-2,j,z-1,a,z-1],r[1]);b.set(j,v+1,r[5]);
    }
    b.line(u+1,v,a+1,z,r[5]);b.line(u,v,a,z,TOMB.deep);
  }
  for(const p of [[-1,-31,-6,-26,-10,-27],[2,-24,6,-20,9,-14],[4,-52,8,-54,11,-52]]){
    b.path(p.map((v,i)=>i%2?y+v+1:x+v),r[4]);
    b.path(p.map((v,i)=>i%2?y+v:x+v),TOMB.deep);
  }
  for(const u of [-15,-10,7,12]){
    b.poly([x+u-1,y,x+u+1,y-4,x+u+4,y-3,x+u+5,y],r[3]);
    b.line(x+u,y-3,x+u+2,y-4,r[5]);
  }
}
// В глубине выбоин до последнего удара остаётся тёмный слой щебня.
function gaolCore(){
  return made('gaol-core',()=>{
    const h=KIND.gaolSeal.h,b=new Buf(20,h),r=TOMB.stone,R=rng(413);
    b.rect(0,0,20,h,r[0]);
    for(let v=-3;v<h;v+=6)for(let x=R.int(-8,-2);x<20;x+=9){
      b.poly([x,v+4,x+2,v,x+6,v+1,x+8,v+4,x+6,v+6,x+1,v+6],r[R.int(1,2)]);
      b.line(x+2,v+1,x+5,v+1,r[3]);
    }
    return b.canvas();
  });
}
function gaolBrackets(b,a,z,y,k,index){
  const r=HUE.carve,iron=GAOL_BAR;
  // Плиты на настоящих консолях. Повторяют края столкновения до клетки.
  const v=y-k;
  for(const [x,d] of [[a+5,1],[z-5,-1]]){
    // В проёме анкеру не за что держаться. Устой доводим точно
    // до каменного подоконника, даже если его край выше уровня воды.
    let foot=v+9;
    while(foot<y&&!b.get(x,foot))foot++;
    if(foot>v+9){
      b.rect(x-5,v+6,10,foot-v-5,r[0]);
      for(let j=v+9;j<foot;j+=11){
        const n=Math.min(11,foot-j);
        b.rect(x-4,j,8,n-1,r[2]);b.rect(x-3,j,5,n-1,r[3]);
        b.rect(x-4,j,7,1,r[4]);b.rect(x+3,j,1,n-1,r[1]);
      }
      b.rect(x-6,foot-4,12,5,r[1]);b.rect(x-5,foot-3,10,3,r[3]);
      b.rect(x-6,foot-4,12,1,r[4]);b.rect(x-4,foot-3,1,2,r[5]);
    }
    b.poly([x-3,v+4,x+4,v+4,x+d*17,v+7,x+d*2,v+23,x-3,v+21],r[0]);
    b.rect(x-3,v+5,6,17,r[2]);b.line(x+d*13,v+7,x,v+20,r[3],3);
    b.line(x+d*10,v+7,x-1,v+18,r[4]);b.rect(x-4,v+17,8,5,iron[2]);b.rect(x,v+18,2,2,iron[4]);
  }
  for(let x=a;x<z;x+=17){
    const c=3+((x+index)&1),w=Math.min(17,z-x);
    b.rect(x,v,w,9,r[0]);b.rect(x,v+1,w-1,6,r[c]);b.rect(x,v,w-1,2,r[c+2]);b.rect(x,v+5,w,2,r[2]);
    if(w>2)b.set(x+2,v+2,r[6]);
  }
  b.rect(a-1,v+8,z-a+2,2,r[1]);b.rect(a-1,v+8,z-a+2,1,r[3]);
}
function gaolCellFrame(b,x,y,empty=false){
  const r=GAOL_BAR;
  blind(b,x,y,81,113,x+41,{lo:1});
  gaolSlit(b,x,y-73,22,25,2);
  vaultRibs(b,x,y,81,113,'gaol',true);
  berth(b,x,y-1,67,65,x,{});
  gaolQuoins(b,x,y,68,72);
  for(const d of [-1,1]){
    beam(b,x+d*39,y-71,x+d*19,y-95,8,x+d,{r,k:2});
    b.line(x+d*43,y-71,x+d*22,y-94,r[4]);
  }
  for(const d of [-1,1]){
    const a=x+d*30;
    b.rect(a-3,y-65,6,66,r[0]);b.rect(a-2,y-63,4,61,r[2]);b.rect(a-2,y-62,1,58,r[4]);
    for(const k of [5,31,59]){
      b.rect(a-4,y-k-3,8,6,r[1]);b.rect(a-4,y-k-3,8,1,r[4]);b.rect(a-1,y-k-1,2,2,r[4]);
    }
  }
  for(const j of [1,63]){
    b.rect(x-33,y-j-2,67,4,r[0]);b.rect(x-31,y-j-2,62,1,r[4]);
  }
  if(empty)gaolBed(b,x,y-3,x);
}
// Рейки утоплены под плитами. Одни держат полки и подвесы,
// другие — щиты по обе стороны от спуска клетки.
function gaolRail(b,a,z,v,vertical=false){
  const m=GAOL_BAR,r=GAOL_RUST;
  for(let n=-4;n<=4;n++){
    const tone=m[[0,4,3,2,2,2,2,1,0][n+4]];
    if(vertical)b.rect(v+n,a,1,z-a+1,tone);
    else b.rect(a,v+n,z-a+1,1,tone);
  }
  for(const i of [a,z]){
    const x=vertical?v:i,y=vertical?i:v;
    b.rect(x-5,y-5,11,11,m[0]);b.rect(x-4,y-4,9,8,m[2]);b.rect(x-4,y-4,9,1,m[5]);
    b.rect(x-2,y-2,5,5,r[1]);b.rect(x-1,y-2,3,4,r[4]);b.rect(x-1,y-2,3,1,r[6]);
  }
}
function gaolProp(b,x,y,h){
  const c=HUE.carve;
  gaolRail(b,y-h,y-10,x,true);
  b.rect(x-7,y-6,15,7,c[0]);b.rect(x-7,y-6,15,1,c[5]);
  b.rect(x-6,y-5,13,5,c[3]);
}
function gaolWrit(b,x,y,n){
  const R=rng(x+n),m=GAOL_RUST;
  for(let i=0;i<n;i++){
    const u=x+22*i,v=y+R.int(-3,4),h=R.int(20,33);
    b.poly([u,v,u+18,v-2,u+17,v+h,u+10,v+h-3,u+6,v+h+1,u,v+h],m[1]);
    b.poly([u+1,v+1,u+17,v-1,u+16,v+h-2,u+10,v+h-4,u+6,v+h-1,u+1,v+h-1],m[4-(i%2)]);
    b.rect(u+6,v-1,3,4,m[2]);b.rect(u+6,v-1,2,2,m[6]);
    for(let k=0;k<4;k++)b.rect(u+4,v+5+3*k,R.int(4,10),1,m[2]);
    b.ellipse(u+10,v+h-6,3,3,PAINT.red[1]);b.rect(u+8,v+h-7,2,1,PAINT.red[2]);
  }
}
/* Фонари зала висят над раскрытыми арками. Ножка и две
   заклёпки ниже чаши должны опираться на стойку, даже когда
   перед ней вторая плоскость кладки у тумана. */
const GAOL_SCONCES=[
  [1999,2032,112,true],[2160,2192,86,false],
  [2332,2364,86,false],[2482,2460,117,true]
];
function gaolArm(b,post,x,y){
  // post — левый край колонны, даже когда чаша висит слева от неё.
  const m=GAOL_BAR,u=post+10,v=y+18,a=x-9;
  // Нижний подкос входит под пятку, а верхняя полоса под два винта.
  b.line(u,v+12,a,v+2,m[0],4);b.line(u,v+11,a,v+1,m[3],2);
  b.line(u,v+10,a,v,m[4]);
  b.rect(u-3,v-6,7,22,m[0]);b.rect(u-2,v-5,5,20,m[2]);
  b.rect(u-2,v-5,1,18,m[4]);
  for(const z of [v-3,v+12]){
    b.rect(u-1,z-1,3,3,m[0]);b.rect(u-1,z-1,2,2,m[4]);b.set(u-1,z-1,m[6]);
  }
  for(const k of [-3,2]){
    b.line(u,v+k,a,v+k,m[0],4);b.line(u,v+k,a,v+k,m[3],2);
    b.line(u,v+k-1,a,v+k-1,m[4]);
  }
}
function gaolRoom(b,r,i){
  const p=GAOL,h=r.bot,y=p.U-h,a=r.x0,z=r.x1,t=p.U-r.top;
  const wet=i===6||i===9||i===10;
  const c=[1,4,5,11,14,15].includes(i)?TOMB.warm:[2,6,7,9,10,13,16].includes(i)?TOMB.blue:TOMB.stone;
  const lamp=(x,k=77,ice=false)=>p.lamps.push([x,h+k,ice]);
  const post=(x,H=128,w=19)=>{
    castL(b,x,y-H,y-3,w*.42);
    vaultSeat(b,x,w,t,y-H);
    column(b,x,y,w,H,x+88,{moss:wet?.43:.15,kinds:['knot','oct','weave'],wear:2,cap:1,panel:32});
    gaolButtress(b,x,y,w,H);
  };
  const arc=(x,w,k,v=20)=>{
    openArch(b,x,y,w,k,x+10,{low:v});vaultRibs(b,x,y,w,k,'gaol');
  };
  const recess=(x,w,k)=>{
    blind(b,x,y,w,k,x+1,{lo:1});vaultRibs(b,x,y,w,k,'gaol',true);
  };
  const slit=(x,u=33,v=80,w=40,n=3)=>gaolSlit(b,x,y-u,w,v,n);
  const shield=(x,v,k)=>wallShield(b,x,y-v,16,[PAINT.ochre,PAINT.red,PAINT.black,PAINT.blue][k],PAINT.black,x+7);
  const bars=(x,w,k,n)=>{arc(x,w,k,6);for(let j=1;j<=n;j++){
    const u=rn(x-w/2+w*j/(n+1)),v=k-rn(Math.pow((u-x)/w,2)*w);
    b.rect(u-2,y-v,4,v-6,GAOL_BAR[1]);b.rect(u-1,y-v+4,1,v-11,GAOL_BAR[3]);
  }};
  inTone(c,()=>{
    blocks(b,a-2,z+2,y,t-8,a+27,{lo:wet||i===16?1:2});
    const tw=Math.min(158,r.top-h-40);
    beltCourse(b,a+3,z-3,y-tw,9,92+i,{runes:i!==8&&i!==12});
    switch(i){
      case 0:{
        belowGate(b,89,y,89);belowGate(b,316,y,316,true);
        for(const x of [140,264])post(x,128);
        slit(201,42,71,82,4);lamp(157,74);lamp(369,74,true);
        // Ладью высекаем на цельной плите над замковым камнем.
        const m=HUE.carve,v=y-129;
        b.poly([56,v-12,65,v-22,113,v-22,122,v-12,122,v+12,114,v+20,64,v+20,56,v+12],m[0]);
        b.poly([58,v-12,66,v-20,112,v-20,120,v-12,120,v+11,113,v+18,65,v+18,58,v+11],m[3]);
        b.path([57,v+10,57,v-12,65,v-21,113,v-21,121,v-12],m[5]);
        shipSignBig(b,89,v);shield(316,128,3);break;
      }
      case 1:
        for(const x of [506,752])slit(x,55,60,78,5);
        for(const x of [442,572,689,813])post(x,138,20);
        recess(630,82,142);tapestry(b,632,y-127,55,68,32);
        gaolWrit(b,602,y-45,1);lamp(590);lamp(830,77);break;
      case 2:
        for(const x of [904,1015])slit(x,86,52,53,4);
        for(const x of [871,1059,1184,1310])post(x,151,18);
        gaolFetters(b,956,y-47,4,4);
        gaolCellFrame(b,1122,y);gaolCellFrame(b,1246,y,true);
        lamp(1076,78);lamp(1327,95,true);break;
      case 3:
        for(const x of [1456,1610]){
          // Под блоками свод без выступающего замка. Трос читается
          // на фоне неба. Стопор опирается на полку подоконника.
          openArch(b,x,y,105,141,x,{low:24});
          gaolRail(b,x-55,x+55,y-23);
          for(const d of [-1,1]){
            const u=x+d*57;
            gaolRail(b,y-94,y-28,u,true);
          }
        }
        arc(1763,106,135,25);
        for(const x of [1390,1532,1687,1828])post(x,153);
        gaolWrit(b,1387,y-84,1);lamp(1549,79,true);lamp(1704,97);
        break;
      case 4:
        gaolSlit(b,85,y-70,33,54,2);gaolSlit(b,230,y-70,33,54,2);
        for(let j=0;j<2;j++){
          const x=j?192:54;
          berth(b,x+35,y-33,70,29,x);
          for(let a=0;a<3;a++){
            const u=x+13+a*21;
            b.ellipse(u,y-41,7,7,GAOL_RUST[2+j]);b.rect(u-5,y-50,10,4,GAOL_RUST[3]);
            b.rect(u-5,y-51,10,1,GAOL_RUST[5]);b.line(u-4,y-44,u-4,y-40,GAOL_RUST[5]);
          }
        }
        lamp(283,72);break;
      case 5:
        gaolStove(b,GAOL_HEARTH.x,y,189);
        for(const x of [349,583]){post(x,132);shield(x,98,x===349?1:0);}
        for(const d of [-1,1])lamp(GAOL_HEARTH.x+d*68,81);break;
      case 6:
        for(const x of [785,1187])arc(x,151,149,13);
        for(const x of [686,884,1086,1287])post(x,166,19);
        gaolCellFrame(b,985,y);
        for(const x of [901,1068])gaolFetters(b,x,y-120,1);
        lamp(925,104,true);lamp(1103,94);break;
      case 7:
        for(const x of [1427,1772])recess(x,51,114);
        for(const x of [1472,1725])post(x,135,18);
        slit(1636,58,66,103,7);gaolWrit(b,1521,y-93,2);
        gaolBed(b,1623,y,1623);shield(1544,117,1);lamp(1489,78);lamp(1742,76);break;
      case 8:
        bars(106,91,114,6);bars(330,105,126,7);
        gaolFetters(b,195,y-112,3);gaolFetters(b,392,y-91,2);
        post(266,136,18);lamp(281,81,true);break;
      case 9:
        arc(571,94,120,7);arc(805,102,128,7);
        post(641,149);post(724,149);
        recess(681,53,110);gaolFetters(b,681,y-89,1);
        lamp(658,91,true);lamp(741,78);break;
      case 10:
        for(const x of [947,1182,1311])slit(x,72,57,62,3);
        gaolCellFrame(b,1062,y);
        post(1000,142);post(1124,142);post(1248,143);
        lamp(1141,79);lamp(1356,84,true);break;
      case 11:
        arc(1546,108,130,28);post(1610,158);
        for(const x of [1657,1767])gaolProp(b,x,y,56);
        gaolRail(b,1657,1767,y-47);
        gaolCellFrame(b,1703,y-62);
        for(const x of [1642,1767])tapestry(b,x,y-147,26,52,x);
        gaolFetters(b,1670,y-46,5,4);lamp(1476,77);lamp(1797,106,true);break;
      case 12:
        for(const x of [168,243,327,402])gaolProp(b,x,y,116);
        for(const x of [201,285,369]){
          berth(b,x,y-43,64,27,x);berth(b,x,y-83,64,35,x+1);
          gaolHoard(b,x,y-44,x);
          if(x!==285){
            // Две чаши весов на коротких цепях. Дуги сходятся под
            // верхней полкой и держат поддон со стопками серебра.
            const m=GAOL_BAR,v=y-84;
            gaolChain(b,x,v-20,v-33);
            b.rect(x-4,v-34,9,3,m[0]);b.rect(x-3,v-34,7,1,m[4]);
            for(const d of [-1,1]){
              b.line(x,v-20,x+d*24,v-1,m[0],2);b.line(x,v-21,x+d*24,v-2,m[3]);
            }
            b.ellipse(x,v-20,3,3,m[0]);b.ellipse(x,v-20,2,2,m[4]);b.set(x,v-20,m[1]);
            b.rect(x-25,v-1,51,2,m[2]);b.rect(x-25,v-1,51,1,m[5]);
            gaolHoard(b,x,v-1,x+221);
          }
        }
        lamp(146,82,true);lamp(329,105);break;
      case 13:
        bars(505,80,95,5);bars(764,82,102,5);
        for(const x of [571,698])post(x,124,18);
        slit(636,63,53,69,4);gaolBed(b,596,y,821);
        gaolFetters(b,635,y-49,3,4);lamp(715,87,true);break;
      case 14:
        slit(1000,70,52,46,3);recess(888,41,108);
        for(const x of [1058,1340])post(x,141,20);
        for(const [l,u,z] of [[1092,1137,1183],[1258,1275,1322]]){
          gaolRail(b,l,z,y-115);gaolRail(b,y-114,y-64,u,true);
        }
        for(const [x,v,k] of [[1103,109,1],[1137,80,0],[1171,109,2],[1275,80,0],[1308,109,1]])shield(x,v,k);
        tapestry(b,1400,y-125,51,49,211);
        lamp(1076,94);lamp(1358,94);break;
      case 15:
        for(const x of [1536,1714,1842])recess(x,70,106);
        for(const x of [1488,1631,1794,1882])post(x,119,19);
        tapestry(b,1713,y-103,48,55,813);gaolWrit(b,1508,y-84,3);
        lamp(1648,79);lamp(1811,79);break;
      case 16:
        for(const x of [2073,2245,2417])arc(x,123,x===2245?202:157,8);
        for(const [x,,,cold] of GAOL_SCONCES)post(x,cold?170:190,28);
        for(const x of [2160,2332]){
          tapestry(b,x,y-162,40,82,x===2160?456:459);
          shield(x,122,2);
        }
        belowGate(b,2515,y,102);
        for(const [u,x,k,cold] of GAOL_SCONCES){
          gaolArm(b,u,x,y-k);lamp(x,k,cold);
        }
        break;
    }
    const q=p.basins.find(o=>o.h===h);
    if(q)for(const [x,u] of [[q.l,q.a+13],[q.r,q.z-13]])if(x>=a&&x<z){
      gaolDrainMouth(b,x,y);gaolSpillway(b,u,y);
    }
    for(const [x,key,f] of NORTH.prison.prizes)if(key==='key'&&h===f&&x>=a&&x<z)gaolPeg(b,x,y);
    for(const [u,v,f,k] of p.steps)if(f===h&&u>=a&&u<z)gaolBrackets(b,u,v,y,k,i);
  });
}
function gaolHoard(b,x,v,k){
  const R=rng(k),g=GAOL_RUST;
  for(let i=-21;i<22;i+=4){
    const h=R.int(1,6)*(Math.abs(i)>13?1:2);
    for(let j=0;j<h;j+=2){
      b.rect(x+i-2,v-j-1,5,2,g[R.int(2,4)]);b.rect(x+i-2,v-j-1,4,1,g[R.int(4,6)]);
    }
  }
}
function gaolViews(){
  const c=TOMB.air,grey=c.map(k=>mix(k,TOMB.deep,.25));
  const A=(b,k,v,base,up=0)=>({cv:b.canvas(),k,v,base,up});
  const high=[{cv:woodsOut(),k:.15,v:.22,base:350},vaultDistance.guardwalk(A,true),
    A(pillarsNear(689,238,214,{r:grey,seed:34,step:[123,184],w:[10,17]}),.59,.66,208)];
  const court=[vaultDistance.keep(A),
    A(arcade(742,255,225,{r:c,seed:381,step:[59,85],top:190,w:15,two:true}),.31,.43,225,17),
    A(pillarsNear(685,244,217,{r:grey,seed:46,step:[128,216],w:[10,17]}),.53,.61,211)];
  const lake=[court[0],vaultDistance.guardwalk(A,false),
    A(pillarsNear(655,242,219,{r:grey,seed:69,step:[172,218],w:[14,21]}),.6,.67,224)];
  for(const [i,r] of GAOL.rooms.entries())VIEWS[r.id]=i===0||i===3?high:
    i>4&&i<13||i===16?lake:court;
}
/* Кованая дверца. Полозья уходят в кладку, прутья не вылезают на этаж сверху. */
function gaolDoorArt(){
  return made('gaol-grill',()=>{
    const r=GAOL_BAR,m=GAOL_RUST,b=new Buf(61,62);
    for(const i of [3,12,21,39,48,57]){
      b.rect(i-1,0,3,61,r[0]);b.rect(i,1,1,58,r[3]);b.rect(i,3,1,6,r[4]);
      b.rect(i,38,1,10,r[2]);
    }
    for(const j of [3,39,58]){
      b.rect(0,j-3,61,6,r[0]);b.rect(1,j-2,59,3,r[2]);b.rect(1,j-2,59,1,r[4]);
      for(const i of [3,12,21,39,48,57]){b.rect(i-1,j-1,3,3,r[1]);b.set(i,j-1,r[5]);}
    }
    // У лица узника средняя перекладина обходит окошко понизу.
    b.rect(23,36,15,6,0);
    for(const j of [13,52]){
      b.rect(19,j-2,23,5,r[0]);b.rect(20,j-1,21,3,r[2]);b.rect(20,j-1,21,1,r[4]);
      for(const i of [21,39]){b.rect(i-1,j-1,3,3,r[1]);b.set(i,j-1,r[5]);}
    }
    b.rect(41,30,14,17,r[0]);b.rect(42,31,12,14,m[3]);b.rect(42,31,11,1,m[5]);
    for(const x of [43,52])for(const y of [33,43])b.set(x,y,m[6]);
    b.ellipse(48,36,2,2,r[0]);b.rect(47,37,2,4,r[0]);
    return b.canvas();
  });
}
function gaolGrate(x,y,k){
  const n=rn(58*smooth(k));
  g.drawImage(gaolDoorArt(),0,n,61,62-n,x-30,y-63,61,62-n);
}
function gaolPortcullis(){
  return made('gaol-portcullis',()=>{
    const h=GAOL.cell.h,b=new Buf(20,h),m=GAOL_BAR,r=GAOL_RUST;
    for(const i of [3,9,15]){
      b.rect(i-1,0,4,h,m[0]);b.rect(i,0,2,h,m[2]);b.rect(i,0,1,h,m[4]);
    }
    for(const v of [3,h-34,h-6]){
      b.rect(0,v,20,6,m[0]);b.rect(1,v+1,18,3,r[2]);b.rect(0,v+1,20,1,r[4]);
      for(const i of [3,9,15])b.set(i,v+2,m[6]);
    }
    b.rect(2,h-36,11,13,m[0]);b.rect(3,h-35,9,11,r[4]);
    b.rect(3,h-35,9,1,r[6]);b.rect(3,h-34,1,7,r[5]);
    b.ellipse(8,h-31,2,2,m[0]);b.rect(7,h-30,2,4,m[0]);
    return b.canvas();
  });
}
// В плену один замок удерживает обе ветви цепи. Слева их держат
// косяки пролома, справа — анкеры у оружейной стойки.
function gaolBonds(wide){
  return made('gaol-bonds-'+wide,()=>{
    const b=new Buf(39,76),m=GAOL_BAR,r=GAOL_RUST,x=19,w=wide?13:5;
    const joint=wide?6:3,y=7+joint*5;
    for(const d of [-1,1]){
      const u=j=>x+d*rn(w*(joint-j)/(j<joint?joint:12-joint));
      for(let j=0;j<12;j++){
        const i=u(j),z=u(j+1),v=7+5*j;
        if(j%2){
          b.line(i,v,z,v+5,m[0],3);b.line(i,v,z,v+5,m[4]);
        }else{
          b.line(i,v,z,v+5,m[0],5);
          for(const k of [-1,1])b.line(i+k,v,z+k,v+5,m[k<0?5:3]);
        }
      }
      for(const v of [6,69]){
        const a=x+d*w;
        b.rect(a-3,v-3,7,7,m[0]);b.rect(a-2,v-2,5,5,m[2]);
        b.rect(a-2,v-2,5,1,m[4]);b.rect(a-1,v-1,2,2,m[5]);
      }
    }
    b.ellipse(x,y,5,6,m[0]);b.ellipse(x,y,4,5,m[4]);b.ellipse(x,y,2,3,m[1]);
    b.rect(x-6,y,13,12,m[0]);b.rect(x-5,y+1,11,10,r[3]);
    b.rect(x-5,y+1,10,1,r[5]);b.rect(x-5,y+2,1,6,r[4]);
    b.ellipse(x,y+5,2,2,r[0]);b.rect(x-1,y+5,2,4,r[0]);
    return b.canvas();
  });
}
function gaolStand(){
  return made('gaol-stand',()=>{
    const b=new Buf(32,16),m=GAOL_BAR,r=GAOL_RUST;
    b.rect(1,2,30,13,m[0]);b.rect(2,3,28,10,r[2]);
    for(const v of [4,8]){
      b.rect(2,v,28,3,r[3]);b.rect(2,v,25,1,r[4]);
    }
    b.rect(0,1,32,4,r[1]);b.rect(1,2,30,2,r[4]);b.rect(2,2,27,1,r[6]);
    for(const x of [3,25]){
      b.rect(x,4,4,12,m[0]);b.rect(x+1,4,2,10,m[2]);b.rect(x+1,5,1,2,m[5]);
      b.rect(x-1,12,6,3,m[1]);b.rect(x,12,4,1,m[4]);
    }
    return b.canvas();
  });
}
function gaolFace(q,X,Y){
  const t=G.ft,v=q.left,see=Math.abs(P.x-q.x)<87&&level(-q.h,60),walking=v>1;
  // Шаг связан с пройденным путём. Сигне успевает выйти до
  // низкого настила, Торир не попадает в открытый люк.
  const a=q.actor,dx=Math.max(0,v-1)*q.pace,x=q.x+q.d*dx,y=-q.h;
  a.x=x;a.y=y;a.t=t;
  a.face=walking?q.d:q.thanks||(see?Math.sign(P.x-x)||1:-q.d);
  const rise=see||q.id===5||v>0?1:.18,lean=Math.sin(t*1.94+q.id)*1.5;
  const low=1-(q.standK??rise);
  const p=pose({bare:true,ln:1+low*3,hy:low*7+lean*.28,hx:-low*3,nod:12+low*23-12*rise+lean*2,
    gk:1,g1x:10,g1y:-(see?15:14)+low*3-lean*.45,ab:6,bx:3,by:5+low*5,bb:13,f1x:8,f2x:-5});
  if(walking){
    p.gk=0;p.ln=q.pace*.14;p.nod=6;p.ax=2.5;p.ay=10;p.bx=4;p.by=8;
    gait(p,dx*TAU/cycOf(q.pace,a.L.k),q.pace,a.L.k,{sa:3,sb:4,sway:1.55});
  }else if(v>0){
    // У лучника и лекаря рука на груди, плотница протягивает клин.
    const give=smooth((v-.12)*3)*smooth((1-v)*4);
    p.g1x+=(q.id===3?5:-6)*give;p.g1y-=(q.id===3?.6:1)*give;p.nod=12*Math.sin(v*Math.PI);
  }
  if(!v&&q.signAt&&see){
    const age=t-q.signAt;
    if(q.id===1){
      // Два пальца к щеке, другая рука держит воображаемый лук.
      const k=smooth(age/.39)*(1-smooth((age-.9)/.42));
      p.g1x-=7*k;p.g1y-=14*k;p.bx+=15*k;p.by-=8*k;p.nod-=8*k;p.ln-=3*k;
    }else if(q.id===3){
      const k=smooth(age/.10)*(1-smooth((age-.21)/.52));
      p.ln-=8*k;p.nod+=18*k;p.bx+=7*k;p.by-=14*k;p.op2=k;p.g1x-=4*k;
      if(age<.24)p.lid=0;
    }else{
      const k=smooth(age/.23)*(1-smooth((age-1.1)/.45)),come=k*(.5-.5*Math.cos(age*11));
      p.g1x+=6*k-6*come;p.g1y-=9*k+3*come;p.op1=k-come;p.nod+=6*come;p.ln+=4*k;
    }
  }
  if(a.sewn)a.simCloth(clamp(t-(q.last||t),0,.05));
  q.last=t;folkGaze(a,p,t);a.paint(p,'gaol-'+q.id);
  g.save();g.globalAlpha=smooth((GAOL_LEAVE-v)*3);
  g.translate(X(x-a.rx*a.face),Y(y-a.ry));g.scale(a.face,1);g.drawImage(a.cv,0,0);g.restore();
  if(q.id===3&&v>.36&&v<.94){
    const u=X(a.wx(a.hand[0])),z=Y(a.wy(a.hand[1])),d=a.face;
    g.save();g.globalAlpha=smooth((v-.36)*9)*smooth((.94-v)*7);
    // Клин выходит из кулака в обе стороны, широкий торец на уровне большого пальца.
    northLine(u+d,z-1,u+4*d,z-7,'#35231a',4);
    northLine(u+3*d,z-6,u+6*d,z-12,'#35231a',3);
    northLine(u+d,z-2,u+4*d,z-7,'#ba7642',3);
    northLine(u+2*d,z-2,u+6*d,z-12,'#ffde8a');g.restore();
  }
}
function gaolCage(){
  return made('gaol-cage',()=>{
    const r=GAOL_BAR,m=GAOL_RUST,b=new Buf(51,60);
    for(const j of [2,8,14,20,26,32,38]){
      const x=5+j;
      b.path([25,5,25+(x-25)*.66,10,x,20,x,41,25+(x-25)*.84,52],r[0],3);
      b.path([25,5,25+(x-25)*.66,10,x,20,x,41,25+(x-25)*.84,52],r[3]);
      b.rect(x,16,1,3,r[4]);b.set(x,39,r[4]);
    }
    for(const [j,l] of [[17,20],[39,21],[51,17]]){
      b.rect(25-l,j-2,l*2,5,r[0]);b.rect(25-l,j-2,l*2,2,r[2]);
      b.rect(25-l,j-2,l*2,1,r[4]);
      for(let x=28-l;x<24+l;x+=6)b.set(x,j,r[4]);
    }
    b.ellipse(25,4,5,5,r[0]);b.ellipse(25,4,4,4,r[3]);b.ellipse(25,4,2,2,0);
    b.rect(22,33,7,9,m[2]);b.rect(23,33,5,7,m[4]);b.rect(24,35,3,2,r[0]);
    b.path([13,54,24,57,38,54],r[2],2);
    return b.outline(INK);
  });
}
const gaolSwing=q=>rn(Math.sin(G.ft*1.46+q.angle)*2);
function gaolCrash(q){
  shatter(gaolCage(),25,58,q.x+gaolSwing(q),-q.on,'iron',18,1,1.12);
}
// Два блока под одной балкой. Внешние касательные к роликам
// проходят через спусковой палец и проушину клетки.
function gaolTackle(){
  return made('gaol-tackle',()=>{
    const b=new Buf(48,27),m=GAOL_BAR,r=GAOL_RUST;
    // Обе щеки входят в свод. Брус ниже пяты арки, канат огибает
    // верх роликов и уходит за щёки, не пересекая оси.
    b.rect(3,8,42,7,m[0]);b.rect(4,9,40,4,r[2]);b.rect(4,9,40,1,r[4]);
    b.rect(12,13,24,2,r[1]);b.rect(12,13,24,1,r[5]);
    for(const x of [12,35]){
      b.rect(x-5,0,11,20,m[0]);b.rect(x-4,0,9,16,m[2]);b.rect(x-4,1,1,14,m[4]);
      b.rect(x-6,8,13,6,m[1]);b.rect(x-5,8,11,1,m[4]);b.set(x,10,m[5]);
      b.ellipse(x,20,7,7,m[0]);b.ellipse(x,20,6,6,r[4]);b.ellipse(x,20,5,5,m[1]);
      b.ellipse(x,20,4,4,m[3]);b.ellipse(x,20,2,2,m[1]);b.set(x,19,m[5]);
    }
    return b.canvas();
  });
}
function gaolHanging(s,X,Y,w){
  for(const q of s.hung){
    const u=X(q.x),top=Y(-q.top),end=Y(-q.on),v=end-rn(q.h);
    if(u< -63||u>w+63||end<0||top>V.h+16)continue;
    const pulley=q.on!==GAOL.D||q.heavy;
    const dx=gaolSwing(q);
    // Звенья идут вниз вместе с грузом. Свободный конец поднимается
    // ровно на величину спуска, короткий крюк остаётся после удара.
    chainTo(u+dx,v-54,u,top+(pulley?20:5));
    if(pulley){
      const fall=q.restH-rn(q.h),anchor=u-33,free=end-29-fall;
      northPixel(anchor-1,top+20,3,free-top-19,'#352415');
      northPixel(anchor,top+20,1,free-top-19,'#a17a43');
      g.drawImage(gaolTackle(),u-40,top);
      for(const x of [anchor+5,u-5])for(const d of [-1,1]){
        northPixel(x+d*3*Math.cos(fall/5),top+20+d*3*Math.sin(fall/5),1,1,'#afa28f');
      }
      // Стальной палец с пятой на подоконнике остаётся после срыва клетки.
      northPixel(anchor-5,end-27,11,11,'#111419');
      northPixel(anchor-4,end-26,9,9,'#303a3e');
      northPixel(anchor-4,end-26,1,8,'#5e6a68');
      northPixel(anchor-7,end-21,15,5,'#171b1f');
      northPixel(anchor-6,end-20,13,1,'#84928a');
      northPixel(anchor-3,end-28,7,6,'#171b1f');
      northPixel(anchor-2,end-28,5,4,'#596565');
      northPixel(anchor-1,end-28,3,1,'#acac95');
      if(!q.down){
        northPixel(anchor-5,end-32,10,7,'#4d271b');northPixel(anchor-5,end-32,10,2,'#de9d54');
        northPixel(anchor-3,end-29,6,2,'#8a3922');
        northLine(anchor-2,end-26,anchor-5,end-18,'#c24c2f',2);
      }else{
        northLine(anchor,free,anchor-2,free+3,'#9b7049');northLine(anchor,free,anchor+2,free+4,'#604533');
      }
    }else{
      northPixel(u-5,top,11,6,'#141a20');northPixel(u-4,top+1,9,3,'#424d52');
      northPixel(u-3,top+2,1,1,'#87928c');northPixel(u+3,top+2,1,1,'#87928c');
    }
    if(q.landed){
      northPixel(u+dx-2,v-56,5,6,'#192223');northPixel(u+dx-1,v-54,3,3,'#666c66');
      northPixel(u+dx+2,v-53,2,2,'#89908a');
      continue;
    }
    g.drawImage(gaolCage().cv||(gaolCage().cv=gaolCage().canvas()),u+dx-25,v-58);
  }
}
function gaolBack(s,X,Y,w){
  const {A,B,C,D,coinX}=GAOL,t=G.taken;
  if(!t.coinWall&&onScreen(X(coinX),w,20))g.drawImage(gaolCore(),X(coinX)-10,Y(-D)-KIND.gaolSeal.h);
  gaolHanging(s,X,Y,w);
  // Под котлом горит сам походный костёр. Между прутьями
  // решётки видны только тлеющие угли, в том числе до розжига.
  const x=X(GAOL_HEARTH.x),y=Y(-B);
  if(x> -106&&x<w+106&&y>0&&y<V.h+120){
    const lit=G.fires[GAOL_HEARTH.i];
    for(let i=-4;i<4;i++){
      const u=x+i*7+3,v=y-11-rn(2*Math.cos(i*4.7));
      const hot=Math.sin(G.ft*6+i*9.2)>.42;
      northPixel(u,v,3,2,hot?'#d85c20':'#892d15');
      northPixel(u+1,v,1,1,hot&&lit?'#ffe487':hot?'#fdac46':'#e56325');
    }
    if(!lit)addLight(GAOL_HEARTH.x,-B-11,74,'#ef8233',.46+.05*Math.sin(G.ft*5),.17);
  }
  for(const q of s.cells){
    const u=X(q.x),v=Y(-q.h);if(u< -153||u>w+153||v<0||v>V.h+117)continue;
    if(q.left<GAOL_LEAVE)gaolFace(q,X,Y);
    gaolGrate(u,v,q.left*1.36);
    if(!q.left){
      // Пальцы огибают прут. Кисть остаётся внутри камеры.
      const a=q.actor,x=u+9*a.face,y=Y(a.wy(a.hand[1]));
      if(Math.abs(X(a.wx(a.hand[0]))-x)<2){
        northPixel(x-1,y-2,3,4,css(a.L.skin[1]));
        for(const z of [-2,0])northPixel(x-1,y+z,3,1,css(a.L.skin[2]));
      }
      const k=rn(Math.max(0,Math.sin(4*G.ft+q.x))*3);
      northPixel(u+18-k,v-28,1+2*k,1,'#ffe9a7');
      northPixel(u+18,v-28-k,1,1+2*k,'#ffe9a7');
    }
    if(q.left<1.6)addLight(q.x,-q.h-41,68,'#ffe0ab',.82*smooth((1.6-q.left)/1.25),.3);
  }
  gaolFlowArt(s,X,Y,w);
  gaolValves(s,X,Y,w);
  const {gate,right,h}=GAOL.cell,z=Y(-D),u=gaolClearance(s);
  if(u<h)g.drawImage(gaolPortcullis(),0,u,20,h-u,X(gate)-9,z-h,20,h-u);
  if(t.inCell){
    if(t.coinWall)g.drawImage(gaolBonds(true),X(coinX)-19,z-76);
    g.drawImage(gaolBonds(false),X(right+10)-19,z-76);
    const tr=s.scurry||0;
    if(tr<1.6){
      const r=s.escapeRat,b=r.buf.clear(),run=tr>0;
      ratArt(b,20,18,{ph:tr*3.4,g:+run,w:tr?tr*24:G.ft*2.7,up:1,sn:Math.sin(G.ft*8)*.6});b.outline(EDGE);b.canvas(r.cv);
      g.save();g.globalAlpha=clamp(2.9-tr*2,0,1);g.translate(X(735-133*smooth(tr/1.53)),z);g.scale(-1,1);
      g.drawImage(r.cv,-20,-18);g.restore();
    }
    if(!t.cellPin){
      const u=X(729),d=z-8;
      northLine(u,d,u-9,d+4,'#dabb79');northPixel(u-10,d+2,1,3,'#fbd991');
      addLight(732,-D-6,34,'#baefff',.75,.22);
      if(t.freed)northPixel(X(608),z-14,4,1,'#fbdf9d');
    }
    const u=X(892);
    g.drawImage(gaolStand(),u-16,z-16);
    g.drawImage(icon(BAG.arm),u-12,z-(BAG.arm==='bell'?36:37));
    addLight(892,-D-24,67,'#ffc752',1,.26);
  }
}
function gaolFront(s,X,Y,w,h,SX,SY){
  for(const f of s.guards){
    if(f.dead||f.patrol.broken||!f.hand2)continue;
    // Короткое кольцо идёт от ладони, свет качается вместе с клеткой.
    const [a,b]=gaolHand(f),d=f.face;
    const sway=rn(Math.sin(G.ft*4.8+f.home)*1.8-f.vx*.028),k=f.state==='idle'?.89:.65;
    const j=G.stop>0&&G.jit===f&&!G.calm?((G.t*60|0)%2?2:-1):0;
    const x=a+sway+j,y=b+(f.lag||0)+(f.sink||0),u=SX(x),v=SY(y);
    if(u< -160||u>w+160||v< -33||v>h+70)continue;
    const depth=rn(clamp(-f.patrol.on-y-7,7,30));
    g.save();g.translate(u,v);
    if(f.state==='idle'&&!G.calm)for(let i=0;i<110;i++){
      const n=i/110;
      g.globalAlpha=(1-n)*.084;
      northPixel(d*i,9+rn((depth-18)*n),1,rn(4+n*26),'#ffd98c');
    }
    g.globalAlpha=1;
    northLine(-sway,0,0,3,'#997759');
    g.drawImage(lanternArt(),-6,2,13,17);
    const flicker=Math.sin(G.ft*7.5+f.home);
    northPixel(d,10-rn(flicker),1,4+rn(flicker),flicker>0?'#ffffdd':'#fff0ae');
    g.restore();
    addLight(x,y+12,98,'#ffc257',k+.1*flicker,.25);
  }
  for(const p of s.sparks){
    const u=X(p.x),v=Y(p.y);
    northPixel(u-4,v-4,9,5,'#281e1a');northPixel(u-2,v-5,6,3,'#f69d43');northPixel(u-3,v-4,3,2,'#ffec9b');
    addLight(p.x,p.y,51,'#ffa04a',clamp(1-p.t,0,1),.18);
  }
  gaolSurface(s,X,Y,w,h);gaolSill(s,X,Y,w,h);
}
function gaolPeg(b,x,v){
  const m=GAOL_BAR,r=GAOL_RUST;
  b.rect(x-12,v-48,24,44,r[0]);b.rect(x-11,v-47,22,43,r[2]);
  b.rect(x-10,v-47,20,1,r[4]);b.rect(x-9,v-46,2,41,r[3]);b.rect(x+6,v-44,1,38,r[1]);
  for(const y of [v-42,v-10]){
    b.rect(x-11,y-1,21,3,m[1]);b.rect(x-9,y-1,18,1,m[3]);
    b.set(x-8,y,m[5]);b.set(x+7,y,m[4]);
  }
  b.ellipse(x,v-35,3,3,m[0]);b.ellipse(x,v-36,2,2,m[4]);b.set(x,v-37,m[6]);
}
