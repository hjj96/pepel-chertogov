// Проверяем именно готовый кадр при ходе камеры в обе стороны.
// На старом тракте и в подкаталоге одного сайта разные ячейки записи.
for(const key of ['chertog-save-1','chertog-roam-1']){
  check(key+' · прежняя запись сохранена',chertogSlot(key,'/')===key);
  check(key+' · отдельная копия',chertogSlot(key,'/pepel-chertogov/pepel-chertogov-codex/index.html')!==key);
}
const draw=g.drawImage;
let sheets,pos;
g.drawImage=function(c,x,y){
  const n=sheets?.indexOf(c)??-1;
  // У поверхности дороги движок выбирает прямоугольник источника.
  if(n>=0)pos[n]=arguments.length===9?[arguments[5]-x,arguments[6]-y]:[x,y];
  return draw.apply(this,arguments);
};
G.roam=true;G.fires.fill(true);G.calm=true;
for(const [id,x] of [['refuge',1100],['ring',549],['delta',1510],['holm2',1080],['forge',3290],['throne',950]]){
  if(__areas.length&&!__areas.includes(id))continue;
  G.taken['guide-'+id]=1;
  await testPlace(id,x);G.foes=[];
  sheets=id==='ring'?[W.ring.alps,W.ring.dale,W.ring.fans.cv]:
    id==='forge'?[W.north.gallery.cv,W.back]:
    id==='throne'?[W.far,W.near,W.hall.wall,W.hall.cols]:
    [W.far,W.near,W.hill,W.mid];
  const frames=[];
  G.cam.h=heightAt(x);G.mode='load';
  for(const [j,off] of [-64,-32.25,0,31.75,64,-64].entries()){
    G.cam.x=camAt(x+off);pos=[];
    drawFrame(.02);
    check(id+' · планы на экране '+j,sheets.every((c,i)=>pos[i]&&pos[i][0]+c.width>0&&pos[i][0]<V.w));
    frames.push(pos);
    if(j<5)testShot('depth-'+id+'-'+j);
  }
  G.mode='play';
  const drift=sheets.map((c,i)=>frames[0][i][0]-frames[4][i][0]);
  console.log(id,drift);
  check(id+' · планы идут от дальнего к ближнему',drift.every((d,i)=>d>0&&(!i||d>drift[i-1])));
  check(id+' · после разворота нет сдвига',JSON.stringify(frames[0])===JSON.stringify(frames[5]));
}
g.drawImage=draw;
