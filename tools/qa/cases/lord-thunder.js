/* Ловим пасть после проекции, прижимая героя к обоим краям арены. */
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
await testPlace("storm",2593);
const s=northR(),f=G.foes.find(v=>v.saga==='thunder');
G.foes=[f];testStep(16);use('Войти');
check('Змей поднялся',waitFor(()=>G.inBoss&&f.state==='move'));
const draw=g.drawImage,frame=Skywyrm.prototype.frame;
let wyrm,fang;
Skywyrm.prototype.frame=function(){return wyrm=frame.call(this);};
g.drawImage=function(src,x,y,...args){
  if(wyrm&&src===wyrm.cv){
    const a=wyrm.c.H(16,-1.8,0),b=wyrm.c.JP(15,-3,0);
    fang=f.x+f.face*(x+(a[0]+b[0])/2);
  }
  return draw.call(this,src,x,y,...args);
};
for(const dir of [-1,1])for(const [action,dist] of [['swing',57],['rush',152],['leap',176],['shot',119]]){
  const edge=dir<0?ARENA.x0:ARENA.x1;
  f.begin('recover',12);s.bolts=[];s.marks=[];
  hereAt(edge-dir*16);P.face=-dir;
  Object.assign(f,{x:edge-dir*dist,y:0,face:dir,beat:NORTH_ORDER.thunder.indexOf(action)});
  f.pick();
  const key=action+'-'+dir;
  check('Готовит '+key,f.action===action&&waitFor(()=>f.state==='wind'&&f.anim>.64));
  if(action==='swing')stillShot('thunder-rim-wind-'+dir);
  else drawFrame(.04);
  check('Удар '+key,waitFor(()=>f.state==='attack'&&f.anim>=.295));
  fang=null;testShot('thunder-rim-'+key);
  check('Клыки в кадре '+key,fang!==null&&(edge-fang)*dir>=8);
  if(action==='shot')check('Выстрел из пасти '+key,Math.abs((fang-f.x)*dir-45)<.51);
  else check('Укус на краю арены '+key,Math.abs(fang-P.x)<9);
}
g.drawImage=draw;Skywyrm.prototype.frame=frame;
