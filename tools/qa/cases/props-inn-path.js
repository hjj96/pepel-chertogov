// Из tools/qa запустить FRAMES=1 node run.cjs props-inn-path fire-inn inn
const shields=[],paint=hallShield;
hallShield=function(b,x,y,r){
  if(b.w===LEVEL_W&&x>3500&&x<4900)shields.push({x,y:y+1-WORLD_UP,r:r+1});
  return paint.apply(this,arguments);
};
try{await testPlace('inn',340);}finally{hallShield=paint;}
G.foes=[];
const front=W.front.getContext('2d'),back=W.back.getContext('2d');
const lamps=W.north.live.filter(q=>q.kind==='lamp'&&Math.abs(q.x-525)<40);
for(const q of lamps){
  const pin=back.getImageData(q.x-1,WORLD_UP+q.y-11,3,1).data;
  if(pin[4]-Math.max(pin[0],pin[8])<65)throw Error('Не видна заклёпка · '+q.x);
  const glass=back.getImageData(q.x-3,WORLD_UP+q.y-3,7,8).data;
  for(let i=0;i<glass.length;i+=4)if(glass[i]<210||glass[i+1]<130)
    throw Error('Притолока закрыла стекло · '+[q.x,i/4]);
}
check('два целых стекла по сторонам двери',lamps.length===2&&lamps[0].x<525&&lamps[1].x>525);
check('щиты на месте',shields.length>=5);
function road(x,r){
  const y=FRONT_UP+rn(ground(x)),w=2*r,data=front.getImageData(x-r,y-12,w,13).data;
  for(let i=0;i<w*13;i++)if(!!data[i*4+3]!==(i>=w*12))
    throw Error('Трава или щель на тропе · '+[x,i%w-r,Math.floor(i/w)-12]);
  if(TUFTS[1].some(t=>Math.abs(t.x-x)<r+5)||BUSHES.some(t=>Math.abs(t.x-x)<r+t.w/2))
    throw Error('Заросли · '+x);
}
function clear(x,y,w,h){
  for(const s of shields){
    const dx=Math.max(0,Math.abs(s.x-x)-w/2),dy=Math.max(0,s.y-y,y-h-s.y);
    if(Math.hypot(dx,dy)<s.r)throw Error('Щит за вещью · '+[x,s.x]);
  }
}
for(const p of G.props)if(!p.K.deck)clear(p.x,p.y,p.w,p.h);
for(const q of W.north.sites.filter(q=>q.kind==='gate')){
  check('створки свободны · '+q.x,!G.props.some(p=>!p.K.deck&&Math.abs(q.x-p.x)-p.w/2<32));
}
for(const c of G.chests){road(c.x,16);clear(c.x,ground(c.x),32,29);}
for(const q of northPrizes('inn')){road(q.x,10);clear(q.x,ground(q.x),20,25);}
road(INN_SWORD,8);
check('вещи на камне и под настилами',G.chests.length===5&&northPrizes('inn').length===3);
function view(x,tag){
  G.cam.x=x+.33;G.cam.h=heightAt(x)+.67;
  G.prompt=null;
  stillShot('props-inn-'+tag+x);
}
for(const x of [525,3594,4348,4804,5850,6550])view(x,'day');
const raised=G.chests.filter(c=>c.h);
for(const p of G.props.filter(p=>p.K.deck))smash(p,1,1.3);
testStep(130);
check('оба сундука на земле',raised.length===2&&raised.every(c=>yOf(c)===ground(c.x)));
for(const c of raised){
  view(c.x,'drop');hereAt(c.x);
  check('можно открыть · '+c.x,G.prompt?.s==='Открыть сундук');
}
