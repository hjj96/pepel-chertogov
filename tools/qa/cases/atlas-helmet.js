// Проверяем гербы поверх настоящего листа. При тех же часах кадра
// значок рыцаря не должен перекрасить точки костра, двери и находки.
G.roam=true;G.fires.fill(true);G.taken.courtHatch=1;
const count={fire:0,door:0},views={};
for(const id of Object.keys(NORTH_PINS)){
  const land=LANDS[id];
  if(!land.north){
    check('прежний шлем '+id,chKnightSpot({id},[30,84]).y===84);
    continue;
  }
  G.taken['track-'+id]=1;G.known[id]=!!CHLAND[id].foe;
  const page=chPage(id),z=2,c=paper(page.cv.width*z,page.cv.height*z),ctx=c.getContext('2d');
  for(const p of page.marks){
    const fire=p.fire!=null,item=fire?FIRES[p.fire]:p.exit;
    if(!item)continue;
    count[fire?'fire':'door']++;
    const me=chSpot(id,item.x,item.h||0),a=chKnightSpot(page,me);
    const mode=a.side?'side':a.reverse?'reverse':'above';
    views[mode]=(views[mode]||0)+1;
    const v=a.side?a.y-13:a.reverse?a.y+19:a.y-19;
    if(v<3||v>page.cv.height-3)throw Error('слишком близко к краю '+[id,item.x,a.y,v]);
    if(a.side&&Math.abs(a.y-me[1])>12)throw Error('ушёл на другой этаж');
    for(const dir of [-1,1]){
      const t=dir*.41;
      P.face=dir;
      const x=rn(z*(p.x-(fire?4.5:6.5))),y=rn(z*(p.y-(fire?10:6.5)));
      const cut=()=>new Uint32Array(ctx.getImageData(x,y,z*(fire?9:13),z*(fire?10:13)).data.buffer);
      chPaint(page,c,z,t);const before=cut();
      chPaint(page,c,z,t,me);const after=cut();
      if(after.some((v,i)=>v!==before[i]))throw Error('перекрыт знак '+[id,item.x,mode]);
    }
    if(['inn','mine2','undercroft'].includes(id))__save(c,'knight-'+id+'-'+item.x);
  }
}
console.log('Положение шлема',views);
check('61 костёр и 55 дверей в трёх положениях',count.fire===61&&count.door===55&&Object.keys(views).length===3);
