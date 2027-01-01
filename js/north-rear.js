'use strict';
/* Дома стоят между четырьмя далями и дорогой, на разном удалении.
   Стены, крыши, цепи и окна хранятся отдельно от панорамы. Благодаря этому
   при шаге героя из-за ствола выходит окно, из-за крыши — другая крыша. */
const NORTH_REAR = {
  refuge:'gable:535 loft:1622',
  inn:'gable:1045 tower:3236,4510 ruin:1475,2590,5420,6867 palisade:1450,3286,3734,4021,4471,4842 chapel:6104',
  harvest:'millhouse:913 barn:2244 loft:3995 palisade:4407 ruin:4760 kiln:5206',
  barrows:'chapel:650,2340 ruin:1195,2760,3670 barge:4997 belfry:2940',
  wild:'giant:209,682,1096,1481,1740,2186,2391,2722,3882,4277,4623,4966,5365,5884,6130 loft:361,935,1398,1887,2271,2967,4114,5491 gable:555,1170,2077,2616,4210,5098 ruin:3218,3652,4699,5678 palisade:887,1255,2018,2491,3515,4018,5533',
  web:'giant:228,588,845,1201,1530,1824,2221,2677,2966,3276,3786,4203 ruin:371,950,1877,2114,3081,3605 loft:681,1263,1965,2484,3359 chapel:1703,2877',
  pass:'',
  isles:'',
  storm:'',
  ring:'lodge:277,646,953 rail:143,335,515,702,873,1018',
  mine2:'pit:175,527,1088,1267,1625,1974,2437,2788,3164,3606,3825,4233,4650 kiln:357,732,1499,2084,2977,4015,4441',
  twins:'arcade:237,641,1065 ruin:469,875',
  forge:'',
  throne:''
};
const northRear = (() => {
  const WD=HUE.wood, FE=HUE.iron, AS=HUE.carve, GILT=ramp('#2d1f15 #67401c #936029 #cf984d #efd18d'),
    RED=ramp('#280f12 #47191c #762320 #9a4031 #ca7950'), ON=hex('#ffcc70'), DARK=hex('#141317'),
    SNOW=ramp('#384557 #54697e #90acb8 #bdd0d4 #e7eddf');
  function cross(b,x,y,X,Y,size=4) {
    b.line(x,y,X,Y,WD[1],size+2);
    b.line(x,y,X,Y,WD[3],size);b.line(x,y-1,X,Y-1,WD[5],1);
  }
  function windowAt(q,x,y,w,h,lit){
    const b=q.b,r=WD;
    b.rect(x-3,y-3,w+6,h+7,r[0]);b.rect(x-2,y-2,w+4,h+5,r[4]);
    b.rect(x-3,y+h+1,w+7,2,r[6]);b.rect(x-2,y-2,w+4,1,r[5]);
    b.rect(x,y,w,h,lit?hex('#ce7134'):DARK);
    if(lit){
      b.rect(x+1,y+1,w-2,h-2,ON);b.rect(x+1,y+2,w-2,2,hex('#ffe399'));
      q.live.push({kind:'window',x,y,w,h});
    }
    for(let i=3;i<w-1;i+=5)b.rect(x+i,y,1,h,r[1]);
    b.rect(x,y+(h>>1),w,1,r[1]);
  }
  function planks(b,x,y,w,h,seed){
    for(let i=x;i<x+w;i+=6){
      const k=hash2(i,y,seed)>.5?2:3;
      b.rect(i,y,6,h,WD[k]);b.rect(i,y,1,h,WD[1]);b.rect(i+1,y,1,h,WD[k+1]);
      b.rect(i+4,y+h-5,1,1,WD[0]);
    }
    b.rect(x,y,w,2,WD[1]);b.rect(x,y+h-3,w,3,WD[2]);
    for(let j=0;j<w;j+=Math.round((w-6)/2))pole(b,x+j,y-1,y+h,5);
  }
  function gable(q,x,y,w,h,shingles){
    const b=q.b,R=q.R,p=WD;
    for(let i=-w;i<=w;i++){
      const v=Math.abs(i)/w,a=rn(y-h*(1-v)+Math.sin(v*Math.PI)*3),k=R()<.35?1:0;
      if(Math.abs(i)<w-4)b.rect(x+i,a,1,y-a+5,p[(i+w)%5===0?1:2+k]);
      const s=shingles?R.int(7,11):5;
      b.rect(x+i,a-s,1,s+3,p[2+k]);b.set(x+i,a-s,p[4+k]);b.set(x+i,a,p[5]);b.set(x+i,a+3,p[1]);
      if(q.id==='pass')b.rect(x+i,a-s-R.int(3,5),1,4,SNOW[R.int(2,4)]);
    }
    for(const d of [-1,1]){
      const z=x+d*w;
      b.path([z+d*4,y-8,z,y-1,x+d*rn(w*.55),y-rn(h*.45)+1,x-d*8,y-h-8,x-d*13,y-h-11,x-d*14,y-h-8],p[1],5);
      b.path([z+d*4,y-9,z,y-2,x+d*rn(w*.55),y-rn(h*.45),x-d*8,y-h-9,x-d*13,y-h-12,x-d*14,y-h-9],p[5],2);
      b.path([x-d*11,y-h-10,x-d*16,y-h-7],GILT[3]);b.set(x-d*12,y-h-11,ON);
      if(q.id==='pass')for(let j=1;j<=6;j++){
        const X=z-d*j*3,Y=y-rn(j*3*h/w)+4;
        b.line(X,Y,X,Y+R.int(2,9),SNOW[3]);
      }
    }
    cross(b,x-w+4,y+2,x+w-4,y+2,4);
    if(h>30)rune9(b,x,y-h+16,R.int(0,4),GILT[3]);
  }
  function poleway(q,x,y,t,u,s){
    const {b,seed}=q;
    trestles(b,[[x-t+3,1],[x+2,-1,1],[x+t-4,-1]],y,u,seed,{w:6,k:3,run:13});
    crossbar(b,x-t-3,x+t+4,y,6,seed,4);b.rect(x-t-3,y-2,t*2+7,2,WD[2]);
    for(let i=x-t+3;i<x+t-3;i+=10){
      b.rect(i-4,y-3,9,2,WD[5]);b.set(i+1,y-2,WD[1]);
    }
    if(s)for(let i=-t+3;i<t+1;i+=rn(t*.62)){
      pole(b,x+i,y-22,y+6,4);bind(b,x+i-1,y-19,6);
      if(i<t-10)cross(b,x+i,y-16,x+Math.min(i+rn(t*.62),t-2),y-16,2);
    }
  }
  /* Караульня с навесом, печью и подвязкой стропил. Высоту подбирает склон. */
  function watch(q,x,y,loft=false,box=false){
    const {b,seed,R}=q,w=box?59:loft?28:34,h=box?68:loft?R.int(43,76):R.int(65,103),z=y-h;
    poleway(q,x,z,w+8,y+18,true);
    if(!loft&& !box){
      ashlar(b,x-18,x+19,y+6,()=>z+14,seed,{row:8,w:13,lo:1});
      for(let j=z+25;j<y-17;j+=28){b.rect(x-3,j,5,14,AS[1]);b.rect(x-2,j,3,13,DARK);b.rect(x-3,j+14,5,1,AS[4]);}
    }
    for(const d of [-1,1]){
      const X=x+d*w;
      pole(b,X-2,z-40,z+5,6);
      bind(b,X-3,z-34,8);bind(b,X-3,z-6,8);cross(b,X,z-16,X-d*16,z-30,4);
      cross(b,X,z+24,X-d*23,z+6,6);
      if(!box){pole(b,X-3,z+5,y+6,6);bind(b,X-4,z+7,8);}
    }
    if(loft)rungs(b,x+10,z+6,y);
    planks(b,x-w+4,z-33,w*2-8,31,seed);
    if(box){
      b.rect(x-w+7,z-33,w*2-15,22,DARK);
      for(let j=-4;j<=4;j++)spectator(q,x+j*11,z-8,seed+j,1);
    }else{
      windowAt(q,x-11,z-28,22,12,q.id!=='web'&&q.id!=='storm');
      b.rect(x-w+6,z-10,w*2-12,9,WD[2]);
      for(let i=-w+8;i<w-8;i+=5)b.line(x+i,z-10,x+i+2,z-3,WD[4]);
    }
    gable(q,x,z-37,w+11,box?31:loft?23:43,true);
    if(!loft){
      const X=x-w-3,high=q.kind==='belfry',Y=z-(high?102:80),span=R.int(23,39);
      pole(b,X,Y,z-35,3);
      if(high){
        b.rect(X-1,Y-1,5,3,GILT[2]);b.rect(X,Y-1,2,1,GILT[4]);
        bind(b,X-1,z-49,5);b.rect(x+w-2,z-27,5,3,FE[1]);b.set(x+w,z-26,FE[5]);
      }
      q.live.push({kind:'flag',x:X,y:Y+2,w:high?Math.min(span,27):span,h:13});
    }
    if(!box&&q.id!=='web')lampAt(q,x+w,z-25,10);
    if(box){banner(q,x-44,z+2,18,41);banner(q,x+29,z+2,18,41);}
  }
  function banner(q,x,y,w,h){
    const {b,seed}=q,r=RED;
    for(let i=0;i<w;i++){
      const n=h-4+rn(4*Math.sin(i/w*Math.PI))-(hash2(i>>1,3,seed)*4|0);
      b.rect(x+i,y,1,n,r[i<2||i>w-3?1:2+(rn(i/4)&1)]);
      if(i===2||i===w-3)b.rect(x+i,y+2,1,n-3,GILT[2]);
      b.rect(x+i,y+n-5,1,1,GILT[3]);
    }
    const a=x+(w>>1);b.path([a,y+5,a-5,y+15,a,y+21,a+5,y+15,a,y+5,a,y+25],GILT[3]);
    b.rect(x-2,y-2,w+4,3,WD[4]);b.rect(x-2,y-2,w+4,1,GILT[2]);
  }
  function spectator(q,x,y,i,row){
    const {b}=q,k=hash2(i,1,43),skin=hash2(i,2,54),h=rn(7+k*7),r=k<.25?WD:k<.5?FE:k<.79?RED:AS;
    y+=rn(skin*4);
    b.ellipse(x,y-2,7,h-3,r[1]);b.ellipse(x+1,y-3,6,h-4,r[2]);
    b.rect(x-4,y-h-4,9,9,WD[0]);b.rect(x-3,y-h-3,7,5,skin<.3?WD[3]:WD[4]);
    b.rect(x-2,y-h+1,5,2,WD[2]);b.rect(x-3,y-h-2,2,1,DARK);b.rect(x+1,y-h-2,2,1,DARK);
    if(skin<.66){
      b.ellipse(x,y-h-4,5,4,FE[2]);b.rect(x-5,y-h-4,10,1,FE[4]);b.rect(x-1,y-h-7,1,7,FE[5]);
      b.rect(x-6,y-h-4,12,1,FE[4]); b.rect(x+2,y-h-7,1,1,GILT[4]);
    }else{
      b.ellipse(x,y-h-5,5,3,r[2]);b.rect(x-5,y-h-4,2,6,r[1]);
    }
    if(k>.34)q.live.push({kind:'hand',x:x+6,y:y-h+4,skin:skin<.2,phase:i,row});
  }
  function roundShield(b,x,y,s){
    const r=s%2===0?RED:FE;
    b.ellipse(x,y,10,10,WD[0]);b.ellipse(x,y,9,9,GILT[2]);b.ellipse(x,y,8,8,r[2]);
    b.path([x,y-8,x+6,y-4,x,y+7,x-6,y+4,x,y-8],r[4]);
    b.rect(x-1,y-8,2,16,WD[3]);b.ellipse(x,y,3,3,FE[1]);b.ellipse(x,y,2,2,FE[4]);b.set(x+1,y-1,GILT[4]);
  }
  function rail(q,x,y){
    const {b,seed,R}=q;
    for(let j=0;j<13;j++)spectator(q,x-72+j*12,y-28,seed+j,0);
    planks(b,x-78,y-24,156,34,seed);
    for(let i=-72,j=0;i<78;i+=26,j++){
      if(j%3===0){b.rect(x+i-4,y-30,7,38,WD[2]);b.rect(x+i-5,y-32,9,4,FE[3]);}
      else roundShield(b,x+i,y-14,j);
    }
    b.rect(x-78,y-25,156,3,WD[5]);b.rect(x-78,y-26,156,1,WD[6]);
    b.line(x-78,y-21,x+78,y-21,WD[1]);
  }

  function lampAt(q,x,y,h,cold=false){
    const b=q.b,z=y+h;
    for(let i=0;i<h;i+=4){b.rect(x-1,y+i,2,3,FE[1]);b.set(x,y+i,FE[4]);b.set(x,y+i+3,FE[2]);}
    b.rect(x-4,z-1,8,2,FE[1]);b.rect(x-3,z+1,6,9,WD[1]);b.rect(x-2,z+2,4,7,cold?SNOW[3]:ON);
    b.rect(x-1,z+2,1,6,cold?SNOW[4]:GILT[4]);b.rect(x-4,z+10,8,2,FE[3]);q.live.push({kind:'wick',x,y:z+5,cold});
  }
  function fishrack(q,x,y,d,w){
    const {b,seed}=q;
    for(let i=0;i<2;i++){
      const X=x+d*w*i;pole(b,X-2,y-54,y+10,4);bind(b,X-3,y-48,6);
      if(i)cross(b,X,y-10,X-d*12,y+6,3);
    }
    const at=i=>rn(y-42+8*Math.sin(i*Math.PI/w));
    for(let i=0;i<w;i++){
      const X=x+d*i,top=at(i),h=rn(22+6*Math.cos(i*.071));
      b.rect(X,top,1,2,WD[2]);b.set(X,top,WD[6]);
      for(let j=2;j<h;j++)if((i-j+w)%6===0||(i+j)%6===0)b.set(X,top+j,WD[(j+i)%3?4:5]);
      if(i%11===1)b.ellipse(X,top+h,2,2,FE[2]);
    }
    for(let i=6;i<w;i+=13){
      const X=x+d*i,Y=at(i)+7;
      b.line(X,Y-6,X,Y,WD[2]);b.ellipse(X,Y+3,2,6,FE[2]);b.ellipse(X,Y+3,1,5,FE[5]);b.set(X,Y+6,DARK);
      b.poly([X-3,Y-4,X,Y-1,X+3,Y-4,X,Y+2],FE[3]);
    }
  }
  function farm(q,x,y,kind){
    const {b,R,seed}=q,high=kind==='stilt',barn=kind==='barn';
    const z=high?y-R.int(27,44):y-4,j=R()<.5?1:-1;
    if(high){
      poleway(q,x,z,83,y+20,false);fishrack(q,x+j*46,z,j,43);
      for(const d of [-1,1]) {
        const u=x+d*65;cross(b,u,z+2,u-d*36,y+9);cross(b,u,y+9,u-d*33,z+3);
      }
    }
    if(kind==='gable'){
      lodge(b,x,z,seed);
      if(q.id==='pass')for(let i=-49;i<=49;i++){
        const Y=z-98+rn(Math.abs(i)*.97);
        b.rect(x+i,Y-4,1,R.int(4,8),SNOW[3]);b.set(x+i,Y-5,SNOW[4]);
      }
      q.live.push({kind:'wick',x:x-27,y:z-29,window:true});
      if(j<0)hideRack(b,x-75,z,seed);else hideTrophies(b,x+70,z);
    }else if(barn){
      hayBarn(b,x-49,x+49,z,seed);
      hayrick(b,x+40,z,48,38,seed+7);wheelArt(b,x-42,z-12,11,{dark:1});
      for(let i=0;i<4;i++)b.rect(x-71+i*7,z-21,4,22,WD[3]);
      cross(b,x-77,z-14,x-40,z-16,3);
    }else{
      const w=high?36:54,h=high?38:R.int(44,55);
      ashlar(b,x-w-1,x+w+1,z+4,()=>z-9,seed,{w:11,row:6});
      planks(b,x-w,z-h,2*w,h-5,seed);
      cross(b,x-w,z-17,x-w+19,z-h);cross(b,x+w,z-17,x+w-19,z-h);
      pole(b,x-8,z-33,z-5,16);b.rect(x-7,z-29,14,24,WD[2]);b.rect(x-7,z-23,14,2,FE[1]);b.rect(x-7,z-9,14,2,FE[1]);b.rect(x+3,z-18,2,2,GILT[3]);
      windowAt(q,x-w+8,z-31,high?11:16,11,true);
      if(!high)windowAt(q,x+w-29,z-31,16,11,seed%2===0);
      if(!high){
        const X=x+j*28,lip=z-h-46;
        b.rect(X-7,lip+4,14,52,AS[1]);ashlar(b,X-7,X+7,z-h+10,()=>lip+4,seed,{w:11,row:5});
        b.rect(X-9,lip,18,5,AS[3]);b.rect(X-9,lip,18,1,AS[5]);b.rect(X-6,lip-1,12,2,AS[0]);
        q.live.push({kind:'smoke',x:X,y:lip-2});
      }
      gable(q,x,z-h,w+7,high?31:38,true);
      if(high)lampAt(q,x-j*(w-1),z-h+3,10);
      else{wheelArt(b,x+55,z-14,15);barrelDown(b,x-59,z,31,20,seed);}
    }
    if(!high){
      for(let i=0;i<4;i++)boulderOf(b,x+R.int(-78,78),y+5,R.int(17,35),R.int(9,20),seed+i,{moss:q.id==='pass'?.03:.43});
      rubble(b,x-84,x+84,y+3,seed,{sides:20});
    }
  }
  function palisade(q,x,y){
    const {b,R,seed}=q;
    for(let i=-85;i<85;i+=8){
      if(R()<.12)continue;const h=R.int(36,60),X=x+i;
      pole(b,X,y-h,y+2,7);
      b.poly([X,y-h,X+3,y-h-10,X+7,y-h],WD[4]);
      b.path([X+2,y-h,X+3,y-h-9,X+5,y-h-1],WD[5]);
    }
    for(let i=0;i<2;i++)crossbar(b,x-85,x+85,y-32+16*i,5,seed+i,3);
    for(let i=-61;i<=59;i+=30){if(i%2&&R()<.64)roundShield(b,x+i,y-30,i);else b.rect(x+i,y-29,2,2,FE[5]);}
    if(R()>.48)hideTent(b,x-31,y);
    else wagon(b,x+17,y);
  }
  function span(q,x,y){
    const {b,R,seed}=q,Y=y-R.int(18,73),a=x-98,z=x+98;
    for(const d of [-1,1]){
      const X=x+d*66;
      ashlar(b,X-14,X+15,y+39,()=>Y-25,seed+X,{row:8,w:14});
      column(b,X,y+44,17,y+44-Y+27,seed+X);
      b.rect(X-16,Y-24,33,5,AS[3]);b.rect(X-15,Y-24,31,1,AS[6]);
      b.rect(X-15,Y-20,31,2,AS[1]);
      for(let j=0;j<2;j++) {
        const k=X+d*(-8+j*15);
        b.line(k,Y-24,k,Y-29,FE[1],3);b.set(k,Y-29,FE[4]);
      }
    }
    /* Звенья старого подвесного моста. Доски висят на разных канатах. */
    const storm=q.id==='storm';
    for(let i=0;i<137;i++){
      if(i>79&&i<96)continue;
      const X=x-68+i,v=rn(15*Math.sin(i*Math.PI/136)),low=Y+v;
      b.rect(X,low,1,3,WD[1]);b.set(X,low-1,WD[4]);
      if(i%11===1){
        const t=R.int(2,7);
        b.line(X,low,X+t,low+R.int(5,i>71&&i<112?30:14),WD[2],5);
        b.line(X-2,low+1,X+t-2,low+6,WD[4]);b.line(X,low-23,X,low-3,WD[2]);
      }
      const top=low-23;
      if(i%5===1){
        b.ellipse(X,top,4,2,FE[1]);b.ellipse(X,top,2,1,FE[3]);b.set(X+1,top-2,FE[5]);
      }
    }
    if(storm){
      q.live.push({kind:'flag',x:x+68,y:Y-36,w:27,h:11});
      b.line(x+68,Y-25,x+68,Y-42,FE[1],3);b.set(x+68,Y-43,SNOW[3]);
    }else lampAt(q,x-65,Y-26,15);
  }
  function ruin(q,x,y,kind){
    const {b,R,seed}=q,tall=kind==='arcade'||kind==='grate',broken=kind==='ruin',h=R.int(tall?107:57,tall?189:101),w=R.int(43,70),z=y-h;
    if(!broken){
      const W=tall?w+20:w;
      if(q.id==='barrows')b.rect(x-W,z,2*W,10,AS[1]);
      rampart(b,x-W,x+W,y+10,z,seed,{arch:[{x,w:tall?54:31,h:h-9}]});
      if(tall){
        for(const d of [-1,1])column(b,x+d*(W-8),y+8,19,h+12,seed+d);
        if(kind==='grate'){
          for(let i=-22;i<=22;i+=7){
            const Y=z+25-rn(Math.sqrt(529-i*i)*.56);
            b.rect(x+i,Y,4,y-Y,FE[1]);b.rect(x+i+1,Y,1,y-Y,FE[3]);b.set(x+i+1,Y+2,FE[5]);
          }
          for(const j of [14,42,76])crossbar(b,x-29,x+29,y-j,5,seed+j,2);
        }
        zigBelt(b,x-W-4,x+W+4,z+2,11,seed,{lo:2});
        lampAt(q,x,z+21,R.int(17,40),q.id==='bone'||q.id==='prison');
      }else{
        gable(q,x,z,w+7,31,false);
        const floor=q.id==='barrows'?y-2:z+52;
        tomb(b,x-29,x+29,floor-22,floor,seed);
        rune9(b,x,z+8,R.int(0,5),GILT[4]);
        for(let i=0;i<4;i++)headstone(b,x+R.int(-79,72),y,14,R.int(14,32),seed+i,{lean:R.range(-.12,.12)});
      }
    }else{
      const top=X=>z+Math.max(0,Math.min(h-15,rn((X-x+w)*.92+Math.cos(X/10)*9)));
      ashlar(b,x-w,x+w,y+7,top,seed,{row:8,w:16});
      const cap=q.id==='barrows'?{cut:true,flat:true}:undefined;
      column(b,x-w+5,y+5,23,h+15,seed,cap);
      column(b,x+w-11,y+4,26,rn(h*.68),seed+1,cap);
      rubble(b,x-w-12,x+w+18,y+2,seed,{sides:27});
      for(let i=0;i<3;i++){const X=x+R.int(-w+4,w-2);rune9(b,X,top(X)+10,i,AS[5]);}
      if(q.id==='pass'||q.id==='storm')for(let i=-w;i<w;i++){
        const Y=top(x+i);b.rect(x+i,Y-3,1,R.int(2,6),SNOW[R.int(2,3)]);
        if(R()<.09)b.line(x+i,Y,x+i,Y+R.int(3,10),SNOW[3]);
      }
    }
  }

  function smith(q,x,y,kind){
    const {b,seed,R}=q;
    if(kind==='shelf'||kind==='pit'){
      const top=y-174;
      for(const d of [-1,1])frameSet(b,x+d*65,y+21,top,seed+d,{w:13});
      for(let j=0;j<2;j++){
        const Y=top+22+82*j;
        crossbar(b,x-88,x+88,Y,9,seed+j,4);
        for(let i=0;i<4;i++){
          const X=x-51+i*31;
          if(kind==='shelf'){
            if((i+j)%3===0)barrelArt(b,X,Y,26,34,seed+i);
            else urnArt(b,X,Y,25,30,seed+i,{kind:i%2,ears:true});
          }else if(j===0&&i!==2)lampAt(q,X,Y+8,26+R.int(0,20),q.id==='mine2');
          else if(j===1){
            if(i%2)crateArt(b,X,Y,25,26,seed+i,{});
            else wheelArt(b,X,Y-13,13,{dark:1});
          }
        }
      }
      if(kind==='pit'){
        cross(b,x-61,y-8,x+58,top+37,8);cross(b,x-60,top+32,x+58,y-13,7);
        b.ellipse(x,y-82,9,9,FE[2]);b.ellipse(x,y-82,6,6,FE[4]);b.ellipse(x,y-82,4,4,FE[1]);
      }else lampAt(q,x-10,y-59,19);
      return;
    }
    const w=R.int(32,43), h=R.int(84,166);
    ashlar(b,x-14,x+12,y-49,()=>y-h,seed+7,{w:14,row:7});
    b.rect(x-18,y-h-5,34,7,AS[3]);b.rect(x-17,y-h-5,32,1,AS[6]);
    for(let i=50;i<h-8;i+=25){b.rect(x-15,y-i,28,5,FE[2]);b.rect(x-15,y-i,28,1,FE[4]);}
    q.live.push({kind:'smoke',x,y:y-h-5});
    rampart(b,x-w,x+w,y+7,y-59,seed,{arch:[{x,w:30,h:44}]});
    crossbar(b,x-w-4,x+w+5,y-56,6,seed);
    b.ellipse(x,y-12,12,16,hex('#752d12'));b.ellipse(x,y-10,11,12,hex('#b14113'));
    q.live.push({kind:'coals',x,y:y-10});
    for(let i=-12;i<=12;i+=6){b.rect(x+i,y-22,3,33,FE[1]);b.rect(x+i,y-20,1,28,FE[3]);}
    b.rect(x-16,y-14,32,3,FE[1]);wheelArt(b,x+w,y-16,15);
  }
  // Кожух опирается на два простенка топки, каждый верхний ряд
  // кладки чуть уже нижнего. Обе железные стяжки охватывают всю трубу.
  function ryeKiln(q,x,y){
    const {b,seed}=q,lip=y-142;
    rampart(b,x-39,x+40,y+6,y-51,seed,{arch:[{x,w:30,h:44}]});
    b.rect(x-41,y-54,83,5,AS[2]);b.rect(x-41,y-54,83,1,AS[5]);
    for(let i=0;i<5;i++){
      const w=35-i*5,v=y-54-5*i;
      b.rect(x-w,v-5,w*2+1,5,AS[1]);ashlar(b,x-w,x+w+1,v,()=>v-5,seed+i,{w:13,row:5});
      b.rect(x-w,v-5,w*2+1,1,AS[4]);
      b.rect(x-w,v-3,3,3,AS[1]);
    }
    b.rect(x-11,lip,23,y-79-lip,AS[1]);ashlar(b,x-11,x+12,y-79,()=>lip,seed+7,{w:14,row:7});
    for(const v of [y-82,y-117]){
      b.rect(x-13,v,27,5,FE[1]);b.rect(x-13,v,27,1,FE[4]);
      for(const d of [-10,10])b.rect(x+d,v+2,2,1,FE[5]);
    }
    b.rect(x-14,lip-4,29,6,AS[2]);b.rect(x-14,lip-4,29,1,AS[5]);
    b.rect(x-9,lip-5,19,2,AS[0]);
    b.ellipse(x,y-15,13,16,hex('#692918'));b.ellipse(x,y-13,11,11,hex('#c45421'));
    for(let i=-12;i<=12;i+=6){b.rect(x+i-1,y-22,3,27,FE[1]);b.rect(x+i,y-22,1,27,FE[3]);}
    b.rect(x-16,y-14,33,3,FE[1]);
    for(const d of [-1,1])boulderOf(b,x+d*37,y+2,23,11,seed+d,{});
    q.live.push({kind:'smoke',x,y:lip-6},{kind:'coals',x,y:y-10});
  }
  function rearPennant(a,x,y,at,seed,T,k){
    for(let i=0;i<a.w;i++){
      const h=rn(k*(a.h-Math.max(0,5-Math.abs(a.w-i))+(hash2(i,4,seed)>.75?1:0))),
        Y=y+rn(Math.sin(T*3+i*.37+at)*i*.12);
      northPixel(x+i,Y,1,h,i%11<6?'#672e27':'#7e302d');northPixel(x+i,Y,1,1,'#a97b46');
      if(i>2&&i<a.w*.62)northPixel(x+i,Y+rn(h*.4+Math.abs(i-a.w*.3)*.35),1,1,'#b38952');
    }
  }
  // Передаём детали в координатах самой постройки. Тогда при движении
  // камеры дым не скачет относительно кладки, а силуэт остаётся за рамой.
  function rearDetails(q){
    const t=G.calm?0:G.ft;
    for(const a of q.live){
      const {x,y,w,h}=a,p=q.at*.13+x*.71;
      if(a.kind==='flag'){
        rearPennant(a,x,y,q.at,q.seed,t,1);
      }else if(a.kind==='smoke'){
        if(G.calm)continue;
        for(let i=0;i<13;i++){
          const f=(t*.23+i/13+p)%1,r=rn(2+7*f),u=x+rn(f*(25+9*Math.sin(t*.91-7*f+p)));
          g.globalAlpha=.41*(1-f);
          northPixel(u-r,y-rn(62*Math.max(0,f-1/13))-r,r*2+1,r+1,'#ae9983');
        }
        g.globalAlpha=1;
      }else if(a.kind==='coals'){
        for(const [j,z] of [[-9,0],[-3,1],[3,2],[9,3]]){
          const n=rn(4+2*Math.sin(t*7+z*2));
          northPixel(x+j-1,y+7-n,2,n,'#d26b25');
          northPixel(x+j-1,y-6,2,rn(2+Math.sin(t*5+z)),'#ac471a');
        }
        glowAt(g,x,y-1,31,'243,111,39',.34+.055*Math.sin(t*8+p));
      }else{
        const lamp=a.kind==='wick',k=Math.sin(t*.86+p);
        if(!lamp&&k>.6){
          const u=rn((w-3)*(k-.6)*2.5);
          for(let j=u;j<u+3;j++)if(j%5!==3){
            northPixel(x+j,y+3,1,(h>>1)-3,'#78452a');
            northPixel(x+j,y+(h>>1)+1,1,h-(h>>1)-2,'#78452a');
          }
        }
        glowAt(g,lamp?x:x+w/2,lamp?y:y+h/2,lamp?17:24,'255,165,52',.16+.04*Math.sin(t*5+p));
      }
    }
  }
  function rearItem(id,kind,at,seed){
    const R=rng(seed), inside=['bone','prison','burrow','throne','mine2','forge'].includes(id),
      x=140,y=277,b=new Buf(280,328),q={b,R,seed,id,kind,at,live:[]};
    // Насыпь остаётся под кладкой и при высоком прыжке над склоном.
    // Дальний край уходит вниз за линию травы, без прямого среза.
    if(id==='barrows'){
      const boat=kind==='barge',span=boat?45:kind==='belfry'?43:85;
      for(let d=-span-35;d<=span+35;d++){
        const edge=Math.max(0,Math.abs(d)-span);
        const top=y+(boat?26:-3)+rn(edge*.91+vnoise(d/12,7,seed)*3);
        if(top>=b.h)continue;
        b.rect(x+d,top,1,b.h-top,AS[1]);
        b.rect(x+d,top,1,2+rn(hash2(d,1,seed)*3),HUE.moss[1]);
        if(hash2(d,5,seed)>.56)b.rect(x+d,top-1,1,2,HUE.moss[3]);
      }
    }
    if(kind==='giant'){
      elder(b,x,y+12,R.int(26,53),-4,seed,{lean:R.range(-.1,.1),boughs:[[95,-1,65],[132,1,84],[211,-1,93]]});
      fernArt(b,x-28,y+1,33,seed);fungi(b,x+20,y-29,3,seed+9);
    }else if(['tower','loft','lodge','belfry'].includes(kind))watch(q,x,y,kind==='loft',kind==='lodge');
    else if(kind==='rail')rail(q,x,y);
    else if(kind==='palisade')palisade(q,x,y);
    else if(['stilt','barn','millhouse','gable'].includes(kind))farm(q,x,y,kind);
    else if(kind==='barge'){
      // Сухая пристань. Ладью держат козлы под днищем, цепь
      // фонаря висит с вынесенной за сети перекладины.
      for(const d of [-1,1]){
        pole(b,x+d*31-3,y+12,y+46,6);cross(b,x+d*31,y+38,x+d*14,y+20);
      }
      cross(b,x-51,y+22,x+51,y+22,5);
      pole(b,x-40,y-72,y+29,5);pole(b,x+42,y-85,y+29,5);
      fishrack(q,x-38,y-4,1,82);
      cross(b,x+44,y-67,x+54,y-77,3);cross(b,x+39,y-78,x+65,y-78,4);bind(b,x+41,y-80,7);
      ferryArt(b,x,y+7);
      for(const d of [-1,1]){
        const X=x+d*46,Y=y-(d>0?30:24);
        b.line(x+15,y-52,X,Y,WD[1],2);b.line(x+15,y-53,X,Y-1,WD[4]);
        bind(b,X-2,Y-2,5);
      }
      lampAt(q,x+60,y-76,23);
    }else if(id==='harvest'&&kind==='kiln')ryeKiln(q,x,y);
    else if(['pit','shelf','kiln'].includes(kind))smith(q,x,y,kind);
    else if(kind==='span')span(q,x,y);
    else if(kind==='dais'){
      for(const d of [-1,1]){
        hallColumn(b,x+58*d,y+8,R.int(22,31),231,seed+d,{dim:.62});
        banner(q,x-13+58*d,y-151,26,85);
      }
      hallCloth(b,x,y-186,69,106,2,.79);hallWreck(b,x,y+6,137,37,seed,{hot:.05});
    }else ruin(q,x,y,kind);
    const near=['rail','giant','dais'].includes(kind), water=['barge','stilt'].includes(kind),
      rate=kind==='rail'?.938:kind==='span'?.71:near?.94:kind==='palisade'?.88:R.range(.747,.884),
      k=near?1:kind==='span'?.84:kind==='tower'?R.range(.61,.76):kind==='lodge'?.9:R.range(.74,.97),
      shade=kind==='rail'?.18:near?.12:kind==='span'?.48:rate<.805?.38:.23,
      tone=hex(NORTH_DEPTH_PALETTES[NORTH_DEPTH_WEATHER[id].split(' ')[1]][3]), low=inside?.24:.12;
    b.map((c,i,j)=>mix(mix(c,tone,shade+(j>y-19?.07:0)),hex('#0d1113'),low+(id==='ring'?.15:0)));
    if(id==='harvest'){
      const hot=at>4200,haze=hex(hot?'#905d3d':'#b58852');
      b.map(c=>mix(c,haze,hot?.19:.24));
    }
    const cv=b.canvas(),off=kind==='rail'?2:water?2:kind==='span'?9:inside?12:R.int(1,9);
    const hold=kind==='span'||kind==='tower'&&['isles','storm'].includes(id);
    const field=id==='harvest',oven=field&&kind==='kiln',boat=kind==='barge';
    const depth=boat?.919:oven?.875:field?rate*.94:rate,scale=boat?.736:oven?.69:field?k*.88:k;
    return {cv,at,rate:depth,k:scale,live:q.live,kind,
      base:heightAt(at)*depth+(boat?21:oven?4:off),seed,hold,details:field||id==='barrows'};
  }
  function drawRear(q,ex,eh,w,gy){
    const {at,rate,k,base,cv,seed}=q,M=ex+V.w/2;
    const X=farX((at-M)*rate+V.w/2),Y=farY(gy+eh*rate-base);
    if(X<-145||X>w+145)return;
    const s=rn(cv.width*k),h=rn(cv.height*k),T=G.t;
    g.drawImage(cv,X-rn(140*k),Y-rn(277*k),s,h);
    if(q.details&&q.live.length){
      g.save();g.translate(X-rn(140*k),Y-rn(277*k));g.scale(s/cv.width,h/cv.height);
      rearDetails(q);g.restore();return;
    }
    for(const a of q.live){
      const x=rn(X+(a.x-140)*k),y=rn(Y+(a.y-277)*k),u=T+seed;
      if(a.kind==='flag'){
        rearPennant(a,x,y,at,seed,T,k);
      }else if(a.kind==='smoke'){
        if(G.calm)continue;
        for(let i=0;i<10;i++){
          const f=(i*.1+T*.205+seed*.13)%1,r=rn(1+f*10);
          g.globalAlpha=(1-f)*.28;northPixel(x+Math.sin(f*9+u)*r+f*28-r,y-50*f-r,2*r+1,r+3,'#a19582');
        }
        g.globalAlpha=1;
      }else if(a.kind==='hand'){
        const wave=!!northR()?.battle?.active||northR()?.cheer>0,up=wave?Math.sin(T*6+at+a.phase):Math.sin(T*1.6+a.phase);
        if(up<.02)continue;
        const z=rn(y-up*(wave?14:7)),xx=rn(x+2*Math.cos(T*4+a.phase));
        northLine(x-2,y+5,xx,z,'#3e2e2a',3);northPixel(xx-1,z-1,3,4,a.skin?'#77563a':'#967854');
        if(a.phase%4===0)northPixel(xx-2,z-3,5,2,'#b39465');
      }else if(a.kind==='coals'){
        for(let j=-2;j<3;j++)northPixel(x+j*5,y,2,Math.max(1,rn(4+3*Math.sin(T*8+j))),j%2?'#aa4921':'#de7f20');
        glowAt(g,x,y,33,'237,85,12',.35+.06*Math.sin(T*9));g.globalCompositeOperation='source-over';
      }else{
        const lamp=a.kind==='wick', t=Math.sin(u*.75);
        if(!lamp&&t>.6){
          const dx=Math.round(a.w*k*(t-.6)*2);
          northPixel(x+dx,y+2,2,6,'#724126');
        }
        glowAt(g,x+(lamp?0:4),y+(lamp?0:4),lamp?17:24,a.cold?'150,206,227':'255,165,52',.16+.04*Math.sin(T*5+seed));
        g.globalCompositeOperation='source-over';
      }
    }
  }
  return {
    make(id){
      let a=[];
      for(const e of NORTH_REAR[id].split(' ').filter(Boolean)){
        const [kind,row]=e.split(':');
        for(const n of row.split(','))a.push(rearItem(id,kind,Number(n),LAND.seed*37+Number(n)));
      }
      return a.sort((a,b)=>a.rate-b.rate);
    },
    show(ex,eh,w,gy){
      if(!W.rear)return;
      g.save();for(const q of W.rear)drawRear(q,ex,eh,w,gy);g.restore();
    }
  };
})();
for(const id of Object.keys(NORTH)){
  if(NORTH[id].deep)continue;
  const d=LANDS[id],bake=d.build,sky=d.far;
  d.build=async step=>{
    const a=await bake(step);
    a.rear=northRear.make(id);
    for(const r of RAVENS)r.y0=r.h?-r.h:ground(r.x0);
    return a;
  };
  d.far=(...args)=>{sky(...args);northRear.show(...args);};
}
