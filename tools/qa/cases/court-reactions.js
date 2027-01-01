// Проверяем готовый кадр. Приветствие должно закончиться, даже если
// игрок остался у лавки или прошёл за спину собеседника.
await testPlace('refuge',512);
const s=northR(),T=G.taken,x=512,y=ground(x);
P.hp=maxHp()*.3;BAG.goods.cake=1;
Object.assign(T,{skyReply:1,lastOar:1,scarlet:1,sonToken:1,pupSafe:1,lies:3,
  ['edge-'+BAG.arm]:5,['rune-'+BAG.arm]:1});
G.stain={n:123};
check('Хельга замечает рану',courtGossip('helga',0).includes('рану'));
check('Лейв помнит долг',courtGossip('leiv',1).includes('девяносто'));
s.mallet={rest:1};s.diceResult={at:1,win:true};
V.ex=x-64;V.eh=80-V.gy-y;V.q=1;V.fx=V.fy=0;
g.setTransform(1,0,0,1,0,0);
const actors=new Set(),paint=Actor.prototype.paint;
Actor.prototype.paint=function(...args){
  actors.add(this);return paint.apply(this,args);
};
let poses=0;
function inspect(id,mood){
  actors.clear();
  const seen=new Set(),late=new Set();
  for(let i=-1;i<=88;i++){
    const t=i*.05,d=i<0?90:i<21?32:-32;
    P.x=x+d;P.y=y;G.ft=G.t=1+t;
    s.bellTime=Math.max(0,1.38-t);s.tapT=Math.max(0,.72-t);
    s.mail=Math.max(0,4-t);s.castTime=Math.max(0,5.1-t);
    s.bells=[];s.bells[4]=Math.max(0,.74-t);
    lights.length=0;g.clearRect(0,0,128,100);
    refugeFolk(id,x,y,Math.sign(d));
    const pixels=new Uint32Array(g.getImageData(0,0,128,100).data.buffer);
    for(const a of actors){
      const p=a.lastP,r=rigOf(a.rx,a.ry,p,a.L),f=a.face;
      const left=farX(a.x-a.rx*f-V.ex)+(f<0?-1:0),top=farY(V.gy+V.eh+a.y-a.ry);
      const b=r.HT.b;
      for(let v=0;v<b.h;v++)for(let u=0;u<b.w;u++){
        const c=b.get(u,v);
        if(litEye(c)&&pixels[left+f*(r.gx+u)+(top+r.gy+v)*128]!==c)
          throw Error('закрыт глаз '+id+' '+t+' '+f);
      }
      seen.add(p.face);
      if(t>3.32)late.add(p.face);
      if(id==='vigdis'&&t>.15&&t<3.96&&r.armed)throw Error('письмо осталось в руке');
      if(id==='innHost'&&i>2&&a.ry-a.hand[1]>20)throw Error('тост при виде оберега');
      poses++;
    }
  }
  check(id+' · '+mood,seen.has(mood));
  if(!['leiv','innHost','disa','yorunn'].includes(id))
    check(id+' · жест окончен',!late.has(mood));
}
try{
  for(const [id,mood] of Object.entries({
    ferrier:'doubt',helga:'folkSad',una:'folkGlad',snorri:'folkGlad',gudrun:'folkGlad',alvis:'glad',
    yorunn:'shut',dice:'mad',leiv:'folkSad',tumi:'folkUp',ranveig:'folkSad',disa:'folkUp',
    torhild:'folkGlad',vigdis:'folkUp',silkRagna:'folkKeen',silkGeir:'folkSad',silkAslaug:'folkWink',
    tova:'folkGlad',innHost:'folkSad',astrid:'folkUp'
  }))inspect(id,mood);
  check(poses+' поз',poses>1800);
  // Гейр бережёт отвар, когда рыцарь цел или уже выпил свою склянку.
  for(const used of [false,true]){
    s.once['bundle-silkGeir']=used;P.hp=used?1:maxHp();
    actors.clear();
    for(let i=0;i<60;i++){
      G.ft=10+Number(used)*5+i*.05;P.x=x+32;
      refugeFolk('silkGeir',x,y,1);
      const a=[...actors][0];
      if(a.lastP.face==='folkSad'||a.ry-a.hand[1]>24)throw Error('лишний отвар');
    }
  }
  T.sonHome=1;actors.clear();let high=0;
  for(let i=0;i<117;i++){
    G.ft=20+i*.05;
    refugeFolk('innHost',x,y,1);
    const a=[...actors][0];
    if(a.ry-a.hand[1]>30){
      if(i>57)throw Error('повтор тоста');
      high++;
    }
  }
  check('Халль поднимает кружку за Вига',high>24);
}finally{Actor.prototype.paint=paint;}
