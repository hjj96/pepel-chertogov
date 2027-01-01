// Балки, растяжки и подвесы Волчьего часа. Проверяем основу до
// запекания тени, чтобы тень не скрывала щелей под тонкими деталями.
const weave=wildSilk,poleArt=skullPole,poles=[];
let pins=0;
wildSilk=function(b,y){
  for(const [,,list] of WILD_NETS)for(const [x,h] of list){
    if(!(b.get(x,y-h)>>>24))throw Error('нить в воздухе · '+[x,h]);
    pins++;
  }
  weave(b,y);
};
skullPole=function(b,x,y,h){
  poles.push([x,y-h]);return poleArt.apply(this,arguments);
};
await testPlace("wild",188);G.foes=[];
const s=northR(),back=W.back.getContext('2d');s.once.ash=1;s.once.wolf=1;
check('крепления у стволов и коряг',pins===26);
// Поперечины сигнальной нити не заканчиваются в воздухе при качании.
const thread=s.webs[0],wire=northLine;
try{
  const ties=[],pins=new Set();
  northLine=(x,y,u,v,c)=>{
    for(const key of [x+','+y,u+','+v])c==='#7c7774'?ties.push(key):pins.add(key);
  };
  for(let i=0;i<24;i++){
    ties.length=0;pins.clear();
    northWeave(x=>x-thread.x+60,y=>y-thread.y,120);
    if(!ties.length||ties.some(key=>!pins.has(key)))throw Error('свободная нить · '+i);
    testStep(5);
  }
}finally{northLine=wire;}
for(const [x,y] of poles)for(const i of [-7,-4,5,8]){
  const t=back.getImageData(x+i,y+9,1,16).data;
  for(let j=1;j<=7;j++)if(!t[j*4+3])throw Error('обрыв ремешка · '+[x,i,j]);
}
check('пять охотничьих столбов',poles.length===5);
const decks=G.props.filter(p=>p.k==='deck');
for(const p of decks){
  const l=ledge(p.id),a=p.ax+l.x0-rn(p.x),width=l.x1-l.x0,z=a+width,top=p.ay-l.h-rn(p.y);
  const b=p.raw;
  for(const u of [a+5,z-5]){
    const v=p.ay+rn(ground(l.x0+u-a))-rn(p.y);
    for(let i=top-22;i<=v;i++)if(!b.get(u,i))throw Error('стойка · '+[p.id,u,i]);
  }
  if(width>=168){
    const deck=clamp(rn(width*.23),42,76);
    for(let i=z-deck;i<=z-5;i++)if(!b.get(i,top-16))throw Error('поручень · '+[p.id,i]);
    for(let i=a+deck+7;i<z-deck;i+=14){
      const k=(i-a-deck)/(width-2*deck);
      for(let j=3;j<=5+rn(20*k*(1-k));j++)if(!b.get(i,top+j))throw Error('связь троса · '+[p.id,i,j]);
    }
  }
  const ladder=LADDERS.find(o=>o.deck===p.id);
  if(ladder){
    for(const d of [-6,-5,5,6]){
      const x=a+ladder.x-l.x0+d;
      for(let j=2;j<ladder.h1-ladder.h0;j++)if(!b.get(x,top+j))throw Error('ступени · '+[p.id,x,j]);
    }
    hereAt(ladder.x,ladder.h0);use('подняться');
    testStep(23);stillShot('fire-perch-'+p.id);
    check(p.id,waitFor(()=>P.state==='move')&&rn(-P.y)===l.h);
  }
}
check('семь разрушаемых помостов',decks.length===7);
hereAt(2141);stillShot('fire-perch-home');
check('свет рамы',lights.some(l=>l.x===2141&&l.y===ground(2141)-27&&l.color==='#ffc069'));
const rack=G.props.find(p=>p.k==='rack'&&p.x===3382),draw=g.drawImage,px=northPixel;
let face,water;
g.drawImage=function(c){if(c===rack.cv)face=true;return draw.apply(this,arguments);};
northPixel=function(u,v,w,h,c){
  if(c==='#73bcdb'){
    const x=u+8+Math.floor(PX(V.ex)+1e-6),y=v-V.gy-Math.ceil(PX(V.eh)-1e-6);
    if(!face||Math.abs(x-rack.x)>2||y!==ground(3382)-55)throw Error('скрытая бадья');
    water=true;
  }
  return px.apply(this,arguments);
};
hereAt(3344);
for(let i=0;i<5;i++){
  testStep(7);face=water=false;G.cam.x=3382+(i%2?54.33:-53.67);
  stillShot('fire-perch-bucket-'+i);check('вода над стойкой · '+i,water);
}
press('light');testStep(36);water=false;stillShot('fire-perch-cut');
check('после удара',!water&&s.tub&&s.ash>0&&G.taken.hornShown);
