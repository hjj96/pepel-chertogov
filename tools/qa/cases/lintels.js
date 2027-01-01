/* Вне боя, с разных сторон и до/после изменения размеров.
   Проверяем растр и истинную поверхность под каждой опорой. */
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=1;
const ids=__areas.length?__areas:[...Object.keys(LINTELS),'twins'];
const midpoints=new Set();
for(const id of ids){
  const spot=LANDS[id].things.PASS.mid;
  G.taken['guide-'+id]=1;G.won[id]=true;
  await testPlace(id,spot);G.foes=[];
  const {w,h,ox,oy,x0,x1,eye,cap}=PASS,foot=eye+52;
  const full=paper(w,h),g0=full.getContext('2d'),gy=V.gy;
  const same=()=>gateFar.toDataURL()+' '+gateNear.toDataURL();
  const here=same();
  if(midpoints.has(here))throw Error('одинаковые ворота '+id);
  midpoints.add(here);
  function openAt(x){
    P.x=x;P.y=ground(x);P.air=false;
    G.cam.x=camAt(x)+.33;G.cam.h=DEEP?-P.y:heightAt(x);P.camH=G.cam.h;P.lag=0;
    G.fade=0;G.bossDead=true;G.inBoss=false;G.passK=0;northR().legendT=0;
    G.banner=G.tip=G.hint=G.prompt=null;G.cards=[];
  }
  openAt(x0-46);
  function inspect(height,j){
    V.gy=height;
    // Вертикальная проекция меняется независимо от ширины.
    const X=x=>x-ox+4,Y=y=>y-oy;
    G.passK=1;G.bossDead=false;
    drawPassage(X,Y,w+8,false,.016);
    drawPassage(X,Y,w+8,true,.016);
    const bad=(...v)=>{throw Error([id,height,...v].join(' '));};
    if(W.jamb?.drop!==lintelDrop())bad('шаг');
    const m=spot-ox;
    for(let i=m-3;i<=m+4;i++){
      const u=passT(i+ox),edge=(passY(u,.8)|0)-oy,to=(passY(u,0)|0)-oy;
      let lit=0;
      for(let y=0;y<h;y++)if(mistBuf.get(i,y)){
        if(y<edge||y>=to)bad('туман за кладкой',i,y);
        if(y-edge<5)lit++;
      }
      if(!lit)bad('разрыв тумана',i);
    }
    g0.clearRect(0,0,w,h);
    for(const c of [gateFar,gateNear])g0.drawImage(c,0,0);
    const q=testParts(full,-oy,ox),all=q.all.filter(i=>i.sz>3);
    if(all.length!==1||!all[0].weighted)bad('оторванная деталь',JSON.stringify(all.slice(0,4)));
    const block=all[0];
    if(block.y0-oy<1||block.x0<1||block.x1>=w-1)bad('срезан рисунок',JSON.stringify(block));
    if(height>=132&&block.y0-foot+height<1)bad('срезан верх',block.y0,foot);
    for(const [x,t] of [[x0+7,0],[x1+8,1]]){
      const base=rn(ground(x)),v=rn(passY(t,.9));
      for(let y=v;y<base;y++)if(q.id(x-ox,y)!==block.m)bad('щель',x,y);
    }
    const alpha=(pic,x,y)=>pic.getContext('2d').getImageData(x-ox,y-oy,1,1).data[3];
    for(let d=-9;d<=17;d+=2){
      const x=x1+d,y=foot-24;openAt(x);
      const c=nearPassage(z=>z,z=>z,ox,oy);
      if(alpha(c,x,y)>60)bad('броня не видна',x,y);
      const rail=rn(passY(1,.9));
      if(alpha(c,x1+4,rail)!==255||alpha(c,x1+6,foot+3)!==255)bad('прерванная опора',x);
    }
    if(j===0)__save(full,'lintel-'+id+'-profile');
  }
  for(const [i,n] of [gy,112,132,147,168,198,gy].entries())inspect(n,i);
  if(same()!==here)throw Error('облик после поворота экрана '+id);
  for(const [j,x] of [x0-39,x1+7,x1+96].entries()){
    openAt(x);
    if(!j){G.won[id]=G.bossDead=false;G.passK=1;}
    else G.won[id]=true;
    testShot('lintel-'+id+'-'+j);
  }
  // Вне прохода сохраняются и все дополнительные слои самих ворот.
  const unmasked=W.jamb?.trim.near?.(gateNear)||gateNear;
  check('пятки, навершия, пелена и проход '+id,nearPassage(z=>z,z=>z,ox,oy)===unmasked);
}
check('проверена каждая пара ворот',midpoints.size===ids.length);
