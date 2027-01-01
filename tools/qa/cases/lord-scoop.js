/* Ловим центр чаши на готовой модели, пока ноги героя на черпаке. */
G.taken.jump=G.taken.parry=1;
await testPlace("burrow",3141,"move",-LARDER.C);
const s=northR(),f=G.foes.find(v=>v.saga==="cook");
use('туман');check('Вошли на кухню',waitFor(()=>G.inBoss&&f.state==='move',350));
G.taken.plumSupper=1;G.foes=[f];G.god=false;
const paint=Actor.prototype.paint;
let bowl;
Actor.prototype.paint=function(...args){
  const res=paint.apply(this,args);
  if(this.L?.weapon==='sgLadle'){
    bowl=[this.hand[0]+PX(-this.rx)+49*Math.cos(this.wa),this.hand[1]+PX(-this.ry)+49*Math.sin(this.wa)];
  }
  return res;
};
for(const [id,x,d,dist] of [['west',ARENA.x0+32,-1,22],['east',ARENA.x1-69,1,55],['long',3380,1,98],['near',3352,-1,67]]){
  f.begin('recover',12);hereAt(x+d*dist,LARDER.C);
  Object.assign(f,{x,y:-LARDER.C,face:d,action:'cast',unblock:true,scooped:false,targetX:P.x});
  f.begin('wind',1.03);P.hp=P.chip=maxHp();P.inv=0;P.face=-d;
  check('Захват '+id,waitFor(()=>s.dunk,97));
  let stepMax=0,previous=G.cam.h;
  for(const [i,t] of [0,.064,.14,.23].entries()){
    waitFor(()=>{
      stepMax=Math.max(stepMax,Math.abs(G.cam.h-previous));previous=G.cam.h;
      return s.dunk.t>=t;
    },20);
    bowl=null;testShot('scoop-'+id+'-'+i);
    if(i===3){
      check('Камера поднимается плавно '+id,stepMax<8);
      if(V.gy>=112)check('Рыцарь ниже шкалы здоровья '+id,P.y+V.gy+V.eh>HS.low+40);
      break;
    }
    check('Чаша касается рыцаря '+id+' / '+i,bowl&&
      Math.abs((P.x-f.x)*d-bowl[0])<4&&Math.abs(Math.min(P.y-f.y+6,-13)-bowl[1])<4);
  }
  testStep(111);
}
Actor.prototype.paint=paint;
