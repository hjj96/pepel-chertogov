// Проверяем настоящую укладку четырёх панорам. Непрозрачные пиксели
// ближайшей скрывают дальнюю. Достаточно проверить каждую вторую клетку.
const route={
  inn:[1060,3350,5790],harvest:[788,2590,4860],barrows:[1120,3320,4670],
  wild:[650,3270,4620],web:[670,2390,4060],ford:[360,670,1080]
};
const paint=g.drawImage,keys=['far','near','hill','mid'];
let layers,seen;
g.drawImage=function(c,x,y){
  const i=layers?.findIndex(q=>q.cv===c)??-1;
  if(i>=0)seen[i]=[x-V.fx,y-V.fy];
  return paint.apply(this,arguments);
};
G.roam=true;G.taken.jump=G.taken.parry=1;
for(const [id,path] of Object.entries(route)){
  if(__areas.length&&!__areas.includes(id))continue;
  G.taken['guide-'+id]=1;
  await testPlace(id,path[0]);
  G.calm=true;G.foes=[];G.traps=[];
  const visible=[0,0,0,0];
  layers=keys.map(k=>{
    const cv=W[k],w=cv.width,h=cv.height;
    const rgba=cv.getContext('2d').getImageData(0,0,w,h).data;
    for(let i=0;i<w;i++){
      if(rgba[i*4+3]>16)throw Error('срез силуэта '+[id,k,i]);
      if(rgba[4*((h-2)*w+i)+3]<224)throw Error('щель в основании '+[id,k,i]);
    }
    // На самой дальней панораме луна не касается гор. На остальных
    // крупные силуэты должны соединяться со склоном или урезом воды.
    if(k!=='far'){
      const loose=testParts(cv,h).all.find(t=>t.y1< -2&&t.sz>32&&t.x0>0&&t.x1<w-1);
      if(loose)throw Error('без опоры '+[id,k,loose.x0,loose.y0+h,loose.sz]);
    }
    return {cv,w,h,rgba};
  });
  for(const x of path){
    hereAt(x);let last;
    for(const i of [-1,0,1]){
      G.cam.x=x+i*71.5;G.cam.h=heightAt(x)+i*21;
      G.shake=G.kx=G.ky=0;G.tip=G.banner=G.hint=null;G.cards=[];
      seen=[];drawFrame(.016);
      if(!keys.every((_,j)=>seen[j]))throw Error('нет слоя '+[id,x,i]);
      if(last){
        let prior=0;
        for(const [j,[u,v]] of seen.entries()){
          const dx=last[j][0]-u,dy=v-last[j][1];
          if(!(dx>prior+1&&dx<71&&dy>0&&Math.abs(dy-dx*21/71.5)<1.5))
            throw Error('параллакс '+[id,x,i,keys[j],dx,dy]);
          prior=dx;
        }
      }
      last=seen;
      for(let v=0;v<V.gy;v+=2)for(let u=0;u<V.w;u+=2){
        for(let j=3;j>=0;j--){
          const {w,h,rgba}=layers[j],a=rn(u-seen[j][0]),t=rn(v-seen[j][1]);
          if(a<0||a>=w||t<0||t>=h||rgba[4*(t*w+a)+3]<128)continue;
          visible[j]++;break;
        }
      }
      __save(cv,'distance-'+id+'-'+x+'-'+(i+1));
    }
  }
  check(id+' · открытые участки всех планов '+visible.join(', '),visible.every(n=>n>V.w));
}
g.drawImage=paint;
