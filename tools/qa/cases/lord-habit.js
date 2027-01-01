// Привычка должна проявиться в конце передышки. Длина окна
// для ответного удара и положение оружия остаются прежними.
G.taken.jump=G.taken.parry=1;G.god=false;
const sheet=document.createElement('canvas'),w=215,h=132,z=2;
sheet.width=3*w*z;sheet.height=3*h*z;
const grid=sheet.getContext('2d');grid.imageSmoothingEnabled=false;
const x=620;
P.x=x+110;P.y=ground(x);
for(const [row,f] of [new Torgrim(x),new Brokk(x),new Bjarki(x)].entries()){
  f.set('idle');f.face=1;f.eye=1;f.lift=0;f.x=x;f.y=ground(x);f.phase=f.id==='bjarki'?2:1;
  f.floor=()=>f.y;G.foes=[f];G.inBoss=true;
  const q=ireOf(f);
  const event=['block','dodge','parry'][row];
  if(event==='dodge')pSet('roll');
  for(let i=0;i<3;i++){f.swept=new Set();learnHabit(f,event);learnHabit(f,event);}
  pSet('move');q.left=1;surgeOn(f);
  const cooldown=f.cool;
  check(f.id+' · три встречи',q.study===['block','roll','parry'][row]&&q[q.study]<2.5);
  q.deep=1;
  for(const [col,seconds] of [.69,.52,.22].entries()){
    q.puff=seconds;G.ft+=.058;G.t+=.058;
    f.simCloth(.05);f.draw();
    if(col===1)check(f.id+' · смотрит вниз',f.lastP.face===['doubt,0,1','keen,-1,1','keen,1,0'][row]);
    if(col===2)check(f.id+' · собрался',f.lastP.face===(row===2?'scorn':'grim'));
    const dx=w*z*col,dy=h*z*row;
    grid.save();grid.beginPath();grid.rect(dx,dy,w*z,h*z);grid.clip();
    grid.fillStyle=col%2?'#434956':'#525863';grid.fillRect(dx,dy,w*z,h*z);
    grid.fillStyle='#24282b';grid.fillRect(dx,dy+121*z,w*z,11*z);
    grid.drawImage(f.cv,dx+((row===2?123:82)-rn(f.rx))*z,dy+(120-rn(f.ry))*z,f.buf.w*z,f.buf.h*z);
    grid.restore();
  }
  check('Жест не отнял передышку',f.cool===cooldown);
  q.left=1;surgeOn(f);check('Не повторяет кивок',!q.study);
}
__save(sheet,'lord-habit');
