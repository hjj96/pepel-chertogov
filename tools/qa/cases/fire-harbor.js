// Фитиль за стеклом и угли на поду. Проверяем при движении камеры,
// затем на входе в здания, когда передняя стена заменяется задней.
const put=Fire.prototype.put,flames=[];
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax||this===fireSm)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6),
    slot:this.at(o,k),fire:this
  });
  return put.call(this,u,v,o,k);
};
function view(x,h,i,name){
  G.cam.x=camAt(x)+(i%2?-44.67:31.33);G.cam.h=h-32+(i%2?.33:-.667);
  G.cards=[];G.tip=G.banner=G.hint=null;
  flames.length=0;drawFrame(.016);
  const out=document.createElement('canvas'),s=V.q,w=148,z=98;
  out.width=w*s;out.height=z*s;
  out.getContext('2d').drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+V.eh-h-64)),w*s,z*s,0,0,w*s,z*s);
  __save(out,'fire-harbor-'+name+'-'+x+'-'+i);
}
const light=(x,y)=>lights.filter(q=>q.x===x&&q.y===y).length;
const fixtures=(f,x,y)=>flames.filter(q=>q.fire===f&&q.x===x&&q.y===y);
await testPlace('delta',138);
G.foes=[];
const slots=new Set();
for(const [x,h] of MOSS_LAMPS){
  hereAt(x-54);
  for(let i=0;i<2;i++){
    const n=fireWax.n;testStep(10);
    view(x,h,i,'lamp');
    const v=fixtures(fireWax,x,5-h);
    check('фонарь на мостках · '+x,v.length===1&&light(x,2-h)===1&&fireWax.n===n+10);
    slots.add(v[0].slot);
  }
}
check('семь разных фаз',slots.size===7);
for(let i=0;i<3;i++){
  hereAt(i===1?1221:1094,i===1?18:0);stepHomes(.51);
  view(1226,49,i,'loft');
  check('окно сетного сарая',light(1190,-46)===(i===1?0:1)&&light(1266,-54)===(i===1?1:0));
}
await testPlace('holm2',129);
G.foes=[];
const phases=new Set();
for(const [x,h,inside,outside] of [[606,8,563,666],[933,8,869,869],[1393,2,1427,1329]]){
  for(let i=0;i<4;i++){
    hereAt(i===1||i===2?inside:outside,h);
    stepHomes(.52);testStep(11);
    view(x,h,i,'oven');
    const on=x===933||i===1||i===2,v=fixtures(fireSm,x,-h-3);
    check('под печи · '+x,v.length===+on&&light(x,-h-7)===+on);
    if(on)phases.add(v[0].slot);
    if(x===606)check('окна солеварни',light(506,-42)===+!on&&light(591,-40)===+!on&&light(535,-54)===+on);
    if(x===1393)check('окно сушильни',light(1417,-35)===+!on);
  }
}
check('разное пламя в трёх печах',phases.size===3);
