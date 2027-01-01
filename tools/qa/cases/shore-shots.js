G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const views={
  delta:[[183,103],[424,95],[689,49],[947,36,909,18],[1211,49,1094,18],[1223,50,1233,18],[1395,34,1324,18],[1640,36,1530],[1870,24,1765,24],[2098,22,2011,16],[2311,53,2216,52],[2548,54,2570],[2778,45],[3066,39],[3316,29],[3501,35],[3503,101]],
  holm2:[[172,31],[375,32],[532,47,421],[545,47,527],[743,51,632],[948,58,867],[1110,49],[1377,51,1251],[1381,52,1399],[1592,43],[1809,47],[2019,43]]
};
for(const [id,list] of Object.entries(views)){
 if(__areas.length&&!__areas.includes(id))continue;
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 for(const [x,h,p=x-91,k] of list){
   hereAt(p,k);testStep(29);
   G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
   G.cam.x=camAt(x);G.cam.h=h;
   G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];northR().legendT=0;
   drawFrame(.03);testShot(id+'-'+x);console.log(id,x,V.s,V.ex,V.gy+V.eh);
   G.mode='play';
 }
}
// Проверяем края домов в движении, с открытыми ставнями и после обвала.
for(const id of __areas.length?__areas:Object.keys(views)){
 await testPlace(id,140);G.foes=[];G.calm=false;
 function walk(x,h,at,ticks,eye){
   hereAt(x,h);
   I.kr=true;
   for(let i=0;i<ticks;i++){
     testStep();
     if(i%8===0)drawFrame(.016);
   }
   I.kr=false;
   G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
   G.cam.x=camAt(at);G.cam.h=eye;
   G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];northR().legendT=0;
   testShot(id+'-'+at);
   console.log(id,at,Math.round(P.x),Math.round(P.y));
   G.mode='play';
 }
 if(id==='delta'){
   walk(1103,18,1195,49,44);
   walk(1286,18,1374,56,19);
   walk(1565,24,1645,61,23);
   hereAt(1764,24);use("лодочку");testStep(249);
   walk(1834,20,1920,55,22);
   walk(3412,14,3492,38,27);
 }else{
   walk(457,8,537,49,48);
   walk(665,104,782,50,54);
   hereAt(804,116);testStep(159);hereAt(966,99);testStep(113);
   walk(682,8,839,47,38);
   walk(1319,2,1401,54,48);
   hereAt(1427,87);use("рынду");
   walk(1382,87,1406,23,61);
   walk(1767,10,1880,46,54);
   hereAt(SALT_PIN);use("снасть");
   walk(1983,10,1899,34,54);
 }
}
