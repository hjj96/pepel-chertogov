G.roam=true;G.taken.jump=G.taken.parry=G.taken.art=1;G.fires.fill(true);
const names={
 forge:[[1107,0,40],[1570,112,11,45],[1582,0,36]],
 throne:[[226,0,7],[530,0,4],[1194,-144,3],[1490,0,14],[1920,0,3],[412,0,356],[2678,0,3]],
 mine2:[[225,715],[711,715],[1340,715,103],[1910,715,103],[2386,715],[2746,715],[324,405],[973,405,-23],[1548,440,-44],[2600,405],[301,40],[745,40],[1341,40,26],[1961,40,14],[2641,40]],
 bone:[[614,526,17],[1030,526],[1460,526,16],[1930,526],[1079,274,27],[750,22,17],[1260,22,15],[1666,22]],
 prison:[[234,808],[628,808],[1130,808],[464,544],[957,544],[1596,544],[681,282],[1123,282],[1643,282],[656,18],[1154,18],[1691,18],[2220,18,22]],
 burrow:[[643,626,16],[1128,626,17],[1664,626,14],[2155,626],[751,320],[1148,320],[1269,320],[1755,320,18],[2061,320,17],[2389,320],[643,18],[1154,18],[1741,18],[2307,18],[2846,18],[3404,18,30]]
};
for(const id of __areas.length?__areas:Object.keys(names)){
 G.taken['guide-'+id]=1;await testPlace(id,140);G.foes=[];G.calm=true;
 console.log(id,LEVEL_W,V.s,W.back?.width,W.back?.height,typeof WORLD_UP!=='undefined'?WORLD_UP:0);
 for(const [x,h,k=0,dx=109] of names[id]){
 hereAt(Math.max(28,x-dx),h);G.mode='load';G.shake=G.zoom=G.kx=G.ky=0;
 G.cam.x=camAt(x);G.cam.h=h+k;G.banner=G.tip=G.lesson=G.hint=null;G.cards=[]; if(LAND.runtime) LAND.runtime.legendT=0;
 drawFrame(.03);testShot(id+'-'+x);G.mode='play';
 }
}
