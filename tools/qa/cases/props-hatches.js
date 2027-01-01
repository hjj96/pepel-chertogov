// Все северные лестницы в обе стороны. FRAMES=1 node run.cjs props-hatches
// Отдельный ярусный мир — AREAS=burrow node run.cjs props-hatches.
const worlds={burrow:4,prison:6,undercroft:4,shipcrypt:3,bone:5,mine2:14};
G.taken.sunkenBell=G.taken.jump=G.taken.parry=G.taken.courtHatch=1;
const kinds=new Set();
function hinge(l){
  const k=[l.k,l.shut,l.hatch].join();
  if(kinds.has(k))return;
  kinds.add(k);
  // Ищем разрывы между шарниром, замком, крышкой и лестницей.
  const part=paper(52,54),c=part.getContext('2d');
  g.save();g.setTransform(1,0,0,1,0,0);
  for(let n=0;n<=(l.hatch===false?0:100);n++){
    l.lid=n/100;
    g.clearRect(0,0,52,54);
    belowStairs(x=>x-l.x+26,y=>y+l.h1+34,52);
    c.clearRect(0,0,52,54);c.drawImage(cv,0,0,52,54,0,0,52,54);
    const a=testParts(part,34,l.x-26);
    if(a.all.length!==1||a.all[0].x0<5||a.all[0].x1>46||
       l.hatch!==false&&(!a.id(12,3)||!a.id(40,3)||!a.id(26,0))){
      __save(part,'props-detached-'+LAND.id+'-'+l.x+'-'+n);
      throw Error('Разрыв '+LAND.id+' '+l.x+' '+n+' '+JSON.stringify(a.all));
    }
  }
  g.restore();l.lid=0;
}
for(const id of __areas.length?__areas:Object.keys(worlds)){
  await testPlace(id,90);G.foes=[];
  const s=northR();
  if(s.guards)s.guards=[];
  if(s.basins)for(const b of s.basins)b.time=200;
  G.banner=null;s.legendT=0;
  check('все лестницы '+id,LADDERS.filter(l=>!l.off).length===worlds[id]);
  for(const l of LADDERS){
    if(l.off)continue;
    const deck=l.hatch===false,locked=l.shut,name=id+'-'+l.x;
    const w=104*V.q,h=106*V.q,plate=paper(w*4,h),c=plate.getContext('2d');
    function snap(n){
      const ctx=[P.x,G.cam.x,G.cam.h,G.mode];
      if(n===0||n===3)P.x=l.x+498;
      G.cam.x=camAt(l.x)+n*.125;G.cam.h=l.h1+13.41-n*.06;G.mode='load';
      drawFrame(1/60);
      const x=rn((l.x-52-V.ex)*V.q),y=rn((V.gy+V.eh-l.h1-56)*V.q);
      c.drawImage(cv,x,y,w,h,n*w,0,w,h);
      [P.x,G.cam.x,G.cam.h,G.mode]=ctx;
    }
    hinge(l);
    hereAt(l.x,l.h1);testStep(12);snap(0);
    if(locked){
      use('поднять крышку');testStep(12);
      check('заперто сверху',P.state==='move'&&l.shut&&!l.lid);
    }
    hereAt(l.x,l.h0);testStep(24);use('подняться');
    const gap=()=>l.h1+P.y;
    if(!deck){
      check('крышка вверх',waitFor(()=>gap()<58,360)&&l.lid>0&&l.lid<1);snap(1);
      check('просвет над шлемом',waitFor(()=>gap()<44,21)&&l.lid===1);
      press('use');
      check('разворот под люком',waitFor(()=>gap()>110,100)&&!l.lid&&!!l.shut===!!locked);
      press('use');
    }else snap(1);
    check('верхняя ступень',waitFor(()=>P.state==='climb',250)&&l.lid===(deck?0:1));snap(2);
    check('вылез',waitFor(()=>P.state==='move'&&P.y===-l.h1,35));
    if(locked)check('в записи открыт',!l.shut&&G.taken[l.id]&&readSave().taken[l.id]);
    testStep(68);press('light');testStep(5);
    check('удар не открывает крышку',!l.lid);
    hereAt(l.x,l.h1);use('спуститься');testStep(7);snap(3);
    check('спуск',P.state==='ladder'&&(deck?!l.lid:l.lid>0));
    check('внизу',waitFor(()=>P.state==='move'&&P.y===-l.h0,340)&&!l.lid);
    __save(plate,'props-hatch-'+name);
  }
}
