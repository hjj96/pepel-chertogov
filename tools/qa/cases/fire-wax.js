// У трёх свечей Халля и пятнадцати свечей у склепов свет центрирован
// над горящим фитилём. Проверяем при перемещении камеры и повторном входе.
const flames=[],put=Fire.prototype.put;
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-Math.ceil(PX(V.eh)-1e-6)-V.gy,sprite:this.at(o,k)
  });
  put.call(this,u,v,o,k);
};
function photo(x,h,n,slots,pan=0){
  const expect=(v,msg)=>{if(!v)throw Error([n,msg].join(' / '));};
  const before=fireWax.n;
  testStep(11);
  expect(fireWax.n===before+11,'ход времени');
  G.cam.x=camAt(x+pan);G.cam.h=h+pan*.067;
  G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
  flames.length=0;testShot('fire-wax-'+n);
  expect(flames.length===slots.length,'число огней');
  expect(new Set(flames.map(f=>f.sprite)).size===slots.length,'фазы горения');
  for(const [u,v] of slots){
    expect(flames.filter(q=>q.x===u&&q.y===v).length===1,'огонь '+u);
    expect(lights.filter(q=>q.x===u&&q.y===v-3).length===1,'свет '+u);
  }
  check('пламя свечей · '+n,true);
}
await testPlace('inn',462);
G.foes=[];
const table=NORTH_TALES.inn,slots=[-8,0,8].map(d=>[table[0]+d,rn(taleY(table))-(d?27:32)]);
for(let j=0;j<=3;j++){
  if(j)innLight(northR());
  photo(table[0],0,'inn-'+j,slots.slice(0,j),j%2?54.67:-41.33);
}
G.taken['tale-inn']=1;
await testPlace('inn',462);
photo(table[0],0,'inn-done',slots);
await testPlace('barrows',118);
G.foes=[];
const wax=W.north.live.filter(q=>q.kind==='wax');
check('пять свечей на каждой из трёх полок',wax.length===15);
for(const x of [1420,2000,3980]){
  const h=rn(heightAt(x));
  const deck=[-16,-8,0,8,16].map(d=>{
    const f=wax.find(q=>q.x===x+d);
    check('высота фитиля · '+(x+d),f&&f.y>=-h-34&&f.y<=-h-27);
    return [f.x,f.y+3];
  });
  hereAt(x-82,h);
  for(const [i,d] of [-38.67,63.33].entries())photo(x,h,'crypt-'+x+'-'+i,deck,d);
}
