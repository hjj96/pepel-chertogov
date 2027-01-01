// Снимок преобразованного ковша нужен для независимой проверки
// центра расплава в наклоне. Ординату берём с учётом камеры.
await testPlace('forge',123);
G.foes=[];G.calm=false;
const s=northR();
function view(x,h,i,name,w=134,z=142){
  P.x=clamp(x+(x>LEVEL_W-180?-89:89),17,LEVEL_W-17);P.y=ground(P.x);
  G.cam.x=camAt(x)+(i%2?.33:-.667);G.cam.h=h-41+(i%2?.67:-.333);
  G.ft+=.31;G.t+=.31;stepFires(.31);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
  drawFrame(.016);
  const out=document.createElement('canvas'),q=V.q;
  out.width=w*q;out.height=z*q;
  out.getContext('2d').drawImage(cv,rn(q*(x-V.ex-w/2)),rn(q*(V.gy+V.eh-h-z/2)),w*q,z*q,0,0,w*q,z*q);
  __save(out,'fire-kiln-'+name+'-'+x+'-'+String(i).padStart(2,'0'));
}
const draw=g.drawImage;
let pool=null;
g.drawImage=function(c,...args){
  if(c===W.north.bucket){
    const t=g.getTransform();
    pool={x:(t.e-11*t.c)/V.q+PX(V.ex),y:(t.f-11*t.d)/V.q-V.gy-PX(V.eh)};
  }
  return draw.call(this,c,...args);
};
for(let i=0;i<5;i++){
  s.time=i*.6;s.heatT=i%2;
  view(534,64,i,'press');
  check('под молотом',lights.some(q=>q.x===534&&q.y===ground(534)-34&&q.color==='#ff7b32'));
}
for(const [i,t] of [0,.28,.41,.51,.61,.8,1.14,1.32,1.52,1.83,1.98,2.1,2.54,3,3.75].entries()){
  s.iron=3.75-t;s.poured=!!i;
  view(1096,75,i,'pour',132,169);
  const has=color=>lights.filter(q=>q.color===color);
  const a=has('#ff7220'),b=has('#ff912c'),c=has('#ff7b32');
  check('ковш · '+t,t<1.39?a.length===1&&pool&&Math.hypot(a[0].x-pool.x,a[0].y-pool.y)<.79:!a.length);
  check('струя · '+t,t>.39&&t<2?b.length===1&&b[0].x>=1066&&b[0].x<=1098&&b[0].y<=ground(1096)-4:!b.length);
  check('жёлоб · '+t,t>.6&&t<3.75?c.length===1&&c[0].x===1096&&c[0].y===rn(ground(1096))-8:!c.length);
}
for(let i=0;i<5;i++){
  G.taken['tale-forge']=i>=2;s.steam=i>=2&&i<4?3.23-1.11*(i-1):0;
  view(KILN.x,ground(KILN.x)*-1+80,i,'choir',194,198);
  check('устье поющего горна',lights.some(q=>q.x===KILN.x&&q.y===ground(KILN.x)-43&&q.color===(i>=2?'#53aed4':'#ff751b')));
}
