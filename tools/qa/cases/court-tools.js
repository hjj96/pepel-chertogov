// Проверяем светлые пиксели каждого глаза на готовом кадре. Рукав,
// рукоять и утварь могут перекрыть правильно нарисованную голову.
const paint=Actor.prototype.paint,actors=new Set();
Actor.prototype.paint=function(...args){
  const result=paint.apply(this,args);
  actors.add(this);
  return result;
};
let frames=0,eyes=0,grips=0;
function inspect(id,x,seconds){
  const y=ground(x),silk=id.startsWith('silk');
  V.ex=x-64;V.eh=80-V.gy-y;V.q=1;V.fx=V.fy=0;
  g.setTransform(1,0,0,1,0,0);
  actors.clear();
  let prev=null,low=100,high=0;
  for(let i=0;i<seconds*20;i++){
    const t=i/20,climb=silk&&t>3,face=t<seconds*.7?1:-1;
    const d=id==='una'?96:t<seconds*.54?90:28;
    P.x=x+d*face;P.y=y-(i%74<20?24:0);
    G.ft=G.t=t;lights.length=0;g.clearRect(0,0,128,100);
    refugeFolk(id,x,y,face,climb);
    if(actors.size!==(id==='dice'?2:1))throw Error('пропала фигура '+id);
    const img=new Uint32Array(g.getImageData(0,0,128,100).data.buffer);
    for(const a of actors){
      const p=a.lastP,r=rigOf(a.rx,a.ry,p,a.L),f=a.face;
      const left=farX(a.x-a.rx*f-V.ex)+(f<0?-1:0),top=farY(V.gy+V.eh+a.y-a.ry);
      const b=r.HT.b;
      for(let v=0;v<b.h;v++)for(let u=0;u<b.w;u++){
        const c=b.get(u,v);
        if(!litEye(c))continue;
        if(img[left+f*(r.gx+u)+(top+r.gy+v)*128]!==c)
          throw Error('закрыт глаз '+id+' '+t+' '+f);
        eyes++;
      }
      const h=a.ry-a.hand[1];
      if(id==='disa'||id==='torhild'){
        if(prev!==null&&t<seconds*.54&&Math.abs(prev-h)>2.5)throw Error('рывок '+id+' '+t);
        prev=h;low=Math.min(low,h);high=Math.max(high,h);
      }
      if((id==='torhild'&&h<23)||(id==='tova'&&h<14))throw Error('предмет в полу '+id);
      if(climb&&t>3.2){
        if(!p.bare||!p.stepping||r.armed)throw Error('несвободная кисть '+id);
        for(const [u,v] of [a.hand,a.hand2]){
          if(Math.abs(u-a.rx-1)>1||a.ry-v<31||a.ry-v>39)throw Error('мимо верёвки '+id+' '+t);
          grips++;
        }
      }else if(!climb&&(silk||['vigdis','disa','innHost','tova'].includes(id))&&!r.armed)
        throw Error('нет предмета в руке '+id);
      frames++;
    }
  }
  if(prev!==null&&high-low<8)throw Error('не поднимает предмет '+id);
}
try{
  await testPlace('refuge',512);
  for(const id of ['alvis','una','dice','helga'])inspect(id,REFUGE_FOLK[id].x,10);
  // Для путевых поз используем один ровный участок. Прохождение
  // мест спасения отдельно проверяет web.js.
  await testPlace('web',170);
  for(const id of ['disa','torhild','vigdis','tova','innHost','silkGeir','silkAslaug','silkRagna'])
    inspect(id,170,id.startsWith('silk')?5:12);
  check(frames+' поз, '+eyes+' пикселей глаз, '+grips+' проверок хвата',eyes>frames*4&&grips>200);
}finally{Actor.prototype.paint=paint;}
