// Миска остаётся в леднике. Крышка и поварёнок приземляются по разные
// стороны. Проверяем механику и два возвращения через Рудник.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-burrow']=1;
const T=G.taken,{A,B,C:low}=LARDER,x=NORTH_TALES.burrow[0];
await testPlace('burrow',x+18,'move',-B);G.foes=[];
const put=northPixel,pet=northPet;
let lid,cat,frames=0;
northPixel=function(u,v,w,h,c){
  if(w===30&&c==='#211821')lid=g.getTransform();
  put.apply(this,arguments);
};
northPet=function(u,v,fox,id,s,dir){
  if(id==='burrow')cat={u,y:v,dir};
  pet.apply(this,arguments);
};
function inspect(s,landed){
  const u=96+frames%3,v=97+frames%4;
  g.save();g.resetTransform();g.imageSmoothingEnabled=false;
  cat=lid=null;northStoryDraw(a=>rn(a)-x+u,b=>rn(b)+B+v,196);
  g.restore();frames++;
  if(!lid)throw Error('пропала крышка');
  if(lid.f+15*Math.abs(lid.b)+2*Math.abs(lid.a)>v+.01)throw Error('крышка под плитой '+frames);
  if(!landed)return;
  if(!cat||cat.y!==v||Math.abs(cat.u-u)!==24||cat.dir*(P.x-x-cat.u+u)<0)throw Error('лапы или поворот');
  if(lid.f!==v-2||Math.abs(lid.e-u)<30||Math.abs(lid.a-1)>.0001||
    (cat.u-u)*(lid.e-u)>=0)throw Error('крышка у миски');
}
hereAt(x+18,B);use('крышку');
const first=northR();
for(let j=0;j<170;j++){inspect(first,!first.lid);testStep();}
check('вышел слева, сел на пол',cat.u<96&&readSave(null,ROAM_KEY)?.taken.lidRight);
hereAt(x-24,B);use('Погладить');testStep(56);inspect(first,true);
for(const fed of [false,true]){
  hereAt(SUPPER_PLATE,low);use('ужину');testStep(86);
  hereAt(3031,low);
  if(fed){
    for(const k of Object.keys(LARDER_FARE))T['dish-'+k]=1;
    hereAt(2821,low);use('Испечь');testStep(75);hereAt(3031,low);use('Поделиться');
  }else use('Погладить');
  testStep(162);const old=northR();
  check('под дверцей · '+fed,old.mews!=null&&!!T.dinnerPaw===fed);
  hereAt(86,A);use('разлом');await travelTo('mine2');G.foes=[];
  hereAt(2879,LOWER_PIT.C);use('норы');await travelTo('burrow');G.foes=[];
  const home=northR();hereAt(x,B);
  check('возврат в ледник · '+fed,home!==old&&!home.lid&&home.mews==null&&northTaleDone('burrow')&&!!T.dinnerPaw===fed);
  inspect(home,true);use('Погладить');testStep(42);
  check('крышка осталась справа · '+fed,lid.e>96&&cat.u<96);
  hereAt(larderKittenX(x),B);inspect(home,true);use('Погладить');
}
northPixel=put;northPet=pet;check('приземление и оба возвращения · '+frames,frames===175);
