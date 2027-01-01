// Свет при переходе из освещённого зала в незнакомый, в обе стороны.
// Открывается настоящий люк, считывается яркость наплечника и шлема в готовом кадре.
const ids=__areas.length?__areas:['bone','prison','burrow','mine2','shipcrypt','undercroft'];
const shade=shadeRooms;
let rides=0,frames=0,passing=0,dark=0,lit=0;
shadeRooms=function(){
  const before=lights.map(l=>[l,l.a,l.glow,roomAt(l.x,-l.y)]);
  shade.apply(this,arguments);
  let found=0;
  for(const [l,a,glow,r] of before){
    const hero=l.x===P.x&&l.y===P.y-22&&l.color==='#c9c4b0'&&!glow;
    const k=!r||r===ROOM?1:r.k??1;
    if(hero){
      found++;
      if(k<.1)passing++;
      if(l.a!==a||a<.29)throw Error('погас у люка '+LAND.id+' '+rn(P.x)+','+rn(-P.y));
    }else{
      if(l.a!==a*k||(glow&&l.glow!==glow*k))throw Error('утечка света '+LAND.id+' '+rn(l.x)+','+rn(-l.y));
      if(k<.05&&a>0)dark++;
      if(k>.95&&a>0)lit++;
    }
  }
  if(found!==1)throw Error('нет света на груди '+LAND.id);
  frames++;
};
function hide(x,h){
  const r=roomAt(x,h+16);
  if(r){delete G.taken['r.'+r.id];r.k=0;}
}
function ride(l,up){
  use(up?'Подняться':'Спуститься');
  let low=255,n=0,shot=false;
  for(let i=0;i<380&&P.state==='ladder';i++){
    const d=P.y+l.h1;
    if((d>=17&&d<38)||(!up&&-P.y-l.h0<38&&!(i%5))){
      drawFrame(1/60);
      const q=V.q,x=rn((P.x-V.ex)*q),y=rn((V.gy+V.eh+P.y)*q);
      const p=g.getImageData(x-10*q,y-49*q,20*q,30*q).data;
      let v=0;
      for(let j=0;j<p.length;j+=4)v=Math.max(v,p[j]*.30+p[j+1]*.59+p[j+2]*.11);
      low=Math.min(low,v);n++;
      if(__details&&!shot&&d>=25&&d<29){
        __save(cv,'cross-'+LAND.id+'-'+l.x+'-'+(up?'up':'down'));
        shot=true;
      }
    }
    testStep();
  }
  const done=waitFor(()=>P.state==='move',80);
  check((up?'верх ':'низ ')+l.x+' · '+rn(low),n>5&&low>=29&&done&&Math.abs(-P.y-(up?l.h1:l.h0))<3);
  rides++;
}
for(const id of ids){
  if(id==='bone')G.taken.sunkenBell=1;
  await testPlace(id,northFires(id)[0].x);G.foes=[];
  for(const l of [...LADDERS]){
    if(l.h1-l.h0<140)continue;
    const shaft=LAND.cuts.find(c=>c[0]<=l.x&&c[1]>=l.x&&c[3]===l.h1);
    const link=shaft&&cutEnds(shaft);
    check('проём между ярусами '+l.x,link?.up&&link.a===roomAt(l.x,l.h0+16)&&link.b===roomAt(l.x,l.h1+16));
    hide(l.x,l.h1);
    hereAt(l.x,l.h0);testStep(56);
    ride(l,true);
    hide(l.x,l.h0);testStep(43);
    ride(l,false);
  }
}
console.log({rides,frames,passing,lit,dark});
check('пройден неосвещённый порог',rides&&passing&&lit&&dark);
