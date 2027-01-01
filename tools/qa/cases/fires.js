check('прямая ссылка',G.roam&&G.mode==='saga'&&SAGA_SHEET.kind==='atlas-world');
const list=Object.keys(NORTH_PINS), bad=[],counts=[];
for(const id of list){
  const ff=northFires(id);
  for(const [j,f] of ff.entries()){
    if(G.mode!=='saga')openAtlas();
    check('карта '+id+' / '+f.name,G.mode==='saga');
    const sel=$('roam-index');sel.value=id;sel.onchange();
    const btn=$('north-detail').querySelectorAll('button.kindled')[j];
    if(!btn||btn.disabled||!btn.textContent.includes(f.name))throw Error('не перейти к '+id+' '+j);
    btn.click();await travelTo(id);testStep(9);
    const y=f.h?-f.h:ground(f.x+SEAT);
    if(G.lastFire!==f.i||Math.abs(P.x-f.x-SEAT)>22||Math.abs(P.y-y)>6||P.air||P.state!=='move')bad.push([id,f.name,f.x+SEAT,y,rn(P.x),rn(P.y),P.state]);
    G.banner=null;testShot('fire-'+id+'-'+j);
    counts.push(f.i);
  }
}
console.log("Отклонения",JSON.stringify(bad));
check('посещены '+list.length+' земель, '+counts.length+' огней',!bad.length&&counts.length===FIRES.length&&new Set(counts).size===FIRES.length);
