// Под первым разрывом висят два обломка. За полный порыв ветра
// у каждой перекладины остаётся ровно одна связь с верхним настилом.
await testPlace("isles",276);
const l=W.north,[left,right]=l.fray,x0=left[0]-26,y0=-20;
const canvas=document.createElement('canvas'),w=74,h=75;
canvas.width=w;canvas.height=h;
const c=canvas.getContext('2d'),back=W.back.getContext('2d');
for(const [x,y] of l.fray)check('петля у опоры · '+x,back.getImageData(x,WORLD_UP+y,1,1).data[3]);
let min=Infinity,span=new Set();
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(let n=0;n<360;n++){
 G.t=n*TAU/(360*1.78);
 g.clearRect(0,0,w,h);
 swiftRigging(l,x=>x-x0,y=>y-y0,w);
 c.clearRect(0,0,w,h);c.drawImage(cv,0,0,w,h,0,0,w,h);
 const q=testParts(canvas,0),at=([x,y])=>q.all[q.id(x-x0,y-y0)-1];
 const a=at(left),b=at(right);
 if(q.all.length!==2||!a||!b||a===b||a.sz<120||b.sz<120)throw Error('разрыв или перехлёст · '+n);
 min=Math.min(min,b.x0-a.x1-1);
 span.add(a.x1);
}
g.restore();
check('зазор между перекладинами · '+min,min>=1&&span.size>4);
