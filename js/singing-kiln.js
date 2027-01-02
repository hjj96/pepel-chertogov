'use strict';
/* Духовая печь. Старший мастер вырезал в руднике лик Короля.
   У здешней работы вместо короны три флейты, вместо бороды — регистр. */
const KILN={x:2139,heads:[[-22,132],[0,152],[22,136]],steel:ramp('#140f19 #211b21 #31262a #463637 #624a42 #806455 #9d7f63 #bc9c78')};
function kilnShade(i,n){
  const u=i/n;
  return !i||i===n-1?0:u<.19?2:u<.57?3:u<.66?4:u<.75?5:u<.87?4:2;
}
function kilnPipe(b,x,y,w,h,vertical=true,r=SMELT.bronze){
  const n=vertical?w:h,W=vertical?h:w;
  for(let i=0;i<n;i++){
    const k=kilnShade(i,n);
    if(vertical)b.rect(x+i,y,1,W,r[k]);
    else b.rect(x,y+i,W,1,r[k]);
  }
  for(const a of [1,W-6]){
    if(vertical)slagBand(b,x+rn(n*.5),y+a,n+4,r);
    else{
      b.rect(x+a,y-2,6,n+4,r[1]);b.rect(x+a+1,y-1,4,n+2,r[4]);
      b.rect(x+a+1,y+1,4,2,r[6]);
    }
  }
}
function kilnMouth(b,x,y){
  const s=KILN.steel,m=SMELT.plate,c=SMELT.bronze;
  // Две половины отлиты из одной формы. Правая чуть светлее от
  // столба расплава. Каждая грань имеет свой скол.
  function half(d){
    const P=(p,i,r=s)=>{
      const pts=p.map((q,j)=>j%2?y+q:x+q*d);
      const k=i===0?0:Math.min(i+(d>0),6);
      b.poly(pts,(u,v)=>r[clamp(k+Number(vnoise(u/11,v/9,133)>.69)-Number((v-u*d)%31===0&&i!==0),0,7)]);
    };
    const L=(p,i,r=s,w=1)=>b.path(p.map((q,j)=>j%2?y+q:x+q*d),r[i],w);
    // Витой рог и медные обручи.
    P([32,-96,53,-119,72,-126,91,-118,99,-103,95,-88,85,-80,73,-80,65,-89,76,-88,81,-98,76,-108,66,-108,54,-87],0);
    P([36,-96,55,-118,72,-124,90,-116,97,-103,93,-90,83,-82,74,-82,68,-87,78,-86,84,-98,77,-110,65,-110,53,-90],3,c);
    L([43,-99,57,-117,72,-123,89,-115,96,-103],6,c,2);
    L([51,-94,65,-113,78,-111,85,-98,81,-90],1,c,3);
    for(const z of [[52,-114,62,-104],[65,-122,68,-111],[83,-118,79,-109],[95,-108,84,-102],[95,-96,84,-98],[86,-83,80,-90]]){
      L(z,1,c,2);L([z[0]+1,z[1],z[2]+1,z[3]],5,c);
    }
    // Расширенный раструб у основания рога. Внутреннюю половину
    // фланца прячет лицевая отливка, на ободе две заклёпки.
    P([37,-105,49,-117,66,-98,53,-83,37,-86],0);
    P([41,-104,49,-114,63,-98,53,-86,43,-88],3,m);
    L([43,-106,49,-113,61,-99],6,m);
    L([48,-109,59,-97,54,-91],2,m,2);
    for(const [a,z] of [[50,-109],[59,-98]]){
      b.rect(x+d*a-1,y+z-1,3,3,m[0]);b.set(x+d*a,y+z-1,c[6]);b.set(x+d*a,y+z,c[4]);
    }
    P([0,-127,42,-120,54,-100,53,-60,41,-39,26,-32,0,-31],0);
    P([0,-124,42,-118,51,-100,51,-61,40,-41,25,-36,0,-33],3);
    P([40,-116,51,-98,49,-61,33,-47,27,-78],1);
    P([0,-121,34,-112,41,-96,36,-78,0,-79],2);
    P([8,-93,40,-99,34,-77,14,-77],0);
    P([11,-92,36,-96,30,-82,11,-83],1,m);
    P([8,-80,21,-78,48,-85,41,-72,23,-60,11,-63],4);
    L([16,-78,24,-78,45,-84],6);
    P([5,-96,15,-110,39,-112,53,-94,39,-99,14,-94,5,-91],0);
    P([7,-96,16,-108,38,-110,48,-99,37,-102,11,-94],4);
    L([10,-98,19,-107,36,-109,46,-101],6);
    // Регистр и раструб.
    P([0,-68,12,-73,25,-69,40,-50,37,-34,0,-33],0);
    P([0,-64,12,-68,20,-65,33,-48,32,-39,0,-39],1,c);
    P([0,-105,7,-96,7,-84,14,-77,10,-70,0,-66],4);
    L([0,-105,8,-96,8,-84,14,-77,10,-70,0,-66],1);
    P([2,-66,12,-76,27,-70,42,-56,46,-43,36,-47,32,-55,19,-61,12,-59],0);
    P([4,-66,13,-74,26,-68,40,-56,43,-48,38,-50,30,-58,17,-64,11,-61],3,c);
    L([9,-66,15,-70,27,-65,38,-55],5,c,2);
    b.rect(x+d*48-4,y-78,9,20,c[1]);b.rect(x+d*48-2,y-77,5,16,c[4]);
    b.set(x+d*48,y-74,c[7]);
    L([0,-124,41,-120,50,-101],5);
    for(let i=1;i<=3;i++){
      const a=i*6;
      L([a,-55+i*3,a,-40],4,c,3);L([a+1,-55+i*3,a+1,-40],6,c);
    }
  }
  half(-1);half(1);
  b.rect(x-1,y-97,2,28,s[6]);
  b.ellipse(x,y-113,10,10,c[1]);b.ellipse(x,y-113,8,8,c[4]);
  b.ellipse(x,y-113,6,6,s[1]);hammerSign(b,x,y-114,.91,c);
}
function singingKiln(b,at){
  const x=KILN.x,y=at(x),R=rng(621),r=KILN.steel,m=SMELT.plate;
  // Заслон от сквозняка. Уберём свет за сундуком, оставим
  // решётку вытяжки и полированный верх порога.
  const lo=2026,hi=2282;
  for(let i=lo;i<hi;i++){
    const v=at(i),t=rn(y-74-47*smooth(1-Math.abs(x-i)/93));
    b.rect(i,t,1,v-t+5,r[1]);
  }
  facedWall(b,lo,hi,y+3,y-74,510,{lo:1,h:17});
  zigBelt(b,lo,hi,y-77,12,784,{lo:2});
  for(const u of [2055,2268])facedPost(b,u,at(u)+1,17,89,u+61,{r,lo:2});
  for(let i=2073;i<2201;i+=15){
    b.rect(i,y-36,10,30,r[0]);b.rect(i+2,y-34,6,26,r[1]);
    b.rect(i+9,y-36,1,29,r[3]);
  }
  // Низкие барабаны в стене. Боковая магистраль проходит над
  // сундуком и заканчивается точно у корпуса заслонки.
  // Три малых отвода входят в печь через кладку. Правый
  // возвращается из нижнего барабана за бочкой в высокий.
  kilnPipe(b,2019,at(2013)-28,20,10,false,m);
  kilnPipe(b,2263,at(2285)-39,44,10,false,m);
  for(const [u,h] of [[2013,49],[2285,51],[2311,75]]){
    const v=at(u);
    kilnPipe(b,u-10,v-h,21,h,true,m);
    b.rect(u-9,v-h+7,18,3,r[1]);
  }
  // Фланец утоплен в кладку. На повороте блик огибает колено
  // и без ступеньки выходит к штоку заслонки.
  const metal=SMELT.bronze,tap=SMELT.throat,turn=tap-8;
  b.rect(2186,y-54,12,25,m[0]);b.rect(2187,y-53,10,23,m[2]);
  b.rect(2187,y-53,10,1,m[4]);
  for(const z of [-51,-32])for(const u of [2188,2194]){
    b.rect(u,y+z,2,2,m[1]);b.set(u,y+z,m[6]);
  }
  kilnPipe(b,2190,y-47,turn-2190,11,false);
  for(let i=0;i<11;i++)b.rect(tap+5-i,y-34,1,26,metal[kilnShade(i,11)]);
  for(let i=0;i<=13;i++)for(let j=1;j<=13;j++){
    const layer=13-rn(Math.hypot(i,j));
    if(layer>=0&&layer<=10)b.set(turn+i,y-34-j,metal[kilnShade(layer,11)]);
  }
  for(const [u,h] of KILN.heads){
    kilnPipe(b,x+u-7,y-h-25,15,h-64,true,SMELT.plate);
    slagBand(b,x+u,y-h-24,23);
    b.rect(x+u-6,y-h-15,12,5,m[0]);
    b.rect(x+u-5,y-h-11,10,1,SMELT.seam[4]);
  }
  kilnMouth(b,x,y);
  for(let j=0;j<20;j++){
    const u=R.int(2015,2309),v=at(u);
    if(Math.abs(x-u)<74)continue;
    b.rect(u,v-R.int(1,4),R.int(1,6),4,r[R.int(2,5)]);
  }
}
SFX.slagPipes=(v,p,a)=>{
  for(let i=0;i<3;i++){
    const f=[196,293.66,392][i],d=[1.92,1.55,1.28][i],dl=i*.38;
    for(let n=1;n<4;n++)a.o({w:'sine',f:f*n*.96,f2:f*n,d,dl,a:.091,v:v*.145/(n*n),pan:p,trem:2.6,echo:.16});
    a.n({type:'bandpass',f:f*2.7,f2:f*4.8,q:6,d,dl,a:.08,v:.021*v,pan:p});
  }
};
function kilnWhistle(s,again=false){
  s.steam=3.23;
  snd('slagPipes',KILN.x,.88);snd('hiss',SMELT.throat,.51);
  if(!again&&G.taken.slagCast&&!G.won.forge)later(2.35,()=>{
    if(northR()!==s)return;
    northTell('Искра подал голос. Когда Сурт возьмётся за чистый огонь, конёк придёт на помощь.',6);
    snd('neigh',P.x,.55);
  });
}
function kilnValve(s,x,y,t,done){
  const k=smooth((3.22-(s.steam||0))/.49),a=done?-.66+1.4*k:-.66;
  const z=done?'#65b4c3':'#c0773b';
  northPixel(x-14,y-7,29,7,'#25161a');northPixel(x-13,y-6,27,3,z);
  northPixel(x-6,y-23,13,16,'#3b2b25');northPixel(x-2,y-23,5,16,z);
  for(let i=0;i<7;i++){
    const b=a+i*TAU/7,u=x+rn(11*Math.cos(b)),v=y-23+rn(11*Math.sin(b));
    const q=b+TAU/7,r=x+rn(11*Math.cos(q)),h=y-23+rn(11*Math.sin(q));
    northLine(x-1,y-24,u-1,v-1,'#23141e',3);northLine(x,y-23,u,v,z);
    northLine(u-2,v-2,r-2,h-2,'#241820',5);northLine(u-1,v-1,r-1,h-1,z,3);
    northLine(u,v-1,r,h-1,done?'#d4f9ff':'#f3bf62');
  }
  northPixel(x-3,y-26,7,7,'#382423');northPixel(x-2,y-25,5,4,z);
  northPixel(x-1,y-25,2,2,'#fff6bb');
}
function kilnAlive(s,X,Y,w){
  const x=X(KILN.x),y=Y(ground(KILN.x));if(x<-149||x>w+149)return;
  const t=G.ft,done=northTaleDone('forge'),m=s.steam||0;
  const active=done&&m>0,u=3.23-m;
  for(const d of [-1,1]){
    const a=x+d*23-4;
    northPixel(a-4,y-91,18,6,'#260f16');
    const k=done?'#6cb7cb':'#b94921',edge=done?'#c6f7ff':'#ffd46b';
    const f=clamp(rn((P.x-KILN.x)/54),-4,4);
    northPixel(a-3,y-91,15,4,k);
    northPixel(a+2+f,y-91,5,active?6:3,edge);northPixel(a+4+f,y-91,1,3,'#ffffee');
    if(!G.calm)glowAt(g,a+4+f,y-89,17,done?'112,192,223':'246,117,43',.2+.07*Math.sin(t*3));
  }
  for(const [j,[v,h]] of KILN.heads.entries()){
    const k=active?u-j*.38:1e4,a=x+v,b=y-h-27;
    if(k<.1||k>2.6)continue;
    g.save();
    const rise=Math.sin(Math.PI*(k-.1)/2.5);
    for(let i=0;i<27;i++){
      const n=(G.ft*1.41+i*.127)%1,w=rn(7+n*14);
      g.globalAlpha=rise*(1-n)*.46;
      northPixel(a+Math.sin(j*3+i*8+n*4)*6+n*n*29-w*.5,b-n*70,w,3+rn(8*n),'#b2d8d9');
    }
    g.restore();
    addLight(KILN.x+v,ground(KILN.x)-h-20,49,'#7ecddd',.6*rise,.15);
  }
  for(let i=-21;i<=21;i++){
    const a=rn(6+3*Math.sin(i*.65+t*7)+(active?4*Math.sin(u*19):0));
    const h=clamp(rn(a*(1-Math.abs(i)/31)),1,11);
    if(Math.abs(i)%6<2||Math.abs(i)%6===5)continue;
    northPixel(x+i,y-39-h,1,h,done?'#538497':'#ba421a');
    northPixel(x+i,y-41,1,2,done?'#96eaee':'#ffc33c');
  }
  addLight(KILN.x,ground(KILN.x)-43,113,done?'#53aed4':'#ff751b',active?.61:.33+.05*Math.sin(t*2.66),.16);
}
