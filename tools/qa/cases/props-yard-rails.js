// Из tools/qa запустить FRAMES=1 node run.cjs props-yard-rails fire-yard props-ravens
await testPlace('barrows',90);G.foes=[];northR().bands=[];
const rails=G.props.filter(p=>p.k==='tombrail'),pairs=[];
for(const p of rails){
  const q=rails.find(t=>t.x===p.x+50);
  if(!q)continue;
  const edge=p.x+25,low=rn(ground(edge))+rn(p.y)-rn(ground(p.x));
  for(const z of [low-10,low-23]){
    // На каждом торце обе полосы имеют общую кромку по всей высоте.
    for(let i=0;i<3;i++){
      const left=p.raw.get(p.ax+24,p.ay+z+i-rn(p.y));
      const right=q.raw.get(q.ax-25,q.ay+z+i-rn(q.y));
      if(!left||!right)throw Error('разрыв ограды '+[edge,z+i]);
    }
  }
  pairs.push([p,q]);
}
check('четыре стыка двух полос',pairs.length===4);
function frame(x,n){
  G.cam.x=x+.35;G.cam.h=heightAt(x)+.65;G.shake=0;G.banner=null;
  drawFrame(.02);
  const k=V.q,c=paper(134*k,78*k);
  c.getContext('2d').drawImage(cv,rn(k*(x-V.ex-67)),rn(k*(V.gy+V.eh+ground(x)-64)),134*k,78*k,0,0,134*k,78*k);
  __save(c,'props-yard-rails-'+x+'-'+n);
}
for(const [i,pair] of pairs.entries()){
  const x=pair[0].x+25,p=pair[i%2],q=pair[1-i%2],dir=p.x<x?1:-1;
  const before=q.cv;
  frame(x,0);
  for(const n of [1,2]){
    batter(p,dir,1,{x:p.x,y:p.y-20});testStep(n===1?32:124);
    if(p.s!==(n===1?'ok':'gone')||q.s!=='ok'||q.cv!==before)
      throw Error('вторая половина ограды '+x);
    frame(x,n);
  }
}
check('левая и правая половины ломаются независимо',rails.filter(p=>p.s==='gone').length===4);
