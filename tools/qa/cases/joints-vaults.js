// Проверяем растровые стыки, пока их не прикрыли свет, туман и предметы.
const maps={bone:NAVE,prison:GAOL,burrow:LARDER,mine2:LOWER_PIT};
for(const id of __areas.length?__areas:Object.keys(maps)){
  const p=maps[id],{A,B,C:low}=p;
  await testPlace(id,182,'move',-A);
  const b=W.back,px=new Uint32Array(b.getContext('2d').getImageData(0,0,b.width,b.height).data.buffer);
  const at=(x,h)=>px[(WORLD_UP-h)*b.width+x];
  if(id==='bone'||id==='prison'){
    // В просвете над колонной должно быть продолжение кладки до самого свода.
    const [x,w,h]=id==='bone'?[1937,19,154]:[572,20,138];
    const room=p.rooms.find(r=>r.bot===A&&x>=r.x0&&x<r.x1);
    for(let i=x;i<x+w;i++)for(let v=A+h;v<room.hi(i)-1;v++)
      if(!at(i,v))throw Error('Разрыв над капителью '+[id,i,v]);
    // На шве лицевая грань темнее нижней фаски даже в тени свода.
    const u=x+(w>>1);
    check('простенок до свода '+id,(at(u,A+h+13)&255)<(at(u,A+h+12)&255));
  }
  if(id==='bone'){
    const parts=testParts(b);
    for(const [x,h] of [[806,38],[1142,61],[1389,37]]){
      const base=parts.id(x,-B-h);
      let stems=0;
      for(let i=x-8;i<=x+8;i++)if(at(i,B+h+3)){
        if(parts.id(i,-B-h-3)!==base)throw Error('Разрыв у саркофага '+i);
        stems++;
      }
      check('ножки на крышке '+x,base&&stems>=4);
    }
    for(const x of [1972,1988]){
      // В напольной скобе последнее звено держит бронзовый палец.
      for(let v=1;v<105;v++)if(![-1,0,1].some(d=>(v<8?[...HUE.iron,...NAVE_BRONZE]:HUE.iron).includes(at(x+d,A+v))))
        throw Error('Прерванная цепь '+[x,v]);
      check('цепь в проушине '+x,at(x-3,A+4)===HUE.iron[5]&&at(x+3,A+4)===HUE.iron[5]);
    }
  }
  if(id==='burrow'){
    const v=A+LARDER_BAR-3;
    check('штифты посуды в общей балке',[1539,1621,1764,1855].every(x=>
      at(x,v)===KITCH.iron[1]&&at(x-1,v+1)===KITCH.iron[6]));
  }
  if(id==='mine2'){
    for(const x of [600,1250,1370,1602,1811,1944])for(const dx of [-11,11]){
      const u=x+dx;
      for(let i=u-2;i<=u+2;i++)for(let v=20;v<=24;v++)
        if(!at(i,rn(p.rail.at(i))-v))throw Error('Разрыв опоры на уклоне '+[i,v]);
    }
    const eye=(x,v)=>p.hooks.some(([u,y])=>x===u&&y===-v)
      &&at(x,v+1)===HUE.iron[0]&&at(x-1,v+1)===HUE.iron[4];
    check('скобы под эстакадой',[510,789,1147,1516,1979,2312].every(x=>eye(x,rn(p.rail.at(x))-23)));
    check('скобы под зубчатой рейкой',[1731,1798,2014,2097].every(x=>eye(x,low+(x<1821?127:123))));
    for(const x of [2566,2666,2756])for(const d of [-35,35]){
      const u=x+d;
      check('торцевая скоба '+u,at(u-2,low+52)===HUE.iron[5]);
      for(const q of G.props)if(q.raw)for(let v=56;v<83;v++)
        if(q.raw.get(q.ax+u-q.x,q.ay-low-v-q.y))throw Error('Подвес полки задевает посуду '+[u,v]);
    }
  }
}
