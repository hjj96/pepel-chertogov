// Проснувшись у очага, рыцарь успевает выбрать дорогу.
// Шаг за укрытие снова выводит его на глаза дозору.
G.god=false;G.fires.fill(true);
Object.assign(G.taken,{jump:1,night:1,parry:1});
for(const [id,x,guards] of [
  ['harvest',3780,[3950]],['barrows',1750,[1860,1840]],
  ['barrows',3430,[3525]],['bone',585,[729]],['forge',2784,[2696]]]){
  const f=northFires(id).find(q=>q.x===x);
  G.lastFire=f.i;await testPlace(id,x);atFire(f.i);pSet('wake');
  testStep(620);
  const post=()=>guards.every(u=>G.foes.find(v=>v.home===u)?.aware);
  const alarm=G.foes.filter(o=>!o.dead&&o.aware&&Math.abs(o.x-P.x)<280);
  check('спокойная стоянка '+id+' '+x,!alarm.length&&P.hp===maxHp()&&P.state==='move'&&
    G.prompt?.s==='Отдохнуть'&&G.prompt.x===x&&P.x===x+SEAT);
  stillShot('props-camp-'+id+'-'+x+'-0');
  const key=guards[0]<x?'kl':'kr';
  I[key]=true;
  const seen=waitFor(post,87);I[key]=false;
  check('дозор видит путника на тропе',seen);
  stillShot('props-camp-'+id+'-'+x+'-1');
}
