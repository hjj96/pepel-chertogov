// Из tools/qa запустить FRAMES=1 node run.cjs props-gaol-rescue gaol-map gaol-route
G.taken.jump=G.taken.parry=G.taken['guide-prison']=1;
await testPlace("prison",110,"move",-GAOL.A);
const s=northR(),T=G.taken,fire=northFires('prison')[0];
G.lastFire=fire.i;G.fires[fire.i]=true;
G.foes=[];s.guards=[];s.legendT=0;
for(const r of ROOMS)T['r.'+r.id]=1;
const door=gaolDoorArt(),alpha=door.getContext('2d').getImageData(0,0,61,62).data;
function clear(x,y){return !alpha[4*((63-y)*61+30+x)+3];}
check('прутья соединены',testParts(door).all.length===1);
for(const d of [-1,1]){
  for(let y=15;y<=38;y++){
    if(clear(9*d,y)||!clear(5*d,y))throw Error('окно на высоте '+y);
  }
  for(let x=11;x<=16;x++)for(let y=35;y<=46;y++)if(!clear(x*d,y))throw Error('руна под прутом '+[x*d,y]);
}
const group=[...s.cells,{x:1703,h:GAOL.C+62,d:1,name:'Гудрун',key:'house-gudrun'}];
for(const [i,q] of group.entries()){
  const {name,x,h,d,key,actor:a}=q;
  const basin=s.basins.find(o=>o.h===h);if(basin)gaolTurn(s,basin,basin.l);
  const plate=paper(4*152*V.q,2*112*V.q),brush=plate.getContext('2d');
  let n=0,edge=0;
  function snap(){
    G.cam.x=camAt(x+d*16)+.45;G.cam.h=h+14.7;
    air=roomAir(6);updRooms(.45);G.cards=[];G.banner=G.tip=G.lesson=null;G.hint=0;
    drawFrame(1/60);
    const u=rn((x+d*16-76-V.ex)*V.q),v=rn((V.gy+V.eh-h-100)*V.q);
    const w=152*V.q,H=112*V.q;
    brush.drawImage(cv,u,v,w,H,n%4*w,Math.floor(n/4)*H,w,H);n++;
    if(!a){
      const rune=lights.find(o=>o.color==='#92f3d9');
      if(!T[key])check('над ладонью '+name,rune&&clear(rn(rune.x-x),rn(-rune.y-h)));
      else if(s.runeLeft<2.2)check('покидает камеру '+name,rune&&rune.x<1784);
      else check('руна погасла',!rune);
    }
  }
  for(const z of [-1,1]){
    hereAt(x+z*46,h);P.face=-z;testStep(56);snap();
    if(a)check('кисть на пруте '+name,a.face===z&&Math.abs(a.wx(a.hand[0])-x-9*z)<1.5);
  }
  hereAt(x-d*14,h);testStep(28);use(name);
  if(!a)sagaClose();
  check('нужен ключ '+name,!T[key]&&!q.left&&!s.runeLeft);
  T.rustKeys=1;use(name);if(!a){clickText("Открыть камеру");sagaClose();}
  check('один ключ '+name,T[key]&&!T.rustKeys&&readSave().taken[key]&&gaolWards()[i].open);
  hereAt(x-d*46,h);P.face=d;
  for(let f=1;f<=138;f++){
    testStep();
    if([2,18,42,78,104,138].includes(f))snap();
    if(!a||q.left<1||q.left>=2.2)continue;
    gaolFace(q,rn,rn);
    const b=a.buf;
    for(let k=0;k<b.d.length;k++)if((b.d[k]>>>24)>128)edge=Math.max(edge,d*(a.wx(k%b.w)-x));
  }
  if(a){
    const limit=[1187-11-x,x-934,x-966][i];
    console.log(name,x+Math.round(edge)*d,'от границы',limit-edge);
    check('вышел без пересечений '+name,edge>32&&edge<limit);
  }
  __save(plate,'props-gaol-release-'+x);
}
await begin(JSON.parse(JSON.stringify(readSave())));G.god=true;testStep(47);
check('открыты после загрузки',G.taken.freed===3&&gaolWards().every(o=>o.open)&&northR().cells.every(o=>o.left>=2.2)&&northR().runeLeft>=2.2);
check('приглашена во двор',!refugeVisitors('prison').some(([id])=>id==='gudrun')&&refugeVisitors('refuge').some(([id])=>id==='gudrun'));
