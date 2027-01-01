// Проверяем отдельные слои, чтобы дальняя крыша не заполняла щели в ближней.
for(const id of ['helga','snorri','tumi'])G.taken['house-'+id]=1;
await testPlace('refuge',750);
const plot=id=>W.refuge.plots.find(q=>q.id===id);
const shop=plot('snorri'),smith=plot('alvis'),hut=plot('helga');
const timber=ramp('#342527 #4c312a #6b4230 #92583a #ba8053 #e7af73');
for(const i of [-65,63]){
  const a=hut.cv.getContext('2d').getImageData(hut.u+i-3,hut.v-78,7,5).data;
  check('головка стойки под дёрном '+i,!new Uint32Array(a.buffer).some(c=>timber.includes(c)));
}
hereAt(655);G.cam.x=camAt(745);stillShot('court-awning');
const x=shop.x+12,y=shop.y,w=shop.awning.width,edge=(w>>1)+1;
const lower=new Set();
let first;
g.save();
try{
  g.setTransform(1,0,0,1,0,0);
  for(let i=0;i<48;i++){
    G.ft=i*Math.PI/48;V.ex=x-115+(i%7)/7;V.eh=138-V.gy-y-(i%9)/9;
    const u=x-Math.floor(PX(V.ex)+1e-6),v=V.gy+y+Math.ceil(PX(V.eh)-1e-6);
    lights.length=0;g.clearRect(0,0,205,158);refugeScene(false);
    const top=new Uint32Array(g.getImageData(u-edge,v-98,w,10).data.buffer);
    first??=top;
    if(top.some((c,j)=>!c||c!==first[j]))throw Error('разрыв в пазу навеса '+i);
    const hem=new Uint32Array(g.getImageData(u-1,v-78,1,18).data.buffer);
    lower.add(hem.lastIndexOf(hex('#f4ba50')));
    if(!lights.some(q=>q.x===x-55&&q.y===y-58&&q.r===48)||
       new Uint32Array(g.getImageData(u-55,v-58,1,1).data.buffer)[0]!==hex('#fffad4'))
      throw Error('светильник на стойке '+i);
  }
}finally{g.restore();}
check('закреплён верх, движутся кисти',lower.size===5&&!lower.has(-1));
const pixel=northPixel;
const X=a=>rn(a)-TUMI_SEAT+22,Y=b=>rn(b)-ground(TUMI_SEAT)+83;
const fx=X(smith.x)-smith.u,fy=Y(smith.y)-smith.v;
const roof=smith.cv.getContext('2d').getImageData(-fx,-fy,55,24).data;
for(const hasShop of [0,1]){
  G.taken['house-alvis']=hasShop;
  hereAt(1275);G.cam.x=camAt(1330);stillShot('court-tower-'+hasShop);
  const positions=new Set();
  try{
    for(let i=0;i<45;i++){
      const support=new Set();
      northR().bells=[Math.max(0,.74-i/60)];
      let attached=false;
      northPixel=(u,v,w,h,c)=>{
        if(c==='#332126')attached=true;
        if(c==='#38241e'&&u<12)positions.add(u);
        for(let a=u;a<u+w;a++)for(let b=v;b<v+h;b++){
          if(!attached)support.add(100*b+a);
          else if(b>=4&&(support.has(100*b+a)||hasShop&&roof[4*(b*55+a)+3]))
            throw Error('подвес колокола задел дерево '+[i,a,b]);
        }
      };
      courtTower(X,Y,G.ft);
    }
  }finally{northPixel=pixel;}
  check('свободный ход первого колокола '+hasShop,positions.size===3);
}
