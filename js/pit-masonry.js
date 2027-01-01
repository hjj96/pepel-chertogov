'use strict';
/* Залы глубокой штольни. Камни карниза опираются на капители,
   от плоскости балки отмеряем и столбы, и подвесы. */
const pitMasonry=(()=>{
  // Боковые плоскости восьмерика. Ширина грани меняется у пятки и шейки.
  const rock=MINE.stone,cu=MINE.copper,fe=HUE.iron;
  function facet(u,w){
    const t=u/w;
    return t<-.76?1:t<-.47?2:t<.48?3:t<.78?4:5;
  }
  function lip(b,x,y,w,k=0,r=rock){
    for(let d=-w;d<=w;d++)b.set(x+d,y,r[clamp(k+facet(d,w),0,r.length-1)]);
  }
  function pin(b,x,y){
    b.rect(x-1,y-1,3,3,fe[0]);b.rect(x-1,y-1,2,2,cu[2]);
    b.set(x-1,y-1,cu[5]);b.set(x,y-1,cu[3]);
  }
  function band(b,x,y){
    // Гравировка только на лицевой грани. Рисунок кончается врезом
    // на обоих сгибах и не срезается произвольной шириной столба.
    lip(b,x,y-5,9,-2);
    for(let j=-4;j<=4;j++)lip(b,x,y+j,10,j===-4?2:j===4?-2:j===3?-1:0);
    lip(b,x,y+5,9,-2);lip(b,x,y+6,8,-1);
    for(const d of [-1,1]){
      const u=x+6*d;
      b.rect(u,y-3,1,6,rock[1]);b.set(u,y-1,cu[d<0?2:3]);
      b.line(x,y+2,x+3*d,y-1,rock[0]);b.line(x+3*d,y-1,x+5*d,y+1,rock[0]);
      b.line(x,y+1,x+3*d,y-2,cu[d<0?3:4]);
      b.line(x+3*d,y-2,x+5*d,y,cu[d<0?2:3]);
    }
    b.set(x,y+1,cu[3]);
  }
  function post(b,x,top,base,belts=[]){
    // Кладка под карнизом, прижатая к нему всей шириной верхней плиты.
    b.rect(x-9,top,18,base-top,rock[0]);
    const pitch=(base-top-32)/Math.max(1,rn((base-top-32)/32));
    for(let y=top+10;y<base-9;y++){
      const n=(y-top-16)/pitch,k=rn(n),seam=Math.abs(k-n)<.49/pitch;
      for(let d=-8;d<=8;d++){
        const f=facet(d,8),p=vnoise((x+d)/8+k*11,y/14,x);
        b.set(x+d,y,rock[clamp(f+(p>.83?1:0)-(seam?2:0),0,6)]);
      }
    }
    for(const end of [0,1]){
      const baseY=end?base:top,dir=end?-1:1;
      const shape=end?[12,12,12,11,11,11,10,9,9,9,9,8]:[12,12,12,12,11,11,10,9,9,9,9,9,8,8,8];
      const tone=end?[-2,0,1,-1,0,0,0,0,-1,1,2,0]:[-1,1,0,-1,0,1,1,1,0,-1,1,0,-2,-1,-1];
      for(let j=0;j<shape.length;j++)lip(b,x,baseY+j*dir,shape[j],tone[j]);
    }
    for(const y of belts)band(b,x,y);
  }
  function carvedSpan(b,l,r,y,h,seed){
    // Узор из целых ромбов и гребней. Концы приходятся между замками.
    const n=Math.max(1,rn((r-l+1)/18));
    b.rect(l,y,r-l+1,h,rock[2]);
    for(let j=0;j<n;j++){
      const a=rn(lerp(l,r+1,j/n)),z=rn(lerp(l,r+1,(j+1)/n))-1;
      const m=(a+z)>>1,bright=hash2(a,seed,4)>.69;
      b.rect(a,y+1,z-a+1,h-2,rock[bright?3:2]);
      b.rect(a,y,z-a+1,1,rock[5]);b.rect(a,y+h-2,z-a+1,1,rock[1]);
      b.rect(a,y+h-1,z-a+1,1,rock[0]);b.rect(z,y+1,1,h-3,rock[1]);
      for(const d of [-1,1]){
        const v=d<0?a+1:z-2;
        b.line(v,y+h-4,m,y+4,rock[0]);b.line(v,y+h-5,m,y+3,cu[d<0?3:2]);
      }
    }
  }
  function hall(b,r,y,t,i){
    const xs=[r.x0+12,...(i===7?[2472,2594,2677,2807]:i===4?[2659,2836]:i===9?[730]:[]),r.x1-12];
    // Оставляем просвет и над полностью повёрнутым зубом пресса.
    const top=t+(i===1?5:13),seat=top+14;
    b.rect(r.x0,top,r.x1-r.x0,14,rock[1]);
    for(let j=1;j<xs.length;j++)carvedSpan(b,xs[j-1]+7,xs[j]-7,top,14,i*19+j);
    for(const x of xs){
      // Верхняя постель под каждым замковым камнем в один уровень.
      for(let u=0;u<14;u++)lip(b,x,top+u,6,u===0?2:u===13?-2:u===1?0:-1);
      const m=top+6;
      for(const k of [-1,1]){
        b.line(x,m-3,x+3*k,m,cu[k===1?3:2]);b.line(x+3*k,m,x,m+3,cu[k===1?2:3]);
      }
      b.set(x,m,cu[4]);
      const end=x===xs[0]||x===xs.at(-1);
      const h=i===1?61:i===8?53:i===9?(end?43:32):i===4&&!end?41:78;
      post(b,x,seat,y-4,i===7&&x===xs[0]?[]:[y-h]);
    }
  }
  function crossbar(b,x,z,y){
    // Шипы балки входят в гнёзда за щеками столбов, снизу два раскоса.
    b.rect(x+6,y-5,z-x-11,11,rock[0]);
    b.rect(x+7,y-4,z-x-13,8,rock[3]);
    b.rect(x+7,y-4,z-x-13,1,rock[5]);
    b.rect(x+7,y+3,z-x-13,1,rock[1]);
    for(const d of [1,-1]){
      const a=d===1?x:z;
      for(let k=0;k<11;k++){
        const u=a+d*(8+k);
        b.rect(u,y+5,1,12-k,fe[0]);
        b.rect(u,y+5,1,10-k,fe[2]);
        b.set(u,y+14-k,fe[3]);
      }
      const u=a+d*9;
      b.rect(u-2,y-6,5,13,fe[0]);b.rect(u-1,y-5,3,11,fe[2]);
      b.rect(u-1,y-5,1,10,fe[3]);pin(b,u,y-3);pin(b,u,y+3);
    }
  }
  function eye(b,x,y,len,blue=0,stop=.13){
    // Звено с неподвижной осью. Верх цепочки перекрывает нижнюю дугу.
    hangLamp(b,x,y,len,{kind:blue,stop});
    b.rect(x-3,y-4,7,3,fe[0]);b.rect(x-2,y-4,5,2,fe[3]);
    b.rect(x-2,y-2,5,3,fe[1]);b.rect(x-1,y-2,3,2,fe[4]);
    b.set(x,y-1,fe[0]);b.set(x+2,y,cu[3]);
  }
  function bracket(b,x,y,len,blue=0,d=1){
    const a=x-d*15;
    b.rect(a-1,y-5,3,16,fe[0]);b.rect(a,y-5,2,14,fe[2]);
    b.line(a+d*2,y+7,x-d*2,y-3,fe[1],2);
    b.line(a+d*2,y+6,x-d*2,y-4,fe[3]);
    const l=d===1?a:x-2;
    b.rect(l,y-6,18,4,fe[1]);b.rect(l,y-6,18,1,fe[4]);
    pin(b,a,y-4);pin(b,a,y+7);
    eye(b,x,y,len,blue);
  }
  function strap(b,x,y,len){
    // Обойма целиком обхватывает трубу. Подвес и язычок соосны.
    b.rect(x-3,y-5,7,11,fe[0]);
    for(let j=-5;j<=5;j++)b.rect(x-2,y+j,5,1,fe[[3,4,4,3,3,2,2,2,1,1,0][j+5]]);
    pin(b,x,y-1);
    eye(b,x,y+8,len);
  }
  // Сечение гладкой трубы одно и на прямом участке, и на изгибе.
  const hot=[0,3,4,3,2,1,0];
  function pipeX(b,x,z,y){
    for(let d=-3;d<=3;d++)b.rect(x,y+d,z-x+1,1,cu[hot[d+3]]);
  }
  function pipeY(b,x,y,t){
    for(let d=-3;d<=3;d++)b.rect(x+d,y,1,t-y+1,cu[hot[3-d]]);
  }
  function elbow(b,x,y,dx,dy){
    const u=x+dx*7,v=y+dy*7;
    for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
      const l=Math.hypot(i,j),r=rn(l);
      if(r<4||r>10)continue;
      const a=(dx*i-dy*j)/l;
      const k=3+rn((r-7)*clamp(a,-1,1));
      b.set(u-i*dx,v-j*dy,cu[r===4||r===10?0:hot[clamp(k,1,5)]]);
    }
  }
  function coupling(b,x,y,across=false){
    for(let i=-5;i<=5;i++){
      const k=[0,2,4,3,3,2,2,2,1,1,0][5+(across?-i:i)];
      if(across){
        b.rect(x+i,y-2,1,5,cu[0]);b.rect(x+i,y-1,1,3,cu[k]);
      }else{
        b.rect(x-2,y+i,5,1,cu[0]);b.rect(x-1,y+i,3,1,cu[k]);
      }
    }
  }
  function seat(b,x,y,d){
    for(let j=-7;j<=7;j++){
      const e=Math.abs(j);
      lip(b,x,y+j,e===7?8:9,e===7?-2:j===-6?1:e>4?-1:-2,fe);
    }
    for(const z of [-1,1])pin(b,x-6*d,y+4*z);
    // Втулка уходит за обруч и выходит из его лицевой грани.
    for(let j=-5;j<=5;j++){
      const w=Math.abs(j)>3?3:4;
      b.rect(x-w,y+j,2*w+1,1,cu[[0,2,4,3,3,2,2,1,1,0,0][j+5]]);
    }
    pipeX(b,x+(d===1?0:-7),x+(d===1?7:0),y);
    coupling(b,x+6*d,y);
  }
  // Подача на первый пресс. Два колена сходятся под верхней осью,
  // конец упирается в башмак на левой стойке станины.
  function supply(b,a,z,y,x){
    const t=y-110,l=y-87;
    pipeX(b,a,x-7,t);elbow(b,x,t,-1,1);
    pipeY(b,x,t+7,l-7);elbow(b,x,l,1,-1);
    pipeX(b,x+7,z,l);
    seat(b,a,t,1);seat(b,z,l,-1);
    coupling(b,x-31,t);coupling(b,z-24,l);
    strap(b,a+17,t,5);
  }
  function hearth(b,a,z,y){
    const x=2309,u=2461,t=y-98,l=y-57,r=y-57;
    pipeX(b,a,x-7,l);pipeY(b,x,t+7,l-7);
    elbow(b,x,l,-1,-1);elbow(b,x,t,1,1);
    pipeX(b,x+7,u-7,t);pipeY(b,u,t+7,r-7);
    elbow(b,u,t,-1,1);elbow(b,u,r,1,-1);
    pipeX(b,u+7,z,r);seat(b,a,l,1);seat(b,z,r,-1);
    coupling(b,x,y-78,true);coupling(b,u,y-78,true);
    coupling(b,x-20,l);coupling(b,u+39,r);
    // Вплоть до нижней кромки оставляем место над знаком мастера.
    for(const v of [2329,2443])strap(b,v,t,3);
  }
  function header(b,a,x,v){
    // Три штуцера в одной обойме. Отводы входят в общую
    // медную камеру, за которой выходят два стенных хомута.
    const top=v-48,base=v-7;
    for(let j=top;j<=base;j++){
      const edge=Math.min(j-top,base-j);
      lip(b,a,j,edge===0?8:9,edge===0?-2:j===top+1?1:-1,fe);
      b.rect(a-5,j,9,1,edge<2?fe[1]:fe[2]);
    }
    for(const y of [top+3,base-3])for(const d of [-1,1])pin(b,a+d*5,y);
    for(const dy of [40,27,14]){
      const y=v-dy;
      b.rect(a-4,y-5,10,11,fe[0]);
      b.rect(a-3,y-4,9,9,fe[3]);
      b.rect(a-2,y-3,9,7,cu[0]);
      pipeX(b,a,x,y);coupling(b,a+5,y);
      b.rect(x-8,y-4,4,9,cu[1]);b.rect(x-8,y-4,4,2,cu[3]);
    }
    for(let j=top;j<v-4;j++){
      const d=Math.min(j-top,v-5-j),w=d===0?3:d===1?4:5;
      for(let k=-w;k<=w;k++)b.set(x+k,j,cu[[0,1,1,2,2,2,3,3,4,3,0][k+5]]);
    }
    for(const h of [top+3,v-8]){
      for(let i=-2;i<=2;i++)lip(b,x,h+i,6,i===-1?0:i===0?-1:-2,fe);
      pin(b,x,h);
    }
    // Вертикальная проточка и спускной патрубок совпадают с осью диска.
    b.rect(x-4,v-5,9,5,cu[0]);b.rect(x-3,v-5,7,4,cu[2]);
    b.rect(x+1,v-5,2,4,cu[4]);b.rect(x-5,v-2,11,2,fe[1]);
    b.rect(x-4,v-2,9,1,fe[3]);
    for(const d of [-1,1]){
      b.rect(x+d*5-1,v-3,3,5,fe[1]);b.rect(x+d*5,v-3,1,4,cu[3]);
    }
  }
  return {hall,post,band,crossbar,eye,bracket,strap,pin,lip,hearth,header,seat,supply};
})();
