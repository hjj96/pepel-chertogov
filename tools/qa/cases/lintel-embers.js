// В открытом проёме весь свет даёт кладка, пелены больше нет.
G.roam=true;G.fires.fill(true);G.calm=true;
for(const id of ['prison','burrow','forge']){
  G.taken['guide-'+id]=G.won[id]=true;
  const mid=LANDS[id].things.PASS.mid;
  await testPlace(id,mid);G.foes=[];
  G.bossDead=true;G.inBoss=false;G.passK=0;
  const q=W.jamb.light;
  check('огонь в ближней опоре '+id,q&&q.x>PASS.x1&&q.x<PASS.ox+PASS.w&&q.y>PASS.eye&&q.y<PASS.eye+52);
  for(const dx of [-93,99,-76]){
    hereAt(mid+dx,DEEP?-PASS.eye-52:heightAt(mid+dx));P.face=dx>0?-1:1;
    testStep(48);northR().legendT=0;
    stillShot('light-'+id+'-'+dx);
    const fire=lights.find(a=>a.x===q.x&&a.y===q.y&&a.color===q.c);
    check('свет не гаснет у порога '+id+' '+dx,fire?.a>.7);
    if(DEEP)check('свет остаётся местным',lights.filter(a=>a.hall).length===3);
  }
}
