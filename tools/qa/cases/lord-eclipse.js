/* На арене проверяем взмах, марево и обе фазы боя. Настоящая
   Полудница меняет положение, копии повторяют поворот и прыжок. */
await testPlace('harvest',6092);
const f=G.foes.find(v=>v.saga==='noon');
G.foes=[f];G.god=true;G.inBoss=true;G.bossDead=false;
f.rouse();
function advance(fn,n){
  for(let i=0;i<n&&!fn();i++){testStep();if(i%5===0)drawFrame(5/60);}
  return fn();
}
const at=(state,t=.01,n=220)=>advance(()=>f.state===state&&f.anim>=t,n);
const shoot=name=>testShot('eclipse-'+name);
check('Полудница за воротами',at('wind',.51));
shoot('noon');
check('Широкая дуга',at('attack',.31));
shoot('cut');
check('Срезаны настоящие колосья',northR().grain.has(Math.floor((f.x+f.face*48)/4)));
check('Рывок',at('wind',.82)&&f.action==='rush');
shoot('rush');
check('За рывком есть окно',at('recover'));
f.hurt({dmg:400,poise:0});
check('Два двойника',f.copies.length===2&&f.phase===2);
const row=[...f.copies,f],shade=northR();
check('Подняла руку',at('change',.35)&&shade.dark>.05&&shade.dark<.4);
shoot('change');
check('Затмение',at('change',.93)&&shade.dark>.72);
shoot('dusk');
const separated=()=>row.every(a=>a.x>=ARENA.x0&&a.x<=ARENA.x1&&row.every(b=>a===b||Math.abs(a.x-b.x)>50));
check('Миражи не сливаются у стены',separated());
check('Марево',at('move',.21)&&f.vanish>.56);
shoot('heat');
const before=f.x;
check('Появилась за спиной',at('wind',.1)&&f.shifted&&f.x!==before&&Math.abs(f.x-P.x+P.face*54)<2);
shoot('appear');
check('Трое в замахе',at('wind',.92));shoot('wind');
check('Двойники в той же фазе замаха',row.every(a=>a.state===f.state&&a.anim===f.anim)&&separated());
check('Удар',at('attack',.32));shoot('attack');
check('После удара',at('move',.02));shoot('move');
check('Прыжок',advance(()=>f.action==='leap'&&f.lift<-48,300));shoot('leap');
check('Копии следуют в прыжке',row.every(a=>Math.abs(a.y-ground(a.x)-f.lift)<.1));

/* На прозрачном слое считаем только свет и тень. */
Object.assign(f,{x:P.x+23,y:ground(P.x+23),face:-1,lift:0,state:'move',vanish:0,t:0,anim:0});
const save={...V};
Object.assign(V,{ex:P.x-180,gy:116-f.y,eh:0,fx:0,fy:0,q:1});
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
const light=t=>{
  f.duelT=t;
  for(let i=0;i<6;i++){G.ft+=.07;sagaLordArt(f);}
  g.clearRect(0,0,410,142);
  sagaLordArt.eclipse(f);
};
const alpha=(x,y,w,h)=>{
  const d=g.getImageData(x,y,w,h).data;
  let n=0;
  for(let i=3;i<d.length;i+=4)if(d[i]>84)n++;
  return n;
};
light(.32);
for(const a of row){
  const x=rn(a.x-V.ex);
  check('Глаза Полудницы светятся во тьме',alpha(x-9,78,18,14)>2);
  check('Лезвие косы светится во тьме',alpha(x+(a.face<0?-61:8),36,53,35)>20);
  check('Одна тень на троих',a.mirage?alpha(x-21,114,42,7)===0:alpha(x-21,114,42,7)>128);
}
light(.7);
for(const a of row){
  const n=alpha(rn(a.x-V.ex)-9,78,18,14);
  check('Моргает только настоящая',a.mirage?n>2:n===0);
}
g.clearRect(0,0,410,142);
sagaLordArt.veil(f,410,142,x=>x-V.ex,y=>y+V.gy);
const lit=(x,y,n)=>{
  const data=g.getImageData(x-8,y,16,24).data;
  let k=0;
  for(let i=3;i<data.length;i+=4)if(data[i]<n)k++;
  return k;
};
check('Латы и гребень рыцаря читаются в тени',lit(180,82,136)>88);
check('Полудница подсвечена на фоне затмения',lit(203,82,194)>84&&lit(148,0,194)===0);
Object.assign(V,save);g.restore();
for(const [name,player,boss] of [['west',ARENA.x0+23,ARENA.x0+57],['east',ARENA.x1-21,ARENA.x1-63]]){
  P.x=player;f.x=boss;f.face=f.toP();f.duelT=.98;
  for(let j=0;j<4;j++){G.ft+=.07;drawFrame(.067);}
  shoot(name);
  check('Миражи не сливаются '+name,separated());
}

// Перед взмахом предупреждение на косе, у огненной волны на свободной
// кисти. На прозрачном слое остаётся только вспышка самой Полудницы.
const paint=Actor.prototype.paint;
let actress;
Actor.prototype.paint=function(...a){
  const z=paint.apply(this,a);if(this.boss)actress=this;return z;
};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
shade.dark=0;
Object.assign(V,{ex:P.x-180,gy:116-f.y,eh:0,fx:0,fy:0,q:1});
for(const action of ['swing','cast']){
  Object.assign(f,{x:P.x,face:action==='swing'?-1:1,action,state:'wind',anim:.62,
    dur:.91,phase:1,copies:[],vanish:0,shifted:false});
  for(let i=0;i<5;i++){G.ft+=.05;sagaLordArt(f);}
  g.clearRect(0,0,410,142);sagaLordArt.eclipse(f);
  const a=actress,spot=([x,y])=>alpha(rn(180+f.face*(x-a.rx))-3,rn(116+y-a.ry)-3,7,7);
  const [yes,no]=action==='cast'?[a.hand2,a.tip]:[a.tip,a.hand2];
  check('Блик у источника атаки · '+action,spot(yes)>12&&spot(no)===0);
}
Actor.prototype.paint=paint;Object.assign(V,save);g.restore();
