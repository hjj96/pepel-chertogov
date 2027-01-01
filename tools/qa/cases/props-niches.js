// Из tools/qa запустить FRAMES=1 node run.cjs props-niches props-nave
const {A,B,U}=NAVE,bay=berth,bones=layDead,ossuary=naveOssuary;
let shelf,count=0;
berth=function(b,x,y,w,h){
  shelf={x,y,w,h};
  return bay.apply(this,arguments);
};
function inspect(fn){
  return function(b,x,y,...opt){
    const q=shelf,dst=new Buf(q.x+64,75);
    fn(dst,x,62+y-q.y,...opt);
    let base=false;
    for(let j=0;j<dst.h;j++)for(let i=q.x-64;i<dst.w;i++)if(dst.get(i,j)){
      const u=i-q.x,v=j-62;
      if(u<Math.round(-q.w/2)+5||u>=Math.round(-q.w/2)+q.w-3||v<4-q.h||v>=0)
        throw Error('Кость за гранью ниши · '+[q.x,U-q.y,u,v]);
      if(v===-1)base=true;
    }
    if(!base)throw Error('Нет опоры на полку · '+[q.x,U-q.y]);
    if(fn===ossuary){
      for(const row of testParts(dst.canvas(),0).all)
        if(row.y1!==61)throw Error('Кость на весу · '+[q.x,U-q.y,row.x0,row.y1]);
    }
    count++;
    return fn.apply(this,arguments);
  };
}
layDead=inspect(bones);naveOssuary=inspect(ossuary);
await testPlace("bone",182,"move",-A);
berth=bay;layDead=bones;naveOssuary=ossuary;
check('полки в трёх комнатах',count===12);
for(const [x,h] of [[552,A],[904,A],[1105,A],[1660,B]]){
  hereAt(x,h);
  air=roomAir(6);updRooms(.45);
  P.x=x+(x<LEVEL_W/2?490:-490);G.prompt=null;northR().legendT=0;
  G.cam.x=camAt(x)+.3;G.cam.h=h+34.7;
  stillShot('props-niches-'+x);
}
