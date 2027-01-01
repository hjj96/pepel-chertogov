'use strict';
/* Водопады. У воды есть исток: она выходит из щели между камнями, у самой кромки гладкая и тёмная,
   ниже рвётся на струи разной высоты, а у подножия висит водяная пыль. */

/* Лента падающей воды в два оборота: любой её кусок берётся без шва. Дальняя вода тонет в дымке. */
const RILLTILE=[null,null];
function rillTile(far){
  const i=far?1:0;
  if(RILLTILE[i])return RILLTILE[i];
  const c=document.createElement('canvas');c.width=fallArt.width;c.height=256;
  const z=c.getContext('2d');z.drawImage(fallArt,0,0);z.drawImage(fallArt,0,128);
  if(far){z.globalCompositeOperation='source-atop';z.globalAlpha=.6;z.fillStyle='#37545a';z.fillRect(0,0,c.width,256);}
  return RILLTILE[i]=c;
}
/* Одна струя: верх, низ и столбец ленты у каждой свои. */
function rillRun(x,y0,y1,ww,v,a,sx){
  if(a<=.01||y1<=y0)return;
  const tile=rillTile(0),o=PX((G.calm?0:G.t)*v)%128;
  g.globalAlpha=a;
  for(let y=y0;y<y1;y+=128){
    const h=Math.min(128,y1-y);
    g.drawImage(tile,sx,((y-y0-o)%128+128)%128,ww,h,x,y,ww,h);
  }
  g.globalAlpha=1;
}
/* Водяная пыль: клубы поднимаются, расходятся и тают. */
function rillMist(x,y,r,n,k,seed=0){
  const P0=puffs(1),t=G.calm?seed:G.t;
  for(let i=0;i<n;i++){
    const u=(t*(.11+.02*(i%3))+i/n+seed*.13)%1,s=Math.sin(i*5.1+seed),q=2+u*2.6,j=q|0,f=q-j;
    const X=x+rn(s*r*(.7+u*.5)+Math.sin(t*.5+i)*2),Y=y-rn(u*17);
    for(const [c,a] of [[P0[j][i%3],1-f],[P0[j+1][i%3],f]]){
      g.globalAlpha=Math.sin(u*Math.PI)*k*a;
      if(g.globalAlpha>.004)g.drawImage(c,X-(c.width>>1),Y-(c.height>>1));
    }
  }
  g.globalAlpha=1;
}

/* ---- Водопад у промоины: лицо идола спрятано за средними струями ---- */
const RILLMOSS={x0:888,x1:1024,top:-176,foot:6,art:null,
  /* x, ширина, верх, низ, скорость, плотность, столбец ленты, средняя ли струя */
  runs:[[921,4,-129,-66,101,.52,3,0],[925,8,-131,-1,113,.74,6,0],[933,9,-132,-1,126,.84,13,0],
    [942,9,-132,-1,139,.86,2,1],[951,8,-131,-1,146,.9,12,1],[959,6,-129,-1,133,.78,19,1],
    [968,8,-129,-1,129,.84,5,0],[976,9,-131,-1,118,.78,15,0],[985,4,-129,-50,104,.52,1,0],
    [914,6,-57,-1,96,.56,9,0],[920,4,-55,-1,108,.44,20,0],[986,8,-41,-1,99,.62,11,0]]};
/* линия, где вода переламывается через кромку */
const rillLip=x=>-130-Math.round(Math.sin(clamp((x-921)/41,0,1)*Math.PI)*2+Math.sin(clamp((x-967)/23,0,1)*Math.PI)*1.5);
function rillMossArt(){
  const q=RILLMOSS,w=q.x1-q.x0,h=q.foot-q.top,bed=new Buf(w,h),over=new Buf(w,h),X=x=>x-q.x0,Y=y=>y-q.top;
  /* щель под плитой и мокрая скала за водой */
  for(let x=914;x<997;x++){
    const u=(x-955)/41,e=1-Math.abs(u)**2.6;
    if(e>0){
      const hh=rn(4+12*Math.sqrt(e)+(vnoise(x/7,3,61)-.5)*3);
      for(let y=0;y<hh;y++)bed.set(X(x),Y(-128-y),y>hh-2?hex('#11191a'):hex('#070d0e'));
    }
    const edge=Math.min(x-914,996-x);
    for(let y=-128;y<0;y++){
      const n=vnoise(x/3,y/19,5),d=smooth((edge-1-n*5)/10);
      if(d<=0)continue;
      const k=d*(.34+.3*vnoise(x/2.1,y/37,8));
      bed.set(X(x),Y(y),rgb(8,17,18,Math.round(k*255)));
    }
  }
  /* гладкая вода у кромки: тёмное стекло, по сгибу светлая нить */
  const glass=ramp('#142523 #24403c #3f625b #7d9f95 #c4d6ca');
  for(let x=921;x<990;x++){
    if(x>961&&x<967)continue;
    const l=rillLip(x),n=vnoise(x/2.4,2,12);
    for(let y=-2;y<16;y++){
      const k=y<1?.96:(1-y/16)*(.9-.34*n);
      if(k<.05)continue;
      const c=y===0?glass[4]:y===1?glass[3]:y<0?glass[1]:glass[clamp(rn(2-y*.12+n),0,3)];
      over.set(X(x),Y(l+y),rgb(c&255,c>>8&255,c>>16&255,Math.round(k*(y===0?.5+.5*n:1)*255)));
    }
  }
  /* камни по краям, камень посреди лотка и два уступа, о которые бьётся вода */
  boulderOf(over,X(908),Y(-116),33,27,2211,{moss:.82});
  boulderOf(over,X(1006),Y(-84),31,37,2216,{moss:.6,lift:-.8});
  boulderOf(over,X(1001),Y(-113),37,31,2212,{moss:.8});
  boulderOf(over,X(964),Y(-123),11,13,2213,{moss:.5,lift:-.4});
  boulderOf(over,X(919),Y(-52),23,15,2214,{moss:.42,lift:-.6});
  boulderOf(over,X(991),Y(-35),24,16,2215,{moss:.5,lift:-.5});
  /* мох свисает с плиты над щелью */
  for(const [x,len] of [[918,15],[927,9],[936,12],[947,7],[957,10],[969,8],[979,13],[988,17]]){
    const R=rng(x);let px=x;
    for(let j=0;j<len;j++){
      if(R()<.2)px+=R()<.5?-1:1;
      over.rect(X(px),Y(-144+j),j<len-3?2:1,1,HUE.moss[clamp(3-rn(j/len*2)+(R()<.25?1:0),0,4)]);
    }
  }
  for(const [x,H,s] of [[899,15,71],[912,11,72],[995,13,73],[1008,16,74]])fernArt(over,X(x),Y(x<950?-139:-140),H,s);
  q.art=[bed.canvas(),over.canvas()];
}
function rillMoss(X,Y,w,mouth){
  const q=RILLMOSS,x=X(q.x0);
  if(x>w||x+q.x1-q.x0<0)return;
  if(!q.art)rillMossArt();
  const top=Y(q.top);
  g.globalAlpha=1-.45*mouth;g.drawImage(q.art[0],x,top);g.globalAlpha=1;
  for(const [u,ww,y0,y1,v,a,sx,mid] of q.runs)rillRun(X(u),Y(y0),Y(y1),ww,v,a*(mid?1-mouth:1),sx);
  g.drawImage(q.art[1],x,top);
  /* вода бьёт по уступам */
  for(const [u,y,r,s] of [[919,-62,8,3],[990,-47,9,8],[964,-133,4,5]])foam(X(u),Y(y),r,r>5?9:4,s);
}

/* ---- Родники дальних островов ---- */
function rillFarFall(x,y,d,fall,seed,t){
  const tile=rillTile(1),n=Math.ceil(d/2)+1;
  for(let i=0;i<n;i++){
    const e=i/(n-1)*2-1,p=hash2(i,seed,18),len=rn(fall*(.8+.2*p)*(1-.16*e*e)),v=44+p*30,sx=(i*7+seed)%23;
    const x0=x+rn(i*(d-2)/(n-1)),y0=y+rn(e*e*2);
    for(let a=0;a<len;a+=6){
      const k=a/len,late=Math.max(0,k-.42),h=Math.min(6,len-a);
      const X=x0+rn(e*k*d*.34+late*late*24+Math.sin(k*5+t*.7+i*.5)*late*2.4);
      g.globalAlpha=(a<5?.5:.86)*(1-k*k*k)*(.5+.42*p);
      g.drawImage(tile,sx,((a-PX(t*v))%128+128)%128,2,h,X,y0+a,2,h);
    }
  }
  /* у сгиба светлая нить, у подножия — пыль на ветру */
  g.globalAlpha=.5;g.fillStyle='#8fa9a0';g.fillRect(x+1,y,d-2,1);g.globalAlpha=1;
  rillMist(x+rn(d*.5+7),y+rn(fall*.92),12,6,.15,seed%9);
}
