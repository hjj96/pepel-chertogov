G.roam=true;G.taken.roamGather=1;G.taken.courtSong=G.taken.pierTongue=G.taken.pierCut=1;G.fires.fill(true);
await testPlace("refuge",1193);G.calm=false;
const s=northR(),ca=fireWax.put,sm=fireSm.put;
const shape=new Set(),calls=[];
let count=0;
function point(k,x,y,off,z){
  const flame=k==='wax'?fireWax:fireSm;
  const cv=flame.at(off,z),a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
  const base=(cv.height-1)*cv.width+(cv.width>>1);
  if(![base-1,base,base+1].some(i=>a[4*i+3]>0))throw Error('отрыв от основания '+[k,x,y]);
  shape.add(a.reduce((n,x)=>Math.imul(n,33)+x|0,77));
  calls.push([k,x,y]);count++;
}
fireWax.put=function(x,y,off,k){point('wax',x,y,off,k);ca.call(this,x,y,off,k);};
fireSm.put=function(x,y,off,k){point('sm',x,y,off,k);sm.call(this,x,y,off,k);};
try{
  const c={ex:V.ex,eh:V.eh,gy:V.gy,w:V.w};
  Object.assign(V,{gy:171,w:729});
  const H=x=>rn(ground(x));
  for(let i=0;i<31;i++){
    testStep(3);calls.length=0;V.ex=873.16+i*.47;V.eh=7.21+i*.13;
    const X=x=>rn(x)-Math.floor(PX(V.ex)+1e-6);
    const Y=y=>rn(y)+V.gy+Math.ceil(PX(V.eh)-1e-6);
    refugeScene(false);
    if(calls.filter(([k,u])=>k==='wax'&&Math.abs(u-X(1039))<30).length!==4)
      throw Error('огарки должны быть за ногами рыцаря');
    courtDeck(X,Y,V.w);
    const expected=[
      ...[-12,8,14].map(dx=>['wax',1191+dx,H(1190)-(dx===8?10:7)]),
      ...[-16,-8,0,8,16].map(dx=>['sm',1316+dx,H(1280)-28]),
      ...[-46,39,51].map(dx=>['wax',1450+dx,H(1450)-(dx===51?10:16)]),
      ...[[-24,9],[-19,6],[14,7],[19,12]].map(([dx,h])=>['wax',1039+dx+1,H(1039)-h+1])
    ];
    if(calls.length!==expected.length)throw Error('лишний огонь '+calls.length);
    for(const [k,x,y] of expected)if(!calls.some(([q,u,v])=>q===k&&u===X(x)&&v===Y(y)))throw Error('смещение '+[x,y,X(x),Y(y)]);
    V.ex=.53+i*.31;calls.length=0;s.fleet=0;
    courtFleet(X,Y,729);
    if(calls.length!==7)throw Error('количество огней на воде '+calls.length);
    for(const [j,[k,x,y]] of calls.entries()){
      const a=18+34*j,h=35+6*Math.sin(j*9)+1.6*Math.sin(G.ft*1.6+j);
      if(k!=='wax'||x!==X(a)||y!==Y(h)-5)throw Error('лодочка '+j);
    }
  }
  Object.assign(V,c);
  check('22 огня Двора, 31 положение камеры',count===31*22&&shape.size>40);
  console.log('проверено оснований',count,'отличимых форм',shape.size);
}finally{fireWax.put=ca;fireSm.put=sm;}
for(const x of [126,742,1102,1176,1369,1474,1751,1950]){
 hereAt(x);s.legendT=0;s.waitTalk=0;s.saying=null;
 testStep(13);stillShot('market-flame-'+x);
}
