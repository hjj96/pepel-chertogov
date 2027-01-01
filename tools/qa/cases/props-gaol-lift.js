// Полиспаст Казематов. FRAMES=1 node run.cjs props-gaol-lift gaol-battle
G.taken.jump=G.taken['guide-prison']=1;
await testPlace("prison",1388,"move",-GAOL.A);
const s=northR();
G.foes=[];s.guards=[];

// Убираем стену. В каждой строке от балки до проушины должны быть
// звенья. Канат с другой стороны укорачивается ровно на длину спуска.
function inspect(q){
  const X=x=>50+x-q.x,Y=y=>240+y+q.on;
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,84,246);
  gaolHanging({hung:[q]},X,Y,84);
  const p=g.getImageData(0,0,84,246).data;
  g.restore();
  function line(x,y0,y1,r){
    for(let y=y0;y<=y1;y++){
      let i=x-r;
      while(i<=x+r&&p[4*(y*84+i)+3]===0)i++;
      if(i>x+r)throw Error('разрыв '+[q.x,rn(q.h),x,y]);
    }
  }
  const ceiling=Y(-q.top);
  line(50,ceiling+5,240-rn(q.h)-54,4);
  if(q.heavy||q.on===GAOL.A){
    const drop=q.restH-rn(q.h),tip=240-29-drop;
    line(17,ceiling+5,tip,1);
    if(drop>6&&p[4*((tip+5)*84+17)+3])throw Error('не выбран канат '+q.x);
  }
}
let frames=0;
for(const q of s.hung){
  inspect(q);
  if(!q.heavy&&q.on===GAOL.D){
    check('подвес на своде '+q.x,!gaolSmite(s,q.x-42,q.x+22,-q.on-53,-q.on,1));
    continue;
  }
  const sheet=paper(6*132*V.q,214*V.q),brush=sheet.getContext('2d');
  let n=0;
  function snap(){
    G.cam.h=q.on+36+n*.15;G.cam.x=camAt(q.x-32)+.31*n;
    G.banner=G.tip=G.lesson=null;G.hint=0;G.cards=[];
    drawFrame(1/60);
    const u=rn((q.x-92-V.ex)*V.q),v=rn((V.gy+V.eh-q.on-198)*V.q);
    const w=132*V.q,h=214*V.q;
    brush.drawImage(cv,u,v,w,h,n++*w,0,w,h);
  }
  hereAt(q.x-(q.heavy?54:68),q.on);testStep(33);snap();
  press('light');check('разрублен узел '+q.x,waitFor(()=>q.down,45));
  for(let i=0;i<80&&!q.landed;i++){
    testStep();frames++;inspect(q);
    if(n<5&&1-q.h/q.restH>=[0,.03,.25,.55,.88][n])snap();
  }
  testStep(50);inspect(q);snap();
  check('клетка разбилась '+q.x,q.landed&&q.h===0&&n===6);
  __save(sheet,'props-tackle-'+q.x);
}
check('спуск по кадрам '+frames,frames>70);
