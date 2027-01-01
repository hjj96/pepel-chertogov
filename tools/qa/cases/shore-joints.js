// Проверяем отдельные постройки без заполняющего промежутки фона.
G.roam=true;await testPlace("delta",1191);G.foes=[];
const U=WORLD_UP,b=new Buf(LEVEL_W,U+20);
raftHomes(null,b);
for(const [x,h] of MOSS_LAMPS){
  raftLamp(b,x,h);
  const q=MOSS_WALKS.find(q=>q.x0<=x&&x<=q.x1);
  check('под фонарём есть место для шлема '+x,h-9-Math.max(heightAt(x),q?walkBase(q,x):0)>=53);
}
const p=testParts(b.canvas());
for(const [x,h,z] of [[1083,88,1105],[1376,86,1390],[1786,89,1772],[1840,53,1842],[2017,82,2003]]){
  const n=p.id(x,-h);
  check('от стекла до основания '+x,n&&p.id(z,z===2003?-6:z===1105?-18:3)===n);
}
check('все деревянные опоры доходят до воды или суши',p.all.every(v=>v.weighted||v.y1>=0));
for(const [x,h] of [[1222,18],[1308,18],[1842,20]]){
  const n=p.id(x,-h);
  check('под сходнями '+x,n&&Array.from({length:28},(_,i)=>n===p.id(x,i-h)).every(Boolean));
}
const sign=LAND.exits.find(e=>e.to==='bog'),r=RAVENS.find(r=>r.x0>3500);
const perch=testParts(northSignArt(sign.face),0);
const u=22+r.x0-sign.x,v=54-r.h+rn(heightAt(sign.x));
check('обе лапы ворона на указателе',[-1,1].every(d=>perch.id(u+d,v)));
const tree=testParts(W.back);
check('крона над пристанью',tree.id(3649,-129)&&tree.id(3649,-129)===tree.id(3650,-16));

await testPlace("holm2",810);G.foes=[];
for(const a of G.props.filter(a=>a.k==='saltRoof')){
  const roof=testParts(a.cv,0);
  const l=ledge(a.id),u=x=>rn(x-a.x+a.ax),v=rn(a.ay-a.y);
  const top=roof.id(a.ax,v-l.h+1);
  check('карниз, конёк и обе опоры солеварни '+a.x,top&&roof.all.length===1&&
    [l.x0+4,l.x1-4].every(x=>roof.id(u(x),a.ay-1)===top));
}
for(const d of [-1,1]){
  const art=new Buf(64,58);
  saltHorse(art,32,39,d,SALT_R);
  const horse=testParts(art.canvas(),0);
  check('резная голова и шея '+d,horse.all.length===1&&horse.id(32,46)&&
    horse.id(32,46)===horse.id(32+18*d,14));
}
const gable=testParts(W.back);
check('навес над калиткой',gable.id(2147,-149)&&[2112,2183].every(x=>
  gable.id(2147,-149)===gable.id(x,-19)));
