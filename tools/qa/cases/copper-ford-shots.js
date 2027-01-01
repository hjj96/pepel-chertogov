G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const views={
 ring:[[185,34,96],[345,31,76],[605,34,120],[880,30,138],[564,-90,7],[831,-90,165],[1026,-81,71],[335,25,85],[884,25,166]],
 ford:[[184,34,-39],[289,31,115],[480,25,56],[752,32,120],[946,24,71],[1291,30,107]]
};
for(const [id,list] of Object.entries(views)){
 if(__areas.length&&!__areas.includes(id))continue;
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 for(const [x,h,dx] of list){
  if(id==='ford'&&x===1291){G.won.ford=G.bossDead=true;G.passK=0;}
  hereAt(x-dx,h<0?-COPPER.depth:undefined);
  if(id==='ring'&&(x===335||x===884)){northR().cup.open=[.82,.82];northR().cup.shut=1;}
  G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
  G.cam.x=camAt(x);G.cam.h=h;G.banner=G.tip=G.lesson=G.hint=null;G.cards=[]; if(LAND.runtime) LAND.runtime.legendT=0;
  drawFrame(.03);testShot(id+'-'+x);console.log(id,x,V.s,V.ex,V.gy+V.eh);
  G.mode='play';
 }
}
