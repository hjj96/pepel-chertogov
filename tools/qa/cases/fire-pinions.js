// Общий радиус не означает одинаковое число зубьев. В том числе
// Горнило и станции Рудника должны запрашивать разные медные звёздочки.
await testPlace("mine2",2526,"move",-LOWER_PIT.B);G.foes=[];
const s=northR(),B=LOWER_PIT.B;
const other=cogWheel(7,8,1),big=cogWheel(17,14),small=cogWheel(7,6,1);
check('разные венцы',small!==other&&other===cogWheel(7,8,1)&&small===cogWheel(7,6,1)&&cogWheel(21,15)!==cogWheel(21,12));
const draw=g.drawImage,pose=new Map();
g.drawImage=function(c){
 if(c===big||c===small)pose.set(c,g.getTransform());
 return draw.apply(this,arguments);
};
const ink=c=>{
 const t=pose.get(c);
 g.resetTransform();g.clearRect(0,0,92,58);
 g.translate(t.e,t.f);g.rotate(Math.atan2(t.b,t.a));draw.call(g,c,-c.width/2,-c.height/2);
 g.resetTransform();
 return g.getImageData(0,0,92,58).data;
};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
let n=0,peak=0;
for(const [x,d] of [[275,1],[2570,-1]])for(let i=0;i<180;i++){
  const X=u=>u-x+45-d*13,Y=v=>v+B+94;
  s.railTick=i*TAU/(180*14*.88);
  pose.clear();pitRailBack(s,X,Y,92,X,Y);
  for(const [cv,u] of [[big,x],[small,x+d*27]]){
    const t=pose.get(cv);
    if(!t||t.e!==X(u)||t.f!==28)throw Error('смещение оси '+[x,i]);
  }
  const b=ink(big),a=ink(small);
  let overlap=0,touch=0;
  for(let j=3;j<a.length;j+=4)if(a[j]){
    if(b[j])overlap++;
    else if(b[j-4]||b[j+4]||b[j-368]||b[j+368])touch++;
  }
  if(!overlap&&!touch)throw Error('венцы разошлись '+[x,i]);
  if(overlap>4)throw Error('зубцы наложились '+[x,i,overlap]);
  peak=Math.max(peak,overlap);n++;
}
g.restore();g.drawImage=draw;
check('зацепление на обеих станциях · '+n+' · до '+peak+' пикселей контура',n===360);
