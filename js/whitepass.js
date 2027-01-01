'use strict';
/* Дозорная тропа. Снег лежит на освещённых плоскостях, тени на
   бревне, камне и хвое остаются от материалов старого бора. */
const FIRN = ramp('#111620 #1b2635 #273b50 #3c5971 #577693 #84a1b7 #adc6d0 #dde6df #f5f5e1');
const GLACIER = ramp('#101822 #152936 #244553 #326170 #4b8591 #71adae #9ad4d1 #d9eae0');
const FROSTSTONE = HUE.rock.map((c,i)=>mix(c,FIRN[i],.53));
const PASS_RIDGE = {
  window:247,spring:1986,tunnel:4951,lamp:0,
  watch:[[1020,68],[1545,59],[2674,62],[3153,49],[5855,65]],
  wind:[[1040,1550],[2175,2325],[2660,3430],[5350,5950]]
};
function passTip(b,x,y,h,s,r=FIRN){
  for(let i=0;i<h;i++){
    const t=i/h,w=Math.max(1,rn((s?.22:.18)*(h-i)));
    b.rect(x-(w>>1),y+i,w,1,r[i<2?3:4]);
    if(i>1)b.set(x+(w-1>>1),y+i,r[(s?6:5)+(i>h*.64?1:0)]);
  }
}
function passDust(b,x,y,rx,ry,c=6,s=1){
  for(let i=-rx;i<=rx;i++){
    const u=i/rx,m=Math.sqrt(Math.max(0,1-u*u));
    const k=rn(m*ry*(.68+vnoise((x+i)/11,y/5,s)*.6));
    if(k<1)continue;
    b.rect(x+i,y-k,1,k+1,FIRN[c-(i<-rx*.55?2:1)]);
    b.rect(x+i,y-k,1,1+rn(k*.27),FIRN[c+(i>0?1:0)]);
  }
}
/* Иней на ветвях. Растим обычную ель, затем кладём снежные
   шапки там, где над верхними пальцами лапы остаётся воздух. */
function passFir(b,x,y,h,s,w=.234,bare=.19,k=.06,sprigs=false){
  const half=rn(w*h*1.48)+4,top=h+15;
  const q=new Buf(half*2,top+3),R=rng(s);
  fir(q,half,top,h,s,{wide:w,bare,r:HUE.teal,k:4,bark:HUE.wood,sprigs});
  for(let i=1;i<q.w-1;i++){
    let air=0;
    for(let j=0;j<top-13;j++){
      if(!q.get(i,j)){air++;continue;}
      if(air>2&&(q.get(i-1,j)||q.get(i+1,j))&&q.get(i,j+1)){
        const n=vnoise(i/8,j/7,s+2),g=vnoise(i/21,j/12,s)*.6+n*.4;
        const t=Math.min(air-1,rn((g-.25)*(2+Math.min(7,h*.038))));
        if(t>0){
          const c=clamp(4+Number(i>half)+Number(n>.67),4,6);
          q.rect(i,j-t,1,t,FIRN[c-1]);q.set(i,j-t,FIRN[c]);
          if(n>.61&&R()<.13)q.set(i,j-t-1,FIRN[c+1]);
        }
      }
      air=0;
    }
  }
  b.blit(q,x-half,y-top,false,k?c=>mix(c,FIRN[4],k):null);
}
function passMound(b,x,y,s){
  const R=rng(s),w=R.int(12,18);
  for(const d of [1,-1]){
    const a=R.int(13,21),z=R.int(7,15);
    b.path([x,y-6,x+d*9,y-a+5,x+d*z,y-a],HUE.wood[4],2);
    b.line(x+d*z,y-a,x+d*(z+4),y-a+1,HUE.wood[5]);
  }
  passDust(b,x,y,w,12,6,s);
  if(s%3===0){
    passDust(b,x-1,y-8,9,13,6,s+2);
    passDust(b,x-2,y-18,6,9,7,s+3);
    b.rect(x-5,y-23,2,2,INK);b.rect(x,y-23,1,2,INK);
    b.line(x-2,y-21,x-10,y-20,HUE.rust[4],2);
    b.rect(x-8,y-18,12,2,HUE.red[3]);b.path([x+3,y-17,x+5,y-14,x+11,y-15],HUE.red[4],2);
  }
}
KIND.driftFir={...KIND.sapling,w:53,h:93,art(b,x,y,s,o){
  const r=HUE.wood;
  passFir(b,x,y,o.tall||83,s,.217,.254,0,true);
  // Корневая шейка остаётся с пнём даже у самых тонких ёлок.
  b.rect(x-1,y-4,2,6,r[2]);
  b.line(x-1,y-2,x-4,y+1,r[1],2);
  b.line(x,y-2,x+3,y+1,r[3],2);
  b.line(x,y-1,x+1,y+1,r[2]);
}};
KIND.snowMound={w:41,h:29,mat:'leaf',hp:1,n:5,box:14,soft:1,art:passMound};

/* Над фьордом четыре глубины. На дальней гряде промежутки между
   вершинами приходятся на стоянки, луна видна на открытом льду. */
const PASS_MOON=ramp('#6f8c94 #8ea8aa #adc2bd #c9d8cd #e6ecdd'),PASS_PITS=[[-6,-7,3.2],[5,-3,2.2],[-9,4,2],[2,8,2.7],[9,5,1.6],[-1,-12,1.5]];
function passRidge(l,b,j,Y){
  const R=rng(2572+j),air=hex('#729099');
  const rate=LAND.lays[j][0],at=u=>rn(u*rate+202*(1-rate));
  if(!j){
    const x=at(4128),y=Y-150,d=18;
    (b.moons||=[]).push([x,y,d]);
    for(let i=-53;i<=53;i++)for(let v=-53;v<=53;v++){
      const m=Math.hypot(i,v),q=.32*(1-smooth((m-d)/36));
      // Моря и кратеры, тень по нижнему краю и две пряди облаков поперёк диска.
      if(m<d){
        const sea=vnoise(i/7.5+4,v/6.5,10)*.7+vnoise(i/3.1,v/2.9,11)*.3,pit=PASS_PITS.some(([a,c,r])=>Math.hypot(i-a,v-c)<r),rim=!pit&&PASS_PITS.some(([a,c,r])=>Math.hypot(i-a-1,v-c-1)<r);
        const lit=2.6-(i*.34+v*.62)/d-(m>d-2?.7:0)-(sea>.56?1:0)-(pit?1:0)+(rim?.8:0);
        const veil=[[5,1.7,.5],[10,1.1,.62]].some(([h,w,n])=>Math.abs(v-h-2*Math.sin(i/9+h))<w&&vnoise(i/8,h,13)<n);
        b.set(x+i,y+v,mix(PASS_MOON[clamp(rn(lit),0,4)],hex('#5f7f8a'),veil?.55:0));
      }
      else if(q>.01)b.set(x+i,y+v,rgb(155,226,228,rn(255*q)));
    }
    highSpurs(b,Y-6,[
      [15,142,.76,.58],[102,111,.73,.92],[207,116,.68,.5],[264,148,1.16,.83],
      [293,131,1.22,1.05],[362,88,.43,.48],[488,74,.44,.55],[603,153,.82,1.2],
      [649,118,.57,.53],[747,122,.54,.91],[856,157,1.31,.73],[1033,110,.48,.41]
    ],ramp('#384f67 #45627a #56788d #638499 #7798a9 #81a8b8 #9ebcc5'),hex('#89a8af'),36);
    return;
  }
  if(j===1){
    const r=ramp('#365064 #405f71 #557988 #8cafb5'),mist=hex('#7699a6');
    // Там, где дорога выходит на лёд, открывается дальний берег.
    const sites=[at(1060),at(2700),at(4620)];
    const shore=x=>{
      const rise=Math.max(...sites.map(u=>1-smooth((Math.abs(x-u)-19)/62)));
      return Y-66-rn(16*Math.cos(x/73)+13*(vnoise(x/64,1,8)-.5)+rise*12);
    };
    for(let x=0;x<b.w;x+=R.int(3,8)){
      const h=rn(R.int(7,38)*vnoise(x/38,1,719));
      if(h>5&&sites.every(u=>Math.abs(u-x)>21))highFir(b,x,shore(x)+3,h,x*33,r);
    }
    for(const [i,x] of sites.entries()){
      const wind=i%2?-1:1;
      for(const [dx,h] of [[18,18],[25,32],[31,22],[-22,13]]){
        const u=x+dx*wind;
        highFir(b,u,shore(u)+3,h,u,r);
      }
      highLodge(b,x,shore(x)+1,r,hex('#e7c78c'),hex('#abc7c7'));
    }
    for(let x=0;x<b.w;x++){
      const y=shore(x);
      for(let d=0;d<53;d++){
        const a=vnoise((x+d*.7)/19,d/10,25),k=d<2?3:d<4||a>.7?2:a<.25?0:1;
        b.set(x,y+d,mix(r[k],mist,smooth(d/52)));
      }
      b.rect(x,y+53,1,b.h-y-53,mist);
    }
    return;
  }
  const bank=x=>Y+16-rn(18*Math.cos(x/78+j*12)+22*fbm(x/123,4,j));
  const stone=j===2?hex('#3d5868'):hex('#314150'),powder=mix(air,stone,.27);
  for(let x=0;x<b.w;x++){
    const t=bank(x);
    b.rect(x,t,1,b.h-t,stone);
    b.rect(x,t,1,4,air);
    for(let y=t+4;y<t+44;y++){
      const q=fbm(x/19,y/7,j+1);
      const c=q>.37?powder:q>.23?mix(stone,powder,.7):stone;
      b.set(x,y,mix(c,stone,smooth((y-t)/36)));
    }
  }
  if(j===2){
    const r=HUE.teal.map(c=>mix(c,hex('#385569'),.72));
    for(let i=6;i<b.w;i+=R.int(7,24)){
      const n=vnoise(i/99,0,14),h=rn(R.int(44,119)*n);
      if(h<16)continue;
      highFir(b,i,bank(i)+3,h,i*47,r);
      if(h>41)fir(b,i,bank(i)+4,h,i*47,{wide:R.range(.16,.24),r,bark:r});
    }
    for(let y=Y-75;y<Y+49;y++)for(let i=0;i<b.w;i++){
      const c=b.get(i,y);if(c)b.set(i,y,mix(c,air,.46*smooth((y-Y+82)/69)));
    }
    return;
  }
  for(const [u,n,h] of [[-25,5,217],[335,4,176],[758,2,142],[1060,3,138],[1389,2,96],[1736,5,231],[2110,5,216],
      [2536,3,108],[3048,2,54],[3465,3,138],[3920,2,98],[4518,4,186],[4940,4,162],[5374,4,186],[5830,3,113],[6090,2,149],[6837,3,163],[6994,3,221]]){
    const start=at(u);
    for(let i=0;i<n;i++){
      const x=rn(start+29*(i-(n-1)*.5))+R.int(-11,11);
      passFir(b,x,bank(x)+4,rn(h*R.range(.61,1.22)),R.int(0,32767),R.range(.17,.22),R.range(.11,.29),R.range(.57,.84));
    }
  }
}

/* Лёд отвесный лишь у самого разлома. Дальше от края под снегом
   показываются широкие грани гранита, на гребне — хвоя и слоёный наст. */
function passGround(l,f,b){
  const s=13,R=rng(14),dark=FIRN[0],root=hex('#100e11');
  const gy=x=>FRONT_UP-l.y[x];
  let gap=0;
  for(let x=0;x<l.w;x++){
    if(gap<l.pits.length&&x>=l.pits[gap].x1)gap++;
    const p=l.pits[gap],u=l.pits[gap-1],y=gy(x);
    if(p&&x>p.x0)continue;
    const edge=Math.min(p?p.x0-x:200,u?x-u.x1:200);
    const shelf=Math.max(Math.min(x-2580,3430-x),x-6090);
    const k=rn(4+3*smooth(clamp((shelf+8)/16,0,1))+vnoise(x/26,3,s)*5+vnoise(x/7,1,s)*3);
    const reach=Math.max(19-edge,shelf),crystal=reach>0;
    for(let d=-1;d<167;d++){
      if(d<k){
        const a=vnoise(x/11,(d-x*.025)/4,s);
        const j=d<1?(x%9===1?7:8):d<3?7:d>k-3?(a>.47?4:3):d<k*.62?(a>.67?7:6):a>.61?6:5;
        f.set(x,y+d,FIRN[j]);continue;
      }
      // Под настом лёд входит в трещины гранита по косой.
      const z=y+d,ice=reach>14||reach>-12&&reach>(d-18)*.22+12*(vnoise(x/12,z/9,317)-.5);
      const glaze=ice&&d<38+Math.sin(x*.13)*5+fbm(x/26,z/16,46)*12;
      const v=glaze?18:13;
      const n=vnoise((x+.48*z)/v,z/v,13),m=vnoise((x-.27*z)/(v*1.6),z/19,6);
      const rib=vnoise(x/(glaze?6:22),z/(glaze?31:14),26),seam=n*.57+m*.43-rib*.13;
      let c=seam>.59?3:seam>.49?2:seam>.45?1:seam>.41?0:seam>.36?2:3;
      if(d<k+1)c=1;else if(d<k+3)c--;
      if(rib>.67)c++;else if(rib<.31)c--;
      if(glaze&&rib>.49&&n>.59)c+=2;
      if(!glaze&&m>.62&&d-k<5)c=2;
      let col=(glaze?GLACIER:FROSTSTONE)[clamp(c+(glaze?1:0),0,glaze?6:4)];
      const a=smooth((d-k-10)/75);
      if(d<k+4&&!glaze)col=mix(col,HUE.soil[1],.37);
      f.set(x,z,mix(col,d>67?root:dark,a));
    }
    const n=vnoise(x/24,8,7);
    if((n>.65||crystal&&n>.45)&&edge>4&&R()<.33){
      const h=R.int(4,crystal?23:12);
      passTip(f,x,y+k-2,h,crystal);
    }
    if(edge>2&&R()<.08)f.rect(x,y+R.int(2,5),R.int(1,4),1,R()<.38?FIRN[7]:FIRN[5]);
  }
  for(const p of l.pits){
    const Y=WORLD_UP-l.y[p.x0],fy=gy(p.x0);
    for(let x=p.x0;x<=p.x1;x++){
      const e=Math.min(x-p.x0,p.x1-x),left=x<(p.x0+p.x1)*.5;
      const t=rn(-clamp(e,0,6)*.78);
      for(let d=t;d<165;d++){
        const a=e+(vnoise(x/4,d/17,p.x0)-.5)*5;
        const k=d<t+2?6:d<t+6?4:a<5?(left?4:2):a<7?(left?3:1):a<8?1:2;
        b.set(x,Y+d,mix(GLACIER[k],root,smooth(d/82)));
      }
      if(e>5&&R()<.24)passTip(b,x,Y-1,R.int(7,22),1);
      const side=rn(3*fbm(x/4,2,p.x0));
      for(let d=0;d<166;d++){
        if(d>=93){f.set(x,fy+d,root);continue;}
        const lean=fbm(d/7,4,x-p.x0<12?1:2)*6-4+side;
        if(!e||e<lean)f.set(x,fy+d,mix(e>lean-1?FIRN[left?4:6]:GLACIER[left?2:3],root,smooth(d/70)));
      }
    }
    for(let i=p.x0+4;i<p.x1;i+=R.int(4,9)){
      const h=R.int(19,38),u=R.int(-3,4),y=fy+94;
      f.poly([i-5,y,i+u,y-h,i+5,y],GLACIER[2]);
      f.poly([i+1,y,i+u,y-h,i+5,y],GLACIER[4]);f.line(i+u,y-h,i+3,y-h*.5,GLACIER[5]);
    }
    // Нижние грани шипов уходят в тень, как стены разлома.
    for(let x=p.x0-1;x<=p.x1+4;x++){
      const shade=74+rn(8*vnoise(x/6,2,p.x0));
      for(let d=shade;d<=93;d++){
        const c=f.get(x,fy+d);
        if(c)f.set(x,fy+d,mix(c,root,smooth((d-shade)/(93-shade))));
      }
    }
    for(const [x,d] of [[p.x0,-1],[p.x1,1]]){
      for(let k=0;k<4;k++)passTip(f,x+d*k*3,fy+2+k*2,R.int(7,22),1);
      passDust(b,x+d*11,Y,11,5,6,x);
    }
  }
}

function passPerch(b,x,y,seed,o){
  const e=ledge(o.id),a=rn(x-(e.x1-e.x0)/2),z=a+e.x1-e.x0,top=y-e.h+o.on;
  const left=a+3,right=z-3,r=HUE.wood,m=FROSTSTONE,R=rng(seed);
  const base=q=>y+o.on+rn(ground(e.x0+q-a))+1;
  const rung=a+o.rung-e.x0;
  // Шпоры стоят на камне. На склоне низ каждой пяты повторяет наст,
  // верх горизонтален — туда и входит шип бревна.
  const posts=[],pins=[];
  const shoe=v=>{
    const Y=base(v);
    for(let i=-7;i<=7;i++){
      const n=Math.max(2,base(v+i)-Y+6),x=v+i;
      b.rect(x,Y-6,1,n,m[1]);
      if(Math.abs(i)<7)b.rect(x,Y-5,1,n-1,m[i< -4?2:3]);
      b.rect(x,Y-7,1,2,m[5]);b.set(x,Y-7,m[6]);
    }
    bind(b,v-4,Y-13,9);
    passDust(b,v,Y-2,10,5,6,v);
    posts.push(v);
  };
  // От одной врубки в стойке до одного нагеля под настилом.
  const knee=(v,d,span)=>{
    const end=v+span*d,start=Math.min(base(v)-15,top+span+9);
    brace(b,v,start,end,top+4,6,seed+v,{r});
    pins.push(end);
  };
  for(const [v,d] of [[left,1],[right,-1]]){
    const Y=base(v),span=Math.min(46,Math.abs(v-rung)-12);
    knee(v,d,span);
    stanchion(b,v,Y,top-13,7,seed+v,{r});
    // Короткое седло несёт нижнюю балку. На наклонном брусе
    // видна врубка у столба, по другую сторону — торец шипа.
    const h=Math.min(Y-15,top+span+9);
    for(const [t,k] of [[top+9,8],[top+13,6],[h-3,5]]){
      b.rect(v-k,t,2*k+1,5,r[1]);b.rect(v-k+1,t,2*k-1,3,r[3]);b.rect(v-k,t,2*k+1,1,r[5]);
    }
    b.rect(v-2,h-2,5,4,HUE.iron[1]);b.set(v,h-1,HUE.iron[5]);
    bind(b,v-4,top+10,9);bind(b,v-4,top-11,9);
    b.rect(v-4,top-14,9,2,r[4]);passDust(b,v,top-14,6,3,7,v);
    shoe(v);
  }
  if(e.id==='pass-deck1'){
    const mid=rn((left+right)*.5);
    for(const d of [-1,1])knee(mid,d,Math.min(41,Math.abs(mid-rung)-12));
    stanchion(b,mid,base(mid),top+4,7,seed+mid,{r});bind(b,mid-4,top+9,9);
    shoe(mid);
  }
  // Поручни стоят за вещами. Над выходом с лестницы и по обе
  // стороны от поднятой крышки ларя оставляем открытое небо.
  const rail=(a,z,rope)=>{
    const y=top-(rope?16:19);
    if(rope){
      const x=rn((a+z)*.5);
      b.noodle(a,y,x,y+12,z,y,1.3,1.3,r[1]);
      b.noodle(a,y-1,x,y+11,z,y-1,.55,.55,r[5]);
    }else{
      joist(b,a-2,z+3,y,4,seed+a,{r});
      b.rect(a-2,y-1,z-a+5,2,FIRN[5]);b.rect(a,y-1,z-a,1,FIRN[7]);
      for(const d of [-1,1]){
        const u=d<0?a:z;
        brace(b,u,top-5,u-d*10,y+2,3,seed+u,{r});
      }
    }
    for(const u of [a,z]){
      stanchion(b,u,top,y-4,5,u,{r});
      b.rect(u-3,y-1,7,5,r[1]);b.rect(u-3,y,7,3,r[4]);
      b.set(u,y+1,m[1]);b.set(u,y,m[6]);
      passDust(b,u,y-3,5,3,6,u);
    }
  };
  if(e.id==='pass-deck0')rail(left+55,rung-13,false);
  else if(e.id==='pass-deck1'){
    rail(left+129,right-91,true);
    rail(right-91,right-53,true);
  }else{
    rail(left,rung-13,false);rail(rung+13,rung+35,true);
  }
  // Ножки не должны висеть на перепаде высоты даже на один пиксель.
  rungs(b,rung-6,top+11,Math.min(base(rung-6),base(rung+6)));
  for(const u of [rung-6,rung+5]){
    const v=Math.max(base(u),base(u+1));
    b.rect(u,top+4,2,v-top-4,r[3]);b.rect(u+1,top+4,1,v-top-4,r[5]);
    bind(b,u-1,top+7,4);
  }
  deckArt(b,a,z,top,seed);
  joist(b,a-2,z+2,top+5,4,seed,{r,k:-2});
  // Нагели видны на лицевой кромке. Скобы держат даже центральную
  // стойку и не перекрывают просвет между тетивами лестницы.
  for(const u of [...pins,...posts]){
    const wide=posts.includes(u);
    b.rect(u-2,top+1,5,wide?9:6,m[1]);b.rect(u-1,top+1,3,wide?8:5,m[3]);
    b.set(u,top+2,m[6]);b.set(u,top+3,m[2]);
    if(wide)b.set(u,top+7,m[5]);
  }
  // Торцы балок выступают на обе стороны. Под нависающим
  // торцом видна пята, над ней узкая полоса подмёрзшего дерева.
  for(const [u,d] of [[left,1],[right,-1]]){
    const t=top+6;
    b.ellipse(u,t,6,6,r[0]);b.ellipse(u,t,5,5,r[4]);b.ellipse(u,t,4,4,r[2]);
    b.ellipse(u,t,3,3,r[3]);b.rect(u-1,t-1,3,3,m[1]);b.set(u,t-1,m[6]);
    for(const n of [12,16,20]){
      b.line(u+n*d,t-3,u+(n+2)*d,t,r[1],2);
      b.line(u+n*d,t-3,u+(n+2)*d,t,r[5]);
    }
    if(e.id==='pass-deck2'){
      // Низ внешней пары раскосов связан с серединой верхней.
      const v=base(u)-16,span=Math.min(46,Math.abs(u-rung)-12);
      const h=Math.min(base(u)-15,top+span+9),end=u+d*rn(span/2),k=rn((h+top+4)/2);
      brace(b,u,v,end,k,5,113+u,{r,k:-1});
      b.rect(end-2,k-2,5,5,m[1]);b.rect(end-1,k-1,3,3,m[3]);b.set(end,k-1,m[6]);
      b.rect(u-5,v-2,11,5,m[1]);b.rect(u-4,v-2,9,3,m[3]);b.set(u,v-1,m[6]);
    }
  }
  for(let u=a-3;u<z+4;u++){
    b.set(u,top-2,FIRN[6]);if(vnoise(u/9,1,seed)>.3)b.set(u,top-3,FIRN[7]);
    if(Math.abs(rung-u)<11||posts.some(x=>Math.abs(x-u)<6)||pins.some(x=>Math.abs(x-u)<5))continue;
    if(vnoise(u/13,6,seed)>.56&&R()<.29)passTip(b,u,top+8,R.int(4,16),true);
  }
}

function passStone(b,x,y,w,h,s,col=FROSTSTONE,cap=6){
  const half=rn(w*.65)+2,q=new Buf(half*2,rn(h)+23);
  boulderOf(q,half,h+17,w,h,s,{moss:0,r:col,sink:4});
  for(let i=0;i<q.w;i++){
    let j=0;while(j<q.h&&!q.get(i,j))j++;
    if(j>q.h-4||j>h*.64+17)continue;
    const k=rn(1+cap*(.16+.84*vnoise(i/18,j/19,s+1))),edge=i>half?7:6;
    q.rect(i,j-k,1,k+1,FIRN[edge-2]);q.rect(i,j-k,1,1+rn(k*.27),FIRN[edge-1]);q.set(i,j-k,FIRN[edge]);
  }
  b.blit(q,x-half,y-h-17);
}
function passCabin(b,x,y,s){
  const q=new Buf(158,153),r=FROSTSTONE;
  const u=79,v=149;
  q.rect(u-41,v-93,14,59,r[2]);
  for(let i=0;i<6;i++)q.rect(u-40,v-90+5*i,11,4,r[i%2?4:3]);
  q.rect(u-43,v-94,17,5,r[4]);q.rect(u-43,v-94,17,1,r[6]);
  passDust(q,u-35,v-94,10,5);
  // Мох летнего сруба не проступает ни сквозь наст, ни на трубе.
  const summer=new Buf(q.w,q.h);
  lodge(summer,u,v,s);
  q.rect(u-48,v-42,96,7,HUE.wood[2]);
  q.blit(summer,0,0,false,c=>WOODS.moss.includes(c)?0:c);
  // Зимний фронтон зашит до конька. На сухой лобовой доске
  // рога целиком помещаются между стропилами.
  const w=HUE.wood;
  boards(q,u-43,u+44,v-43,v-90,s,{r:w,w:8,
    miss:(X,Y)=>Y<v-89+Math.abs(X-u)});
  joist(q,u-49,u+50,v-46,7,s,{r:w});
  stanchion(q,u,v-46,v-87,7,s,{r:w});
  const h=v-56;
  for(const d of [-1,1]){
    const X=a=>u+d*a;
    brace(q,X(34),v-44,X(22),v-57,4,s+d,{r:w});
    q.path([X(2),h,X(11),h-4,X(14),h-11],IVORY[2],3);
    q.path([X(2),h-1,X(11),h-5,X(14),h-12],IVORY[4]);
    q.path([X(10),h-4,X(8),h-10,X(5),h-13],IVORY[3],2);
    q.path([X(11),h-4,X(17),h-7],IVORY[4],2);
  }
  q.ellipse(u,h+1,5,5,IVORY[1]);q.ellipse(u,h,4,4,IVORY[4]);
  q.rect(u-2,h,4,7,IVORY[3]);
  for(const i of [-3,1])q.rect(u+i,h,2,2,IVORY[0]);
  q.rect(u-1,h+5,2,1,IVORY[1]);
  for(let i=-66;i<=66;i++){
    const t=Math.abs(i)/56;
    const a=rn(v-96+t*54+2*Math.sin(t*2.6)),shape=vnoise(i/12,0,s);
    const k=rn(3+shape*5);
    q.rect(u+i,a-k,1,k+6,FIRN[i<0?4:5]);
    q.rect(u+i,a-k,1,k+2,FIRN[i<0?5:6]);
    q.rect(u+i,a-k,1,2,FIRN[i<0?6:7]);
    q.rect(u+i,a+6,1,5,w[i<0?2:3]);q.set(u+i,a+7,w[i<0?4:5]);q.set(u+i,a+10,w[1]);
    if(Math.abs(i)>55&&i%3===0)passTip(q,u+i,a+11,rn(4+shape*14),i>0);
  }
  // Срезы брёвен выступают из-под свеса. Три точки опоры у
  // каждого стропила — венец, короткая бабка и торец конька.
  const metal=HUE.iron;
  function pad(X,Y){
    q.rect(X-4,Y-4,9,9,w[1]);q.rect(X-3,Y-3,7,7,w[4]);
    q.rect(X-3,Y-3,7,1,w[6]);q.rect(X-2,Y-1,5,3,w[2]);q.set(X,Y-1,w[6]);
  }
  for(const d of [-1,1]){
    const a=u+d*42;
    stanchion(q,a,v-5,v-43,6,s+d,{r:w});
    for(const z of [v-36,v-12])bind(q,a-4,z,8);
    q.rect(a-5,v-7,11,6,r[1]);q.rect(a-4,v-6,9,4,r[3]);q.rect(a-5,v-7,11,1,r[5]);
    brace(q,a,v-27,u+57*d,v-33,5,s+d,{r:w,k:-1});
    q.rect(a-2,v-30,5,5,metal[1]);q.rect(a-1,v-29,3,3,metal[3]);q.set(a,v-29,metal[6]);
    pad(a,v-43);pad(u+56*d,v-34);
  }
  // Наличники и утопленная дверь с двумя коваными петлями.
  const door=u+18;
  for(const d of [-1,1]){
    stanchion(q,door+13*d,v-4,v-39,5,s+d+8,{r:w});
    q.rect(door+d*13-3,v-8,7,4,w[1]);q.rect(door+d*13-2,v-7,5,3,w[3]);
  }
  joist(q,door-17,door+18,v-41,5,s,{r:w});
  for(const h of [v-30,v-12]){
    q.rect(door-11,h-1,16,4,metal[0]);q.rect(door-10,h,14,2,metal[3]);
    q.rect(door-12,h-2,3,6,metal[1]);q.rect(door-11,h-2,1,5,metal[5]);q.set(door+2,h,IVORY[4]);
  }
  q.rect(door+4,v-24,5,8,w[1]);q.ellipse(door+6,v-20,2,3,HUE.gold[3]);
  q.rect(door+5,v-22,2,2,HUE.gold[5]);
  q.rect(door-16,v-5,33,5,r[1]);q.rect(door-16,v-4,33,2,r[4]);
  for(const a of [u-36,u-19])stanchion(q,a,v-19,v-35,3,s+2,{r:w});
  joist(q,u-39,u-15,v-38,4,s,{r:w});
  joist(q,u-39,u-15,v-22,4,s+1,{r:w});
  // Под коньком вместо тонких пересекающихся жердей — стыковка
  // двух резных досок с железным замком, закрывающим пропил.
  for(const d of [-1,1]){
    const p=(...a)=>a.map((k,i)=>i%2?v-k:u+d*k);
    q.poly(p(-9,80,-13,83,4,108,11,114,18,114,22,110,23,105,19,108,14,107,9,101,5,92),w[0]);
    q.poly(p(-10,82,-11,83,5,107,12,113,17,113,21,109,14,110,9,104,4,94),w[4]);
    q.path(p(-11,83,6,107,12,112,17,112,21,109),w[6]);
    q.path(p(7,103,14,109,18,109),w[2],2);
    q.set(u+15*d,v-111,INK);
  }
  q.ellipse(u,v-95,6,6,w[0]);q.ellipse(u,v-95,5,5,metal[3]);
  q.ellipse(u,v-94,4,4,metal[1]);q.ellipse(u,v-95,2,2,HUE.gold[4]);q.set(u+1,v-96,IVORY[5]);
  q.rect(u-35,v-22,17,2,FIRN[6]);q.rect(u+6,v-4,27,1,FIRN[5]);
  b.blit(q,x-u,y-v,false,c=>mix(c,FIRN[2],.18));
}
function passFence(b,a,z,s){
  const R=rng(s),n=rn((z-a)/31),r=HUE.wood;
  for(let i=0;i<=n;i++){
    const x=rn(lerp(a,z,i/n)),y=WORLD_UP-heightAt(x),h=R.int(25,34);
    if(i<n){
      const X=rn(lerp(a,z,(i+1)/n)),v=WORLD_UP-heightAt(X);
      for(const d of [10,21]){
        b.line(x,y-d,X,v-d,r[2],4);b.line(x,y-d-1,X,v-d-1,r[4],2);
        b.line(x,y-d-2,X,v-d-2,FIRN[d===10?4:6]);
      }
    }
    pole(b,x-2,y-h,y+2,5);bind(b,x-3,y-24,7);passDust(b,x,y-h,5,4,6,i);
    passDust(b,x,y,10,R.int(4,8),5,s);
  }
}
function passBack(l,b){
  const y=x=>WORLD_UP-l.y[x],S=rng(l.seed+2);
  for(const [x,h,w,k] of [[85,196,.23,.14],[117,266,.20,.27],[297,162,.23,.26],[342,189,.225,.33],[414,231,.235,.12],
      [783,149,.23,.21],[843,220,.208,.18],[1133,137,.2,.29],[1397,153,.22,.21],[1730,173,.23,.11],
      [1799,226,.23,.23],[1871,154,.25,.13],[2105,177,.18,.27],[2144,220,.23,.07],[2260,140,.18,.34],
      [2639,129,.23,.17],[3380,107,.2,.24],[3686,156,.22,.16],[3903,125,.17,.19],[4386,199,.23,.17],
      [4441,138,.18,.2],[4812,101,.27,.25],
      // Ветви обрамляют двор, оставляя просвет и у морд, и у фонарей.
      [5111,199,.196,.13],[5344,243,.206,.17],[5373,114,.23,.28],
      [5563,188,.226,.13],[5998,152,.24,.31],[6085,216,.2,.17],[6805,172,.21,.23],[6902,221,.19,.14]]){
    passFir(b,x,y(x)+2,h,x,w,.26,k,true);
  }
  for(const x of [1150,1594,1806,2693,3606,3764,4541,5406,5805,6145,6790]){
    const q=new Buf(147,204);
    deadFir(q,74,201,S.int(93,169),x,{r:HUE.wood});
    b.blit(q,x-74,y(x)-201,false,c=>mix(c,FIRN[3],.48));
  }
  // За зимовьем ограда продолжается от угла. Ворон на третьей стойке.
  passFence(b,272,362,242);
  for(const [a,z] of [[372,432],[905,971],[1432,1497],[2250,2326],[2450,2569],[3885,3966],[4433,4500],[5092,5150],[5291,5356],[5900,5970]])passFence(b,a,z,a);
  passCabin(b,PASS_RIDGE.window,y(PASS_RIDGE.window)+2,27);
  for(const [x,w,h] of [[826,47,29],[1410,69,34],[1837,82,52],[2084,71,26],
     [2625,84,38],[3473,84,38],[3639,85,54],[3830,54,24],[4172,67,37],[4554,92,32],
     [4813,55,33],[4885,107,55],[5018,83,37],[5402,57,23],[6018,42,18],[6416,54,16],[6734,75,27],[6815,110,52]]){
    passStone(b,x,y(x)+4,w,h,x);
  }
  passAltar(b,SKADI_ALTAR,y(SKADI_ALTAR));
  for(const [x,h] of PASS_RIDGE.watch)passCrag(b,x,y(x),h,x);
  passHaven(b,3560,y(3560)+2,false);passHaven(b,4951,y(4951),true);
  for(let x=19;x<l.w-7;x+=S.int(7,26)){
    if(l.pits.some(p=>x>=p.x0-9&&x<=p.x1+9)||x>2730&&x<3420||x>6180&&x<6750)continue;
    const k=S();
    if(k<.63)passDust(b,x,y(x)+3,S.int(8,26),S.int(5,13),S.int(5,6),x);
    else if(k<.77)passStone(b,x,y(x)+3,S.int(12,32),S.int(7,15),x,FROSTSTONE,3);
  }
}

// Для ног птицы и рисунка берём одну и ту же кромку наста.
// Над карнизом и над коньком снег примят в ровную площадку.
function passSnowRise(i){
  if(Math.abs(i+46)<=2)return 100;
  if(Math.abs(i+46)<=5)return 99;
  if(Math.abs(i)<=3)return 121;
  if(Math.abs(i)<=5)return 120;
  if(Math.abs(i)<=10)return 125-Math.abs(i);
  return 76+shrinePitch(i)+3+rn(vnoise(i/12,0,5220)*4);
}
function passRoof(b,x,y){
  for(let i=-49;i<=49;i++){
    const u=x+i,top=y-1-passSnowRise(i),base=y-77-shrinePitch(i);
    b.rect(u,top,1,base-top+2,FIRN[i<0?4:5]);
    b.rect(u,top,1,base-top,FIRN[i<0?5:6]);
    b.set(u,top,FIRN[i<0?6:7]);
  }
  // Наледь врастает в нижнюю кромку. Свободный край не заходит
  // на подвесы фонарей, резьбу или ткань.
  for(const [i,h] of [[-20,6],[17,6],[20,10],[23,5],[44,8],[46,5]])passTip(b,x+i,y-77,h,true);
  for(const d of [1,-1])passDust(b,x+35*d,y-1,16,6,6,12);
}
function passIdol(b,x,y,s){
  const r=ramp('#191415 #3c332c #6a5646 #9f8a69 #bdab86 #ded6b4 #eee6ce');
  const w=HUE.wood;
  pole(b,x-3,y-31,y,7);bind(b,x-4,y-15,9);
  for(const d of [-1,1]){
    const p=(a,v)=>[x+a*d,y-v];
    for(const k of [3,1]){
      const c=r[k===3?1:d===1?5:4];
      b.path([...p(4,23),...p(10,26),...p(15,35),...p(14,41)],c,k);
      b.path([...p(11,28),...p(17,30),...p(20,35)],c,k);
      b.path([...p(14,34),...p(10,35),...p(9,39)],c,k);
    }
    b.path([...p(1,27),...p(8,30),...p(6,23)],w[1],3);
    b.poly([...p(0,29),...p(5,28),...p(7,25),...p(3,18),...p(2,13),...p(0,13)],r[d===1?5:3]);
    b.path([...p(2,22),...p(5,23),...p(4,21)],r[0],2);b.set(x+d*4,y-22,GLACIER[7]);
    b.path([...p(5,15),...p(7,7),...p(6,4)],HUE.red[3],2);
  }
  b.line(x,y-26,x,y-19,r[6]);b.rect(x-1,y-16,3,2,r[1]);b.rect(x-2,y-13,5,1,r[4]);
  passDust(b,x,y+1,7,5,6,s);
}
KIND.frostMask={w:42,h:43,hp:1,n:12,heroOnly:true,mat:'wood',art:passIdol};
function passCrag(b,x,y,h,s){
  // Охотница ступает на ровный снежный карниз. Под ним видны сломы
  // породы, провал со свисающим льдом и узкая тропа коз.
  const R=rng(s),left=-R.int(29,48),right=R.int(24,49);
  const c=FROSTSTONE;
  const r=c.map(a=>mix(a,FIRN[3],.38));
  for(let u=left-11;u<=right+19;u++){
    const k=rn(Math.max(0,Math.abs(u)-13)*(u<0?1.07:.52)+vnoise(u/10,0,s)*5);
    const cap=Math.abs(u)<16?0:rn(k*.72)+(u<-29?9:0);
    for(let d=cap;d<h+20;d++){
      if(u<left&&left-u>d*.17||u>right&&u-right>(d-19)*.36)continue;
      const n=vnoise((u-d*.44)/19,d/25,s),w=vnoise((u+.3*d)/9,d/17,s+3);
      let i=d===cap?7:n>.72?4:n>.34?3:2;
      if(w<.23)i-=2;else if(w>.68)i++;
      if(d<cap+3)i++;if(d>h-15)i--;
      b.set(x+u,y-h+d,r[clamp(i,0,7)]);
    }
    if(u<left||u>right)continue;
    const top=y-h+cap,z=rn(1+vnoise(u/17,4,s)*6);
    b.rect(x+u,top,1,z,FIRN[5]);b.rect(x+u,top,1,1+rn(z*.32),FIRN[u>0?7:6]);
    if(R()<.12)passTip(b,x+u,top+z,R.int(4,15),true);
  }
  passStone(b,x-31,y+4,55,rn(h*.56),s+25,c,4);
  passStone(b,x+29,y+7,59,rn(h*.49),s+51,c,4);
}
// Над очагом доски идут под крутым углом. За решёткой темнеет
// продух, на поперечных брусьях лежат края снежной шапки.
function passSmokeRoof(b,x,y){
  const r=HUE.wood,m=HUE.iron;
  for(let i=-77;i<=77;i++){
    const u=x+i,v=y-48+rn(Math.abs(i)*.68);
    const k=(i+80)%8;
    b.rect(u,v,1,y+13-v,r[k===0?1:k===1?4:k===7?2:i<0?2:3]);
    const snow=rn(7+7*vnoise(i/19,1,16)),t=v-snow-6;
    b.rect(u,t,1,snow+12,FIRN[i<0?4:5]);
    b.rect(u,t,1,snow,FIRN[i<0?5:6]);
    b.rect(u,t,1,2,FIRN[i<0?6:7]);
  }
  for(const d of [-1,1]){
    brace(b,x+6*d,y-32,x+46*d,y+11,6,36+d,{r});
    brace(b,x-5*d,y-49,x+77*d,y+7,9,38+d,{r});
    b.line(x-5*d,y-53,x+77*d,y+3,r[5]);
    b.line(x-5*d,y-50,x+77*d,y+6,r[2]);
    const a=x+d*64;
    stanchion(b,a,y+12,y-3,9,73+d,{r});
    b.rect(a-5,y-2,11,5,m[1]);b.rect(a-4,y-2,9,3,m[3]);b.set(a,y-1,m[6]);
    b.rect(x+d*75-5,y+5,10,7,r[1]);b.rect(x+d*75-5,y+5,10,3,r[4]);
    passDust(b,x+d*75,y+5,6,4,6,9+d);
  }
  b.rect(x-13,y-17,27,26,r[0]);
  for(let i=0;i<4;i++)joist(b,x-11,x+12,y-16+i*6,4,430+i,{r,k:-1});
  for(const d of [-1,1])stanchion(b,x+d*13,y+12,y-19,4,170+d,{r});
  joist(b,x-16,x+17,y-21,6,142,{r});
  joist(b,x-17,x+18,y+6,5,329,{r});
  b.rect(x-4,y-45,9,22,r[1]);b.rect(x-3,y-46,6,21,r[4]);
  b.ellipse(x,y-45,6,6,r[0]);b.ellipse(x,y-45,5,5,m[3]);
  b.ellipse(x,y-45,3,3,m[1]);b.rect(x-1,y-46,3,3,m[5]);
  passDust(b,x,y-50,7,5,6,90);
  for(const i of [-69,-65,-38,30,39,69,76])passDust(b,x+i,y+12,9,3,6,i);
}
// Арка вырублена в двух рядах скалы. У замка грани светлее,
// у основания камни входят в боковые устои.
function passTunnel(b,x,y){
  const r=FROSTSTONE;
  const point=(j,w)=>[x+rn(w*Math.cos(Math.PI*j/13)),y-rn(w*Math.sin(Math.PI*j/13))];
  for(let j=0;j<13;j++){
    const a=w=>point(j,w),v=w=>point(j+1,w);
    const h=j===6?68:60+j%3;
    b.poly([...a(34),...a(h),...v(h),...v(34)],r[1]);
    b.poly([...a(38),...a(h-2),...v(h-2),...v(38)],r[j%3===0?4:3]);
    b.line(...a(38),...a(h-1),r[1],2);
    b.line(...a(h-2),...v(h-2),r[5],2);
    b.line(...a(38),...v(38),r[5]);
    b.line(...a(47),...v(47),r[2],2);
    b.line(...a(49),...v(49),r[4]);
  }
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const u=x+d*47,z=y+8*i;
      b.rect(u-14,z,29,9,r[1]);b.rect(u-13,z,27,7,r[3]);
      b.rect(u-13,z,27,1,r[5]);b.rect(u-13,z+1,3,6,r[2]);
    }
  }
}
function passHaven(b,x,y,bridge){
  const h=bridge?98:103,w=bridge?48:64,r=FROSTSTONE,top=y-h,W=HUE.wood;
  passCrag(b,x-40,y,bridge?137:94,x-5);
  passCrag(b,x+48,y+4,bridge?90:101,x+11);
  if(bridge)passStone(b,x-4,top+42,159,61,x,r,11);
  b.rect(x-w+1,top+16,w*2,h+6,FIRN[0]);
  for(let i=-w;i<w;i++){
    const k=rn((1-Math.pow(i/w,2))*32),n=vnoise(i/9,1,x);
    const X=x+i,Y=y-28-k;
    b.rect(X,top+16,1,Y-top-15,r[n<.42?2:3]);
    if(bridge){
      b.rect(X,Y,1,72,FIRN[n<.3?1:2]);
      b.rect(X,Y+11,1,72,FIRN[0]);
    }
  }
  if(bridge)passTunnel(b,x,y-22);
  else{
    boards(b,x-w,x+w,y+4,top+16,x,{r:W,w:10,k:-2});
    joist(b,x-w,x+w,top+21,5,x,{r:W,k:-2});
    joist(b,x-w,x+w,y-18,6,x+1,{r:W,k:-1});
    // Влажную обшивку за огнём защищает низкая кладка из сланца.
    for(let j=0;j<6;j++){
      const z=y-5-j*6;
      for(let i=-17;i<=17;i++){
        const d=(i+21+(j%2)*7)%14;
        b.rect(x+i,z,1,6,r[d===0?0:d===1?3:2]);b.set(x+i,z,r[1]);
      }
    }
    b.rect(x-20,y-40,41,5,r[1]);b.rect(x-19,y-40,39,3,r[4]);
  }
  for(const d of [1,-1]){
    const u=x+w*d;
    brace(b,u,y-39,u-28*d,top+18,7,x+d,{r:W});
    stanchion(b,u,y+8,top+9,10,x+d,{r:W});
    joist(b,u-8,u+8,top+21,6,x+d,{r:W,k:-1});
    bind(b,u-6,top+27,12);bind(b,u-6,top+69,12);
    b.rect(u-9,y-9,19,23,r[2]);b.rect(u-9,y-9,19,2,r[5]);
    passDust(b,u,y-1,17,7,6,x+d);
    if(!bridge){
      // Верхний ряд поленницы лежит во впадинах нижнего.
      for(let j=0;j<2;j++)for(let i=0;i<4-j;i++){
        const X=u-d*(14+8*i+4*j),Y=y-5-7*j;
        b.ellipse(X,Y,4,4,W[1]);b.ellipse(X,Y,3,3,W[4]);b.set(X,Y,W[2]);
      }
    }
  }
  joist(b,x-w-10,x+w+11,top+11,10,x,{r:W});
  for(const d of [1,-1])for(let i=0;i<6;i++)rune9(b,x+d*(7+i*8),top+13,i,W[5]);
  if(bridge)passDust(b,x,top+12,w+17,19,6,43);
  else passSmokeRoof(b,x,top);
  // Силовая балка входит в торцевые колодки. У входа в тоннель
  // по бокам набраны три ряда тёмного камня, утопленные в склон.
  for(const d of [-1,1]){
    const u=x+w*d;
    for(const [a,k] of [[u,18],[u-d*28,17]]){
      const size=a===u?6:3,z=top+k;
      b.ellipse(a,z,size+1,size+1,W[0]);b.ellipse(a,z-1,size,size,W[4]);
      b.ellipse(a,z,size-1,size-1,W[2]);b.ellipse(a,z,size-2,size-2,W[3]);
      b.rect(a-1,z-1,3,3,HUE.iron[1]);b.set(a,z-1,HUE.iron[6]);
      b.line(a-size+2,z-size,a+size-2,z-size,W[6]);
    }
    for(let i=0;i<3;i++){
      const lo=u-10+i,hi=top+24+i*3;
      b.rect(lo,hi,21-2*i,4,W[1]);b.rect(lo+1,hi,19-2*i,2,W[4-i]);
    }
    b.rect(u-5,y-42,11,8,W[0]);b.rect(u-4,y-42,9,6,W[3]);b.rect(u-4,y-42,9,1,W[5]);
    b.rect(u-2,y-41,5,4,HUE.iron[1]);b.set(u,y-40,HUE.iron[5]);
    if(bridge){
      for(let j=0;j<3;j++){
        const w=10-j*2,t=y-8-j*6;
        b.rect(u-w,t,2*w+1,7,r[1]);b.rect(u-w+1,t,2*w-1,5,r[3]);
        b.rect(u-w+1,t,3,5,r[2]);b.rect(u-w,t,2*w+1,1,r[5]);
      }
    }
  }
  for(const i of bridge?[-16,-13,-10,11,14,17]:[-9,-6,-2,5,8,37,-37])
    passTip(b,x+i,top+21,7+i*i%15,i>0);
  const m=HUE.iron;
  if(bridge){
    // Цепь идёт в просвете перед раскосом, от скобы до дужки.
    const u=x+PASS_RIDGE.lamp;
    b.rect(u-2,top+16,5,6,m[1]);b.rect(u-1,top+17,3,4,m[3]);b.set(u,top+18,m[5]);
    b.rect(u-1,top+21,3,15,m[0]);b.rect(u,top+21,1,15,m[4]);
    for(let i=23;i<35;i+=4)b.rect(u-1,top+i,3,1,m[3]);
    b.path([u-6,top+39,u,top+34,u+6,top+39],m[0],3);
    b.path([u-6,top+38,u,top+34,u+6,top+38],m[4]);
    b.rect(u-7,top+39,15,17,INK);
    b.rect(u-5,top+40,11,14,hex('#b35d27'));b.rect(u-2,top+40,5,13,hex('#ffe88c'));
    b.rect(u-5,top+42,11,2,W[0]);b.rect(u-5,top+52,11,1,W[0]);
    b.rect(u-8,top+38,17,2,W[2]);b.rect(u-8,top+38,17,1,m[4]);
  }else{
    for(const d of [1,-1]){
      const u=x+d*22;
      // Знаки привязаны к короткой жерди. Подол — одно полотно.
      for(const q of [-1,1]){
        const a=u+q*6;
        b.rect(a-2,top+21,5,4,m[1]);b.rect(a-1,top+21,3,3,m[3]);b.set(a,top+22,m[5]);
        b.line(a,top+24,u+q*8,top+34,W[1],3);
        b.line(a,top+24,u+q*8,top+34,W[6]);
      }
      b.poly([u-9,top+34,u+10,top+34,u+10,top+55,u,top+62,u-9,top+55],
        X=>HUE.red[Math.abs(X-u)>7?1:X<u-3||X>3+u?3:2]);
      b.path([u-8,top+54,u,top+60,u+8,top+54],HUE.gold[3],2);
      joist(b,u-12,u+13,top+33,3,u,{r:W});
      for(const i of [-8,8])b.rect(u+i-1,top+32,3,4,W[5]);
      rune9(b,u-1,top+43,d>0?0:5,HUE.gold[5]);
    }
  }
}
