// Рисуем только ближний план на белом поле. Проверяем, что колонна
// видна на подходе, но не закрывает сундук, пока герой в другом конце зала.
await testPlace("shipcrypt",220,"move",-GRAVES.B);G.foes=[];
const chest=G.chests.find(q=>q.id==='grave-stitches');
const room=ROOMS.find(r=>chest.x>r.x0&&chest.x<r.x1&&r.bot===chest.h);
room.k=1;
const before=V.w;V.w=440;
g.save();g.setTransform(1,0,0,1,0,0);
function darkness(){
  const data=g.getImageData(chest.x-14,124,29,25).data;
  let sum=0;
  for(let i=0;i<data.length;i+=4)sum+=255-data[i];
  return sum*4/data.length;
}
function near(){
  g.fillStyle='#fff';g.fillRect(0,0,170,155);
  drawNears(0,chest.h,V.w,170,150);
  return darkness();
}
const shaded=near(),all=G.chests;
G.chests=all.filter(q=>q!==chest);const normal=near();G.chests=all;
g.restore();V.w=before;
console.log('Столб над крышкой и свободный столб',rn(shaded),rn(normal));
check('арка остаётся, сундук виден издалека',normal>80&&shaded<normal*.21);
stillShot('props-pillar');
