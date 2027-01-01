// Секции на склоне и гнёзда по краям. Из tools/qa на обеих землях
// FRAMES=1 node run.cjs props-fence props-ravens
for(const id of ['inn','harvest']){
 if(__areas.length&&!__areas.includes(id))continue;
 await testPlace(id,90);G.foes=[];
 const pieces=G.props.filter(p=>p.k==='roadFence');
 const opaque=(p,x,h)=>!!p.raw.get(p.ax+x,p.ay+h-rn(p.y));
 let joins=0;
 for(const p of pieces){
   for(const dx of [-16,0,16]){
     const y=rn(ground(p.x+dx));
     if(!opaque(p,dx,y-1))throw Error('пятка '+[id,p.x,dx,y]);
   }
   const next=pieces.find(q=>q.x===p.x+44);
   if(!next)continue;
   const y=rn(ground(p.x+22));
   let together=0;
   for(let v=y-27;v<=y-7;v++)if(opaque(p,21,v)&&opaque(next,-22,v))together++;
   if(together<5)throw Error('торцы '+[id,p.x,together]);
   joins++;
 }
 const onFence=RAVENS.filter(r=>pieces.some(p=>Math.abs(p.x-r.x0)<=22));
 check('пятки и торцы '+id,pieces.length===(id==='inn'?6:8)&&joins===3);
 check('птицы на опорах '+id,onFence.length===(id==='inn'?1:4)&&onFence.every(r=>r.perch?.k==='roadFence'&&
   !opaque(r.perch,r.x0-r.perch.x,r.y0)&&opaque(r.perch,r.x0-r.perch.x,r.y0+1)));
 function show(x,stage){
   G.cam.x=x+.34;G.cam.h=heightAt(x)+.67;G.shake=0;G.banner=null;
   drawFrame(.02);
   const k=V.q,c=paper(134*k,78*k);
   c.getContext('2d').drawImage(cv,rn(k*(x-V.ex-67)),rn(k*(V.gy+V.eh+ground(x)-64)),134*k,78*k,0,0,134*k,78*k);
   __save(c,'props-fence-'+id+'-'+x+'-'+stage);
 }
 const centers=pieces.filter(p=>!pieces.some(q=>q.x===p.x-44)).map(p=>p.x+(pieces.some(q=>q.x===p.x+44)?22:0));
 for(const x of centers)show(x,'a');
 for(const [i,p] of pieces.entries()){
   const edge=(i%3-1)*15,dx=p.x+edge;
   if(!smite(dx-1,dx+1,p.y-25,p.y-9,edge>0?-1:1,1))throw Error('не достать '+p.x);
   if(p.s!=='stump'||pieces.slice(i+1).some(q=>q.s!=='ok'))throw Error('лишняя секция '+p.x);
   for(let col=0;col<p.raw.w;col++)for(let row=0;row<p.raw.h;row++)
     if(p.raw.get(col,row)&&[-16,0,16].every(r=>Math.abs(col-p.ax-r)>2))throw Error('обрывок жерди '+[id,p.x,col,row]);
   if(pieces[i+1]?.x===p.x+44){testStep(26);show(p.x+22,'b');}
 }
 testStep(3);
 check('взлетели при ударе '+id,onFence.every(r=>r.s==='fly'));
 testStep(48);
 for(const x of centers)show(x,'c');
}
