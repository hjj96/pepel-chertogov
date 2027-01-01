'use strict';
/* На вытянутом телефоне над обычным горизонтом открывается ещё пол-экрана.
   Продолжаем те же слои в координатах пейзажа, не сдвигая линию земли. */
function northernSky(w,seed,sky,cloud,blur=0,dusk=false,cover=.54,h=470){
  const create=(height,from=0)=>{
    // Рельеф облака берётся на семь клеток выше, ещё две нужны
    // для чистки одиночных точек. Край не обрезает световой гребень.
    const extra=from?0:10;
    const raw=skyArt(620,height+extra,sky,seed,{cloud,cover,from:from-extra,horizon:height});
    const b=extra?new Buf(620,height):raw;
    if(extra)b.d.set(raw.d.subarray(620*extra));
    if(from){
      // Чем выше, тем холоднее и темнее. К нижней кромке цвет совпадает
      // с дневным небом вплоть до исходных клеток облаков.
      const tone=hex('#080c18');
      for(let y=0;y<height;y++){
        const d=.58*smooth((-from-y-7)/237);
        for(let x=0;x<620;x++)b.set(x,y,mix(b.get(x,y),tone,d));
      }
    }
    const cv=b.canvas();
    return blur?soften(cv,blur):cv;
  };
  const cv=create(h);
  let extension;
  cv.rim=height=>{
    if(!extension||extension.height<height){
      const size=Math.ceil((height+56)/128)*128;
      extension=create(size,-size);
    }
    return extension;
  };
  w.vault=(picture,h)=>picture.rim(h);
  if(!dusk)w.sky=cv;
  w.skyDusk=cv;
}

/* Крона над теми же лапами ели, что видны с дороги. Падение ветки
   рассчитывается от оси дерева в месте роста, с учётом наклона ствола. */
function northernPine(b,x,base,w,_top,seed,opts={}){
  const R=rng(24551+seed),lean=opts.lean??rng(seed).range(-.02,.02);
  const height=Math.min(base-17,R.int(302,406)+rn(Math.min(1,w/53)*56));
  const top=rn(base-height),neck=top+rn(61+Math.min(1,w/34)*47);
  const mid=y=>x+(base-y)*lean+Math.sin((base-y)/90+seed)*1.6;
  const length=clamp(rn(18+w*.81),22,64);
  const o={...opts,boughs:(opts.boughs||[]).filter(([a])=>base-a>neck-4)};
  // Между редкими нижними ветвями и частой хвоей недостаёт пары ярусов.
  const upper=Math.min(...o.boughs.map(([h])=>base-h),base-100);
  let side=R()<.5?-1:1;
  for(let y=upper-R.int(32,43);y>neck+4;y-=R.int(26,42)){
    o.boughs.push([base-y,side,R.int(rn(length*.79),rn(length*1.22)),side>0?'front':'']);
    side=-side;
  }
  elder(b,x,base,w,neck-9,seed,o);
  const r=opts.needle||WOODS.needle,wood=opts.r||WOODS.bark;
  // Идём от кончика к нижним ярусам. На ветру вершина не стоит
  // строго над корнями. Толщина сходится от ствола к одному пику.
  const u=mid(neck),v=mid(top);
  const span=Math.max(2,w/2*(1-(base-neck)/420*.34));
  b.poly([u-span,neck+2,v-1,top+7,v+1,top+7,u+span,neck+2],wood[2]);
  b.line(u+span*.52,neck-3,v,top+6,wood[4]);
  // У длинной свисающей лапы последние пучки хвои порой не касаются
  // соседних. Под ними идёт веточка вдоль той же дуги, что и у paw.
  const sprig=(x,y,d,l,h,t,k)=>{
    b.path([x,y,x+d*l*.5,y+h*.25-l*.07,x+d*l*.75,y+h*.5625-l*.05,x+d*l,y+h,x+d*l,y+h+2],r[0]);
    paw(b,x,y,d,l,h,t,r,k,R);
  };
  for(let i=11;i>=1;i--){
    const t=i/11,at=rn(lerp(top+4,neck+5,t)),dx=mid(at);
    for(const dir of [-1,1]){
      const len=(3+length*Math.pow(t,.81))*R.range(.73,1.26);
      sprig(dx,at+R.int(-3,4),dir,len,len*R.range(.34,.55),clamp(len*.33,3,14),R.int(1,3));
    }
    if(i>1)sprig(dx+R.int(-2,2),at-4,R()<.5?-1:1,length*t*.42,length*t*.52,clamp(t*11,3,13),1);
    if(i>=8){
      const d=i%2===0?1:-1;
      sprig(dx,at+R.int(9,24),d,length*R.range(.45,.67),length*R.range(.52,.78),R.int(11,15),1);
    }
  }
  b.line(v,top,v,top+15,r[2]);
  b.line(v-1,top+4,v-3,top+13,r[1]);b.line(v,top+2,v+5,top+15,r[3]);
  return {x,mid,top,neck,base,w};
}
