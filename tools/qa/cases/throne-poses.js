/* Порядок приёмов задаёт сам Рунный король. В обе стороны смотрим
   оружие, хват и фазы, включая середину связок и все три спуска. */
const runes={
  cutA:'sword',cutB:'sword',cutC:'sword',wave:'road',
  thrust:'spear',sweep:'spear',hail:'hail',slam:'maul',lift:'maul',slam2:'maul',
  bow:'bow',chain:'need',pull:'need',stance:'ice',iai:'ice',ward:'ward',pulse:'ward',sow:'seed'
};
const names=Object.keys(KRA);
check('Полный список приёмов трона',names.every(k=>k in runes));
const w=257,h=173,ox=109,oy=157,grid=document.createElement('canvas');
grid.width=7*w;grid.height=(names.length+1)*h;
const ct=grid.getContext('2d');
const stage={...V};G.calm=false;
const start=G.ft;
for(const face of [1,-1]){
  G.ft=start;G.t=start;
  for(const [j,key] of [...names,'dawn'].entries()){
    const a=KRA[key],s=a?'atk':'soar',k=new VigilKing(),r=runes[key]||'dawn';
    const arm=KRN[r].arm,from=a?.t0||0,stop=a?animLen(a.anim):5.7;
    const touch=a?.from<5?a.from:({stance:.72,ward:.55,dawn:2.5}[key]??a.cues[0][0]);
    const impact=arm==='rkmaul'&&key!=='lift'?a.cues[1][0]:Math.min(stop,touch+.025);
    let moments=[from,lerp(from,touch,.59),touch-.065,touch-.016,impact,lerp(impact,stop,.42),stop-.01];
    if(key==='bow')moments=[.012,.633,.67,1.27,1.31,2.2,2.24];
    if(key==='dawn')moments=[0,.6,1.48,2.14,3.8,4.94,5.56];
    const x=610,y=ground(x);
    Object.assign(k,{state:s,atk:a,x,y,face,phase:3,form:r,arm,g:1,fade:1,lift:0,eye:1,t:from,wait:0,floor:()=>y});
    P.x=x+face*154;P.y=y;P.vx=0;
    Object.assign(V,{gy:oy-y,fx:0,fy:0,eh:0});
    for(const [i,t] of moments.entries()){
      const n=Math.max(1,Math.ceil((t-k.t)*24)),dt=(t-k.t)/n;
      for(let m=0;m<n;m++){
        k.t=m+1===n?t:k.t+dt;
        if(key==='hail'&&k.t>=a.cues[0][0]){k.arm=null;k.g=0;}
        G.ft+=dt;G.t+=dt;
        if(dt)k.simCloth(dt);
        k.draw();
        if(k.arm==='rksword'&&k.tip[1]>k.ry+.1)
          throw Error('Меч задел пол '+key+' '+k.t);
        if(!k.head||!k.hand||!k.hand2||![...k.head,...k.hand,...k.hand2,...(k.tip||[])].every(Number.isFinite))
          throw Error('Кисть или оружие '+key+' '+k.t);
      }
      if((i===4&&(key==='slam'||key==='slam2'))||(i===0&&key==='lift')){
        const [u,v]=k.tip;
        check('Пятка молота у разлома '+key,Math.abs(u-k.rx-88)<1&&
          Math.abs(v-k.ry+16)<1&&Math.abs(k.wa)<.02);
      }
      if(i===4&&key==='hail')check('Копьё отпущено',!k.arm);
      if(i&&key==='bow')check('Спуск '+i,!!k.lastP.arrow===(i%2===1));
      if(face<0)continue;
      ct.save();ct.translate(w*i,h*j);ct.beginPath();ct.rect(0,0,w,h);ct.clip();
      ct.fillStyle=(j+i)%2?'#505867':'#474c5a';ct.fillRect(0,0,w,h);
      ct.fillStyle='#353643';ct.fillRect(0,oy+1,w,h);
      ct.drawImage(k.cv,ox-rn(k.rx),oy-rn(k.ry));ct.restore();
    }
  }
}
Object.assign(V,stage);
__save(grid,'lord-lordking');
