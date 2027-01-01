// FRAMES=1 WIDTH=1332 HEIGHT=840 node run.cjs landing-shots
// Камера и герой задаются отдельно. Свет успевает установиться до снимка.
G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const names={
 undercroft:[[241,430],[499,430],[754,430],[994,430],[1276,430,10,49],[1491,430,0,50],[230,220,0,0],[437,220],[765,220],[1025,220],[1328,220],[1500,220],[213,10,0,22],[554,10],[783,10],[1084,10],[1290,10,0,34],[1493,10]],
 shipcrypt:[[218,285],[486,285],[685,285],[1015,285],[1406,285],[1828,285],[2071,285],[2214,285,0,29],[209,16],[462,16,0,57],[673,16],[1075,16,24],[1378,16,44],[1548,16,46,158],[1699,16,40],[1931,16],[2142,16]]
};
for(const id of __areas.length?__areas:Object.keys(names)){
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 for(const [x,h,k=0,dx=109] of names[id]){
   hereAt(Math.max(28,x-dx),h);air=roomAir(6);updRooms(.45);
   G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
   G.cam.x=camAt(x);G.cam.h=h+k;
   G.banner=G.tip=G.lesson=G.hint=null;G.cards=[];
   if(LAND.runtime)LAND.runtime.legendT=0;
   drawFrame(.03);testShot(id+'-'+x);G.mode='play';
 }
}
