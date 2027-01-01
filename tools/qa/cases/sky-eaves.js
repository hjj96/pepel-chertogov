// Проверяем готовый слой без дальнего неба. Дуга полёта чаши
// не должна пересекать ни один раскос или малую подвеску.
G.roam=true;G.fires.fill(true);
G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;
await testPlace('isles',AERIE.west);
const s=northR(),a=AERIE,{id}=testParts(W.back);
const joint=(name,x,y,points)=>{
  const k=id(x+points[0][0],y+points[0][1]);
  for(const [u,v] of points){
    if(!k||id(x+u,y+v)!==k)throw Error('разрыв '+[name,u,v]);
  }
  check(name,true);
};
for(const x of [a.west,a.east]){
  const y=rn(ground(x)),east=x===a.east,w=east?31:37;
  joint('звонница '+x,x,y-92,[[0,0],[0,-42],[-w,89],[w,89],[-w-14,86],[w+14,86]]);
  const Wd=80,Ht=53,L=x-40,T=y-89;
  const wood=W.back.getContext('2d').getImageData(L,T+WORLD_UP,Wd,Ht).data;
  const hits=new Set(),positions=new Set();
  g.save();
  try{
    g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
    for(let i=0;i<180;i++){
      s.eastT=s.westT=a.toll*i/179;
      G.t=i*.47;g.clearRect(0,0,Wd,Ht);
      swiftBellDraw(u=>u-L,v=>rn(v)-T,Wd);
      const bell=g.getImageData(0,0,Wd,Ht).data;
      let left=Wd;
      for(let j=6*Wd;j<Wd*Ht;j++)if(bell[4*j+3]>192){
        left=Math.min(left,j%Wd);
        if(wood[4*j+3])hits.add([j%Wd-40,Math.floor(j/Wd)].join(','));
      }
      positions.add(left);
    }
  }finally{g.restore();}
  if(hits.size)throw Error('чаша касается опоры '+x+' '+Array.from(hits).slice(0,20).join(' '));
  check('180 положений чаши '+x,!positions.has(Wd)&&positions.size>8);
}
joint('арка и подкосы',1570,rn(ground(1570)),[[0,-124],[-57,-3],[57,-3],[-44,-61],[44,-61]]);
joint('почта',a.keeper,-a.loft,[[-4,-145],[-45,-84],[45,-84],[-45,29],[45,29]]);
