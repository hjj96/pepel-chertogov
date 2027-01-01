// Настоящие такты игры. У источника должен меняться и номер кадра,
// и рисунок. Двойной вызов step у местного огня тоже ошибка.
const lands=__areas.length?__areas:Object.keys(NORTH_PINS);
const at=Fire.prototype.at,shown=new Set();
Fire.prototype.at=function(...args){
  shown.add(this);
  return at.apply(this,args);
};
const pixels=f=>f.at(.21).getContext('2d').getImageData(0,0,f.w,f.h).data;
for(const id of lands){
  if(['road','forest','tomb','mine','bog','holm','fall'].includes(id))continue;
  await testPlace(id,id==='refuge'?1190:142);
  shown.clear();drawFrame(.016);
  const fires={fireSm,fireMid,fireCold,fireWee,fireTip,fireBig,fireWide};
  if(shown.has(fireWax)||['inn','barrows','throne','delta','forge','isles','storm','ford'].includes(id))fires.fireWax=fireWax;
  if(shown.has(fireVio)||id==='throne')fires.fireVio=fireVio;
  const before=Object.values(fires).map(f=>({n:f.n,t:f.t,p:pixels(f)}));
  testStep(16);
  for(const [i,[name,f]] of Object.entries(fires).entries()){
    const {n,t,p}=before[i];
    if(f.n-n!==16||f.t<=t||!pixels(f).some((v,j)=>p[j]!==v))
      throw Error([id,name,'шаги',f.n-n].join(' / '));
  }
  check('огонь в движении · '+id+' · '+Object.keys(fires).length,true);
}
