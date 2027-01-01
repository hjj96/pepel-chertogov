'use strict';

/* Старый тракт • огни на озере
   Даль и земля запекаются вместе с краем. Складывающиеся из утвари, шатров
   и домов дворы живут на отдельных холстах, чтобы отстроиться и без перезахода. */
const { refugeArt, refugeScene, refugeFolk, refugeHitch, folkGaze } = (() => {
  const ash = ramp('#100f12 #1f191b #342527 #4c312a #6b4230 #92583a #ba8053 #e7af73');
  const brass = ramp('#321c17 #5b3321 #935223 #c98239 #f4ba50 #ffe19a #fff6cf');
  const slate = ramp('#10131c #18202b #242e38 #35434b #48565a #667574 #909c91 #bbc5ad');
  const metal = ramp('#171924 #2b3039 #414f5d #657787 #9aa8ab #d7ddc9 #ffefd5');
  const moss = ramp('#121b19 #213021 #34442b #536330 #808641 #b1aa58');
  const madder = ramp('#2a1118 #4b1920 #752527 #963329 #be5132 #e77a40');
  const woad = ramp('#101925 #142d38 #194552 #236568 #388881 #70b5a0');
  const pearl = ramp('#42332c #6d5943 #948161 #bcaa83 #dac99d #ffefc2');
  const mint = ramp('#144244 #237276 #3baeaa #6de3ca #b3ffe9 #f2ffe8');
  const ember = ramp('#531a16 #942e17 #df501d #ff9426 #ffda51 #fff2aa #fffad4');
  const lumber = {r:ash};
  const H = x => -rn(heightAt(x));
  const X = x => rn(x) - Math.floor(PX(V.ex) + 1e-6);
  const Y = y => V.gy + Math.ceil(PX(V.eh) - 1e-6) + rn(y);
  const SX = x => farX(x - V.ex);
  const SY = y => farY(V.gy + V.eh + y);
  const clock = () => G.ft;
  const onscreen = (x,r=64) => x+r>=V.ex && x-r<V.ex+V.w;

  function vista(buf, base) {
    const cv = buf.canvas();
    cv.base = base;
    return cv;
  }

  /* Северное сияние. По краям полотна один период, у нижней складки
     сквозь зелень проступают более тёплые, короткие лучи. */
  function northSky() {
    const w=620,h=464,b=new Buf(w,h), R=rng(3653);
    const r=ramp('#0b1325 #182c45 #37586b #688988 #a5b3a0 #dbb78b #d28058');
    for(let x=0;x<w;x++){
      const u=x*TAU/w, c=Math.cos(u), s=Math.sin(u);
      const n=(v,i)=>vnoise(x/v,5,i)*(1-x/w)+vnoise((x-w)/v,5,i)*x/w;
      const veil=283+24*s+19*Math.sin(u*3+.4)+18*Math.cos(u*2)+15*n(20,442);
      const streak=(.5+n(3,56)*.32+n(14,79)*.35)*(.55+.35*Math.cos(u*3+.3));
      const cut=rn(5*n(2,122));
      for(let y=0;y<h;y++){
        const d=h-y,z=d>230?(h-d)/234:d>170?1+(230-d)/60:d>132?2+(170-d)/38:d>105?3+(132-d)/27:d>83?4+(105-d)/22:5+(83-d)/84;
        let col=mix(r[z|0],r[1+(z|0)],z%1);
        const j=veil-y;
        if(j>0 && j<155){
          const a=Math.sin(Math.PI * Math.pow(j/155,.52)) * (1-j/155);
          col=mix(col,hex('#48d8b8'),streak*(.2+.65*a)*(1-j/155));
          if(j<5+cut) col=mix(col,hex('#b9ffbe'),.15*streak);
        }
        const f=fbm(c*2.7+6+y/140,s*2.8+9+y/20,351,3);
        if(f>.57 && d>78 && d<255) {
          const k=Math.min(1,(f-.57)*4)*smooth((d-78)/40)*smooth((255-d)/56);
          col=mix(col,d<128?hex('#976c68'):hex('#34435c'),k*.4);
          if(f<.60 && d<164) col=mix(col,hex('#ffbc82'),k);
        }
        b.set(x,y,col);
      }
    }
    for(let i=0;i<560;i++){
      const x=R.int(0,w-1),y=R.int(0,304);
      const a=R.range(.16,.88)*(1-smooth((y-235)/75));
      b.set(x,y,mix(b.get(x,y),pearl[5],a));
      if(a>.72 && R()<.5){
        for(const s of [-1,1]) for(const k of [0,1]) {
          const px=x+s*k,py=y+s*(1-k);
          b.set(px,py,mix(b.get(px,py),mint[4],.33));
        }
      }
    }
    return b.canvas();
  }

  // В высокой раме вверху продолжается тот же небосвод. Новые звёзды
  // живут на своём полотне и сдвигаются вместе со знакомыми созвездиями.
  function deepNight(){
    let cv;
    return (sky,h)=>{
      if(cv&&cv.height>=h)return cv;
      const w=sky.width,H=Math.ceil((h+50)/160)*160,b=new Buf(w,H),R=rng(3654);
      const low=hex('#0b1325'),high=hex('#070b19'),blue=hex('#253253');
      for(let j=1;j<=H;j++){
        const d=smooth(j/190),v=mix(low,high,d);
        b.rect(0,H-j,w,1,v);
        const mid=rn(149+65*Math.cos(j/68)+.82*j)%w;
        for(let x=0;x<w;x++){
          const dx=Math.abs(x-mid),k=Math.min(dx,w-dx),a=Math.max(0,1-k/85);
          if(a>.02)b.set(x,H-j,mix(v,blue,d*a*vnoise(x/51,j/21,447)*.31));
          if(R()<.0033+.003*a*d)b.set(x,H-j,mix(v,R()<.37?mint[4]:pearl[5],R.range(.16,.76)));
        }
      }
      return cv=b.canvas();
    };
  }

  function cliffs() {
    const w=800,h=396,base=355;
    const b=alps(w,h,base,{seed:165,n:8,lo:67,amp:96,steep:.81,
      ramp:ramp('#445966 #586e77 #697d84 #87908d #b19988'),
      snow:ramp('#869996 #adae99 #d1c09f'),haze:hex('#afaa98'),hazeK:.58});
    const sky=new Buf(w,h),x=329,y=base-159;
    for(let dy=-50;dy<51;dy++)for(let dx=-50;dx<51;dx++){
      const d=Math.hypot(dx,dy);
      if(d<48)sky.set(x+dx,y+dy,rgb(255,215,146,Math.floor(9*(1-d/48)**2)*14));
      if(d<14 && Math.hypot(dx-6,dy+5)>12)
        sky.set(x+dx,y+dy,d>12?brass[5]:brass[6]);
    }
    sky.blit(b,0,0);
    return vista(sky,base);
  }

  /* Ряд домов на противоположном берегу. Каждый светлый оконный проём
     получает свой ломаный след в воде. */
  // На воде между двумя мысами виден возвращающийся рыбацкий кнорр.
  // В отражение попадают и полосы паруса, и гнутые концы бортов.
  function knarr(b,x,y) {
    const r=ramp('#293e49 #3c5259 #536469 #816255 #9e7761 #c29a71 #dac49a');
    b.line(x,y-38,x,y-4,r[0],2);
    b.line(x,y-32,x-29,y-9,r[1]);b.line(x,y-32,x+31,y-11,r[1]);
    for(let i=0;i<20;i++){
      const u=x-15+rn(3*Math.sin(i/6)),v=y-31+i;
      for(let j=0;j<28;j++){
        const d=(j/6)|0;
        b.set(u+j,v+rn(Math.sin(j/9)*3),r[i===0?0:d%2?i>15?4:5:i>14?3:4]);
      }
    }
    b.line(x-17,y-32,x+15,y-32,r[1],2);
    b.rect(x-1,y-10,2,5,r[0]);
    b.poly([x-1,y-38,x-13,y-36,x-6,y-35,x-1,y-33],r[3]);
    b.poly([x-30,y-11,x-21,y-6,x+22,y-6,x+32,y-12,x+26,y-3,x+18,y,x-21,y],r[0]);
    b.path([x-31,y-13,x-28,y-7,x-18,y-5,x+20,y-5,x+31,y-10,x+33,y-16,x+30,y-15],r[0],2);
    b.line(x-20,y-5,x+19,y-5,r[4]);
    for(let i=-16;i<=17;i+=7)b.rect(x+i,y-4,2,2,r[2]);
    for(const d of [-1,1])b.line(x+d*20,y,x+d*42,y,r[6]);
  }

  // Кромка леса на среднем плане обрамляет долину. У воды оставляем
  // свободную полосу перед костром, чтобы читался светлый борт.
  function lakeSpurs(b,base,r) {
    const R=rng(6167);
    for(const [x0,d,len,h] of [[22,1,86,57],[304,1,136,82],[728,-1,96,59],[859,1,129,53]]){
      for(let j=0;j<len;j++){
        const x=x0+j*d,t=1-j/len;
        const y=rn(base-26-t*(h*.55+vnoise(j/30,8,x0)*16));
        b.rect(x,y,1,base-y,r[1]);b.rect(x,y,1,3,r[3]);
        if(R()<.17)talePine(b,x,y+4,7+t*R.int(16,h),R()<.6?r[1]:r[2]);
      }
      b.rect(x0+(d<0?-len:0),base-27,len,1,r[4]);
    }
  }

  function shore() {
    const base=320,w=915,h=base+40,lake=base-61,R=rng(388);
    const b=downs(w,h,base,{lo:61,amp:39,pw:135,seed:109,trees:.15,th:[7,15],
      ramp:ramp('#36465e #455970 #58697b #687887 #81918d #9da099'),
      pine:ramp('#50637a #576b7e #626f80 #74848a')});
    /* Окно на озеро за очагом оставляем открытым. Две рыбацкие
       заимки разделены полосой леса, крыши не идут сплошной гребёнкой. */
    const r=ramp('#3f5055 #4d6063 #5f7072 #74827c #909484 #ba9972 #e4bb77');
    for(let x=0;x<w;x++){
      const d=rn(vnoise(x/95,5,222)*16+vnoise(x/17,6,6)*4);
      b.rect(x,lake-d,1,d,r[2]);
      if(R()<.16)fir(b,x,lake-d+4,R.int(11,29),x*6,{r:r.slice(1),k:1,wide:.24,bark:r});
      b.rect(x,lake-2,1,2,r[1]);
    }
    function dwelling(x,y,d){
      const h=rn(d*.61),roof=rn(d*.89),side=rn(d*.78);
      b.rect(x-d,y-h,d*2,h+2,r[0]); b.rect(x-d+1,y-h,side,h,r[1]);
      b.poly([x-d-2,y-h,x-d+rn(side*.5),y-h-roof,x+d-side,y-h-roof,x+d+3,y-h],r[0]);
      b.poly([x-d+2,y-h,x-d+rn(side*.5),y-h-roof+2,x-d+side+1,y-h],r[1]);
      b.line(x-d-2,y-h-1,x-d+rn(side*.5),y-h-roof-1,r[3]);
      b.line(x-d+rn(side*.5),y-h-roof-1,x+d-side,y-h-roof-1,r[4]);
      b.rect(x+2,y-h-roof-5,3,7,r[1]);
      for(let j=2;j<d-2;j+=5)b.rect(x+j,y-h+2,2,3,R()<.69?r[5]:r[2]);
      b.rect(x-d+rn(side*.5),y-h+1,2,3,r[6]);
      b.line(x-d-2,y,x+d+2,y,r[1]);
    }
    for(const [x,d] of [[43,10],[74,17],[167,14],[199,10],[231,14],[261,11],[478,13],[520,18],[572,9],[767,22]])
      dwelling(x,lake-2,d);
    for(const x of [133,164,188,202,220,436,512,526,730,756,821]){
      const h=R.int(9,24), k=R.int(3,h-2);
      b.rect(x,lake-h,1,h,r[1]);
      if(k>9)b.poly([x+2,lake-4,x+2,lake-h+1,x+8,lake-6],r[3]);
      b.path([x-7,lake-5,x+6,lake-4,x+11,lake-6,x+6,lake-1,x-3,lake-1],r[0]);
    }
    for(let y=lake;y<h;y++)for(let x=0;x<w;x++){
      const dy=y-lake, dx=(vnoise(x/13,y*1.7,728)-.5)*(dy*.52+5);
      const refl=b.get(clamp(rn(x+dx),0,w-1),lake-1-rn(dy*.95*(.85+.30*vnoise(x/24,y,26))));
      const baseC=mix(hex('#88989e'),hex('#38516a'),smooth(dy/58));
      let col=mix(baseC,refl||r[4],(1-smooth(dy/80))*.63);
      if(vnoise(x/10,y,219)>.82)col=mix(col,brass[5],.26);
      b.set(x,y,col);
    }
    // Борт проходит перед дальним берегом. Дробим отражение
    // отдельно, чтобы между ним и домами осталась полоска воды.
    const u=320,v=lake+14;
    knarr(b,u,v);
    for(let i=1;i<=16;i++)for(let j=-38;j<=38;j++){
      const n=vnoise(j/7,i*1.9,231),x=u+j;
      if(n>.4)b.set(x,v+i,mix(b.get(x,v+i),b.get(x+rn(9*n-4),v-i*2),.53*(1-i/17)));
    }
    return vista(b,base);
  }

  function ridge(near) {
    const w=near?1710:1210,base=340,h=400;
    const r=near ? ramp('#15232f #1e303a #283f44 #3a5152 #52625d #657268') :
      ramp('#223444 #2d4352 #3a5361 #526574 #737a79 #a69680');
    const b=new Buf(w,h), R=rng(near?5124:2426);
    for(let x=0;x<w;x++){
      const v=vnoise(x/136,6,near?7:4);
      const top=rn(base-(near?6:15)-(near?14:23)*v-vnoise(x/15,3,226)*6);
      b.rect(x,top,1,h-top,(a,y)=>r[y<top+2?4:y<top+8?2:1]);
      if(R()<.13 && (!near || x>218) && (near?Math.abs(x-790)>123:Math.abs(x-518)>107)){
        const high=near ? .5+vnoise(x/95,5,218) : .6+vnoise(x/70,4,678);
        const l=R.int(17,near?43:48)*high-8;
        if(l>15)fir(b,x,top+7,l,R.int(3,55522),{r,k:2,bark:r,wide:.23});
      }
    }
    if(!near)lakeSpurs(b,base,r);
    if(near){
      for(const [x,k] of [[300,134],[338,175],[397,92],[539,121],[1052,145],[1145,125],[1375,146],[1589,216]]){
        for(const d of [1,-1,0])fir(b,x+d*24,base,k*(d?R.range(.44,.8):1),x+d,{r,k:2,bark:r,wide:.22});
      }
      for(let i=0;i<130;i++){
        const x=R.int(249,w);
        boulderOf(b,x,base,R.int(30,93),R.int(12,33),i+83,{r,moss:0});
      }
    }
    // По контрасту силуэты сосен ближе к деревьям на Старом тракте.
    // Мягким остаётся только средний берег. Край палаток остаётся резким.
    if(!near){
      const cv=soften(b.canvas(),1.42);cv.base=base;return cv;
    }
    return vista(b,base);
  }

  function mist() {
    const b=new Buf(512,70);
    for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){
      const a=fbm(Math.cos(x*TAU/512)*1.12+y/65,3+Math.sin(x*TAU/512)+y/18,141);
      b.set(x,y,rgb(176,197,196,Math.floor(Math.sin(y*Math.PI/70)*a*a*8)*11));
    }
    return b.canvas();
  }

  function diamond(b,x,y,w,h,k,c) {
    b.poly([x,y-h,x+w,y,x,y+h,x-w,y],k);
    if(c)b.poly([x,y-h+2,x+w-2,y,x,y+h-2,x-w+2,y],c);
  }

  function binding(b,x,y,w) {
    for(let i=0;i<5;i++){
      const u=x-w/2;
      b.line(u,y+i,u+w,y+i-1,i%2?ash[3]:ash[6]);
      b.set(rn(u)+1,y+i,ash[2]);
    }
    b.path([x+1,y-2,x-1,y+4],ash[7]);
  }

  // Шляпка над витком шнура. Нижняя тёмная грань лежит на самом узле.
  function pinCord(b,x,y) {
    b.rect(x-1,y-2,3,4,metal[0]);b.rect(x-2,y-1,5,2,metal[0]);
    b.rect(x-1,y-1,3,2,metal[2]);b.set(x-1,y-1,metal[4]);b.set(x,y-1,metal[3]);
    b.set(x,y+1,ash[6]);
  }

  function cord(b,x,y,x1,y1,sag,r=ash) {
    const Y=u=>rn(lerp(y,y1,u)+sag*4*u*(1-u));
    for(let i=x;i<=x1;i++){
      const py=Y((i-x)/(x1-x));
      b.set(i,py,r[(i%3)?4:6]);
      b.set(i,py+1,r[1]);
    }
    return px=>Y((px-x)/(x1-x));
  }

  /* Та же резьба на стропилах трактира, воротах и стеле у карты. */
  function braid(b,x,y,x1,r=brass) {
    for(let i=x;i<x1;i++) {
      const t=(i-x)%12, d=Math.abs(6-t);
      b.set(i,y-3+d,r[t<6?2:4]);
      b.set(i,y+3-d,r[t<6?4:2]);
      if(d===0 || d===6) b.set(i,y,r[5]);
    }
  }

  function lantern(b,x,y,lit=false) {
    const r=lit?ember:slate;
    b.ellipse(x,y-6,1.8,2,metal[0]); b.set(x,y-6,metal[3]);
    diamond(b,x,y,6,8,metal[0]);
    b.rect(x-4,y-4,9,9,metal[0]);
    b.rect(x-3,y-3,7,7,(i,j)=>r[lit?Math.min(6,6-Math.abs(x-i)):1+(i>x?1:0)]);
    for(const s of [-1,1]){
      b.line(x+s*2,y-3,x+s*2,y+3,lit?brass[2]:metal[1]);
      b.rect(x-4,y+s*4,9,1,brass[2]);
      b.rect(x,y+s*4,3,1,brass[4]);
    }
    b.rect(x-1,y+5,3,2,metal[1]);
    b.set(x,y+5,brass[4]);
  }

  function standard(b,x,y,len,r) {
    joist(b,x-18,x+19,y,3,x,lumber);
    for(const s of [-1,1])diamond(b,x+s*19,y+1,3,3,brass[1],brass[4]);
    for(let i=-13;i<=13;i++){
      const l=len-Math.abs(i)-Math.abs(i)%2;
      const k=3+rn(Math.sin(i*.45)*1.1)-(i<0?1:0);
      b.rect(x+i,y+2,1,l,r[k]);
      b.set(x+i,y+2+l,r[0]);
      b.set(x+i,y+l-3,brass[k+1]); b.set(x+i,y+l,brass[k]);
      if(Math.abs(i)===11)b.rect(x+i,y+4,1,l-4,brass[k]);
    }
    diamond(b,x,y+21,9,13,brass[4],r[2]);
    for(const side of [-1,1]){
      b.path([x,y+28,x+5*side,y+20,x+3*side,y+17,x,y+20],brass[4]);
      b.path([x+side*7,y+6,x+side*7,y+10,x+side*4,y+12],brass[2]);
    }
    b.path([x,y+12,x,y+29],brass[5]);
  }

  // Две доски сходятся на торце слеги. Вырез в ветровой
  // доске оставляет просвет под загнутым носом птицы.
  function courtBeak(b,x,y,d,r=ash){
    const pts=a=>a.map((p,i)=>i%2?y+p:x+p*d);
    b.poly(pts([-4,2,7,-13,15,-16,21,-12,24,-6,16,-9,12,-7,4,5]),ash[0]);
    b.poly(pts([-3,1,8,-12,15,-15,20,-11,22,-8,15,-11,11,-8,3,4]),r[3]);
    b.path(pts([-3,1,8,-12,15,-15,20,-11,22,-8]),r[5]);
    b.path(pts([1,1,10,-10,14,-11]),brass[3],2);
    b.rect(x+14*d-1,y-14,3,3,ash[0]);b.set(x+14*d,y-13,brass[5]);
  }

  function courtShoe(b,x,y,w) {
    // Верхний камень выступает из-под бруса, широкий нижний врезан в настил.
    b.ellipse(x,y-1,w+9,3,ash[0]);
    for(const [h,a] of [[6,w+6],[11,w+3],[14,w+1]]){
      b.rect(x-a,y-h,2*a+1,7,slate[1]);
      b.rect(x-a+1,y-h+1,2*a-1,4,slate[3]);
      b.rect(x-a+1,y-h+1,4,4,slate[2]);
      b.rect(x-a,y-h,2*a+1,1,slate[5]);
      b.rect(x+a-3,y-h,4,1,slate[6]);
      b.set(x+a-1,y-h+1,slate[4]);
    }
    binding(b,x,y-18,w*2+2);
    for(const s of [-1,1]){
      const u=x+s*(w-1);
      b.rect(u-1,y-21,3,9,metal[0]);b.rect(u,y-20,1,6,metal[2]);
      b.set(u,y-19,brass[4]);b.set(u,y-15,metal[4]);
    }
  }

  function gate(b,x,y,d) {
    const red=d>0,r=red?madder:woad;
    // За парой щитов виден второй ряд стоек. Арка собрана из трёх
    // отрезков бруса, вырезы повторяют очертания птичьего клюва.
    for(const k of [-1,1]){
      const u=x+30*k;
      stanchion(b,u,y+1,y-80,6,x+k,{r:ash,k:-2});
      brace(b,u,y-45,x+28*k,y-65,6,u,{r:ash,k:-2});
      brace(b,x+28*k,y-65,x+9*k,y-78,6,u+1,{r:ash,k:-2});
      b.path([x+27*k,y-45,x+25*k,y-64,x+8*k,y-75],r[3],2);
      for(const h of [13,42])joist(b,u-5,u+6,y-h,4,h,{r:ash,k:-1});
      b.rect(u-4,y-8,10,9,slate[1]);
      b.rect(x+Math.min(31*k,39*k),y-82,9,24,ash[1]);
    }
    joist(b,x-18,x+19,y-80,6,x,{r:ash,k:-2});
    for(const k of [-1,1]){
      const u=x+k*39;
      stanchion(b,u,y+1,y-88,12,x+k,lumber);
      brace(b,u,y-52,u-27*k,y-84,7,x+k,lumber);
      b.rect(u-3,y-53,7,32,r[1]);b.rect(u-2,y-52,5,30,r[2]);
      b.path([u,y-50,u-2,y-38,u,y-26,u+2,y-38,u,y-50],r[4]);
      for(const h of [53,24])pinCord(b,u,y-h);
      for(const h of [6,15,62])binding(b,u,y-h,14);
      wallShield(b,u,y-68,10,r.slice(2),pearl.slice(2),x+k);
      boulderOf(b,u,y+1,25,11,x+k,{r:slate});
    }
    // Доски фронтона встают на притолоку, оба ската сходятся
    // под одним коньком. Края кровли выступают за торцы балки.
    for(let i=-52;i<=52;i++){
      const h=rn((52-Math.abs(i))*.31);
      b.rect(x+i,y-85-h,1,h+1,ash[(i+52)%7?2:1]);
    }
    for(const k of [-1,1])brace(b,x+57*k,y-85,x,y-103,7,x,lumber);
    for(const k of [-1,1]){
      const u=x+k*39;
      courtShoe(b,u,y+1,6);
      // На восточном скате оставляем площадку ворона.
      if(red&&k===1){
        joist(b,x,x+23,WORLD_UP-106,8,821,lumber);
        brace(b,x+21,y-101,x+59,y-86,8,932,lumber);
        b.line(x+22,y-104,x+59,y-89,r[4],2);
      }else{
        brace(b,x,y-105,x+59*k,y-86,11,931+k,lumber);
        b.line(x,y-108,x+59*k,y-89,r[4],2);
        b.line(x,y-111,x+59*k,y-92,ash[7]);
        courtBeak(b,x,y-106,k,r);
      }
      joist(b,u-10,u+11,y-81,6,u,lumber);
    }
    for(const k of [-1,1]){
      const u=x+46*k;
      brace(b,x+4*k,y-100,x+17*k,y-85,4,x+k,lumber);
      b.line(x+21*k,y-90,x+33*k,y-87,r[3],2);
      // Торцевые накладки стягивают стропила с притолокой.
      joist(b,u-9,u+10,y-88,5,173,lumber);
      b.rect(u-2,y-91,5,12,metal[1]);
      b.line(u+1,y-90,u+1,y-80,metal[3]);
      b.set(u,y-88,brass[4]);
    }
    diamond(b,x,y-101,8,11,ash[1],brass[3]);
    diamond(b,x,y-101,6,8,r[1],r[4]);
    joist(b,x-56,x+57,y-85,7,x,lumber);
    braid(b,x-48,y-82,x+49);
    for(let i=-1;i<=1;i++)diamond(b,x+37*i,y-82,5,5,ash[1],brass[4]);
    const poleX=x+d*42;
    for(const k of [-1,1]){
      b.line(x+39*d,y-60,poleX+13*k,y-51,ash[1],2);
      b.line(x+39*d,y-60,poleX+13*k,y-51,ash[5]);
    }
    pinCord(b,x+39*d,y-60);
    standard(b,poleX,y-52,44,r);
    // Указатель виден над гребнем шлема. Ворон садится на саму доску.
    const a=x-19*d,base=y-58;
    stanchion(b,a,y,base,5,x-8,lumber);
    b.poly([a-11*d,base,a+13*d,base,a+21*d,base+6,a+13*d,base+12,a-11*d,base+12],ash[1]);
    joist(b,a-12+d,a+13+d,base+1,11,x+4,lumber);
    b.path([a-8*d,base+6,a+15*d,base+6,a+10*d,base+2,a+15*d,base+6,a+10*d,base+10],brass[5]);
    b.rect(a-9*d,base+4,2,2,metal[0]);
    binding(b,a,y-45,6);
    b.rect(a-4,y-8,9,9,ash[1]);b.rect(a-3,y-7,7,6,ash[3]);
    pinCord(b,a,y-7);
    // Петля над фонарём огибает нижний венец ворот.
    b.rect(x-3,y-79,7,5,metal[1]);b.rect(x-2,y-78,5,2,metal[3]);
    pinCord(b,x,y-77);
    b.path([x-2,y-75,x,y-72,x+2,y-75],metal[0]);
    lantern(b,x,y-66,true);
    if(red){
      for(const k of [-1,1]){
        const a=x+65*k;
        for(const m of [-1,1]){
          const u=a+11*m,v=y-(k===m?56:48);
          b.line(a-6*m,y,u,v-5,ash[1],3);
          b.line(a+1-6*m,y,u+1,v-5,ash[5]);
          b.poly([u-4,v,u+5*m,v-19,u+4,v],metal[0]);
          b.poly([u-3,v-1,u+5*m,v-18,u+3,v-1],metal[3]);
          b.line(u,v,u+5*m,v-18,metal[5]);
          binding(b,u-m,v,5);
        }
        binding(b,a,y-26,6);
        wallShield(b,a,y-17,16,madder.slice(2),metal.slice(2),a);
      }
    }
  }


  function waypost(b,x,y,isle) {
    const r=isle?woad:madder;
    stanchion(b,x,y+2,y-87,7,x,lumber);
    b.poly([x-4,y-87,x,y-94,x+5,y-87],ash[3]);
    b.line(x,y-94,x+4,y-87,ash[6]);
    for(const h of [15,45,84])binding(b,x,y-h,8);
    boulderOf(b,x,y+3,23,11,483+x,{r:slate,moss:.3});
    /* Щит-путеводитель: сноп у жнивья и три острова над облаками. */
    const c=y-73;
    joist(b,x-14,x+15,c-10,4,x+2,lumber);
    for(let i=-12;i<=12;i++){
      const d=Math.abs(i),h=rn(22-(d*.26)**2),v=c-12+rn(d*.38);
      b.rect(x+i,v,1,h+3,ash[1]);
      b.rect(x+i,v+1,1,h,brass[3]);
      if(d<11)b.rect(x+i,v+2,1,h-2,r[1+(i>0?1:0)]);
    }
    if(isle){
      for(const [a,d,w] of [[-5,-3,3],[2,-7,4],[5,1,3]]){
        b.poly([x+a-w,c+d,x+a+w,c+d,x+a,c+d+4],mint[2]);
        b.rect(x+a-w,c+d,2*w,1,mint[4]);
      }
      b.path([x-4,c+2,x-1,c+2,x-1,c+5,x+2,c+5],mint[4]);
    }else{
      b.line(x,c+7,x,c-8,brass[5]);
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const d=c+4-i*3;
        b.line(x+s,d,x+4*s,d-3,brass[4]);
        b.line(x+2*s,d,x+5*s,d-3,brass[5]);
      }
    }
    for(const s of [-1,1])b.set(x+10*s,c,brass[5]);
    const v=y-58;
    b.poly([x-15,v,x+6,v,x+15,v+6,x+6,v+11,x-15,v+11],ash[1]);
    joist(b,x-14,x+7,v+1,9,x,lumber);
    b.path([x-10,v+5,x+9,v+5,x+5,v+2,x+9,v+5,x+5,v+8],brass[5]);
  }

  function waystone(b,x,y) {
    const u=y-37;
    rstone(b,x,y+4,48,70,631,{rows:0,r:slate});
    b.ellipse(x,u+2,18.5,19,slate[6]);
    b.ellipse(x,u,18,19,brass[1]);
    b.ellipse(x,u,17,18,brass[4]);
    b.ellipse(x,u,16,17,slate[2]);
    b.ellipse(x,u,11,11,brass[2]); b.ellipse(x,u,10,10,slate[1]);
    for(let i=0;i<8;i++){
      const a=i*TAU/8, dx=Math.round(Math.sin(a)),dy=Math.round(Math.cos(a)), l=i%2?9:15;
      const px=x+l*dx,py=u+l*dy;
      b.poly([px,py,x-dy*3,u+dx*3,x,u],brass[2]);
      b.poly([px,py,x+dy*3,u-dx*3,x,u],brass[4]);
      b.set(px,py,brass[6]);
    }
    diamond(b,x,u,4,5,brass[1],mint[4]);
    for(const side of [-1,1]){
      const a=x+side*19;
      boulderOf(b,a,y+3,22,12,a,{r:slate});
      vine(b,a,u+3,24,a);
    }
    b.line(x-12,y-11,x+12,y-11,slate[2]); braid(b,x-12,y-11,x+13);
    for(const dx of [-12,8,14]){
      const f=dx===8?9:6;
      b.rect(x+dx,y-f,3,f,pearl[3]);
      b.line(x+dx+2,y-f,x+dx+2,y-1,pearl[5]);
      b.rect(x+dx+1,y-f-2,1,3,ash[0]);
    }
  }

  /* Старый ясень вырос поперёк тракта. Десять свечей на его нижнем суку
     по одной загораются в честь каждого вернувшегося. */
  function hearthTree(b,x,y) {
    const R=rng(281),bark=ramp('#191619 #302321 #493329 #745035 #9b7242');
    const rust=ramp('#382119 #65321c #984022 #bf6124 #d58931');
    const gold=ramp('#552c17 #763912 #a75c20 #d68a2f #f1bd61');
    const sprays=(L,r,s)=>leafage(b,L.map(([a,h,w,z])=>[x+a,y-h,w,z]),r,s);
    sprays([[-115,153,43,23],[-57,157,63,42],[10,189,62,39],[65,193,51,46],[110,177,49,32],[174,160,40,20]],rust,182);
    const limbs=[
      [[2,-5,22],[-7,26,18],[-3,57,15],[-7,94,12],[12,132,11],[2,171,8],[12,213,3],[16,226,1]],
      [[-4,38,10],[13,76,10],[38,97,9],[69,103,7],[106,116,6],[140,116,5],[167,130,3],[194,135,1]],
      [[38,97,6],[63,127,5],[62,161,4],[79,179,3],[82,206,1]],
      [[64,130,4],[91,150,3],[115,162,1]],
      [[104,116,3],[116,140,2],[146,164,1]],
      [[137,115,4],[153,110,4],[169,110,3],[185,117,1]],
      [[-5,76,8],[-29,102,7],[-70,115,5],[-87,129,4],[-100,132,2],[-121,151,1]],
      [[-71,115,3],[-91,111,2],[-114,120,1]],
      [[-28,102,5],[-41,131,5],[-37,155,4],[-56,189,1]],
      [[11,133,6],[32,157,5],[29,192,3],[42,207,1]],
      [[3,171,4],[-22,185,3],[-29,207,1]],
      [[163,125,2],[192,144,2],[203,164,1]],
    ];
    timber(b,limbs.map(L=>bough(L).map(([dx,h,w])=>[x+dx,y-h,w])),bark,394);
    for(const s of [-1,1])rootOf(b,x+s*7,y+2,s,61,24,981+s,bark,.52);
    sprays([[-114,164,36,22],[-63,186,45,24],[-20,207,47,38],[38,221,47,31],[90,209,46,29],[142,200,53,28],[180,171,35,22],
      [206,160,28,21],[114,162,33,16],[57,169,32,22],[-51,151,32,20],[-136,145,30,18],[3,147,19,13]],rust,472);
    sprays([[-136,165,27,19],[-100,186,28,21],[-48,215,35,20],[8,230,45,26],[63,239,37,20],[112,222,41,23],[160,208,37,29],[203,180,31,20],
      [72,177,28,19],[-43,160,32,15],[138,156,22,14],[178,142,24,11],[-93,139,17,10]],gold,51);
    // Боковой побег подхватывает нижний край нависающей кроны.
    b.path([x-88,y-111,x-91,y-116,x-99,y-122],bark[1],2);
    b.line(x-87,y-111,x-97,y-121,bark[3]);
    for(const [a,d] of [[-84,128],[-31,123],[58,103],[117,118],[138,117],[183,142]]){
      const h=R.int(9,24);
      vine(b,x+a,y-d,a===138?Math.min(h,15):h,a);
    }
    for(const [a,h,l] of [[-69,115,30],[-43,110,12],[176,113,24],[188,140,19]]){
      b.line(x+a,y-h,x+a,y-h+l,ash[4]);
      diamond(b,x+a,y-h+l,3,5,brass[2],brass[5]);
      b.rect(x+a-1,y-h+l+4,3,6,madder[3]);
      b.rect(x+a,y-h+l+10,1,2,madder[4]);
      b.path([x+a-2,y-h-2,x+a,y-h+1,x+a+2,y-h-2],ash[2],2);
      b.set(x+a,y-h,brass[4]);
    }
    // Лента обходит развилку, полотно висит на двух шнурах.
    // Двойные следы старых сучков повторяют поворот волокон.
    for(const [a,h,w] of [[-8,92,4],[33,94,5],[88,111,3],[133,116,3]]){
      const u=x+a,v=y-h;
      b.ellipse(u,v,w+1,3,bark[3]);b.ellipse(u,v,w,2,bark[1]);
      b.line(u-w+1,v+2,u+1,v+2,bark[4]);
      b.set(u-1,v-1,bark[2]);
    }
    for(const path of [
      [-11,68,-13,82,-23,91,-24,96],[-8,71,-7,84,-1,96,0,105],
      [3,71,16,92,26,97,32,103],[24,77,32,87,46,91],
      [38,96,50,100,62,100,74,103],[73,105,87,110,94,110,101,114],
      [102,119,109,117,127,117],[117,113,135,114,148,110]
    ]){
      const p=path.map((v,i)=>i%2?y-v:x+v);
      b.path(p,bark[1]);
      b.path(p.map((v,i)=>i%2?v-1:v),bark[3]);
    }
    for(const s of [-1,1]){
      const u=x-2+s*14;
      b.line(x-2,y-84,u,y-69,ash[0],3);b.line(x-2,y-84,u,y-69,ash[6]);
      b.line(x-2,y-84,x+s*14,y-83,ash[3],2);
    }
    pinCord(b,x-2,y-84);
    standard(b,x-2,y-70,55,madder);
    for(const d of [-14,14])binding(b,x-2+d,y-71,4);
    // Два оборота поперёк каждой ветви. Тетиву затягиваем у нижней
    // кромки, на свету остаётся короткий конец узла.
    for(const d of [0,2]){
      const u=x+17+d,v=y-95-d;
      const a=x+163+d;
      b.path([u,v+1,u+4,v+7,u+13,v+14],ash[1]);
      b.path([u,v,u+4,v+6,u+13,v+13],ash[6]);
      b.line(u+5,v+7,u+7,v+8,ash[7]);
      b.path([a,y-113,a-1,y-109,a,y-106],ash[1],2);
      b.path([a,y-113,a-1,y-109,a,y-106],ash[6]);
    }
    const yAt=cord(b,x+32,y-84,x+164,y-106,15);
    for(const [a,h,d] of [[32,84,1],[164,106,-1]]){
      const u=x+a,v=y-h;
      b.line(u,v,u+d,v+4,ash[1],2);b.line(u,v,u+d,v+3,ash[5]);
      b.line(u-2,v+1,u+1,v,ash[1],3);b.line(u-2,v,u+1,v-1,ash[6]);
      b.line(u-1,v-1,u,v+1,ash[7]);
    }
    // Пучки охры на нижних развилках — продолжение большой кроны.
    // В проёме между дужками и веткой виден дальний берег.
    for(const [a,h,s] of [[49,100,-1],[83,111,1],[118,126,1],[151,121,1]]){
      const u=x+a,v=y-h;
      b.path([u,v,u+5*s,v-7,u+12*s,v-9],bark[2],2);
      b.line(u+s*4,v-6,u+s,v-12,bark[2]);
      sprays([[a+10*s,h+9,8,4],[a+2*s,h+12,6,4]],rust,356+a);
      sprays([[a+6*s,h+14,6,3]],gold,362+a);
    }
    const lamps=[];
    for(let i=0;i<10;i++){
      const u=x+40+i*13,v=yAt(u);
      // Обойма охватывает тетиву, замкнутая дужка входит в колпак.
      b.rect(u-1,v-1,3,4,metal[0]);
      b.set(u,v,ash[6]);b.set(u,v+1,ash[3]);
      b.path([u,v+2,u+2,v+4,u+2,v+6,u-2,v+6,u-2,v+4,u,v+2],metal[0]);
      b.set(u-2,v+4,metal[3]);
      lantern(b,u,v+14);
      // Узкие медные подвески отмечают каждую пару светильников.
      if(i%2===0){
        b.line(u,v+20,u,v+23,brass[1]);
        diamond(b,u,v+25,2,3,brass[2],brass[4]);
        b.set(u,v+24,brass[5]);
      }
      lamps.push([u,v+14-WORLD_UP]);
    }
    return lamps;
  }

  function wildflowers(b,x,y,n,seed,r) {
    const R=rng(seed);
    for(let j=0;j<n;j++){
      const a=x+R.int(-11,11), h=R.int(4,14),dx=R.int(-5,5);
      b.line(a,y,a+dx,y-h,moss[R.int(2,4)]);
      b.line(a,y-2,a+3,y-6,moss[R.int(1,3)]);
      if(R()<.72){
        b.rect(a+dx-1,y-h,3,2,r[R.int(2,4)]);
        b.set(a+dx,y-h-1,r[5]); b.set(a+dx+1,y-h,brass[5]);
      }
    }
  }

  function woodpile(b,x,y,n,seed){
    const R=rng(seed);
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      const xc=x+rn((j-(n-i-1)*.5)*7),yc=y-4-i*6;
      b.ellipse(xc,yc,4,4,ash[1]); b.ellipse(xc,yc,3,3,ash[R.int(4,6)]);
      b.ellipse(xc,yc,1.7,1.7,ash[3]); b.set(xc,yc-2,ash[7]);
    }
  }


  function foundation(b,x,y) {
    const r=slate, bronze=ramp('#241e1b #453124 #67472e #89623e #b07d45 #c79953');
    /* Низкий рельеф под очагом, на его ветвях повторяется узор засовов. */
    for(const s of [-1,1]){
      const a=s<0?x-73:x+13;
      b.rect(a,y+9,61,11,r[1]);b.rect(a,y+10,61,8,r[2]);
      b.rect(a,y+10,61,1,r[4]);
      braid(b,a,y+14,a+61,[r[0],r[1],r[1],r[3],r[4],r[5]]);
      diamond(b,x+74*s,y+14,6,6,r[0],r[3]);
      diamond(b,x+74*s,y+14,3,3,bronze[1],bronze[4]);
    }
    const c=y+17;
    b.ellipse(x,c+1,15,14,r[0]);b.ellipse(x,c,14,14,r[4]);
    b.ellipse(x,c,13,13,r[2]);b.ellipse(x,c,11,11,bronze[2]);
    b.ellipse(x,c,10,10,r[1]);
    for(const s of [-1,1]){
      b.path([x,c+7,x+2*s,c+5,x,c+3,x+3*s,c-1,x+6*s,c-2,x+7*s,c-5],bronze[3]);
      b.path([x+3*s,c-1,x+4*s,c-6,x+s,c-7],bronze[3]);
      b.path([x,c+4,x+4*s,c+3,x+7*s,c+5],bronze[2]);
      b.set(x+s*7,c-6,bronze[5]);
    }
    b.path([x,c+7,x,c-8],bronze[4],2);
    diamond(b,x,c-2,3,4,bronze[1],bronze[5]);
  }

  function grounds(back,front) {
    const R=rng(968), YB=x=>WORLD_UP+H(x),YF=x=>FRONT_UP+H(x);
    frontPaving(front,0,LEVEL_W,YF,512,{r:slate,moss:0});
    for(const [x,h] of [[313,109],[501,119],[815,88],[1380,157],[1537,124],[1851,119],[2038,166],[2193,143]]){
      const r=ramp('#111920 #19292a #20382f #344838 #4f6039 #657143');
      fir(back,x,YB(x),h,x,{r,wide:.20,bark:ash,sprigs:true});
    }
    for(let x=307;x<LEVEL_W;x+=R.int(18,39)){
      const F=YB(x);
      boulderOf(back,x,F+2,R.int(37,76),R.int(12,26),x,{r:slate,moss:.55});
      if(R()<.85)thicket(back,x+R.int(-12,10),F,R.int(24,56),R.int(12,27),x,{r:moss,berry:R()<.38});
    }
    for(const [l,q] of [[309,530],[556,806],[829,974],[1227,1418],[1492,1692],[1713,1843],[1966,2113]]){
      const h=x=>YB(x)-16;
      for(let x=l;x<=q;x+=28){
        const y=h(x);
        const last=x+28>q;
        if(!last)for(const t of [0,6])brace(back,x,y+t,x+28,h(x+28)+t,4,x+t,lumber);
        stanchion(back,x,YB(x)+2,y-(last?6:R.int(4,9)),6,x,lumber);
        binding(back,x,y-2,7);
      }
    }
    /* Причал. В разрывах свай видна вода и уходит под настил. */
    const y=YF(0);
    for(let j=y;j<front.h;j++)for(let x=0;x<304;x++){
      const n=vnoise(x/26,j/3,370), a=(j-y)/57;
      front.set(x,j,mix(slate[0],woad[n<.31?1:n>.76?3:2],Math.max(0,1-a)));
    }
    for(let x=8;x<310;x+=54){
      const F=YB(x);
      stanchion(back,x,F+4,F-22,8,x,lumber);
      binding(back,x,F-20,9);
      if(x<254)cord(back,x,F-17,x+54,F-17,10);
      // Низ подкоса упирается в сваю, верх подхватывает обвязку настила.
      for(const d of [-1,1])brace(front,x,y+35,x+24*d,y+10,8,x,{r:ash,k:-2});
      stanchion(front,x,y+64,y+8,11,x,{r:ash,k:-2});
      binding(front,x,y+13,11);
      binding(front,x,y+32,11);
      front.rect(x-5,y+37,11,27,(_,v,c)=>mix(c,slate[0],smooth((v-y-37)/26)));
    }
    joist(front,0,305,y+5,8,302,{r:ash,k:-1});
    for(let x=-8;x<304;x+=23){
      front.rect(x,y,23,6,ash[0]);joist(front,x,x+22,y,6,x,lumber);
      for(const k of [3,18])front.rect(x+k,y+2,2,2,metal[0]);
    }
    for(const x of [295,301,309,318,324])boulderOf(front,x,y+R.int(24,40),R.int(22,37),R.int(14,32),x,{r:slate});

    for(let x=327;x<LEVEL_W;x+=R.int(28,66)){
      const j=R.int(8,24);
      for(let i=0;i<j;i++){
        const d=Math.round((.25+Math.sin(Math.PI*i/j))*R.range(2,9));
        front.rect(x+i,YF(x+i),1,d,(_,py)=>moss[Math.max(1,4-Math.floor((py-YF(x+i))*.38))]);
      }
      if(R()<.45)vine(front,x+3,YF(x+3)+1,R.int(8,29),x);
    }
    for(const [x,w] of [[495,57],[847,45],[972,44],[1419,18],[1520,20],[1840,53],[2014,49]]){
      thicket(back,x,YB(x),w,23,x,{r:moss,berry:true});
      // Оставляем прореху в траве перед низкой кошачьей лавкой.
      if(x===972)thicket(front,x-8,YF(x-8)+11,28,10,x+1,{r:moss,berry:true});
      else thicket(front,x,YF(x)+11,w,16,x+1,{r:moss,berry:true});
    }
    for(const x of [322,361,484,524,703,834,971,1033,1152,1210,1369,1490,1525,1727,1847,2002,2177]){
      wildflowers(back,x,YB(x)+1,13,x,R.pick([brass,pearl,madder]));
    }
    for(const x of [512,855,1547])woodpile(back,x,YB(x),R.int(3,5),x);
    foundation(front,1090,YF(1090));
    const lamps=hearthTree(back,995,YB(995));
    // Доска между корней ясеня, на ней сложенное сукно.
    {
      const x=NORTH_TALES.refuge[0]+4,y=YB(x)-CAT_BED;
      for(const u of [x-11,x+11])stanchion(back,u,YB(u)+1,y+4,4,u,lumber);
      joist(back,x-16,x+16,y+2,3,x,lumber);
      back.rect(x-14,y,28,1,madder[5]);back.rect(x-15,y+1,30,2,madder[3]);
      for(let u=x-12;u<x+14;u+=4)back.rect(u,y+1,2,1,madder[4]);
      for(const u of [x-11,x+11])back.set(u,y+3,brass[4]);
    }
    /* Скамьи из расколотой колоды по обе стороны костра. */
    const fy=YB(1090);
    for(const s of [-1,1]){
      const x=1090+49*s;
      for(const dx of [-12,12])stanchion(back,x+dx,fy+2,fy-13,6,x+dx,lumber);
      for(const d of [-1,1]){
        brace(back,x+12*d,fy-2,x+4*d,fy-11,4,x+d,{r:ash,k:-1});
        back.rect(x+12*d-4,fy-4,9,5,slate[1]);
        back.rect(x+12*d-4,fy-4,9,1,slate[4]);
      }
      joist(back,x-20,x+21,fy-14,6,x,lumber);
      for(const d of [-1,1])pinCord(back,x+12*d,fy-11);
      boulderOf(back,x+2*s,fy+3,15,7,x,{r:slate});
      woodpile(back,x+21*s,fy,3,x);
      for(let i=0;i<4;i++)boulderOf(back,1090+s*(8+i*4),fy+2,10,8-i,i+s*8,{r:slate,moss:0});
    }
    for(let i=0;i<200;i++){
      const x=R.int(879,1205);front.rect(x,YF(x)+R.int(0,6),R.int(1,3),1,R.pick([brass[2],brass[4],madder[3]]));
    }

    waypost(back,682,YB(682),false);
    waypost(back,1523,YB(1523),true);
    gate(back,70,YB(70),-1);
    gate(back,2100,YB(2100),1);
    return lamps;
  }

  function fringe() {
    const b=new Buf(720,170),R=rng(62);
    const r=ramp('#0d0f0b #0f1411 #131917 #151c18 #1a221a #202922');
    for(let x=0;x<720;x++){
      const y=rn(22+Math.cos(x*TAU/240)*10+Math.sin(x*TAU/80)*3);
      b.rect(x,y,1,170-y,(px,py)=>r[py>y+14?0:py>y+4?1:2]);
      if(R()<.27)b.line(x,y+4,x+R.int(-7,7),y-R.int(4,16),r[R.int(0,4)]);
    }
    for(let i=0;i<34;i++){
      const x=R.int(30,690);thicket(b,x,34,R.int(26,77),R.int(13,25),x,{r});
    }
    return b.canvas();
  }

  async function refugeArt(step) {
    const sky=northSky(),world={sky,skyDusk:sky,vault:deepNight(),far:cliffs()};
    await step(.15);
    world.near=shore();world.fog=mist();
    await step(.32);
    world.hill=ridge(false);world.mid=ridge(true);
    await step(.53);
    world.dark=world.dark2=fringe();
    const b=new Buf(LEVEL_W,WORLD_UP+20),f=new Buf(LEVEL_W,FRONT_H);
    const lamps=grounds(b,f);
    world.back=b.canvas();world.front=f.canvas();
    await step(.76);
    const candle=new Buf(15,18),dial=new Buf(69,89);
    waystone(dial,34,81);
    lantern(candle,7,9,true);
    world.refuge={lamps,dial:dial.canvas(),lit:candle.canvas(),plots:buildPlots(),tents:buildTents()};
    await step(.92);
    return world;
  }

  /* Подворья. Их пол всегда чуть заходит за передний край земли,
     чтобы не оставлять щелей на подъёме от озера. */
  function pane(b,x,y,w,h) {
    if(w>12){
      // Верхняя грань наличника и нижняя тень от подоконника.
      b.rect(x-w/2-5,y-h-4,w+10,h+11,(_,v,c)=>c&&mix(c,ash[0],.48));
      joist(b,x-w/2-4,x+w/2+4,y-h-4,4,311,{r:ash,k:-1});
      for(const s of [-1,1]){
        const u=x+s*(w/2+4);
        stanchion(b,u,y+1,y-h-1,4,344+s,{r:ash,k:-1});
        b.line(u-s,y-2,u-s,y-h+2,brass[2]);
        pinCord(b,u,y-h-2);
        b.path([u-3*s,y+4,u-3*s,y+9,u+s,y+4],ash[2],2);
      }
    }
    b.rect(x-w/2-3,y-h-3,w+6,h+7,ash[0]);
    b.rect(x-w/2-1,y-h-1,w+2,h+2,ash[5]);
    b.rect(x-w/2,y-h,w,h,(i,j)=>{
      const d=Math.min(w/2-Math.abs(i-x),y-j);
      return ember[(j<y-h+4?1:0)+(Math.abs(i-x)<3?4:3)-Number(d<2)];
    });
    if(w>12)for(const d of [-1,1]){
      const u=x+d*(w/2-3);
      b.line(u,y-h+1,u,y-2,brass[2]);
      b.line(u-2*d,y-1,u,y-4,brass[2]);
      b.line(u-3*d,y-h,u,y-h+4,brass[2]);
      b.set(u-d,y-h+2,brass[5]);
    }
    b.rect(x-1,y-h,2,h,ash[2]);b.rect(x-w/2,y-h*.45,w,2,ash[2]);
    for(let i=0;i<3;i++)b.set(x-w/2+2+i,y-h+5-i,brass[5]);
    joist(b,x-w/2-4,x+w/2+4,y+1,4,36,lumber);
  }

  function flask(b,x,y,r) {
    b.ellipse(x,y-4,4.7,5.2,slate[0]);
    b.rect(x-2,y-14,5,8,metal[1]);
    b.rect(x-1,y-12,3,7,metal[4]);
    b.rect(x-1,y-14,3,3,ash[6]);
    b.ellipse(x,y-4,4.1,4.5,metal[4]);
    b.ellipse(x,y-3,3.8,3.7,r[2]);
    b.rect(x+1,y-6,2,4,r[4]);
    b.set(x-2,y-6,metal[6]); b.set(x-1,y-7,metal[6]);
  }

  function shelf(b,x,y,w,h) {
    boards(b,x-w/2,x+w/2,y,y-h,298,lumber);
    joist(b,x-w/2-3,x+w/2+3,y-h,5,161,lumber);
    for(const s of [-1,1])stanchion(b,x+(w/2-2)*s,y+4,y-h+5,4,751,lumber);
    joist(b,x-w/2,x+w/2,y-5,4,382,lumber);
  }

  // У братьев лёгкий стол на козлах, между ножками видна дверь.
  // Верх сукна совпадает с высотой падения обеих костей.
  function diceTable(b,x,y) {
    b.ellipse(x,y-1,22,2,ash[0]);
    joist(b,x-16,x+17,y-8,4,38,{r:ash,k:-1});
    for(const s of [-1,1]){
      const u=x+14*s;
      brace(b,u,y-4,x+5*s,y-16,4,291+s,{r:ash,k:-1});
      stanchion(b,u,y+1,y-17,6,311+s,lumber);
      joist(b,u-4,u+5,y-3,4,717+s,{r:ash,k:-1});
      pinCord(b,u,y-6);
    }
    joist(b,x-21,x+22,y-19,6,31,lumber);
    b.rect(x-18,y-19,37,2,woad[2]);b.rect(x-16,y-20,33,2,woad[4]);
    for(const s of [-1,1])pinCord(b,x+s*17,y-15);
    b.rect(x-6,y-18,13,10,woad[1]);b.rect(x-5,y-18,11,8,woad[3]);
    diamond(b,x,y-14,4,4,woad[1],brass[4]);
    for(let i=-5;i<=5;i+=2)b.rect(x+i,y-9,1,2,brass[3]);
  }

  function rug(b,x,y,w,r) {
    const l=x-w*.5;
    b.rect(l,y,w,12,r[0]); b.rect(l+1,y+1,w-2,10,r[2]);
    b.rect(l,y+1,w,1,brass[3]); b.rect(l,y+9,w,1,brass[2]);
    for(let i=6;i<w;i+=12){
      diamond(b,l+i,y+5,5,4,r[4],brass[4]);
      for(let j=0;j<4;j++)b.rect(l+i-5+j*3,y+11,1,2+(j%2),j%2?brass[4]:pearl[2]);
    }
  }

  function brassChest(b,x,y,open=true,small=false) {
    const R=rng(388);
    b.rect(x-17,y-18,34,17,ash[1]);
    for(let i=0;i<3;i++)joist(b,x-16,x+17,y-15+i*5,5,961+i,lumber);
    for(const dx of [-13,-9,9,13]){
      b.rect(x+dx-1,y-15,3,15,brass[2]);
      b.rect(x+dx,y-15,1,15,brass[4]);
      for(const h of [3,11])b.set(x+dx,y-h,brass[5]);
    }
    diamond(b,x,y-11,6,6,brass[1],brass[4]); b.rect(x,y-12,1,3,ash[0]);
    if(!open){
      // Петли и пломба. Только настоящий товар Лейва лежит под крышкой.
      b.rect(x-17,y-23,34,7,ash[0]);joist(b,x-16,x+17,y-22,5,654,lumber);
      for(const dx of [-13,-9,9,13]){
        b.rect(x+dx-1,y-22,3,7,brass[2]);b.rect(x+dx,y-22,1,6,brass[4]);
      }
      b.rect(x-2,y-22,5,10,brass[1]);b.rect(x-1,y-21,3,7,brass[3]);
      b.rect(x-2,y-13,5,5,madder[3]);b.rect(x-1,y-12,3,1,madder[5]);
      return;
    }
    b.rect(x-17,y-31,35,15,brass[3]);
    b.rect(x-15,y-29,31,13,ash[1]);
    for(let i=0;i<60;i++){
      const dx=R.int(-15,15),h=R.int(15,22)-rn(Math.abs(dx)*.24);
      b.rect(x+dx-1,y-h,3,2,brass[2]);b.rect(x+dx-1,y-h,3,1,brass[R.int(3,5)]);
    }
    diamond(b,x-8,y-18,3,3,mint[3],mint[5]);
    diamond(b,x+7,y-20,2,3,madder[4],pearl[5]);
    for(let i=0;i<34;i++){
      const dx=R.int(15,small?25:40),h=R.int(1,8)-rn((dx-13)*.22);
      b.rect(x+dx,y-h,3,2,brass[1]);b.rect(x+dx,y-h,3,1,brass[R.int(2,5)]);
    }
  }

  function pier(b,x,y) {
    // Широкая пята мачты и вынесенная консоль под фонарём.
    stanchion(b,x+30,y+1,y-111,8,331,lumber);
    brace(b,x+29,y-70,x+9,y-97,5,353,{r:ash,k:-1});
    brace(b,x+8,y,x+30,y-36,6,352,lumber);
    brace(b,x+49,y,x+30,y-24,6,354,lumber);
    for(const h of [25,38,71])pinCord(b,x+30,y-h);
    joist(b,x+4,x+54,y-9,8,344,lumber);
    for(const a of [9,30,48])binding(b,x+a,y-10,7);
    courtBeak(b,x+9,y-97,-1);
    b.line(x+30,y-110,x+66,y-99,ash[1],2);
    b.line(x+30,y-111,x+66,y-100,ash[6]);
    joist(b,x-5,x+69,y-99,4,140,lumber);
    for(const h of [100,82,69,32])binding(b,x+30,y-h,6);
    /* Сеть провисает между мачтой и рогом. Треугольные грузила снизу. */
    const edge=cord(b,x+32,y-95,x+66,y-95,8),drop=y+PIER_KNOT-edge(x+50);
    // Связываем соседние точки даже там, где провис меняется
    // на целый пиксель. Грузила висят на общей нижней тетиве.
    for(let i=0;i<34;i++){
      const u=x+32+i,h=edge(u),v=edge(u+1);
      for(const d of [-1,1])for(let j=0;j<=drop;j++){
        if((j-i*d)%7===0&&j+d>=0&&j+d<=drop)
          b.line(u,h+j,u+1,v+j+d,pearl[1+(j+i)%2]);
      }
      b.line(u,h+drop,u+1,v+drop,pearl[1]);
      if(i%7===1)diamond(b,u,h+drop+2,2,3,metal[1],metal[3]);
    }
    for(const a of [32,66])b.line(x+a,y-96,x+a,y-95+drop,pearl[1]);
    // Слева сеть в обвязке мачты, справа перекинута через рею.
    for(const a of [65,67]){
      b.line(x+a,y-100,x+a-1,y-96,ash[6]);
      b.line(x+a+1,y-100,x+a,y-96,ash[3]);
    }
    b.rect(x+30,y-119,1,14,ash[4]);
    b.poly([x+30,y-119,x+8,y-115,x+16,y-112,x+8,y-108,x+30,y-110],madder[3]);
    b.line(x+28,y-118,x+10,y-115,brass[4]);
    // Двойной подкос под плечом реи, у фонаря остаётся свободный ход.
    brace(b,x+29,y-79,x+7,y-97,4,773,{r:ash,k:-1});
    binding(b,x+29,y-79,9);
    pinCord(b,x+8,y-97);
    b.rect(x-1,y-100,5,6,metal[1]);b.set(x+1,y-97,brass[4]);
    b.line(x+1,y-95,x+1,y-88,metal[1]);
    b.path([x+1,y-89,x-1,y-86,x+1,y-84,x+3,y-86,x+1,y-89],metal[0]);
    lantern(b,x+1,y-78,true);
    for(const a of [-55,-49,-43]){
      b.line(x+a,y-4,x+a+12,y-59,ash[1],3);
      b.line(x+a,y-4,x+a+12,y-59,ash[5]);
      b.line(x+a+1,y-7,x+a+6,y-26,ash[6],4);
    }
    // Малый паром вырезан из того же дуба, что большая ладья в Топи.
    // Деревянная шея остаётся справа от ворот, корма не заходит за люк.
    const V=drakkar(b,x-9,y+7,BOATR,{L:53,H:22,stem:26,flat:.45,planks:5,s:.51,up:47,dir:-1,seed:702,eye:brass[5]});
    for(let j=0;j<3;j++){
      const d=(j-1)*15;
      const [u,v]=V.at((-d-8)/53);
      b.line(u-4,v+4,u,v+8,brass[2]);b.line(u,v+8,u+4,v+4,brass[2]);
    }
    for(let j=0;j<2;j++)wallShield(b,x+15+j*17,y-11,8,j?woad.slice(2):madder.slice(2),pearl.slice(2),j);
    // Витки пропитанного смолой каната удерживают связку вёсел.
    for(let i=1;i<=4;i++){
      b.ellipse(x-45,y-15-i*2,10,2,ash[4]);b.line(x-52,y-16-i*2,x-37,y-16-i*2,pearl[3]);
    }
    // Весла опираются на поперечину, конец каната уходит за борт.
    stanchion(b,x-54,y-21,y-38,4,272,lumber);
    brace(b,x-54,y-24,x-39,y-37,3,378,{r:ash,k:-1});
    joist(b,x-56,x-29,y-39,5,311,{r:ash,k:-1});
    pinCord(b,x-54,y-37);
    for(const a of [-48,-42,-36])binding(b,x+a,y-39,5);
    b.path([x-52,y-17,x-42,y-20,x-37,y-25,x-36,y-35],ash[2],2);
    b.path([x-52,y-18,x-43,y-20,x-38,y-25,x-37,y-35],pearl[2]);
    return b.canvas();
  }

  // Центр стекла и ореола относительно пола мастерской.
  const beamLamps={
    helga:{dx:-78,dy:-43,r:44},
    alvis:{dx:-62,dy:-54,r:52}
  };
  function beamLamp(b,x,y,{dx,dy}){
    const u=x+dx,v=y+dy;
    // Полоса поверх бруса загибается под ним. Дужка входит в колпак.
    b.rect(u-2,v-21,5,9,metal[0]);
    b.rect(u-1,v-20,3,7,metal[2]);
    b.rect(u-1,v-20,3,1,metal[4]);
    b.rect(u-1,v-19,1,5,metal[3]);
    b.rect(u-1,v-14,3,1,metal[1]);
    b.set(u,v-17,brass[4]);b.set(u,v-16,metal[0]);
    b.line(u,v-12,u,v-11,metal[0]);
    b.path([u,v-11,u+2,v-9,u+2,v-8,u-2,v-8,u-2,v-9,u,v-11],metal[0]);
    b.set(u-2,v-9,metal[3]);
    lantern(b,u,v,true);
  }

  function apothecary(b,x,y) {
    const R=rng(604);
    boards(b,x-66,x+66,y+4,y-64,368,{r:ash,k:-1});
    // Верх стоек скрыт в обвязке, не пробивает дёрн по краям ската.
    for(const dx of [-65,-34,23,63]){
      stanchion(b,x+dx,y+4,y-63,7,dx,lumber);
      binding(b,x+dx,y-56,8);
    }
    pane(b,x-8,y-28,28,17);
    for(const s of [-1,1])brace(b,x+64*s,y-35,x+38*s,y-62,5,s,lumber);
    /* Живой дёрн, горстки полевых цветов в щелях между стропилами. */
    for(let i=-74;i<=74;i++){
      const d=Math.abs(i),h=rn(58+51*(1-(d/75)**1.55)+vnoise(i/8,5,348)*5);
      b.rect(x+i,y-h,1,h-57,ash[2]);
      for(let k=0;k<8;k++)b.set(x+i,y-h+k,moss[k<2?4:k<4?3:k<6?2:1]);
      if(R()<.25) b.line(x+i,y-h,x+i+R.int(-4,4),y-h-R.int(2,8),moss[R.int(2,4)]);
    }
    /* Пересекающиеся слеги и подвеска с тремя листками над окошком. */
    for(const s of [-1,1]){
      brace(b,x+62*s,y-61,x-4*s,y-100,7,199+s,lumber);
      b.line(x+52*s,y-62,x,y-92,ash[4],2);
      brace(b,x+36*s,y-62,x+13*s,y-89,4,204+s,lumber);
      courtShoe(b,x+s*64,y+2,4);
      binding(b,x+46*s,y-69,6);
      b.path([x,y-68,x+15*s,y-68,x+19*s,y-72],ash[5],2);
    }
    diamond(b,x,y-74,14,13,ash[0],ash[4]);
    diamond(b,x,y-74,10,10,brass[3],woad[1]);
    b.path([x,y-68,x,y-80],pearl[4]);
    for(const s of [-1,1]) {
      b.capsule(x+s,y-72,1,x+s*5,y-76,2,moss[4]);
      b.line(x,y-71,x+s*4,y-75,pearl[3]);
    }
    b.ellipse(x,y-78,2,2.4,pearl[5]);
    joist(b,x-66,x+75,y-63,8,41,lumber);braid(b,x-66,y-59,x+67);
    for(let i=0;i<13;i++){
      const dx=-69+i*11,h=rn(59+51*(1-(Math.abs(dx)/75)**1.55));
      thicket(b,x+dx,y-h+5,R.int(18,30),R.int(7,15),i,{r:moss,berry:i%4===0});
      if(i%4===2)wildflowers(b,x+dx,y-h,6,dx,pearl);
      if(i%3===0)vine(b,x+dx,y-h,11+i,dx);
    }
    // Створки чердачного окошка заглублены между стропилами.
    b.ellipse(x,y-92,8,8,ash[0]);b.ellipse(x,y-92,6,6,ash[5]);
    b.ellipse(x,y-92,5,5,ash[1]);b.ellipse(x,y-92,4,4,ember[3]);
    for(const i of [-2,1])b.rect(x+i,y-97,2,11,ash[2]);
    b.rect(x-6,y-92,13,1,ash[2]);
    // Торец под скобой выступает из-под дёрна до левой стойки.
    joist(b,x-83,x-65,y-63,8,41,lumber);
    b.line(x-83,y-62,x-83,y-56,ash[2]);
    pinCord(b,x-65,y-60);
    const at=cord(b,x-58,y-61,x+51,y-60,3);
    pinCord(b,x-58,y-61);pinCord(b,x+51,y-60);
    for(const a of [-52,-41,-30,18,28,38]){
      const u=x+a,v=at(u),r=R.pick([pearl,moss,madder]);
      for(let i=-3;i<=3;i++){
        b.line(u,v,u+i,v+10+R.int(0,6),moss[R.int(2,4)]);
        b.rect(u+i,v+11+R.int(0,3),2,3,r[R.int(2,5)]);
      }
      b.rect(u-2,v+3,5,2,ash[6]);b.rect(u-1,v,3,3,ash[2]);
      b.set(u,v+1,brass[4]);
    }
    shelf(b,x-44,y+2,39,23);
    // В тени прилавка — запасные пузырьки, перед ними бортик.
    b.rect(x-59,y-16,31,12,ash[1]);
    for(let i=0;i<4;i++){
      const u=x-58+i*10;
      flask(b,u,y-21,[madder,moss,woad,brass][i]);
      b.rect(u-1,y-35,3,2,ash[5]);
      if(i===3)continue;
      b.rect(u+3,y-14,4,8,woad[2]);
      b.rect(u+2,y-11,6,6,woad[3]);b.rect(u+6,y-10,1,4,woad[4]);
      b.rect(u+3,y-15,4,1,pearl[3]);
    }
    joist(b,x-62,x-25,y-7,4,923,{r:ash,k:-1});
    for(const a of [-61,-27])pinCord(b,x+a,y-18);
    cauldron(b,x+44,y+1,.52,31);
    // Короткая цепь входит в крюк треноги и подхватывает обе дужки.
    for(let i=0;i<3;i++){
      const v=y-51+4*i;
      b.rect(x+43,v,3,5,metal[0]);b.rect(x+44,v+1,1,2,metal[3]);
    }
    for(const s of [-1,1]){
      const path=[x+44,y-40,x+44+11*s,y-37,x+44+s*18,y-27];
      b.path(path,metal[0],3);b.path(path,metal[3]);
      pinCord(b,x+44+s*18,y-27);
    }
    binding(b,x+44,y-55,10);
    b.rect(x+29,y-8,30,4,ash[0]);
    for(const j of [0,6,12,19,23]){
      b.rect(x+31+j,y-7,4,2,ember[j%2?1:2]);b.set(x+32+j,y-7,ember[3]);
    }
    b.ellipse(x+44,y-32,15.8,2.1,hex('#375632'));
    b.ellipse(x+44,y-32,12.6,1.3,hex('#b4c946'));
    beamLamp(b,x,y,beamLamps.helga);

    // Ящик с цветами прибит сбоку к полке, за углом хижины.
    b.rect(x-84,y-13,21,10,ash[2]);
    for(const a of [-83,-78,-73,-68])b.rect(x+a,y-12,4,8,ash[4]);
    joist(b,x-86,x-61,y-14,4,652,lumber);
    for(const a of [-82,-67])b.set(x+a,y-13,metal[0]);
    wildflowers(b,x-74,y-14,12,651,brass);
    joist(b,x-84,x-60,y-5,4,391,{r:ash,k:-1});
    for(const a of [-82,-65])pinCord(b,x+a,y-4);
    return b.canvas();
  }

  // Поднятый на центральном шесте холст. Ширина каждого клина
  // у карниза совпадает с шириной соответствующей полосы бахромы.
  function courtCanopy(b,x,y,w,h,top,n,r,q) {
    const v=y-h;
    for(let i=0;i<=h;i++){
      const a=i/h,d=rn(top+(w-top)*a**1.45);
      for(let j=-d;j<=d;j++){
        const f=(j+d+.5)*n/(2*d+1),k=Math.floor(f),p=f-k;
        const cloth=k%2?r:q;
        const shade=p<.09?1:p<.24?2:p<.53?3:p<.85?4:3;
        const shadeTop=i<5||i>h-3||j<-d*.8?1:0;
        const band=i===h-6||i===h-8;
        b.set(x+j,v+i,Math.abs(j)===d?ash[1]:band?brass[p<.25?2:4]:cloth[shade-shadeTop]);
      }
    }
    joist(b,x-top-2,x+top+3,v-3,5,388,lumber);
    for(const d of [-1,1]){
      const u=x+(w-8)*d;
      b.line(u,y-1,x+d*top,v+1,ash[2],2);
      b.line(u,y-2,x+d*top,v,ash[6]);
      binding(b,u,y-3,7);
    }
  }

  function tailor(b,x,y,at) {
    for(const a of [-46,41]){
      brace(b,x+a,y,x+a/2,y-81,6,a,lumber);
    }
    for(const i of [-57,44]){
      const heel=y+H(at+i)-H(at)+1;
      stanchion(b,x+i,heel,y-84,8,13+i,lumber);
      brace(b,x+i,y-58,x+i-Math.sign(i)*16,y-84,5,i,lumber);
      courtShoe(b,x+i,heel,4);
    }
    courtCanopy(b,x+3,y-84,64,28,40,13,woad,woad);
    braid(b,x-54,y-87,x+60,pearl);
    for(const s of [-1,1]){
      courtBeak(b,x+3+s*37,y-113,s);
      pinCord(b,x+3+s*37,y-114);
    }
    diamond(b,x+3,y-99,12,11,woad[1],pearl[3]);
    diamond(b,x+3,y-99,9,8,woad[2],woad[4]);
    b.line(x-2,y-99,x+8,y-99,pearl[5],2);
    joist(b,x-60,x+68,y-84,5,332,lumber);
    for(const d of [38,67,83])binding(b,x+44,y-d,9);
    for(const s of [-1,1])diamond(b,x+s*54,y-82,5,5,ash[2],brass[4]);
    const v=cord(b,x-53,y-82,x+44,y-84,6);
    for(let u=-47;u<39;u+=10){
      const a=v(x+u),r=(u%4===1)?madder:woad;
      b.poly([x+u-4,a+1,x+u,a+12,x+u+4,a+1],r[4]);
      b.set(x+u,a+5,brass[5]);
    }
    const p=b.canvas(),q=p.getContext('2d');
    q.drawImage(loomArt(),x-66,y-LOOMT);
    const f=new Buf(b.w,b.h);
    binding(f,x-59,y-81,8);
    // Выносная стойка и подкос не заслоняют дужку.
    brace(f,x+44,y-68,x+54,y-81,4,992,lumber);
    pinCord(f,x+44,y-68);
    f.rect(x+57,y-85,3,7,metal[0]);f.set(x+58,y-82,brass[4]);
    f.path([x+58,y-78,x+56,y-75,x+58,y-73,x+60,y-75,x+58,y-78],metal[0]);
    lantern(f,x+58,y-65,true);
    for(const a of [-52,-43,12,26]){
      const r=a===-52?madder:a===-43?pearl:a===12?woad:brass;
      for(let i=0;i<10;i++){
        const d=a+i;
        const h=43+rn(5*Math.sin(d/3));
        f.rect(x+d,y-75,1,h,r[i===0?1:i<3?2:i<6?3:i<8?4:2]);
        f.rect(x+d,y-78+h,1,1,brass[3]);f.rect(x+d,y-75+h,1,1+i%2,r[1]);
        f.rect(x+d,y-70,1,2,r[4]);
        f.rect(x+d,y-49,1,1,brass[4]);
      }
    }
    // Полотна на петлях, оба конца валика в стойках станка.
    joist(f,x-60,x+36,y-80,5,804,lumber);
    for(const a of [-59,31])pinCord(f,x+a,y-78);
    for(const a of [-50,-43,-36,-29,-15,-1,14,20,28,33]){
      f.rect(x+a-1,y-79,3,6,ash[2]);
      f.rect(x+a,y-79,1,6,pearl[3]);f.set(x+a,y-78,pearl[5]);
    }
    /* Неоконченный покров. Основа открыта между вышитым вороном
       и нижней планкой, чтобы было видно, как ходит челнок. */
    const u=x-15,v0=y-72;
    f.rect(u-19,v0,39,33,(a,z)=>{
      const h=z-v0,d=Math.abs(a-u);
      return woad[d===18?1:d===16?4:h===3 || h===30?3:(h%2===0?2:1)];
    });
    for(const s of [-1,1]){
      f.poly([u,v0+14,u+6*s,v0+9,u+14*s,v0+7,u+9*s,v0+17,u+3*s,v0+19,u,v0+26],pearl[3]);
      for(let i=0;i<3;i++)f.line(u+s*(6+i*2),v0+12,u+s*(13+i),v0+10+i*3,pearl[4]);
      f.path([u+s*3,v0+17,u+s*9,v0+14,u+s*12,v0+15],woad[2]);
    }
    f.path([u,v0+20,u,v0+10,u+2,v0+7,u+5,v0+10],brass[4],2);
    f.set(u+2,v0+8,woad[0]);
    braid(f,u-13,v0+27,u+12,brass);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++)f.line(u+s*(6+i),v0+12+i,u+s*(13+i),v0+10+i*2,pearl[i%2?2:4]);
      f.rect(u+17*s,v0+1,1,31,brass[2]);
    }
    /* Полочка челнока опирается на нижнюю перекладину. */
    for(const a of [-34,-11])f.rect(x+a,y-33,3,6,ash[3]);
    f.rect(x-37,y-33,31,2,ash[2]);f.rect(x-37,y-33,31,1,ash[5]);
    for(const a of [-37,-8])f.rect(x+a,y-36,2,4,ash[4]);
    for(const dx of [-54,37]){
      const base=y+H(at+dx)-H(at);
      crateArt(f,x+dx,base+2,30,17,81);
      for(let j=0;j<5;j++){
        const a=x+dx+(j%3)*10-10+(j>2?5:0),c=base-21-(j>2?8:0);
        const r=[pearl,madder,woad,brass,dx<0?moss:pearl][j];
        f.ellipse(a,c,5.1,4.8,r[1]);f.ellipse(a+1,c-1,4,3.8,r[3]);
        f.path([a-3,c-1,a,c-4,a+2,c-4],r[5]);f.path([a-2,c+2,a+3,c-3],r[2]);
      }
    }
    for(const i of [1,-1]){
      const a=x-57+i*6;
      f.line(a,y-20,a+i*4,y-43,pearl[3]);f.ellipse(a+i*4,y-43,1.5,1.5,pearl[5]);
    }
    q.drawImage(f.canvas(),0,0);
    return p;
  }

  const awningPanel=11,awningWidth=11*awningPanel;
  function merchant(b,x,y) {
    /* У Снорри всё в дороге выглядит так же, как в лавке: полосатый
       навес, комод с цветными ящиками и медные весы из двух чаш. */
    for(const i of [-52,52]){
      stanchion(b,x+i,y+3,y-97,9,i,lumber);
      const side=Math.sign(i);
      brace(b,x+i,y-65,x+i-25*side,y-96,7,i,lumber);
      stanchion(b,x+i+8*side,y+3,y-96,4,i+1,{r:ash,k:-1});
      for(const h of [82,41,20])binding(b,x+i+3*side,y-h,15);
      courtShoe(b,x+i+3*side,y+3,7);
    }
    courtCanopy(b,x,y-98,60,37,8,11,madder,pearl);
    stanchion(b,x,y-135,y-156,4,356,lumber);
    b.poly([x+2,y-154,x+15,y-155,x+29,y-151,x+21,y-148,x+27,y-144,x+13,y-146,x+2,y-143],madder[3]);
    b.path([x+2,y-154,x+15,y-155,x+28,y-151],brass[4]);
    diamond(b,x+10,y-150,4,4,madder[1],brass[4]);
    diamond(b,x,y-157,3,5,brass[1],brass[5]);
    // Над фестонами неподвижный брус, обвязка и навершия обеих стоек.
    const half=awningWidth>>1;
    joist(b,x-half-2,x+half+3,y-98,6,735,lumber);
    for(const i of [-52,52]){
      binding(b,x+i,y-98,6);
      diamond(b,x+i,y-101,4,5,brass[1],brass[4]);
    }
    // Полотнище за прилавком висит на отдельной штанге за фестонами.
    // Боковые шторы собраны на завязки, из-под них выступают кисти.
    joist(b,x-53,x+54,y-90,4,392,{r:ash,k:-1});
    b.rect(x-49,y-87,100,80,(a,c)=>{
      const fold=Math.sin(a/5+Math.sin(c/22)*.6);
      return madder[1+rn(fold)-Number(c<y-73&&fold>.4)];
    });
    for(const s of [-1,1]){
      const a=x+s*48;
      for(let j=0;j<64;j++){
        const w=rn(5+21*(1-Math.sin(j/44*Math.PI/2))+(j>44?(j-44)*.42:0));
        for(let i=0;i<w;i++){
          const u=i/w;
          b.set(a-s*i,y-86+j,madder[u<.12?1:u<.45?3:u<.61?2:u<.9?4:1]);
        }
        b.set(a-s*(w-2),y-86+j,brass[j%5?2:4]);
      }
      binding(b,a-2*s,y-44,10);
      pinCord(b,a+3*s,y-42);
    }
    braid(b,x-48,y-15,x+49);
    for(let i=-45;i<48;i+=5)b.rect(x+i,y-8,1,4,brass[3]);
    for(const a of [-42,-13]){
      const u=x+a;
      b.line(u,y-88,u,y-54,ash[0],2);b.line(u,y-88,u,y-54,ash[5]);
      b.rect(u-1,y-64,3,7,brass[1]);b.set(u,y-62,brass[4]);
    }
    wallShield(b,x-13,y-54,8,woad.slice(1),brass.slice(1),71);
    // По другую сторону навеса фонарь уже висит на вьюке.
    b.rect(x+52,y-69,5,2,metal[1]);b.set(x+53,y-69,metal[4]);
    b.path([x+52,y-68,x+54,y-66,x+56,y-68],metal[0]);
    lantern(b,x+54,y-58,true);
    for(let i=0;i<4;i++){
      const u=x-45+i*9;
      b.capsule(u,y-58+Math.sin(i)*7,4-.7*i,u+9,y-56+Math.sin(i+1)*7,3-.7*i,pearl[2]);
      b.line(u,y-60+Math.sin(i)*7,u+9,y-58+Math.sin(i+1)*7,pearl[5]);
    }
    b.rect(x-49,y-63,9,5,brass[2]);b.rect(x-49,y-62,9,2,brass[4]);
    for(const u of [x-42,x-33,x-15]){
      const i=rn((u-x+42)/9),v=y-58+rn(Math.sin(i)*7);
      b.line(u,v-3,u+1,v+2,brass[1],3);b.line(u,v-3,u+1,v+2,brass[3]);b.set(u,v-2,brass[5]);
    }
    const a=x+20;
    b.rect(a-27,y-28,57,29,ash[0]);
    for(const s of [-1,1]){
      const u=a+2+s*28;
      stanchion(b,u,y+1,y-29,5,821+s,{r:ash,k:-1});
      for(const h of [24,5])pinCord(b,u,y-h);
    }
    joist(b,a-33,a+33,y-30,4,38,lumber);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const u=a-24+i*13,v=y-25+j*8;
      const r=[madder,woad,brass,ash][(i+j)%4];
      b.rect(u,v,12,7,r[1]);b.rect(u+1,v,11,6,r[2]);b.rect(u+1,v,10,1,r[3]);
      b.rect(u+4,v+2,4,4,ash[1]);b.rect(u+5,v+2,2,2,brass[4]);b.set(u+6,v+4,brass[2]);
    }
    flask(b,x-9,y-30,woad);
    b.rect(x+39,y-52,3,22,brass[1]);b.rect(x+40,y-52,1,22,brass[3]);
    diamond(b,x+40,y-52,3,3,brass[4],brass[2]);
    b.rect(x+35,y-33,11,3,brass[2]);b.rect(x+36,y-33,9,1,brass[4]);
    return b.canvas();
  }

  function awning() {
    const b=new Buf(awningWidth,31);
    for(let i=0;i<b.w;i++){
      const v=i%awningPanel,r=Math.floor(i/awningPanel)%2?madder:pearl;
      // Крайние фестоны короче, без кистей над дужкой фонаря.
      const end=i<awningPanel||i>=b.w-awningPanel;
      const curve=Math.sin((v+.5)*Math.PI/awningPanel);
      const h=rn(19+curve*(end?3:6));
      b.rect(i,2,1,h,(_,y)=>r[(y<4?5:y<12?4:y<16?3:2)-(v<2?2:v<5?1:0)]);
      b.set(i,13,brass[v<3?2:4]);
      b.set(i,1,ash[1]);b.set(i,h-1,brass[4]);b.set(i,h+2,r[0]);
      if(!end&&v===(awningPanel>>1))b.rect(i,h+2,1,4,brass[4]);
    }
    return b.canvas();
  }

  function runehouse(b,x,y) {
    // Над камнем Гудрун два обломанных рога. Грани вырублены
    // отдельно, чтобы не перекрыть свет вращающихся рун.
    for(const s of [-1,1]){
      const at=a=>a.map((p,i)=>i%2?y-p:x-12+p*s);
      b.poly(at([29,7,50,5,49,77,43,99,29,116,31,96,39,76,37,48]),slate[0]);
      b.poly(at([31,8,47,6,47,77,42,99,30,114,33,96,41,76,39,48]),slate[s<0?4:3]);
      b.path(at([47,42,48,77,42,99,30,114]),slate[6],2);
      b.path(at([40,53,43,76,39,97,32,109]),slate[1],3);
      b.path(at([43,68,43,78,40,89]),mint[2]);
      for(const h of [56,61,72])b.rect(x-12+44*s-6,y-h,13,3,slate[2]);
      // Короткое плечо держит медный обод. Узкий просвет по обеим
      // сторонам камня остаётся открытым, руны проходят перед скобой.
      const u=x-12+37*s;
      b.rect(u-9,y-68,19,9,slate[0]);b.rect(u-8,y-66,17,5,slate[3]);
      b.rect(u-7,y-66,15,1,slate[5]);
      for(const d of [-1,1]){
        const v=x-12+(44+d*5)*s;
        b.rect(v-1,y-71,3,14,brass[1]);b.set(v,y-70,brass[4]);b.set(v,y-58,brass[4]);
      }
      diamond(b,x-12+44*s,y-64,7,10,slate[0],brass[2]);
      diamond(b,x-12+44*s,y-64,5,7,mint[0],mint[2]);
      const a=x-12+s*32;
      rstone(b,a,y+3,23,54+s*10,320+s,{r:slate,rows:0});
      for(let j=0;j<3;j++)rune9(b,a-1,y-35-j*s*7-j*4+10,j*7+1,mint[2]);
      boulderOf(b,a-11*s,y+1,21,13,832+s,{r:slate});
    }
    rstone(b,x-12,y+4,41,95,215,{r:slate,rows:0});
    const a=x-12,c=y-65;
    for(const s of [-1,1]){
      const u=a+31*s;
      for(const [w,h] of [[15,8],[12,13]]){
        joist(b,u-w,u+w+1,y-h,7,78+s+h,{r:slate,k:-2});
        b.line(u-w+1,y-h,u-2,y-h,slate[5]);
      }
      diamond(b,u,y-10,6,6,slate[1],slate[4]);
      diamond(b,u,y-10,3,4,mint[0],mint[2]);
      b.path([a+s*16,y-14,a+s*16,y-27,a+s*22,y-33],slate[1],4);
      b.path([a+s*16,y-14,a+s*16,y-27,a+s*22,y-33],slate[5]);
    }
    b.ellipse(a,c+3,33,33,slate[0]);
    b.ellipse(a,c+3,32,32,(i,j)=>slate[i>a?3:2]);
    b.ellipse(a,c,32,32,slate[0]);
    b.ellipse(a,c,30,30,(u,v)=>v<c-10?brass[3]:u<a?brass[1]:brass[2]);
    b.ellipse(a,c,28,28,slate[2]);b.ellipse(a,c,22,22,slate[5]);
    b.ellipse(a,c,21,21,slate[1]);
    for(let i=0;i<9;i++){
      const t=i*TAU/9;
      const px=rn(29*Math.sin(t+TAU/18)),py=rn(29*Math.cos(t+TAU/18));
      diamond(b,a+px,c+py,3,4,slate[0],brass[4]);
      const dx=rn(25*Math.sin(t)),dy=rn(25*Math.cos(t));
      const u=a+dx,v=c+dy;
      diamond(b,u,v,5,7,slate[0],slate[2]); rune9(b,u-1,v-3,i,mint[2]);
    }
    for(const s of [-1,1]){
      b.path([a+s*13,c-12,a,c+14,a-s*13,c-12,a,c-19,a+s*13,c-12],mint[2]);
      b.path([a,c-18,a+s*6,c-1,a,c+10],mint[3]);
      const u=a+s*41;
      wildflowers(b,u,y+3,6,22+s,woad);
    }
    diamond(b,a,c,6,9,mint[0],mint[3]);
    b.poly([a,c-6,a+3,c,a,c+6],mint[5]);
    return b.canvas();
  }

  // Горн открыт в сторону двора. Клёпаный зонт опирается на стойки
  // по бокам топки, зарево изнутри ложится только на нижние грани.
  function courtHood(b,x,y) {
    const iron=ramp('#171621 #29252a #413536 #604338 #7e5540 #b16a3d #e99d5c');
    for(let i=0;i<48;i++){
      const d=9+rn(17*Math.max(0,(i-15)/32)**.83);
      const v=y-92+i;
      for(let j=-d;j<=d;j++){
        const a=Math.abs(j),k=a>d-2?0:a<d*.45?3:j<0?1:a<d*.72?4:2;
        b.set(x+j,v,iron[k+Number(i>41&&a<d-2)]);
      }
      if(i<15)continue;
      for(const s of [-1,1]){
        const u=x+s*rn(d*.56);
        b.rect(u-1,v,3,1,iron[0]);b.set(u+1,v,iron[4]);
        if(i%8===5)b.set(u,v,iron[6]);
      }
    }
    for(const [h,w] of [[88,11],[80,11],[48,28]]){
      const v=y-h;
      b.rect(x-w,v,2*w+1,5,metal[0]);
      b.rect(x-w+1,v+1,2*w-1,2,metal[2]);
      b.line(x-w+1,v+1,x+w-1,v+1,metal[3]);
      for(let j=-w+3;j<w;j+=8)b.set(x+j,v+2,brass[4]);
    }
    for(const s of [-1,1]){
      const u=x+s*24;
      b.rect(u-2,y-44,5,18,iron[0]);b.rect(u-s,y-43,1,14,iron[5]);
      for(const h of [44,32])b.rect(u-3,y-h,7,3,metal[1]);
      b.path([u,y-34,u-8*s,y-43,x,y-43],iron[1],3);
      b.path([u-s,y-33,u-8*s,y-42,x,y-42],ember[2]);
      b.line(x,y-42,x+8*s,y-42,ember[3]);
    }
    // Медная бляха сидит в отбортовке, поверх двух половин вытяжки.
    diamond(b,x,y-64,11,13,iron[0],brass[2]);
    diamond(b,x,y-64,9,11,iron[1]);
    hammerSign(b,x,y-65,1,brass);
    // В тени плиты — зольник с решёткой и две скобы, стягивающие кладку.
    b.rect(x-31,y-25,62,3,iron[1]);
    b.rect(x-31,y-26,62,1,iron[5]);
    for(const j of [-23,21]){
      b.rect(x+j,y-26,4,9,metal[1]);
      b.rect(x+j,y-26,3,1,metal[3]);b.set(x+j+1,y-20,brass[3]);
    }
    b.rect(x-12,y-17,25,15,iron[1]);b.rect(x-10,y-15,21,13,iron[0]);
    for(let i=-9;i<=9;i++)b.rect(x+i,y-7-rn(Math.cos(i*1.6)),1,4,ember[1]);
    for(let i=-8;i<=8;i+=4){
      b.rect(x+i-1,y-15,2,12,metal[1]);b.set(x+i,y-6,ember[2]);
    }
    joist(b,x-13,x+14,y-18,3,331,{r:metal,k:-2});
    joist(b,x-14,x+15,y-4,5,314,{r:slate,k:-2});
  }

  function forge(b,x,y,at) {
    const R=rng(228);
    // Оба башмака идут по уклону двора. Низ стойки заканчивается
    // в камне даже там, где дорога от кузницы поднимается к звоннице.
    const heel=dx=>y+H(at+dx)-H(at)+1;
    stanchion(b,x-50,heel(-50),y-92,8,701,lumber);
    stanchion(b,x+74,heel(74),y-82,8,278,lumber);
    for(const a of [-50,74]){
      const u=x+a;
      brace(b,u,y-45,u-Math.sign(a)*14,y-61,5,58+a,{r:ash,k:-1});
      pinCord(b,u,y-46);
    }
    for(let j=0;j<4;j++)joist(b,x-67,x+79,y-92+j*6,7,532+j,lumber);
    braid(b,x-56,y-85,x+65);
    // Вытяжка выходит через пониженный правый скат. Конец
    // прогона подхватывает консоль звонаря, не доходит до колоколов.
    const ridge=x-16;
    for(const s of [-1,1]){
      const end=x+(s<0?-70:76);
      for(let i=0;i<=Math.abs(end-ridge);i++){
        const dx=ridge+i*s,dist=i/Math.abs(end-ridge);
        const h=rn(30*(1-dist));
        b.rect(dx,y-92-h,1,h+1,ash[(i%7===0?1:i%7===6?4:3)]);
        const start=y-98-h;
        for(let j=0;j<13;j++){
          const seam=(i+Math.floor(j/7)*4)%9;
          b.set(dx,start+j,slate[j===0?6:j===1?5:j===6||seam===0?1:j===7?2:seam===1?4:3]);
        }
      }
      brace(b,ridge,y-120,end,y-90,5,405+s,lumber);
      brace(b,ridge+s*4,y-118,ridge+s*24,y-92,5,435+s,lumber);
      joist(b,end-4,end+5,y-94,5,610+s,lumber);
      binding(b,end,y-94,7);
      const post=s<0?-50:74;
      courtShoe(b,x+post,heel(post),4);
    }
    joist(b,ridge-8,ridge+9,y-131,6,399,{r:slate});
    b.rect(ridge-8,y-112,18,18,ash[0]);hammerSign(b,ridge,y-104,1,brass);
    for(const s of [-1,1])b.line(ridge+5*s,y-110,ridge+5*s,y-96,ash[4]);
    for(let j=0;j<3;j++){
      const v=y-98-j*6;
      joist(b,x+26,x+47,v,6,489+j,{r:slate,k:-1});
      b.rect(x+31+7*(j%2),v,1,6,slate[1]);
    }
    joist(b,x+23,x+50,y-116,5,887,{r:slate});
    b.rect(x+26,y-117,21,2,slate[0]);
    // Планка под инструмент прилегает к нижнему венцу и прибита к обеим стойкам.
    joist(b,x-54,x+78,y-67,7,673,lumber);
    for(const a of [-50,74])pinCord(b,x+a,y-64);
    // Молотки лежат бойками на парных штырях. Клещи и крюк висят
    // левее имени Альвиса, над замахом остаётся просвет.
    for(const [a,w,h] of [[-42,4,42],[-25,3,54]]){
      const u=x+a;
      b.line(u,y-61,u+1,y-h,ash[1],3);
      b.line(u,y-61,u+1,y-h,ash[5]);
      b.rect(u-w,y-65,2*w+1,5,metal[1]);
      b.rect(u-w,y-65,2*w+1,3,metal[2]);b.rect(u-w,y-65,2*w+1,1,metal[4]);
      for(const s of [-1,1]){
        const v=u+s*(w-1);
        b.rect(v-1,y-60,3,2,metal[0]);b.set(v,y-60,metal[4]);
      }
    }
    const t=x-33,k=x-19;
    for(const d of [-1,1]){
      const arm=[t,y-62,t+2*d,y-59,t+2*d,y-56,t-3*d,y-49];
      b.path(arm,metal[1],2);b.path(arm,metal[d<0?3:4]);
    }
    b.set(t,y-53,brass[4]);
    b.path([k,y-62,k-1,y-55,k+1,y-52,k+2,y-55],metal[1],2);
    b.line(k,y-61,k-1,y-55,metal[3]);b.set(k+1,y-52,metal[4]);
    for(const u of [t,k])pinCord(b,u,y-63);
    smithy(b,x+36,y+3,932);
    for(const dy of [-99,-94])joist(b,x+24,x+48,y+dy,4,43,{r:slate});
    courtHood(b,x+36,y);
    beamLamp(b,x,y,beamLamps.alvis);
    // Короткие мехи становятся у правой стойки, рядом со звонарём.
    const bellows=new Buf(50,27);
    bellowsArt(bellows,9,18,.36);
    b.blitRot(bellows,x+56,y-28,9,18,0,.54,.9);
    // Рог смотрит от хозяина. Удар приходится на ровное лицо наковальни.
    const iron=new Buf(49,34);anvilOn(iron,24,30);
    // Светло-серая сталь терялась на фоне озера. Выводим тёмный силуэт
    // рога и двустороннюю фаску под раскалённой полосой.
    iron.outline(ash[0]);
    b.blit(iron,x-23-24,y-28,true);
    b.line(x-37,y-26,x-11,y-26,metal[4]);
    b.line(x-36,y-24,x-12,y-24,metal[1],2);
    b.line(x-34,y-26,x-19,y-26,ember[2]);
    b.line(x-44,y-24,x-36,y-24,metal[0]);
    b.line(x-43,y-25,x-36,y-25,metal[3]);
    for(const a of [-31,-16]){
      b.rect(x+a-1,y-11,3,3,metal[0]);
      b.set(x+a,y-11,metal[4]);
    }
    /* Заготовка на роге, окалина на полу, несколько клинков в кадке. */
    b.rect(x-37,y-28,21,2,ember[3]); b.rect(x-29,y-28,12,1,ember[5]);
    /* Щипцы охватывают короткий конец полосы. Вторая рука держит
       обе рукояти ниже шарнира и не попадает под боёк. */
    for(const d of [-1,1]){
      const u=x-16, v=y+(d<0?-29:-26);
      b.rect(x-18,v,3,1,metal[5]);
      b.line(u,v,x-12+2*d,y-15,metal[0],3);
      b.line(u,v,x-12+2*d,y-15,metal[d<0?5:3]);
    }
    b.rect(x-16,y-24,2,2,brass[4]);
    for(let i=0;i<32;i++){
      const dx=R.int(-38,53);
      b.rect(x+dx,y+H(at+dx)-H(at)-1,2,1,metal[R.int(0,3)]);
    }
    // Мехи шарнирно закреплены на короткой полке, клинки не пронзают кожу.
    joist(b,x+60,x+79,y-23,4,354,lumber);
    pinCord(b,x+74,y-21);
    b.rect(x+58,y-14,21,18,ash[0]);
    boards(b,x+59,x+78,y+3,y-13,961,{r:ash,w:5,k:-1});
    for(let i=0;i<3;i++){
      const a=x+65+i*4;
      b.line(a,y-12,a+9-i*8,y-19,metal[1],4);
      b.line(a+1,y-12,a+9-i*8,y-19,metal[4]);
    }
    binding(b,x+68,y-7,21);
    joist(b,x+57,x+80,y-14,4,732,lumber);
    return b.canvas();
  }

  function burial(b,x,y) {
    const violet=ramp('#211523 #341f3a #53324f #805073 #b481a4 #e6bed5');
    for(const [a,d] of [[0,30],[43,46]])headstone(b,x+a,y+3,25,d,318+a);
    swordGrave(b,x+60,y,13);
    // Каменный киот без створок. Доспех остаётся перед стойками,
    // на полке за правой стойкой по-прежнему видны три свечи.
    for(const s of [-1,1]){
      const a=x-19+s*29;
      stanchion(b,a,y+2,y-80,7,488+s,{r:ash,k:-1});
      brace(b,a,y-55,a-17*s,y-78,5,513+s,{r:ash,k:-1});
      courtShoe(b,a,y+1,4);
      brace(b,a+s*4,y-81,x-21,y-103,10,277+s,{r:slate});
      b.line(a+s*4,y-86,x-21,y-108,slate[6]);
      b.line(a+s*4,y-79,x-21,y-101,violet[3],2);
      binding(b,a,y-49,7);
    }
    // Каменная кровля лежит на поперечине. Между задними
    // досками и крестовиной доспеха — тёмная ниша.
    b.poly([x-51,y-81,x-21,y-102,x+13,y-81],slate[1]);
    for(let i=-2;i<=2;i++){
      const u=x-21+i*7;
      b.rect(u-2,y-97+5*Math.abs(i),5,16-5*Math.abs(i),slate[2]);
    }
    joist(b,x-54,x+18,y-82,7,334,lumber);
    for(const s of [-1,1]){
      const a=x-19+29*s;
      pinCord(b,a,y-55);pinCord(b,a,y-79);
      joist(b,a-6,a+7,y-75,4,a,{r:ash,k:-1});
    }
    b.line(x-21,y-104,x-21,y-80,ash[2],6);
    diamond(b,x-21,y-97,8,12,slate[1],slate[4]);
    diamond(b,x-21,y-97,5,8,violet[1],violet[4]);
    /* Пустой доспех на дубовой крестовине. */
    const c=x-26;
    boards(b,c-18,c+24,y+1,y-73,830,{r:ash,k:-3});
    joist(b,c-19,c+25,y-74,4,808,{r:ash,k:-2});
    stanchion(b,c,y+2,y-81,6,107,lumber);
    joist(b,c-25,c+26,y-54,5,327,lumber);
    standard(b,c,y-56,51,violet);
    for(let i=-14;i<=14;i++){
      const u=Math.abs(i);
      for(let j=0;j<31-u*.55;j++){
        const a=Math.abs(i+((j>>1)&1)),k=u>10?1:u<4?3:2;
        b.set(c+i,y-52+j,metal[k+((a%4===0 && j%2===0)?1:j%2===1?-1:0)]);
      }
    }
    for(const s of [-1,1]){
      const a=c+14*s;
      b.ellipse(a,y-49,7,5,metal[2]);b.line(a-4,y-53,a+4,y-53,metal[4]);
      b.rect(a-5,y-46,11,2,brass[3]);
    }
    b.ellipse(c,y-62,12,10,metal[1]);
    b.ellipse(c+1,y-63,10,9,metal[3]);
    b.rect(c-11,y-64,23,9,metal[1]);
    b.rect(c-13,y-65,26,3,brass[3]);
    b.rect(c-10,y-61,20,3,metal[0]);
    b.rect(c-1,y-71,3,17,brass[4]);b.rect(c,y-70,1,11,brass[5]);
    for(const s of [-1,1]){
      b.path([c+s*2,y-71,c+s*7,y-68,c+s*9,y-65],metal[s<0?2:4],2);
      b.set(c+s*9,y-64,brass[5]);
      b.path([c+s*11,y-62,c+s*10,y-56,c+s*5,y-53,c+s*4,y-56],metal[0],3);
      b.path([c+s*10,y-62,c+s*9,y-56,c+s*5,y-54,c+s*5,y-56],metal[s<0?2:4],2);
      b.path([c+s*15,y-53,c+s*18,y-50,c+s*18,y-47],metal[4]);
      b.line(c+s*7,y-51,c+s,y-45,brass[2],2);
    }
    diamond(b,c,y-45,4,5,brass[1],brass[4]);b.set(c,y-45,violet[1]);
    // Щит висит на ремне, продетом под наплечник.
    b.path([c-17,y-44,c-18,y-37,c-14,y-28],ash[3],3);
    b.path([c-17,y-44,c-17,y-37,c-13,y-28],ash[5]);
    b.rect(c-19,y-40,4,2,brass[3]);
    wallShield(b,c-11,y-20,12,violet.slice(2),metal.slice(2),741);
    spade(b,x+17,y,-11);
    const u=x+43;
    b.path([u-9,y-29,u-5,y-38,u+5,y-38,u+10,y-29],slate[2],2);
    b.path([u-8,y-29,u-5,y-36,u+5,y-36,u+8,y-29],pearl[3]);
    b.line(u,y-32,u,y-18,slate[2],3);
    b.path([u-5,y-29,u,y-24,u+5,y-29],slate[2],2);
    b.line(u+1,y-32,u+1,y-18,pearl[3]);
    joist(b,u-14,u+16,y-7,8,521,{r:slate,k:-2});
    for(const a of [-64,-16,31,66])wildflowers(b,x+a,y,8,318+a,violet);
    for(const a of [-46,39,51]){
      const u=x+a, h=a===51?9:15;
      b.rect(u-2,y-h,5,h,pearl[3]);b.rect(u+1,y-h,2,h,pearl[5]);
      b.rect(u,y-h-2,1,3,ash[1]);
    }
    return b.canvas();
  }

  function hall(b,x,y) {
    const R=rng(1285);
    boards(b,x-68,x+68,y+4,y-62,413,{r:ash,k:-1});
    b.rect(x-16,y-53,32,55,ash[1]);
    boards(b,x-14,x+15,y+4,y-51,723,{r:ash,k:-2});
    joist(b,x-21,x+22,y-54,5,723,{r:ash,k:-1});
    b.rect(x-1,y-49,2,51,ash[0]);
    for(const s of [-1,1]){
      stanchion(b,x+18*s,y+1,y-50,5,914+s,{r:ash,k:-1});
      for(const h of [13,44]){
        const u=x+17*s;
        b.line(u,y-h,x+7*s,y-h,metal[0],3);
        b.line(u,y-h-1,x+7*s,y-h-1,metal[2]);
        pinCord(b,u,y-h);b.set(x+8*s,y-h,brass[3]);
      }
      const u=x+5*s;
      b.ellipse(u,y-32,3,4,ash[0]);b.ellipse(u,y-32,2,3,brass[3]);
      b.ellipse(u,y-32,1,2,ash[1]);b.set(u,y-35,brass[4]);
      const a=x+s*64;
      stanchion(b,a,y+4,y-73,10,a,lumber);
      binding(b,a,y-17,11);
      pane(b,x+s*36,y-28,22,22);
      brace(b,a,y-36,a-s*24,y-62,5,a,lumber);
      pinCord(b,a,y-36);
      joist(b,x+36*s-17,x+36*s+18,y-8,7,613+s,{r:ash,k:-2});
      for(const d of [-1,1])pinCord(b,x+36*s+d*13,y-5);
    }
    /* Высокое щипцовое завершение с фигурными коньками. */
    b.poly([x-77,y-57,x,y-115,x+77,y-57],ash[1]);
    for(let h=62;h<110;h+=6){
      const w=rn((115-h)*1.24);
      joist(b,x-w,x+w,y-h,6,h,{r:ash,k:-1});
    }
    for(let i=0;i<20;i++){
      const a=x+R.int(-32,32),h=R.int(65,84);
      b.rect(a,y-h,5,1,ash[2]);
    }
    for(const s of [-1,1]){
      brace(b,x+s*78,y-58,x-11*s,y-125,9,235+s,lumber);
      brace(b,x+s*67,y-57,x-4*s,y-111,4,718+s,lumber);
      const a=x+s*65;
      b.path([a,y-70,a+s*8,y-71,a+s*16,y-84,a+s*13,y-88,a+s*10,y-84],ash[2],6);
      b.path([a,y-71,a+s*8,y-72,a+s*16,y-84,a+s*13,y-88,a+s*10,y-84],ash[6],2);
      diamond(b,x+s*12,y-126,4,6,ash[1],brass[3]);
      b.line(x+s*3,y-100,x+s*3,y-84,metal[2]);
    }
    // Корчма выше мастерских. За резными досками видны
    // второй скат из красного тёса и два боковых слуховых окна.
    for(const s of [-1,1]){
      const u=x+s*64;
      courtShoe(b,u,y+1,6);
      brace(b,x+s*81,y-67,x,y-128,9,809+s,{r:ash,k:-1});
      b.line(x+s*81,y-70,x,y-131,madder[4],3);
      b.line(x+s*81,y-73,x,y-134,ash[6]);
      for(let i=1;i<10;i++){
        const a=x+s*i*8,v=y-132+i*6;
        b.line(a,v,a-2*s,v+4,ash[2]);
      }
      courtBeak(b,x,y-130,s);
      joist(b,u-10,u+11,y-59,6,342+s,lumber);
      pane(b,x+s*34,y-71,10,10);
      b.line(x+s*42,y-69,x+s*33,y-86,ash[4],3);
    }
    diamond(b,x,y-128,5,6,ash[0],brass[3]);
    joist(b,x-79,x+80,y-65,9,461,lumber);braid(b,x-71,y-61,x+72);
    for(const a of [-63,-33,0,33,63])diamond(b,x+a,y-61,4,5,ash[1],brass[4]);
    // Цепи вывески выходят из двух проушин на поперечине.
    joist(b,x-19,x+20,y-106,5,716,{r:ash,k:-1});
    for(const s of [-1,1])pinCord(b,x+14*s,y-104);
    const p=b.canvas(),ctx=p.getContext('2d');
    ctx.drawImage(tavSign(),x-23,y-103);
    for(const d of [-1,1])ctx.drawImage(stoolArt(d),x+d*32-12,y-13);
    b=new Buf(b.w,b.h);
    diceTable(b,x,y);
    for(const s of [-1,1]){
      const u=x+46*s;
      b.rect(u-5*s-1,y-33,3,5,ash[1]);b.rect(u-5*s,y-32,1,3,brass[3]);
      b.rect(u-3,y-34,7,7,ash[1]);b.rect(u-2,y-33,5,6,brass[3]);
      b.rect(u+s,y-33,1,6,brass[4]);b.rect(u-3,y-35,7,2,pearl[5]);
      b.rect(u-2,y-36,4,1,pearl[4]);
    }
    ctx.drawImage(b.canvas(),0,0);
    return p;
  }

  function patchwork(b,x,y) {
    const r=ramp('#251621 #43272b #663734 #94513d #ae7456 #cf9a65');
    /* Разноцветная крыша с заплатами, шнурки над входом. */
    for(const s of [-1,1]){
      brace(b,x+s*59,y+2,x-7*s,y-75,4,s,lumber);
      const a=x+s*73;
      b.line(a,y+3,a-2*s,y-6,ash[2],3);
      b.line(a+s,y+3,a-s,y-6,ash[5]);
      b.rect(a-2,y-3,4,2,ash[6]);
    }
    b.poly([x-59,y+2,x,y-66,x+59,y+2],ash[1]);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const h=i*16, c=s<0?[r,ash,woad,ash][i]:[woad,r,ash,r][i];
        const w=z=>x+s*(58-z*.86), u=z=>x+s*(30-z*.43);
        b.poly([w(h),y-h,w(h+16),y-h-16,u(h+16),y-h-16,u(h),y-h],c[3]);
        b.line(w(h),y-h,w(h+16),y-h-16,c[5]);
        b.line(w(h),y-h,u(h),y-h,c[1]);
        for(let j=0;j<=4;j++){
          const a=lerp(w(h),u(h),j/5);
          b.line(a,y-h-1,a+s,y-h+1,pearl[2]);
        }
      }
    }
    // Распахнутые полы изнутри выцвели. Край схвачен тесьмой
    // на растяжке, у входа остаётся тёмный силуэт пустого шатра.
    for(const s of [-1,1]){
      const cloth=s<0?r:woad;
      for(let h=0;h<64;h++){
        const z=h/64,a=rn(32*(1-z)),d=rn((17+7*Math.sin(z*Math.PI))*(1-z));
        for(let i=d;i<=a;i++){
          const t=(i-d)/(a-d||1);
          b.set(x+s*i,y-h,cloth[t<.16?1:t<.4?3:t<.65?2:1]);
        }
        b.set(x+s*d,y-h,ash[5]);
        if(h%7<3)b.set(x+s*(d+1),y-h,pearl[3]);
      }
      b.path([x+s*29,y-9,x+s*17,y-15,x+s*27,y-17],ash[1],3);
      b.line(x+s*29,y-10,x+s*17,y-16,brass[3]);
      pinCord(b,x+s*18,y-15);
    }
    joist(b,x-24,x+25,y-3,5,159,{r:ash,k:-2});
    // Второй полог откинут над входом. Его край повторяет шов
    // старой палатки, растяжки и подвески идут поверх обеих тканей.
    for(const s of [-1,1]){
      brace(b,x+s*61,y+2,x+s*55,y-40,4,530+s,lumber);
      brace(b,x+s*56,y-38,x,y-85,5,543+s,lumber);
      b.poly([x,y-84,x+s*57,y-38,x+s*36,y-44,x+s*14,y-57,x,y-65],s<0?r[3]:woad[2]);
      b.path([x,y-84,x+s*57,y-38,x+s*36,y-44,x+s*14,y-57,x,y-65],ash[1],2);
      b.line(x,y-83,x+s*56,y-37,pearl[3]);
      const cloth=s<0?r:woad;
      for(let i=1;i<6;i++){
        const u=x+s*i*8,v=y-82+i*7,t=x+s*i*7,z=y-66+i*4;
        b.line(u,v,t,z,ash[2]);b.line(u+s,v,t+s,z-1,cloth[4]);
      }
      b.path([x,y-67,x+s*14,y-59,x+s*36,y-46,x+s*52,y-41],brass[3]);
      for(const a of [23,45]){
        const u=x+a*s,v=y-(a===23?53:43);
        b.line(u,v-2,u,v+3,ash[1]);
        b.rect(u-1,v+2,3,4,cloth[2]);b.line(u,v+2,u,v+6,brass[4]);
      }
      binding(b,x+s*56,y-40,6);
      b.line(x+s*56,y-38,x+s*73,y-5,ash[1],2);
      b.line(x+s*56,y-39,x+s*73,y-6,ash[5]);
      brace(b,x+s*60,y-15,x+s*46,y-32,3,137+s,lumber);
      // Конец подкоса входит в ту же жердь под внешней тканью.
      brace(b,x+s*46,y-32,x+s*55,y-39,4,187+s,{r:ash,k:-1});
      pinCord(b,x+s*60,y-15);
    }
    courtBeak(b,x,y-84,1);
    diamond(b,x,y-84,4,6,ash[0],brass[3]);
    // Подвески висят на правой растяжке, в стороне от броска монеты.
    // Шнур продет во внешний конец скобы, закреплённой на стропиле.
    cord(b,x-73,y,x-14,y-56,1.5);
    const guy=cord(b,x+14,y-56,x+73,y,1.5);
    for(const u of [x+30,x+37]){
      const v=guy(u);
      b.line(u,v,u,v+3,ash[1]);b.set(u,v,brass[4]);
      diamond(b,u,v+5,3,4,ash[1],brass[4]);
      b.set(u-1,v+4,pearl[5]);
    }
    b.poly([x-43,y-8,x-35,y-23,x-28,y-23,x-35,y-8],woad[3]);
    b.path([x-43,y-8,x-35,y-23,x-28,y-23,x-35,y-8,x-43,y-8],brass[1]);
    for(let i=0;i<5;i++)b.line(x-43+i*2,y-9-i*3,x-39+i*2,y-8-i*3,pearl[3]);
    binding(b,x,y-68,7);
    for(const s of [-1,1]){
      binding(b,x+s*72,y-5,4);
      b.line(x+s*10,y-56,x+s*14,y-56,metal[1]);
      b.line(x+s*10,y-57,x+s*13,y-57,metal[3]);
      pinCord(b,x+s*10,y-56);
    }
    // Короткая кованая скоба доходит до стропила под пологом.
    b.line(x-36,y-37,x-31,y-32,metal[1]);
    b.rect(x-36,y-37,9,2,metal[1]);b.rect(x-36,y-37,8,1,metal[3]);
    pinCord(b,x-28,y-37);
    b.rect(x-36,y-36,1,5,metal[1]);
    b.path([x-36,y-33,x-38,y-30,x-36,y-28,x-34,y-30,x-36,y-33],metal[0]);
    b.rect(x-36,y-31,1,3,metal[1]);
    lantern(b,x-36,y-21,true);

    // Сундук проходит три состояния, пока Лейв торгуется с рыцарем.
    return b.canvas();
  }

  function roost(b,x,y,at) {
    const r=ramp('#131419 #251d20 #412f29 #604431 #815f43');
    const limbs=[
      [[8,-6,16],[11,22,12],[-4,53,8],[6,79,6],[9,115,3],[25,137,2],[27,151,1]],
      [[5,34,9],[26,55,6],[39,79,5],[60,87,2],[67,100,1]],
      [[32,66,4],[32,86,3],[23,105,1]],
      [[-4,53,7],[-25,67,6],[-34,99,4],[-53,114,2],[-57,132,1]],
      [[-25,67,5],[-53,66,3],[-72,78,1]],
      [[6,79,5],[-6,103,3],[-24,116,2],[-27,131,1]],
      [[9,117,3],[0,135,2],[6,148,1]],
      [[-34,86,3],[-48,81,1],[-61,85,1]]
    ];
    timber(b,limbs.map(L=>bough(L).map(([a,h,w])=>[x+a,y-h,w])),r,709);
    for(const s of [-1,1])rootOf(b,x+s*7,y+3,s,60,21,131+s,r);
    // На концах сухих ветвей пряжки, нитки бус и дары. Укорачиваем
    // две цепочки над развилками, чтобы груз не врастал в дерево.
    for(const [a,h,v] of [[-54,66,19],[-40,82,9],[23,135,21],[47,83,22],[56,85,13],[-14,110,24],[-44,109,13]]){
      const u=x+a,c=y-h;
      b.line(u,c-2,u,c+v,metal[0]);
      for(let i=1;i<v-3;i+=4){
        b.rect(u-1,c+i,3,2,brass[1]);b.set(u+1,c+i,brass[3]);
      }
      b.path([u-2,c-2,u,c+2,u+2,c-2],ash[5]);
      diamond(b,u,c+v,4,6,metal[0],brass[3]);
      diamond(b,u,c+v,2,4,a%2?mint[2]:brass[4]);
      b.set(u-1,c+v-1,metal[6]);
    }
    for(const [a,h,w] of [[-28,74,4],[4,88,5],[31,60,3]]){
      const u=x+a,v=y-h;
      b.ellipse(u,v,w,w+2,r[3]);b.ellipse(u,v,w-1,w,r[1]);
      b.line(u+1,v+2,u+1,v-2,r[4]);
    }
    for(const s of [-1,1]){
      brace(b,x+6,y-23,x+s*31,y-42,6,343+s,lumber);
      const heel=y+H(at+29*s)-H(at)+1;
      stanchion(b,x+s*29,heel,y-39,6,387+s,lumber);
      binding(b,x+s*29,y-32,8);
      courtShoe(b,x+s*29,heel,4);
      courtBeak(b,x+s*25,y-38,s);
    }
    joist(b,x-34,x+35,y-41,7,423,lumber);braid(b,x-28,y-38,x+28);
    for(const s of [-1,1]){
      pinCord(b,x+29*s,y-38);
      brace(b,x+29*s,y-17,x+13*s,y-36,4,438+s,{r:ash,k:-1});
    }
    // Под гнездом — кожаная перевязь с пряжкой.
    b.path([x-24,y-36,x,y-17,x+24,y-36],ash[0],4);
    b.path([x-24,y-36,x,y-17,x+24,y-36],ash[5],2);
    diamond(b,x,y-17,7,9,brass[1],brass[3]);
    diamond(b,x,y-17,5,7,woad[0],woad[3]);
    b.set(x-1,y-20,mint[4]);
    bigNest(b,x,y-46,63,431);
    const R=rng(68);
    for(let i=0;i<60;i++){
      const dx=R.int(-24,20),h=R.int(43,51)-rn(Math.abs(dx)*.24);
      b.rect(x+dx,y-h,3,2,brass[2]);b.rect(x+dx,y-h,3,1,brass[R.int(3,5)]);
    }
    for(const a of [-23,-10,11,23])diamond(b,x+a,y-44,3,4,mint[1],mint[4]);

    // Приношения на полке за щитом, монеты сложены стопками.
    stanchion(b,x-39,y+3,y-24,6,433,lumber);
    brace(b,x-39,y-12,x-49,y-24,4,434,lumber);
    joist(b,x-51,x-27,y-25,5,435,lumber);
    binding(b,x-39,y-19,7);
    for(let i=0;i<4;i++){
      const u=x-49+5*i;
      for(let j=0,n=R.int(1,3);j<n;j++){
        const v=y-27-2*j;
        b.rect(u,v,5,2,brass[2]);b.rect(u,v,5,1,brass[4]);
        b.set(u+1,v,brass[5]);
      }
    }
    wallShield(b,x-25,y-11,13,woad.slice(2),brass.slice(1),56);

    return b.canvas();
  }


  /* До спасения людей подворья пусты. На причале лежит якорь,
     ремесленные станки разобраны, от корчмы остался один угол. */
  function untended(id) {
    const b=new Buf(176,90),x=88,y=84;
    const broken=(u,h)=>{
      stanchion(b,u,y+4,y-h,10,u,{r:ash,k:-1});
      for(let i=0;i<5;i++){
        const d=1+rn(hash2(u,i,5)*9);
        b.rect(u+i*2-5,y-h-d,2,d,ash[i%2?4:3]);
      }
    };
    switch(id){
      case 'ferrier': {
        stanchion(b,x-18,y,y-45,9,510,lumber);binding(b,x-18,y-38,10);
        for(let i=0;i<5;i++){
          b.ellipse(x-19,y-27+i,11,7,ash[2]);b.ellipse(x-19,y-27+i,9,5,ash[5]);
        }
        b.ellipse(x-19,y-22,5,3,ash[2]);
        const at=cord(b,x-17,y-34,x+39,y-23,13);
        stanchion(b,x+39,y,y-28,7,511,lumber);binding(b,x+39,y-24,8);
        for(let u=x-11;u<x+39;u+=10){
          b.rect(u,at(u)+1,1,7,ash[3]);b.ellipse(u,at(u)+6,2,4,pearl[2]);
        }
        cord(b,x-18,y-38,x+10,y-34,3);
        b.ellipse(x+10,y-34,4,4,metal[1]);
        b.ellipse(x+10,y-34,2,2,metal[3]);
        b.line(x+10,y-31,x+5,y-3,metal[2],4);
        b.line(x+11,y-31,x+6,y-3,metal[4]);
        b.path([x-7,y-14,x-3,y-6,x+6,y-3,x+15,y-4,x+21,y-10],metal[1],4);
        b.path([x-7,y-14,x-2,y-7,x+6,y-4,x+15,y-5,x+21,y-10],metal[3],2);
        b.line(x+2,y-27,x+17,y-24,metal[1],3);b.line(x+2,y-28,x+17,y-25,metal[3]);
        break;
      }
      case 'helga':
        broken(x-36,37);
        brace(b,x-36,y-27,x+35,y,7,782,lumber);
        for(let n=0;n<3;n++){
          const a=x-24+n*21;
          urnArt(b,a,y+2,18,n===0?19:13,23+n);
          if(n===0)wildflowers(b,a,y-17,9,871,pearl);
          else fernArt(b,a,y-11,13+n*3,34+n,{r:moss});
        }
        vine(b,x-37,y-42,30,561);thicket(b,x+36,y+1,36,14,331,{r:moss});
        break;
      case 'una': {
        const a=x-46,u=x+43;
        for(const m of [a,u]){
          stanchion(b,m,y+3,y-56,5,m,lumber);
          binding(b,m,y-51,6);
        }
        const at=cord(b,a,y-48,u,y-48,9);
        for(let i=0;i<4;i++){
          const r=[pearl,woad,madder,pearl][i];
          for(let j=0;j<13;j++){
            const t=a+9+18*i+j,c=at(t);
            const h=12+rn(4*Math.sin(i)+5*hash2(j>>2,i,3));
            b.rect(t,c,1,h,r[1+rn(1+Math.sin(j*.7))]);
            b.set(t,c+h-2,r[4]);
            if(j===1 || j===11)b.rect(t,c-2,1,5,ash[6]);
          }
        }
        barrelArt(b,x-31,y+4,20,19,494);
        fernArt(b,x+37,y+1,19,54,{r:moss});
        break;
      }
      case 'snorri':
        wagon(b,x-64,y+2);
        b.poly([x-54,y-36,x-44,y-48,x-21,y-42,x-12,y-35,x-5,y-19,x-40,y-19],madder[1]);
        b.path([x-54,y-36,x-44,y-48,x-21,y-42,x-12,y-35,x-5,y-19],madder[3],2);
        b.line(x-22,y-42,x-16,y-20,pearl[2],4);
        b.line(x-42,y-43,x-34,y-19,pearl[1],5);
        b.line(x-59,y-24,x-5,y-22,ash[6]);binding(b,x-10,y-25,10);
        thicket(b,x+39,y+1,37,17,444,{r:moss});
        break;
      case 'gudrun':
        rstone(b,x-7,y+16,31,55,518,{r:slate,rows:1});
        for(const s of [-1,1])boulderOf(b,x+s*22,y+3,35,21,s+380,{r:slate,moss:.8});
        fernArt(b,x-24,y+1,24,201,{r:moss});
        break;
      case 'alvis':
        broken(x+34,39);
        ashlar(b,x-18,x+24,y+5,()=>y-20,48,{r:slate,row:8,w:14});
        brace(b,x-32,y-1,x+45,y-34,7,617,{r:ash,k:-2});
        wheelArt(b,x-30,y-7,13,{dark:1});
        vine(b,x+34,y-39,24,183);
        thicket(b,x+13,y+1,48,13,821,{r:moss});
        break;
      case 'yorunn':
        headstone(b,x-14,y+3,24,35,618);
        headstone(b,x+9,y+3,19,28,817);
        swordGrave(b,x-22,y+2,7);
        fernArt(b,x+18,y+3,19,142,{r:moss});
        wildflowers(b,x+5,y+2,9,211,plum);
        break;
      case 'dice':
        broken(x-44,61);broken(x-4,38);
        brace(b,x-52,y-63,x+43,y+1,6,56,{r:ash,k:-1});
        joist(b,x-46,x+24,y-37,6,891,{r:ash,k:-1});
        for(const a of [-43,-14,18])vine(b,x+a,y-37,18,341+a);

        wallShield(b,x-42,y-13,12,madder,slate.slice(1),492);
        fernArt(b,x+33,y+1,24,713,{r:moss});
        break;
      case 'leiv':

        thicket(b,x-33,y+3,30,12,293,{r:moss});
        break;
      case 'raven':
        broken(x+8,26);
        brace(b,x+8,y-15,x-37,y-37,7,871,{r:ash,k:-1});
        brace(b,x-15,y-26,x-23,y-49,4,632,{r:ash,k:-1});
        binding(b,x+8,y-22,11);bigNest(b,x-2,y-29,29,732);
        fernArt(b,x+17,y+2,21,148,{r:moss});
        for(const i of [1,-1])rootOf(b,x+i*4,y+3,i,37,16,20+i,ash.slice(0,5));
        break;
    }
    /* Путевая метка: маленький пустой ромб. Когда хозяин вернулся,
       колышек уступает место его инструментам. */
    const v=y-24;
    stanchion(b,x,y+3,v,4,451,{r:ash,k:-1});
    binding(b,x,v+5,5);
    diamond(b,x,v,7,9,ash[0],ash[3]);
    diamond(b,x,v,5,6,brass[4],ash[1]);
    b.set(x,v,brass[5]);
    return b.canvas();
  }


  /* Палатки освобождённых узников стоят за дворами, в просветах между
     мастерскими. У каждой свои пологи, лампада и залатанный скат. */
  function buildTents(){
    return [314,503,850,1458,1719,1856].map((x,i)=>{
      const r=[madder,woad,ash,plum,moss,madder][i], R=rng(981+i);
      const b=new Buf(82,80),u=41,y=74,w=R.int(23,31),h=R.int(37,49);
      const top=y-h;
      b.poly([u-w,y+3,u,top,u+w,y+3],ash[1]);
      b.poly([u-w*.66,y+3,u,top+3,u+w*.66,y+3],ash[0]);
      b.ellipse(u,y-1,12,14,(px,py)=>ash[Math.abs(px-u)<4 && py>y-7?3:2]);
      for(const s of [-1,1]){
        for(let j=0;j<h+4;j++){
          const a=j/h, span=rn(a*w);
          for(let k=rn(span*.46);k<=span;k++){
            const t=k/(span||1),shade=(s>0?1:0)+(t>.78?0:t>.65?1:t>.57?2:1);
            b.set(u+k*s,top+j,r[1+shade]);
            if((t>.83 && t<.92 || t>.5 && t<.6) && j%6<3)b.set(u+k*s,top+j,pearl[2]);
          }
        }
        brace(b,u+s*w,y+3,u-6*s,top-8,3,471+s,lumber);
        b.line(u,top+2,u+36*s,y-1,ash[5]);
        b.rect(u+s*36,y-6,2,7,ash[3]);
      }
      binding(b,u,top-4,5);
      const a=i%2?-1:1;
      b.rect(u-1,top-17,2,16,ash[4]);
      b.poly([u,top-16,u+14*a,top-14,u+10*a,top-11,u+13*a,top-9,u,top-8],r[3]);
      b.line(u,top-16,u+13*a,top-14,r[5]);
      b.line(u,top+7,u,top+15,metal[1]);
      lantern(b,u,top+19,true);
      joist(b,u-10,u+11,y-6,5,i,{r:ash,k:-1});
      for(let j=0;j<4;j++)b.rect(u-7+j*3,y-6,1,5,ash[4]);
      b.rect(u-1,y-11,4,5,r[3]);b.rect(u-1,y-11,4,1,r[4]);
      const k=i%2===0;
      if(k)urnArt(b,u-10,y+3,10,14,611+i);
      else sackArt(b,u+12,y+3,15,12,34+i);
      // Второй ряд двора, на низком срубе за частоколом.
      // Низ ступеней доходит до земли, в просветах видны торцы брёвен.
      const rise=[29,41,38,42,31,43][i],sill=new Buf(92,80+rise);
      for(let j=0;j<rise;j+=6){
        const left=5+R.int(-1,1);
        joist(sill,left,92-left,y+j,7,1300+j,{r:ash,k:-2});
        for(const m of [-1,1]){
          const a=46+36*m;
          sill.ellipse(a,y+j+2,3,3,ash[4]);sill.ellipse(a,y+j+2,2,2,ash[2]);
        }
      }
      sill.blit(b,5,0);
      for(const side of [-1,1]){
        for(let z=0;z<4;z++){
          const a=46+side*(14+8*z),top=y-R.int(9,14);
          stanchion(sill,a,y+6,top,5,a,{r:ash,k:-1});
          sill.set(a,top,pearl[2]);
        }
        joist(sill,side<0?6:57,side<0?35:86,y-4,4,1622+i,{r:ash,k:-1});
        vine(sill,46+side*24,y+1,17,side*76+i);
      }
      for(let j=0;j<sill.d.length;j++)if(sill.d[j])sill.d[j]=mix(sill.d[j],slate[5],.26);
      return {x,y:H(x)-rise,light:h-19,cv:sill.canvas()};
    });
  }

  function buildPlots() {
    const places=[
      ['ferrier',210,pier],['helga',405,apothecary],['una',580,tailor],
      ['snorri',750,merchant],['gudrun',920,runehouse],['alvis',1280,forge],
      ['yorunn',1450,burial],['dice',1620,hall],['leiv',1780,patchwork],
      ['raven',1950,roost]
    ];
    return places.map(([id,x,draw])=>{
      const w=id==='ferrier'?230:202,u=w/2,v=165,b=new Buf(w,v+9);
      const p={id,x,y:H(x),u,v,cv:draw(b,u,v,x),vacant:untended(id)};
      if(id==='snorri')p.awning=awning();
      if(id==='leiv'){
        p.coffers=[0,1].map(open=>{
          const c=new Buf(62,40);
          brassChest(c,18,37,open,true);
          return c.canvas();
        });
      }
      if(id==='snorri' || id==='una'){
        // Верхняя кромка ковра повторяет ступени кладки.
        const r=new Buf(116,16),edge=new Buf(116,32),a=x+(id==='snorri'?12:0);
        rug(r,58,0,108,id==='snorri'?madder:woad);
        for(let i=0;i<r.w;i++){
          const dy=8+H(a+i-58)-p.y;
          for(let j=0;j<r.h;j++)edge.set(i,j+dy,r.get(i,j));
        }
        p.rug=edge.canvas();
      }
      return p;
    });
  }

  /* Все координаты подворья — от ног хозяина, освещение — в общем мире.
     Для тонких деталей свет строится одной лампой на всю группу. */
  function pip(x,y,w,h,c) {
    g.fillStyle=c; g.fillRect(X(x),Y(y),w,h);
  }

  function thread(x0,y0,x1,y1,c) {
    const n=Math.max(Math.abs(rn(x1-x0)),Math.abs(rn(y1-y0)),1);
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(X(lerp(x0,x1,i/n)),Y(lerp(y0,y1,i/n)),1,1);
  }

  function glow(x,y,r,t,a=.65) {
    addLight(x,y,r,'#ffb153',a*(.98+.06*Math.sin(t*7+x)+.04*Math.sin(t*11+y)),.23);
  }

  function sparkle(x,y,t,k,color='#fff0bb') {
    const f=Math.sin(t*2.7+k*7.9);
    if(f<.84)return;
    const n=f>.976?2:1;
    pip(x-n,y,n*2+1,1,color);
    pip(x,y-n,1,n*2+1,color);
  }

  function fume(x,y,t,color,n=6,s=1) {
    for(let i=0;i<n;i++){
      const u=(i/n+t*.26)%1;
      const a=x+s*(2*Math.sin(t*1.7+12*u)+2*Math.cos(i)+u*u*23);
      const c=y-s*u*47, d=rn(1.7+s*5*u);
      g.globalAlpha=(.18+.055*Math.sin(i))*(1-u);
      pip(a-d,c-rn(d*.62),2*d+1,rn(d*1.3),color);
      pip(a-rn(d*.61),c-d,d+1,2*d,color);
      pip(a-rn(d*.27),c-d-1,rn(d*.74),2*d+2,color);
    }
    g.globalAlpha=1;
  }

  function shop(p,t) {
    const {y,id}=p,x=p.x+(id==='snorri'?12:0);
    if(id==='snorri'){
      g.save();g.translate(X(x),Y(y));g.scale(-1,1);
      g.drawImage(p.cv,-p.u,-p.v);g.restore();
    }else g.drawImage(p.cv,X(x)-p.u,Y(y)-p.v);
    const lamp=beamLamps[id];
    if(lamp)glow(x+lamp.dx,y+lamp.dy,lamp.r,t);
    switch(id){
      case 'ferrier':
        glow(x+1,y-78,48,t);
        sparkle(x-62,y-68,t,2);
        break;
      case 'helga':
        glow(x-8,y-35,65,t,.42);
        addLight(x+44,y-28,40,'#b3ec65',.46,.17);
        fume(x+44,y-32,t,'#c7e989',6,.58);
        for(let i=0;i<6;i++){
          const phase=(i/6+t*(.58+i*.04))%1;
          const a=x+43+11*Math.cos(i+2*phase),c=y-33-14*phase;
          if(phase<.78)pip(a,c,phase<.45?2:1,1,i%2?'#e1f397':'#aacd64');
          if(phase<.4)pip(a+1,c-1,1,2,'#b6d376');
        }
        break;
      case 'una':
        glow(x+58,y-65,56,t,.72);
        {
          const s=x-rn(weaving(x,t).bobbin);
          thread(x-34,y-38,x-33,y-35,'#c58038');
          thread(x-33,y-35,s,y-35,'#e1ac60');
          pip(s-4,y-36,9,3,'#b38954');
          pip(s-5,y-35,11,1,'#e6c084');
          pip(s-2,y-36,5,3,'#a64226');
        }
        sparkle(x-65,y-43,t,3);
        break;
      case 'snorri': {
        glow(x-55,y-58,48,t);
        // Верхняя кромка остаётся в пазу даже при порыве ветра.
        // Волну начинаем внутри однотонной полосы, не растягивая узор.
        const w=p.awning.width,left=X(x)-(w>>1)-1,top=Y(y)-96;
        g.drawImage(p.awning,0,0,w,7,left,top,w,7);
        for(let i=0;i<w;i+=awningPanel){
          const h=rn(Math.sin(i/26+t*2)*(G.calm ? .5 : 1.55));
          const len=p.awning.height-7+h;
          g.drawImage(p.awning,i,7-h,awningPanel,len,left+i,top+7,awningPanel,len);
        }
        const u=x-41,v=y-52,step=rn(2.6*Math.sin(t*2.6));
        thread(u-8,v+step,u+8,v-step,'#f3bf5a');
        for(const s of [-1,1]){
          const a=u+8*s,c=v-step*s;
          for(const d of [-1,1])thread(a,c,a+3*d,c+9,'#a37b45');
          pip(a-3,c+9,7,1,'#e1ab52');pip(a-2,c+10,5,2,'#ac6b35');
          if(s===1)pip(a-1,c+7,3,2,'#fff5a8');
        }
        break;
      }
      case 'gudrun': {
        const a=x-12,c=y-65;
        addLight(a,c,64,'#51fbdb',.56+.1*Math.sin(t*2.1),.18);
        for(let i=0;i<9;i++){
          const angle=i*TAU/9+t*.46;
          const u=a+Math.sin(angle)*30,v=c+Math.cos(angle)*30;
          pip(u,v,1,2,i%2?'#9aeacb':'#e9fff0');
          sparkle(a+rn(25*Math.sin(i*TAU/9)),c+rn(25*Math.cos(i*TAU/9)),t*.48,i,'#bcffef');
        }
        break;
      }
      case 'alvis':
        glow(x+36,y-32,72,t,.96);
        fume(x+36,y-118,t,'#6a5b56',12,1.3);
        for(let i=-2;i<=2;i++){
          fireSm.put(X(x+36+i*8),Y(y-28),.19+.078*i,.61-.07*Math.abs(i));
          const f=(t*1.22+i*.68+2)%1;
          if(f<.79)pip(x+36+i*7+Math.sin(8*f+i)*2,y-35-15*f,1,1,'#ffb341');
        }
        break;
      case 'yorunn':
        for(const a of [-46,39,51]){
          const v=y-(a===51?9:15);
          fireWax.put(X(x+a),Y(v-1),.027*a,.93);
          glow(x+a,v-4,38,t,a<0?.48:a===51?.24:.37);
        }
        sparkle(x-26,y-68,t,1);sparkle(x-46,y-17,t,3);
        break;
      case 'dice':
        for(const d of [-1,1])glow(x+36*d,y-38,64,t,.59);
        break;
      case 'leiv':
        glow(x-36,y-21,44,t);
        g.drawImage(p.coffers[G.taken.forgive?1:0],X(LEIV_BOX)-18,Y(y)-36);
        if(G.taken.forgive){sparkle(x+31,y-17,t,0);sparkle(x+46,y-20,t,3);}
        break;
      case 'raven':
        addLight(x,y-48,52,'#7ae8cf',.36,.18);
        for(const [a,d] of [[-21,44],[11,45],[47,61],[-54,47],[23,114]])sparkle(x+a,y-d,t*.64,a);
        break;
    }
  }

  function foliage(t) {
    if(!onscreen(1040,218))return;
    /* Асимметричная дуга падения. Лист сперва планирует, переворачивается
       в воздухе, а последние несколько мгновений лежит на плитах. */
    for(let i=0;i<22;i++){
      const f=(t*(.092+.021*Math.sin(i))+.624*i)%1;
      const a=906+242*hash2(i,5,331),dx=22*f+13*Math.sin(f*11+i*23);
      const x=a+dx,y=H(x)-(145+30*Math.cos(i))*(1-Math.min(1,f*1.02));
      const q=Math.sin(30*f+i*.74);
      pip(x,y,q>-.6?3:1,1,i%2?'#da8131':'#c65424');
      pip(x+rn(q),y-1,1,1,q>0?'#f8b94f':'#9a411b');
    }
  }

  function refugeScene(front) {
    if(!W?.refuge)return;
    const {lamps,lit,plots}=W.refuge,t=clock();
    if(front){
      for(const p of plots)if(p.rug && onscreen(p.x) && refugeHere(p.id))
        g.drawImage(p.rug,X(p.x)-58+(p.id==='snorri'?12:0),Y(p.y)-8);
      if(V.ex<315)for(let i=0;i<20;i++){
        const u=6+14*i+Math.sin(t*2+i)*6,v=21+14*(.5+.5*Math.cos(t+i*4));
        pip(u,v,3+i%6,1,i%3?'#3a5358':'#305162');
      }
      if(!G.calm)foliage(t);
      return;
    }
    const residents=typeof northFreed==='function'?northFreed():0;
    for(let i=0;i<Math.min(residents,W.refuge.tents.length);i++){
      const q=W.refuge.tents[i];
      if(!onscreen(q.x,56))continue;
      g.drawImage(q.cv,X(q.x)-46,Y(q.y)-74);
      glow(q.x,q.y-q.light,40,t,.49);
    }
    if(onscreen(682))glow(682,H(682)-73,40,t,.41);
    if(onscreen(1523))addLight(1523,H(1523)-73,40,'#8de6da',.44,.15);
    for(const x of [70,2100])if(onscreen(x))glow(x,H(x)-66,65,t);
    // Огарки стоят у корней, за дорожкой рыцаря.
    if(refugeHere('ranveig')&&onscreen(CANDLE_SEAT)){
      const x=CANDLE_SEAT,y=H(x);
      for(const a of [-24,14]){
        pip(x+a-1,y-2,10,2,'#43291c');pip(x+a-2,y-2,12,1,'#b17f4b');
      }
      for(const [a,n] of [[-24,9],[-19,6],[14,7],[19,12]]){
        pip(x+a,y-n+1,3,n-3,'#c7af86');pip(x+a,y-n+1,1,n-3,'#ffe9b7');
        pip(x+a+1,y-n,1,1,'#553420');
        fireWax.put(X(x+a+1),Y(y-n+1),(a+21)*.093,.75);
      }
    }
    if(onscreen(1190,88)){
      g.drawImage(W.refuge.dial,X(1190)-34,Y(H(1190))-81);
      for(const d of [-12,8,14])fireWax.put(X(1191+d),Y(H(1190)-(d===8?9:6)-1),.29+d*.126,.8);
      addLight(1190,H(1190)-37,68,'#86e2dd',.52+.08*Math.sin(t*2),.15);
      glow(1190,H(1190)-10,44,t,.61);
      sparkle(1190,H(1190)-37,t*.68,2,'#edffff');
    }
    for(let i=0;i<plots.length;i++){
      const p=plots[i];
      if(!refugeHere(p.id)){
        if(onscreen(p.x,88))g.drawImage(p.vacant,X(p.x)-88,Y(p.y)-84);
        continue;
      }
      if(onscreen(p.x,p.u))shop(p,t);
      const [x,y]=lamps[i];
      if(onscreen(x,32)){
        g.drawImage(lit,X(x)-7,Y(y)-9);
        glow(x,y,28,t,.49);
      }
    }
    if(refugeHere('tumi')&&onscreen(TUMI_SEAT))courtTower(X,Y,t);
    if(refugeHere('ferrier')&&onscreen(259))courtNet(X,Y,t);
    if(!G.calm){
      const start=Math.floor((V.ex-50)/43),end=start+Math.ceil((V.w+90)/43);
      for(let i=start;i<=end;i++){
        const x=i*43+Math.cos(.71*t+i)*11, y=-13-40*hash2(i,7,146)+Math.sin(t+7*i)*5;
        if(Math.sin(2*t+i*8.46)>.24)pip(x,y,1,1,i%2?'#ffe590':'#d7e58a');
      }
    }
  }

  /* Люди. Там, где персонаж уже встречается в старых землях, он
     сохраняет свой спрайт, мимику, жесты и физику одежды. */
  const plum=ramp('#191322 #2f1f38 #573457 #865074 #b683a3 #d8bed4');
  const redhair=ramp('#351b1a #552414 #7f3318 #b75529 #db8b44');
  const silver=ramp('#222836 #4b5360 #717f85 #abb6ae #dbdcd0 #ffefce');

  headArt('courtGudrun',[
    '........f......',
    '....d..fff..d..',
    '...cdfdfefdfdc.',
    '..ccffffgffffc.',
    '.ccdffffeffffc.',
    '.bcdddSSSSSSSc.',
    'bbcdSSsssssssS.',
    'bccdSSkkssskkS.',
    'bcdSSSwwssswwS.',
    'bcdSSSwwssswwS.',
    'bcdSSsssssSSss.',
    'bcdSSssSSsssss.',
    'bccdSSsskkkssS.',
    '.bcddSSssssss..',
    '.bc.d.SSSSSS...',
  ],{b:silver[1],c:silver[2],d:silver[4],f:brass[4],e:woad[3],g:mint[4]},[12,8,10]);

  headArt('courtYorunn',[
    '....bbbbbb.....',
    '..bbccccccbb...',
    '.bbccdddddccb..',
    'bbccddddfdddcb.',
    'bcddffhhhhhfdc.',
    'bcdfhhjjjjjhhc.',
    'bcfhjjSSSSSShh.',
    'bcfhjSSsssssSh.',
    'bcfhjSkkssskkS.',
    'bcfhjSwwssswwS.',
    'bchhjSwwssswwS.',
    'bcfhjsssssSSss.',
    'bbefSSsssssssS.',
    'bbeeSSsskkkss..',
    'bbee.SSsssss...',
    'bbee..SSSSS....',
    '.bb............',
  ],{b:plum[0],c:plum[1],d:plum[3],f:plum[4],e:brass[3],h:redhair[1],j:redhair[3]},[13,8,10]);

  headArt('courtLeiv',[
    '.....SSSSS....',
    '...SSssssssS..',
    '..SSsssssssss.',
    '.bSSssssessss.',
    '.bSSsssssesSs.',
    'bbSSSSssssesS.',
    'bbSSkkksssSkk.',
    'bSSsswwssswws.',
    'bSSsswwssswws.',
    'bSSsssssSSsss.',
    'bbfSSsSSsssSs.',
    'bcdSsskkkksSc.',
    '.bcdSSssssSc..',
    '..bcddSSSdc...',
    '...bbcdccc....',
  ],{b:ash[1],c:ash[2],d:ash[3],e:madder[3],f:brass[5]},[11,6,9]);

  function tunic(b,q,r,trim,width,lift) {
    const {cx,cy,hx,hy,w}=q;
    const at=gown(b,q,r,{lines:[-.7,-.12,.46],w1:width,lift});
    seam(b,at,.84,-1,1,r[1],2);
    seam(b,at,.82,-1,1,trim[3]);
    seam(b,at,.94,-1,1,trim[2]);
    for(let i=0;i<6;i++) {
      const [x,y]=at(-.78+i*.3,.86);
      b.set(rn(x),rn(y),trim[4]);
    }
    b.path([cx-w*.72,cy+1,cx+1,cy+7,cx+w*.85,cy+1],trim[2],2);
    diamond(b,rn(cx+1),rn(cy+7),2,3,trim[4],brass[4]);
    b.rect(hx-w,hy-2,rn(w*2),3,ash[1]);
    b.rect(hx-w,hy-1,rn(w*2),1,ash[4]);
    b.rect(hx,hy-2,4,3,trim[4]);b.set(rn(hx)+2,rn(hy)-1,ash[1]);
  }

  /* Лопата Йорунн упирается в землю, пока та перебирает обереги.
     Лица и оружие зарегистрированы отдельно от боевых наборов игрока. */
  {
    const b=new Buf(51,11);
    b.rect(3,4,46,3,ash[2]);b.rect(1,5,45,1,ash[6]);
    b.poly([0,5,4,1,11,1,12,10,4,10],metal[1]);
    b.poly([1,5,5,2,11,2,11,9,5,9],metal[3]);
    b.line(1,5,5,2,metal[5]);b.line(5,5,13,5,metal[2]);
    for(const a of [12,16,41,44])b.rect(a,4,1,3,brass[2]);
    b.path([46,5,48,2,50,2,50,8,48,8,46,5],ash[5]);
    WEAPON.courtSpade={b,px:27,py:5.5,len:24,hw:2};
  }
  {
    const b=new Buf(26,12);
    b.rect(0,5,24,3,ash[2]);b.rect(0,5,24,1,ash[6]);
    for(const u of [2,8,15])b.rect(u,5,1,3,brass[3]);
    b.rect(15,1,10,10,metal[1]);
    b.rect(16,1,8,9,metal[3]);b.rect(16,1,8,1,metal[5]);
    b.rect(16,9,8,1,metal[4]);diamond(b,20,5,3,4,metal[1],brass[3]);
    WEAPON.courtMallet={b,px:7,py:6,len:14,hw:5};
  }
  /* Уцелевшие из Лога. У Рагны широкий платок, у Гейра берестяная
     шапка, у Аслауг — старый шрам у виска и костяная застёжка. */
  // Смотрительница носит кожаный шлем, стянутый медной
  // полосой. В просвете капюшона видны седая прядь и монокль.
  headArt('disa',[
    '....aaa.aaa......',
    '...abbacaeca.....',
    '..abbcadeeea.....',
    '.aabccdaedda.....',
    '.addcaabbaabbaa..',
    'abbacddabcccca...',
    'abdbbaahhhhhaaa..',
    'acbccdSsssssssa..',
    '.aabcSSkkskkkka..',
    '..abSSSwwsaaaaa..',
    '..abSSSwwSssssa..',
    '.addSSSskkkssa...',
    '.accbSSssssa.....',
    '.aeebbSSSsa......',
    '.aggabbbbaa......',
    '..aabbba.........'
  ],{a:ash[0],b:ash[2],c:ash[4],d:ash[6],e:brass[3],g:brass[6],h:metal[4]},[12,9,10]);
  LOOK.disa={...LOOK.una,head:'disa',headY:5,k:.93,weapon:null,
    torso:cloth(three(ash)),sleeve:three(slate),cuff:three(metal),cape:three(madder),capeW:7,
    tails:[tress(-5,5,5.5,three(ash),{w:[2.8,1.3]})],
    fx:{chest(b,q){
      tunic(b,q,ash,brass,11,6);
      const x=rn(q.cx),y=rn(q.cy);
      b.rect(x-6,y+5,13,9,ash[2]);b.rect(x-5,y+5,11,8,ash[4]);
      b.path([x-6,y,x-5,y+5,x+5,y+5,x+6,y],brass[3]);
      b.rect(x-7,y+11,16,2,ash[1]);b.rect(x-2,y+11,5,2,metal[4]);
      hammerSign(b,x-1,y+7,.56,brass);
    }}};
  headArt('torhild',[
    '......aaa........',
    '....abfddea......',
    '...abbaccdda.....',
    '..abbcadabbba....',
    '.aabbcaeaabbba...',
    '.aeeffgeeeeeea...',
    'aabbaeeeeffgfa...',
    'acbhhhSssssssa...',
    'accijSkkssskka...',
    'abcijSwwesawwa...',
    '.aciijwwssaww....',
    '.aciijSSsssssa...',
    '.abjiijSkkks.....',
    '..abjihSSssa.....',
    '.aaajihbbbba.....',
    '.accjihcccbba....',
    'aabjiieeebba.....',
    '..ajhja..........'
  ],{a:ash[0],b:madder[1],c:madder[3],d:madder[4],e:brass[2],f:brass[4],g:brass[6],h:metal[2],i:metal[4],j:pearl[5]},[12,9,10]);
  LOOK.torhild={...LOOK.una,head:'torhild',headY:5,k:1.04,weapon:null,
    torso:cloth(three(madder)),sleeve:three(ash),cuff:three(brass),cape:three(slate,1),capeW:11,
    tails:[tress(-5,3,7,three(metal,2),{w:[2.4,1.3]})],
    fx:{chest(b,q){tunic(b,q,madder,brass,10,7);}}};
  headArt('vigdis',[
    '.............f...',
    '.....bb.....ff...',
    '...bbbcb..cff....',
    '.aabccdddcff.....',
    '.abcddddceebba...',
    'aabccccbeeedcca..',
    'abbbbbeeSScccca..',
    'abeeeedSSsssssa..',
    '.aehhhSkkssskka..',
    '.ahghhSwwsssww...',
    '.ahgghSwwssswws..',
    '.ahghhSSssssss...',
    '.aghhhSSSskks....',
    '.ahghhSSSSss.....',
    'ahhggheebbb......',
    'ahgfghbccccb.....',
    '.aghha...........'
  ],{a:ash[0],b:woad[1],c:woad[3],d:woad[5],e:pearl[4],f:pearl[5],g:ash[5],h:ash[3]},[12,9,10]);
  LOOK.vigdis={...LOOK.una,head:'vigdis',headY:5,k:.97,weapon:null,
    torso:cloth(three(woad)),sleeve:three(ash),cuff:three(pearl),cape:three(madder,1),capeW:10,
    tails:[tress(-5,3,6,three(ash,2),{w:[2.4,1.3]})],
    fx:{chest(b,q){tunic(b,q,woad,pearl,9,6);}}};
  headArt('silkRagna',[
    '....aaaaa......',
    '..aaeefddea....',
    '.aeefffeeeda...',
    '.aefeebbbbeea..',
    'affebbcccbbfea.',
    'afebcdddddcbfa.',
    'aebddSSsssssba.',
    'aebddSkkssskba.',
    'aeccdSwwssswwa.',
    'aebcdSwwssswwa.',
    'aefccSSssssss..',
    'aafebSSsskkss..',
    '.aeffbSSsssS...',
    '..aefebSSSs....',
    '...aeffeea.....',
    '....aaaea......'
  ],{a:ash[0],b:madder[1],c:madder[3],d:madder[5],e:pearl[3],f:pearl[5]},[12,8,9]);
  LOOK.silkRagna={...LOOK.una,head:'silkRagna',headY:5,k:.88,weapon:null,
    torso:cloth(three(madder)),sleeve:three(ash),cuff:three(pearl),cape:three(woad,1),capeW:7,
    tails:[tress(-4.3,3,7,three(pearl,2),{w:[2.2,1.3]})],
    fx:{chest(b,q){tunic(b,q,madder,pearl,9,q.p.stepping?10:6);}}};
  headArt('silkGeir',[
    '..bbbb.........',
    '..bcchbbbbb....',
    '.bccchghhhcb...',
    '.bccccchffhcb..',
    '.bchhccccchcb..',
    'bbccchhhccchbb.',
    'bfffffhhfffffb.',
    'bbbbbbbbbbbbbbb',
    '.bfeeSSsssssbb.',
    '.bceeSkkssskb..',
    '.bcefSwwsssww..',
    '.bcefSwwsssww..',
    '..befeeSSssee..',
    '...beffeeeeefb.',
    '....beefkkefb..',
    '.....beefeeb...',
    '......beefb....',
    '.......beb.....'
  ],{b:ash[0],c:ash[4],f:pearl[3],e:ash[2],g:moss[3],h:ash[6]},[12,10,11]);
  LOOK.silkGeir={...LOOK.vis,head:'silkGeir',headY:5,k:.9,weapon:null,
    torso:cloth(three(moss)),sleeve:three(woad),cuff:three(ash),cape:three(ash,1),capeW:6,
    fx:{chest(b,q){tunic(b,q,moss,pearl,8,q.p.stepping?10:6);}}};
  headArt('silkAslaug',[
    '.....aaaa......',
    '...abccddbaa...',
    '..abcdeeeecba..',
    '.abcdeeddddcba.',
    '.abdddcbbbbbaa.',
    'abbbbeeeeeeeea.',
    'abceebSSssssba.',
    'abcdcSkkgsskka.',
    '.abccSwwgssww..',
    '.aeccSwwgssww..',
    '.abcbSssssssS..',
    '..abbSSsskkss..',
    '..aba.SSsssS...',
    '...a...SSSS....'
  ],{a:ash[0],b:ash[2],c:pearl[2],d:pearl[3],e:pearl[5],g:madder[2]},[12,8,9]);
  LOOK.silkAslaug={...LOOK.una,head:'silkAslaug',headY:5,k:.99,weapon:null,
    torso:cloth(three(woad)),sleeve:three(ash),cuff:three(brass),cape:three(madder,1),capeW:7,
    tails:[tress(-4,4,8,three(pearl,2),{w:[2.3,.82]})],
    fx:{chest(b,q){tunic(b,q,woad,brass,10,q.p.stepping?10:6);}}};
  headArt('wildTova',[
    '....aaa........',
    '...abccbaa.....',
    '..abbccccba....',
    '.aabccddddba...',
    '.abddddeeeeda..',
    'aabfeeeeffffa..',
    'aafghhhSSSSSSa.',
    '.afghhSSssssSa.',
    '.afghhkkssskka.',
    '.aafgSwwssswwa.',
    '..afgSwwssswwa.',
    '..afeSSsssssS..',
    '..aefhSssskss..',
    '..ffh.SSsssS...',
    '..fg...aSSS....',
    '...a...........'
  ],{a:moss[0],b:moss[2],c:moss[3],d:moss[4],e:pearl[4],f:ash[2],g:ash[3],h:ash[5]},[12,9,10]);
  LOOK.wildTova={...LOOK.una,head:'wildTova',headY:5,weapon:null,
    torso:cloth(three(moss)),sleeve:three(ash),cuff:three(pearl),cape:three(moss,1),capeW:8,
    tails:[tress(-3.8,4,5,three(ash,2),{w:[2.1,1.1]})],
    fx:{chest(b,q){tunic(b,q,madder,pearl,10,5);}}};
  headArt('courtRanveig',[
    '....bbbbbb.....',
    '...bccffccb....',
    '..bcffhhhfcb...',
    '.bcfhhggghhcb..',
    '.bfhggffggghcb.',
    '.bchgdSSSSghcb.',
    '.bchgSSssssShb.',
    '.bchgSkkssskbb.',
    '.cchgSwwssswwb.',
    '.bchdSwwssswwb.',
    '.bcddSSssssssb.',
    '.bcdgSssskkss..',
    '.bcdggSSsssS...',
    '.bcdgghSSSS....',
    '.cfdghh........',
    '.ff.hh.........'
  ],{b:ash[1],c:ash[3],d:ash[5],f:brass[4],h:pearl[4],g:pearl[2]},[12,8,9]);
  LOOK.courtRanveig={...LOOK.una,head:'courtRanveig',headY:4,weapon:null,
    torso:cloth(three(moss)),sleeve:three(ash),cuff:three(pearl),cape:three(moss,1),capeW:7,
    tails:[tress(-3.6,4,4,three(silver,2),{w:[2,1.3]})],
    fx:{chest(b,q){tunic(b,q,moss,pearl,10,1);}}};
  LOOK.courtGudrun={...LOOK.una,head:'courtGudrun',headY:4,weapon:null,
    torso:cloth(three(woad)),sleeve:three(woad),cuff:three(brass),
    cape:three(woad,0),capeW:7,
    tails:[tress(-4.3,4,4,three(silver,2),{w:[2.3,1.3]}),
      tress(4.6,4,3.8,three(silver,2),{w:[1.6,1.2],z:'front'})],
    fx:{chest(b,q){tunic(b,q,woad,brass,10,LAND.id==='prison'&&q.p.stepping?4:1);}}};
  LOOK.courtYorunn={...LOOK.una,head:'courtYorunn',headY:4,weapon:'courtSpade',
    torso:cloth(three(plum)),sleeve:three(plum),cuff:three(ash),cape:three(plum,0),capeW:7,
    tails:[tress(-2,4,3.8,three(redhair),{w:[2.2,1.5],z:'front'})],
    fx:{chest(b,q){tunic(b,q,plum,pearl,9,4);}}};
  LOOK.courtLeiv={...LOOK.snorri,head:'courtLeiv',headY:4,w:6.1,arm:2.5,
    weapon:null,torso:cloth(three(ash,2)),sleeve:three(woad),cuff:three(ash),
    cape:three(madder),capeW:5,strap:true,
    fx:{chest(b,q){
      const {cx,cy,hx,hy,w}=q;
      b.path([cx-w,cy+1,cx,cy+4,cx+w,cy+1],madder[2],4);
      b.path([cx-w+1,cy,cx,cy+3,cx+w-1,cy],madder[4]);
      b.rect(hx-w-2,hy,7,6,ash[2]);b.rect(hx-w-2,hy,7,2,ash[5]);
      b.set(rn(hx-w+1),rn(hy)+2,brass[4]);
    }}};
  headArt('innHost',[
    '...bbbdddd......',
    '..bcchhddcc.....',
    '.bcchhhddccb....',
    '.bdcccgggggcbb..',
    'bgggghhhddhhggb.',
    'bffeeSSSSSSSSfb.',
    '.bfeeSSSssssSfb.',
    '.bfeSkkkssskkbb.',
    '.beffSwwssswwfb.',
    '.beefSwwssswwS..',
    '.bffeeSSssSSfee.',
    '.beeeefffffgeeb.',
    '.beeegfkkeeggeb.',
    '..beeggggggfeb..',
    '...beeegggfeb...',
    '....beeefeb.....',
    '.....bbebb......'
  ],{b:ash[0],c:madder[2],d:madder[4],h:madder[5],g:brass[4],e:redhair[1],f:redhair[3]},[12,8,9]);
  LOOK.innHost={...LOOK.snorri,head:'innHost',headY:4,weapon:null,w:7.7,arm:3,
    torso:cloth(three(madder)),sleeve:three(ash),cuff:three(pearl),cape:null,
    fx:{chest(b,q){tunic(b,q,ash,brass,12,5);}}};
  headArt('courtTumi',[
    '....bbbbbb.....',
    '...bccffccb....',
    '..bcffhhhfcb...',
    '.bcfhhggghhcb..',
    '.bfgfffffhghcb.',
    '.bcgggggggghcb.',
    '.bbcdSSsssssbb.',
    '.bcgdSkkssskbb.',
    '.bcgdSwwssswwb.',
    '.bcgdSwwssswwb.',
    '.bcgggSSgggggb.',
    '.bccggggkhhggb.',
    '..bcgghhggghhb.',
    '...bgghhggggb..',
    '....bbggghhb...',
    '......bgggb....',
    '.......bbb.....'
  ],{b:ash[0],c:woad[3],d:woad[4],f:woad[5],g:redhair[2],h:brass[4]},[12,8,9]);
  LOOK.courtTumi={...LOOK.vis,head:'courtTumi',headY:5,k:.81,weapon:null,
    torso:cloth(three(woad)),sleeve:three(ash),cuff:three(brass),
    fx:{chest(b,q){tunic(b,q,woad,brass,10,5);}}};
  LOOK.courtAlvis={...LOOK.vis,weapon:'courtMallet',
    torso:cloth(three(ash)),sleeve:three(ash,2),cuff:three(metal),
    fx:{chest(b,q){tunic(b,q,ash,brass,9,7);}}};
  LOOK.courtSnorri={...LOOK.snorri,fx:{...LOOK.snorri.fx,back:null}};

  /* Взгляд остаётся внутри тёмной каймы даже при кивке. В покое
     тот же светлый квадрат, что у рыцаря. При встрече со взглядом
     на дальний угол ложится тень, при прыжке она спускается вниз. */
  SOFTMOOD.folkLook={l:['l##l','#OO#','#OO#','l##l']};
  const toward=['l###','#dO#','#OO#','l##l'],upward=['l###','#OO#','#dO#','l##l'];
  SOFTMOOD.folkMeet={l:toward,r:toward};
  SOFTMOOD.folkUp={l:upward,r:upward};
  // Сохраняем тёмную кайму и при смене выражения. На светлой коже
  // без неё белки исчезали в наклоне, особенно у лекаря и Хельги.
  const feelings={glad:'folkGlad',sad:'folkSad',keen:'folkKeen',wink:'folkWink',wow:'folkWow',tired:'folkTired'};
  SOFTMOOD.folkGlad={l:['l##l','#OO#','l##l','....']};
  SOFTMOOD.folkSad={l:['..##','l#O#','#OO#','l##l']};
  SOFTMOOD.folkKeen={l:['.#ll','####','#OO#','l##l']};
  SOFTMOOD.folkWink={l:['....','....','l##l','....'],r:toward};
  SOFTMOOD.folkWow={l:['l##l','#OO#','#OO#','#OO#']};
  SOFTMOOD.folkTired={l:['....','l##l','#OO#','l##l']};
  for(const [m,id] of Object.entries(feelings))MOODS[id]=MOODS[m];

  function folkGaze(a,p,t) {
    const name=a.L.head,eye=faceOf(name).eyes[0];
    if(!eye)return;
    const blink=3.81*hash2(name.length,name.charCodeAt(0),name.charCodeAt(name.length-1));
    if(p.lid<.3 || (t+blink)%3.81<.105){
      p.face='shut';p.lid=1;
      return;
    }
    if(p.face){
      if(eye.soft&&!LIDS[name]&&feelings[p.face])p.face=feelings[p.face];
      return;
    }
    const dx=P&&(P.x-a.x)*a.face,meet=dx>0&&dx<60&&Math.abs(P.y-a.y)<64;
    const up=meet&&P.y<a.y-16||name==='courtLeiv'&&p.nod<-4;
    if(eye.soft&&!LIDS[name])p.face=up?'folkUp':meet?'folkMeet':'folkLook';
    else if(meet&&eye.c===HEADPAL.w)p.face=up?'calm,1,-1':'calm,1,0';
  }

  /* Состояние кукол не связано с противниками или списком сюжетных сцен.
     Старый плащ не тянется за торговцем при переходе из другой земли. */
  const figures=new Map();
  function figure(look,x,y,face,p,t,key=look,contact=false) {
    let a=figures.get(look);
    if(!a || a.landId!==LAND.id || Math.abs(a.x-x)>90 || t<a.t || t-a.t>1.5){
      a=new Actor(x,look,128,112,64,96);
      a.floor=()=>a.y;
      a.state='folk'; a.landId=LAND.id; a.t=t;
      figures.set(look,a);
    }
    const dt=clamp(t-a.t,0,.05);
    /* Соседа у самого рыцаря рисуем каждый кадр. Мелкие дальние жесты
       меняют клетки реже, но свет и положение камеры всегда идут плавно. */
    const near=P && Math.abs(P.x-x)<83;
    if(!a.courtKey || a.courtKey!==key || a.face!==face ||
       a.x!==x || a.y!==y || near || contact || dt>=1/25){
      a.x=x; a.y=y; a.face=face; a.t=t; a.courtKey=key;
      if(a.sewn)a.simCloth(dt);
      // При смене стороны плечо уходит за подбородок прежде кисти.
      // Пока корпус распрямляется, поднятый рукав проходит за лицом.
      if(a.pf&&(a.pf!==face||t-a.turnT<.085)&&
        (look==='disa'||look==='vigdis'||look==='torhild'||look==='innHost'||look==='courtGudrun'||look==='astrid'))p.wback=true;
      if(LAND.north)folkGaze(a,p,t);
      a.paint(p,key);
    }
    g.save();
    g.translate(SX(x-a.rx*face),SY(y-a.ry));
    g.scale(face,1);g.drawImage(a.cv,0,0);
    g.restore();
    return a;
  }

  function poseAt(p,t,offset) {
    const u=t+offset;
    p.hy+=.37*Math.sin(2.4*u);
    p.nod+=1.3*Math.sin(1.7*u+.5);
    p.sway=.8*Math.sin(2.3*u);
    if(!LAND.north&&u%3.81<.105)p.lid=0;
    return p;
  }

  // Один жест за встречу. Пока рыцарь ходит вокруг лавки, смена
  // стороны не запускает приветствие заново. Другая галерея не в счёт.
  const visits=new Map();
  let visitLand;
  function arrival(id,x,y,t){
    const dx=Math.abs(P.x-x),dy=Math.abs(P.y-y),land=northR();
    if(land!==visitLand){visits.clear();visitLand=land;}
    let v=visits.get(id);
    if(v&&(t<v.last||t-v.last>1.5||dx>80||dy>70)){
      visits.delete(id);v=null;
    }
    if(!v&&dx<54&&dy<35){
      v={start:t};visits.set(id,v);
    }
    if(!v)return Infinity;
    v.last=t;
    return t-v.start;
  }
  const gesture=(age,up,end,down)=>smooth(age/up)*smooth((end-age)/down);

  let pack=null,goatSpot=null;
  /* Грохотун не перескакивает на другой бок, когда хозяин повернулся.
     Подбираем твёрдую опору в той же галерее, что у Снорри. */
  function hitch(x,y,home) {
    if(goatSpot && goatSpot.land===LAND.id && goatSpot.x===x && goatSpot.y===y)
      return goatSpot.at;
    // Козу привязывают у тёплого огня. По лестницам и цепям купец
    // пробирается с одним заплечным коробом.
    if(!home){
      if(!refugeCaravan(LAND.id))return null;
      if(LAND.id==='bog')return [384,y,-1];
      const stall={wild:105,pass:303,harvest:1590,forest:1047}[LAND.id];
      if(stall)return [stall,H(stall),Math.sign(x-stall)];
    }
    let at=[x+63,y,-1],best=Infinity;
    if(!home)for(const d of [1,-1])for(const offset of [66,55,47]){
      const a=x-d*offset;
      if(a<22 || a>LEVEL_W-22)continue;
      const footing=px=>DEEP?-tierAt(px,22-y):H(px);
      const c=footing(a),slope=Math.abs(footing(a-13)-footing(a+13));
      const cost=Math.abs(c-y)+slope+(nearPit(a,19)?1000:0)+(66-offset)*.21;
      if(cost<best){at=[a,Math.abs(c-y)<16?c:y,d];best=cost;}
    }
    goatSpot={land:LAND.id,x,y,at};
    return at;
  }

  function packGoat(x,y,face,t) {
    // Под низким настилом у ловчего Грохотун отдыхает без поклажи.
    const laden=LAND.id!=='forest';
    if(!pack || t<pack.last || pack.body.pack!==laden){
      pack={body:new Packgoat(),last:t};pack.body.pack=laden;
    }
    const a=pack.body,w=t%8;
    const sniff=LAND.north&&BAG.goods.cake&&(P.x-x)*face>0?
      gesture(arrival('goat',x,y,t),.32,1.42,.51):0;
    a.to=w<1.8&&!sniff?1:0;
    a.reachTo=sniff|| (w>5.9 && w<6.45 ? .65 : 0);
    a.mood=sniff>.56?'glad':null;
    if(w<1.38)a.chew=.58;
    if(!pack.ready || t-pack.last>=1/32){
      a.step(clamp(t-pack.last,0,.045));
      pack.last=t; pack.ready=true;
    }
    a.draw(g,X(x),Y(y),face);
    if(a.lamp){
      const [u,v]=a.at(a.lamp,x,y,face);
      glow(u,v,36,t,.71);
    }
  }

  function ferrier(x,y,face,t) {
    // На пристани шест короче. Обе кисти идут по древку, а верхушка
    // помещается между мачтой и подписью под словами Паромщика.
    const pier=LAND.id==='refuge',height=pier?54:75;
    const grip=h=>pier?9+h*17/60:13,at=h=>x+face*grip(h)+(pier?0:1);
    thread(at(0)-1,y,at(height)-1,y-height,'#261917');
    thread(at(0),y,at(height),y-height,pier?'#d69d51':'#b4844d');
    for(const i of pier?[6,10,42,50]:[6,10,55,66])pip(at(i)-2,y-i,4,2,'#76513e');
    const end=at(height);
    pip(end-2,y-height-1,4,4,'#c28749');
    pip(end-1,y-height-1,2,2,'#fff0bb');
    // На стук из-под досок перехватывает шест и всматривается под причал.
    const tap=pier&&!G.taken.courtHatch&&northR()?.tapT>0?
      gesture(.72-northR().tapT,.14,.72,.24):0;
    const a=pier?22-6*tap:25,b=pier?34-4*tap:37;
    const p={...F_STAND,gk:1,g1x:grip(a),g1y:-a,g2x:grip(b),g2y:-b,nod:6+Math.sin(t*1.6)*3};
    if(pier)Object.assign(p,{ax:17,bx:15,by:-6,ln:p.ln+5*tap,nod:p.nod+11*tap});
    if(tap>.5)p.face='doubt';
    figure('ferry',x,y,face,poseAt(p,t,1),t);
  }

  function runekeeper(x,y,face,t) {
    const s=Math.sin(t*1.8);
    const p=poseAt(pose({ln:1.6,ax:12,ay:5+s*2,ab:5,op1:1,bx:6,by:9,bb:4,op2:.32,
      nod:6-s*5,f1x:4,f2x:-4}),t,6);
    const jail=LAND.id==='prison',left=jail?northR()?.runeLeft||0:0;
    // У камня Гудрун подводит ладонь поближе к себе. Руна остаётся
    // между лицами на расстоянии беседы с рыцарем.
    const close=LAND.id==='refuge'?smooth((51-Math.abs(P.x-x))/22):0;
    if(close){
      p.ln-=4.6*close;p.hx-=1.4*close;
      p.gk=close;p.g1x=4.5;p.g1y=-20+1.55*s;
    }
    const known=!jail&&northMaster()?close*gesture(arrival('gudrun',x,y,t),.36,1.84,.72):0;
    if(known){
      p.g1y-=1.5*known;p.nod+=6*known;p.op2+=.66*known;p.by-=2.5*known;p.bx+=5*known;
      if(known>.63)p.face='glad';
    }
    const held=jail?1-smooth((left-.52)*2.5):0,alpha=jail?smooth((GAOL_LEAVE-left)*3):1;
    if(jail){
      // В келье держит руну между двумя прутьями, выше замка.
      p.gk=held;p.g1x=12;p.g1y=-27+s;
      if(left>1){
        const dx=(left-1)*47;
        x+=dx;face=1;
        gait(p,dx*TAU/cycOf(47,LOOK.courtGudrun.k),47,LOOK.courtGudrun.k,{sa:1,sb:3});
      }
      g.save();g.globalAlpha=alpha;
    }
    const a=figure('courtGudrun',x,y,face,p,t);
    const reach=4-2.5*close*smooth((t-(a.turnT??-9))/.11);
    const u=lerp(a.wx(a.hand[0])+reach*face,x+12*face,held);
    const v=lerp(a.wy(a.hand[1])-9-1.6*close,y-40,held)+Math.sin(t*2.7)*1.5;
    if(known>.25)thread(u,v+2,u+4*known*face,v+4,'#ffec92');
    pip(u-1,v-4,2,8,'#81f1d7');
    thread(u,v-4,u+face*4,v-1,'#e3fff6');
    thread(u+face*4,v-1,u,v+2,'#60d7cc');
    sparkle(u,v-3,t,4,'#e1fff2');
    addLight(u,v,32,'#92f3d9',.64*alpha,.18);
    if(jail)g.restore();
  }

  function gravedigger(x,y,face,t) {
    const v=smooth((Math.sin(t*.96)+.25)*2);
    const p=poseAt(pose({ln:4,hy:1,ax:12,ay:6,gk:1,g1x:13,g1y:-27,wa:-90,
      bx:9,by:12-9*v,bb:5,op2:.4,nod:5*v,f1x:4,f2x:-5}),t,3);
    if(LAND.id==='refuge'){
      // Колечко рукояти вынесено из-под имени. Черенок в дальней
      // руке, оберег остаётся между Йорунн и щитом собеседника.
      const close=smooth((49-Math.abs(P.x-x))/22);
      p.ln=1.5-2*close;p.bx=7.6-1.1*close;
      p.ax=-10;p.ab=-4;p.g1x=-18;p.g1y=-26.25;p.wa=-103.5;
    }
    // Когда отпустили ладью, на приветствие отвечает поклоном.
    const bow=G.taken.lastOar?gesture(arrival('yorunn',x,y,t),.55,1.92,.76):0;
    p.nod+=14*bow;p.ln+=5*bow;p.by=lerp(p.by,.4,bow);p.bx-=4*bow;
    if(bow>.72)p.face='shut';
    const a=figure('courtYorunn',x,y,face,p,t);
    const u=a.wx(a.hand2[0]),z=a.wy(a.hand2[1]);
    thread(u,z,u+face,z+8,'#b8996f');pip(u-1,z+7,4,3,'#e2cb98');
    pip(u-1,z+8,1,1,'#33252f');pip(u+1,z+8,1,1,'#33252f');
  }

  function trickster(x,y,face,t) {
    // После третьей уловки не смеет смотреть в глаза. Медяк остаётся в кулаке.
    const caught=G.taken.lies>=3&&!G.taken.forgive;
    const u=caught?0:(t*.69)%1, toss=clamp((u-.17)/.54,0,1),h=4*toss*(1-toss);
    const bob=Math.cos(u*TAU)*1.6;
    const p=poseAt(pose({ln:5.5,hy:1.5,ax:12,ay:7-h*4+bob,ab:4,op1:.86,
      bx:1,by:13,bb:5,nod:8-h*17,f1x:6,f2x:-4,face:(!LAND.north||u>.71&&u<.84)?'glad':''}),t,5);
    const home=LAND.id==='refuge';
    if(home){
      // При встрече Лейв откидывается и ловит монету у пояса.
      // Дуга остаётся между лицами, вместе с бликом ниже подписи.
      const d=Math.abs(P.x-x),close=smooth((47-d)/25);
      // У широкого щита Лейв чуть сильнее подаётся назад всем корпусом.
      const back=2*smooth((24-d)/5)+smooth((30-d)/10)*(P.L.shield?.art===GUARD.tower?2:0);
      p.hx=-2.6*close-back;p.ln-=10.1*close;p.hdx-=1.5*close;
      p.gk=1;p.g1x=17-14.75*close-back;p.g1y=-18-3*h+bob;
      p.op1-=.28*close;
    }
    if(caught){
      p.nod+=10;p.ln+=2;p.op1=0;p.face='sad';
      figure('courtLeiv',x,y,face,p,t);return;
    }
    if(G.taken.forgive&&u>.71&&u<.84)p.face='wink';
    const a=figure('courtLeiv',x,y,face,p,t);
    const mx=a.wx(a.hand[0])+face*2-(home ? .5 : 0),my=a.wy(a.hand[1])-4-h*(home?13:19);
    const w=rn(Math.abs(Math.cos(toss*TAU*3))*1.6);
    if(home){
      // Тёмный кант сохраняет силуэт медяка на светлых заплатах.
      const r=Math.max(0,w-1),edge='#422315';
      pip(mx-r,my-3,r*2+1,6,edge);pip(mx-w,my-2,w*2+1,4,edge);
      pip(mx-w-1,my-1,w*2+3,2,edge);
      pip(mx-r,my-2,r*2+1,4,'#ba6e31');pip(mx-w,my-1,w*2+1,2,'#ba6e31');
      pip(mx-w,my-1,w+1,2,'#ffd558');pip(mx-r,my-2,r+1,1,'#ffee9d');
    }else{
      pip(mx-w,my-2,w*2+1,4,'#ba6e31');
      pip(mx-w,my-2,w+1,3,'#ffd558');
    }
    sparkle(mx,my-2,t,5);
  }

  /* Уна даёт два прохода перед глотком. Когда гость подходит,
     она сначала возвращает челнок на полочку, потом отпускает его. */
  function weaving(x,t){
    const time=t%animLen('uIdle'),d=Math.abs(P.x-x);
    const reach=smooth((d-43)/42)*smooth(time/.55)*smooth((4.92-time)/.55);
    const u=smooth((time-.55)/3.82);
    const pull=smooth((reach-.5)*2)*.5*(1-Math.cos(2*TAU*u));
    return {hand:smooth(reach*2),pull,bobbin:15+13*pull};
  }
  function weaver(x,y,face,t){
    const d=Math.abs(P.x-x),{hand,pull,bobbin}=weaving(x,t);
    const visit=arrival('una',x,y,t),name=d<43&&visit<3.2?'uTalk':'uIdle';
    const p=poseAt(sample(name,name==='uTalk'?visit:t,true),t,5);
    if(d>=43)face=-1;
    if(hand){
      p.two*=1-hand;
      p.gk=hand;p.g2x=bobbin-5;p.g2y=-33;
      p.ln=lerp(p.ln,1+4*pull,hand);
      p.hx=lerp(p.hx,3*pull,hand);p.hy-=pull*1.6;
      p.bx=12;p.by=1;
      p.nod=lerp(p.nod,2-6*pull,hand);
      p.ax=lerp(p.ax,4,hand);p.ay=lerp(p.ay,12,hand);
    }
    // Во время глотка край кружки остаётся у губ.
    if(name==='uIdle'){
      const sip=smooth((5-p.ay)/4);
      p.hdx-=sip*2.1;p.hdy-=sip;
      p.ay+=sip*.6;p.ax+=sip;p.wa+=8*sip;
    }
    if(name==='uTalk'){
      const hem=G.taken.scarlet?gesture(visit,.51,1.85,.64):0;
      p.nod+=14*hem;p.bx+=4*hem;p.by-=4*hem;
      if(hem>.66)p.face='glad';
      p.ax=lerp(5,p.ax,smooth((d-26)/17));
      p.ay=lerp(8,p.ay,smooth((d-19)/13));
    }
    figure('una',x,y,face,p,t,name,!!hand);
  }
  function blacksmith(x,y,face,t,home) {
    if(!home){
      figure('vis',x,y,face,poseAt(sample('vIdle',t,true),t,1),t);return;
    }
    /* Подъём, короткий удар и отдача. Наковальня остаётся слева,
       кузнец не разворачивается, если рыцарь прошёл за его спину. */
    const m=northR()?.mallet,rest=smooth(m?.rest||0),{phase,beat,fall}=courtMalletTime(t);
    const raise=smooth((phase-.16)/.76)*(1-smooth((phase-1.08)/.18))*(1-rest);
    const recoil=fall<.21?Math.sin(fall/.21*Math.PI)*(1-rest):0;
    // Молот идёт с дальней стороны. Борода и лицо остаются перед рукавом.
    const p=pose({ln:3-raise+rest,hy:1-1.8*raise,hx:0,nod:9-8*raise-6*rest,
      ax:19,ay:-2,wback:true,wa:-4.5-41*raise-15*recoil,
      gk:1,g1x:12+4*raise,g1y:-33.5-.7*raise-1.5*recoil,ab:4,
      g2x:13,g2y:-18,bx:9,by:6,bb:5,f1x:6,f2x:-6});
    const inspect=home?gesture(arrival('alvis',x,y,t),.45,1.65,.61)*rest:0;
    if(inspect){
      // Присматривается к закалке. Клещи остаются в сжатой руке на полосе.
      p.nod+=10*inspect;p.hdx-=.6*inspect;
      if(inspect>.55)p.face=northForge()>=4?'glad':'keen';
    }
    figure('courtAlvis',x,y,-1,poseAt(p,t,5),t,'courtAlvis',fall<.05);
    if(fall<.53 && m?.flash===beat){
      const u=x-COURT_MALLET.offset,c=y-29;
      glow(u,c,40,t,.72*(1-fall/.53));
      for(let i=0;i<(G.calm?4:13);i++){
        const d=fall*(.9+.3*Math.sin(i));
        const dx=d*65*Math.sin(i*12.35),dy=-d*(46+24*Math.cos(i))+110*d*d;
        if(dy<7)pip(u+dx,c+dy,1+(i%2),1,d<.18?'#ffee9d':'#ed8c32');
      }
    }
  }

  let board;
  function gamblers(x,y,t,home) {
    if(!home){
      if(!board){
        const b=new Buf(104,33);
        shelf(b,52,33,37,19);
        board=b.canvas();
        for(const s of [-1,1])board.getContext('2d').drawImage(stoolArt(s),40+s*32,20);
      }
      g.drawImage(board,X(x)-52,Y(y)-33);
    }
    const turn=Math.floor(t/3.6),f=t%3.6,hand=turn%2?1:-1;
    // Кости вылетают по одной. Дальняя летит выше, ближняя догоняет
    // её у сукна. У рыбаков стол без сукна, дерево на пиксель ниже.
    for(const s of [-1,1]){
      const far=s!==hand,rise=f-(far ? .96 : 1.08);
      if(rise<0)continue;
      const air=far ? .37 : .30,u=clamp(rise/air,0,1),v=clamp((rise-air)/.13,0,1);
      // В конце хода игрок подталкивает кости к соседу. Кубики
      // уходят под край лежащего стаканчика перед новой встряской.
      const slide=clamp((f-(far?3.13:3.08))/(far ? .11 : .31),0,1);
      if(slide>=1)continue;
      const a=x+rn(lerp(lerp(hand*10,5*s,u),-12*hand,slide*(2-slide)));
      const z=y-rn(lerp(32,home?25:24,u)+4*u*(1-u)*(far?6:3)+7*v*(1-v));
      const n=(turn*7+s+2+rn(12*u))%6+1;
      pip(a-2,z,5,5,'#b19165');pip(a-2,z,5,4,'#ffecbe');
      if(n%2)pip(a,z+2,1,1,'#481c10');
      if(n>=2)for(const d of [-1,1])pip(a+d,z+2+d,1,1,'#29212b');
      if(n>=4)for(const d of [-1,1])pip(a+d,z+2-d,1,1,'#29212b');
      if(n===6)for(const d of [-1,1])pip(a+d,z+2,1,1,'#29212b');
    }
    for(const s of [-1,1]){
      const moves=s===hand;
      const name=moves && f<.82?'gnShake':moves && f<1.46?'gnThrow':!moves && f>2.8?'gnTalk':'gnSit';
      const p=sample(name,name==='gnThrow'?f-.82:f,name!=='gnThrow');
      if(!moves && f>1.3 && f<2.6)p.nod+=6;
      // Стаканчик у плеча. До конца броска он не проходит сквозь стол.
      p.ax=18;p.ln*=.36;p.hx=-1;p.hdx=.5;
      p.gk=1;p.g1x=15.5;p.g1y=-25.5;p.g2x=12;p.g2y=-21-clamp((6-p.by)*.7,0,3.5);
      if(name==='gnShake'){
        p.g1x=15;p.g1y=-28+(p.wa+34)*.1;p.wa*=.36;
      }else if(name==='gnThrow'){
        const reach=smooth((f-.82)/.14),back=smooth((f-1.08)/.37);
        p.ln=1.5+1.5*reach-1.6*back;
        p.g1x=15+1.5*reach-back;p.g1y=-28+2.5*back;
        p.wa=-12+84*reach-72*back;
      }
      if(f>2.83){
        const pass=moves?smooth((f-2.91)/.19)*(1-smooth((f-3.1)/.32)):
          smooth((f-2.83)/.26)*(1-smooth((f-3.39)/.21));
        p.ln+=pass*(moves?5:3);p.hdx-=pass*2;
        p.g2x+=2*pass;p.g2y+=pass;
        p.g1x+=pass*(moves?5:3.5);
        p.g1y+=pass*(moves?0:1);
        p.wa=lerp(p.wa,moves?0:90,pass);
      }
      // Рыжий горячится сразу. Его сосед ещё раз пересчитывает очки.
      const result=home&&northR()?.diceResult;
      if(result){
        const beat=gesture(t-result.at-(s>0?.37:0),.24,1.68,.78);
        p.nod+=beat*(s>0?13:result.win?11:-13);p.ln+=beat*(s>0?3:-4);
        p.hdy-=beat*(s<0?2:0);
        if(beat>.42)p.face=s>0?'doubt':result.win?'mad':'glad';
      }
      const key=name==='gnThrow'?'gnShake':name;
      figure(s<0?'gunn0':'gunn1',x+32*s,y,-s,poseAt(p,t,s*2+3),t,key,(moves&&f<1.46)||f>2.83);
    }
  }

  /* Старший ворон покрупнее. Клюв, голова, маховые перья и хвост
     движутся отдельно. У двух молодых птиц обычная модель с тракта. */
  const ink=ramp('#090c10 #131827 #202b3d #384566 #536a83 #7c9a9f');
  let rook;
  function rookery(x,y,t,face,home) {
    if(!rook){
      const b=new Buf(97,48);brassChest(b,39,42);
      rook={b:new Buf(144,144),pile:b.canvas()};
    }
    if(!home)g.drawImage(rook.pile,X(x)-39,Y(y)-41);
    const b=rook.b.clear(),d=home?48:19,near=typeof P!=='undefined' && P && Math.abs(P.x-x)<82;
    const c=arrival('raven',x,y,t),gift=near&&northRelics()?gesture(c,.21,1.86,.52):0;
    const call=near&&c>.28&&c<1.16?Math.max(0,Math.sin((c-.28)*19)):0;
    const nod=smooth((Math.sin(t*1.6)-.12)/.77),ruffle=smooth((Math.cos(t*2.7)-.45)/.55);
    const bx=72,by=131-8-.6*Math.sin(t*2),hx=bx+7+3*nod+5*gift,hy=by-10+5*nod-3*call+4*gift;
    for(const s of [-1,1]){
      b.line(bx+s*3,by+3,bx+s*3,131,ink[2]);
      b.line(bx+s*3-1,131,bx+s*3+3,131,ink[1]);
    }
    b.poly([bx-6,by-1,bx-20,by+10+2*ruffle,bx-12,by+12,bx+1,by+3],ink[1]);
    b.line(bx-19,by+10,bx-5,by+3,ink[3]);
    b.ellipse(bx,by,10.5,7.3,ink[0]);
    b.capsule(bx,by,6.3,hx,hy,5.5,ink[1]);
    b.ellipse(hx,hy,6.5,6.3,ink[1]);
    b.path([hx-5,hy-3,hx-2,hy-6,hx+3,hy-6,hx+5,hy-4],ink[3]);
    for(let i=0;i<5;i++){
      const a=bx+1-i*2;
      b.capsule(bx+1,by-4+2*i,3-i*.25,a-5-i,by-3+2*i+ruffle*2-4*gift,.7,ink[i===0?3:2]);
      b.line(a-6-i,by-2+i*2+ruffle*2-4*gift,a,by-3+i,ink[1]);
    }
    b.line(bx-3,by-4,bx-9,by-1,ink[4]);
    b.path([hx+3,hy+2,hx+5,hy+3+call,hx+11,hy+3+4*call],metal[1],2);
    b.poly([hx+3,hy-2,hx+11,hy,hx+14,hy+3,hx+4,hy+2],metal[3]);
    b.line(hx+5,hy-1,hx+11,hy,metal[4]);
    b.line(hx-1,hy-2,hx+3,hy-2,ink[0]);
    if(t%3.23>.11){
      b.ellipse(hx+2,hy-1,1.8,1.6,mint[3]);b.set(rn(hx+2),rn(hy-1),ink[0]);
      b.set(rn(hx+1),rn(hy-2),mint[5]);
    }
    b.path([bx+1,by-7,bx+5,by-3,bx+10,by-2,bx+12,by-3],brass[3]);
    diamond(b,bx+9,rn(by),3,4,brass[4],mint[3]);
    if(home)for(const [a,h] of [[-48,68],[48,85]]){
      const u=t+a*.47,k=face<0?-a:a;
      ravenArt(b,bx+k,131-h+d,{open:0,tilt:0,up:0,tip:0,bob:Math.sin(u*2)*.5,
        puff:.4+.25*Math.cos(u*2),look:k>0?-1:1,nod:.62*Math.max(0,Math.sin(u)),
        lid:(t+10+a*.07)%2.9<.13?0:1,caw:a<0?call:0});
    }
    rook.cv=b.canvas(rook.cv);
    g.save();g.translate(X(x),Y(y)-d);g.scale(face,1);g.drawImage(rook.cv,-bx,-131);g.restore();
  }

  // Те же точки хвата, что у оружия рыцаря. Рука закрывает рукоять,
  // и при повороте предмет проходит через те же координаты, что кулак.
  function heldTool(w,h,x,y,art){
    const b=new Buf(w,h);
    art(b);
    return {b,px:x+.5,py:y+.5,len:w-x,hw:2};
  }
  const tongs=heldTool(20,16,3,12,b=>{
    for(const d of [-1,1]){
      const path=[1+d*2,14+d,10,7,13+d*2,4+d*2,16+d,2+d*2];
      b.path(path,metal[1],3);b.path(path,metal[4]);
    }
    b.rect(9,6,3,3,brass[2]);b.set(10,7,brass[5]);
    b.rect(14,1,5,3,madder[5]);b.rect(15,1,3,2,brass[4]);b.set(17,1,brass[6]);
  });
  const letter=heldTool(10,9,3,7,b=>{
    b.rect(0,0,10,8,pearl[0]);b.rect(1,1,8,6,pearl[4]);
    b.path([1,1,5,4,8,1],pearl[2]);b.rect(5,1,1,6,madder[2]);
    b.rect(4,3,3,2,madder[4]);b.set(6,3,brass[5]);
  });
  const spindle=heldTool(9,20,4,12,b=>{
    b.rect(3,0,2,20,ash[4]);b.rect(4,1,1,18,ash[7]);
    b.ellipse(4,6,3,4,pearl[2]);b.rect(2,3,4,5,pearl[4]);
    b.line(2,6,5,4,pearl[5]);b.rect(0,9,9,1,ash[3]);b.rect(1,8,7,1,brass[3]);
  });
  const geirFlask=heldTool(10,15,4,3,b=>{
    b.rect(3,0,4,7,moss[2]);b.rect(3,0,4,2,ash[6]);b.rect(2,5,6,2,brass[3]);
    b.ellipse(4.5,10,4.5,4.5,moss[1]);b.ellipse(4.5,10,3.8,3.5,moss[3]);
    b.rect(2,8,3,3,moss[5]);b.set(3,8,pearl[5]);b.rect(5,12,2,1,moss[4]);
  });
  const huntingBow=heldTool(11,35,1,17,b=>{
    b.line(9,1,9,33,pearl[2]);
    for(const d of [-1,1]){
      const limb=[1,17,1,17+d*6,3,17+d*11,8,17+d*15,9,17+d*17];
      b.path(limb,ash[4],2);b.path(limb,ash[6]);
      b.line(6,17+d*14,9,17+d*16,pearl[4]);
      b.rect(0,17+d*4,3,1,brass[4]);
    }
    b.rect(0,14,3,7,ash[2]);b.rect(1,14,1,7,ash[5]);
  });
  const pail=heldTool(11,13,5,0,b=>{
    b.path([0,5,2,1,5,0,8,1,10,5],metal[4]);
    b.rect(1,5,9,8,ash[5]);
    for(const z of [2,4,7])b.rect(z,5,1,8,ash[6]);
    for(const n of [5,11])b.rect(0,n,11,1,metal[4]);
    b.rect(3,5,4,1,brass[5]);
  });
  const tankard=heldTool(14,12,0,6,b=>{
    b.path([5,3,0,3,0,9,5,9],brass[3],2);
    b.rect(5,2,9,10,ash[3]);b.rect(6,2,7,9,ash[5]);
    for(const z of [7,10])b.rect(z,3,1,7,ash[6]);
    for(const n of [3,9])b.rect(5,n,9,1,brass[4]);
    b.rect(5,1,9,2,pearl[5]);b.rect(6,0,4,1,pearl[5]);b.rect(10,2,2,3,pearl[5]);
  });

  function showTool(t,period,duration,away){
    const u=t%period;
    return away*smooth(u/.4)*smooth((duration-u)/.48);
  }
  function stepAtDoor(p,face){
    const keeper=northR()?.keeper;
    if(keeper?.stride>.01){
      const q=keeper.phase*face,c=keeper.stride*Math.cos(q),s=keeper.stride*Math.sin(q);
      p.f1x-=s*4;p.f2x+=s*4;p.f1y-=3*Math.max(0,c);p.f2y+=3*Math.min(0,c);
      p.hy-=1.4*Math.abs(c);p.ln-=s*3;p.stepping=true;
    }
  }
  function refugeFolk(id,x,y,face=1,climbing=false){
    const t=clock(),home=LAND.id==='refuge',near=P && Math.abs(P.x-x)<60;
    if(!onscreen(x,id==='snorri'?130:88))return;
    if(!face)face=1;
    const T=G.taken,s=northR();
    const distance=LAND.north?Math.max(Math.abs(P.x-x),Math.abs(P.y-y)):Math.abs(P.x-x);
    const away=smooth((distance-60)/22);
    switch(id){
      case 'ferrier': ferrier(x,y,face,t); break;
      case 'disa':{
        const k=Math.cos(t*2.7),high=showTool(t,5.5,2.1,away);
        const p=poseAt(pose({ln:-1+high,hdx:-1,ax:18,ay:-8,gk:1,g1x:14+k*.7,g1y:-24+k-9*high,ab:4,
          arm9:tongs,wa:8-6*high,bx:2,by:7,bb:3,nod:lerp(-1+(7+k*2)*away,-7,high),f1x:10,f2x:-7}),t,6);
        // Провожает Искру взглядом от полозьев до карниза.
        if(s?.castTime>0){
          const foal=shopFlight(5.1-s.castTime),watch=smooth((y-foal.y-SMELT.stand)/42);
          p.nod-=17*watch;p.ln-=5*watch;p.g1y+=4*watch;
          if(watch>.5)p.face='folkUp';
        }else if(T.slagSeed&&!T.slagCast){
          const feather=gesture(arrival(id,x,y,t),.37,1.76,.53);
          p.g1y+=3*feather;p.bx+=8*feather;p.by-=6*feather;p.op2=feather;
          if(feather>.47)p.face='wow';
        }
        stepAtDoor(p,face);
        figure(id,x,y,face,p,t);
        break;
      }
      case 'torhild':{
        const k=Math.cos(t*2.9),high=showTool(t,6.55,2.33,away);
        const p=poseAt(pose({ln:-1+high,ax:18,ay:-8,gk:1,g1x:15+k*.5,g1y:-26+k-10*high,ab:4,
          bx:2,by:7,bb:3,nod:lerp(-1+(6+k*3)*away,-9,high),f1x:9,f2x:-6}),t,6);
        // При ответе дочери подносит ключ к сердцу. Цепочка затихает.
        const reply=T.skyReply?gesture(arrival(id,x,y,t),.64,2.52,.83):0;
        p.g1x-=9*reply;p.g1y-=reply;p.wback=reply>.1;p.nod+=12*reply;p.ln-=2*reply;
        if(reply>.55)p.face='glad';
        stepAtDoor(p,face);
        const f=figure(id,x,y,face,p,t);
        const u=rn(f.wx(f.hand[0])),v=rn(f.wy(f.hand[1]))+1;
        // Ключ раскачивается на медной цепочке и в нижней точке не цепляет землю.
        const swing=face*.25*Math.cos(t*2.9+1)*(1-reply);
        for(let i=0;i<6;i++){
          const dx=rn(i*swing),z=v+2*i;
          pip(u+dx-1,z,3,2,i%2?'#724325':'#c88348');
          pip(u+dx,z,1,1,'#ffec92');
        }
        const a=u+rn(6*swing);
        pip(a-3,v+12,7,5,'#40251d');pip(a-2,v+12,5,4,'#e6ad58');pip(a-1,v+13,3,2,'#8bdac8');
        pip(a,v+16,1,5,'#d38942');pip(a+(face<0?-3:0),v+19,4,2,'#d38942');
        break;
      }
      case 'vigdis':{
        const k=Math.sin(t*2.35);
        const p=poseAt(pose({ln:1+away,ax:17,ay:-3,gk:1,g1x:14+k*.8,g1y:-21+k+(-5+.8*k)*away,
          arm9:letter,wa:-6+5*away,ab:4,bx:3,by:6,bb:4,nod:-1+13*away+3*k,f1x:9,f2x:-4}),t,6);
        if(s?.mail>0){
          // Письмо уже на лапке стрижа. Кисть остаётся раскрытой.
          const wave=gesture(4-s.mail,.27,2.63,1.21);
          p.bare=true;p.op1=1;p.g1y-=12*wave;p.g1x+=3*wave;
          p.ln-=4*wave;p.nod-=17*wave;
          if(wave>.42)p.face='folkUp';
        }
        stepAtDoor(p,face);
        figure(id,x,y,face,p,t);
        break;
      }
      case 'silkRagna':case 'silkGeir':case 'silkAslaug':{
        const r=id==='silkRagna',a=id==='silkAslaug',k=Math.sin(t*2.7+3);
        if(climbing){
          // Конец свисающей из свода верёвки проходит между ладонями.
          // Корпус отклонён назад, кисти поочерёдно тянутся над лицом.
          const q=Math.sin(t*12);
          thread(x,y-41,x+face,y-27,'#d0bfa5');
          const p=pose({ln:-6,hx:-1,hy:-3,hdx:-2,nod:-8,ax:18,ay:-11,wback:true,bx:-.1,by:-10,
            gk:1,g1x:1,g1y:-35-q*3,g2x:1,g2y:-35+q*3,ab:4,bb:4,bare:true,stepping:true,
            f1x:9+3*q,f1y:-6-q*5,f2x:-6+4*q,f2y:-6+q*5,sway:q*1.6});
          figure(id,x,y,face,p,t,id+'-climb');break;
        }
        const p=poseAt(pose({ln:1+away,ax:17,gk:1,g1x:14.5+k,g1y:-21-(r?3:1)*k,
          arm9:r?spindle:a?huntingBow:geirFlask,wa:r?7*k:0,ab:4,bx:r?8:4,by:7,bb:4,
          nod:-1+13*away+3*k,f1x:10,f2x:-4}),t,a?3:r?5:1);
        // У костра пряха вытягивает нить, лекарь предлагает отвар
        // раненому, а стрелок опускает лук, узнав своего.
        const visit=s?.rescues?.some(q=>q.a.id===id&&q.t<.73)?Infinity:arrival(id,x,y,t);
        let pull=0;
        if(r){
          pull=gesture(visit,.74,2.15,.85);
          p.wa*=1-pull;p.g1x+=2*pull;p.g1y+=3*pull;
          p.g2x=7-5*pull;p.g2y=-17-5*pull;p.nod+=3*pull;
          if(pull>.6)p.face='keen';
        }else if(a){
          const ease=gesture(visit,.42,2.22,.81);
          p.wa=18*ease;p.g1y-=2*ease;p.by-=2.5*ease;p.bx-=1.5*ease;
          p.nod+=9*ease;p.ln-=4*ease;p.wback=ease>.1;
          if(ease>.54)p.face=G.bossDead?'tired':'wink';
        }else if(P.hp<maxHp()&&!s?.once?.['bundle-silkGeir']){
          const offer=gesture(visit,.43,2.54,.9);
          p.g1y-=8*offer;p.g1x+=3*offer;p.ln+=3*offer;p.op2=offer;p.wback=offer>.1;
          if(offer>.55)p.face='sad';
        }
        const f=figure(id,x,y,face,p,t);
        if(pull>.1)thread(f.wx(f.hand2[0]),f.wy(f.hand2[1]),f.wx(f.hand[0]),f.wy(f.hand[1])-5,'#edd3ac');
        break;
      }
      case 'tova':{
        const snug=lerp(Math.sin(t*2)*.6,Math.sin(t*.84)*2,away);
        const p=poseAt(pose({ln:4,hy:.3,ax:15,gk:1,g1x:13,g1y:-18-1.5*snug,arm9:pail,wa:0,
          ab:4,bx:4,by:7,bb:4,nod:-2+(12+snug*2)*away,f1x:9,f2x:-4}),t,6);
        if(T.pupSafe){
          const pat=gesture(arrival(id,x,y,t),.49,2.12,.78);
          p.nod+=16*pat;p.hy+=2*pat;p.ln+=6*pat;
          p.bx+=9*pat;p.by+=5*pat;p.op2=pat;p.g1y-=2*pat;p.g1x+=5*pat;p.wback=pat>.1;
          if(pat>.42)p.face='glad';
        }
        figure('wildTova',x,y,face,p,t);break;
      }
      case 'tumi':{
        // Колокольчик со свободной стороны не задевает бороду и щит гостя.
        const note=home&&s?.bells?s.bells.reduce((max,v)=>Math.max(max,v),0):0;
        const hello=arrival(id,x,y,t);
        const strike=note>0?gesture(.74-note,.09,.48,.32):
          gesture(hello-.18,.16,.69,.36);
        const p=poseAt(pose({ln:1.5,ax:-10,gk:1,g1x:-13,g1y:-22-5*strike,
          ab:-4,bx:5,by:7,bb:4,nod:7-6*strike,f1x:9,f2x:-4}),t,6);
        if(note>.25){
          p.nod-=15*strike;p.by-=4*strike;p.op2=strike;
          p.face='folkUp';
        }
        const a=figure('courtTumi',x,y,face,p,t);
        const u=rn(a.wx(a.hand[0])),v=rn(a.wy(a.hand[1]))+1,edge='#392316';
        pip(u-1,v+1,3,5,edge);pip(u-2,v+3,5,4,edge);pip(u-3,v+5,7,5,edge);
        pip(u-4,v+8,9,4,edge);pip(u-5,v+9,11,2,edge);pip(u-1,v+11,4,2,edge);
        pip(u,v,1,7,'#a5783e');pip(u-2,v+5,5,5,'#8e5531');pip(u-1,v+4,3,5,'#dca650');
        pip(u-3,v+8,7,1,'#ad6325');pip(u-2,v+6,1,3,'#e7a14a');pip(u-1,v+5,1,3,'#ffe898');
        pip(u-4,v+9,9,2,'#ac6426');pip(u-3,v+9,7,1,'#f7ce7f');pip(u,v+11,2,1,'#fbebbf');
        break;
      }
      case 'innHost':{
        // Узнал оберег сына — замолк. Первый тост после возвращения
        // оберега длится чуть дольше обычного.
        const grief=T.sonToken&&!T.sonHome?1-away:0;
        const toast=gesture(arrival(T.sonHome?'toast':id,x,y,t),.36,T.sonHome?2.54:1.55,.59)*(1-grief);
        const p=poseAt(pose({ln:1,hy:0,hdx:-1,ax:17,ay:-4,gk:1,g1x:13,g1y:-25-7*toast,ab:4,
          arm9:tankard,wa:0,bx:5,by:7,bb:7,nod:2+Math.sin(2*t)*4,f1x:7,f2x:-5}),t,6);
        p.nod+=14*grief-6*toast;p.g1y+=7*grief;p.g1x-=5*grief;
        p.by-=3*grief;p.ln+=4*grief;
        if(grief>.5)p.face='sad';
        else if(toast>.5)p.face=T.sonHome?'shut':'glad';
        figure('innHost',x,y,face,p,t);break;
      }
      case 'ranveig':{
        // Огонь с внешней стороны, свободной рукой приветствует гостя.
        const close=smooth((43-Math.abs(P.x-x))/23);
        const p=poseAt(pose({ln:1,hx:-1.6*close,ax:-10,gk:1,g1x:-14,g1y:-24+Math.cos(t*2)+1.6*close,
          ab:-5,bx:3.5+close*Math.cos(t*1.7),by:5,bb:5,op2:.36,
          nod:6+Math.sin(1.7*t)*3,f1x:6,f2x:-4}),t,6);
        p.ln-=1.6*close;
        p.nod*=1-.8*smooth((55-Math.abs(P.x-x))/25);
        if(home&&G.stain?.n){
          const vigil=gesture(arrival(id,x,y,t),.81,2.7,1);
          p.g1y-=7*vigil;p.by-=3*vigil;p.nod+=11*vigil;
          if(vigil>.46)p.face='sad';
        }
        const a=figure('courtRanveig',x,y,face,p,t);
        const u=rn(a.wx(a.hand[0])),v=rn(a.wy(a.hand[1]))-3;
        pip(u-5,v,11,2,'#8e5c27');pip(u-4,v,8,1,'#ffcb71');
        pip(u-2,v-10,4,10,'#c2af8c');pip(u-2,v-9,1,7,'#fce5b5');
        pip(u-1,v-12,1,2,'#38241a');
        fireWax.put(X(u-1),Y(v-11),.19,.83);
        glow(u-1,v-14,48,t,.72);break;
      }
      case 'helga': {
        const visit=arrival(id,x,y,t);
        const name=visit<2.9?'hTalk':'hIdle',p=sample(name,visit<2.9?visit:t,true);
        // На тракте и в лавке пестик идёт по ободу ступки. При встрече
        // Хельга прижимает её к поясу, при развороте на миг опускает.
        const hold=smooth((58-Math.abs(P.x-x))/28);
        const say=name==='hTalk'?smooth((4-p.by)/8):0;
        const sniff=name==='hIdle'?smooth((10-p.ay)/5):0;
        p.ln=lerp(p.ln*.58,-3.3,hold);p.nod*=1-.45*hold;
        p.hx-=2*hold;p.hdx-=hold;
        const a=figures.get('helga');
        const turn=a?.landId!==LAND.id?0:a.face!==face?1:smooth(1-(t-(a.turnT??-9))/.1);
        p.bx=lerp(17,p.bx,hold);p.by=lerp(-8,p.by,hold);
        p.gk=1;p.g1x=lerp(8.7+sniff,-1.8,hold)+1.7*turn;
        p.g1y=-12.5-1.6*say-4*sniff*(1-hold)+6*turn;
        const wound=P.hp<maxHp()/2?hold*gesture(visit,.32,2.45,.57):0;
        p.nod+=13*wound;p.ln+=2*wound;p.g1y+=4*wound;
        if(wound>.61)p.face='sad';
        const rub=t*6.6,tilt=120+5*Math.sin(rub);
        p.item='pestle';p.ia=tilt;
        p.g2x=p.g1x+3.4+Math.cos(rub)-7*Math.cos(tilt*RAD);
        p.g2y=p.g1y-7+.52*Math.sin(rub)-7*Math.sin(tilt*RAD);
        figure('helga',x,y,face,poseAt(p,t,3),t,name);
        break;
      }
      case 'una': {
        if(home){weaver(x,y,face,t);break;}
        const name=near && t%6<1.7?'uTalk':'uIdle';
        figure('una',x,y,face,poseAt(sample(name,t,true),t,5),t,name);
        break;
      }
      case 'snorri': {
        const spot=hitch(x,y,home);
        if(spot)packGoat(...spot,t);
        const visit=LAND.north?arrival(id,x,y,t):near?t%6:Infinity;
        const laugh=LAND.north?BAG.goods.cake&&spot&&visit<1.6:visit<1;
        const name=laugh?'snLaugh':visit<3?'snTalk':'snIdle';
        const p=poseAt(sample(name,LAND.north&&visit<3?visit:t,true),t,5);
        if(LAND.north&&laugh&&p.jaw>.45)p.face='glad';
        // В лавке Снорри держит раскрытую ладонь ниже чаши весов.
        if(home&&name==='snTalk')p.by+=3*(p.op2||0);
        // Лавочник опирается на посох, даже когда откидывается от смеха.
        if(p.ln<0)p.ln*=.36;
        Object.assign(p,{gk:1,g1x:home?13.1:14,g1y:home?-14.75:-17,ax:19,ay:9,tw:.6,wa:-90,wl:home?.86:1});
        figure(home?'courtSnorri':'snorri',x,y,face,p,t,name);
        break;
      }
      case 'astrid': {
        const visit=arrival(id,x,y,t),bell=s?.bellTime||0;
        const name=bell?'nWhat':visit<2?(T.saltHome?'nTalk':'nWhat'):'nIdle';
        const p=poseAt(sample(name,bell?1.38-bell:visit<2?visit:t,true),t,3);
        if(bell){
          const listen=gesture(1.38-bell,.21,1.38,.42);
          p.nod+=listen*(T.saltHome?10:-21);
          if(listen>.45)p.face=T.saltHome?'sad':'folkUp';
        }
        figure('astrid',x,y,face,p,t,name);break;
      }
      case 'gudrun': runekeeper(x,y,face,t);break;
      case 'alvis': blacksmith(x,y,face,t,home);break;
      case 'yorunn': gravedigger(x,y,face,t);break;
      case 'dice': gamblers(x,y,t,home);break;
      case 'leiv': trickster(x,y,face,t);break;
      case 'raven': rookery(x,y,t,face,home);break;
    }
  }
  return {refugeArt,refugeScene,refugeFolk,refugeHitch:hitch,folkGaze};
})();
