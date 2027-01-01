// Смотрим именно место загиба шнура. Оба дальних конца также
// достают до земли, поэтому общей связности силуэта недостаточно.
for(const k of ['helga','leiv','ferrier','una'])G.taken['house-'+k]=1;
await testPlace("refuge",405);
function plot(id){
  const {cv,u,v}=W.refuge.plots.find(q=>q.id===id);
  const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  return (x,y,iron=false)=>{
    const i=4*((v+y)*cv.width+u+x);
    return a[i+3]>160&&(!iron||a[i+2]>a[i]&&a[i+1]>a[i]);
  };
}
const tent=plot('leiv'),herbs=plot('helga'),mast=plot('ferrier');
for(const [x,y] of [[-58,-61],[51,-60]]){
  check('шнур Хельги, шляпка '+x,herbs(x,y,true)&&herbs(x,y-1,true)&&herbs(x-Math.sign(x)*2,y));
}
for(const s of [-1,1]){
  let full=true;
  for(let i=10;i<=14;i++)full&&=tent(i*s,-56,true);
  check('оттяжка до стропила '+s,full&&tent(14*s,-55)&&tent(15*s,-55));
}
let arm=true;
for(let i=-36;i<=-28;i++)arm&&=tent(i,-37,true);
for(let j=-36;j<=-28;j++)arm&&=tent(-36,j,true);
check('фонарь под пологом и скоба',arm);
for(const x of [32,66])for(let y=-99;y<=-87;y++){
  if(!mast(x,y))throw Error('разрыв подвеса сети '+[x,y]);
}
check('оба подвеса сети до реи',mast(32,-99)&&mast(66,-99));
for(const x of [405,210,1780]){
  hereAt(x-76);testStep(16);stillShot('fire-cord-'+x);
}
