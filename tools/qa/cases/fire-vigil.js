// Свечи Чертога во время разговора, удара по щиту, раскачки люстры,
// до и после выбора судьбы короля.
await testPlace('throne',174,'move',0);
const s=northR(),v=s.watch,flames=[],plates=[],put=Fire.prototype.put,draw=g.drawImage;
G.foes=[];
const ids=NIGHTWATCH.marks.map((_,i)=>watchPlaque(i,true));
Fire.prototype.put=function(u,y,...a){
  const t=g.getTransform();
  flames.push({x:rn((t.e+t.a*u+t.c*y)/V.q+PX(V.ex)),y:rn((t.f+t.b*u+t.d*y)/V.q-PX(V.eh)-V.gy),f:this});
  put.call(this,u,y,...a);
};
g.drawImage=function(c,...args){
  if(ids.includes(c))plates.push({i:ids.indexOf(c),x:args[0]+43+Math.floor(PX(V.ex)+1e-6)});
  draw.call(this,c,...args);
};
function photo(x,b,name){
  P.x=x-87;P.y=b;G.cam.x=camAt(x)+.33;G.cam.h=-b+.667;P.camH=G.cam.h;
  G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
  flames.length=plates.length=0;testShot('watch-'+name);
}
function expect(x,y,f=fireWax,n=1){
  if(flames.filter(q=>q.x===x&&q.y===y&&q.f===f).length!==n)throw Error('чертог '+x+' / '+y);
}
for(const f of [fireWax,fireVio]){
  const n=f.n;testStep(16);
  check(f===fireWax?'пламя свечей':'пламя чаш',f.n>n);
}
NPCS[0].bark='Кари';NPCS[0].talk=2;
photo(500,0,'talk');
for(const [d,b,l] of LUSW.slice(1,7))expect(500+d,-116+b-7-l);
NPCS[0].talk=0;
photo(500,0,'quiet');
check('люстра погасла',!flames.some(q=>q.f===fireWax));
for(const [i,state] of ['none','one','all','rest'].entries()){
  v.dead=i===0?[]:i===1?[true]:[true,true,true];
  v.count=i;G.taken.watchRest=state==='rest';
  photo(811,0,'coals-'+state);
  const hits=flames.filter(q=>q.x>740&&q.x<890&&q.y<0&&q.y>-20);
  check('огни смены '+state,hits.length===3*v.dead.length&&new Set(hits.map(q=>q.x)).size===hits.length);
}
for(const [i,x] of NIGHTWATCH.marks.entries()){
  for(const [j,t] of [2,.037,.08].entries()){
    v.strokes[i]=G.t-t;
    photo(x,LASTHALL.low,'plaque-'+i+'-'+j);
    const plate=plates.find(q=>q.i===i);
    for(const d of [-1,1])expect(plate.x+21*d,LASTHALL.low-29);
  }
}
for(const a of [-.012,0,.012]){
  G.t=(Math.asin(a/.012)-v.lamp.x+TAU*252)/.9;
  photo(1508,0,'chandelier-'+rn(a*1000));
  const x=v.lamp.x+rn(170*Math.sin(a));
  for(const i of [1,4,6]){
    const [d,b,l]=LUSW[i];expect(x+d,-v.lamp.y+b-7-l);
  }
  check('свет люстры '+a,lights.some(q=>q.x===x&&q.y===-v.lamp.y-13));
}
for(const name of ['still','duel','ash','keep','dawn']){
  G.inBoss=name==='duel';G.bossDead=name!=='still'&&!G.inBoss;
  G.taken.ending=G.bossDead?name:null;
  photo(2671,0,'seat-'+name);
  for(const [d,h,l] of SEATWAX){
    const lit=name!=='ash'&&(name==='keep'||Math.abs(d)>=66);
    expect(LASTHALL.seat+d+1,-h-l+1,fireWax,Number(lit));
  }
  for(const d of [-1,1]){
    expect(LASTHALL.seat+196*d,-44,fireBig,Number(name==='keep'));
    expect(LASTHALL.seat+196*d,-44,fireVio,Number(name==='duel'));
  }
}
console.log('Проверены щиты, свечи и чаши трона');
