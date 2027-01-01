// В каждой человеческой голове ищем настоящие глаза. У Астрид
// блик шапки не считается вторым глазом, у Аслауг шрам не делит зрачок.
G.taken['house-ranveig']=1;
const x=CANDLE_SEAT;
await testPlace('refuge',x-24);
for(const look of ['helga','una','courtSnorri','courtGudrun','courtAlvis','courtYorunn',
  'courtLeiv','courtRanveig','courtTumi','silkRagna','silkGeir','silkAslaug','wildTova',
  'disa','torhild','vigdis','innHost','astrid']){
  const name=LOOK[look].head,eyes=faceOf(name).eyes;
  if(eyes.length!==(name==='astrid'||name==='disa'?1:2)||
    eyes.some(e=>e.w!==2||e.h!==2||e.c!==HEADPAL.w))throw Error('размер глаз '+name);
  if(!eyes[0].soft)continue;
  for(const angle of [-16,0,16])for(const face of ['folkLook','folkMeet','folkUp','shut']){
    const h=headAt(name,angle,0,1,face);
    for(let i=0;i<h.eyes.length;i+=2){
      const u=h.eyes[i],v=h.eyes[i+1],at=(dx,dy)=>h.b.get(u+dx,v+dy);
      let count=0;
      for(let j=-3;j<=0;j++)for(let k=-2;k<=1;k++)if(at(k,j)===HEADPAL.w)count++;
      if(count!==(face==='shut'?0:face==='folkLook'?4:3))throw Error('блик '+name+' '+face);
      if(face!=='shut'&&[at(-2,-1),at(1,-1),at(-1,0),at(0,0)].some(c=>c!==HEADPAL.k))
        throw Error('тень под глазами '+name);
    }
  }
}

const paint=Actor.prototype.paint,seen=new Set();
Actor.prototype.paint=function(p,key){
  const r=paint.apply(this,arguments);
  if(this.L===LOOK.courtRanveig)seen.add(this.face+this.lastP.face);
  return r;
};
try{
  const y=ground(x);
  V.ex=x-V.w/2;
  for(const d of [-1,1]){
    for(let i=0;i<122;i++){
      G.ft+=.05;P.x=x+d*(i<14?75:24);P.y=y-(i>85?31:0);
      lights.length=0;refugeFolk('ranveig',x,y,d);
    }
    for(const f of ['folkLook','folkMeet','folkUp','shut'])check('взгляд '+d+' '+f,seen.has(d+f));
  }
}finally{Actor.prototype.paint=paint;}
