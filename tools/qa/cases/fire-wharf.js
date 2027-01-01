// Подвижный свет закрывается не прямоугольником, а точным контуром
// настила, свай и берегов. Проверяем собранный слой в разные моменты.
await testPlace('holm2',147);
G.foes=[];
const s=northR(),fire=northFires('holm2')[0].i,time=G.t;
s.helmsman=null;G.fires[fire]=true;
g.save();g.setTransform(1,0,0,1,0,0);
for(const [a,z] of [[0,247],[1518,2056]]){
  const origin=Math.max(0,a-12),w=z-origin+12,h=48;
  const X=x=>rn(x)-origin,Y=y=>rn(y);
  V.ex=origin;
  const front=W.front.getContext('2d').getImageData(origin,FRONT_UP,w,h).data;
  for(let x=a+12;x<z-5;x+=39)for(let y=2;y<h;y++)
    if(!front[(X(x)+w*y)*4+3])throw Error('разрыв сваи · '+x);
  function paint(t,on){
    G.t=t;G.fires[fire]=on;
    g.clearRect(0,0,w,h);
    LAND.mid(X,Y,w);g.drawImage(W.front,-origin,-FRONT_UP);
    return g.getImageData(0,0,w,h).data;
  }
  const ref=paint(0,true);
  if(!a){
    const dark=paint(0,false);
    check('у костра видна дорожка на воде',ref.some((v,i)=>v!==dark[i]));
  }
  let moving=0;
  for(let j=1;j<=240;j++){
    const px=paint(j*.157,true);
    for(let i=0;i<px.length;i+=4){
      if(px[i+3]!==255)throw Error('щель между насыпью и причалом · '+[a,j,i]);
      if(px[i]===ref[i]&&px[i+1]===ref[i+1]&&px[i+2]===ref[i+2])continue;
      if(front[i+3]===255)throw Error('блик поверх опоры · '+[a,j,i]);
      moving++;
    }
  }
  check('240 тактов ряби · '+a+'–'+z,moving>1000);
}
G.t=time;g.restore();
// Сверяем настоящие пиксели плывущей рыбы и обеих вещей на пирсе.
// Оставляем вокруг бочки и фонаря хотя бы один пиксель просвета.
const x0=1558,y0=-135,w=197,h=153,mask=new Uint8Array(w*h);
const items=G.props.filter(p=>p.x>1600&&p.x<1760&&['lamp','keg'].includes(p.k));
check('фонарь и бочка на месте',items.length===2);
for(const p of items){
  const c=p.cv,px=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  for(let j=0;j<c.width*c.height;j++)if(px[4*j+3]>64){
    const x=rn(p.x)-x0-p.ax+j%c.width,y=rn(p.y)-y0-p.ay+Math.floor(j/c.width);
    for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)mask[x+a+w*(y+d)]=1;
  }
}
hereAt(1560);testStep(16);use('сеть');
const draw=g.drawImage,fish=document.createElement('canvas'),u=fish.getContext('2d');
fish.width=w;fish.height=h;u.imageSmoothingEnabled=false;
let n=0,last;
g.drawImage=function(c){
  if(c!==WORKS['salt-fish'])return;
  const m=g.getTransform();
  u.resetTransform();u.clearRect(0,0,w,h);u.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);
  u.drawImage(...arguments);
  const a=rn(m.e)-16,d=rn(m.f)-16,px=u.getImageData(a,d,32,32).data;
  for(let j=0;j<1024;j++)if(px[4*j+3]>64&&mask[a+(j%32)+w*(d+(j>>5))])
    throw Error('плавник задел вещь · '+[n,m.e+x0,m.f+y0]);
  n++;last=[m.e+x0,m.f+y0];
};
g.save();g.setTransform(1,0,0,1,0,0);
for(let i=0;i<160;i++){
  northStoryDraw(x=>rn(x)-x0,y=>rn(y)-y0,w);
  testStep();
}
g.restore();g.drawImage=draw;
check('полный прыжок и всплеск у борта · '+n,n===156&&s.sea&&last[0]===1693&&last[1]===0);
for(const x of [248,1518,1744,2056]){
  hereAt(x-31);testStep(16);G.cam.x=camAt(x)+.33;G.cam.h=-24.67;
  G.tip=G.banner=G.hint=null;G.cards=[];s.legendT=0;
  testShot('fire-wharf-'+x);
}
