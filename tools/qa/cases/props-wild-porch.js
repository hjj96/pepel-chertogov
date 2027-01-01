// Из tools/qa запустить FRAMES=1 node run.cjs props-wild-porch wild
G.taken['house-snorri']=1;
await testPlace("wild",90);
// Растр самой хижины без дальних елей. Проверяем свес и торцы брёвен выше осыпи у фундамента.
const hut=new Buf(2250,130),base=112;
watchLodge(hut,2168,base);
const tree=G.props.find(p=>p.k==='sapling'&&p.x===2229);
for(let x=0;x<tree.raw.w;x++)for(let y=0;y<tree.ay-3;y++)if(tree.raw.get(x,y)){
  const u=x-tree.ax+tree.x,v=y-tree.ay+rn(tree.y-ground(2168))+base-2;
  for(let i=0;i<3;i++)if(hut.get(u,v-i))throw Error('ветки на крыше '+[u,v]);
}
hereAt(2050);G.cam.x=2168;G.cam.h=63;stillShot('props-porch-roof');
G.god=false;
const snorri=refugeVisitors().find(([k])=>k==='snorri')[1];
for(const [x,r,prompt,n] of [[snorri,25,'Торговать','snorri'],[WATCH_HOME,28,'Това','tova']]){
  for(const d of [-1,1]){
    // Заходим с тропы, затем ждём у самого края доступной подсказки.
    hereAt(x+(r+3)*d);stride(x+16*d);
    check('вошёл со стороны тропы',G.prompt?.s===prompt);
    hereAt(x+r*d);P.face=-d;
    const guard=G.foes.find(f=>f.northKind==='guard');
    const faces=new Set();
    let lo=guard.x,hi=guard.x;
    for(let i=0;i<(n==='tova'?850:186);i++){
      testStep();faces.add(guard.face);
      lo=Math.min(lo,guard.x);hi=Math.max(hi,guard.x);
      if(P.hp<maxHp()||P.held||G.foes.some(f=>f.aware||f.callT>0))throw Error('нападение у порога '+[n,d,i,guard.x,guard.state]);
    }
    if(n==='tova'){
      console.log('дозор от',rn(lo),'до',rn(hi));
      check('есть разворот',faces.size===2&&hi-lo>20);
      check('не попал в капкан',G.traps.every(q=>q.s==='set'));
    }
    stillShot('props-porch-'+n+d);
    use(prompt);
    check('встретились с обеих сторон '+n+' '+d,G.mode==='saga');sagaClose();testStep(2);
  }
}
for(const d of [-1,1]){
  G.god=true;spawnFoes();
  const guard=G.foes.find(f=>f.northKind==='guard');
  hereAt(guard.home+22*d);P.face=-d;
  check('заметил на открытом месте '+d,waitFor(()=>guard.aware,75));
  hereAt(WATCH_HOME+10);
  check('продолжил погоню '+d,waitFor(()=>guard.state==='atk'&&guard.x<P.x+65,380));
  stillShot('props-porch-chase'+d);
}
