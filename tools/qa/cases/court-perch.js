await testPlace('refuge',1090);
const w=W.back.width,h=W.back.height,rgba=W.back.getContext('2d').getImageData(0,0,w,h).data;
function span(r){
  const u=r.x0,v=r.y0,p=r.perch;
  const has=(x,y)=>p?p.raw.get(rn(x-p.x+p.ax),rn(y-p.y+p.ay)):rgba[((WORLD_UP+y)*w+x)*4+3]>218;
  const a=[-1,0,1].map(d=>{
    for(let j=-4;j<=3;j++)if(has(u+d,v+j))return j;
    return Infinity;
  });
  return a;
}
for(const r of RAVENS){
  const p=span(r);
  check('под лапами '+[r.x0,p],p.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
}
for(const i of [0,1]){
  G.roam=true;G.taken.roamGather=i;
  for(const r of RAVENS){
    hereAt(clamp(r.x0+(r.x0>1500?-123:122),47,LEVEL_W-45));
    G.cam.x=camAt(r.x0);G.cam.h=rn(Math.max(-r.y0-62,heightAt(r.x0)));
    check('сидит на месте',r.s==='sit'&&!r.gone);
    stillShot('court-perch-'+i+'-'+r.x0);
  }
  spawnFoes();
}
const r=RAVENS.find(r=>r.perch?.k==='crate');
check('птица на ящике',r?.x0===315);
hereAt(480);G.cam.x=308;batter(r.perch,-1,1,{x:r.x0,y:r.y0});testStep(12);
check('слетела с ящика',r.s==='fly'&&r.y<r.y0-4);
stillShot('court-perch-flight');
spawnFoes();check('вернулась после отдыха',r.s==='sit'&&!r.gone&&r.perch?.s==='ok');
