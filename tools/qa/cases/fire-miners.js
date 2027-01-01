// Лит и шахтёры двигают головой. Снимаем реальные координаты пламени
// в момент покраски персонажа и сравниваем с его светом в мире.
await testPlace('mine2',182);
const foes=G.foes.filter(q=>q instanceof Miner);
const {A}=LOWER_PIT;
const out=document.createElement('canvas'),ctx=out.getContext('2d');
out.width=8*105;out.height=8*111;ctx.imageSmoothingEnabled=false;
const styles=['work','stuck','alert','chase'];
let count=0;
for(const a of foes){
 const fx=a.L.fx,head=fx.head;
 a.L={...a.L,fx:{...fx,head(b,on,p,h){
   if(b===a.buf)a.raw=on(4.4,-9.4);
   return head(b,on,p,h);
 }}};
 for(const face of [-1,1])for(const st of styles){
   a.face=a.pf=face;a.state=st;
   for(const t of [.03,.25,.55,.81]){
     a.t=t;G.ft+=.2;G.t+=.2;a.draw();
     const [u,v]=a.raw,px=a.lastP.flip?a.ox*2-u:u;
     const x=a.wx(px),y=a.wy(v-3)+(a.lag||0),gl=a.glim();
     if(!gl||Math.hypot(gl[0]-x,gl[1]-y)>.1)throw Error('свет сбился с фитиля '+[a.x,face,st,t]);
     if(t===.03||t===.81){
       ctx.drawImage(a.cv,rn(u)-17,rn(v)-11,35,37,(count%8)*105,Math.floor(count/8)*111,105,111);count++;
     }
   }
 }
 a.wick=0;a.draw();
 if(a.glim())throw Error('потухший огарок');
}
__save(out,'miners-candles');
check('свет на касках · '+foes.length,foes.length===4);
