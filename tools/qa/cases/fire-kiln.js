await testPlace('forge',123);
G.foes=[];G.calm=false;
const s=northR(),put=Fire.prototype.put,flames=[];
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6),slot:this.at(o,k)
  });
  return put.call(this,u,v,o,k);
};
function view(x,h,i,name,w=134,z=142){
  P.x=clamp(x+(x>LEVEL_W-180?-89:89),17,LEVEL_W-17);P.y=ground(P.x);
  G.cam.x=camAt(x)+(i%2?.33:-.667);G.cam.h=h-41+(i%2?.67:-.333);
  G.ft+=.31;G.t+=.31;stepFires(.31);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
  flames.length=0;drawFrame(.016);
  const out=document.createElement('canvas'),q=V.q;
  out.width=w*q;out.height=z*q;
  out.getContext('2d').drawImage(cv,rn(q*(x-V.ex-w/2)),rn(q*(V.gy+V.eh-h-z/2)),w*q,z*q,0,0,w*q,z*q);
  __save(out,'fire-kiln-'+name+'-'+x+'-'+String(i).padStart(2,'0'));
}
const lamps=W.north.lanterns,slots=new Set();
check('восемь подвесов Кузни',lamps.length===8);
for(const {x,y} of lamps)for(let i=0;i<2;i++){
  const n=fireWax.n;testStep(13);
  view(x,4-y,i,'lamp');
  const v=flames.filter(q=>q.x===x&&q.y===y);
  const a=lights.filter(q=>q.x===x&&q.y===y-4&&q.color==='#ffb449');
  check('пламя в плафоне · '+x,v.length===1&&a.length===1&&fireWax.n===n+13);
  slots.add(v[0].slot);
}
check('независимое мерцание',slots.size===7);
