'use strict';
/* Паучий лог. Глубина считается тем же растеризатором, что у
   лесных великанов. Лапа состоит из бедра, голени, лапки и когтя. */
const BROOD={
  hard:vmat(ramp('#100f12 #1c1a21 #302533 #453543 #665367 #977985 #bba8a0')),
  rim:vmat(ramp('#100c0c #272026 #523537 #7a5141 #a37c60 #d6aa73 #ffdf97')),
  bite:vmat(ramp('#251411 #491e17 #7e3021 #b34a2b #df7139 #fb9750 #ffce75')),
  silk:vmat(ramp('#221e24 #463c46 #665664 #907a80 #bda89f #ddc9aa #fff0bd')),
  blue:vmat(ramp('#0b0f17 #181927 #222739 #313a52 #47576a #687c8b #9cb1b8')),
  poison:vmat(ramp('#180f1d #311d35 #582646 #823755 #b65566 #de7876 #ffb481')),
  eye:vmat(Object.assign(ramp('#e6561c #fb7836 #ffae46 #ffbe52 #ffdf77 #fff890 #fffddd'),{lit:true}))
};
function silkOval(c,rx,ry,rz,m,pitch=0,bias=0,rough=0){
  const rings=[],cs=Math.cos(pitch),sn=Math.sin(pitch);
  const F=([x,y,z])=>[c[0]+x*cs-y*sn,c[1]+x*sn+y*cs,c[2]+z];
  for(const u of [-.999,-.74,-.35,.13,.56,.87,.999]){
    const x=rx*u,r=Math.sqrt(1-u*u),p=[];
    for(const a of [0,.49,1.04,1.58,2.13,2.69,Math.PI])
      p.push(F([x,-ry*r*Math.cos(a),rz*r*Math.sin(a)]));
    rings.push({c:F([x,0,0]),p});
  }
  volLoft(rings,m,{open:true,round:!rough,jit:rough,v:bias});
  return F;
}
// Цель движения челюстей и точка вылета сгустка общие, даже если
// между последним кадром замаха и плевком игра пропустила отрисовку.
function silkMouth(f){return {x:f.x+16*f.face,y:f.y-14};}
function northSpiderDraw(f){
  const D=f.shell||BROOD,spit=f.school==='spitter',high=!!f.haymaker;
  const r=f.pitQueen?1.58:high?1.26:spit?1.15:f.hatch?.74:.93;
  const weave=spit&&f.state==='chant'?smooth(f.t/f.castT):0;
  const recoil=spit&&f.state==='chase'&&f.spitAt!=null?1-smooth((G.ft-f.spitAt)/.21):0;
  const spitNow=weave+recoil,kick=4*recoil*(1-recoil);
  const tick=rn(G.ft*(f.steelHit||Math.abs(f.vx)>7||f.state==='atk'||f.state==='rise'||spitNow?60:24));
  const key=f.state+':'+tick+':'+Math.sign(f.vx)+':'+f.flash+':'+f.dead+':'+f.face;
  if(f.silkPose===key)return;
  f.silkPose=key;
  const b=f.buf.clear(),x=f.ox,y=f.oy,eyes=[],pulse=G.ft*4+f.home*.21;
  const a=f.state==='atk'&&!f.dead?f.atk:null,wind=a?smooth((f.t-.09)/.31)*(1-smooth((f.t-a.from+.11)/.11)):0;
  const snap=a?smooth((f.t-(a.from-.09))/.09)*(1-smooth((f.t-a.to)/.27)):0;
  // На пустом укусе паучонок отскакивает, долгоног проваливается
  // грудью между лапами. Тяжёлая вдова гасит удар двумя парами ног.
  const miss=a&&!f.done?smooth((f.t-a.to)/.13)*(1-smooth((f.t-a.to-.14)/.23)):0;
  const tear=spit&&!f.dead&&f.tornAt!=null?1-smooth((G.ft-f.tornAt)/.49):0;
  const brace=f.pitQueen?miss*(1+Math.sin(f.t*43)*.23):0;
  const feeler=high&&!f.pitQueen?wind*6:0;
  const palps=weave||tear?[]:null;
  const tucked=f.state==='sleep'?1:f.state==='rise'?1-smooth((f.t-.14)/.68):0;
  const stretch=f.state==='rise'?Math.sin(Math.PI*smooth((f.t-.17)/.92)):0;
  const flat=f.dead||['stun','down','impaled'].includes(f.state);
  // При падении лапы подгибаются, затем разжимаются до первого шага.
  const getup=f.state==='down'?smooth((f.lieT-f.lieFor)/.54):
    f.state==='stun'?smooth((f.t-(f.stunDur||2)+.32)/.32):0;
  const cave=flat?smooth((f.t+.03)*7)*(1-getup):f.state==='hurt'?.34*(1-smooth(f.t/f.hurtDur)):0;
  const speed=Math.min(1,Math.abs(f.vx)/60),phase=f.ph||0;
  const twist=wind*.33-spitNow*.36+snap*.2+cave*.44+miss*(high?.42:-.3)-tear*.42;
  const R=(u,v,z=0)=>[x+r*u,y+r*v,r*z];
  // Дальность задаёт атака. Коротколапый паучок добирает её прыжком
  // всего тела, большой тянется вперёд грудью и челюстями.
  const extra=a?Math.max(0,a.reach/r-29.7)*snap:0;
  const lunge=3*snap+.25*extra;
  // Импульс сгибает лапы в суставах, кончики остаются на настиле.
  const hit=f.steelHit&&steelPulse(f);
  const dx=(hit?hit.d*3.4*hit.body:0)+2.7*snap+.75*extra-2.9*wind+Math.cos(phase)*speed*(1-snap)-2.2*kick+1.6*(stretch-tucked)-tear*4+miss*(high?3:f.hatch?-5:-2);
  const height=(hit?(1.1+hit.v*1.6)*hit.body:0)+(high?-18:spit?-13:-11)+.54*Math.sin(pulse)+Math.sin(phase*2)*speed*.83+miss*(high?7:f.hatch?-4:1)+brace*3-tear*3;
  const v=lerp(lerp(height+wind*3-spitNow*3-stretch*2,-7+.19*Math.sin(pulse),tucked),spit?-7:-5.5,cave);
  const dark=high?D.hard:D.blue;
  volBegin(b);
  // При ходьбе у наклонной тропы меняется высота каждой из восьми точек опоры.
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const front=side===1,dir=i<2?-1:1;
    const stride=phase+Math.PI*((front?i:i+1)%2);
    const scale=(high?1.18:1)*(1-.36*tucked);
    const tx=[-23,-11,11,23][i]*scale+side*2.7+Math.sin(stride)*speed*5.7;
    const reach=i===3?snap*(high?6:9):0;
    const rise=Math.max(0,Math.cos(stride))*speed*5+wind*(i===3?10:i===2?4:0)+spitNow*(i>1?6:1)+(i===3?5*stretch+feeler+tear*13+(f.hatch?miss*7:0):0);
    const pinch=spit&&i===3?spitNow:0;
    const heel=lerp(lerp(tx+reach+dir*(brace*4+feeler*.55),18.3+side*2.7,pinch),tx*.65,cave);
    const planted=!f.lift&&!f.alt?clamp(f.floor(f.x+heel*r*f.face)-f.y,-7,7):0;
    const floor=lerp(lerp(planted/r-rise-.18,-11+side*3.1,pinch),-5+2*(front?1:-1),cave);
    // Ближнее колено сгибается сбоку от головы, оставляя глаза открытыми.
    const joint=R(dx+i*2.5-2-(i===2?2:0),v+2,side*3);
    const t=heel*.67+dir*1.7+side*1.6-(front&&i===2?7:0);
    const legZ=side*(5+(i===0||i===3?1:3.5));
    const knee=R(t,v-(high?14:9)-(front?0:3)+Math.sin(stride)*speed*1.7-1.6*(i%2)-rise*.74+11*cave+5*tucked,legZ);
    const ankle=R(heel-dir*1.4,floor-3.1,legZ+side);
    const toe=R(heel+dir*.6,floor,legZ+2*side);
    if(palps&&i===3)palps.push(toe);
    const mixp=(A,B,k)=>A.map((v,j)=>lerp(v,B[j],k));
    const n=front?.04:-1.32,thick=high?1.73:1.55;
    volBar(joint,knee,(front?1.94:1.54)*r,thick*r,dark,{v:n});
    volStrand(knee,ankle,thick*r,.86*r,dark,n);
    volStrand(mixp(knee,ankle,.15),mixp(knee,ankle,.29),1.46*r,1.26*r,high?D.rim:D.silk,n-.47);
    volStrand(ankle,toe,1.16*r,.48*r,D.rim,n);
    const tip=mixp(joint,knee,.83);
    volBar(tip,knee,1.8*r,1.53*r,spit?D.poison:D.rim,{v:n-.28});
    if(i===3&&a)volStrand(knee,R(heel+1,floor-2,legZ),1.4*r,.16*r,D.silk,n-.4);
  }
  // Брюшко с несколькими кольцами хитина. Они качаются вместе с тельцем.
  const fat=(spit?1.27:1)*(1+Math.sin(pulse)*.031+spitNow*.13);
  const pitch=twist+.22,rad=9.6*r*fat,H=7.65*r*fat;
  const body=silkOval(R(-6+dx,v-2-cave+Math.sin(pulse*.87)*.77),rad,H,7.3*r*fat,
    spit?D.poison:high?D.blue:D.hard,pitch,.26,.51);
  const marks=spit?D.silk:high?D.rim:D.bite;
  for(const u of [-.55,-.15,.22]){
    const A=body([rad*(u-.14),-H*.77,4.7*r*fat]);
    const B=body([rad*(u+.19),-H*.37,7.46*r*fat]);
    const C=body([rad*(u-.1),H*.21,7.61*r*fat]);
    volStrand(A,B,.52*r,1.3*r,marks,.15);
    volStrand(B,C,1.25*r,.41*r,marks,.22);
  }
  for(const i of [-1,0,1])if(spit||high){
    const X=i*rad*.5;
    volStrand(body([X,-H*.53,1]),body([X-r*2,-H*(spit?1.32:1.66)+Math.abs(i)*2.8,1.6]),r*2,.24*r,D.silk,-.31);
  }
  const neck=R(3+dx,v-.95,0),face=R(8+dx+lunge,v-.1+1.1*wind-2.9*spitNow,1);
  silkOval(neck,r*6,r*5.8,r*6.2,dark,twist,.31);
  silkOval(face,6.6*r,5.75*r,5.1*r,spit?D.hard:dark,twist,.54,.24);
  for(const j of [0,1]){
    const u=7+dx+j*4+lunge,base=v+1-3*spitNow,depth=7-j*4;
    const root=R(u,base,depth),fang=R(u+3+2*wind+4*snap,base+3-wind*3,depth);
    const bite=R(u+3+snap*10,base+7.6-wind*7-tucked*5-cave*4,depth+1);
    volBar(root,fang,1.8*r,1.6*r,D.rim,{v:j?-.27:.19});
    volStrand(fang,bite,1.6*r,.44*r,D.silk,j?-.45:0);
    if(j)f.tip=bite.slice(0,2);
  }
  if(spit){
    const target=silkMouth(f);
    const X=lerp(x+(14+dx)*r,x+(target.x-f.x)*f.face,spitNow);
    const Y=lerp(y+(v+4)*r,y+target.y-f.y,spitNow);
    f.tip=[X,Y];
    if(tear){
      // Оборванные концы остаются на лапках. Клубок не вылетает.
      for(const [i,t] of palps.entries()){
        const end=R(18+dx+i*5+Math.sin(tear*9+i)*3,v+8-4*i,9);
        volStrand(t,t.map((m,j)=>lerp(m,end[j],tear)),.52,.83,D.silk,.51);
      }
    }
    if(weave){
      // Две лапки вытягивают пряди, у клыков завязывается светлый узел.
      const centre=[X,Y,8],size=.45+3.45*weave;
      for(const toe of palps)volStrand(toe,centre,.33+.24*weave,.84,D.silk,.45);
      silkOval(centre,size*1.14,size,size,D.silk,weave*.7,.9);
      volStrand([X-size,Y,8+size],[X+size,Y-size*.33,8+size],.45,.75,D.silk,1.4);
      volStrand([X-size*.6,Y-size*.7,8+size],[X+size*.7,Y+size*.6,8+size],.54,.46,D.silk,1.15);
    }
  }
  for(const [u,h,n] of [[6,-1,1],[9,-2,1.43],[12,-1,1.14],[13,1.4,.74]]){
    const at=R(dx+u+lunge,v+h-3*spitNow+.45*wind,7.5),closed=f.dead||tucked>.67||tear>.74||f.hatch&&miss>.81;
    volBar([at[0]-.67*n,at[1],at[2]], [at[0]+.68*n,at[1],at[2]],r*n,r*n,closed?D.hard:D.eye);
    if(!closed&&u!==13)eyes.push(at);
  }
  volLight({rim:.96,gap:3.6,warm:spitNow?[face[0],face[1],27,.8*spitNow,hex('#f6b0c9'),7]:null});
  volPut(b);
  f.eyes=[];f.eyeR=rn(3.6*r);
  // Светятся только видимые глаза. Передняя лапа и сгусток могут заслонить один из них.
  for(const [x,y] of eyes){
    const i=Math.floor(x),j=Math.floor(y);
    if(VOL.m[j*b.w+i]===D.eye)f.eyes.push(i,j);
  }
  if(cave||tucked||wind||miss)for(let i=VOL.x0;i<=VOL.x1;i++){
    const floor=rn(y+clamp(f.floor(f.wx(i))-f.y,-7,7));
    for(let j=floor;j<=VOL.y1;j++)b.d[j*b.w+i]=0;
  }
  b.outline(INK);
  f.head=face;f.finish();
}

/* Белые люльки и ткацкие станы. Ближние стволы несут и помосты,
   и сети. У круглого ткацкого стана расходятся даже тени деревьев. */
const SILK_LAND=LANDS.web;
const SILVERWEB=ramp('#241e24 #40343d #564c56 #756879 #9b8991 #b9a7a4 #e6d9bf #fff8df');
const BIRCHBONE=WOODS.bark.map(c=>mix(c,hex('#413746'),.23));
const LACELEAF=WOODS.needle.map(c=>mix(c,hex('#273344'),.23));
function silkCurve(b,x0,y0,x1,y1,sag,c,n=1){
  const k=Math.max(2,Math.ceil(Math.abs(x1-x0)/12)),line=[];
  for(let i=0;i<=k;i++){
    const u=i/k;line.push(lerp(x0,x1,u),lerp(y0,y1,u)+sag*4*u*(1-u));
  }
  b.path(line,c,n);
}
// У колесницы пауков нити не спиральные. У каждого узла свой провис.
function silkFan(b,x,y,ends,tone,seed,steps=6){
  const R=rng(seed),path=(a,i,j)=>{
    const k=(i+.13*Math.cos(j+seed-1.6*i))/steps;
    return [lerp(x,a[0],k),lerp(y,a[1],k)];
  };
  for(const [a,z] of ends)b.line(x,y,a,z,tone[1]);
  for(let u=1;u<steps;u++)for(let j=1;j<ends.length;j++){
    if(R()<.12)continue;
    const a=path(ends[j-1],u,j-1),z=path(ends[j],u,j),m=[(a[0]+z[0])/2,(a[1]+z[1])/2];
    const peak=[lerp(m[0],x,.06),lerp(m[1],y,.06)+R.range(0,5)];
    b.path([...a,...peak,...z],tone[R()<.18?2:0]);if(R()<.22)b.set(...a,tone[2]);
  }
}
function silkHammock(b,x,y,w,h,seed,tone=SILVERWEB){
  const R=rng(seed),edge=u=>w*Math.sqrt(Math.max(0,1-(u*2-1)**2))*(.36+.19*u);
  for(let j=0;j<h;j++){
    const u=j/h,d=edge(u);let cx=x+rn(Math.sin(u*4)*1.3);
    b.rect(cx-d-1,y+j,d*2+2,1,tone[0]);
    for(let i=-d;i<d;i++){
      const v=i/d,n=Math.cos((v-.14)*2.1)*1.58+Math.sin(j*.55+i*.19);
      b.set(cx+i,y+j,tone[clamp(rn(n+2.25+R.range(-.45,.45)),1,6)]);
    }
  }
  for(let u=.16;u<.95;u+=.09){
    const d=edge(u),v=y+rn(h*u);
    b.line(x-d,v-4,x+d,v+2,tone[R()<.36?3:5]);
    if(R()<.3)b.line(x-d,v+2,x+d,v-5,tone[5]);
  }
  b.line(x,y+1,x-4,y-8,tone[4]);b.line(x,y+1,x+4,y-8,tone[2]);
  if(seed%3===0){
    b.ellipse(x,y+rn(h*.37),rn(w*.26),3,tone[1]);
    for(const a of [-2,1])b.rect(x+a,y+rn(h*.37)-1,1,1,hex('#bc734d'));
  }
}
function silkDistant(b,j,base,X,trees){
  const tint=hex('#6d7886'),m=SILVERWEB.map(c=>mix(c,tint,[0,.64,.59,.53][j]));
  const R=rng(282+j);
  if(j===1)return;
  // На дальних планах те же стволы смещаются медленнее. Ищем опору
  // именно на рисунке этого склона, пока ещё известен его рельеф.
  const near=(x,from)=>trees.reduce((p,t)=>t.x>from&&
    (!p||Math.abs(x-p.x)>Math.abs(x-t.x))?t:p,null);
  let edge=-1;
  for(const [u,z] of [[748,1087],[1472,1980],[2245,2750],[3350,3860]]){
    const left=near(X(u),edge-1);
    if(!left)break;
    const right=near(X(z),left.x+65);
    if(!right)break;
    edge=right.x;
    const y=rn(Math.max(left.neck+5,base-R.int(115,228)));
    const v=rn(Math.max(right.neck+5,base-R.int(145,232)));
    const a=rn(left.mid(y)),d=rn(right.mid(v));
    silkCurve(b,a,y,d,v,23,m[3]);
    const n=R.int(2,4);
    for(let i=0;i<n;++i){
      const k=(i+1)/(n+1),x=rn(lerp(a,d,k)),y1=rn(lerp(y,v,k)+k*(1-k)*92);
      const y2=y1+R.int(9,65);
      b.line(x,y1,x,y2+1,m[3]);silkHammock(b,x,y2,j*4,R.int(18,34),x,m);
    }
  }
  // Низкая каменная стенка касается земли на дальнем склоне.
  if(j===3)for(const x of [X(1620),X(3406),X(4070)]){
    for(let i=0;i<6;i++)boulderOf(b,x+i*21,base,43,R.int(17,54),x+i,{r:WOODS.slab.map(c=>mix(c,tint,.39))});
  }
}
// Прежде концы нитей уходили за верхний край экрана. У каждого пролёта
// есть несущая тетива, у каждого узла — настоящая ветка или верхняя доска.
function silkBridle(b,trees){
  const anchors=[],height=new Int16Array(b.w);
  for(const a of trees){
    const y=Math.min(a.base-224,Math.max(a.neck+17,a.base-303+rn(24*hash2(a.x,71,11))));
    anchors.push({x:rn(a.mid(y)),y,left:a.w/2});
  }
  for(let i=1;i<anchors.length;i++){
    const a=anchors[i-1],z=anchors[i];
    if(z.x<339||a.x>3760)continue;
    const sag=rn(5+(z.x-a.x)*.063);
    for(let x=a.x;x<=z.x;x++){
      const n=(x-a.x)/(z.x-a.x),y=rn(lerp(a.y,z.y,n)+sag*4*n*(1-n));
      height[x]=y;
      b.set(x,y,SILVERWEB[3]);b.set(x,y+1,x%6<3?SILVERWEB[1]:SILVERWEB[2]);
      if(x%27===4)b.rect(x,y+1,1,2,SILVERWEB[4]);
    }
    for(const k of [a,z]){
      const r=rn(k.left*.68);
      for(const d of [-3,1])b.line(k.x-r,k.y+d,k.x+r,k.y+d+3,SILVERWEB[3]);
      b.path([k.x-2,k.y-3,k.x+3,k.y+3,k.x+5,k.y,k.x,k.y-2,k.x-2,k.y+4],SILVERWEB[4]);
    }
  }
  return {anchors:anchors.map(a=>[a.x,a.y]),height};
}
function silkTie(roof,x,y){
  let top=roof.height[x];
  for(const l of LEDGES){
    const t=WORLD_UP-l.h+4;
    if(x>l.x0&&x<l.x1&&t<y)top=Math.max(top,t);
  }
  return top;
}
// Места узлов на досках. Подвесы обходят обе тетивы лестниц,
// люльки и сигнальные нити, а у сундуков остаётся место для крышки.
const SILK_BOLTS={
  622:[629,692,808,907,1000,1093], 1152:[1159,1249,1356,1401,1498,1573],
  806:[813,903,1037,1136,1206,1285,1405], 2050:[2057,2205,2293,2404],
  2446:[2453,2576,2682,2776,2892], 2210:[2217,2291,2431,2529,2633],
  2934:[2941,3069,3172,3253], 1424:[1431,1521,1673],
  1826:[1830,1954,2075], 1695:[1702,1793],
  2656:[2663,2783,2903], 2924:[2931,3066,3173]
};
function silkPlank(b,l,roof){
  const x=l.x0,z=l.x1,v=WORLD_UP-l.h,w=z-x,c=BIRCHBONE,R=rng(31+x);
  const wood=[0,3,6,7,10].includes(LEDGES.indexOf(l)),u=wood?15:19;
  // Прогнившие мостки поверх туго стянутой основы. Верх держит шаг,
  // из-под досок видны узлы и вторая провисшая струна.
  b.rect(x-3,v-1,w+6,7,c[0]);
  for(let a=x-2;a<z;){
    const n=Math.min(z-a+3,R.int(8,19)),d=R.int(5,10);
    b.rect(a,v,n,d,c[wood?R.int(2,4):1]);
    b.rect(a,v,n-1,2,wood?HUE.wood[6]:SILVERWEB[5]);
    b.rect(a,v+1,R.int(3,n),1,wood?HUE.wood[4]:SILVERWEB[4]);
    b.rect(a+1,v+2,n-1,2,wood?c[R.int(3,5)]:SILVERWEB[R.int(1,3)]);
    if(R()<.31)b.rect(a+3,v,1,2,c[0]);
    a+=n;
  }
  const bolts=SILK_BOLTS[x];
  for(const [i,a] of bolts.entries()){
    b.poly([a-5,v+1,a-4,v-4,a,v-12,a+3,v-1,a+7,v+1],SILVERWEB[3]);
    for(let j=-3;j<=3;j+=2){
      b.line(a+j-3,v-2,a+j+3,v+8,SILVERWEB[4]);
      b.line(a+j+3,v-2,a+j-1,v+8,SILVERWEB[j===-3?6:3]);
    }
    const top=silkTie(roof,a,v-4),knot=v-u;
    // Верхняя петля обхватывает именно доску следующего пролёта.
    // Боковая поверхность остаётся тёмной, блик лежит на перевязи.
    if(top!==roof.height[a]){
      b.rect(a-4,top-4,9,10,c[0]);b.rect(a-3,top-3,7,8,c[3]);
      b.rect(a-3,top-4,7,1,c[6]);b.rect(a-2,top+3,4,3,c[1]);
      for(const d of [-1,1])b.line(a-3*d,top-2,a+3*d,top+4,SILVERWEB[d===1?4:3]);
    }
    const rim=wood?HUE.wood:SILVERWEB;
    for(const d of [-1,1]){
      const k=a+d*6;
      b.rect(k-2,v,4,8,c[0]);b.rect(k-1,v+1,2,6,rim[3]);b.set(k,v+1,rim[5]);
    }
    b.rect(a-7,v+7,15,4,c[0]);b.rect(a-6,v+7,13,2,rim[3]);b.set(a,v+8,rim[6]);
    if(top===roof.height[a])b.rect(a-2,top-1,4,4,SILVERWEB[3]);
    for(const t of [-1,1])b.line(a+t*5,v-3,a,knot,SILVERWEB[3]);
    b.line(a,knot,a,top,SILVERWEB[2]);
    b.line(a-1,knot,a-2,top,SILVERWEB[1]);
    b.rect(a-2,knot-1,4,2,SILVERWEB[4]);
    if(i>0){
      const q=bolts[i-1];
      silkCurve(b,q,v+6,a,v+7,9,SILVERWEB[3]);
      silkCurve(b,q,v+3,a,v+6,5,SILVERWEB[2]);
      if(R()<.67)silkCurve(b,q,v-12,a,v-11,6,SILVERWEB[3]);
    }
  }
}
const SILK_GRAVES=[[724,31,34],[1307,19,28],[1565,15,37],[2187,103,34],
  [2492,76,41],[3015,103,48],[3375,33,49],[3662,61,24]];
function silkWell(b,Y){
  // Колодец норн. Струны видны между стойками, над ними
  // невысокий щипец из тех же тёмных досок, что и у мостков.
  const a=1912,v=Y(a),r=BIRCHBONE,stone=WOODS.slab;
  for(const d of [-1,1]){
    const x=a+32*d;
    stanchion(b,x,Y(x)+2,v-71,10,x,{r});
    shoreKnee(b,x,v-68,-d,15,r,x);
    for(const j of [16,35]){
      joist(b,x-6,x+7,v-j-4,5,x+j,{r});
      b.rect(x-4,v-j-4,9,1,stone[5]);
    }
  }
  staves(b,a-39,a+40,v-98,v-72,1913,{r,w:7,
    miss:(x,y)=>y<v-98+Math.abs(x-a)*.64});
  joist(b,a-43,a+44,v-74,8,1914,{r});
  for(const d of [-1,1]){
    brace(b,a+11*d,v-74,a+22*d,v-86,5,a+d,{r});
    // Дерновый гребень с тенью под пластом земли.
    for(let i=0;i<47;i++){
      const x=a+d*i,y=v-103+rn(i*.65),m=rn(vnoise(x/7,4,1915)*5);
      b.rect(x,y-m,1,m+5,(_,j)=>WOODS.moss[j===y-m?5:j<y?3:1]);
      b.rect(x,y+3,1,7,(_,j)=>r[[6,5,4,3,2,1,0][j-y-3]]);
      if(hash2(i,d,2)>.72)b.line(x,y-m,x+d,y-m-3,WOODS.moss[5]);
    }
    const x=a+32*d;
    // Торцевой срез и нижний каменный башмак стойки.
    b.rect(x-6,v-26,13,13,stone[1]);b.rect(x-5,v-25,11,11,stone[3]);
    b.rect(x-4,v-25,3,10,stone[5]);b.rect(x-7,v-27,15,3,r[1]);b.rect(x-6,v-27,13,1,r[6]);
    for(const h of [v-39,v-67]){
      b.rect(x-6,h,13,5,r[1]);b.rect(x-5,h,11,2,r[4]);b.set(x,h+2,SILVERWEB[5]);
    }
    b.ellipse(x,v-71,6,6,r[0]);b.ellipse(x,v-72,5,5,r[4]);
    b.ellipse(x,v-72,3,3,stone[2]);b.set(x,v-73,stone[6]);
  }
  // Три прорези в раме над тремя струнами.
  const h=v-84;
  b.poly([a-13,h,a,h-12,a+14,h,a,h+12],r[0]);
  b.path([a-12,h,a,h-11,a+12,h,a,h+11,a-12,h],r[6],2);
  for(const d of [-1,0,1]){
    const n=d?3:6;
    b.rect(a+4*d-1,h-n,2,n*2+1,SILVERWEB[4]);
    b.set(a+4*d,h-n,SILVERWEB[6]);
  }
  joist(b,a-5,a+6,v-109,5,1918,{r});
  joist(b,a-3,a+4,v-105,5,1919,{r});
  // Венец горизонтальный, нижний ряд уходит в склон.
  b.rect(a-39,v-12,78,22,stone[1]);
  for(let i=-3;i<=3;i++){
    const x=a+i*11;
    b.rect(x-5,v-11,10,Y(x)+13-v,stone[3]);
    b.rect(x-5,v-11,2,Y(x)+12-v,stone[2]);
    b.rect(x-6,v-13,11,3,stone[4]);b.rect(x-5,v-13,9,1,stone[6]);
  }
}
// Стоянка спасённых. Средний шов идёт от конька, подхваченного
// двумя жердями, к тросу над очагом. Огню оставляем просвет.
function silkAwning(b,Y){
  const left=3480,right=3602,center=3541,r=BIRCHBONE,w=HUE.wood;
  const skin=ramp('#241720 #38212b #532f36 #723937 #8a5042 #ac7052 #dfab72');
  const foot=x=>Y(x),rim=x=>rn(lerp(Y(left),Y(right),(x-left)/122)-72+12*(1-((x-center)/61)**2));
  const crown=Y(center)-98;
  for(let x=left;x<=right;x++){
    const dx=Math.abs(x-center),t=dx/61,l=rn(lerp(crown,foot(x)-72,t)+5*t*(1-t));
    const y=rim(x),fold=vnoise(x/14,3,677),tear=Math.max(0,6-Math.abs(x-3516),5-Math.abs(x-3578));
    const end=y+rn(11+4*fold-tear);
    for(let i=l;i<end;i++){
      const seam=rn((x-center)/(1+(i-crown)*.075));
      const d=rn(vnoise(seam/3,i/21,721)*1.6)+2;
      b.set(x,i,skin[i===l?5:i===end-1?1:i===end-3?4:i>y?d-1:seam%8===0?2:d]);
    }
    b.rect(x,y,1,3,w[1]);b.set(x,y,w[5]);if(x%10===1)b.rect(x,y-1,2,5,w[6]);
  }
  for(const [x,d] of [[left,1],[right,-1]]){
    const y=foot(x);
    // Сосна справа растёт сразу за шатром. Тёплая грань стойки
    // со стороны огня отделяет тесаный брус от тёмной коры.
    stanchion(b,x,y+2,y-80,8,x,{r:w});
    b.rect(x+d*2,y-50,1,44,w[5]);b.rect(x-d*4,y-50,1,46,r[1]);
    b.rect(x-5,y-16,11,8,r[1]);b.rect(x-4,y-15,9,6,WOODS.slab[3]);
    b.rect(x-4,y-15,9,1,WOODS.slab[5]);b.set(x,y-12,w[6]);
    brace(b,x,y-50,x+d*17,rim(x+d*17)+3,5,x,{r});
    bind(b,x-5,y-76,10);bind(b,x-5,y-53,10);
    b.rect(x-6,y-8,13,8,WOODS.slab[2]);b.rect(x-6,y-8,13,2,WOODS.slab[5]);
    b.line(x,y-72,center,crown,r[1],5);b.line(x,y-74,center,crown-2,w[5]);
    bind(b,x-5,y-75,10);
  }
  b.rect(center-3,crown-7,7,10,r[1]);bind(b,center-5,crown-4,10);
  for(const d of [-1,1]){
    const x=center+23*d,y=rim(x)+1;
    b.rect(x-1,y,3,4,w[2]);b.rect(x,y+3,1,9,w[5]);
    b.poly([x-3,y+15,x,y+10,x+3,y+15,x,y+19],r[0]);
    b.line(x,y+12,x,y+16,SILVERWEB[5]);
  }
  // Небольшая плоская насечка под лапами ворона.
  const x=3527,y=rn(lerp(crown,Y(x)-72,14/61))-3;
  b.rect(x-5,y,11,5,w[2]);b.rect(x-5,y,11,1,w[6]);
}
function silkGrove(b,Y){
  const r=rng(322),tone=SILVERWEB.slice(1,4),trees=[];
  for(const x of [115,308,448,878,986,1172,1443,1578,1730,2023,2270,2539,2770,3010,3296,3415,3607,3826,4263,4404])
    backPine(x,r.int(156,270),x+483,{r:LACELEAF,haze:.38});
  for(const x of [211,470,632,719,932,1024,1266,1422,1478,1680,1990,2130,2370,2482,2557,2788,2988,3296,3455,3621,3830,3957,4217,4360])
    shrub(x,r.int(16,43),r.int(9,19),x-316,{r:LACELEAF});
  for(const [x,w,h] of [[91,21,145],[281,43,125],[361,32,176],[598,57,195],[707,23,178],[813,52,219],[1041,41,194],
    [1184,39,198],[1386,57,235],[1568,55,252],[1639,36,195],[1827,24,237],[1951,71,249],[2073,52,221],
    [2222,38,227],[2382,36,248],[2524,54,221],[2653,28,186],[2840,47,218],[2969,46,211],[3134,32,184],[3251,67,179],
    [3452,57,168],[3602,28,201],[3680,34,144],[3834,71,219],[4351,54,210],[4410,33,178]]){
    trees.push(wildFir(b,x,Y(x)+2,w,x+613,{up:h,r:BIRCHBONE,needle:LACELEAF,hole:[281,1568,1951,3680].includes(x)?r.int(39,77):0,lean:r.range(-.028,.026)}));
  }
  const roof=silkBridle(b,trees),tree=x=>trees.find(t=>t.x===x);
  // Кронштейн остаётся в стволе, когда сигнальную нить перерубают.
  for(const [x,h,anchor] of SILK_NESTS)if(anchor!=null){
    const t=tree(anchor),v=(h?WORLD_UP-h:Y(x))-SILK_DROP;
    b.line(t.mid(v+9),v+9,x,v,BIRCHBONE[4],2);
    b.line(t.mid(v-12),v-12,x,v,BIRCHBONE[1],4);
    b.line(t.mid(v-12),v-13,x,v-1,BIRCHBONE[5],2);
    b.rect(x-2,v-2,5,4,SILVERWEB[3]);b.rect(x-1,v-2,2,3,SILVERWEB[5]);
  }
  for(const [x,z,u,v,h] of [[91,281,163,116,75],[361,598,114,169,112],[707,813,171,109,91],[813,1041,249,206,93],
    [1041,1184,119,197,107],[1386,1568,235,168,152],[1639,1827,56,123,80],[1827,1951,264,228,198],
    [1951,2073,148,136,135],[2222,2382,258,229,173],[2524,2653,160,197,91],[2840,2969,96,189,84],
    [3134,3251,144,177,116],[3251,3452,189,98,101],[3602,3680,123,170,86],[4351,4410,133,202,147]]){
    const A=Y(x)-u,B=Y(z)-v,m=rn((x+z)*.5),D=Y(m)-h;
    const middle=roof.height[m]||rn((A+B)/2);
    // В просвете сеть натягивается на несущий шнур, у входа — на ветви.
    const tip=Math.max(middle,Math.min(A,B)-56);
    if(roof.height[m])b.line(m,middle,m,tip,tone[0]);
    else if(tip!==A||tip!==B){b.line(x,A,m,tip,tone[1]);b.line(m,tip,z,B,tone[1]);}
    silkFan(b,m,D,[[x,Y(x)-19],[x,A],[m,tip],[z,B],[z,Y(z)-18]],tone,x,6);
    silkCurve(b,x,A,z,B,r.int(19,45),SILVERWEB[3]);
    if(h>140)silkCurve(b,x,A,z,B,r.int(11,17),SILVERWEB[4]);
  }
  // Свободные промежутки не забиты паутиной. Там виден дальний лес.
  for(const [x,k] of [[134,23],[354,18],[552,13],[792,26],[969,17],[1289,23],[1517,13],[1811,16],[2058,12],[2551,21],[2960,21],[3031,13],[3200,18],[3650,32],[4326,11]]){
    boulderOf(b,x,Y(x)+3,k*1.53,k,x,{moss:.42,r:WOODS.slab});
    fernArt(b,x+k,Y(x+k)+1,r.int(9,16),x+6,{r:LACELEAF});
    if(k>18)capsArt(b,x-18,Y(x-18),4,x+46,{r:SILVERWEB.slice(1,6)});
  }
  stumpArt(b,122,153,Y(132)-28,Y(132)+2,632);
  menhir(b,318,Y(318)+1,19,44,633,{moss:.75,mark:'spiral'});
  for(const [x,d] of [[361,-1],[598,1],[707,-1],[1639,-1],[1951,1],[3251,1],[3680,1]]){
    const t=tree(x),v=Y(x)-r.int(16,31);
    fungi(b,rn(t.mid(v)+d*(t.w*.42-2)),v,4,x,d);
  }
  silkWell(b,Y);
  // Подвесное погребение над площадкой кукольника.
  for(const [x,h,n] of SILK_GRAVES){
    const v=Y(x)-h-n,t=silkTie(roof,x,v-5);
    b.line(x-1,t,x,v,SILVERWEB[2]);b.line(x,t,x+1,v,SILVERWEB[4]);
    silkHammock(b,x,v,20,n,x,SILVERWEB.map(c=>mix(c,hex('#2d2a35'),.37)));
  }
  for(const l of LEDGES)silkPlank(b,l,roof);
  silkAwning(b,Y);
  pineHideRack(b,3431,Y(3431)+1,827);
  silkHall(b,Y,tree(3834),tree(4351));
  return roof;
}

/* На этих двух провисающих нитях висят и дальние люльки, и спицы Пряхи. */
const SILK_FRAME=[[3846,4107,201,247],[4107,4334,247,173]];
// Место на тетиве общее для люлек, сигнальной нити и спицы.
function silkHook(x){
  const [a,z,h,k]=SILK_FRAME[x<4107?0:1],u=clamp(x,a,z),t=(u-a)/(z-a);
  return [u,rn(-lerp(h,k,t)+132*t*(1-t))];
}
function silkKnot(m){
  const u=smooth(m.t/.46),fall=clamp(1-(m.delay-m.t)/.26,0,1)**2;
  const h=clamp(V.gy-27,92,122)-9*(1-u);
  const x=m.x+(G.calm?0:rn(4*Math.sin(m.t*8)*(1-u)));
  return [x,m.y-rn(lerp(h,m.eggs?35:42,fall))];
}
/* Пока рыцарь перед ней, Пряха меняет угол броска. Если он успел
   уйти за спину, сеть всё равно сходит с пальцев вперёд. */
function silkThrow(f,v,dmg){
  const b=northAtP(f,'web',v,dmg);
  if(b.vx*f.face<0){b.vx=-b.vx;f.reactTo('miss');}
}
/* До спуска спицы натянутую петлю можно срезать, как красную
   нить в Логу. После рывка Пряха уже отпустила груз. */
function silkHeld(m){
  return m.src?.saga==='spinner'&&m.kind==='web'&&!m.done&&m.t<m.delay-.26;
}
function silkLoop(f,X,Y){
  const m=northR().marks.find(q=>q.src===f&&silkHeld(q));
  if(!m||m.t<.28)return;
  const x=X(m.x),y=Y(m.y-25),w=3+rn(1.3*Math.sin((m.t-.28)*11));
  for(const d of [-1,1]){
    for(const k of [-1,1]){
      northLine(x-1,y+5*d-1,x+w*k-1,y-1,'#651a2f',3);
      northLine(x,y+5*d,x+w*k,y,k===d?'#ff8b67':'#ffce94');
    }
  }
  northPixel(x-1,y-1,3,3,'#ffecb6');
  glowAt(g,x,y,12,'255,67,48',.6);
}
function silkLoose(f){
  const s=northR(),m=s.marks.find(q=>q.src===f&&silkHeld(q));
  if(!m)return;
  s.marks.splice(s.marks.indexOf(m),1);
  const [x,y]=silkKnot(m);
  for(let i=0;i<17;i++)part(x,lerp(y,m.y-6,i/16),rnd(-39,39),rnd(-115,-39),rnd(.23,.51),
    i%2?hex('#ff7159'):SILVERWEB[5],{g:240});
  snd('rip',x);FX.ring(x,m.y-25,17,'#ffb896',.22);
}
function silkDrop(m,X,Y){
  const [dx,dy]=silkKnot(m),x=X(dx),y=Y(dy),v=Y(m.y);
  const u=clamp(m.t/m.delay,0,1),gone=clamp((m.t-m.delay)/.34,0,1);
  const lift=1-smooth(gone);
  g.save();
  if(!m.done){
    /* Нить натягивается и загорается раньше падения. */
    const [at,high]=silkHook(m.x),cx=X(at),cy=Y(high);
    g.globalAlpha=smooth(m.t/.16);
    northLine(cx,cy,x,y,'#401627',2);northLine(cx,cy,x,y,'#c94d52');
    const end=rn(lerp(y,v,smooth(m.t/.28)));
    northLine(x,y,X(m.x),end,'#721c2d',2);
    northLine(x,y,X(m.x),end,u>.59?'#ff9383':'#ff5160');
    northPixel(X(m.x)-1,end-2,3,2,'#ffb48c');
    glowAt(g,X(m.x),v-4,17,'255,54,41',.28+.3*u);
    if(m.eggs)glowAt(g,x,y+18,26,'255,59,46',.19+.23*u);
  }
  g.globalAlpha=lift*smooth(m.t/.16);
  if(m.eggs){
    const c=made('silk-egg',()=>{
      const b=new Buf(28,44);
      silkHammock(b,14,9,23,34,6,SILVERWEB.map(c=>mix(c,hex('#b74143'),.26)));
      b.path([14,11,8,7,14,2,20,7,14,11],hex('#c53546'),2);
      b.path([3,28,21,21,24,24,5,32],hex('#963040'));
      b.path([6,19,21,24,24,30,7,36],hex('#fa8a65'));
      b.line(4,28,22,32,hex('#ed665f'));
      b.rect(11,21,7,4,INK);
      for(const i of [12,16])b.rect(i,22,2,1,hex('#ff6e53'));
      b.outline(INK);return b.canvas();
    });
    if(!m.done)g.drawImage(c,x-14,y-8);
    else for(const s of [-1,1]){
      const q=rn(gone*18);
      g.drawImage(c,s<0?0:14,q,14,44-q,x+(s<0?-14:0)+s*rn(16*Math.sqrt(gone)),v-44+q,14,44-q);
    }
  }else{
    const c=made('silk-needle',()=>{
      const b=new Buf(13,50),n=SPD.n,r=SPD.r;
      b.rect(5,6,3,35,n[2]);b.rect(5,8,1,31,n[3]);b.rect(6,7,1,35,n[4]);
      b.rect(6,18,1,12,hex('#fff6de'));b.rect(6,42,1,6,n[4]);
      b.ellipse(6,6,4,5,r[1]);b.ellipse(6,5,3,4,r[4]);
      b.ellipse(6,5,2,2,INK);b.path([4,3,6,2,7,2],r[6]);
      for(let j=0;j<=4;j+=2){
        b.line(4,11+j,8,9+j,r[2]);b.line(4,10+j,7,9+j,r[5]);
      }
      b.outline(INK);return b.canvas();
    });
    g.drawImage(c,x-6,y-6);
    if(u>.46&&!m.done)glowAt(g,x,y,13,'255,63,46',.5);
  }
  g.restore();
}
function silkHall(b,Y,left,right){
  const u=4092,v=Y(u),r=rng(981);
  const c=ramp('#484449 #594f58 #767079');
  // Одна верхняя нить держит веер, другую Пряха дёргает в бою.
  const pin=(t,at)=>[rn(t.mid(at)),at];
  const [a,y]=pin(left,left.top+55),[z,w]=pin(right,right.top+54);
  const curve=x=>{
    const f=(x-a)/(z-a);
    return rn(lerp(y,w,f)+92*f*(1-f));
  };
  let h=y;
  for(let x=a+1;x<=z;x++){
    const k=curve(x);
    b.line(x-1,h,x,k,c[1]);h=k;
    if(hash2(x,82,1)<.021)b.set(x,k+1,c[2]);
  }
  const ends=[pin(left,v-45),pin(left,v-119),pin(left,v-199),
    ...[3918,4029,4161,4288].map(x=>[x,curve(x)]),
    pin(right,v-177),pin(right,v-87),[4318,v-28],[4172,v-7],[3986,v-8],pin(left,v-45)];
  silkFan(b,u+24,v-135,ends,c,1703,7);
  const top=curve(4107);
  b.line(4107,top,4107,v-247,c[2]);
  b.rect(4105,top,4,3,c[2]);
  for(const [e,t] of [[left,SILK_FRAME[0][2]],[right,SILK_FRAME[1][3]]]){
    const x=e===left?SILK_FRAME[0][0]:SILK_FRAME[1][1];
    b.line(e.mid(v-t),v-t,x,v-t,c[2],2);
  }
  for(const [a,z] of SILK_FRAME){
    let prev=v+silkHook(a)[1];
    for(let x=a+1;x<=z;x++){
      const y=v+silkHook(x)[1];
      b.line(x-1,prev,x,y,c[2],2);prev=y;
    }
    for(const f of [.106,.268,.691,.863]){
      const x=rn(lerp(a,z,f)),k=v+silkHook(x)[1],t=k+r.int(12,61);
      b.line(x,k,x,t,c[2]);silkHammock(b,x,t,r.int(14,32),r.int(28,66),x);
    }
  }
  for(const x of [3870,3896,3930,3986,4065,4139,4202,4260,4294,4324]){
    const h=7+rn(44*(Math.abs(x-u)/256)**2);
    boulderOf(b,x,Y(x)+3,r.int(45,76),h,x,{moss:.4,r:WOODS.slab});
    if(h>15)fernArt(b,x+r.int(-17,11),Y(x)+1,h*.69,x+52,{r:LACELEAF});
  }
  for(const x of [3882,4300]){
    menhir(b,x,Y(x)+3,24,r.int(60,77),x+158,{mark:'spiral',moss:.58});
    // Обмотка уходит за неровный край камня, в просветах остаётся лес.
    for(let i=0;i<6;i++)b.line(x-12,Y(x)-47+i*3,x+9,Y(x)-41+i*2,
      (u,y,c)=>(WOODS.slab.includes(c)||WOODS.moss.includes(c))?SILVERWEB[2+i%3]:0);
  }
}
const silkWood=l=>[670,1418,2090,2790,3190].includes(l.x);
async function silkBuild(step){
  const W=await pineDistance(step,true);
  const b=new Buf(LEVEL_W,WORLD_UP+139),Y=x=>WORLD_UP-rn(heightAt(x));
  W.silkRoof=silkGrove(b,Y);await step(.66);
  for(const l of LADDERS)if(silkWood(l)){
    rungs(b,l.x-6,WORLD_UP-l.h1+4,WORLD_UP-l.h0+1);
    for(const dx of [-7,4]){
      const u=l.x+dx,y=WORLD_UP-l.h1;
      b.rect(u,y+1,4,9,HUE.iron[1]);b.rect(u+1,y+1,2,9,HUE.iron[3]);b.set(u+2,y+2,HUE.iron[5]);
      bind(b,u,y+8,4);
    }
  }
  mossCarpet(b,0,LEVEL_W,Y,569);
  for(const p of PITS)pitBack(b,p,Y);
  calm(b);perch(b,Y);W.back=b.canvas();
  await step(.76);
  const f=new Buf(LEVEL_W,FRONT_H),FY=x=>FRONT_UP-rn(heightAt(x));
  frontWoods(f,0,LEVEL_W,FY);
  const dye=hex('#292830');
  f.map(c=>mix(c,dye,.16));
  for(const p of PITS)pitFront(f,p,FY);
  W.front=calm(f).canvas();await step(.89);
  darkGrass(W);W.dark2=W.dark;darkFern(W);W.fog=mistArt();
  SPR.northRime??=gladeLight('#c3e3f6');await step(.92);
  return W;
}
function silkSpawn(){
  const foes=sagaSpawn('web'),s=northR();
  for(const l of LADDERS){l.grow=0;l.tremble=0;}
  for(const f of foes)if(f.school==='puppet')f.doll=foes.find(v=>v.home===(f.home===2750?2634:3000));
  s.rescues=[];s.burning=[];
  return foes;
}
function silkBack(X,Y,w,dt,SX,SY){
  for(const x of [301,615,1339,1912,2270,3010,3440,3882,4300]){
    if(X(x)>-130&&X(x)<w+130)addLight(x,ground(x)-30,89,x===1912?'#ffcd76':'#cbdcff',.44,.14);
  }
  sagaBehind(X,Y,w,dt,SX,SY);
  if(G.inBoss)for(const m of northR().marks)if(m.src?.saga==='spinner'&&m.kind==='web')silkDrop(m,X,Y);
}
{
  const t=SILK_LAND.tables;
  t.AIR=[[0,'green'],[543,'moss'],[900,'sea'],[1342,'blue'],[1562,'dark'],[1810,'sea'],[2030,'green'],
    [2350,'blue'],[2642,'dark'],[2930,'violet'],[3115,'dark'],[3480,'blue'],[3780,'dark'],[4255,'violet'],[4460,'dark']]
    .map(([x,k])=>{const [mul,low,sun,,dark]=NORTH_DEPTH_PALETTES[k];return {x,mul,low,sun,dark,rain:0};});
  t.MISTS=[[230,540,17,40,.36,-5,80],[937,1158,0,39,.32,8,57],[1526,1858,4,36,.38,5,72],
    [2107,2490,38,43,.37,-8,61],[2940,3190,8,37,.25,7,73],[3866,4334,18,53,.34,-7,82]];
  t.RAVENS=[[122,31],[318,44],[1531,58],[3527,0]];
  t.GLOWS=[[1912,47],[3882,53],[4300,53]];
  SILK_LAND.nums.WORLD_UP=477;
  SILK_LAND.nums.surfaceAt=()=> 'grass';
  Object.assign(SILK_LAND,{broke:silkBreak,lays:LANDS.forest.lays,build:silkBuild,spawn:silkSpawn,back:silkBack,
    far:null,indoor:true,soilDepth:33,cutPits:true});
}

/* Одни жилы держат вес, по другим в темноте бежит звон. */
function silkLaneArt(H,j){
  return made('white-web-'+H+'-'+j,()=>{
    const b=new Buf(33,H+15),r=SILVERWEB;
    const U=(x,a)=>x+16+rn(Math.sin(Math.PI*(a-5)/H)*j);
    const line=(x,y,z,v,c,n)=>b.line(U(x,y),y,U(z,v),v,r[c],n);
    for(let i=5;i<H+5;i+=10){
      const z=Math.min(i+10,H+5),m=rn((i+z)*.5);
      for(const d of [-1,1]){
        line(d*6,i,d*5,z,1,3);
        line(d*6,i,d*5,m,4,2);line(d*5,m,d*6,z,6);
        // Тонкая сердцевина в тени, белыми остаются узлы и ступени.
        line(d*5,i,0,m,2);line(0,m,d*5,z,3);
      }
      line(-7,i,7,i,2,2);line(-7,i,6,i,6);
      b.rect(U(5,i),i-1,2,3,r[6]);b.rect(U(-6,i),i,2,3,r[5]);
    }
    for(const d of [-1,1]){
      line(d*9,2,d*5,10,5,2);line(d*5,H-1,d*10,H+5,4,2);
    }
    b.outline(SILVERWEB[0]);return b.canvas();
  });
}
function silkWhite(l,X,Y){
  const H=rn(l.h1-l.h0),x=X(l.x),y=Y(-l.h1);
  const a=clamp(l.tremble*1.6,0,1),t=northR().time;
  const j=G.calm?0:rn(Math.sin(t*2.7+l.x*.25)*.66+Math.sin(33*t)*a*2.45);
  const cv=silkLaneArt(H,j);
  if(l.off){
    const u=clamp(1-l.grow/7.6,0,1),h=rn(7+u*H);
    // У самого настила свободные концы вплетаются в нижний узел.
    const left=Math.max(0,H+5-h),tip=y+h-5;
    g.save();g.globalAlpha=1-.28*clamp(left/12,0,1);g.drawImage(cv,0,0,33,h,x-16,y-5,33,h);g.restore();
    if(!left)return;
    const end=x+rn(j*Math.sin((h-6)*Math.PI/H));
    northPixel(end-5,tip,11,Math.min(2,left),'#e1ceb5');
    if(left>1)for(let n=0;n<3;n++)northLine(end+4*(n-1),tip+1,end+n-1,tip+Math.min(left-1,5+n),'#a39897');
    return;
  }
  g.drawImage(cv,x-16,y-5);
  const k=rn((t*.47+l.x*.016)%1*H);
  northPixel(x+6+rn(j*Math.sin(k*Math.PI/H)),y+H-k,2,2,'#fffae5');
}
function silkBell(X,Y,w,q){
  const x=X(q.x),y=Y(q.y);if(q.cut||x<-60||x>w+60)return;
  const mid=rn(q.high*.45);
  const j=G.calm?0:rn(Math.sin(2.4*G.ft+q.x)+Math.sin(q.ring*37)*clamp(q.ring,0,1)*7);
  const u=x+j,v=y-mid;
  const c=q.rang?'#915056':'#de5342',col=q.rang?'#d57f5d':'#ffb569';
  const lines=(a,b,z,h)=>{
    northLine(a-1,b,z-1,h,'#441821',3);northLine(a,b,z,h,c);
  };
  lines(x,Y(q.y-q.high),u,v-4);lines(u,v+5,x,y-5);
  for(const a of [-1,1])northLine(x,y-8,x+a*6,y-1,'#ba5841');
  for(const i of [0,2,4])northPixel(x-3,y-q.high+1+i,6,1,col);
  const cv=made('silk-bell',()=>{
    const b=new Buf(19,22);
    b.poly([3,5,6,4,5,1,11,4,16,3,14,9,16,14,2,13,5,8],hex('#922c1e'));
    b.path([4,3,8,5,14,4],hex('#ffc26c'));northSkull(b,9,10,.89,false);
    b.rect(8,15,3,3,hex('#872621'));b.set(9,17,hex('#ffc474'));b.outline(INK);
    return b.canvas();
  });
  g.drawImage(cv,u-9,v-10);
  if(!q.rang||q.ring>0){
    const k=(G.ft*2)%1;
    northPixel(lerp(x,u,k)-1,lerp(y-5,v+5,k),3,2,col);
    addLight(q.x+j,q.y-mid,31,'#ff5532',q.ring>0?.92:.43,.21);
  }
}
// Основание сигнальной нити и колыбель с яйцами на том же ярусе.
const SILK_DROP=81;
const SILK_NESTS=[[504,0,598,563],[777,59,813,831],[1110,126,1041,1164],
    [1380,58,null,1330],[1819,0,1827,1788],[2150,84,2222,2120],
    [2560,0,null,2596],[2820,82,null,2871],[3310,0,3251,3240]];
function silkRed(s){
  for(const [x,h,anchor,px] of SILK_NESTS){
    const y=h?-h:ground(x),l=LEDGES.find(d=>x>d.x0&&x<d.x1&&d.h>h);
    const high=anchor!=null?SILK_DROP:l?l.h+y-6:62;
    s.webs.push({x,y,h,high,anchor,px,cut:false,ring:0});
  }
}
function silkDraw(s,X,Y,w){
  silkCamp(s,X,Y,w);silkBroodDraw(s,X,Y,w);
  for(const l of LADDERS)if(!silkWood(l)&&X(l.x)>-20&&X(l.x)<w+20)silkWhite(l,X,Y);
  for(const q of s.webs)silkBell(X,Y,w,q);
}
function silkPrompt(s){
  for(const a of SPINDLES)if(silkHome(a)&&northNear(a.home,0,26))return {x:a.home,s:a.name,run:()=>silkTalk(a)};
  const q=ladderPrompt();
  if(q&&!silkWood(q))return {...q,s:q.up?'Подняться по паутине':'Спуститься по паутине'};
  return null;
}

// Напольная сеть держится на щепке и обломке у самой земли. После
// удара по соседнему ящику или гнезду натяжение нитей не меняется.
function floorWebArt(b,x,y,seed,dir){
  const R=rng(seed),d=dir||(R()<.5?1:-1),pt=(i,h)=>[x+i*d,y-h];
  const a=R.int(22,27),z=R.int(4,8),u=R.int(6,10),k=R.int(9,12);
  const wood=SILVERWEB,thread=rgb(195,202,198,120),thin=rgb(185,188,184,76),dew=rgb(234,227,212,159);
  b.path([...pt(-u,1),...pt(-u-3,9),...pt(-u-1,15),...pt(-k,a)],wood[2],2);
  b.path([...pt(-u,1),...pt(-u-2,9),...pt(-u,15),...pt(-k,a)],wood[3]);
  b.line(...pt(-u-1,14),...pt(-14,18),wood[2]);
  b.line(...pt(-u,4),...pt(-3,1),wood[2]);
  b.poly([...pt(4,1),...pt(9,z),...pt(11,z-1),...pt(14,1)],wood[1]);
  b.line(...pt(5,2),...pt(9,z),wood[3]);
  const rim=[pt(-k,a),pt(-4,a-7),pt(2,z+5),pt(9,z),pt(5,2),pt(-3,1)];
  const hub=pt(-u-1,R.int(6,10));
  for(const p of rim)b.line(...hub,...p,thread);
  for(let i=1;i<rim.length;i++){
    const p=rim[i-1],q=rim[i];
    for(const f of [.38,.67,1]){
      const knot=r=>[lerp(hub[0],r[0],f),lerp(hub[1],r[1],f)];
      const l=knot(p),r=knot(q);
      b.path([...l,(l[0]+r[0])*.5-.8*d,(l[1]+r[1])*.5+(i<4?1:-.7),...r],f===1?thread:thin);
      if(R()<.25)b.set(...r,dew);
    }
  }
}
function silkNest(b,x,y,seed){
  const r=rng(seed);
  for(const [u,v,w,h] of [[-5,-26,14,25],[6,-24,13,22],[1,-35,19,32]]){
    const c=SILVERWEB.map(c=>mix(c,hex('#7b3741'),.17));
    silkHammock(b,x+u,y+v,w,h,4,c);
    for(let i=0;i<6;i++)b.line(x+u+r.int(-7,7),y+v+6,x+r.int(-14,14),y-1,SILVERWEB[2+i%3]);
  }
  for(const [u,v] of [[-9,-12],[3,-17],[6,-9],[0,-25]]){
    b.ellipse(x+u,y+v,4,5,SILVERWEB[0]);b.ellipse(x+u,y+v,3,4,hex('#793337'));
    b.ellipse(x+u,y+v-1,2,2,hex('#ce5f40'));b.set(x+u+1,y+v-2,hex('#ffd588'));
  }
  for(const i of [3,5,8])b.path([x-15,y-i-3,x+4,y-i,x+14,y-i-5],SILVERWEB[4]);
}
{
  KIND.silkNest={w:31,h:42,mat:'cloth',n:10,hp:1,art:silkNest};
  const t=SILK_LAND.tables;
  // Ели внизу не пробивают настил и не скрывают белые узлы.
  for(const [k,x,o] of t.PLACES)if(k==='sapling'){
    const floor=northHeight(t.HPTS,x);
    for(const l of t.LEDGES)if(x>=l.x0&&x<=l.x1)o.tall=Math.min(o.tall,l.h-floor-15);
  }
  for(const [,h,,x] of SILK_NESTS){
    t.PLACES=t.PLACES.filter(([,a,o])=>Math.abs(a-x)>19||(o.on||0)!==h);
    t.PLACES.push(['silkNest',x,{on:h,seed:x+643}]);
  }
}
// Коромысло закреплено в руке. У одной нити узел на вороте воина,
// у другой на вооружённой кисти. При ударе движутся оба конца.
function silkControl(f){
  const [a,b]=f.hand2||[f.rx+16,f.ry-32],gx=f.wx(a),gy=f.wy(b);
  const x=gx+4*f.face,y=gy-8,tilt=2.7+Math.sin(G.ft*4.1+f.home)*1.6;
  return {gx,gy,x,y,tilt,span:6*f.face};
}
function silkRod(q,X,Y,k=1){
  if(k<=0)return;
  const x=X(lerp(q.gx,q.x,k)),y=Y(lerp(q.gy,q.y,k)),a=q.span*k,b=q.tilt*k;
  northLine(X(q.gx),Y(q.gy),x,y,'#432d26',2);
  northLine(X(q.gx),Y(q.gy),x,y,'#d7a262');
  northLine(x-a,y+b,x+a,y-b,'#412226',2);
  northLine(x-a,y+b,x+a,y-b,'#d7a262');
  for(const d of [1,-1]){
    northPixel(x-a*d-1,y+b*d-1,3,3,'#9b2b35');
    northPixel(x-a*d,y+b*d-1,1,2,'#ffb093');
  }
}
function silkPuppetCurve(f,d,u,q=silkControl(f)){
  const p=f.pupil;
  const [a,b]=d>0?p.hand||[p.rx+10,p.ry-16]:p.neck||[p.rx,p.ry-24];
  const x=lerp(q.x-q.span*d,p.wx(a),u),y=lerp(q.y+q.tilt*d,p.wy(b),u);
  const sag=clamp(Math.abs(p.x-f.x)*.063,2,13);
  return [x,y+4*u*(1-u)*(sag+Math.sin(G.ft*5.2+u*5+d)*1.5)];
}
function silkStrings(f,X,Y){
  const q=silkControl(f),n=Math.max(20,rn(Math.abs(f.x-f.pupil.x)*.7));
  // Нити между врагами проходят за рыцарем, включая забрало и гребень.
  const behind=(x,y)=>Math.abs(x-P.x)<24&&P.buf.get(rn(P.rx+(x-P.x)*P.face),rn(P.ry+y-P.y));
  for(const d of [-1,1]){
    let [a,b]=silkPuppetCurve(f,d,0,q);
    for(let i=1;i<=n;i++){
      const [x,y]=silkPuppetCurve(f,d,i/n,q);
      if(!behind((x+a)*.5,(y+b)*.5))northLine(X(a),Y(b),X(x),Y(y),d===1?'#e73b4b':'#ffa488');
      a=x;b=y;
    }
    const [x,y]=silkPuppetCurve(f,d,(G.ft*1.63+(d>0?.5:0))%1,q);
    if(!behind(x,y)){
      northPixel(X(x)-1,Y(y)-1,3,2,'#fcc4a0');northPixel(X(x),Y(y)-2,1,4,'#ffeeb9');
    }
    northPixel(X(a)-2,Y(b)-1,4,3,'#822336');northPixel(X(a)-1,Y(b)-1,2,2,'#ffb39e');
  }
  silkRod(q,X,Y);
}
function silkSnap(f,x,y){
  const doll=f.pupil;if(!doll)return;
  f.release();f.cool=4.8;f.recoilAt=G.ft;
  for(const p of [doll,f])if(!p.dead){
    p.set('stun');p.stunDur=p===doll?2.45:1.55;p.plan=[];p.vx=Math.sign(p.x-x)*27;
    p.trip=p.flung=false;p.lift=0;p.aware=true;
  }
  for(let i=0;i<14;i++)part(x,y,rnd(-52,52),rnd(-53,42),rnd(.3,.9),pick(C.ember),{g:76});
  FX.ring(x,y,15,'#ff8479',.23);FX.text(x,y-38,'Нити лопнули',C.gold[2]);snd('crack',x);
}
function silkBreak(p){
  if(p.k!=='silkNest')return;
  const s=northR();
  for(const q of s.webs)if(q.px===p.x){
    q.empty=true;
    if(!q.rang&&!q.cut)northCutWeb(q,false);
    // Взмах может одновременно снять звонок и расколоть соседнюю кладку.
    if(s.burning.length)s.burning=s.burning.filter(a=>a.q!==q);
  }
  if(p.hatched||p.byFoe)return;
  FX.embers(p.x,p.y-15,9,47);northCoin(9);
}
function silkEnd(s,q,hot){
  northCutWeb(q,hot);q.ring=0;
  if(s.caught===q){s.snare=0;s.caught=null;}
  if(!hot||q.empty)return;
  s.burning.push({q,t:0});
}
function silkSmite(s,x0,x1,y0,y1,o){
  const heat=P.burn>0||o.blast||o.burns||arm().hot||northBless()==='fire';
  let n=0;
  const loop=G.inBoss&&s.marks.find(silkHeld);
  if(loop&&loop.t>=.28&&loop.x>=x0-4&&loop.x<=x1+4&&loop.y-20>=y0&&loop.y-30<=y1){
    const f=loop.src;
    f.frayAt=f.duelT;f.reactTo('miss');lordSpeak(f,'cut');f.begin('hurt',.7);f.cd=.23;n++;
  }
  for(const q of s.webs)if(!q.cut&&q.x>=x0-5&&q.x<=x1+5&&q.y>y0&&q.y-q.high<y1){
    silkEnd(s,q,heat);n++;
  }
  for(const l of LADDERS)if(!l.off&&!silkWood(l)&&l.x>=x0-5&&l.x<=x1+5&&-l.h0>y0&&-l.h1+6<y1){
    l.off=true;l.grow=heat?9.5:7.6;n++;
    for(let i=0;i<14;i++)part(l.x,rnd(-l.h1,-l.h0),rnd(-34,28),rnd(-57,8),rnd(.34,.95),pick(heat?C.ember:SILVERWEB),{g:65});
    snd(heat?'flame':'rip',l.x,.62);if(heat)lamp(l.x,-l.h0-32,78,'#ffb651',.81);
    if(!s.once.knitted){s.once.knitted=true;northTell('Белая прядь порвалась. Через несколько вдохов пряжа срастётся.');}
  }
  for(const f of G.foes)if(f.school==='puppet'&&f.pupil&&f.aura>0){
    const q=silkControl(f);
    outer:for(const d of [-1,1])for(let i=0;i<=42;i++){
      const [x,y]=silkPuppetCurve(f,d,i/42,q);
      if(x>=x0-3&&x<=x1+3&&y>=y0-2&&y<=y1+2){silkSnap(f,x,y);n++;break outer;}
    }
  }
  for(const a of northPrizes('web'))if(a.k==='captive'&&!G.taken[a.key]&&a.x>=x0-8&&a.x<=x1+8&&y0<-a.h&&y1>-a.h-43){
    northPick(a);n++;
  }
  return n;
}

function silkStep(s,dt,active){
  for(const m of s.marks)if(m.done&&!m.noticed&&m.src?.saga==='spinner'){
    m.noticed=true;
    if(Math.abs(m.x-P.x)>=m.r+5)m.src.reactTo('miss');
  }
  for(const l of LADDERS){
    l.tremble=P.state==='ladder'&&P.lad.l===l?.59:Math.max(0,l.tremble-dt);
    if(l.off&&(l.grow-=dt)<=0){l.off=false;l.tremble=.42;}
  }
  for(const a of s.rescues)a.t+=dt;
  for(let i=s.burning.length-1;i>=0;i--){
    const a=s.burning[i],q=a.q;
    a.t+=dt;
    if(a.t<.4)continue;
    s.burning.splice(i,1);
    const nest=G.props.find(o=>o.k==='silkNest'&&o.x===q.px&&o.s==='ok');
    if(nest){
      FX.embers(nest.x,nest.y-15,22,92);lamp(nest.x,nest.y-22,80,'#ff9348',.8);
      smash(nest,Math.sign(q.px-q.x),1.85,{hot:1});
    }
  }
  for(const q of s.webs){
    if(q.ring>0)q.ring=Math.max(0,q.ring-dt);
    if(q.cut||q.empty||!active)continue;
    if(!q.rang&&Math.abs(q.x-P.x)<6&&P.y>q.y-q.high&&P.y<q.y+30){
      if(P.burn>0||northBless()==='fire'){silkEnd(s,q,true);continue;}
      q.rang=true;q.ring=1.35;snd('glint',q.x,.92);snd('crack',q.x,.42);
      s.snare=1.35;s.caught=q;
      FX.ring(q.x,q.y-q.high*.45,31,'#ff9866',.4);
      for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-q.x)<238)f.called?.();
    }
    if(q.rang&&q.ring<.69){
      const p=G.props.find(a=>a.k==='silkNest'&&a.x===q.px&&a.s==='ok');
      q.empty=true;
      if(p){
        p.hatched=true;smash(p,Math.sign(P.x-p.x)||1,1.14);
        const ledge=q.h?LEDGES.find(l=>l.h===q.h&&p.x>=l.x0&&p.x<=l.x1):null;
        for(const d of [-1,1]){
          const u=p.x+d*9;
          const f=sagaCall('spider',u,{ledge,raised:true,aware:true,noLoot:true,hatch:true,hpMax:10,souls:0,r:7,mid:9,speed:91});
          f.title='Паучок';f.set('chase');f.vx=d*87;f.cool=.64;
        }
      }
    }
  }
}
function silkBroodDraw(s,X,Y,w){
  for(const q of s.webs){
    const x=X(q.x);if(x<-100||x>w+100||q.empty)continue;
    const burn=q.cut&&s.burning.find(a=>a.q===q);
    if(q.cut&&!burn)continue;
    // И сигнал, и огонь идут по одной жилке. За огнём остаётся зола,
    // впереди него виден весь участок до яйца с красной сердцевиной.
    const y=rn(q.y)-5,v=rn(q.h?-q.h:ground(q.px))-10;
    const t=burn?burn.t/.4:q.rang?clamp((1.35-q.ring)/.66,0,1):0;
    const u=lerp(q.x,q.px,t),h=lerp(y,v,t),a=X(u),b=Y(h);
    northLine(burn?a:x,burn?b:Y(y),X(q.px),Y(v),burn||q.rang?'#ff8b38':'#a85650');
    if(burn){
      northPixel(a-1,b-1,3,2,'#ffb443');
      fireSm.put(a,b,q.x*.19,.65);addLight(u,h-4,48,'#ff8624',.78,.18);
    }else if(q.rang){
      northPixel(a-1,b-2,4,4,'#ff986b');northPixel(a,b-1,2,2,'#ffeeb9');
    }
    addLight(q.px,v-6,22,'#ff6536',burn||q.rang?.89:.32,.2);
  }
}

/* Одно и то же лицо видно сквозь щель в коконе и у огня. */
const SPINDLES=[
  {x:1010,n:0,home:235,name:'Рагна',id:'silkRagna',role:'Пряха из Жнивья',
    say:'Я изо льна напряла сорок локтей полотна. Дочь всё спрашивала, сколько надо на парус. В Логу у меня пальцы сами ткали саван.',
    teach:'О белой пряже',reply:'У белой нити на каждом узле петля для ноги. Рубить её — только ждать, пока Пряха дотянет до земли новую. Красную руби смело.',
    take:'Взять моток',gift:'oil',hint:'В самом сердце мотка припрятано две склянки смолы. Подожги красную нить, и пламя побежит по ней до кладки.'},
  {x:2356,n:2,home:1640,name:'Гейр',id:'silkGeir',role:'Лесной лекарь',
    say:'Слышал, как под скорлупой кто-то скребётся. Имена трав твердил, чтобы не сойти с ума. На слове «кровохлёбка» я тебя и увидел.',
    teach:'О колыбелях',reply:'Когда красная нить дрогнет, у тебя есть один удар до вылупления. Я с детства не любил яйца всмятку.',
    take:'Выпить отвар',hint:'Земляника, мёд и что-то очень горькое. Яд вышел. Здоровье восстановлено.'},
  {x:3100,n:3,home:3502,name:'Аслауг',id:'silkAslaug',role:'Стрелок с Брода',
    say:'Слышишь, как дерево щёлкает? Лук весь день под дождём лежал. Подержу у огня — и хоть на медведя. Как войдёшь в туман, я тебя прикрою.',
    teach:'О кукольнике',reply:'Мой брат бился с мёртвым воином до зари. Зря. Стой между ним и красным колпаком. Разом руби обе нити.',
    take:'Взять связку горшков',gift:'pot',hint:'В горлышки вставлены фитили. Смола внутри ещё плещется.'}
];
const silkPerson=o=>SPINDLES.find(a=>a.x===o.x);
const silkHome=a=>G.taken['find-web-'+a.n];
function silkBundle(o,X,Y){
  const a=silkPerson(o),t=G.calm?0:G.ft+a.n*.82;
  const x=X(o.x),v=Y(-o.h),j=rn(Math.sin(2.8*t)*2),k=rn(Math.cos(t*2.7));
  const cv=made('bundle-'+a.n,()=>{
    const b=new Buf(37,52),r=SILVERWEB;
    silkHammock(b,18,4,27,45,701);
    b.blit(_heads[a.id],11,6);
    for(let i=0;i<8;i++){
      const u=18-rn(Math.abs(i-2)*1.3);
      b.line(u-9,16+3*i,29,25+2*i,r[i%2?4:6],2);
      b.line(9,24+i*2,28,18+i*3,r[i%3?5:3],1);
    }
    b.path([12,36,19,44,26,34],r[6]);b.path([10,16,15,20,25,19,29,15],r[6],2);
    b.outline(INK);return b.canvas();
  });
  for(const d of [-1,1]){
    const u=Y(silkTie(W.silkRoof,o.x+d*5,WORLD_UP-o.h-46)-WORLD_UP);
    northLine(x+d*5,u,x+j+d*2,v-46+k,'#b3a5a0');
  }
  g.drawImage(cv,x+j-18,v-52+k);
  if(t%3.1<.14)northPixel(x+j,v-38+k,6,2,'#9b795b');
  const g0=rn(Math.max(0,Math.sin(t*3))*3),h=v-52+k;
  northPixel(x+j-g0,h,1+2*g0,1,'#ffecb3');northPixel(x+j,h-g0,1,1+2*g0,'#ffecb3');
  addLight(o.x+j,-o.h-36+k,37,'#ffd57b',.58,.13);
}
function silkRescue(o){
  const a=silkPerson(o),s=northR();
  s.rescues.push({a,h:o.h,t:0});
  for(let i=0;i<32;i++)part(o.x+rnd(-7,7),-o.h-rnd(9,39),rnd(-54,54),rnd(-78,-4),rnd(.38,1.12),pick(SILVERWEB.slice(3)),{g:120});
  snd('rip',o.x);const name=northFires('web')[SPINDLES.indexOf(a)].name;
  if(northPin()?.id==='web'&&northPin().x===o.x)G.taken.routeMark=null;
  northTell(a.name+' уходит к костру «'+name+'». Спасено '+G.taken.silkSaved+' из 3.',5.3);
  return a.name;
}
function silkCamp(s,X,Y,w){
  for(const a of SPINDLES){
    if(!silkHome(a))continue;
    const q=s.rescues.find(r=>r.a===a);
    if(q&&q.t<2.5){
      const t=q.t,k=smooth((t-.72)/1.78),d=a.home>a.x?1:-1;
      const x=a.x+rn(k*d*28),y=-q.h-rn(k*114);
      if(X(x)<-53||X(x)>w+53)continue;
      g.save();g.globalAlpha=clamp(1.13-1.13*k,0,1);
      northLine(X(x),Y(y)-41,X(a.x)+d*30,Y(-q.h)-208,'#d0bfa5');
      if(t<.73)refugeFolk(a.id,x,y,P.x>x?1:-1);
      else refugeFolk(a.id,x,y,d,true);
      g.restore();
    }else if(!G.inBoss&&X(a.home)>-77&&X(a.home)<w+77){
      const d=P.x-a.home,r='face'+a.id;
      if(Math.abs(d)>19||!s[r])s[r]=d<0?-1:1;
      const x=a.home-s[r]*rn(smooth((47-Math.abs(d))/41)*22);
      refugeFolk(a.id,x,ground(x),s[r]);
      if(!G.taken['meet-'+a.id]){
        const u=X(x),v=Y(ground(x))-59+rn(Math.sin(G.ft*3)*2);
        northPixel(u-1,v-4,3,9,'#69401d');northPixel(u-3,v-1,7,3,'#69401d');
        northPixel(u,v-3,1,7,'#f9d880');northPixel(u-2,v,5,1,'#f9d880');
      }
    }
  }
}
function silkTalk(a){
  const t=G.taken,s=northR(),key='bundle-'+a.id;
  t['meet-'+a.id]=1;saveGame();
  const after=G.bossDead;
  const line=after?['Дочь уже на дворе, а я всё слышу стук её босых пяток по мосткам. Спасибо, что вывел нас.','Не так уж плох этот лес. Вчера у пня простая ромашка проклюнулась.','Тетива лопнула после последнего выстрела. Подожду Рагну. У неё руки золотые.'][SPINDLES.indexOf(a)]:a.say;
  const group=[el('h2','',a.name),sagaNode('north-status',a.role+' · '+northFires('web')[SPINDLES.indexOf(a)].name),
    sagaNode('north-talk','«'+line+'»')];
  const actions=el('div','saga-actions');
  if(a.gift?!t[key]:!s.once[key])actions.append(sagaBtn(a.take,()=>{
    if(a.gift){t[key]=1;gain(a.gift,2);}else{s.once[key]=1;healEl(P,'venom');P.hp=P.chip=maxHp();snd('heal');}
    P.inv=.75;saveGame();sagaClose();northTell(a.hint,6.6);
  },'main'));
  group.push(sagaBtn(a.teach,()=>{sagaClose();northTell('«'+a.reply+'»',7.4);}));
  const next=northPrizes('web').find(p=>p.k==='captive'&&!t[p.key]);
  if(next||!t['tale-web'])group.push(sagaBtn(next?'Где остальные?':'Показать колодец',()=>{
    sagaClose();
    if(next){
      northMark('web',next.x,next.h,'Белая люлька');
      northTell('Слышно дыхание. '+a.name+' ставит крестик на карте. Ищи на '+(next.h>80?'верхнем настиле.':'среднем настиле.'));
    }else{
      northMark('web',1912,0,'Нити норн');
      northTell('«Рагна сплела струны. Гейр нашёл согнутый сук. Аслауг сняла тетиву. Сыграй у колодца за нас троих».',6.9);
    }
  }));
  actions.append(sagaBtn('Отойти',sagaClose));group.push(actions);
  sagaOpen('refuge-invite',group,'play');
}
