// Независимо от массива живых огней фиксируем сами держатели в ходе сборки земли.
const lamps=[],make=swiftLantern,flames=[],put=Fire.prototype.put;
Fire.prototype.put=function(u,v,o,k){
  if(this===fireWax)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6),slot:this.at(o,k)
  });
  return put.call(this,u,v,o,k);
};
swiftLantern=function(l,b,x,y,u){
  lamps.push({id:l.id,x,y:y-WORLD_UP});
  return make(l,b,x,y,u);
};
function view(x,h,i,name,w=114,z=129){
  G.cam.x=camAt(x)+(i%2?.33:-.667);G.cam.h=h-37+(i%2?.67:-.333);
  G.cards=[];G.tip=G.banner=G.hint=null;
  flames.length=0;drawFrame(.016);
  const c=document.createElement('canvas'),s=V.q;c.width=s*w;c.height=s*z;
  const u=c.getContext('2d');
  u.drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+V.eh-h-z/2)),w*s,z*s,0,0,w*s,z*s);
  __save(c,'fire-sky-'+name+'-'+i);
}
for(const id of ['isles','storm']){
  await testPlace(id,143);G.foes=[];G.calm=false;
  const s=northR();
  const here=lamps.filter(q=>q.id===id),slots=new Set();
  check('подвесы · '+id,here.length===(id==='isles'?7:3));
  for(const q of here){
    const h=-q.y-4;
    hereAt(q.x+(q.x>LEVEL_W-180?-77:77),id==='isles'&&h>250?294:undefined);
    for(let i=0;i<2;i++){
      const n=fireWax.n;
      testStep(13);view(q.x,h,i,id+'-'+q.x);
      const v=flames.filter(a=>a.x===q.x&&a.y===q.y+9);
      const glow=lights.filter(a=>a.x===q.x&&a.y===q.y+4&&a.color==='#ffbe4b');
      check('фитиль и ореол · '+q.x,v.length===1&&glow.length===1&&fireWax.n===n+13);
      slots.add(v[0].slot);
    }
  }
  check('отдельная фаза каждого фитиля · '+id,slots.size===here.length);
  if(id==='isles')for(const [i,top] of [[0,false],[1,true],[1,false],[0,true]]){
    const x=top?AERIE.docks[i]:i?AERIE.east:AERIE.west;
    hereAt(x,top?AERIE.loft:undefined);testStep(21);swiftEmbark(s,i,top);
    check('взошли на борт',!!s.skiff);
    for(const [j,t] of [.08,.17,.4,.54,.73,.92,.975].entries()){
      const a=s.skiff;swiftRide(s,Math.max(0,t*a.dur-a.age));G.ft+=.31;G.t+=.31;fireWax.step(.31);
      view(P.x,42-P.y,j,'flight-'+i+'-'+Number(top),218,167);
    }
    swiftRide(s,1);check('высадка',!s.skiff);
  }
}
