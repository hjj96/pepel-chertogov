// Для сравнения снимаем закрытый и открытый сундук в его окружении.
const checks=__areas.length?__areas:Object.keys(LANDS);
let count=0;const bad=[];
for(const id of checks){
  G.fall=null;await enterLand(id,true);setMode('play');
  G.foes=[];atFire(0);G.banner=null;
  for(const [j,c] of G.chests.entries()){
    const x=c.x,y=yOf(c),side=(x>LEVEL_W-90?-1:1);
    // Берём пол на ярусе сундука, включая подвалы под обычной дорогой.
    const under=u=>Math.abs(floorY(u,y,null)-y)<6;
    if(!under(x)||!under(x-11)||!under(x+11))bad.push([id,x,'подставка']);
    hereAt(x,-y);testStep(16);
    if(!G.prompt?.s||!/сундук|открыть|оглядеть|приподнять/i.test(G.prompt.s))bad.push([id,x,G.prompt?.s||P.state]);
    const at=[side,-side].map(d=>x+d*54).find(u=>under(u)&&u>=(LAND.lo||22)&&u<=LEVEL_W-26);
    P.x=at??clamp(x+side*54,LAND.lo||22,LEVEL_W-26);P.face=Math.sign(x-P.x);
    P.y=at!=null?floorY(at,y,null):-(floorFor(P.x,-y+2)?.h??heightAt(P.x));P.air=false;pSet('move');P.camH=-P.y;
    G.cam.x=camAt(x);G.cam.h=-y;G.prompt=null;
    c.k=0;c.open=false;testShot('closed-'+id+'-'+(j+1));
    c.k=1;c.open=true;stillShot('chest-'+id+'-'+(j+1));
    count++;
  }
  console.log('сундуки',id,G.chests.length);
}
console.log('Осмотрено',count,'мест. Проверить',JSON.stringify(bad));
check('у всех сундуков есть опора и действие',!bad.length&&count>0);
