// Рудник VI–VIII. Крепление труб, ход тормоза и выпуск на откатке.
G.taken.railEnd=0;G.taken.rayWound=1;
const {rooms,A,B,C:low}=LOWER_PIT;
await testPlace("mine2",2526,"move",-B);
const s=northR(),q=s.cart,{x,h}=PIT_OUTLET;
G.foes=[];G.calm=false;s.legendT=0;
const ctx=W.back.getContext('2d');
const at=(x,h)=>new Uint32Array(ctx.getImageData(x,WORLD_UP-h,1,1).data.buffer)[0];
// Вводы одной трубы теперь обхватывают всю колонну и стойку первого пресса.
for(const [u,z,v] of [[rooms[1].x0+12,A+110,1],[635,A+87,-1]]){
  const rivet=u-6*v;
  for(const d of [-1,1]){
    const light=at(rivet-1,z+d*4+1)&255,shadow=at(rivet+1,z+d*4+1)&255;
    check('заклёпка хомута '+[u,z,d],light-shadow>105);
  }
  check('втулка и муфта '+u,(at(u+3*v,z)&255)>100&&at(u+6*v,z)===MINE.copper[2]);
}
// Пустой буфер не даёт фоновой стене скрыть зазор между камнями.
for(const i of [3,7]){
  const r=rooms[i],b=new Buf(r.x1+20,202),top=10,base=top+r.top-r.bot;
  const posts=[r.x0+12,...(i===7?[2472,2594,2677,2807]:[]),r.x1-12];
  pitMasonry.hall(b,r,base,top,i);
  for(const a of posts){
    for(let d=-7;d<=7;d++)for(let v=top+13;v<base-4;v++){
      if(!b.get(a+d,v))throw Error('разрыв колонны '+[i,a,d,v]);
    }
    const p=top+27;
    for(let d=-11;d<=11;d++)if(!b.get(a+d,p)||!b.get(a+d,p-1))throw Error('зазор над капителью '+a);
  }
  check('колонны встык с карнизом '+i,true);
  if(i===3){
    for(const [u,d] of [[r.x0+12,1],[r.x1-12,-1]]){
      const rivet=at(u-6*d-1,A+62);
      check('заклёпка хомута '+u,(rivet&255)>140);
    }
    for(const u of [2329,2443]){
      const lamp=LOWER_PIT.hooks.find(l=>l[0]===u&&l[1]<-A);
      check('проушина висит на трубе '+u,lamp&&lamp[1]===-A-90&&
        -lamp[1]-lamp[2]-20>64&&(at(u-1,A+100)&255)>120);
    }
  }else{
    for(const [a,z] of [[2472,2594],[2677,2807],[2807,r.x1-12]]){
      pitMasonry.crossbar(b,a,z,base-107);
      for(let u=a;u<=z;u++)for(let v=base-110;v<=base-104;v++){
        if(!b.get(u,v))throw Error('разрыв балки '+[u,v]);
      }
    }
    check('все три пролёта опёрты',true);
    const air=new Buf(x+20,160);
    pitMasonry.header(air,r.x0+12,x,116);
    for(const d of [14,27,40]){
      for(let a=r.x0+12;a<x;a++)if(!air.get(a,116-d))throw Error('труба '+[a,d]);
      check('стык труб '+d,(at(x-10,B+h+d)&255)>90);
    }
    for(let y=68;y<116;y++)if(!air.get(x,y))throw Error('разрыв коллектора '+y);
  }
}
const hold=P.cv;
function under(){
  const data=hold.getContext('2d').getImageData(0,0,hold.width,hold.height).data;
  for(let i=3;i<data.length;i+=4)if(data[i]>75)return P.oy-Math.floor(i/(4*hold.width));
  throw Error('пустой рыцарь');
}
check('пружина в гнезде',q.x===322&&s.vent===0);
hereAt(2526,B);use('вызвать');
check('звонок не открывает клапан',waitFor(()=>q.s==='summon'&&q.x>2130,390)&&!s.vent);
check('упор поднимает диск',waitFor(()=>q.s==='rest'&&q.end,230)&&s.vent>.96);
hereAt(x,B);
let gap=100,n=0,steps=new Set();
const put=northPixel;
northPixel=function(u,v,w,a,c){
  if(c==='#46220f')steps.add(v);
  return put.apply(this,arguments);
};
for(let i=0;i<83;i++){
  const t=PIT_BLEED-s.vent;
  if(i===11||i===79)stillShot('pit-vent-'+i);
  if(i%3===0){
    drawFrame(.016);
    const top=under();
    gap=Math.min(gap,h-6-rn(4*smooth(t/.095)*smooth(s.vent/.31))-top);
  }
  if(s.vent)n++;
  testStep();
}
northPixel=put;
check('пять положений диска и полное закрытие',steps.size>=4&&!s.vent&&n>55&&n<75);
const original=BAG.on.head;
for(const head of Object.keys(WEAR.head)){
  BAG.on.head=head;refit();
  for(let i=0;i<5;i++){
    testStep(5);drawFrame(.016);
    gap=Math.min(gap,h-10-under());
  }
  console.log(head,'зазор',h-10-under());
}
BAG.on.head=original;refit();
check('над гребнем есть зазор '+gap,gap>=2);
hereAt(576,A);stillShot('pit-copper-drive');
hereAt(2377,A);stillShot('pit-copper-hearth');
hereAt(PIT_RUN+40,low);stillShot('pit-copper-valve');
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
try{
  for(const z of [.68,.76])for(let i=0;i<=120;i++){
    const a=lerp(-z,z,i/120),dx=rn(Math.sin(a)*22),dy=rn(Math.cos(a)*22);
    const u=56,v=67;
    g.clearRect(0,0,112,96);
    pitLever(()=>u,()=>v+13,112,0,0,a,i>60);
    const data=g.getImageData(0,0,112,96).data;
    const alpha=(x,y)=>data[(y*112+x)*4+3];
    for(let k=0;k<=22;k++){
      const x=u+rn(dx*k/22),y=v-rn(dy*k/22);
      if(!alpha(x,y))throw Error('разрыв стержня '+[i,k,x,y]);
    }
  }
}finally{g.restore()}
console.log('ok 242 наклона рычагов, 7 вводов, пар и рыцарь',gap);
