// Камера у каменного берега, над двумя расщелинами и на облачном поле.
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.roam=true;G.fires.fill(true);
await testPlace("storm",126);
const s=northR(),q=W.north.horizon;
const data=(a,y=0,h=a.height)=>a.getContext('2d').getImageData(0,y,a.width,h).data;
for(const h of [61,332,721]){
  const ext=q.top.rim(h),a=data(ext,ext.height-1,1),b=data(q.top,0,1);
  let sum=0;
  for(let i=0;i<b.length;i+=4){
    for(let j=0;j<3;j++)sum+=Math.abs(a[i+j]-b[i+j]);
  }
  check('небо цельное '+h,ext.height>=h&&ext.width===q.top.width&&sum/3/q.top.width<4);
}
for(const name of ["bank","low","lip","nest"]){
  const k=q[name],d=data(k,k.height-1,1);
  // Заливка пропасти приглушена вместе с небом, поэтому сверяем с тем цветом, каким её кладут.
  const ink=[...murkInk('north.horizon.top','#101929').match(/\d+/g).map(Number),255];
  check(name+" совпадает с цветом пропасти",d.every((v,i)=>Math.abs(v-ink[i%4])<=3));
}
const bg=data(q.front),fg=data(W.back);
function has(a,x,y){return a[4*(x+y*(a===bg?q.front.width:W.back.width))+3]>70;}
// Горизонтальные срезы под домами и кронами не прерываются.
for(const [x,y] of [[153,216],[301,190],[745,199],[998,213],[1471,237],[1544,197]]){
  check("каменная полка под елями "+x,Array.from({length:65},(_,i)=>has(bg,x-32+i,y+18)).every(Boolean));
}
check("четыре дома на одном берегу",q.windows.length===4&&q.windows.every(([x])=>has(bg,x,194)&&has(bg,x,201)));
const put=northPixel;
for(let i=0;i<=4;i++){
  const lamps=new Set();
  northPixel=function(x,y,w,h,c){if(c==='#c7af78')lamps.add(x);put(x,y,w,h,c);};
  squallWindows(q,s,-465,0,300,0);
  northPixel=put;
  check('ответ мачт '+i,lamps.size===i*2);
  if(i<4)G.taken[i===1?'tale-storm':'wire'+i]=1;
}
check('семь птиц',RAVENS.length===7);
for(const r of RAVENS){
  const y=WORLD_UP+r.y0;
  check('насест '+r.x0,(has(fg,r.x0,y)||has(fg,r.x0,y+1))&&!has(fg,r.x0,y-3));
}
G.foes=[];G.bossDead=true;G.god=true;
for(const x of [115,763,907,1270,1846,2320,2590,2695,2890,3100,3318]){
  const h=x===1270?STORM.loft:heightAt(x);
  P.x=x;P.y=-h;P.air=false;pSet('move');G.cam.x=camAt(x);G.cam.h=h;
  G.tip=G.banner=G.hint=null;G.cards=[];s.legendT=0;
  G.prompt=null;stillShot('high-storm-'+x);
}
