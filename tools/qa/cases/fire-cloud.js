// Светлая строка отмечает место для ног, пена меняется под ней.
await testPlace('storm',STORM.start-30);
G.foes=[];G.inBoss=false;G.bossDead=true;G.won.storm=true;G.passK=0;
const {start,end}=STORM,n=end-start+1;
const p=W.front.getContext('2d').getImageData(start,FRONT_UP,n,3).data;
for(let i=0;i<n;i++)if(p[i*4+3]<170)throw Error('разрыв тучи у '+(start+i));
for(const [x,i] of [[start,0],[end,n-1]]){
  check('край камня '+x,[0,1,2].every(j=>p[(j*n+i)*4+3]===255));
  for(const dir of [1,-1]){
    hereAt(x-dir*31,0);testStep(22);G.calm=dir<0;
    I.kr=dir>0;I.kl=dir<0;
    let frames=0,painted=0;
    for(let j=0;j<90&&dir*(P.x-x)<31;j++){
      testStep();
      if(P.air||Math.abs(P.y)>.5)throw Error('сход с настила '+rn(P.x));
      if(j%8)continue;
      drawFrame(1/60);
      if(__details)__save(cv,'cloud-'+x+'-'+dir+'-'+frames);
      const ox=Math.floor(PX(V.ex)+1e-6),oy=V.gy+Math.ceil(PX(V.eh)-1e-6);
      const X=u=>rn(u)-ox,Y=v=>rn(v)+oy;
      g.save();g.resetTransform();g.clearRect(0,0,V.w+1,V.h+1);
      squallLip(X,Y,V.w+1);
      const t=g.getImageData(X(x)-27,Y(0)-1,55,42).data;
      g.restore();
      for(let k=3;k<t.length;k+=4)if(t[k]){
        if(k<55*2*4)throw Error('пена выше кромки '+x);
        painted++;
      }
      frames++;
    }
    I.kr=I.kl=false;testStep(10);
    check('стык тучи '+x+' · '+dir,dir*(P.x-x)>30&&frames>=4&&painted>0);
  }
}
