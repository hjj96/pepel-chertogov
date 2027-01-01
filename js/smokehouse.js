'use strict';
/* Дальняя стена. В проёмах видны противоположная сторона трапезной,
   дальние мостки и позади них шахты. Балки на месте свода не плывут. */
function larderGalleries(r,seed){
  const b=new Buf(704,288),R=rng(seed);
  const c=r.map(v=>mix(v,r[2],.23)),warm=KITCH.bronze;
  // Нижний помост и верхний обход: дальние фонари горят на высоте
  // рук, стопы разносчиков опираются на балки нижнего настила.
  for(let n=0;n<8;n++){
    const x=88*n+3;
    b.rect(x-4,0,9,260,c[1]);b.rect(x-3,0,1,260,c[3]);
    for(const y of [83,169]){
      for(const d of [-1,1]){
        b.line(x,y+30,x+d*30,y+1,c[1],5);
        b.line(x,y+34,x+d*30,y+4,c[3]);
        b.line(x,y+2,x+d*39,y+6,c[2],4);
      }
      b.rect(x-6,y,90,8,c[1]);b.rect(x-6,y,90,1,c[4]);
      for(let j=0;j<4;j++)b.rect(x+j*22,y-15,2,16,c[2]);
      b.rect(x,y-14,88,2,c[3]);b.rect(x,y-15,88,1,c[4]);
    }
    const u=x+44,v=148,rise=R.int(17,41);
    if(n%2){
      b.ellipse(u,v,24,24,c[2]);b.rect(u-24,v,49,21,c[2]);
      b.ellipse(u,v,16,16,c[1]);b.rect(u-16,v,33,21,c[1]);
      b.rect(u-12,v+8,25,11,warm[3]);
      for(let i=0;i<24;i++)b.rect(u-12+i,v+R.int(4,12),1,7,warm[R.int(4,5)]);
      b.rect(u-8,v+13,17,5,warm[6]);
      b.rect(u-9,v-75,19,53,c[2]);b.rect(u+6,v-74,3,53,c[3]);
      b.rect(u-12,v-38,25,5,c[1]);b.rect(u-12,v-38,25,1,c[4]);
      b.rect(u-16,v-29,33,6,c[2]);
      vaultDistance.glow(b,u,v+10,29,warm[5],.26);
      for(let i=-1;i<2;i++)b.rect(u+i*8,v-5,2,24,c[1]);
      b.rect(u-18,v+1,36,2,c[1]);
    }else{
      b.rect(u-4,v-64,9,49,c[2]);b.rect(u-6,v-66,12,8,c[1]);
      for(let j=0;j<3;j++){
        const a=x+28+j*15;
        b.line(a,89,a+3,88+rise,c[1],2);
        b.ellipse(a+1,92+rise,7,9,c[1]);b.line(a,94+rise,a,107+rise,c[1],4);
        b.ellipse(a+4,91+rise,2,6,c[3]);
      }
    }
    b.rect(x-6,201,87,8,c[2]);
    for(const d of [-1,1]){
      const a=u+d*16;
      b.ellipse(a,72,12,12,c[1]);b.rect(a-6,46,12,21,c[1]);b.rect(a-8,43,16,4,c[1]);
      b.rect(a-4,46,2,15,c[3]);b.ellipse(a-6,66,2,3,c[3]);
    }
    if(n%3!==0){
      const a=x+9;
      b.rect(a,78,2,33,c[1]);b.rect(a-4,107,10,14,c[1]);
      b.rect(a-2,109,6,9,warm[5]);b.rect(a-1,111,3,6,warm[7]);
    }
  }
  return b;
}
function larderParade(x0,x1,y0,y1,mx,eh,w,h,gy,mid,top){
  if(G.calm)return;
  // Высота берётся от настила в drawDepths. У видимых частей
  // одной галереи общая фаза, даже когда проём рассечён стойкой.
  const step=G.ft*2.85+mid,face=mid%2===0?1:-1;
  const x=rn(w/2+((G.ft*23*face+mid-(mx-mid)*.36)%664+996)%664-332);
  if(x<x0-28||x>x1+28||x<-36||x>w+36)return;
  const y=rn(top+169);
  const f=rn(Math.cos(step)*6),k=rn(1.2*Math.sin(step*2));
  g.save();g.translate(x,y);g.scale(face,1);
  for(const d of [-1,1]){
    const a=rn(d*f),v=rn(-Math.max(0,d*Math.sin(step))*4);
    northLine(-4*d,-16+k,a,v-3,'#211816',4);northPixel(a-1,v-3,9,3,'#211816');
  }
  northLine(-4,-30+k,1,-17+k,'#201715',11);
  northLine(-6,-26+k,2,-14+k,'#201715',8);
  northPixel(-6,-27+k,16,12,'#201715');northPixel(1,-35+k,11,12,'#201715');
  northPixel(6,-31+k,12,3,'#201715');northPixel(7,-33+k,2,1,'#b89354');
  northPixel(-1,-38+k,15,4,'#291c18');northPixel(0,-41+k,11,5,'#291c18');
  northLine(8,-22+k,19,-18+k,'#201715',5);northPixel(12,-21+k,20,2,'#171011');
  northPixel(15,-24+k,14,3,'#231514');northPixel(18,-26+k,8,2,'#382318');
  g.restore();
}
function larderViews(){
  const sepia=ramp('#140f11 #241918 #34221d #412d21 #523523 #704728 #926330 #b6844a');
  const cool=ramp('#10101a #151e28 #24323a #364354 #45596a #516e7b #73888f #97b5b3');
  const fog=ramp('#0d0e12 #171b20 #1f2c2d #323c3c #455351 #5f6b57 #878668 #b4a07a');
  const row=(b,k,v,base,up=0)=>({cv:b.canvas(),k,v,base,up});
  const hall=[row(vaultDistance.hearth(),.13,.19,228),
    row(larderGalleries(sepia,731),.36,.41,224),row(pillarsNear(802,273,241,{r:sepia,step:[143,244],w:[10,16],seed:461}),.64,.72,249)];
  const quarry=[...vaultDistance.cellar(row,cool,true),
    row(larderCavern(cool),.41,.49,201),
    row(pillarsNear(742,265,233,{r:cool,seed:441,step:[165,234],w:[9,17]}),.58,.65,235)];
  const hole=[...vaultDistance.cellar(row,fog,false),
    row(pillarsNear(684,219,182,{r:fog,seed:271,step:[117,218],w:[12,22]}),.53,.61,186)];
  hall[1].over=larderParade;
  for(const [i,r] of LARDER.rooms.entries())VIEWS[r.id]=i===0||i===11||i===14?hole:
    i===4||i===5||i===6||i===9?quarry:hall;
}
function larderTray(b,a,z,y,v,opts={}){
  const r=opts.tray?KITCH.smoke:KITCH.oak,m=KITCH.iron,w=z-a,p=y-v;
  const leg=opts.small?8:w>157?19:12;
  for(const d of [-1,1]){
    const x=d<0?a+leg*.8:z-leg*.8;
    const k=rn(Math.min(37,w*.31));
    b.rect(x-leg/2-3,p+2,leg+6,v-3,r[1]);
    brace(b,x,p+v*.74,x-d*k,p+6,leg*.62,a+d*8+23,{r});
    stanchion(b,x,y,p+3,leg,a+31,{r});
    for(const j of [v-10,9]){
      b.rect(x-leg*.5-1,p+j,leg+3,6,m[1]);
      b.rect(x-leg*.5,p+1+j,leg,3,m[3]);
      b.rect(x-leg*.5,p+1+j,3,3,m[5]);
      b.set(x+2,p+2+j,m[6]);
    }
  }
  if(v>50)joist(b,a+14,z-14,p+11,4,a-77,{r:KITCH.ash});
  joist(b,a,z+1,p,v>50?11:8,z,{r});
  b.rect(a,p+1,w,1,r[5]);b.rect(a,p,w,1,r[7]);
  for(let i=a+4;i<z;i+=16){
    b.rect(i,p+4,2,2,m[1]);b.set(i,p+4,m[5]);if(i+3<z)b.set(i+3,p,r[3]);
  }
}
function larderBeams(b,a,z,y,t,cols,options={}){
  const r=KITCH.ash,m=KITCH.iron,h=options.h||136,v=y-h;
  for(let i=1;i<cols.length;i++){
    const l=cols[i-1],z=cols[i],x=rn((l+z)/2);
    if(z-l<104)continue;
    const top=Math.max(t,v-35);
    for(const a of [l,z])brace(b,a,v+3,x,top+2,9,a+x,{r});
    stanchion(b,x,v+1,top,9,x,{r:KITCH.oak});
    bind(b,x-5,v-8,11);
  }
  for(const u of cols){
    b.rect(u-13,t,18,y-t,r[1]);stanchion(b,u,y,t,17,u+73,{r});
    // Над хлебной доской укоротить подкосы у факела.
    const [joint,pin]=u===586?[29,22]:[53,41];
    for(const d of [-1,1])if(u+d*58>a&&u+d*58<z){
      brace(b,u,v+joint,u+d*58,v+3,13,u+d,{r});
      if(joint>40){
        brace(b,u,v+joint+15,u+d*58,v+10,5,u-d,{r:KITCH.oak});
        b.line(u+d*9,v+joint+7,u+d*56,v+12,KITCH.bronze[4]);
      }
      b.rect(u+d*10-2,v+pin,4,4,m[1]);b.rect(u+d*10-1,v+pin,2,2,m[5]);
    }
    for(const j of [v+13,y-25,y-18]){
      b.rect(u-10,j,21,6,m[1]);b.rect(u-10,j+1,19,3,m[3]);b.rect(u-8,j+1,4,2,m[4]);
      b.set(u+3,j+2,m[6]);
    }
  }
  joist(b,a,z,v,14,a+42,{r});
  b.rect(a,v+13,z-a,2,r[1]);
  for(const u of cols){
    b.poly([u-23,v+10,u+23,v+10,u+12,v+23,u-12,v+23],r[1]);
    joist(b,u-18,u+19,v+9,8,u,{r:KITCH.oak});
    b.rect(u-7,v-2,15,23,m[1]);b.rect(u-6,v-1,13,20,m[3]);
    b.ellipse(u,v+8,6,6,KITCH.bronze[3]);b.ellipse(u,v+8,4,4,KITCH.bronze[5]);
    b.ellipse(u,v+8,2,2,m[1]);b.set(u+2,v+5,KITCH.bronze[7]);
  }
}
// Каменный раструб со сходящимися к дымоходу медными швами.
// Каждый клин портала опирается на соседний до самой пяты.
function larderHood(b,x,y,h){
  const c=KITCH.bronze,r=KITCH.iron,m=KITCH.smoke;
  for(const d of [-1,1]){
    const u=x+d*72;
    b.rect(u-11,y-67,23,67,m[1]);b.rect(u-9,y-66,19,65,m[3]);
    b.rect(u+3,y-66,6,65,m[4]);b.rect(u-5,y-64,5,65,m[2]);
    for(const t of [60,22,10]){
      b.rect(u-13,y-t,27,8,m[1]);b.rect(u-12,y-t,25,5,m[4]);
      b.rect(u-11,y-t,22,1,m[6]);
    }
    const a=x+d*39;
    b.rect(a-4,y-h,9,h-90,m[1]);b.rect(a-2,y-h,5,h-90,m[4]);
    b.rect(a+1,y-h,2,h-90,m[5]);
  }
  for(let i=0;i<32;i++){
    const w=48+rn(i*1.22);
    b.rect(x-w,y-101+i,w*2+1,1,u=>{
      const a=4*(u-x)/w,q=Math.floor(a);
      return c[a-q<.06?1:a-q>.93?5:3+(q===0||q===2?1:0)-(q< -1?1:0)];
    });
  }
  for(const [w,t] of [[53,106],[80,82],[93,74]]){
    b.rect(x-w,y-t,2*w+1,7,r[0]);b.rect(x-w+1,y-t,2*w-1,5,r[3]);
    b.rect(x-w+2,y-t,2*w-3,1,c[6]);b.rect(x-w+3,y-t+4,2*w-5,1,c[3]);
  }
  for(let i=-66;i<=66;i++)for(let j=0;j<=42;j++){
    const u=i/52,v=j/29,t=Math.hypot(u,v);
    if(t<1||t>1.27)continue;
    const z=Math.atan2(v,u)/Math.PI*13,a=z-Math.floor(z);
    b.set(x+i,y-33-j,m[t<1.04||a<.065||t>1.25?0:a<.14||t>1.21?6:3+((z|0)%2)+(i>0?1:0)]);
  }
  b.poly([x-13,y-83,x+13,y-83,x+7,y-59,x,y-54,x-7,y-59],r[0]);
  b.poly([x-10,y-81,x+10,y-81,x+5,y-60,x,y-57,x-5,y-60],c[3]);
  b.path([x-5,y-75,x,y-64,x+5,y-75],c[6],2);b.line(x,y-78,x,y-67,c[5]);
}
function larderStove(b,x,y,h,s){
  const m=KITCH.smoke,c=KITCH.coal,r=KITCH.iron;
  const Y=y-28;
  blocks(b,x-43,x+44,y,y-h,s,{lo:1.55});
  for(let h=1;h<=100;h++){
    const u=h<67?87:rn(87-37*smooth((h-67)/31));
    b.rect(x-u,y-h,2*u+1,1,i=>{
      const a=i-x+(h%22<11?13:0),top=h%11===9;
      const k=top?4:h%11===0||a%27===0?1:hash2(a/27|0,h/11|0,s)>.66?3:2;
      return m[k+(i<x+6?0:1)];
    });
  }
  for(const [w,h] of [[49,105],[52,92],[90,72],[93,20]]){
    b.rect(x-w,y-h,2*w,6,m[1]);b.rect(x-w,y-h,2*w,1,m[5]);
  }
  const a=53;
  b.ellipse(x,Y-5,a,32,r[1]);b.rect(x-a,Y-5,106,11,r[1]);
  larderHood(b,x,y,h);
  b.ellipse(x,Y-2,49,26,c[1]);b.rect(x-49,Y-2,98,9,c[1]);
  for(const a of [42,32,23])b.ellipse(x,Y+3,a,7+rn(a*.31),c[7-Math.ceil(a/10)]);
  for(let i=0;i<80;i++){
    const u=rn(x-39+80*hash2(i,1,s));
    b.rect(u,Y+4-hash2(i,2,s)*6,2+rn(hash2(i,3,s)*3),3,c[i%4+4]);
  }
  for(let j=-4;j<=4;j++){
    const u=x+j*10;
    b.rect(u-2,Y-13,4,19,r[1]);b.rect(u-2,Y-12,1,16,m[4]);
  }
  b.rect(x-51,Y-7,103,4,r[1]);b.rect(x-49,Y-7,96,1,c[4]);
  // Под колосниками — тяжёлый зольник на кирпичной ступени.
  b.rect(x-53,Y+5,107,14,r[1]);b.rect(x-52,Y+7,105,11,r[2]);
  b.rect(x-53,Y+5,107,2,r[4]);b.rect(x-46,Y+5,93,1,c[5]);
  for(let j=-5;j<=5;j++){
    const u=x+j*8;
    b.rect(u-2,Y+9,5,7,r[0]);b.rect(u-1,Y+10,3,4,c[3]);
    b.set(u,Y+11,c[j%3===0?6:5]);b.rect(u-2,Y+16,5,1,r[3]);
  }
  for(const d of [-1,1]){
    const u=x+48*d;
    b.rect(u-2,Y+6,5,12,r[1]);b.rect(u-2,Y+6,1,11,r[4]);b.set(u,Y+9,r[6]);
  }
  b.rect(x-62,y-10,125,10,m[1]);
  for(let j=-3;j<=3;j++){
    b.rect(x+j*17-8,y-8,16,7,m[j%2?3:2]);b.rect(x+j*17-8,y-8,16,1,m[5]);
  }
  for(const d of [-1,1]){
    b.rect(x+d*72-4,y-56,9,3,r[2]);b.rect(x+d*72-2,y-58,4,6,r[4]);
  }
}
// В открытом очаге угли лежат на чугунной решётке. У вертела
// поддон на ножках, под тяжёлым котлом — широкая каменная постель.
function larderHearth(b,x,y,cauldron){
  const w=cauldron?52:39,r=KITCH.iron,c=KITCH.coal,m=KITCH.smoke;
  const u=x-w,v=y-(cauldron?10:12);
  b.rect(u+2,y-2,2*w-3,2,r[0]);
  if(cauldron){
    for(let i=0;i<8;i++){
      const a=u+i*13;
      b.rect(a,v+1,13,9,m[1]);b.rect(a+1,v+2,12,7,m[i%3===0?3:2]);
      b.rect(a+1,v+3,11,1,m[4]);b.set(a+2,v+4,m[5]);
    }
  }else{
    for(const d of [-1,1]){
      const a=x+d*(w-11);
      b.rect(a-5,v+4,11,8,r[1]);b.rect(a-3,v+4,6,6,r[3]);
      b.rect(a-4,y-3,9,1,r[5]);b.set(a+1,y-4,r[5]);
    }
  }
  b.rect(u,v,2*w+1,6,r[0]);b.rect(u+1,v+1,2*w-1,4,r[2]);
  b.rect(u+2,v-2,2*w-3,4,c[3]);
  const R=rng(x);
  for(let i=u+3;i<u+2*w-2;i+=3){
    b.ellipse(i,v-1,R.int(2,4),R.int(2,4),c[R.int(2,5)]);
    b.rect(i-1,v-R.int(0,2),R.int(1,3),1,c[R.int(5,8)]);
  }
  b.rect(u-1,v+2,2*w+3,3,r[1]);b.rect(u,v+2,2*w+1,1,c[4]);
  for(let i=-w+4;i<w;i+=10){
    b.rect(x+i-1,v+1,4,5,r[2]);b.rect(x+i-1,v+1,3,1,r[5]);
    b.set(x+i,v+3,r[6]);
  }
  for(const a of [u-1,u+w*2-2]){
    b.rect(a,v-5,4,9,r[1]);b.rect(a+1,v-5,1,7,r[5]);b.rect(a-1,v-5,6,2,r[4]);
  }
}
function larderRoots(b,x,y,n,s){
  const R=rng(s),m=KITCH.ash;
  for(let i=0;i<n;i++){
    const h=R.int(34,107),a=x+R.int(-46,46),z=a+R.int(-42,37),k=R.int(2,5);
    b.noodle(a,y,z+22,y+h*.54,z,y+h,k,1,m[1]);
    b.noodle(a-1,y,z+21,y+h*.54,z-1,y+h,k*.53,.6,m[3]);
    const u=z+R.int(-11,11),v=y+h+5,leaves=[];
    for(let j=0;j<3;j++)leaves.push([R.int(2,29),R.int(2,4)]);
    b.line(z,y+h-1,u,v,m[2]);
    b.line(u,v,u,v+Math.max(...leaves.map(([p])=>p))-2,KITCH.chive[1]);
    for(const [p,c] of leaves){
      const d=p%2?1:-1;
      b.line(u,v+p-2,u+d*3,v+p,KITCH.chive[2]);
      b.ellipse(u+d*3,v+p,2,4,KITCH.chive[c]);
    }
  }
}
function kitchenWindow(b,a,z,y,v,h){
  const r=KITCH.ash;
  b.rect(a,y-v-h,z-a,h,0);
  joist(b,a-6,z+8,y-v-3,7,z+5,{r});
  joist(b,a-6,z+8,y-v-h,11,a,{r});
  for(const x of [a,z])stanchion(b,x,y-v+1,y-v-h,11,x,{r});
  b.rect(a+4,y-v-5,z-a-8,2,r[5]);
  for(const [x,d] of [[a,1],[z,-1]]){
    const t=y-v-h,n=Math.min(31,rn((z-a)*.33));
    brace(b,x,t+10+n,x+d*n,t+6,7,x,{r:KITCH.oak});
    bind(b,x-6,t+n+7,13);bind(b,x-7,y-v-11,15);
  }
  if(z-a>114){
    const u=rn((a+z)/2);
    stanchion(b,u,y-v-4,y-v-h+6,9,u,{r});
    joist(b,a,z,y-v-h+26,6,u,{r});
  }
}
function larderShade(b,x,y,w,h,t){
  const c=KITCH.ash[1];
  for(let u=rn(x);u<x+w;u++)for(let v=rn(y);v<y+h;v++){
    const f=b.d[u+v*b.w];
    if(f)b.set(u,v,mix(f,c,t));
  }
}
function larderShelf(b,x,z,y,str){
  const r=KITCH.ash,c=KITCH.iron;
  for(const [a,d] of [[x+16,1],[z-16,-1]]){
    brace(b,a,y+21,a+d*21,y+6,5,a,{r});stanchion(b,a,y+26,y-27,7,a+2,{r});
  }
  joist(b,x,z,y,7,x+19,{r});
  for(const a of [x+14,z-14])b.rect(a-2,y+2,5,3,c[2]);
  const R=rng(x);
  for(const [i,what] of [...str].entries()){
    const u=rn(x+24+(z-x-48)*i/Math.max(1,str.length-1));
    switch(what){
      case 'м': kitchenBowl(b,u,y,29,3,KITCH.iron);break;
      case 'с': sackArt(b,u,y,21,22,i+35);break;
      case 'к': kitchenLoaf(b,u,y,i+21,31,16);break;
      case 'т': urnArt(b,u,y,26,26+i%2*9,i+742,{r:KITCH.pottery,ears:true,kind:1});break;
      case 'з': urnArt(b,u,y,21,R.int(28,38),i+621,{r:KITCH.patina,kind:2});break;
      case 'л': kitchenBowl(b,u,y,26,4,KITCH.ash);break;
    }
  }
  b.rect(x,y+1,z-x,1,r[5]);
  larderShade(b,x,y-41,z-x,41,.25);
}
const LARDER_BAR=166;
// Сменный камень на клиньях и бегун в дубовой станине.
// Ближнее плечо и втулка рисуются перед диском, стойки за ним.
function kitchenMill(b,x,y,spare){
  const {oak:r,ash,iron:m,bronze:c}=KITCH;
  const w=spare?45:55,v=y-w-16;
  const pin=(u,t)=>{
    b.rect(u-5,t-5,11,11,m[0]);b.rect(u-4,t-4,9,8,m[3]);
    b.rect(u-4,t-4,9,1,m[5]);b.rect(u-2,t-2,5,5,c[1]);
    b.rect(u-1,t-2,3,3,c[4]);b.rect(u-1,t-2,2,1,c[6]);
  };
  if(spare){
    // Обхваты лежат по касательной к камню. Скоба висит на крюке,
    // не заслоняя отверстие для оси.
    const top=v-w-27;
    gaolChain(b,x,top,y-217);
    for(const d of [-1,1]){
      const u=x+d*33;
      brace(b,x,top,u,top+22,6,x+d,{r:m});
      brace(b,u,top+22,x+d*45,v-4,5,x-d,{r:m});
      pin(u,top+22);
    }
    b.ellipse(x,top,7,7,m[0]);b.ellipse(x,top,5,5,c[4]);b.ellipse(x,top,3,3,m[2]);
  }else{
    for(const d of [-1,1]){
      const u=x+d*59;
      stanchion(b,u,y,y-145,11,u,{r:ash});
      brace(b,u,y-111,u-d*32,y-142,9,u,{r});
      pin(u,y-114);pin(u,y-16);
    }
    joist(b,x-65,x+66,y-147,12,x,{r});
    for(const d of [-1,1])pin(x+d*59,y-141);
    // Раструб зернового ларя. Доски сходятся к узкому выпуску.
    for(let i=0;i<35;i++){
      const z=11+rn(i*.9);
      for(let j=-z;j<=z;j++){
        const f=(j+z)/(2*z),edge=7*f%1;
        const tone=edge<.1?1:edge<.23?6:f<.25?3:f<.8?4:5;
        b.set(x+j,y-127-i,r[tone]);
      }
    }
    joist(b,x-45,x+46,y-166,7,x+1,{r});
    b.rect(x-44,y-166,89,1,c[6]);
    for(const [u,t] of [[x-36,y-162],[x+36,y-162],[x-8,y-132],[x+8,y-132]])pin(u,t);
  }
  larderStone(b,x,v,w,spare?21:89);
  joist(b,x-w-6,x+w+8,y-17,14,x+2,{r});
  for(const d of [-1,1]){
    const u=x+d*(w-5);
    b.poly([u,y-34,u,y-16,u-d*21,y-16],r[2]);
    b.line(u,y-34,u-d*21,y-17,r[5],3);
    if(!spare)brace(b,u,y-13,x,v,12,u,{r});
    pin(u,y-12);
  }
  if(spare){
    for(const d of [-1,1]){
      const u=x+d*44;
      b.rect(u-3,v-10,7,20,m[1]);b.rect(u-2,v-10,3,18,m[4]);
      pin(u,v);
    }
  }else{
    for(const [d,k] of [[17,0],[16,5],[14,2],[11,4],[9,1]])b.ellipse(x,v,d,d,c[k]);
    b.rect(x-6,v-6,13,13,m[3]);b.rect(x-6,v-6,13,2,m[6]);
    b.rect(x+3,v-3,3,9,m[2]);b.rect(x-3,v-3,6,6,m[1]);
  }
}
function larderRoom(b,r,i){
  const p=LARDER,{A,B,C}=p,h=r.bot,y=p.U-h,a=r.x0,z=r.x1,t=p.U-r.top,R=rng(113+i);
  if(!i){p.embers=[];p.fume=[];}
  const stone=[0,5,11,14].includes(i)?TOMB.stone:[4,6,9].includes(i)?TOMB.blue:TOMB.warm;
  const lamp=(u,m,cold=false)=>p.lamps.push([u,h+m,cold]);
  const stove=(u,v,pot=false)=>{
    if(v)b.rect(u-87,y-v,175,v,KITCH.smoke[1]);
    larderStove(b,u,y-v,y-t-v,u+8);
    if(pot)larderHearth(b,u,y-v,true);
    p.embers.push([u,h+v+(pot?10:24)]);
  };
  const smoke=(u,v,n=58)=>p.fume.push([u,h+v,n]);
  const ledge=(u,v,k)=>larderShelf(b,u[0],u[1],y-v,k);
  const slit=(u,w,k,d=14)=>{
    openArch(b,u,y,w,k,1141+u,{low:d,rise:.76});
    vaultRibs(b,u,y,w,k,'kitchen',false,.76);
  };
  const window=(lo,hi,d,k)=>kitchenWindow(b,lo,hi,y,d,k);
  const beams=(cols,d)=>larderBeams(b,a,z,y,t,cols,{h:d});
  const hook=(u,v,k,j=0)=>{
    // У медной посуды и у падающих блюд одна несущая балка.
    const pan=k==='p';
    gaolChain(b,u,y-v,pan?y-LARDER_BAR+3:p.U-rn(r.hi(u))-3);
    if(pan)stud(u,LARDER_BAR-3);
    b.ellipse(u,y-v,4,5,KITCH.iron[2]);b.ellipse(u-1,y-v+1,2.4,3.8,KITCH.iron[4]);
    if(k==='h')larderHam(b,u,y-v+9,u+227);
    if(k==='f')larderFish(b,u,y-v+3,u+77,j||50);
    if(k==='p')larderPan(b,u,y-v+3,j||17);
    if(k==='a')larderBraid(b,u,y-v+8,j||5,u);
    if(k==='g')larderHerb(b,u,y-v+3,u,j);
  };
  const boles=(u,d)=>larderRoots(b,u,p.U-rn(r.hi(u))-10,d,u+61);
  const post=(u,v=168,w=21)=>{
    // Капитель несёт последний ряд блоков под кривым сводом.
    vaultSeat(b,u,w,t,y-v);
    column(b,u,y,w,v,u+44,{kinds:['weave','knot','oct'],cap:2,wear:2,moss:.14});
  };
  const lintel=(x1,x2,v,c=KITCH.ash)=>joist(b,x1,x2,y-v,10,x1,{r:c});
  const stud=(u,v)=>{
    b.rect(u-3,y-v-3,7,7,KITCH.iron[1]);b.rect(u-2,y-v-2,5,4,KITCH.iron[3]);
    b.rect(u-1,y-v-1,3,2,KITCH.iron[1]);b.set(u-1,y-v-1,KITCH.iron[6]);
  };
  const weight=(x,v)=>{
    const m=KITCH.iron,c=KITCH.bronze;
    b.ellipse(x,y-v-2,4,5,m[1]);b.ellipse(x,y-v-2,2,3,m[4]);
    for(let j=0;j<20;j++){
      const w=Math.min(8,3+j),t=y-v+j;
      b.rect(x-w,t,w*2+1,1,m[0]);b.rect(x-w+1,t,2*w-1,1,m[2]);
      b.rect(x-w+2,t,2,1,m[5]);b.rect(x+1,t,2,1,m[3]);
      if(j===6||j===16)b.rect(x-w,t,2*w+1,1,c[5]);
    }
  };
  // Цепи тельфера идут вдоль внешней кромки блоков на обоих этажах.
  const hoist=(v,upper)=>{
    const m=KITCH.iron,c=KITCH.bronze;
    for(const [u,d] of [[2289,1],[2431,-1]]){
      brace(b,u+5*d,upper?y-154:y-149,u+22*d,y-v,9,u,{r:KITCH.oak});
    }
    lintel(2289,2431,v+5);stud(2294,v);stud(2426,v);
    for(const [u,w,d] of [[upper?2330:2327,upper?23:20,-1],[2397,16,1]]){
      const x=u+d*(w+1);
      const bottom=upper?0:d>0?57:47;
      gaolChain(b,x,y-bottom-2,upper?y-v:t-6);
      if(!upper)weight(x,bottom);
      larderPulley(b,u,y-v,w,d+11);
      if(upper){
        // Верхняя ветвь идёт по общей касательной колёс разного радиуса.
        const n=d<0?8:6;
        for(let i=0;i<=n;i++){
          const a=lerp(d<0?Math.PI:0,Math.acos(7/67),i/n);
          const j=rn(u+(w+1)*Math.cos(a)),k=rn(y-v-(w+1)*Math.sin(a));
          b.ellipse(j,k,3,3,m[0]);b.ellipse(j,k,2,2,m[3]);b.rect(j-1,k-2,2,1,m[6]);
        }
      }
      b.ellipse(u,y-v,8,8,m[1]);b.ellipse(u,y-v,7,7,c[4]);stud(u,v);
    }
    if(upper){
      b.line(2333,y-v-24,2399,y-v-17,m[0],5);
      for(let j=0;j<14;j++){
        const u=2333+j*5,k=y-v-24+rn(j*7/13);
        b.rect(u-2,k-1,5,3,m[3]);b.rect(u-2,k-1,3,1,m[6]);
        if(j%2)b.rect(u-1,k,2,1,m[0]);
      }
    }
  };
  const vent=(u,v,n)=>{
    const m=KITCH.smoke;
    b.rect(u-12,y-v-9,25,17,m[1]);b.rect(u-11,y-v-8,23,14,m[3]);
    b.rect(u-11,y-v-8,23,1,m[5]);
    for(const d of [-6,0,6]){
      b.rect(u+d-2,y-v-5,5,10,m[0]);b.rect(u+d-1,y-v+2,3,1,m[4]);
    }
    smoke(u,v,n);
  };
  const wedges=(x,v,n=9)=>{
    for(let j=0;j<n;j++){
      const lo=x+R.int(-14,14),h=R.int(5,18);
      b.poly([lo,y-v,lo+R.int(0,4),y-v-h,lo+R.int(3,10),y-v],KITCH.milk[R.int(2,5)]);
    }
  };
  inTone(stone,()=>{
    if([1,3,7,9,10,13].includes(i))logWall(b,a-4,z+4,y,t-8,a+77,{slime:0,r:KITCH.ash,k:-1,log:12});
    else if([0,5,11,14].includes(i))minedWall(b,r,i+352,{lo:1.55,dim:.32});
    else blocks(b,a-3,z+3,y,t-8,a+44,{lo:i===17?1.54:1.83});
    switch(i){
      case 0:
        for(const u of [57,118]){
          stanchion(b,u,y,y-117,11,u,{r:KITCH.ash});bind(b,u-5,y-94,11);
        }
        belowGate(b,86,y,163);slit(303,79,111,17);
        boles(177,8);boles(340,4);lintel(52,128,117);rootsUp(b,44,y-88,72,318);
        for(const x of [247,323,347])wedges(x,1,6);
        lamp(130,74,true);lamp(260,68);
        break;
      case 1:
        window(403,573,49,97);window(694,840,56,94);
        beams([398,586,675,848],155);
        lintel(543,752,152);larderKnife(b,799,y,1,124);
        hook(624,144,'g',1);hook(653,131,'g');lamp(594,109);lamp(854,99);
        larderCloth(b,533,y-60,61,31,true);
        break;
      case 2:
        slit(984,117,131);slit(1305,125,133);
        stove(1145,0);vent(1145,117,72);
        post(1059,193,23);post(1231,197,23);
        lintel(1074,1217,105,KITCH.smoke);
        for(const u of [1087,1116,1173,1202])kitchenLoaf(b,u,y-105,411+u,24,17);
        larderShade(b,1072,y-130,157,25,.36);
        hook(974,145,'a',6);
        // Левый кронштейн над сквозным окном опирается на стойку
        // между подоконником и замковым камнем.
        stanchion(b,1295,y-10,y-137,10,1295,{r:KITCH.ash});
        stud(1295,14);stud(1295,133);
        ledge([1279,1407],90,'тск');lamp(1078,75);lamp(1250,75);
        break;
      case 3:
        window(1699,1782,29,94);beams([1458,1632,1795,1916],153);
        joist(b,1474,1912,y-LARDER_BAR,14,1474,{r:KITCH.smoke});
        for(const x of [1539,1621,1764,1855])hook(x,x===1764?135:150,'p',x===1764?15:11);
        ledge([1469,1621],69,'лмл');ledge([1777,1910],65,'мтл');
        lamp(1466,81);lamp(1640,81);
        break;
      case 4:
        slit(2146,286,186,13);
        // Подкос не выходит за щёку стойки. Верх стыка закрывает прогон.
        brace(b,2116,y-101,2063,y-154,9,669,{r:KITCH.ash});
        stanchion(b,2116,y,y-151,13,2120,{r:KITCH.ash});
        stud(2116,101);
        for(const x of [1991,2284,2419])post(x,182,17);
        lintel(1990,2428,159);stud(2116,154);hoist(145,true);
        lamp(2007,117,true);lamp(2293,97);lamp(2435,84,true);
        break;
      case 5:
        slit(258,162,136,18);
        for(const x of [110,164,218,292,359,416,461]){
          const v=p.U-r.hi(x);
          const c=KITCH.woad;
          for(let j=0;j<7;j++){
            const u=x+R.int(-25,25),d=R.int(17,45);
            b.poly([u-5,v-15,u+7,v-15,u+2,v+d],c[R.int(2,5)]);
            b.line(u+3,v,u+2,v+d,c[6]);
          }
        }
        stanchion(b,120,y,t,14,280);joist(b,86,171,y-96,7,220);stud(120,93);
        ledge([390,488],64,'зс');hook(423,137,'f',34);hook(466,134,'f',40);
        lamp(128,68,true);lamp(355,78);lamp(486,100,true);
        break;
      case 6:
        slit(646,152,146);slit(887,109,168);
        post(752,182);post(799,190,17);
        for(const [u,q] of [[586,133],[613,149],[670,147],[695,142],[918,149],[944,155]])hook(u,q,'f',R.int(42,72));
        for(const u of [558,632,758,920])wedges(u,0);
        lamp(553,104,true);lamp(770,91);lamp(964,86,true);
        break;
      case 7:
        beams([1027,1231,1502],153);
        window(1172,1216,53,84);window(1423,1480,51,80);
        stove(1136,5);vent(1136,123,53);
        for(const [x,v,k] of [[1048,139,'h'],[1089,143,'f'],[1174,142,'f'],[1314,145,'h'],[1364,150,'h'],[1481,153,'g']])
          hook(x,v,k);
        logsArt(b,1315,y,438,{big:true});logsArt(b,1372,y,381);
        lamp(1231,76);lamp(1510,75);
        break;
      case 8:
        slit(1711,170,174);slit(2062,171,174);
        for(const u of [1594,1812,1963,2170])post(u,190,22);
        stove(1888,0);vent(1918,117,82);
        kitchenLoaf(b,1879,y-105,1864,62,24);
        larderShade(b,1845,y-130,66,25,.39);
        for(const u of [1644,1754,2047,2121])hook(u,151,'g',1);
        lamp(1613,99);lamp(1831,108);lamp(1982,108);lamp(2188,81);
        break;
      case 9:
        window(2281,2450,32,115);beams([2264,2475],160);
        hoist(139,false);
        hook(2451,137,'h');lamp(2272,89,true);lamp(2483,126);
        break;
      case 10:
        beams([2545,2716],130);
        ledge([2550,2717],68,'стсз');
        hook(2718,118,'g');lamp(2553,86);break;
      case 11:
        slit(239,157,122,6);
        for(const u of [75,187,269,342])boles(u,6);
        for(const [u,v] of [[53,52],[85,40],[243,34],[284,64],[321,42],[346,22]])larderMorel(b,u,y,v,u);
        larderFurrow(b,84,y,87,14);larderFurrow(b,274,y,160,63);
        stanchion(b,181,y,t,12,725,{r:KITCH.ash});bind(b,175,y-94,12);
        lamp(189,72,true);
        break;
      case 12:
        for(const u of [480,779])slit(u,123,136,18);
        for(const u of [403,555,718,855])post(u,163,19);
        for(const j of [0,1]){
          const u=604+j*34,v=y-78-j*2;
          larderCloth(b,u,v,27,42-j*5);
        }
        for(const u of [531,708]){
          // Внешние кронштейны закреплены в колоннах у арок.
          const left=u<600?562:726,right=u<600?646:862;
          joist(b,u-12,right+11,y-83,7,u,{r:KITCH.ash});
          for(const d of [0,1]){
            const x=d?right:left;
            stanchion(b,x,y-54,y-77,7,x,{r:KITCH.ash});
            brace(b,x,y-59,x+(x===562?-28:d?-19:19),y-80,6,u+d,{r:KITCH.ash});stud(x,59);stud(x,80);
          }
          for(const [v,h] of (u<600?[[0,18],[1,15]]:[[1,17],[2,22]])){
            const x=u+7+v*45;
            cheeseWheel(b,x,y-83-h,h,v+u,5);
            larderShade(b,x-h-1,y-85-2*h,h*2+8,h*2+2,.36);
          }
          if(u<600)kitchenBowl(b,u+106,y-83,24,4,KITCH.ash);
          else sackArt(b,u+11,y-83,25,22,u);
        }
        larderKnife(b,687,y,-1,97,411);lamp(420,75);lamp(735,135);lamp(872,117);
        break;
      case 13:
        window(976,1245,12,136);
        beams([922,961,1156,1287,1405],149);
        lintel(934,1395,113);
        for(const [u,w,k] of [[932,85,true],[1034,29,true],[1108,37,false],[1258,33,true],[1380,27,false]])
          larderCloth(b,u,y-105,w,u===932?59:82,k);
        for(const u of [1067,1191,1204])gaolChain(b,u,y-76,y-107);
        ledge([1294,1407],90,'сл');lamp(969,132);lamp(1164,104);lamp(1368,134);
        break;
      case 14:
        slit(1600,168,158,17);slit(1868,149,167,6);
        stanchion(b,1718,y,t,15,440,{r:KITCH.ash});beam(b,1718,y-125,1784,t,11,811);stud(1718,126);
        for(const [u,v,n] of [[1472,112,1],[1539,165,1],[1571,149,0],[1649,142,0],[1764,168,1],[1813,164,1],[1922,166,0],[1956,145,0]])
          hook(u,v,'g',n);
        hook(1694,158,'a',5);hook(1987,120,'a',4);
        for(const x of [1542,1614,1742,1960])larderFurrow(b,x,y,40,x);
        for(const [x,v] of [[1473,33],[1628,45],[1668,29],[1982,24]])larderMorel(b,x,y,v,x);
        lamp(1507,95);lamp(1727,101,true);lamp(1959,73);
        break;
      case 15:
        slit(2317,168,167,13);
        kitchenMill(b,2140,y,true);kitchenMill(b,2509,y,false);
        for(const u of [2196,2413])post(u,185,26);
        hook(2076,157,'a',5);
        lamp(2217,94);lamp(2436,61);lamp(2587,92);
        break;
      case 16:
        slit(2734,119,124,20);slit(2927,137,123,29);post(2862,159,18);
        larderSpit(b,2702,y);larderHearth(b,2702,y,false);p.embers.push([2702,h+12]);smoke(2702,92,50);
        larderKnife(b,2980,y,-1,118);hook(2763,152,'g');
        // Лаз между камнями под окном, с обломанной кромкой.
        b.ellipse(p.mousehole,y-4,6,6,KITCH.iron[1]);
        b.ellipse(p.mousehole,y-3,5,5,KITCH.iron[0]);
        b.rect(p.mousehole-4,y-4,9,4,KITCH.iron[0]);
        b.line(p.mousehole-5,y-8,p.mousehole-3,y-10,KITCH.smoke[4]);
        b.rect(p.mousehole+4,y-1,4,1,KITCH.smoke[4]);
        lamp(2642,101);lamp(2879,88);lamp(3022,114);
        break;
      case 17:{
        // Левая арка выходит за кулису двери. Справа нужен общий
        // простенок у лестницы, поэтому там более узкий пролёт.
        slit(3224,121,153,8);slit(3589,93,153,8);
        const first=3153,last=3646;
        for(const x of [first,last])post(x-11,201,23);
        const {oak,ash,iron}=KITCH;
        const seat=(x,v,w=13)=>{
          const u=x-(w>>1);
          b.rect(u-1,y-v-3,w+2,7,iron[0]);b.rect(u,y-v-2,w,5,iron[2]);
          b.rect(u,y-v-2,w,1,iron[5]);b.rect(u,y-v+1,w,1,iron[3]);
          for(const j of [u+1,u+w-4]){
            b.rect(j,y-v-1,3,3,iron[1]);b.rect(j,y-v-1,2,1,iron[6]);
          }
        };
        for(const d of [-1,1]){
          const {axle,post:stile}=kettleFrame(d);
          post(axle-11,201,23);
          stanchion(b,stile,y,y-170,13,stile,{r:ash});
          brace(b,stile,y-165,axle,y-96,14,axle+86,{r:oak});
          seat(axle,95,21);stud(axle,95);
          bind(b,stile-6,y-135,13);bind(b,stile-6,y-32,13);
          seat(stile,8,15);lamp(stile+8,112);
        }
        // Оба конца врублены над серединой каменной опоры.
        // Под дымоходом — две раздельные врубки в кирпич.
        for(const [lo,hi] of [[first-4,KETTLE_X-40],[KETTLE_X+40,last+5]]){
          lintel(lo,hi,185,oak);lintel(lo,hi,171,KITCH.smoke);
        }
        for(const x of [first,last]){
          b.rect(x-4,y-187,9,28,iron[0]);b.rect(x-3,y-186,7,26,iron[2]);
          b.rect(x-3,y-186,1,26,iron[4]);stud(x,180);stud(x,166);
        }
        stove(KETTLE_X,0,true);
        for(const d of [-1,1]){
          const {axle,post:stile,cap}=kettleFrame(d);
          const edge=KETTLE_X+d*46;
          for(const v of [180,166])seat(edge,v,15);
          seat(stile,166,17);stud(stile,166);
          // Тыльная щека ворота за диском. Верхнее ухо обхватывает
          // балку, а ось над серединой колонны проходит насквозь.
          b.rect(axle-6,y-189,13,194-cap,iron[0]);b.rect(axle-5,y-188,11,191-cap,iron[2]);
          b.rect(axle-4,y-187,2,190-cap,iron[4]);seat(axle,185,17);stud(axle,181);
          b.ellipse(axle,y-cap,10,10,iron[1]);
          // Травы привязаны к крючку на нижнем брусе.
          const k=d<0?3211:3617;
          gaolChain(b,k,y-151,y-165);stud(k,166);
          b.ellipse(k,y-150,4,5,iron[1]);b.ellipse(k-1,y-149,2,4,iron[4]);
          larderHerb(b,k,y-146,k,d>0?1:0);
        }
        belowGate(b,3689,y,741,true);
        b.rect(3675,y-119,14,15,iron[0]);b.rect(3676,y-118,12,13,iron[2]);
        seat(3681,117,17);seat(3681,104,17);lamp(3689,126);
        break;
      }
    }
    for(const [u,v,f,k] of p.steps)if(f===h&&u>=a&&u<z)
      larderTray(b,u,v,y,k,{small:v-u<106});
  });
}
function larderDetail(b,f,m){
  const p=LARDER;
  galleyHatch(b,SUPPER_HATCH,p.U-p.C);
  const iron=KITCH.iron;
  for(const l of p.ladders){
    const y=p.U-l.h1,t=p.U-l.h0;
    for(const d of [-1,1]){
      const x=l.x+d*15,a=l.x+d*9;
      b.rect(a-5,t-3,11,4,iron[1]);b.rect(a-4,t-3,9,1,iron[5]);b.set(a+d*4,t-2,iron[6]);
      if(l.k==='chain'){
        b.rect(a-4,y-4,9,7,iron[1]);b.rect(a-4,y-4,9,2,iron[4]);
        b.rect(l.x+(d<0?-18:9),y-2,10,3,iron[3]);b.set(x,y-2,iron[6]);
      }
      f.rect(x-3,y,6,6,iron[1]);f.rect(x-2,y,4,4,iron[3]);
      f.rect(x-2,y,4,1,iron[6]);f.set(x,y+2,iron[6]);
    }
  }
  for(const x of [2306,2414]){
    const y=p.U-p.A;
    f.rect(x-5,y,11,3,iron[1]);f.rect(x-3,y,7,2,iron[0]);
    b.rect(x-6,y-2,13,2,iron[2]);b.rect(x-5,y-2,11,1,iron[5]);
  }
  for(const [x,h] of [[344,483],[1203,453],[2215,484],[512,299],[1341,291],[2521,277]]){
    const y=p.U-h;
    for(let j=-64;j<64;j++){
      const z=rn(y+7*Math.sin((x+j)/32)+vnoise(j*.1,h,65)*8);
      if(m.far[x+j+z*b.w]>17)f.rect(x+j,z,1,3,KITCH.ash[1+(j%8===0?2:0)]);
    }
  }
}
function larderCavern(r){
  const b=new Buf(714,242),R=rng(621);
  const c=r.map(v=>mix(v,r[2],.4));
  for(let i=0;i<714;i++){
    const u=rn(211-16*vnoise(i/51,18,9)-7*vnoise(i/13,6,9));
    b.rect(i,u,1,242-u,c[1]);b.set(i,u,c[3]);
  }
  for(const [a,w,v] of [[43,111,131],[143,202,162],[420,209,111],[615,98,141]]){
    const y=v;
    for(const x of [a+12,a+w-12]){
      b.rect(x-4,0,9,214,c[1]);b.rect(x,0,1,208,c[3]);
      b.line(x,y+21,x+(x===a+12?29:-29),y,c[1],5);
    }
    b.rect(a-9,y,w+18,7,c[1]);b.rect(a-9,y,w+18,1,c[4]);
    for(let i=a;i<a+w;i+=R.int(19,31))b.rect(i,y-13,3,14,c[2]);
    b.rect(a,y-10,w,2,c[3]);
  }
  for(const [x,w] of [[68,13],[156,4],[365,23],[394,7],[580,10]]){
    b.rect(x,0,w,198,c[4]);for(let i=0;i<w;i+=3)b.rect(x+i,0,2,R.int(126,199),c[R.int(4,6)]);
    for(let j=0;j<21;j++)b.rect(R.int(x-11,x+w+11),R.int(182,197),5,1,c[R.int(4,6)]);
  }
  return b;
}
