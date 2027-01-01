// За один оборот кривошипа проверяем оба крайних положения молота,
// зацепление колёс и просвет перед неподвижными подвесами.
await testPlace("forge",534);
const Y=rn(ground(534)),{id}=testParts(W.back);
for(const x of [459,609]){
  check("крюк до кровли "+x,id(x,Y-90)&&id(x,Y-90)===id(x,Y-126));
}
check("подшипник на перекладине",id(488,Y-57)&&id(488,Y-57)===id(490,Y-94));
const wheel=cogWheel(21,12),small=cogWheel(13,8,1),drive=cogWheel(18,9);
const draw=g.drawImage,centres=new Map(),W0=170,H0=84;
g.drawImage=function(src,...p){
  if(src===wheel||src===small||src===drive)centres.set(src,g.getTransform());
  return draw.call(this,src,...p);
};
const ink=c=>{
  const t=centres.get(c);
  g.resetTransform();g.clearRect(0,0,W0,H0);
  g.translate(t.e,t.f);g.rotate(Math.atan2(t.b,t.a));
  draw.call(g,c,-c.width/2,-c.height/2);
  return g.getImageData(0,0,W0,H0).data;
};
let peak=0;
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
try{
  for(let i=0;i<384;i++){
    centres.clear();g.resetTransform();
    slagHammer({time:i/120},x=>x-449,y=>rn(y)-Y+120);
    for(const [cv,x,y,r] of [[wheel,490,26,25],[small,488,63,17],[drive,582,26,22]]){
      const t=centres.get(cv);
      if(t.e!==x-449||t.f!==y||x-r<=460||x+r>=608)throw Error('ось у цепи '+[x,i]);
    }
    const l=ink(wheel),p=ink(small);
    let touch=0,overlap=0;
    for(let k=4*W0*44+3;k<4*W0*54;k+=4)if(l[k]){
      if(p[k])overlap++;
      else if(p[k-4]||p[k+4]||p[k-W0*4]||p[k+W0*4])touch++;
    }
    peak=Math.max(peak,overlap);
    if(!touch&&!overlap||overlap>1)throw Error('зубья колёс '+[i,touch,overlap]);
  }
}finally{g.restore();g.drawImage=draw;}
check('384 фазы · касание контуров не больше одного пикселя',peak<=1);
