/* Монтаж станка. Меняем порядок спасения и выходим к Пряхе
   через настоящий туман, затем проверяем каждый кадр схода стрелы. */
await testPlace("web",145);G.roam=true;G.fires.fill(true);
const s=northR(),T=G.taken,f=G.foes.find(v=>v.saga==='spinner');
G.foes=[f];G.seen.rally=1;T.parry=T.jump=1;
const {slots,entry,out,hole}=W.jamb.loom,ox=PASS.ox;
check('направляющая в камне',ox+entry===ARENA.x0-25&&hole+PASS.oy===-56&&ox+out===PASS.x1+PASS.cap+1);
const home=j=>'find-web-'+SPINDLES[j].n;
const done=i=>{for(let j=0;j<3;j++)T[home(j)]=Number(!!(i&(1<<j)));T.silkSaved=SPINDLES.filter(silkHome).length;};
const sample=(frame,x,y)=>Array.from(frame.getContext('2d').getImageData(x,y,1,1).data).join();
for(let i=0;i<8;i++){
  done(i);
  const c=silkGateNear(gateNear);
  for(const [j,[x,y]] of slots.entries()){
    if(!sample(c,x,y-2).endsWith(',255'))throw Error('оторван челнок '+j);
    const changed=sample(c,x-1,y+7)!==sample(gateNear,x-1,y+7);
    if(changed!==!!(i&(1<<j)))throw Error('чужая нить '+j+' '+i);
  }
  if(i===5||i===7)__save(c,'loom-reel-'+i);
}
done(0);const freed=new Set();
for(const j of [2,0,1]){
  const a=SPINDLES[j],o=northPrizes('web').find(p=>p.x===a.x);
  hereAt(a.x-15,o.h);use('разрезать');testStep(160);
  freed.add(j);check('знак '+a.name,silkHome(a)&&SPINDLES.every((q,i)=>!!silkHome(q)===freed.has(i)));
  hereAt(FOGX-78);s.legendT=0;stillShot('loom-gate-'+j);
}
hereAt(FOGX-26);use('войти');
check('вход на арену',waitFor(()=>G.inBoss));
let checked=0;
for(let i=0;i<220;i++){
  testStep();
  const b=s.bolts.find(a=>a.shuttle);
  if(!b){if(checked)break;continue;}
  if(checked===0)check('помощь троих',b.target===f&&b.dmg===36&&b.friend);
  const u=b.x-ox,a=silkGateArrowPose(b);
  if(u<out+8&&(Math.abs(a.y+56)>.01||a.angle))throw Error('стрела вылетает из паза');
  if(u>out+36&&Math.abs(a.y-b.y)>.01)throw Error('остриё отстало');
  if(checked<9){
    stillShot('loom-go-'+checked);
    const c=paper(354,219),q=c.getContext('2d');
    q.imageSmoothingEnabled=false;
    const px=rn((ox+69-V.ex)*V.q),py=rn((V.gy+V.eh-85)*V.q);
    q.drawImage(cv,px,py,118*V.q,73*V.q,0,0,354,219);
    __save(c,'loom-cut-'+checked);
  }
  checked++;
}
check('прошла весь жёлоб и попала',checked>=8&&f.hp<f.hpMax);
