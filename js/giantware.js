'use strict';
/* Гончарный круг. Глазурь, глиняные сколы и роспись поворачиваются
   вместе с поверхностью. Те же черепки летят при попадании по горшку. */
const KITCH={
  oak:ramp('#130f0d #241815 #322119 #493126 #60422c #7a5635 #a27747 #cd9c60 #ffd681'),
  ash:ramp('#120e0f #1f1919 #2e2320 #382c27 #46382c #594332 #70563d #8f6c50 #afa57b'),
  milk:ramp('#170f0d #30201a #563828 #876343 #a38054 #bb9d6d #d6bd89 #ebdca4 #fff3cc'),
  pottery:ramp('#150b0b #2b1210 #50201a #7b3423 #a14d29 #b96639 #d08449 #eca66f #fbd19d'),
  patina:ramp('#0b0e11 #102020 #233432 #2e4949 #35615a #467d6d #629684 #87b49d #c3d9b4'),
  woad:ramp('#0b0e10 #161927 #222e3d #374356 #465d70 #5b7788 #79939b #a1b9b8 #e2dbc8'),
  bronze:ramp('#160e0a #2f1e12 #53301a #824726 #995930 #ba7847 #d89c58 #f7bd78 #fff3bd'),
  butter:ramp('#1b100c #442516 #714018 #995c1c #b57824 #cc8e32 #e1a94a #f7cc71 #ffecab'),
  smoke:ramp('#100e0e #1e1918 #302321 #472f26 #64402c #845536 #a56d46 #bb8651 #ebc987'),
  coal:ramp('#100d0e #1d1617 #301c1b #4d2420 #772d1e #9d411e #d66321 #ff942e #ffdc72'),
  ham:ramp('#1e0e10 #3d1618 #5b2120 #7b2c21 #973e2f #ad5440 #c37150 #df9c74 #eecc9f'),
  iron:ramp('#0f0d10 #1d1b20 #302934 #433d42 #544e50 #786866 #90837a #baa797 #e3c9a1'),
  chive:ramp('#10100a #232515 #35411a #515a24 #687331 #8c893d #acaa57 #ccbb70 #f0df9b'),
  plum:ramp('#1d0f18 #2e1120 #431b2f #69253e #81334f #a14a58 #bc6e6f #dda494 #ffddc3')
};
function crockArt(b,x,y,seed){
  const n=seed%5,k=n===0||n===4?KITCH.patina:n===1?KITCH.woad:KITCH.pottery;
  const r=KITCH.bronze,m=KITCH.milk,R=rng(seed);
  const h=57+seed%3*3,w=21-n%2,neck=10+n%3;
  const a=r=>r<0?0:r>8?8:rn(r);
  for(const d of [-1,1]){
    const v=y-h+12;
    b.noodle(x+d*10,v,x+d*35,v-12,x+d*21,v+15,4,3.8,k[0]);
    b.noodle(x+d*10,v,x+d*35,v-12,x+d*21,v+15,2.7,2.5,k[3]);
    b.noodle(x+d*11,v-1,x+d*35,v-13,x+d*24,v+10,1.3,1.1,k[5]);
    b.line(x+d*18,v-6,x+d*23,v-6,k[6]);
  }
  for(let j=1;j<=h;j++){
    const t=j/h, v=y-j;
    const rx=rn(t>.79?neck:t<.11?13+j*.34:t>.61?lerp(w,neck,smooth((t-.61)/.18)):w*Math.sqrt(1-((t-.45)/.56)**2));
    const offset=Math.max(0,Math.abs(j-h*.44)-16)*.1;
    for(let i=-rx;i<=rx;i++){
      const u=i/rx,arc=Math.asin(u),c=hash2(i,j,seed);
      const dip=rn(Math.cos(arc)*2),z=j-dip;
      let l=2+3.26*(1-(u+.28)**2)+c*.53+(t>.64?.7:0)-offset-(t<.14?.7:0);
      if(Math.abs(i)===rx)l=1;
      if(u<-.51&&u>-.68&&t>.5)l+=1.55;
      if(z===6||z===16||z===30||z===h-7)l-=1.4;
      const paint=z>=17&&z<=29;
      const v1=n%2===0?Math.abs(Math.abs(((arc*3.4+22)%2)-1)*6-3):Math.cos(arc*11)*2.76;
      const line=z===18||z===28||paint&&Math.abs(z-23-v1)<1.02||paint&&Math.abs(z-23+v1)<1&&n===2;
      if(z===9||z===h-8)l+=1.37;
      b.set(x+i,v,line?m[a(l+1.35)]:paint?k[a(l-1.6)]:k[a(l)]);
    }
  }
  for(let j=0;j<4;j++)b.rect(x-14,y-4+j,29,1,(u,v)=>k[a(5.2-j*.76-((u-x+3)/8)**2)]);
  const z=y-h;
  b.ellipse(x,z,neck+4,4,k[1]);b.ellipse(x,z,neck+3,3,k[6]);b.ellipse(x,z,neck,2,k[0]);
  b.rect(x-neck,z+2,neck+6,1,k[7]);b.rect(x-4,z+3,7,1,m[7]);
  const d=seed%2?1:-1;
  for(let i=0;i<5;i++){
    const u=x+d*(neck+R.int(-3,4));b.set(u,z+R.int(2,7),r[2]);
  }
  for(let i=0;i<11;i++)b.rect(x-R.int(8,13),z+R.int(19,41),1,1,k[R.int(5,6)]);
}
function kitchenLoaf(b,x,y,s,w=41,h=18){
  const m=KITCH.butter,r=KITCH.bronze,c=KITCH.milk;
  const R=rng(s);
  for(let j=1;j<h;j++){
    const t=(j-4)/(h-4),q=rn(w*.5*Math.pow(1-t*t,.35));
    for(let i=-q;i<=q;i++){
      const l=i/w,z=rn(5+3*t-7*(l+.19)**2+vnoise(i/6,j/5,s)*1.5-(j<4?1.77:0));
      const groove=(i+rn(j*.58)+5*w)%(w/4);
      const p=groove<1.6&&j>h*.49;
      b.set(x+i,y-j,p?m[4]:groove<3&&j>h*.54?c[7]:(j<h*.56?r:m)[clamp(z-1,1,7)]);
    }
  }
  for(let i=0;i<w*.78;i++){
    const u=R.int(-w*.39,w*.37);b.set(x+u,y-R.int(3,h*.82),c[R.int(5,7)]);
  }
}
function kitchenBowl(b,x,y,w,k,m=KITCH.woad){
  for(let i=0;i<k;i++){
    const u=y-i*5-1,c=i%3===2?KITCH.iron:m;
    for(let j=0;j<8;j++){
      const r=rn(w*(.28+.22*Math.sqrt(j/7)));
      b.rect(x-r,u-j,2*r+1,1,(a,v)=>c[clamp(rn(5.5+j*.29-((a-x)/r+.22)**2*4.3-(j<=1?2:0)),1,7)]);
    }
    b.ellipse(x,u-8,w*.5,2,c[4]);b.rect(x-w/2,u-7,w,1,KITCH.milk[5]);
    b.ellipse(x,u-8,w*.45,1,c[1]);b.rect(x-w/3,u-6,w*.34,1,KITCH.milk[7]);
  }
}
function kitchenPlums(b,x,y,seed){
  const r=KITCH.plum,k=KITCH.chive;
  for(let i=0;i<6;i++){
    const u=x+[1,-8,8,5,-4,1][i],v=y-[14,14,15,20,19,25][i];
    b.ellipse(u,v,5,5,r[1]);b.ellipse(u,v-1,4,4,r[3+((seed+i)%2)]);
    b.ellipse(u-1,v-2,2,2,r[5]);b.set(u-2,v-3,r[7]);
  }
  b.line(x+2,y-29,x+5,y-33,k[3],2);
  b.poly([x+3,y-31,x+5,y-36,x+12,y-36,x+8,y-31],k[4]);b.line(x+4,y-32,x+11,y-36,k[6]);
  kitchenBowl(b,x,y,32,2,KITCH.pottery);
}
function kitchenMeal(b,x,y,s){
  sackArt(b,x,y,35,29,s);
  const m=KITCH.milk;
  b.ellipse(x,y-26,15,3,KITCH.oak[3]);b.ellipse(x,y-26,13,2,m[6]);
  b.ellipse(x+1,y-28,10,3,m[7]);b.ellipse(x-2,y-31,5,2,m[8]);
  for(let i=0;i<36;i++){
    const t=hash2(i,1,s),j=rn((hash2(i,2,s)-.5)*24);
    b.set(x+j,y-26+rn(t*t*13),m[j>6?4:6]);
  }
}
Object.assign(KIND,{
  flagon:{w:54,h:66,mat:'clay',n:17,hp:3,box:22,art:crockArt},
  loaf:{w:42,h:20,mat:'straw',n:9,hp:1,soft:1,art:(b,x,y,s)=>kitchenLoaf(b,x,y,s)},
  flour:{w:36,h:35,mat:'cloth',n:9,hp:1,art:kitchenMeal},
  platter:{w:32,h:26,mat:'clay',n:9,hp:1,soft:1,art:(b,x,y,s)=>kitchenBowl(b,x,y,32,2+s%3)},
  plum:{w:32,h:37,mat:'clay',n:9,hp:1,soft:1,art:kitchenPlums}
});
/* Вещи на дальних полках получают так же направленный блик, но
   остаются темнее предметов, которые можно разбить и подобрать. */
function larderKnife(b,x,y,side=1,h=102,seed=8){
  const c=KITCH.iron,r=KITCH.oak,m=KITCH.bronze;
  const X=(x1,y1)=>x+side*(x1+y1*.16),Y=v=>y-v;
  const poly=(ps,f)=>b.poly(ps.map((u,i)=>i%2?Y(u):X(u,ps[i+1])),f);
  const a=rn(h*.65),u=h-a;
  poly([-5,-1,7,-1,19,20,20,a,-8,a],c[0]);
  poly([-4,0,6,0,17,20,18,a-2,-7,a-2],(i,j)=>{
    const l=hash2(i,j,seed),v=(y-j)/a,cut=Math.abs((y-j+i*.64)%24);
    return c[clamp(rn(2.5+v+l+(cut<4?.73:0)),2,6)];
  });
  poly([6,0,10,2,20,23,20,a-1,15,a-2,14,22],c[6]);
  poly([6,1,7,0,19,22,18,a-3,17,a-3,18,22],c[7]);
  b.ellipse(X(9,a-9),Y(a-9),3.7,3.8,c[5]);
  b.ellipse(X(9,a-9),Y(a-9)+1,3,3,c[0]);
  for(let i=0;i<6;i++)b.line(X(3,i*4+10),Y(i*4+10),X(-3,i*4+6),Y(i*4+6),c[i%2?2:5]);
  poly([-7,a-1,5,a-1,3,h,-9,h],r[0]);
  poly([-6,a,4,a,2,h-1,-8,h-1],r[4]);
  // Поворачиваем ось рукояти. В обе стороны от неё ложатся
  // деревянные щёчки и обоймы даже у ножа с лезвием влево.
  const grip=v=>rn(X(-1-2*(v-a)/u,v));
  for(let i=0;i<u-2;i++){
    const j=a+i,w=rn(5+.5*Math.sin(i/6)),mid=grip(j);
    b.rect(mid-w,Y(j),w,1,r[i%4===0?2:3]);b.rect(mid,Y(j),w,1,r[i%4===0?3:4]);
  }
  for(const z of [a-2,a+3,a+u*.44,h-6,h-3]){
    const mid=grip(z),top=rn(Y(z));
    b.rect(mid-7,top,15,4,m[1]);b.rect(mid-6,top,13,2,m[4]);
    b.set(mid+3*side,top,m[7]);b.set(mid+4*side,top,m[6]);
  }
}
function larderBraid(b,x,y,n,seed){
  const r=KITCH.chive,m=KITCH.milk,R=rng(seed);
  b.path([x-3,y,x-5,y-7,x+3,y-9,x+5,y-7,x,y+2],KITCH.oak[1],3);
  b.line(x,y,x+1,y+n*6,r[2],4);
  for(let i=0;i<n;i++){
    const d=i%2?1:-1,u=x+d*R.int(4,8),v=y+i*6;
    b.line(x,v-5,u,v+5,r[4],2);
    b.line(x,v-6,u,v+4,r[6]);
    for(const j of [1,-1,0]){
      const a=u+4*j,z=v+6-Math.abs(j)*2;
      b.ellipse(a,z,4,6,m[2]);b.ellipse(a-1,z-1,3,5,m[j?4:5]);b.line(a-2,z+2,a-2,z-3,m[j?5:6]);
      b.rect(a-1,z+5,2,2,KITCH.oak[3]);
    }
  }
}
function larderHam(b,x,y,s){
  const c=KITCH.milk,k=KITCH.ham;
  b.line(x+3,y-6,x-3,y+22,c[2],9);b.line(x+1,y-7,x-4,y+22,c[5],5);
  for(const q of [-1,1]){
    b.ellipse(x+q*4,y-8,5,4,c[3]);b.ellipse(x+q*4-1,y-9,3,3,c[6]);
  }
  for(let j=0;j<=42;j++){
    const z=j/42,a=rn(x-Math.sin(z*1.7)*7);
    const w=rn(5+.3*j+8*Math.sin(z*2.9)),v=y+6+j;
    b.rect(a-w,v,2*w,1,u=>k[clamp(rn(2.8+1.26*Math.cos((u-a+5)/w*2)-.7*z+vnoise(u/4,j/8,s)),1,6)]);
    if(j%8<3)b.rect(a-w+2,v,2,1,k[6]);
    if(j%8===2)b.line(a-w+2,v+3,a+w-1,v-2,c[3]);
  }
  const u=x-7,v=y+46;
  b.ellipse(u,v,19,10,k[1]);b.ellipse(u,v-1,18,9,c[5]);b.ellipse(u+2,v-2,16,7,k[4]);b.ellipse(u+5,v-3,11,5,k[3]);
  b.ellipse(u+3,v,5,4,c[6]);b.ellipse(u+3,v,3,2,k[2]);b.set(u,v-2,c[8]);
  b.line(x-6,y-3,x+6,y-1,c[3],2);
}
function larderFish(b,x,y,s,len=47){
  const w=KITCH.woad,u=KITCH.iron,r=KITCH.milk;
  b.poly([x-9,y-7,x+1,y-3,x+8,y-7,x+2,y+7,x-4,y+5],w[3]);
  for(let i=0;i<len;i++){
    const t=i/len,a=rn(x+2*Math.sin(i*.14+s)),width=rn(2+7.5*Math.sin(t*2.9)**1.56);
    for(let j=-width;j<=width;j++){
      const lo=j/width,fish=lo>.3?r:lo>-.4?w:u,joint=i%5===1&&j%3===0;
      b.set(a+j,y+i,fish[clamp(rn(3.1+lo*1.5+(joint?.9:0)+(t>.71?-.5:0)),1,6)]);
    }
    if(t>.77&&t<.84)b.line(a-5,y+i,a+3,y+i+2,u[2]);
    if(i===len-5){b.ellipse(a-1,y+i,2,2,r[7]);b.set(a-1,y+i,u[1]);}
  }
}
function larderHerb(b,x,y,s,kind=0){
  const R=rng(s),r=kind===1?KITCH.butter:KITCH.chive;
  for(let i=0;i<16;i++){
    const d=R.int(-11,12),v=y+R.int(17,35),u=x+d;
    b.noodle(x+R.int(-3,4),y-6,x+d*.19,v-10,u,v,1,2.1,r[R.int(2,5)]);
    b.line(u,v-2,u+(d<0?-1:1)*2,v-9,r[R.int(3,5)],2);
    if(kind===1||i%4===0)b.ellipse(u,v,1,2,kind===1?r[6]:KITCH.plum[4]);
  }
  b.line(x-4,y+2,x+4,y,KITCH.milk[4],3);b.line(x-4,y,x+4,y+2,KITCH.milk[5]);
}
function larderPan(b,x,y,w,copper=true,angle=0){
  const m=copper?KITCH.bronze:KITCH.iron;
  const a=x+angle,z=y+rn(w*2.7),d=w*.19;
  b.ellipse(x,y,4.2,5,m[1]);b.ellipse(x,y,3,4,m[4]);b.ellipse(x,y,1.8,2.2,m[0]);
  b.line(x,y+3,a,z-w*.5,m[1],d+3|0);b.line(x-1,y+4,a-1,z-w*.5,m[4],rn(d));b.line(x-2,y+4,a-2,z-w*.5,m[5]);
  const bowl=(u,v)=>m[clamp(rn(3.25+1.55*(y+w*2.5-v)/w+(x-u)/w+hash2(u,v,722)*.74),1,7)];
  b.ellipse(a,z,w+1,w+1,m[0]);b.ellipse(a,z,w,w,bowl);
  b.ellipse(a,z+1,w-2,w-2,m[6]);b.ellipse(a,z+1,w-3,w-3,m[2]);
  b.ellipse(a,z+2,w-4,w-4,bowl);
  b.ellipse(a-1,z+2,w-7,w-7,(u,v)=>m[clamp(rn(2+(v-z)*.07+(u-a)*.04+vnoise(u*.17,v*.21,43)),1,5)]);
  b.rect(a-6,z-w+2,9,1,m[7]);b.rect(a+4,z+w-3,4,1,m[5]);
}
function larderCloth(b,x,y,w,h,red=false){
  const m=red?KITCH.ham:KITCH.woad,c=KITCH.milk,R=rng(x);
  for(let j=0;j<w;j++){
    const z=rn(h+3*Math.sin(j/9)+vnoise(j/18,y,x)*6);
    const u=x+j,d=Math.sin(j/3.3+Math.sin(j*.15));
    for(let i=0;i<z;i++){
      const v=y+i,r=z-i,light=rn(3.44+d*.86+Math.cos(j/9)*.54-i/h*.36);
      const braid=r===4||r===15||r===rn(10+4*Math.sin(j*.41));
      b.set(u,v,braid?c[light+1]:m[light]);
      if(i<4)b.set(u,v,m[3+i]);
    }
    if(j%3===1)b.rect(u,y+z,2,R.int(4,10),c[3]);
  }
  for(const u of [x+3,x+w-5]){
    b.rect(u-1,y-2,4,5,KITCH.iron[1]);b.rect(u,y-1,2,3,KITCH.iron[3]);
    b.set(u,y-1,KITCH.iron[6]);
  }
}
function larderPulley(b,x,y,w,seed){
  const r=KITCH.oak,c=KITCH.iron;
  b.ellipse(x,y,w+1,w+1,c[0]);b.ellipse(x,y,w,w,r[4]);
  b.ellipse(x,y,w-4,w-4,r[1]);b.ellipse(x,y,w-5,w-5,r[2]);
  for(let i=0;i<4;i++){
    const u=i*.7854+seed;
    const a=rn(Math.cos(u)*(w-4)),v=rn(Math.sin(u)*(w-4));
    beam(b,x-a,y-v,x+a,y+v,4,seed+i,{r});
  }
  for(let i=0;i<12;i++){
    const u=i*TAU/12+seed,a=rn(x+Math.cos(u)*(w-2)),v=rn(y+Math.sin(u)*(w-2));
    b.rect(a-1,v,2,2,c[1]);b.set(a,v,c[6]);
  }
  b.ellipse(x,y,7,7,c[1]);b.ellipse(x-1,y-1,5,5,c[4]);b.rect(x-3,y-3,4,4,c[1]);
}
function cheeseWheel(b,x,y,r,s,side){
  const k=KITCH.butter,c=KITCH.bronze;
  const R=rng(s);
  for(let i=side;i>=0;i--){
    const u=x+i;
    b.ellipse(u,y,r,r,(a,v)=>c[clamp(rn(4.3+(y-v)/r*2.7+.51*Math.sin(i/2)+hash2(a,v,s)),1,7)]);
  }
  b.ellipse(x,y,r-2,r-2,k[3]);b.ellipse(x-1,y-1,r-3,r-3,k[6]);
  b.ellipse(x-1,y,r-4,r-4,(a,v)=>k[clamp(rn(5+(y-v)*.034+vnoise(a*.18,v*.18,s)*1.69),3,7)]);
  for(let i=0;i<13;i++){
    const a=R()*TAU,d=R.range(.33,.85)*r,u=rn(x+Math.cos(a)*d),v=rn(y+Math.sin(a)*d),w=R.int(1,3);
    b.ellipse(u,v+1,w,w,k[7]);b.ellipse(u,v,w,w,k[3]);b.set(u-1,v,k[2]);
  }
  b.ellipse(x,y,6,6,k[2]);b.ellipse(x,y,4,4,c[5]);
  b.path([x-4,y,x,y-4,x+4,y,x,y+4,x-4,y],k[8],1);
}
function larderMorel(b,x,y,h,s){
  const R=rng(s),m=KITCH.patina,w=rn(h*.53);
  const a=rn(x+R.range(-.07,.21)*h);
  b.noodle(x,y,a-14,y-h*.51,a,y-h,5.4,2,m[2]);
  b.noodle(x-2,y,a-15,y-h*.51,a-1,y-h,2.4,.91,m[4]);
  const v=rn(y-h*.83);
  b.ellipse(a,v,w,w*.24,m[1]);
  for(let i=-w;i<=w;i++){
    const p=Math.sqrt(1-(i/(w+1))**2),l=rn(w*.43*p);
    b.rect(a+i,v-l,l?1:0,l,m[clamp(rn(3+2*p-2*i/w+R()*.61),1,6)]);
    b.set(a+i,v-l,m[6]);
    if(i%3===0)b.line(a+i,v,a+i*.75,v+l*.36,m[4]);
    if(i%7===0)b.rect(a+i,v-l*.66,3,2,m[7]);
  }
}
function larderFurrow(b,x,y,w,s){
  const R=rng(s),r=KITCH.chive;
  for(let j=0;j<w;j++){
    const u=x-w/2+j,t=Math.sin(j/w*Math.PI);
    const v=y-rn(t*R.range(2,8));
    b.rect(u,v,1,y-v+3,r[R.int(1,2)]);
    if(R()<.51)b.line(u,v+1,u-R.int(0,5),v-R.int(2,10),r[R.int(2,4)]);
  }
}
function larderStone(b,x,y,w,s){
  const r=KITCH.iron;
  b.ellipse(x+5,y,w,w,r[1]);b.ellipse(x+3,y,w,w,r[2]);
  for(let j=0;j<2;j++){
    const z=rn(w-j*w*.36);
    b.ellipse(x,y,z,z,(u,v)=>{
      const t=Math.atan2(v-y,u-x),f=Math.hypot(u-x,v-y);
      // Насечка идёт от втулки. На каждой борозде тёмная грань и скол.
      const n=t/TAU*16+(j?.17:-.24)*f/z;
      const seam=(n-rn(n))*f*TAU/16;
      const cut=Math.abs(seam)<.8?-1.8:seam<1.6&&seam>0?.8:0;
      return r[clamp(rn(3.1+(x-u+y-v)*.011+vnoise(u/9,v/5,s)*1.3+cut-(f<z-3?1:0)),1,6)];
    });
  }
  for(const a of [1,-1])b.rect(x+a*8-2,y-2,5,5,r[2]);
  b.rect(x-7,y-7,14,14,r[1]);b.rect(x-6,y-6,11,11,r[0]);
  b.rect(x-6,y+4,11,2,r[4]);b.rect(x+4,y-5,2,10,r[3]);
  b.rect(x-6,y+6,10,1,r[5]);
}
function larderSpit(b,x,y){
  const r=KITCH.oak,m=KITCH.iron;
  for(const d of [-1,1]){
    // Слева стена прохода. Короткая стойка полностью внутри арки.
    const u=x+(d<0?-58:72),top=y-(d<0?71:95);
    brace(b,u+d*14,y-1,u-d*(d<0?3:10),top,10,x+d,{r});
    brace(b,u-d*14,y-1,u+d*(d<0?4:13),top,8,x+13+d,{r:KITCH.ash});
    b.rect(u-9,y-67,18,16,m[1]);b.rect(u-8,y-65,16,12,m[3]);
    b.set(u-3,y-64,m[6]);b.rect(u-7,y-59,14,4,m[1]);
  }
  b.rect(x-69,y-61,156,5,m[1]);b.rect(x-68,y-60,155,1,m[4]);
  const a=KITCH.ham;
  for(let i=-46;i<=46;i++){
    const f=i/47,h=rn(7+Math.sqrt(1-f*f)*14+Math.sin(i*.22)*1.7);
    for(let j=-h;j<h;j++){
      const n=hash2(i,j,61),lace=(i+74+rn(Math.cos(j/h)*3))%13;
      b.set(x+i,y+j-59,lace===0?KITCH.milk[4]:a[clamp(rn(4.2-j/h*2+n*.92-(lace>9?1:0)),1,7)]);
    }
  }
  for(let i=0;i<7;i++)b.line(x-38+i*12,y-77,x-30+i*12,y-70,KITCH.bronze[6],2);
  larderPulley(b,x+86,y-59,16,24);
}

KIND.cellar={w:31,h:28,mat:'clay',n:10,hp:1,art(b,x,y,s){
  const k=KITCH.woad;
  kitchenBowl(b,x,y,30,2);
  const a=KITCH.milk,R=rng(s);
  b.ellipse(x,y-14,12,2,k[6]);
  for(let u=-12;u<=12;u++){
    const h=rn(7-Math.abs(u)*.56+R()*3);
    b.rect(x+u,y-14-h,1,h+1,a[R.int(5,7)]);b.set(x+u,y-15-h,k[8]);
  }
  for(const [u,v] of [[-5,-22],[0,-25],[6,-21]]){
    b.poly([x+u-2,y+v,x+u,y+v-3,x+u+3,y+v,x+u,y+v+3],k[7]);b.set(x+u,y+v-2,a[8]);
  }
  b.line(x-2,y-13,x+2,y-13,a[8]);
}};
