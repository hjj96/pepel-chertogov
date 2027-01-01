// FRAMES=1 WIDTH=1332 HEIGHT=840 node tools/qa/engine.cjs deep-workshops.js
// Те же ракурсы для сравнения с предыдущей сборкой через GAME_DIR.
G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const views={
 mine2:[[1384,715,29],[1640,715,21,89],[1638,715,21,89],[1886,715,30,118],[1491,715,70,100]],
 bone:[[1976,526,15,114],[1753,274,13,121],[1663,22,18,119],[1243,22,18,148],[208,526,12,100]],
 prison:[[473,544,13,119],[258,18,18,143],[1212,18,14,146],[1584,808,25,128],[1644,282,19,104]],
 burrow:[[2498,18,18,135],[2142,18,22,-124],[2305,18,18,75],[2316,626,10,89],[2350,320,18,91]]
};
for(const [id,list] of Object.entries(views)){
 if(__areas.length&&!__areas.includes(id))continue;
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 for(const [x,h,k,dx=109] of list){
  hereAt(x-dx,h);air=roomAir(6);updRooms(.45);
  if(id==='mine2'&&x===1638){
   const s=northR();
   for(const q of s.glass)q.state=q.dir=Number(q.i===2);
   pitLightPath(s);check('луч проходит в горн',s.receiver==='furnace');
  }
  G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
  G.cam.x=camAt(x);G.cam.h=h+k;G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];northR().legendT=0;
  if(id==='burrow')northR().said=null;
  drawFrame(.03);testShot(id+'-'+x);console.log(id,x,V.s,V.ex,V.gy+V.eh);
  G.mode='play';
 }
}
