/* Выбираем острие с нарисованной дуги после её поворота в глубину.
   На полном натяжении проверяем путь от пальцев через лук к снаряду. */
const prev={...V},m=LOOK.sgSkadi.mesh,over=m.over,strand=volStrand;
let tip,low,hand,palm,shaft,volley;
m.over=function(c){
  const {R,X,Y}=c;
  if(Y<30)return over(c);
  const local=([x,y])=>[x-X,y-Y];
  hand=local(R.H1);palm=local(R.H2);
  shaft=R.wa;volley=c.p.volley;
  const ends=[];
  low=-Infinity;
  volStrand=function(a,b,r,s){
    ends.push(local(b));
    low=Math.max(low,a[1]+r-Y,b[1]+s-Y);
    return strand.apply(this,arguments);
  };
  try{over(c);}finally{volStrand=strand;}
  tip=c.b.sgClaw;
  if(!ends.some(([x,y])=>Math.hypot(x-tip[0],y-tip[1])<.01))throw Error('Блик вне дуги лука');
};
const sheet=document.createElement('canvas'),w=126,h=102;
sheet.width=w*9;sheet.height=h*5;
const g2=sheet.getContext('2d');
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const [row,action] of ['shot','cast','swing','rush','leap'].entries()){
  const face=row%2?-1:1;
  const f={x:665,y:ground(665),face,saga:'skadi',action,phase:2,eyes:[],ox:0,oy:0,fade:1};
  Object.assign(V,{w:228,ex:f.x-114,gy:128-f.y,eh:0,fx:0,fy:0,q:1});
  let throughIce=0,gap=0,aimError=0;
  for(let i=0;i<41;i++){
    f.aim=action==='cast'?-1.08:(i-20)*.066;
    const ranged=action==='shot'||action==='cast';
    f.state=action==='shot'||i<20?'wind':'attack';
    f.anim=action==='shot'?.96:i<20?i/20:i===26?.295:(i-20)/20;
    f.warning=f.state==='wind'?{t:.12}:null;
    G.ft+=.03;G.t+=.03;
    g.fillStyle=(i+row)%2?'#505867':'#474c5a';g.fillRect(0,0,V.w,150);
    sagaLordArt(f);
    if(ranged&&f.state==='wind'&&f.anim>.9){
      const {aim}=f;
      const [x,y]=huntTip(f);
      aimError=Math.max(aimError,Math.hypot(palm[0]-24*Math.cos(aim),palm[1]+35-24*Math.sin(aim)),
        Math.hypot(hand[0],hand[1]+35),Math.hypot(x-f.warning.x,y-f.warning.y));
    }else if(!ranged){
      if(i===26)check('Удар концом лука · '+action,
        Math.abs(tip[0]-NORTH_DUELS.skadi[3]-(action==='leap'?16:0))<1&&tip[1]>-26&&tip[1]<-6);
      if(f.warning)gap=Math.max(gap,Math.hypot((f.warning.x-f.x)*face-tip[0],f.warning.y-f.y-tip[1]));
    }
    if(i%5===0)g2.drawImage(cv,face===1?70:32,35,w,h,i/5*w,row*h,w,h);
    throughIce=Math.max(throughIce,low);
  }
  if(row<2)check('Ось стрелы проходит через обе кисти · '+action,aimError<.72);
  else check('Блик на острие лука · '+action,gap<.72);
  check('Лук над настом · '+action,throughIce<.51);
}
/* Охотница переводит лук с земли на прыгающего игрока и обратно
   до захвата направления. Замеряем промежуточные кадры натяжения. */
for(const action of ['shot','cast']){
  const f={x:665,y:ground(665),face:1,saga:'skadi',action,phase:2,beat:3,targetX:803,
    state:'wind',eyes:[],ox:0,oy:0,fade:1,pair:true};
  let gap=0;
  for(let i=0;i<24;i++){
    f.anim=.42+i*.021;
    f.aim=action==='cast'?-1.08:Math.cos(i*.38)*1.31;
    G.ft+=.018;G.t+=.018;
    sagaLordArt(f);
    gap=Math.max(gap,Math.abs((palm[1]-hand[1])*Math.cos(shaft)-(palm[0]-hand[0])*Math.sin(shaft)));
  }
  check('Древко на рукояти во время натяжения · '+action,gap<.15);
  check('Знаки залпа · '+action,volley===(action==='cast'?5:2));
  f.phase=1;f.pair=false;G.ft+=.018;sagaLordArt(f);
  check('Стрелы первой фазы · '+action,volley===(action==='cast'?4:1));
}
__save(sheet,'lord-longbow');
g.restore();Object.assign(V,prev);m.over=over;
