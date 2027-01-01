// Изба Хельги. Опорная лапа не уезжает с камня. Задняя не проходит
// сквозь сруб, даже если приказ сесть застал её на весу.
await testPlace("bog",HELX+24,"move",-DECK);G.foes=[];
const q=HUT,draw=g.drawImage,leg=hutLeg,puff=smokeAt,dust=FX.dust;
const pipe=hutArt().getContext('2d').getImageData(120,50,3,29).data;
check('край трубы на дерновом скате',pipe.every((v,i)=>i%4!==3||v>0));
for(const [d,seed] of [[-1,901],[1,902]]){
  const b=new Buf(128,58);boulderOf(b,64,47,46,21,seed,{moss:.6});
  check('пятка и три когтя на валуне · '+seed,
    [[0,20],[d*19,13],[d*8,10],[-d*15,12]].every(([x,h])=>b.get(64+x,50-h)));
}
let body,chimney,lower,strap,n=0,steps=0,high=0,low=0,last;
const feet=[];
g.drawImage=function(c,x,y){
  if(c===legCv){
    if(!body)lower={x,y,parts:testParts(c,0)};
    else strap={x,y,parts:testParts(c,0)};
  }
  if(c===hutArt())body={x:x+84,y:y+HUTB-4};
  return draw.apply(this,arguments);
};
hutLeg=function(b,hip,foot,d,lift){feet.push({hip,foot,d,lift});leg.apply(this,arguments);};
smokeAt=function(X,Y,x,y){chimney={x:X(x),y:Y(y)};};
FX.dust=function(x,a,b,c,y){
  if(a===5&&b===12&&c===12&&y===-18){
    if(x!==HUTX+30||hutLift(q))throw Error('пыль не у когтей');
    steps++;
  }
  dust.apply(this,arguments);
};
function sample(i){
  const X=x=>rn(x)-HUTX+111+i%3,Y=y=>rn(y)+211+i%4;
  body=chimney=lower=strap=null;lights.length=feet.length=0;
  g.save();g.resetTransform();drawHut(X,Y,260,1/60);g.restore();
  const lamp=lights.find(l=>l.color==='#ffb45a');
  if(!lamp||X(lamp.x)!==body.x+17||Y(lamp.y)!==body.y-27)throw Error('окно '+i);
  if(!chimney||chimney.x!==body.x+33||chimney.y!==body.y-104)throw Error('труба '+i);
  if(feet.length!==2||!strap||!lower)throw Error('не хватает осей');
  for(const {hip:[x,y],foot:[u,v],d,lift} of feet){
    if(lower.x+x!==body.x+d*30||lower.y+y!==body.y+10||lower.x!==strap.x||lower.y!==strap.y)
      throw Error('паз '+[i,d]);
    const id=lower.parts.id(x,y);
    if(!id||id!==lower.parts.id(rn(u),rn(v))||!strap.parts.id(x,y-5)||
       !strap.parts.id(x,y-12)||id!==lower.parts.id(x,y-4))throw Error('стык '+[i,d]);
    if(d<0||!lift){
      if(u!==101+(d<0?-34:30)||v!==110)throw Error('пятка '+[i,d]);
    }else if(q.sat===1||lower.y+v-body.y<26)throw Error('прижало лапу '+i);
  }
  high=Math.max(high,q.dy);low=Math.min(low,q.dy);n++;
}
hereAt(HELX+24,DECK);
Object.assign(q,{itch:0,sitT:0,sat:0,hop:0,wait:0});
HELGA.sn=100;HELGA.sneeze=0;
for(let i=0;i<513;i++){
  if(i===182)q.wait=0;
  if(i===229){HELGA.talk=1.8;HELGA.bark=SITLINE;}
  if(i===260)q.wait=0;
  if(i===469)HELGA.sneeze=1;
  testStep();
  const pos=hutToes(q,hutLift(q));
  if(last&&Math.hypot(pos[0]-last[0],pos[1]-last[1])>3)throw Error('рывок '+i);
  last=pos;
  if(i%9===0||[228,229,249,258,259,260,484,512].includes(i))sample(i);
}
g.drawImage=draw;hutLeg=leg;smokeAt=puff;FX.dust=dust;
check('обычная посадка и прерванный подъём · '+n,steps===2&&high>=5&&low<=-22);
for(const berry of BERRIES)G.taken[berry.id]=1;
hereAt(HELX+24,DECK);use('морошку');
check('у двери',waitFor(()=>G.taken.helga===2&&P.state==='move',240)&&!P.air);
stillShot("fire-helga");
