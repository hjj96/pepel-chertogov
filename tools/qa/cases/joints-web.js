// Смотрим, куда входят нити колокольцев, люлек и станка Пряхи.
await testPlace("web",182);
const s=northR(),base=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
const solid=(x,y)=>!!base[4*(y*W.back.width+x)+3];
G.foes=[];G.taken.jump=G.taken.parry=1;
// На прозрачном слое стволы не могут скрыть обрыв подвеса.
const planks=new Buf(LEVEL_W,WORLD_UP+20);
for(const l of LEDGES)silkPlank(planks,l,W.silkRoof);
for(const l of LEDGES){
  const y=WORLD_UP-l.h,bolts=SILK_BOLTS[l.x0];
  check('подхвачены оба конца '+l.id,bolts[0]-l.x0<=8&&l.x1-bolts.at(-1)<=8);
  for(const x of bolts){
    const t=silkTie(W.silkRoof,x,y-4);
    if(!t||!solid(x,t))throw Error('верхний узел без опоры '+x);
    for(let v=t;v<=y-20;v++)if(!planks.get(x,v))throw Error('разрыв подвеса '+[x,v]);
    for(const a of LADDERS)if((a.h0===l.h||a.h1===l.h)&&Math.abs(x-a.x)<(silkWood(a)?14:18))
      throw Error('узел на лестнице '+[x,a.x]);
    for(const p of G.props)if(p.on===l.h){
      for(let j=1;j<=18;j++)for(let d=-5;d<=5;d++)
        if(p.raw.get(p.ax+x-p.x+d,p.ay-j))throw Error('узел за предметом '+[x,p.k,p.x]);
    }
    if(northPrizes('web').some(p=>p.h===l.h&&p.k==='captive'&&Math.abs(x-p.x)<23)||
       s.webs.some(q=>q.h===l.h&&Math.abs(x-q.x)<15))throw Error('узел за люлькой или звонком '+x);
  }
}
for(const [x,h,n] of SILK_GRAVES){
  const bottom=WORLD_UP-rn(heightAt(x))-h;
  check('подвес между настилами '+x,!LEDGES.some(l=>x+10>l.x0&&x-10<l.x1
    &&WORLD_UP-l.h<bottom&&WORLD_UP-l.h+7>bottom-n));
}
check('терраса колодца на уклоне',Array.from({length:75},(_,i)=>1875+i)
  .every(x=>solid(x,WORLD_UP-rn(heightAt(x))-1)));
for(const x of [3882,4300]){
  const y=WORLD_UP-rn(heightAt(x));
  check('обмотка не торчит за левый край камня '+x,[47,44,41].some(h=>!solid(x-12,y-h)&&solid(x-8,y-h)));
}
for(let x=3846;x<=4334;x++){
  const [u,h]=silkHook(x);
  if(!solid(u,WORLD_UP+h))throw Error('обрыв тетивы '+x);
}
for(const q of s.webs){
  const y=WORLD_UP+rn(q.y-q.high);
  check('верх звонка '+q.x,solid(q.x,y)||solid(q.x,y-1));
  if(!q.anchor)continue;
  const d=q.anchor>q.x?1:-1;
  for(let u=q.x;u!==q.anchor;u+=d){
    const v=y-rn(12*(u-q.x)/(q.anchor-q.x));
    if(!solid(u,v)&&!solid(u,v-1)&&!solid(u,v+1))throw Error('зазор в кронштейне '+u);
  }
}
hereAt(469);stillShot('joints-web-alarm');
press('light');testStep(58);
check('срезана нить',s.webs[0].cut);
stillShot('joints-web-trim');
for(const [x,h] of [[724,0],[1380,58],[1756,0],[2492,82],[3015,64],[3251,0],[3528,0],[4107,0]]){
  hereAt(x===2492?2465:x-49,h||undefined);G.cam.x=x;G.cam.h=h+39;s.legendT=0;
  stillShot('joints-web-'+x);
}
for(let j=0;j<3;j++){
  hereAt(1894);use('перебрать');
  check('отвечает струна '+j,s.song===j&&s.songT>0);
  hereAt(1962);testStep(9);s.legendT=0;
  stillShot('joints-web-harp'+j);
}
