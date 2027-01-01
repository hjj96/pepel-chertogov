// Из tools/qa запустить FRAMES=1 node run.cjs props-burials fire-oars shipcrypt
const {A,B,U,exits}=GRAVES;
const torch=belowSconce,bay=berth,bones=layDead;
let mounts=0,dead=0,shelf;
belowSconce=function(b,x,y){
  for(let u=x-12;u<=x-5;u++)for(let v=y+13;v<=y+23;v++)
    if(!b.get(u,v))throw Error('Кронштейн без опоры · '+[x,U-y,u,v]);
  mounts++;
  return torch.apply(this,arguments);
};
berth=function(b,x,y,w,h){
  shelf={x,y,w,h};
  return bay.apply(this,arguments);
};
layDead=function(b,x,y,look,opt){
  const dst=new Buf(128,75),q=shelf;
  bones(dst,64+x-q.x,62+y-q.y,look,opt);
  let base=false;
  for(let j=0;j<dst.h;j++)for(let i=0;i<dst.w;i++)if(dst.get(i,j)){
    const u=i-64,v=j-62;
    if(Math.abs(u)>=q.w/2-3||v<4-q.h||v>=0)throw Error('Кость за гранью ниши · '+[q.x,U-q.y,u,v]);
    if(v===-1)base=true;
  }
  if(!base)throw Error('Нет опоры на полку · '+[q.x,U-q.y]);
  dead++;
  return bones.apply(this,arguments);
};
await testPlace('shipcrypt',exits[0],'move',-A);
belowSconce=torch;berth=bay;layDead=bones;
check('ниши и крепления',mounts===W.flames.length&&mounts>=20&&dead===12);
for(const x of exits){
  const a=W.back.getContext('2d').getImageData(x-24,U-A-29,48,29).data;
  for(let j=0;j<29;j++)for(let i=0;i<48;i++){
    const step=Math.max(0,6-Math.floor(j/4)),edge=step*2;
    if(i>=edge&&i<48-edge&&!a[(48*j+i)*4+3])throw Error('Щель у ступени · '+[x,i,j]);
  }
}
// Неподвижные силуэты на полу. Крыса при дружбе с королём
// остаётся на месте и после того, как герой подошёл вплотную.
const used=new Set();
function put(cv,x,y,rx,ry,face=1){
  const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  for(let i=0;i<cv.width;i++)for(let j=0;j<Math.min(ry,cv.height);j++){
    if(a[4*(j*cv.width+i)+3]<180)continue;
    const u=rn(x-rx*face)+i*face+(face<0?-1:0),v=rn(y-ry)+j,k=v*LEVEL_W+u;
    if(used.has(k))throw Error('Перекрытие у ног · '+[x,u,-v]);
    used.add(k);
  }
}
for(const p of G.props)put(p.cv,p.x,p.y,p.ax,p.ay);
for(const c of G.chests){
  const b=new Buf(44,40);
  drawChest(b,22,40,0,true);drawChest(b,22,40,1,false);
  put(b.canvas(),c.x,yOf(c),22,40);
}
for(const f of G.foes){
  f.draw();put(f.cv,f.x,f.y,f.rx,f.ry,f.face);
}
for(const r of RATS){
  const b=new Buf(40,22);
  for(const up of [0,.5,1])ratArt(b,20,18,{ph:0,g:0,w:0,up,sn:0});
  b.outline(EDGE);
  put(b.canvas(),r.x,gOf(r),20,18,r.dir);
}
G.foes=[];
for(const [x,h] of [[120,A],[990,A],[1950,A],[356,B],[1888,B],[2130,B]]){
  hereAt(x,h);
  air=roomAir(6);updRooms(.45);
  G.cam.x=camAt(x)+.3;G.cam.h=h+24.7;
  stillShot('props-burials-'+x);
}
