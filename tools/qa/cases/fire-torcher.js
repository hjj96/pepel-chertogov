// Каждая факельная голова в радиусе трёх пикселей от огня, ореол
// движется с рукой, включая покачивание спрайта в момент попадания.
const poses=[
 ['chase',.22],['chase',.4,66],['alert',.24],['spring',.14],
 ...[.13,.32,.42,.49,.57,.72].map(t=>['atk',t,0,TC.swing]),
 ...[.16,.26,.335,.41,.56].map(t=>['atk',t,0,TC.back]),
 ...[.15,.33,.47,.68,.78,.85,.98].map(t=>['toss',t])
];
for(const id of ['inn','wild','holm2','forge']){
 await testPlace(id,142);
 if(id==='inn')sagaCall('torch',668,{aware:true});
 const all=G.foes.filter(f=>f.type==='torcher');
 G.calm=false;
 const sheet=document.createElement('canvas'),wide=6,cw=195,ch=168;
 const cases=all.map(f=>[f,'chase',.22]);
 check('факельщики · '+id,cases.length>0);
 if(id==='wild'){
   cases.push(...poses.map(p=>[all[0],...p]));
   northR().dark=.95;
 }
 sheet.width=wide*cw;sheet.height=ch*Math.ceil(cases.length*2/wide);
 let n=0;
 for(const d of [1,-1])for(const [f,state,t,v=0,atk] of cases){
  G.foes=[f];P.x=f.home-115;P.y=f.y;G.cam.x=camAt(f.home+d*23.67);G.cam.h=-f.y-d*.33;
  Object.assign(f,{state,t,face:d,pf:d,x:f.home+.33*d,vx:v*d,ph:t*7,atk});
  if(state==='spring'){f.y-=9;f.lift=-9;}else f.lift=0;
  const expect=(ok,msg)=>{if(!ok)throw Error([id,f.home,state,t,d,msg].join(' / '));};
  for(let i=0;i<2;i++){
    const dt=i?.033:.31;
    G.ft+=dt;G.t+=dt;stepFires(dt);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
    G.stop=i?.08:0;G.jit=f;G.cam.x+=i*30.67;
    drawFrame(.016);
    expect(f.tip&&f.hand,'поза');
    const x=lerp(f.hand[0],f.tip[0],.85),y=lerp(f.hand[1],f.tip[1],.85);
    let count=0;
    for(let i=rn(x)-2;i<=rn(x)+2;i++)for(let j=rn(y)-4;j<=rn(y)+1;j++)if(GLOW.slice(1).includes(f.buf.d[j*f.buf.w+i]))count++;
    const halo=lights.find(l=>l.color==='#ff9d4c'&&l.r===80);
    const offset=i?(G.t*60|0)%2?2:-1:0;
    expect(count>=4,'пламя у головки');
    expect(halo&&Math.abs(halo.x-f.wx(x)-offset)<.001&&Math.abs(halo.y-f.wy(y)+3)<.001,'свет');
  }
  G.stop=0;G.jit=null;
  const q=V.q,ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.drawImage(cv,rn(q*(f.x-V.ex-50)),rn(q*(V.gy+f.y+V.eh-70)),q*100,q*86,n%wide*cw,Math.floor(n/wide)*ch,cw,ch);
  if(state==='spring')f.y+=9;
  n++;
 }
 __save(sheet,'fire-torcher-'+id);
 check('пламя и свет на взмахе · '+id+' · '+n,true);
}
