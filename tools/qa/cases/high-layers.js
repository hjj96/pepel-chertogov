// Каждая нарисованная постройка средней глубины попадает на экран.
// Цвет, порядок и расстояния зависят от места, слои проверяем по их холстам.
const draw=g.drawImage,visible=new Set();
g.drawImage=function(cv,...args){
  if(W.rear?.some(q=>q.cv===cv)){
    const [x,y,w=cv.width,h=cv.height]=args;
    if(x<V.w&&x+w>0&&y<V.h&&y+h>0)visible.add(cv);
  }
  return draw.call(this,cv,...args);
};
G.roam=true;G.taken.jump=G.taken.parry=1;G.fires.fill(true);
for(const [id,n] of Object.entries({refuge:2,inn:14,harvest:6,barrows:7})){
  await testPlace(id,northFires(id)[0].x);
  G.taken['guide-'+id]=1;G.cards=[];G.banner=G.tip=null;G.foes=[];
  const set=W.rear||[];
  visible.clear();
  check(id+' · построек в среднем плане '+n,set.length===n);
  for(const q of set){
    const x=camAt(q.at);G.cam.x=x;G.cam.h=heightAt(q.at);
    LAND.far(x-V.w/2,G.cam.h,V.w+1,V.gy);
  }
  console.log(id,set.filter(q=>!visible.has(q.cv)).map(q=>q.at));
  check(id+' · все силуэты видимы',set.every(q=>visible.has(q.cv)));
}
g.drawImage=draw;
