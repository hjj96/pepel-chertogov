// FRAMES=1 WIDTH=1332 HEIGHT=840 node tools/qa/engine.cjs sky-works-shots.js
// DETAILS=1 — по четыре фазы движения у тросов, часов и колоколов.
G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const views={
 isles:[[176,200],[412,405],[706,616],[1056,886],[1330,1290],[1570,1421],[1687,1593,294],[1800,1783],[2024,1850],[2230,2100],[2430,2314],[2622,2575],[2850,2890]],
 storm:[[173,300],[440,356],[724,706],[1040,984],[1288,1203,98],[1532,1481],[1670,1748],[1860,1810],[2014,1939],[2210,2294],[2420,2314],[2570,2479],[3014,2967]],
 twins:[[231,287],[387,303],[595,695],[898,789],[1173,1034]],
 pass:[[247,334],[598,456],[935,895],[1400,1375],[1820,1718],[2068,1990],[2424,2314],[2674,2553],[3153,3241],[3560,3449],[3850,3760],[4284,4220],[4700,4660],[4951,4810],[5220,5120],[5650,5582],[5855,5730],[6210,6090],[6558,6451],[6800,6760]]
};
for(const [id,list] of Object.entries(views)){
 if(__areas.length&&!__areas.includes(id))continue;
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 if(id==='storm')G.taken.stormVoice=0;
 for(const [x,p,h] of list){
  if(__details&&![176,1056,1687,2024,173,1040,1288,231,898,3560].includes(x))continue;
  if(id==='twins'&&x>=595||id==='storm'&&x===3014||id==='pass'&&x>6230){
   G.bossDead=G.won[id]=true;G.passK=0;
  }
  hereAt(p,h);testStep(10);
  if(id==='isles'&&x===1687)G.taken.stormVoice=1;
  if(id==='isles')northR().eastT=northR().westT=2.36;
  const state=northR();
  if(__details){
   G.calm=false;
   if(id==='twins')state.hoods=[{t:G.t,dir:1},{t:G.t,dir:-1}];
   if(id==='pass'){state.bell=1;state.bellAt=G.ft;}
  }
  for(let i=0;i<(__details?4:1);i++){
   if(__details){
    testStep(8);
    if(id==='twins')state.track=state.wheel=i/4;
    if(id==='storm')state.wheelAngle=.33*i;
   }
   G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
   G.cam.x=camAt(x);G.cam.h=h??heightAt(x);G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];
   if(LAND.runtime)LAND.runtime.legendT=0;
   drawFrame(.03);testShot(id+'-'+x+(__details?'-'+i:''));
   G.mode='play';
  }
 }
}
