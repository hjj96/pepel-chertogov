// Ранвейг держит огарок на латунной тарелке и в Подклети, и дома.
// Записываем реальные координаты тёмного фитиля и сравниваем с огнём.
const wicks=[],flames=[],fill=g.fillRect,put=Fire.prototype.put;
g.fillRect=function(u,v,w,h){
  if(w===1&&h===2&&this.fillStyle==='#38241a')wicks.push({u,v});
  return fill.call(this,u,v,w,h);
};
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax)flames.push({u,v,cv:this.at(o,k)});
  return put.call(this,u,v,o,k);
};
for(const [id,x,h] of [['undercroft',1503,10],['refuge',1039,0]]){
  G.taken['house-ranveig']=Number(id==='refuge');
  await testPlace(id,x);G.foes=[];G.calm=false;
  const forms=new Set(),offsets=[];
  for(let i=0;i<16;i++){
    const d=i%2?1:-1;
    hereAt(x+d*63,h);
    const n=fireWax.n;testStep(7);
    if(fireWax.n!==n+7)throw Error('ход времени · '+id);
    G.cam.x=camAt(x)+d*.667;G.cam.h=h+d*.33;
    G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
    if(DEEP){air=roomAir(6);updRooms(.45);}
    wicks.length=flames.length=0;drawFrame(.016);
    check('ручной фитиль · '+id,wicks.length===1);
    const {u,v}=wicks[0],slot=flames.filter(q=>q.u===u&&q.v===v+1);
    if(slot.length!==1)throw Error('отрыв огня · '+id);
    const a=slot[0].cv.getContext('2d').getImageData(0,0,fireWax.w,fireWax.h).data;
    forms.add(a.join(','));
    const m=u+Math.floor(PX(V.ex)+1e-6),y=v-V.gy-Math.ceil(PX(V.eh)-1e-6);
    // Огарок всегда с внешней стороны, свободная рука обращена к гостю.
    offsets.push((x-m)*d);
    if(!lights.some(q=>q.color==='#ffb153'&&q.x===m&&q.y===y-2))throw Error('свет отстал · '+id);
    if(i<2||__details){
      const out=document.createElement('canvas'),s=V.q,w=99,z=88;
      out.width=w*s;out.height=z*s;
      out.getContext('2d').drawImage(cv,rn(s*(x-V.ex-50)),rn(s*(V.gy+V.eh-h-66)),w*s,z*s,0,0,w*s,z*s);
      __save(out,'fire-handwax-'+id+'-'+i);
    }
  }
  check('повороты и мерцание · '+id,forms.size>6&&offsets.every(u=>u>=6&&u<=22));
}
