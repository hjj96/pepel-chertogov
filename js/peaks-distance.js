'use strict';
/* Даль четырёх верхних дорог. Краска ложится при сборке земли.
   Где сходятся склоны, берём верхний контур. На снегу остаются
   широкие полосы скалы по ходу ледников, а не случайная рябь. */
function highSpurs(b,base,peaks,r,air,seed,snowLine=100){
  for(let x=0;x<b.w;x++){
    let high=12,dx=0;
    for(const [u,h,left,right] of peaks){
      const run=x-u,altitude=h-Math.abs(run)*(run<0?left:right);
      if(altitude>high){high=altitude;dx=run;}
    }
    const cut=rn(11*(vnoise(x/16,2,seed)-.5)+4*(vnoise(x/5,1,seed+7)-.5));
    const top=rn(base-high)+cut;
    for(let y=top;y<b.h;y++){
      const depth=y-top,z=base-y;
      if(z<=10){b.rect(x,y,1,b.h-y,air);break;}
      const side=dx-.17*depth+11*(vnoise(y/19,1,seed+20)-.5);
      const vein=Math.abs(side)-depth*.68,
        a=vnoise(vein/19,y/48,seed+1),n=vnoise(vein/6,y/25,seed+3);
      const snow=z>snowLine+34*(.55-a)+13*(n-.5)+Math.min(23,depth*.58);
      const k=(side>0?2:0)+Number(a+.23*n>.58)+(snow?3:0);
      b.set(x,y,mix(r[k],air,rn(12*smooth(1-(z-10)/92))/12));
    }
  }
}

/* Небольшие группы ёлок. Издали нижние лапы читаются одним
   силуэтом. Луч на правом краю идёт вдоль наклона ветки. */
function highFir(b,x,y,h,s,r){
  const R=rng(s),top=y-h;
  b.rect(x,top,1,h+1,r[0]);
  for(let i=1;i<=5;i++){
    const v=rn(h*i*.17),w=Math.max(1,rn(v*R.range(.16,.29)));
    b.poly([x,top+v*.63-2,x+w,top+v,x,top+v-1,x-w-1,top+v+1],r[0]);
    if(w>2)b.poly([x,top+v*.63-1,x+w,top+v,x+1,top+v-2],r[1]);
  }
}

/* Сруб в три четверти. Основание уходит под склон, труба начинается
   за гребнем. Дым сносит в ту же сторону, что и облака. */
function highLodge(b,x,y,r,lamp,smoke){
  const roof=y-12;
  b.rect(x-14,roof,28,21,r[0]);b.rect(x-13,roof+2,14,13,r[2]);
  b.rect(x-8,roof+5,4,9,r[0]);
  for(const u of [3,8])b.rect(x+u,roof+4,2,3,lamp);
  b.rect(x+6,roof-14,3,10,r[0]);
  b.poly([x-17,roof,x-6,roof-12,x+9,roof-12,x+17,roof],r[1]);
  b.poly([x-14,roof,x-6,roof-10,x+1,roof],r[2]);
  b.path([x-17,roof,x-6,roof-12,x+8,roof-12,x+17,roof],r[3],2);
  b.line(x-6,roof-11,x+3,roof,r[3],2);
  b.rect(x-15,roof,31,2,r[0]);
  b.set(x-6,roof-4,lamp);
  for(let i=0;i<20;i++){
    const u=x+7-rn(i*i*.064),v=roof-15-rn(i*.87);
    b.ellipse(u,v,1.3+i*.23,1.8,rgb(smoke&255,smoke>>8&255,smoke>>16&255,132-6*i));
  }
}
