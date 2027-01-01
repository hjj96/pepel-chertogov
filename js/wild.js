'use strict';
/* Дозор над домом Ульфа. Те же породы деревьев, четыре дальних
   плана и подстилка, что на первой тропе в Чёрном бору. */
const WATCH=LANDS.wild;
const WATCH_TRAPS=[403,1042,1371,1894,2365,2770,3961,4077,4872,5345,6135];
const WATCH_SIGNS=[1499,1746,4572],WATCH_POLES=[1358,2563,2820,4901,5821];
const SYRUP=[301,707,914,1627,2037,2791,4038,5260];
const CINDER_BARK=ramp('#120f0e #1e1917 #27211c #392d22 #4b3b2c #665141 #866854 #b29373');
const WOLF_PITCH=ramp('#572c1c #873f19 #b85820 #e69237 #f6bc53 #ffe398');
const emberCut=x=>x>3070&&x<3780;
const wildLow=x=>northHeight(WATCH.tables.HPTS,x);

// За старыми стволами лежит долина. Лес на склоне замыкается
// в тёмную полосу у подножья, между вершинами виден второй отрог.
function pineValley(w,loom){
  const b=new Buf(w,340),s=loom?796:5241,R=rng(s);
  const r=loom?ramp('#424f61 #4e5e6d #596b77 #637983 #708793'):
    ramp('#405752 #526a60 #5d7468 #6e8072 #879383');
  const sky=loom?ramp('#8196a3 #91a5a9 #9baeb3 #b6c4c0'):
    ramp('#7e9485 #92a28e #9da997 #bac09c');
  roadDistance.divide(b,300,s,sky,loom?492:410,176);
  const foot=x=>252-rn(43*fbm(x/146,2,s));
  for(let x=0;x<w+25;x+=R.int(31,67)){
    roadDistance.copse(b,x,foot,r,R.int(37,103),x+235,R.int(3,6));
  }
  for(let i=0;i<w;i++){
    const y=foot(i);
    for(let v=y;v<b.h;v++){
      const n=vnoise(i/43,v/16,s);
      b.set(i,v,mix(r[n>.6?2:1],sky[2],.54*smooth((v-y+3)/32)));
    }
  }
  return b;
}
// В молодняке лапы не смыкаются. Прокладываем до конца каждой
// ветки тёмную жилку, чтобы в просветах хвоя не висела в воздухе.
function pineSaplings(b,base,j,gap,settings,haze){
  const R=rng(695+j),{young,th,t}=settings,r=toned(WOODS.needle,haze,t),bark=toned(WOODS.bark,haze,t);
  for(let i=0;i<b.w*young;i++){
    const x=R.int(0,b.w-1);
    if(gap(x))continue;
    fir(b,x,base-1,R.int(...th),R.int(1,1e6),{r,bark,wide:.26,k:2,bare:.02,sprigs:true});
  }
}
// Светлые берёзы у дозора и обугленные стволы у сгоревшего дома.
function pineGlades(b,j,base,X,loom){
  if(loom){
    // Деревья за логовом ниже тетивы, иначе сами стволы выглядят
    // продолжением сети. Самый тёмный силуэт остаётся у края поляны.
    if(j===3)return;
    const r=WOODS.bark.map(c=>mix(c,hex('#7990a0'),j===1?.79:.51));
    for(const [u,h] of (j===1?[[1180,133],[1740,102],[2740,161],[3410,132],[4090,97]]:
      [[690,95],[1580,142],[2000,111],[2480,95],[3640,143],[4320,113]]))
      roadDistance.snag(b,X(u),base-1,h,X(u),r);
    return;
  }
  const r=CINDER_BARK.map(c=>mix(c,hex('#a8836c'),[0,.79,.55,.3][j]));
  for(const [x,h] of [[],[[3075,105],[3278,86],[3705,144]],[[3050,141],[3480,127],[3789,162]],[[3185,122],[3597,91],[3756,195]]][j])
    roadDistance.snag(b,X(x),base-1,h,x,r);
  if(j===2){
    farRibs(b,X(3346),base-4,56,rng(312),r);
    const air=hex('#888c71');
    const leaf=HUE.gold.map(c=>mix(c,air,.42)),bark=HUE.bark.map(c=>mix(c,air,.53));
    for(const [u,h] of [[311,109],[1780,120],[1890,151],[2240,113],[3990,114],[4070,134],[5580,102]])
      birch(b,X(u),base-1,h,u,{leaf,bark});
  }
}

async function pineDistance(step,loom=false){
  const W={};
  northernSky(W,428,loom?ramp('#171b2a #263247 #384662 #4c6275 #687d88 #8699a4 #9eb4b6 #c1ccbc'):
    ramp('#303e40 #414f4b #516258 #657569 #7b8979 #919e88 #adb298 #c5c6a9'),
    ramp('#4d6162 #6b7973 #939f8d #bfc2a1'),1.24);
  northernSky(W,428,ramp('#27272c #363135 #51433d #6b5043 #8d5f47 #ac7955 #ce975d #e6bf84'),
    ramp('#32292f #51413d #795d46 #9b7955'),1.24,true);
  await step(.09);
  // Координаты просеки разнесены по разным слоям с учётом параллакса.
  const breaks=loom?[[533,852],[1432,2040],[2100,2303],[2900,3160],[3570,4385]]:[[171,274],[1107,1227],[1938,2277],[2890,3020],[3101,3759],[4555,4870],[5226,5404]];
  const depth=LAND.lays.map(([p])=>({w:Math.ceil(640+(LEVEL_W-620)*p),
    pos:x=>rn(220+(x-220)*p),gap:x=>breaks.some(([a,z])=>x>220+(a-220)*p&&x<220+(z-220)*p)}));
  W.far=soften(pineValley(depth[0].w,loom).canvas(),1.42);
  W.far.base=300;await step(.17);
  for(const [j,key,h,base,sigma,settings] of [
    [1,'near',440,400,1.32,{t:.64,step:[35,74],w:[6,11],hill:12,young:.017,th:[45,130],crown:150,limb:[22,42],logs:.001,stones:.003,ferns:.05,fern:[6,10]}],
    [2,'hill',460,420,1.14,{t:.435,step:[60,123],w:[11,18],hill:11,young:.012,th:[65,133],crown:160,limb:[31,59],logs:.0016,stones:.004,ferns:.05,fern:[8,13]}],
    [3,'mid',480,440,1,{t:.26,step:[96,190],w:[16,27],hill:9,young:.008,th:[79,150],crown:176,limb:[44,76],logs:.0014,stones:.004,ferns:.05,fern:[10,17]}]
  ]){
    const {w,gap,pos}=depth[j],trees=[];
    const bakePine=loom?(...a)=>trees.push(northernPine(...a)):northernPine;
    const haze=hex(loom?'#7b91a8':'#829b89');
    const b=trunkRow(w,h,base,5241+183*j+(loom?951:0),{...settings,young:0,bakePine,gap,haze});
    pineSaplings(b,base,j,gap,settings,haze);
    pineGlades(b,j,base,pos,loom);
    if(loom)silkDistant(b,j,base,pos,trees);
    else if(j===3){
      // Между елями видна вторая застава. Окно ловит свет сквозь ветви.
      const q=new Buf(241,147);
      lodge(q,120,143,2252);
      b.blit(q,pos(2337)-120,base-149,false,c=>mix(c,WOODS.haze,.38));
      for(const [x,w,h] of [[4325,18,55],[4440,26,78],[4615,20,68],[4870,22,57],[4951,19,44]]){
        const m=new Buf(60,h+24);
        menhir(m,30,h+14,w,h,x,{moss:.58});
        b.blit(m,pos(x)-30,base-h-18,false,c=>mix(c,WOODS.haze,.35));
      }
    }
    W[key]=sigma===1?b.canvas():soften(b.canvas(),sigma);W[key].base=base;
    await step(.17+j*.107);
  }
  return W;
}

/* Клинок достаёт стоек. Верхние кронштейны охватывают ствол,
   концы каната уходят под поперечины, а ступени стоят на грунте. */
// Поручень обрывается у лестницы. По обе стороны от спуска
// отдельные штыри с двумя витками, под ними опора для тетивы.
function wildWalkEntry(b,lo,hi,top,u){
  const w=HUE.wood,m=HUE.iron;
  b.rect(u-11,top-27,23,27,0);
  for(const d of [-1,1]){
    const x=u+12*d,k=(x-lo)/(hi-lo),head=top-24+rn(36*k*(1-k));
    b.rect(x-2,head-4,5,top-head+5,w[1]);b.rect(x-1,head-3,3,top-head+3,w[4]);
    b.rect(x+1,head-3,1,top-head+3,w[5]);b.rect(x-2,head-4,5,1,w[6]);
    bind(b,x-3,head-1);
    b.rect(x-2,top+1,5,7,m[1]);b.rect(x-1,top+1,3,6,m[3]);
    b.set(x,top+3,m[5]);
  }
}
function wildBridgeEnds(b,x,d,top,deck,seed){
  const r=HUE.wood,m=HUE.iron;
  // Плечо опоры подхватывает и обрез балки, и косынку на стыке.
  b.rect(x-7,top+4,15,6,r[1]);b.rect(x-6,top+4,13,4,r[3]);
  b.rect(x-6,top+5,13,1,r[5]);
  for(const a of [-4,4]){
    b.rect(x+a-1,top+3,3,8,m[1]);b.rect(x+a,top+4,2,6,m[3]);b.set(x+a,top+5,m[5]);
  }
  // Конец несущего каната пропущен через кольцо с нижней стороны.
  b.ellipse(x,top+9,4,4,r[1]);b.ellipse(x,top+9,3,3,m[4]);
  b.ellipse(x,top+9,2,2,r[1]);b.line(x,top+9,x+d*9,top+6,r[6]);
  if(deck===0&&d>0||deck===5&&d<0||deck===2&&d<0){
    // Зарубка дозора на короткой выцветшей ленте.
    for(let i=-5;i<=5;i++){
      const n=10+Math.abs(i)+rn(hash2(i,seed,29)*3);
      b.rect(x+i,top+12,1,n,HUE.red[i===-5||i===5?1:i<1?2:3]);
      b.set(x+i,top+10+n,r[5]);
    }
    b.rect(x-4,top+12,9,2,r[2]);b.rect(x,top+15,1,7,r[6]);
    b.path([x-3,top+18,x,top+15,x+3,top+18],r[6]);
  }
}
function wildPerch(b,x,y,seed,o){
  const l=ledge(o.id),w=l.x1-l.x0,a=x+l.x0-rn((l.x0+l.x1)/2),z=a+w,top=y+o.on-l.h;
  const wood=HUE.wood,m=HUE.iron,left=a+3,right=z-7;
  const base=q=>y+o.on-rn(heightAt(l.x0+q-a))+1;
  const span=w>=168,deck=clamp(rn(w*.23),42,76);
  for(const [u,d] of [[left,1],[right,-1]]){
    const v=base(u+2),tip=span?(d>0?a+deck-3:z-deck+2):u+2+d*rn(w*.35);
    // Раскос упирается в жёсткий край помоста под узлом каната.
    // Над зарубками смолокуров его нижняя пята поднята к настилу.
    const postX=u+2-a+l.x0;
    const short=SYRUP.some(t=>Math.abs(t-postX)<34);
    const climb=o.rung!=null&&(o.rung-postX)*d>0&&(o.rung-postX)*d<(tip-u-2)*d+9;
    const run=climb?Math.min((o.rung-postX)*d-11,19):Math.abs(tip-u-2);
    const foot=short?top+11:climb?top+9+run:l.id==='wild-deck4'?top+22:
      v-(WATCH_SIGNS.some(t=>Math.abs(t-postX)<35)?31:8);
    if(short){
      const p=Math.min(tip,u+2),w=Math.abs(tip-u-2);
      b.rect(p-3,top+7,w+7,4,wood[2]);b.rect(p-3,top+7,w+7,1,wood[5]);
      for(const q of [p+4,p+w-8]){
        b.rect(q-2,top+5,5,6,m[2]);b.rect(q-1,top+6,3,4,m[3]);b.set(q,top+8,m[5]);
      }
    }else{
      if(!climb&&l.id!=='wild-deck4')strut(b,[u+2,top+24,u+2+d*18,top+7],4);
      const join=climb?u+2+d*run:tip;
      strut(b,[u+2,foot,join,top+6],5);
      if(climb){
        b.rect(Math.min(u,tip)-2,top+7,Math.abs(tip-u)+6,5,wood[1]);
        b.rect(Math.min(u,tip)-2,top+7,Math.abs(tip-u)+6,2,wood[4]);
        for(const v of [u+2,join,tip]){
          b.rect(v-2,top+6,5,7,m[1]);b.rect(v-1,top+6,3,6,m[3]);b.set(v,top+9,m[5]);
        }
      }
    }
    pole(b,u,top-22,v,5);
    b.rect(u-1,top-23,7,3,wood[2]);b.rect(u-1,top-23,7,1,wood[6]);
    bind(b,u-1,top-18,7);bind(b,u-1,foot-3,7);
    if(!short&&!climb&&l.id!=='wild-deck4')bind(b,u-1,top+21,7);
    b.rect(u-2,v-5,10,5,HUE.rock[2]);b.rect(u-1,v-6,9,2,HUE.rock[4]);
  }
  if(span){
    const lo=a+deck,hi=z-deck;
    ropeWalk(b,lo,hi,top,seed+8);
    const u=o.rung==null?lo:a+o.rung-l.x0;
    if(u>lo+15&&u<hi-15)wildWalkEntry(b,lo,hi,top,u);
    // Шаг подвесов тот же, что и у верхнего поручня. Нижний трос
    // подхвачен под досками короткими петлями даже в середине пролёта.
    b.rect(lo,top+4,hi-lo,1,wood[2]);
    for(let i=lo+7;i<hi;i+=14){
      const k=(i-lo)/(hi-lo),v=top+5+rn(20*k*(1-k));
      b.rect(i-1,top+2,2,v-top-1,wood[3]);b.rect(i,top+2,1,v-top-1,wood[5]);
      b.set(i,top+1,m[3]);b.rect(i-1,v,3,1,wood[5]);
    }
    for(const [start,end,d] of [[a,lo,1],[hi,z,-1]]){
      perchDeck(b,start,end,top,y,seed+start);
      const post=d>0?end-4:start;
      b.rect(post,top-26,4,26,wood[3]);b.rect(post+2,top-26,2,26,wood[5]);
      if(d<0){
        b.rect(start+3,top-16,end-start-9,2,wood[4]);
        b.rect(start+3,top-16,end-start-9,1,wood[6]);
      }
      bind(b,post-1,top-25,6);
      b.rect(post,top+2,4,7,m[2]);b.rect(post+1,top+2,2,6,m[3]);
      wildBridgeEnds(b,post+2,d,top,LEDGES.indexOf(l),seed);
      b.set(post+1,top+4,m[5]);
    }
  }else{
    perchDeck(b,a,z,top,y,seed,{rails:[a+39,z-44],rail:[a+39,z-42]});
  }
  if(o.rung!==undefined){
    const u=a+o.rung-l.x0,v=Math.min(base(u-6),base(u+5));
    if(span&&u>a+deck&&u<z-deck){
      b.rect(u-10,top+4,21,5,wood[2]);b.rect(u-10,top+5,21,2,wood[5]);
      for(const d of [-1,1])strut(b,[u+d*5,top+14,u+d*10,top+7],3);
    }
    // Между ступенями просвечивает лес, диагонали остаются по бокам.
    rungs(b,u-6,top+6,v);
    for(const q of [u-6,u+5]){
      b.rect(q,v,2,base(q)-v,wood[3]);b.rect(q+1,v,1,base(q)-v,wood[5]);
      b.rect(q-1,top+2,4,6,m[1]);b.rect(q,top+2,2,6,m[3]);b.set(q,top+3,m[5]);
      bind(b,q-1,top+7,4);bind(b,q-1,base(q)-9,4);
    }
  }
}
function wildFir(b,x,base,w,seed,opts={}){
  const R=rng(seed),boughs=[];
  const bottom=opts.up||R.int(137,181);
  for(let h=bottom,dir=R()<.5?-1:1;h<=base+28;h+=R.int(34,66),dir=-dir){
    boughs.push([h,dir,R.int(53,99),R()<.61?'front':'']);
  }
  return northernPine(b,x,base,w,0,seed,{boughs,moss:R.range(.31,.77),lean:R.range(-.029,.025),...opts});
}
// Края шкуры ниже середины. Петли идут до самой кожи даже
// у поднятого конца жерди, а не обрываются в просвете над ней.
function pineHideRack(b,x,y,seed){
  hideRack(b,x,y,seed);
  for(const d of [-1,1]){
    b.line(x+13*d,y-38,x+12*d,y-35,hex('#c0a872'));
    b.set(x+12*d,y-34,HUE.wood[2]);b.set(x+11*d,y-35,HUE.wood[6]);
  }
}
// У коптильни выносная труба, волчьи морды на охлупне, лосиный
// рог на щитке под скатом. Сосна справа растёт за краем свеса.
function watchLodge(b,x,y){
  const r=RAFT_R,m=WOODS.moss,rock=HUE.rock;
  const f=y-5,t=f-46,peak=y-95;
  b.rect(x-48,f-3,97,9,wash(rock,3,7,4,4275));
  for(let u=x-46;u<x+46;u+=12){
    b.rect(u,f-2,11,1,rock[5]);b.rect(u,f-1,1,6,rock[1]);
  }
  // Дымник рублен в два уступа, кирпичи уходят под дёрн.
  b.rect(x+27,peak+1,13,35,(a,v)=>rock[(v-peak)%6===1?1:a<x+31?2:a>x+38?5:3]);
  for(let j=0;j<5;j++)b.rect(x+31+(j%2)*4,peak+2+j*6,1,5,rock[1]);
  b.rect(x+25,peak-2,17,5,rock[2]);b.rect(x+25,peak-2,17,2,rock[5]);
  logWall(b,x-45,x+46,f,t,4275,{r,k:-1,slime:0});
  boards(b,x-44,x+45,t,peak,4276,{r,k:-1,w:7,miss:(a,v)=>v<peak+Math.abs(a-x)*.84+3});
  for(const s of [-1,1]){
    const a=x+s*44;
    stanchion(b,a,f,t,8,a,{r});
    joist(b,a-5,a+6,f-5,6,a,{r});
    shoreKnee(b,a,t+3,s,11,r,a);
    brace(b,x+s*22,t,x+s*10,peak+15,5,a,{r});
  }
  joist(b,x-51,x+52,t-2,7,4277,{r});
  for(const s of [-1,1]){
    for(let i=0;i<58;i++){
      const a=x+i*s,v=peak+rn(i*.84),h=rn(vnoise(i/6,s,4278)*7);
      b.rect(a,v-3,1,14,(_,p)=>r[[3,2,1,1,6,4,4,3,2,1,5,3,2,0][p-v+3]]);
      for(let j=0;j<5+h;j++)b.set(a,v-j,m[clamp((j===h+4?5:j>h?3:2)+(s>0?1:0),0,6)]);
      if(i>22&&hash2(a,1,1)>.6)b.line(a,v-3,a-s,v-h-6,m[5]);
    }
    for(const i of [25,47,55])raftPin(b,x+s*i,peak+rn(i*.84)+4);
  }
  // Ворон опирается на плоское ухо левой головы.
  shoreCrest(b,x,y-110,r,SHORE_WOLF);
  const c=IVORY,h=t-14,red=HUE.red;
  b.poly([x-13,t-26,x+14,t-26,x+12,t-8,x,t,x-12,t-8],r[0]);
  b.poly([x-11,t-25,x+12,t-25,x+10,t-9,x,t-2,x-10,t-9],red[2]);
  b.poly([x-5,h-2,x+6,h-2,x+3,h+7,x,h+10,x-3,h+7],c[3]);
  for(const s of [-1,1]){
    b.rect(x+2*s-1,h+1,2,2,r[1]);
    b.path([x+s*3,h,x+s*13,h-6,x+s*18,h-14],c[3],2);
    b.path([x+s*12,h-6,x+s*10,h-13],c[4],2);
    b.path([x+s*15,h-9,x+s*21,h-10],c[3],2);
  }
  b.rect(x-1,h+6,2,2,r[2]);
  raftWindow(b,x-24,f-23,18,14);
  raftDoor(b,x+18,f,36);
  b.rect(x-2,f-1,40,4,rock[3]);b.rect(x-1,f-1,38,1,rock[6]);
  rubble(b,x-51,x+50,y+1,4275,{sides:13});
}
function watchCamp(b,Y){
  const R=rng(230),H=HUE.wood;
  for(const x of [133,344,480,682,812,967,1060,1302,1514,1677,1940,2288,2569,2706,2903,3008,3916,4246,4480,4941,5047,5301,5606,5770,5946,6195])
    backPine(x,R.int(174,292),R.int(10,3000));
  for(const x of [76,215,493,566,800,986,1174,1282,1447,1607,1760,2080,2371,2577,2658,2814,2970,3782,3889,4182,4378,4598,4684,5011,5256,5399,5520,5758,6018,6251]){
    if(nearPit(x,23))continue;
    shrub(x,R.int(19,47),R.int(8,21),x+11,{r:WOODS.needle,berry:R()<.24});
  }
  for(const x of [428,735,965,1133,1444,1622,1924,2251,2690,2856,4134,4432,4561,5017,5292,5512,5746,5994,6173])
    pineAt(x,R.int(43,83),x+617);
  for(const [x,w,h] of [[89,42,158],[301,50,157],[494,24,112],[707,38,151],
    [855,47,181],[914,29,203],[1168,54,170],[1264,33,194],[1468,66,182],[1627,48,158],
    [1771,51,175],[1911,37,188],[2037,51,174],[2269,39,195],[2326,26,157],[2419,48,161],[2517,31,138],
    [2645,51,124],[2791,39,167],[3048,28,143],[3806,31,133],[4038,65,194],[4217,47,151],[4351,35,181],
    [4529,79,149],[4814,51,196],[4971,35,177],[5102,81,238],[5260,51,136],[5510,46,175],
    [5646,36,180],[5818,48,127],[5978,26,143],[6061,66,146],[6205,48,131]])
    wildFir(b,x,Y(x)+1,w,x+182,{up:h,hole:[4529,5102,6061].includes(x)?49:0,lean:x>=817&&x<2090?0:undefined});
  for(const x of [453,1679,2294,2940,4048,4955,5271,5477]){
    boulderOf(b,x,Y(x)+3,R.int(23,47),R.int(16,28),x+275,{moss:.74});
    fernArt(b,x-18,Y(x-18)+2,R.int(10,18),x+727);
  }
  for(const [x,h] of [[292,47],[714,18],[907,35],[1275,72],[1608,51],[2022,20],[2281,85],[2659,26],[4031,57],[4211,34],[4547,70],[4959,32],[5084,26],[6067,84]])fungi(b,x,Y(x)-h,4,x+50,x%2?-1:1);
  // Чашки для сбора смолы прибиты к зарубкам в коре.
  for(const x of SYRUP){
    const y=Y(x);
    for(const t of [0,6,12]){
      b.path([x-9,y-56+t,x,y-50+t,x+9,y-56+t],H[1],3);
      b.path([x-9,y-55+t,x,y-49+t,x+9,y-55+t],H[6]);
    }
    b.rect(x-1,y-36,2,12,WOLF_PITCH[1]);b.rect(x,y-38,1,7,WOLF_PITCH[4]);
    b.set(x-6,y-38,WOLF_PITCH[3]);b.set(x+4,y-44,WOLF_PITCH[2]);
    for(const v of [-10,9])b.rect(x+v,y-28,2,6,HUE.iron[4]);
  }
  for(const x of [367,597,892,1126,1339,2126,2302,2414,2683,2857,3881,4121,4731,5068,5416,5552,5827,6051]){
    fernArt(b,x,Y(x)+1,R.int(12,21),x+201);
    if(R()<.72)capsArt(b,x-11,Y(x-11),R.int(3,8),x+11);
  }
  for(const x of WATCH_SIGNS)boardSign(b,x,Y(x));
  for(const x of WATCH_POLES){
    const y=Y(x),h=R.int(57,82);
    skullPole(b,x,y,h,x+688);
    // На высокой стороне наклонной планки ремешок длиннее на клетку.
    for(const d of [5,8])b.set(x+d,y-h+10,hex('#8a7448'));
  }
  menhir(b,335,Y(335)+2,28,58,715,{moss:.54,mark:'runes'});
  pineHideRack(b,620,Y(620),271);blockArt(b,654,Y(654));
  hideTrophies(b,1322,Y(1322)+1);
  // Коптильня дозорных у третьей печи.
  watchLodge(b,2168,Y(2168)+2);
  pineHideRack(b,2319,Y(2319),545);
  stumpArt(b,2668,2708,Y(2684)-28,Y(2684)+3,453);
  for(let j=0;j<3;j++){
    const x=2696+28*j;
    boulderOf(b,x,Y(x)+3,41,23,x,{moss:.64});
  }
  menhir(b,3074,Y(3074)+2,32,63,5361,{mark:'sun',moss:.31,crack:2});
}


function wildAsh(b,Y){
  const R=rng(507),c=CINDER_BARK;
  for(const [x,w,h] of [[3115,27,125],[3192,31,231],[3258,22,95],[3533,18,168],[3647,26,116],[3745,41,298]]){
    const y=Y(x)+1,lean=R.range(-.17,.17);
    elder(b,x,y,w,y-h,x+428,{lean,moss:0,stubs:6,r:c});
    for(let i=0;i<6;i++) {
      const dx=R.int(-8,8),u=rn(x+lean*h)+dx;
      b.line(u,y-h+7,u+dx*.7,y-h-R.int(0,13),c[R.int(2,5)],R.int(2,5));
    }
    for(let i=0;i<7;i++){
      const v=R.int(8,67),u=rn(x+lean*v+R.range(-w*.26,w*.27));
      b.path([u,y-v,u-3,y-v+9,u+1,y-v+12,u+1,y-v+16],WOLF_PITCH[R.int(0,2)]);
    }
  }
  // Выгоревший сруб. Остались венцы с замками, обломок конька и очаг.
  const a=3320,z=3484,y=Y(a);
  for(let i=0;i<13;i++){
    const u=a-R.int(0,4),v=y-7-7*i;
    const k=R.int(14,29)+(12-i)*4;
    for(const [x,w] of [[u,k],[z-k,k]]) {
      b.rect(x,v,w,7,c[1]);b.rect(x,v,w,5,c[3]);b.rect(x,v+1,w,1,c[4]);
      for(let j=0;j<w/5;j++)b.rect(x+R.int(0,w-2),v+R.int(1,5),2,1,c[R.int(1,5)]);
      const p=x===u?x+5:x+w-9;
      b.ellipse(p,v+3,4,4,c[1]);b.ellipse(p,v+3,3,3,c[4]);b.set(p,v+3,c[2]);
    }
  }
  // Над стойкой уцелела только внешняя часть ската.
  brace(b,a-15,y-77,a+42,y-113,10,1137,{r:c,k:-1});
  b.path([a+37,y-114,a+49,y-120,a+43,y-114,a+48,y-115,a+40,y-108],c[2],2);
  // Обломок конька лежит на перевязанном конце уцелевшего венца.
  b.rect(z-21,y-103,7,33,c[1]);b.rect(z-20,y-102,4,30,c[3]);
  b.line(z-13,y-94,z-39,y-118,c[2],8);
  b.line(z-12,y-97,z-38,y-121,c[4]);
  for(const [x,h,d] of [[37,119,6],[41,116,3],[34,112,8]]){
    b.line(z-x,y-h,z-x-d,y-h-5,c[2],2);
  }
  for(const h of [86,95]){
    b.rect(z-22,y-h,10,3,c[1]);b.rect(z-21,y-h,8,1,c[4]);b.set(z-18,y-h+1,c[6]);
  }
  for(let j=0;j<20;j++){
    const u=a-13+j*3,v=y-82-j*1.9;
    b.line(u,v+2,u+1,v-R.int(1,6),c[R.int(1,4)],2);
  }
  b.rect(a+10,y-103,7,103,c[2]);b.rect(a+10,y-103,2,103,c[5]);
  b.rect(a+8,y-97,11,5,c[1]);b.rect(a+9,y-95,9,1,c[4]);b.set(a+13,y-96,c[6]);
  // Сломанные стропила осели у правой стены. Над водой
  // оставляем просвет и для бадьи, и для концов перерубленной верёвки.
  for(const [foot,tip,h,w] of [[3468,3402,57,9],[3455,3433,74,7],[3428,3409,92,8],[3417,3393,33,6]]){
    const v=y-h;
    brace(b,foot,Y(foot),tip,v,w,tip,{r:c,k:-1});
    b.line(tip-2,v+2,tip-6,v-8,c[2],3);
    b.line(tip+3,v+3,tip+2,v-5,c[1],2);
  }
  // Раскос упирается в стойку, над ним короткая балка с подвесом.
  brace(b,a+13,y-48,a+39,y-74,6,1139,{r:c,k:-1});
  joist(b,a+7,3392,y-77,7,1140,{r:c,k:-1});
  for(const x of [a+13,3382]){
    b.rect(x-3,y-78,7,10,c[1]);b.rect(x-2,y-77,5,8,c[2]);
    b.set(x-1,y-75,c[5]);b.set(x,y-74,c[6]);b.rect(x-2,y-71,5,1,c[4]);
  }
  b.rect(3380,y-70,5,6,HUE.iron[2]);b.rect(3381,y-69,2,4,HUE.iron[4]);
  for(const x of [3142,3249,3305,3417,3463,3590,3641,3672,3717]){
    const v=Y(x);
    for(let j=0;j<13;j++){
      const a=x+R.int(-14,14);
      b.line(a,v,a+R.int(-9,6),v-R.int(3,13),c[R.int(1,5)],3);
    }
  }
}
function wildLair(b,Y){
  const r=rng(819);
  denArt(b,4678,4894,Y(4786)+2,8311);
  for(let i=0;i<32;i++){
    const x=r.int(4688,4893);
    if(Math.abs(x-4786)>41){
      boulderOf(b,x,Y(x)+3,r.int(9,24),r.int(5,16),x+12,{moss:r.range(.11,.88)});
      if(i%5===1)fernArt(b,x,Y(x),r.int(14,26),x+18);
    }
  }
  for(const [x,h] of [[4621,41],[4646,58],[4693,76],[4889,58],[4914,39]])menhir(b,x,Y(x)+3,r.int(17,26),h,x,{mark:x===4914?'spiral':'',moss:.35});
  // Под навесом корней сухо, даже в пору таяния снега.
  hollowIn(b,5102,Y(5102)-1,62,70,181);
  const x=5978;
  fallenGiant(b,x-258,x-39,Y(x)-65,Y(x)+3,622,{});
  rungs(b,5827,Y(x)-65,Y(x)+1);
  for(const a of [5827,5838]){
    const v=Y(x)-65;
    b.rect(a-1,v,4,7,HUE.iron[1]);b.rect(a,v+1,2,5,HUE.iron[3]);b.set(a,v+2,HUE.iron[6]);
    bind(b,a-1,v+6,4);bind(b,a-1,Y(x)-9,4);
  }
  for(const [u,h] of [[5854,33],[5909,39],[6069,49]])fungi(b,u,Y(u)-h,5,u+11);
  wildSilk(b,Y(x));
}
// Растяжки зацеплены за корни выворотня, еловые лапы и стволы.
// Высоты берём от ровной земли под лежащей сосной.
const WILD_NETS=[
  [5738,109,[[5708,94],[5726,137],[5777,152],[5809,119],[5797,89],[5745,91]]],
  [5726,62,[[5708,73],[5720,85],[5745,91],[5764,67],[5734,46],[5708,36]]],
  [6020,109,[[5983,115],[6008,127],[6024,167],[6040,130],[6040,89],[6040,41],[5983,61]]],
  [6126,149,[[6075,156],[6096,178],[6136,176],[6177,175],[6190,125],[6190,91],[6086,102]]]
];
function wildSilk(b,y){
  const silk=(r,g,b,a)=>(x,y,c)=>c>>>24===255?mix(c,rgb(r,g,b),a/255):rgb(r,g,b,a);
  const spoke=silk(198,199,177,154),web=silk(188,196,183,106);
  for(const [x,h,pins] of WILD_NETS){
    const R=rng(x),n=pins.length;
    for(const [u,v] of pins)b.line(x,y-h,u,y-v,spoke);
    for(const k of [.23,.45,.69,.92]){
      const arc=pins.map(([u,v])=>{
        const f=k+R.range(-.055,.046);
        return [rn(lerp(x,u,f)),rn(y-lerp(h,v,f))];
      });
      for(let j=0;j<n;j++){
        if(k>.85&&R()<.36)continue;
        const [u,v]=arc[j],[a,t]=arc[(j+1)%n];
        b.path([u,v,lerp((u+a)/2,x,.13),lerp((v+t)/2,y-h,.13),a,t],web);
      }
    }
  }
  webArt(b,5819,y-53,-1,31);
}
function wildToast(b,y0){
  const coal=hex('#251a16'),ember=hex('#9d4721'),dust=hex('#5e4d3e');
  for(let x=3064;x<3808;x++)for(let d=-26;d<139;d++){
    const a=clamp(Math.min((x-3064)*.009,(3807-x)*.009),0,1.1);
    const y=y0(x)+d,index=y*b.w+x,c=b.d[index];if(!c)continue;
    const n=vnoise(x/14,d/8,517);
    const hot=d>0&&d<13&&x>3170&&x<3690;
    const line=hash2(x>>1,d>>1,158);
    const m=hot&&n>.73&&line>.58?ember:mix(coal,dust,clamp(.24*n+line*.27+(n>.54?.13:0),0,1));
    b.d[index]=mix(c,m,clamp((.4+n*.4)*a*(1-smooth((d-34)/80)),0,.79));
  }
}
async function wildBuild(step){
  const W=await pineDistance(step);
  const b=new Buf(LEVEL_W,WORLD_UP+139),Y=x=>WORLD_UP-rn(heightAt(x));
  watchCamp(b,Y);await step(.66);
  wildAsh(b,Y);wildLair(b,Y);
  mossCarpet(b,0,LEVEL_W,Y,478);wildToast(b,Y);
  for(const p of PITS)pitBack(b,p,Y);
  calm(b);perch(b,Y);W.back=b.canvas();
  await step(.76);
  const f=new Buf(LEVEL_W,FRONT_H),FY=x=>FRONT_UP-rn(heightAt(x));
  frontWoods(f,0,LEVEL_W,FY);wildToast(f,FY);
  for(const p of PITS)pitFront(f,p,FY);
  W.front=calm(f).canvas();await step(.89);
  darkGrass(W);W.dark2=W.dark;darkFern(W);W.fog=mistArt();
  SPR.glade??=gladeLight('#dfe8b8');SPR.evening??=gladeLight('#ffc878');
  SPR.northMoss??=gladeLight('#e5ecc0');await step(.92);
  return W;
}
function wildCup(b,x,y,s){
  const r=HUE.wood,m=HUE.iron;
  for(let i=-9;i<=9;i++){
    const h=14-Math.max(0,Math.abs(i)-6)*2;
    b.rect(x+i,y-15,1,h,r[clamp(2+rn((i+9)*.2)+(i%3===0?-1:0),1,6)]);
  }
  for(const v of [-14,-6]){
    b.rect(x-9,y+v,19,3,m[2]);b.rect(x-8,y+v,16,1,m[4]);b.rect(x+2,y+v,4,1,m.at(-1));
  }
  b.ellipse(x,y-15,10,3,r[1]);b.ellipse(x,y-15,8,2,WOLF_PITCH[3]);
  b.rect(x+1,y-16,4,1,WOLF_PITCH[5]);
}
function wildSpawn(){
  G.traps=WATCH_TRAPS.map((x,i)=>({x,i,s:'set',t:9,a:0,v:0,who:null}));P.held=null;
  const foes=sagaSpawn('wild'),s=northR();
  s.wolf=0;s.ash=0;s.gleam=0;s.pitch=0;s.drops=[];s.quiet=0;
  return foes;
}
function wildBack(X,Y,w,dt,SX,SY){
  drawTraps(X,Y,w,false);
  wildLive(northR(),X,Y,w,dt);
  for(const x of [217,1440,2141,4090,4527,4786,5260]){
    const pane=x===2141;
    if(X(x)>-130&&X(x)<w+130)addLight(x,ground(x)-(pane?27:30),89,pane?'#ffc069':'#ced998',.48,.12);
  }
  sagaBehind(X,Y,w,dt,SX,SY);
}
{
  KIND.pitch={w:22,h:18,mat:'wood',hp:1,n:7,art:wildCup};
  const t=WATCH.tables;
  t.PLACES=t.PLACES.filter(([,x,o])=>o.on||SYRUP.every(v=>Math.abs(v-x)>18));
  for(const [i,x] of SYRUP.entries())t.PLACES.push(['pitch',x,{seed:3258+i,on:wildLow(x)+9,mug:i}]);
  // У стены ветви не перекрывают брёвна.
  for(const [k,x,o] of t.PLACES)if(k==='sapling'&&x===2229){o.tall=28;o.seed=43903;}
  t.AIR=[[0,1],[779,2],[1409,3],[2136,4],[2523,3],[2888,2],[3223,9],[3642,8],[3918,6],[4341,7],[4779,7],[5191,6],[5903,3],[6320,7]]
    .map(([x,i])=>({...LANDS.forest.tables.AIR[i],x}));
  t.MISTS=[[304,570,25,38,.44,-5,90],[997,1183,25,40,.35,9,65],[1453,1860,20,43,.32,-8,50],
    [2358,2746,9,36,.48,6,54],[4264,4742,6,42,.35,7,88],[5252,5573,26,35,.29,-7,91],[5811,6150,17,40,.41,6,90]];
  t.RAVENS=[[56,48],[622,70],[827,123],[1528,139],[1818,126],[2155,128],[2466,171],[2965,0],[3728,58],[4365,128],[4901,74],[5345,176],[5864,86]];
  t.RATS=[4241,4590,5950];
  t.GLOWS=[[122,46],[1415,54],[4529,51],[6061,53]];
  Object.assign(WATCH,{build:wildBuild,back:wildBack,spawn:wildSpawn,hearth:wildBucket,heroBack:wildResin,
    lays:LANDS.forest.lays,far:drawPeekers,indoor:false,cutPits:true,soilDepth:20,
    dusk:x=>smooth((x-2770)/411)*(1-smooth((x-3660)/398)),dark:x=>smooth((x-5555)/390),
    sun:[.81,2232],rays:[205,497,991,1380,1820,2094,2197,3601,4056,4730,5360],
    fall:x=>emberCut(x)?ASHFALL:WOODFALL,
    broke:wildBreak,
    smite:(a,z,y1,w,o,y0,d,seen)=>wildSmite(a,z,y0,y1,o)+sagaSmite(a,z,y1,w,o,y0,d,seen),
    front(...args){drawTraps(...args.slice(0,3),true);sagaFront(...args);},
    sow(R,put,free){LANDS.forest.sow(R,put,x=>free(x)&&!emberCut(x));}
  });
  WATCH.nums.WORLD_UP=477;
  northDecks('wild',[0,1,2,3,4,5,6]);
}

/* Сын дозора. Смола — свет на одну ночь, свисток и судьба
   волчонка сохраняются при отдыхе. */
const WATCH_HOME=2186,WATCH_CALL=3427,WATCH_DEN=4786;
const tapCount=()=>SYRUP.reduce((a,x,i)=>a+Number(!!G.taken['resin'+i]),0);
function wildBreak(p){
  const s=northR();
  if(p.k==='pitch'){
    s.drops.push({x:p.x,y:p.y-9,t:0});
    if(!p.byFoe){
      s.pitch++;
      G.taken['resin'+p.mug]=1;
      northWhisper(p.x,'Смола · '+s.pitch);
      if(!s.once.resin){
        s.once.resin=true;northTell('Смола загорится с первым воем. Чем больше чашек соберёшь, тем дольше продержится огонь.',5.8);
      }
      if(s.wolf>0){s.gleam+=3.8;s.pitch--;}
      if(tapCount()===SYRUP.length&&!G.taken.pitchGift){
        G.taken.pitchGift=1;gain('amber',2);northTell('Под восемью чашками затвердела смола. Две капли цвета молнии.');
      }
      saveGame();
    }
  }
  if(p.k==='rack'&&p.x===3382){s.tub=true;s.cutAt=G.ft;wildFlood(s,p.x);}
}
function wildFlood(s,x){
  if(s.ash>1)return;
  for(const a of [P,...G.foes])if(a.x>3150&&a.x<3720&&!a.dead)healEl(a,'fire');
  s.ash=22;
  if(!G.taken.hornShown){G.taken.hornShown=1;saveGame();}
  snd('splash',x);snd('crack',x);
  for(let i=0;i<32;i++)part(x,ground(x)-51,rnd(-99,112),rnd(-68,5),rnd(.5,.91),pick(ramp('#4d899b #548795 #69bad4 #aee4e3')),{g:374});
  northTell('Вода разбежалась по углям. Из-под золы блеснула костяная свистулька.',5.1);
}
function wildSmite(a,z,y0,y1,o){
  const s=northR();
  let n=tapTraps(a,z,y1);
  if(!o.foe&&!o.soft&&a<3700&&z>3170&&y1>ground(3427)-43){
    if(northBless()==='ice'||['winter','moon'].includes(BAG.arm)||P.coat?.k==='ice'){
      if(!s.ash)wildFlood(s,clamp(P.x,3174,3686));
    }
    if(a<3410&&z>3363&&y0<ground(3382)-19&&y1>ground(3382)-59&&!s.tub){
      s.tub=true;s.cutAt=G.ft;n++;wildFlood(s,3382);
      const rack=G.props.find(p=>p.k==='rack'&&p.x===3382&&p.s==='ok');
      if(rack)batter(rack,P.face,2,{blast:true});
    }
  }
  return n;
}
function wildTova(){
  const s=northR(),T=G.taken;
  const lead=T.pupSafe?'На ухо глянь. Видишь зарубку? Такой же меткой мой отец клеймил псов. А я-то думала, волчий след.':
    T.hornlet?'Он спит под камнем, глаза цвета мёда. Заиграй на свистульке у самой норы. Скулить будет — не хватай за загривок.':
    'Два раза зову к ужину. Одну миску так и уношу полной. Где-то под пеплом старого дома лежит его свистулька. Вон, за двумя чёрными соснами.';
  const group=[el('h2','','Това'),sagaNode('north-status','Смолокурка · Верхний дозор'),
    sagaNode('north-talk','«'+lead+'»')];
  const actions=el('div','saga-actions');
  if(T.pupSafe&&!T.pupThanks){
    actions.append(sagaBtn('Взять свёрток',()=>{
      T.pupThanks=1;T.offerings=northRelics()+1;sagaClose();gain('oil',2);gain('cake',2);
      northTell('В свёртке два пирожка, масло и серебряный дар. В уголке вышита крошечная лапа.',6.7);
    },'main'));
  }else if(!T.pupSafe){
    actions.append(sagaBtn(T.hornlet?'Где его искать?':'Показать дом',()=>{
      T.metTova=1;
      northMark('wild',T.hornlet?WATCH_DEN:WATCH_CALL,0,T.hornlet?'Под камнем':'Старый дом');
      sagaClose();northTell(T.hornlet?'Това обвела логово углём.':'Това пометила сруб на карте. Над стойкой с оружием уцелела бадья. Переруби канат.',6.7);
    },'main'));
  }
  group.push(sagaBtn('О волчьем часе',()=>{
    sagaClose();northTell('«Солнце уйдёт, и даже зрачков твоих не разглядишь. Я собираю смолу в чашки. Поддень их мечом и увидишь, как она горит».',7.4);
  }));
  if(!s.once.tea)group.push(sagaBtn('Согреть руки у очага',()=>{
    s.once.tea=true;P.hp=P.chip=maxHp();P.st=maxSt();P.inv=1;sagaClose();snd('heal');
    northTell('Това выудила из котелка зуб сосновой шишки. «Ну, стало быть, повезёт».');
  }));
  actions.append(sagaBtn('Отойти',sagaClose));group.push(actions);
  sagaOpen('refuge-invite',group,'play');
}
function wildCall(){
  const s=northR(),T=G.taken,home=T.pupSafe;
  if(s.whistle>0)return;
  s.whistle=2.3;s.tone=0;
  if(home){s.pat=3;northTell('Хвост гулко стучит о сруб. Из-за двери отстукивают в ответ.');return;}
  if(T.hornlet){
    s.buddy=true;
    northTell('Из щели выполз серый щенок. Ремешок зацепился за клык над входом.',5.3);
  }else {
    T.sawCub=1;northMark('wild',WATCH_CALL,0,'Зола дозорного дома');
    northTell('Рядом кто-то дышит. На обрывке ремешка отпечатался след маленькой свистульки. В щели пахнет гарью.',6.3);
  }
}
function wildPrompt(s){
  const T=G.taken;
  if(northNear(WATCH_HOME,0,29))return {x:WATCH_HOME,s:'Това',run:wildTova};
  if(northNear(WATCH_CALL,0,23)&&!T.hornlet)return {x:WATCH_CALL,s:T.hornShown?'Поднять свистульку':'Разгрести золу',run:()=>{
    if(!T.hornShown){
      snd('fuse',WATCH_CALL);northTell('Ещё горячо! Над стойкой висит бадья с водой. Бей по канату или остуди землю ледяным клинком.',6);
    }else{
      T.hornlet=1;snd('got');northMark('wild',WATCH_DEN,0,'Логово');
      northTell('Костяная свистулька. В ней осталась одна нота. Из-за волчьей ямы донёсся тонкий скулёж.',6.3);
    }
  }};
  if(northNear(WATCH_DEN,0,36)&&!T.pupSafe){
    if(!s.buddy)return {x:WATCH_DEN,s:T.hornlet?'Свистнуть':'Заглянуть в нору',run:wildCall};
    return {x:WATCH_DEN-14,s:'Отцепить ремешок',run:()=>{
      T.pupSafe=1;s.escape=3.4;snd('bark');s.buddy=false;
      northWhisper(WATCH_DEN,'На волю');northMark('wild',WATCH_HOME,0,'Това');
      northTell('За ухом у щенка метка дозора. Знакомые зарубки уведут его к дому Товы.',6.5);
    }};
  }
  if(T.pupSafe&&northNear(WATCH_HOME-40,0,20))return {x:WATCH_HOME-40,s:'Почесать за ухом',run:wildCall};
  return null;
}
function wildStep(s,dt,active){
  updTraps(dt);
  const x=P.x;
  for(const key of ['gleam','ash','whistle','pat','escape'])if(s[key]>0)s[key]=Math.max(0,s[key]-dt);
  for(const d of s.drops)d.t+=dt;
  if(s.whistle>0&&s.tone<3&&s.whistle<2.3-s.tone*.31){
    snd(['glint','gem1','bark'][s.tone++],x,.63);FX.ring(x,P.y-23,26,'#e5e3b2',.52);
  }
  if(s.ash>0&&x>3169&&x<3691&&!P.air)healEl(P,'fire');
  if(!s.once.wolf&&x>2320&&x<3010&&active&&(!G.banner||x>2500)){
    s.once.wolf=1;s.wolf=19;s.gleam=2.2+s.pitch*3.8;s.pitch=0;
    snd('howl',x);northBanner('ВОЛЧИЙ ЧАС',2.45);
    for(const f of G.foes)if(f.type==='warg'&&!f.dead&&f.x>2230&&f.x<2890){
      f.sight=250;f.cool=Math.max(f.cool||0,1.3);
    }
  }
  if(s.wolf>0){
    s.wolf=Math.max(0,s.wolf-dt);
    if(x>1820&&x<3390){
      const blend=Math.min(smooth((x-1820)/197),1-smooth((x-3030)/343),smooth((19-s.wolf)/2.3),smooth(s.wolf/2.5));
      s.dark=Math.max(s.dark,blend);
    }
    if(s.wolf<12&&!s.once.echo&&x<3360){s.once.echo=true;snd('howl',x+170,.76);}
  }
  if(x>3170&&x<3690&&!s.ash&&!P.air&&Math.abs(P.y-ground(x))<3&&P.state!=='roll'&&active){
    soakEl(P,'fire',dt*.23);
  }
  if(!s.once.ash&&x>3000&&x<3310){
    s.once.ash=1;northTell('На стойке держится полная бадья. Подсеки верёвку, пока не занялись сапоги.',4.5);
  }
  if(!s.once.pup&&x>4680&&x<4890&&!G.taken.pupSafe){s.once.pup=1;snd('yelp',WATCH_DEN,.36);}
}


// Смола горит на оружии. Рисуем до самого клинка, чтобы при замахе
// пламя заходило за спину, не заслоняя шлем или щит.
function wildResin(SX,SY,j){
  const s=northR();
  if(!(s?.gleam>0&&s.wolf>0)||!P.tip||!P.hand||P.state==='die'||G.trans)return;
  const x=P.wx(lerp(P.hand[0],P.tip[0],.78))+j;
  const y=P.wy(lerp(P.hand[1],P.tip[1],.78))+(P.lag||0)+(P.sink||0);
  const k=Math.min(1,s.gleam*2,s.wolf*2);
  g.save();g.translate(SX(x),SY(y));
  fireSm.put(0,1,411,.35+.32*k);
  g.restore();
  addLight(x,y-5,108,'#ffb855',k*(.9+.06*Math.sin(G.ft*11)),.22);
}
function wildDusk(s,X,Y,w,h,vis){
  const nave=LAND.id==='bone',k=s.dark,lit=nave&&s.lit>0||s.gleam>0||P.burn>0||northBless()==='fire'||arm().hot;
  const x=X(P.x),y=Y(P.y)-24;
  if(!s.shadow)s.shadow=paper(w,h);
  const a=s.shadow;
  if(a.width!==w||a.height!==h){a.width=w;a.height=h;}
  const t=a.getContext('2d');
  t.fillStyle='#030509';t.fillRect(0,0,w,h);
  // Срезы света зависят и от смолы на мече, и от живых источников.
  t.globalCompositeOperation='destination-out';
  const pool=(u,v,r,alpha)=>{
    const glow=t.createRadialGradient(u,v,0,u,v,r);
    glow.addColorStop(0,'rgba(0,0,0,'+alpha+')');
    glow.addColorStop(.4,'rgba(0,0,0,'+(alpha*.62)+')');
    glow.addColorStop(1,'rgba(0,0,0,0)');
    t.fillStyle=glow;t.fillRect(u-r,v-r,r*2,r*2);
  };
  pool(x,y,lit?(nave?164:109)+rn(3*Math.sin(G.ft*10)):(nave?84:49),lit?.98:.8);
  for(const p of G.props)if(p.lit&&p.propLight&&p.s==='ok'&&Math.abs(X(p.x)-w/2)<w/2+86)
    pool(X(p.propLight.x),Y(p.propLight.y),68,.79);
  for(const f of northFires(LAND.id))if(G.fires[f.i]&&Math.abs(X(f.x)-w/2)<w/2+108)pool(X(f.x),Y(yOf(f))-16,101,.84);
  if(nave){
    for(const [a,z] of W.flames)if(Math.abs(X(a)-w/2)<w/2+118&&Math.abs(Y(-z)-h/2)<h/2+118)pool(X(a),Y(-z)-6,116,.87);
    for(const [a,z] of NAVE.braziers)if(Math.abs(X(a)-w/2)<w/2+99&&Math.abs(Y(-z)-h/2)<h/2+99)pool(X(a),Y(-z)-37,96,.84);
  }
  for(const f of vis||[])if(!f.dead&&f.tip&&f.torchLight)
    pool(X(f.torchLight.x),Y(f.torchLight.y),74,.86);
  t.globalCompositeOperation='source-over';
  g.globalAlpha=Math.min(.956,k*.976);g.drawImage(a,0,0);g.globalAlpha=1;
  for(const f of vis||[])if(!f.dead&&f.eyes?.length){
    const wolf=f.type==='warg';
    for(let i=0;i<f.eyes.length;i+=2){
      const u=X(f.wx(f.eyes[i])),v=Y(f.wy(f.eyes[i+1]));
      if(wolf)glowAt(g,u,v,8,'249,138,39',.53*k);
      northPixel(u,v,2,1,wolf?'#ffe784':'#acf1e0');
    }
  }
  if(s.wolf>0){
    g.globalAlpha=k;
    for(let i=0;i<17;i++){
      const u=rn(1490+i*65-V.ex*.615),v=Y(-44)-rn(8*Math.sin(i*i-2)+hash2(i,39,333)*47)+4;
      if(u<0||u>w||Math.abs(x-u)<69||((G.ft+2.89*i)%3.17)<.22)continue;
      for(const d of [-2,2])northPixel(u+d,v,2,1,i%3?'#bc8b42':'#acb8a6');
    }
    g.globalAlpha=1;
  }
}
// Бадья на ближней стороне стойки. Не прячем её за лезвиями.
function wildBucket(X,Y,w){
  const u=X(3382),y=Y(ground(3382)),wood='#9a6f41',iron='#a19c90';
  if(u< -24||u>w+24)return;
  const s=northR();
  if(s.tub){
    const t=G.ft-s.cutAt,k=clamp(1-t,0,1);
    for(const d of [-1,1]){
      const dx=rn(d*(2+5*k*Math.sin(t*13+d*.4)));
      northLine(u-1,y-67,u+dx,y-60+3*d,wood,2);
    }
    return;
  }
  const x=u+rn(2*Math.sin(G.ft*2)),v=y-55;
  northLine(u-1,y-67,x-8,v+1,wood,2);northLine(u,y-67,x+6,v+1,wood,2);
  northPixel(u-1,y-68,3,3,'#775131');northPixel(u,y-68,1,1,'#e1ba7d');
  northPixel(x-9,v,18,14,'#291c13');northPixel(x-8,v+2,16,11,'#66412a');
  for(let j=-7;j<8;j+=3)northPixel(x+j,v+2,1,11,wood);
  for(const n of [3,11])northPixel(x-9,v+n,18,1,iron);
  northPixel(x-10,v,20,2,'#53341f');northPixel(x-8,v,16,1,'#73bcdb');
  northPixel(x-5,v,5,1,'#cbf0ee');northPixel(x+2,v+1,2,4,'#5295a7');
  if(!G.taken.hornShown&&Math.abs(P.x-3382)<206)glowAt(g,x,v,21,'111,202,240',.59);
}
function wildScars(s,X,Y,w){
  const wet=s.ash>0;
  for(let x=3170;x<3690;x+=7) {
    if(inPit(x)||X(x)<-17||X(x)>w+17)continue;
    const k=hash2(x,96,44),q=hash2(x,56,171),u=X(x),v=Y(ground(x));
    const a=G.ft+k*11;
    if(wet){
      northPixel(u-3,v-1,6,2,q>.55?'#345057':'#374547');
      if(q>.62)northPixel(u+rn(Math.cos(a*2)*4),v-1,3,1,'#8e9c90');
      if(22-s.ash<4||s.ash<2){
        g.globalAlpha=.43*(1-a%1);northPixel(u+rn(Math.sin(a*4)*6),v-3-rn((a%1)*29),5,5,'#afa9a7');g.globalAlpha=1;
      }
    }else{
      const lane=rn(4*Math.sin(a*3));
      northPixel(u-3,v-2,5,2,k>.33?'#87381e':'#45251b');
      northPixel(u-1,v-1,2,1,lane<1?'#bd4622':'#ffb143');
      if(q>.5){
        g.globalAlpha=.9-a%1*.85;northPixel(u+lane,v-1-rn((a%1)*23),1,2,'#fab139');g.globalAlpha=1;
      }
      if(q>.73){
        fireSm.put(u,v,k*2,.24+k*.2);
        addLight(x,ground(x)-2,55,'#ee6d27',.55+k*.24,.14);
      }
    }
  }
  if(!G.taken.hornlet&&G.taken.hornShown){
    const x=X(WATCH_CALL),v=Y(ground(WATCH_CALL))-6;
    northLine(x-6,v+2,x+7,v-2,'#7c6342',5);northLine(x-6,v+1,x+7,v-3,'#ecdbac',3);
    for(const n of [-2,1,4])northPixel(x+n,v-rn(n*.3)-1,1,2,'#593e29');
    glowAt(g,x,v-3,17,'255,197,97',.68+.21*Math.sin(G.ft*4));
  }
}
WARG.pup={...WARG.grey,fur:ramp('#51545d #8c909b #b5b4ac #f0dfc0'),mane:WARG.white.mane,chain:WARG.white.chain};
pelt('pup','#ffc547');
// Только спасённый волчонок. Шаг и ремешок по-прежнему зависят
// от точек скелета, даже когда он тянется носом за рукой.
class WatchPup extends Warg{
  flow(p,key,mixer,dur){
    const k=this.welcome||0;
    if(k){
      const wag=G.calm?0:Math.sin(15*G.ft);
      p={...p,na:p.na-11*k,hd:p.hd-6*k,ear:p.ear+.25*k,
        tl:p.tl+(wag*21-12)*k,jaw:.23*k,cy:p.cy+k*(1.3+.64*wag)};
    }
    return super.flow(p,key,mixer,dur);
  }
}
function wildPup(s,x,vx=0){
  const a=s.cub||(s.cub=new WatchPup(x,{look:'pup',k:1}));
  const y=ground(x),held=!G.taken.pupSafe,side=vx?Math.sign(vx):x>P.x?-1:1;
  const dt=Math.min(.06,G.t-(s.cubTick??G.t));s.cubTick=G.t;
  a.x=x;a.y=y;a.vx=vx;a.t+=dt;a.face=side;
  a.ph+=Math.abs(vx)/cycWolf(vx)*TAU*dt;
  const welcome=!held&&!vx&&Math.abs(P.y-y)<47?smooth((92-Math.abs(P.x-x))/58):0;
  a.welcome=lerp(a.welcome||0,welcome,1-Math.exp(-dt*9));
  a.gaze=!held&&s.pat>0?-24:held?-11:15*Math.cos(G.ft*1.1)*(1-a.welcome);a.simCloth(dt);
  a.draw();
  const u=rn(x-V.ex),v=rn(V.gy+V.eh+y);
  northPixel(u-11,v,23,2,'#161711');g.save();
  g.translate(u,v);g.scale(side*.72,.72);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();
  if(held){
    // Ремешок от скобы в камне до подвижного кольца ошейника.
    const l=rn(WATCH_DEN-V.ex+11),h=rn(V.gy+V.eh+ground(WATCH_DEN))-44;
    const a0=u+rn((a.collar[0]-a.rx)*side*.72),b0=v+rn((a.collar[1]-a.ry)*.72);
    const bend=rn((l+a0)*.5)-3,m=rn((h+b0)*.5)+3;
    northPixel(l-3,h-2,7,5,'#272326');northPixel(l-2,h-2,5,3,'#696461');
    northPixel(l-1,h-2,2,1,'#c6aa80');
    for(const [color,r] of [['#291c16',3],['#ab7442',1]]){
      northLine(l,h,bend,m,color,r);northLine(bend,m,a0,b0,color,r);
    }
    northPixel(a0-1,b0-1,3,2,'#733a20');northPixel(a0,b0-1,1,1,'#fbd08a');
  }
  if(s.pat>0&&s.pat<2.1){
    const py=v-38+rn(s.pat*7);
    northPixel(u-2,py,2,2,'#f59685');northPixel(u+1,py,2,2,'#f59685');
    northPixel(u-2,py+1,5,2,'#cf5937');northPixel(u-1,py+3,3,1,'#cf5937');northPixel(u,py+4,1,1,'#cf5937');
  }
}
function wildLive(s,X,Y,w,dt){
  if(X(3400)>-370&&X(3400)<w+340)wildScars(s,X,Y,w);
  const home=G.taken.pupSafe;
  if(Math.abs(X(WATCH_HOME)-w/2)<w/2+91){
    const d=Math.abs(P.x-WATCH_HOME);
    if(d>22||s.tovaFace==null)s.tovaFace=P.x<WATCH_HOME?-1:1;
    const u=WATCH_HOME-s.tovaFace*rn(20*smooth((50-d)/39));
    refugeFolk('tova',u,ground(u),s.tovaFace);
    if(home){
      const a=WATCH_HOME-40,b=P.x<a?smooth((30-Math.abs(a-P.x))/29):0;
      wildPup(s,a+rn(20*b));
    }
  }
  if(Math.abs(X(WATCH_DEN)-w/2)<w/2+201){
    if(s.buddy)wildPup(s,WATCH_DEN+16);
    else if(s.escape){
      const d=(3.4-s.escape);
      if(d<1.35){
        g.globalAlpha=clamp(s.escape-1.95,0,1);
        wildPup(s,WATCH_DEN+16-rn(d*86),-86);g.globalAlpha=1;
      }
    }else if(!home&&(G.ft%4.6)>.27){
      for(const u of [0,5])northPixel(X(WATCH_DEN+u),Y(ground(WATCH_DEN))-14,2,1,'#f5c655');
    }
  }
  for(const x of SYRUP){
    const u=X(x);
    if(u<0||u>w)continue;
    const v=Y(ground(x))-32+rn(((G.ft+.171*x)%1.3)/1.3*8);
    northPixel(u,v,2,2,'#e19127');northPixel(u,v,1,1,'#f9d875');
  }
  for(const d of s.drops)if(d.t<.89){
    const x=X(d.x),y=Y(d.y);
    for(let j=-7;j<8;j++){
      const u=rn(j*d.t*6),v=rn(117*d.t*d.t-(1+Math.sin(j*3.1))*d.t*41);
      if(d.y+v<ground(d.x+u))northPixel(x+u,y+v,2,2,'#eaaf46');
    }
  }
}
