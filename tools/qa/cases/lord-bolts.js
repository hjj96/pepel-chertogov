/* Вершина прыжка. Проверяем прицел и один шаг полёта над телом
   и через его силуэт. Полный выстрел есть в lord-landing. */
G.taken.jump=G.taken.parry=1;G.fires.fill(true);
BAG.gear.shield.push('crossbow');BAG.on.shield='crossbow';refit();
function bolt(f,h){
  const F=P.face,b={x:f.x-F*4,y:f.y-h,vx:F*XBV,vy:0,t:.1,a:0,F,seen:new Set()};
  XB.fly=[b];stepXbolts(4/XBV);XB.fly=[];
  return b.seen.has(f);
}
const paint=Actor.prototype.paint;
let a;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);if(this.boss)a=this;return z;
};
/* у Полудницы в воздухе верхний удар, у Пряхи качели на нити */
for(const [area,id,act] of [['harvest','noon','high'],['web','spinner','swing']]){
  G.taken['guide-'+area]=1;
  await testPlace(area,76);
  const f=G.foes.find(v=>v.saga===id),mid=(ARENA.x0+ARENA.x1)/2;
  G.foes=[f];G.god=false;G.inBoss=true;G.bossDead=false;
  hereAt(mid-108);f.rouse();testStep(90);
  for(const face of [-1,1]){
    const x=mid-face*102,key=id+'-'+face;
    f.begin('recover',10);
    Object.assign(f,{x,y:ground(x),face,phase:id==='spinner'||face>0?2:1,hp:f.hpMax*.9});
    hereAt(mid+face*106);P.face=-face;testStep(32);P.inv=0;P.hp=P.chip=maxHp();
    f.begin('move',1);duelGo(f,act);f.surge=9;
    check('В воздухе '+key,waitFor(()=>f.action===act&&f.lift<-24&&f.lift>-66&&!f.immune()&&(f.state==='attack'||f.state==='sway'&&f.t>.5),260));
    P.face=Math.sign(f.x-P.x)||1;
    a=null;drawFrame(1/60);
    const t=xbAim(),hp=f.hp;
    const solid=h=>[-2,-1,0,1,2].some(dx=>(a.buf.get(a.rx+dx,a.ry-h)>>>24)>132);
    check('Высота прицела '+key,t?.f===f&&Math.abs(t.y-f.y+44)<.1);
    check('Выше головы '+key,!solid(116)&&!bolt(f,116)&&f.hp===hp);
    check('В корпус '+key,solid(27)&&bolt(f,27)&&f.hp===hp-9);
    testShot('lord-bolt-'+key);testStep(33);
  }
}
Actor.prototype.paint=paint;

await testPlace('road',76);
const chief=G.foes.find(f=>f.boss);
G.foes=[chief];chief.state='move';chief.lift=-23;chief.y=ground(chief.x)+chief.lift;
P.x=chief.x-114;P.face=1;P.y=ground(chief.x);
check('Исходные высоты на дороге',xbAim()?.y===chief.y-44+chief.lift&&!bolt(chief,14));
