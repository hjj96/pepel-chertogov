// FRAMES=1 WIDTH=1332 HEIGHT=840 node tools/qa/engine.cjs deep-vaults.js
G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const views={
 mine2:[[715,200,437,674,901,1150,1390,1640,1907,2150,2400,2656,2810],[405,202,444,699,966,1223,1480,1734,1993,2249,2504,2757],[299,575,847,1119,1391,1663,1935,2207],[40,201,469,737,1005,1273,1541,1809,2077,2345,2613,2800]],
 bone:[[526,200,450,700,951,1204,1458,1716,1976,2081],[274,202,452,703,954,1205,1456,1707,1958,2071],[22,204,454,705,956,1207,1460,1709,1960,2074]],
 prison:[[808,200,449,698,947,1196,1445,1694],[544,201,451,701,951,1201,1451,1701],[282,202,452,702,952,1202,1452,1702],[18,203,453,703,953,1203,1453,1703,1953,2203,2453]],
 burrow:[[626,203,453,703,953,1203,1453,1703,1953,2203,2360],[320,205,455,705,955,1205,1455,1705,1955,2205,2455,2620],[18,207,457,707,957,1207,1457,1707,1957,2207,2457,2707,2957,3207,3457,3657]]
};
for(const [id,list] of Object.entries(views)){
 if(__areas.length&&!__areas.includes(id))continue;
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 for(const [h,...xs] of list)for(const x of xs){
  const room=ROOMS.find(r=>x>=r.x0&&x<r.x1&&h>=r.bot&&h<r.top);
  hereAt(Math.max((room?.x0??36)+12,x-114),h);air=roomAir(6);updRooms(.45);
  G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
  G.cam.x=camAt(x);G.cam.h=h+22;G.banner=G.tip=G.lesson=G.hint=null;G.cards=[]; northR().legendT=0;
  if(id==='burrow')northR().said=null;
  drawFrame(.03);testShot(id+'-'+x);console.log(id,x,V.s,V.ex,V.gy+V.eh);
  G.mode='play';
 }
}
