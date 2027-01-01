// Клирос. Перехватываем проекцию колокола и обеих ветвей его подвеса.
// Проверяем растровое соединение осей, цепи, ушей и лестницы в проломе.
G.roam=true;G.taken.jump=G.taken.parry=1;
await testPlace("bone",1373,'move',-NAVE.A-37);G.foes=[];
const s=northR(),draw=g.drawImage,chain=chainTo,pulleys=[new Set(),new Set()];
const a=26,r=a+NAVE_BELL-NAVE_CORD,y=170;
const part=document.createElement('canvas');part.width=r+64;part.height=y+18;
const ctx=part.getContext('2d');
const links=[];
let bell,frames=0;
g.drawImage=function(c){
  if(c===naveBellArt())bell=g.getTransform();
  if(c===pulleyArt()){
    const m=g.getTransform();
    if(m.f!==y-148.5||![a+.5,r+.5].includes(m.e))throw Error('смещение блока');
    pulleys[+(m.e>r)].add(m.a);
  }
  return draw.apply(this,arguments);
};
chainTo=(x,z,u,v)=>{links.push({x,z,u,v});chain(x,z,u,v);};
let last=y-136;
function sample(rest=false){
  links.length=0;bell=null;
  g.save();g.resetTransform();g.imageSmoothingEnabled=false;
  g.clearRect(0,0,part.width,part.height);
  if(!naveChain.off)g.drawImage(ladArt(naveChain),r-13,y-4);
  naveLoftDraw(s,x=>x-NAVE_CORD+a,z=>z+NAVE.A+y);
  g.restore();
  ctx.clearRect(0,0,part.width,part.height);
  ctx.drawImage(g.canvas,0,0);
  const {id}=testParts(part,y);
  const block=id(r,-149);
  if(!block||links.length!==2)throw Error('подвесы '+frames);
  if(!frames&&id(a,-65)!==block)throw Error('шнур не доходит до барабана');
  for(const [i,{x,z,u,v}] of links.entries()){
    const d=i?8:-8;
    if(x!==r+d+.5||z>y-144||z<y-149||id(r+d,-142)!==block)throw Error('скоба '+[frames,x,z]);
    if(!G.taken.sunkenBell){
      const U=bell.e+d*bell.a+6*bell.c,V=bell.f+d*bell.b+6*bell.d;
      if(Math.abs(u-U-.5)>1e-4||Math.abs(v-V)>1e-4||id(r,rn((v-y)+28))!==block)throw Error('ухо '+[frames,i,u,v]);
    }else{
      if(bell||id(r+d,v-y)!==block||u!==r+d+.5)throw Error('оторвалась цепь '+frames);
      if(rest&&(v!==y-4||id(r+d,0)!==block))throw Error('стык у лестницы');
    }
  }
  const h=(links[0].v+links[1].v)*.5;
  if(h<last-.1||h>last+8)throw Error('скачок нижней скобы '+[frames,h,last]);
  last=h;frames++;
}
hereAt(1373,NAVE.A+37);P.face=1;
sample();press('light');check('развязан узел',waitFor(()=>s.bell>0,30));
G.slow=1.6;
while(frames<184&&!G.taken.sunkenBell){sample();testStep();}
check('открылась шахта',G.taken.sunkenBell&&!naveChain.off);
for(let n=0;n<27;n++){sample(n>18);testStep();}
g.drawImage=draw;chainTo=chain;
check('поворот двух блоков · '+frames,pulleys.every(p=>p.size>36));
hereAt(NAVE_BELL,NAVE.A);use('спуститься');
check('спуск по уцелевшим ветвям',waitFor(()=>P.state==='move'&&P.y===-NAVE.B,310));
