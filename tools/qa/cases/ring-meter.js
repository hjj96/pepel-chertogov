G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

hereAt(A.horn);use('Трубить');clickText("Испытание");
const b=s.battle;
check('выход',waitFor(()=>b.entry&&b.entry.t/b.entry.span>.63,444));
G.embers=113083;G.shown=G.embers;
for(const hp of [0,7,17,34]){
  G.lv.hp=hp;G.horn=5;P.hp=P.chip=maxHp();
  stillShot('ring-meter-'+hp);
  const box=cupMeterBox(V.w+1,b);
  console.log(V.land,V.w,V.h,V.gy,JSON.stringify(box));
  check('надписи раздельно',box.top?box.x>=box.left&&box.x+box.k<=box.right:box.y>=box.low);
  check('верхняя треть',box.y+17<V.gy-59&&box.x>0&&box.x+box.k<V.w+1);
}
