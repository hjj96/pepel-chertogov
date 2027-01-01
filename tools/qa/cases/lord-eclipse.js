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
/* дожидаемся стойки и просим нужный приём */
function go(key){
  advance(()=>{f.cd=9;f.surge=1;return f.state==='move';},600);
  f.cd=9;f.puff=0;f.surge=9;duelGo(f,key);
}
check('Полудница за воротами',at('wind',.51));
shoot('noon');
go('reap');
check('Широкая дуга',at('attack',.31));
shoot('cut');
check('Срезаны настоящие колосья',northR().grain.has(Math.floor((f.x+f.face*48)/4)));
go('flit');
check('Рассыпалась в марево',advance(()=>f.haze>.85,90));
shoot('rush');
check('Собралась поодаль',advance(()=>f.state!=='wind'&&f.haze<.2&&Math.abs(f.x-P.x)>100,90)&&f.x>=ARENA.x0&&f.x<=ARENA.x1);
go('back');f.surge=1;
check('После натиска выдыхает',advance(()=>{f.surge=Math.min(f.surge,1);return f.state==='move'&&f.puff>.3;},500));
f.hurt({dmg:f.hp-f.hpMax*.5+1,poise:0});
check('Два двойника',f.copies.length===2&&f.phase===2);
const row=[...f.copies,f],shade=northR();
check('Подняла руку',at('change',.35)&&shade.dark>.05&&shade.dark<.4);
shoot('change');
check('Затмение',at('change',.93)&&shade.dark>.72);
shoot('dusk');
const separated=()=>row.every(a=>a.x>=ARENA.x0&&a.x<=ARENA.x1&&row.every(b=>a===b||Math.abs(a.x-b.x)>50));
check('Миражи не сливаются у стены',separated());
go('mirage');
const before=f.x;
check('Марево',advance(()=>f.haze>.56&&!f.slipped,80));
shoot('heat');
check('Появилась за спиной',advance(()=>f.slipped&&f.haze<.5,80)&&f.x!==before&&Math.abs(f.x-P.x+P.face*52)<2);
shoot('appear');
check('Трое в замахе',at('wind',.92));shoot('wind');
check('Двойники в той же фазе замаха',row.every(a=>a.state===f.state&&a.anim===f.anim)&&separated());
check('Удар',at('attack',.32));shoot('attack');
check('После удара',advance(()=>f.state!=='attack',120));shoot('move');
go('high');
check('Прыжок',advance(()=>f.action==='high'&&f.lift<-48,300));shoot('leap');
check('Копии следуют в прыжке',row.every(a=>Math.abs(a.y-ground(a.x)-f.lift)<.1));
/* Последний сноп: три косы бьют по очереди, каждая пускает свою волну. */
go('sheaf');
check('Три волны по очереди',(()=>{
  const seen=[];
  advance(()=>{for(const q of shade.things||[])if(q.tag==='wave'&&!seen.includes(q)){seen.push(q);q.seenAt=f.t;}return seen.length>2;},260);
  return seen.length===3&&seen[1].seenAt-seen[0].seenAt>.3&&seen[2].seenAt-seen[1].seenAt>.3;
})());
shoot('sheaf');

/* На прозрачном слое считаем только свет и тень. */
duelClear();
Object.assign(f,{x:P.x+23,y:ground(P.x+23),face:-1,lift:0,state:'move',t:0,anim:0,haze:0,puff:0,cd:9,armless:false});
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

// Перед взмахом предупреждение на самой косе. Посев — рука без железа,
// поэтому блика у него нет.
const paint=Actor.prototype.paint;
let actress;
Actor.prototype.paint=function(...a){
  const z=paint.apply(this,a);if(this.boss)actress=this;return z;
};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
shade.dark=0;
Object.assign(V,{ex:P.x-180,gy:116-f.y,eh:0,fx:0,fy:0,q:1});
for(const action of ['reap','high']){
  Object.assign(f,{x:P.x,face:-1,action,state:'wind',anim:.62,glintU:.5,
    dur:.91,phase:1,copies:[],haze:0,slipped:false,wait:0});
  for(let i=0;i<5;i++){G.ft+=.05;sagaLordArt(f);}
  g.clearRect(0,0,410,142);sagaLordArt.eclipse(f);
  const a=actress,spot=([x,y])=>alpha(rn(180+f.face*(x-a.rx))-3,rn(116+y-a.ry)-3,7,7);
  check('Блик у источника атаки · '+action,spot(a.tip)>12&&spot(a.hand2)===0);
}
Actor.prototype.paint=paint;Object.assign(V,save);g.restore();
