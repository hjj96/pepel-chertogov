'use strict';
/* Ладья из-за излучины. Точка привязки — гнездо мачты, на 23 выше
   киля. В момент удара нос оседает, трос обрывается и мачта падает. */
const FORD_HULL={x:535,y:-9,a:2.86,smash:3,fallen:4.21};
function fordKeel(n){
  return made('ford-keel-'+n,()=>{
    const b=new Buf(272,132),r=HOLM.char,d=FORD.red;
    for(let i=5-n;i<5;i++){
      const x=79+i*26,y=100;
      b.ellipse(x,y-5,10,14,r[2]);
      b.rect(x-4,y-15,9,10,HOLM.ash[2]);
      b.ellipse(x,y-16,6,6,HOLM.burnt[2]);
      b.rect(x-7,y-17,14,2,HOLM.ash[3]);b.rect(x,y-21,2,9,HOLM.ash[4]);
      b.rect(x-6,y-15,2,1,FORD.rim[6]);
      b.path([x-6,y-3,x-12,y-8,x-13,y-17],r[4],3);
      b.path([x-10,y,x-17,y-38],r[2],2);
      b.poly([x-17,y-32,x-20,y-40,x-16,y-36],HOLM.ash[5]);
    }
    const hull=drakkar(b,136,124,r,{L:94,H:26,up:47,s:.76,k:3,seed:512,dir:-1,eye:hex('#e89f4e')});
    for(let i=-3;i<=3;i++){
      const [x,y]=hull.at(i*.208);
      fordShield(b,rn(x),rn(y)+5,9,{red:true,mark:i%2?1:0,gold:i===0,bronze:i===0});
    }
    for(const i of [-1,1])for(let n=0;n<6;n++){
      const [x,y]=hull.at(.797*i);
      b.rect(x-3+n,y,1,7,r[n%2?4:6]);
    }
    // Короткое кормовое весло, у него две бронзовые полоски.
    brace(b,195,94,248,129,4,836);
    b.poly([224,110,249,125,249,131,238,131,221,114],r[3]);
    b.path([222,112,246,128],r[6]);b.path([215,103,211,108],FORD.rim[6],2);
    return outlined(b).canvas();
  });
}
function fordYard(){
  return made('ford-yard',()=>{
    const b=new Buf(138,138),r=HOLM.char,c=FORD.red,m=HOLM.thatch;
    stanchion(b,69,136,7,6,2316);
    joist(b,9,127,17,5,2432);
    for(let i=0;i<6;i++)b.rect(64,7+i,10,1,i%2?m[5]:m[2]);
    for(let i=0;i<101;i++){
      const t=i/100,v=Math.sin(Math.PI*t),k=i%14;
      const fringe=rn(vnoise(i/7,2,114)*3+(hash2(i,1,517)>.84?3:0));
      const l=64+rn(4*v)-fringe;
      for(let j=0;j<l;j++){
        const s=j/65,u=rn(17+i-9*Math.sin(s*3)*(1+v*.5)),h=22+rn(v*2)+j;
        const dy=Math.abs(j-30);
        const q=k===0?-1:k>11?1:0;
        const cross=Math.abs(i-51)+dy;
        const badge=cross<21;
        if(i>75&&i<84&&Math.abs(j-49-(i-78)*.8)<2)continue;
        const p=clamp(rn(3.6+Math.sin(k/14*6+s*1.6)*.67+(s<.15?-1:s>.87?1:0)+q),1,7);
        b.set(u,h,cross>15&&cross<=17||Math.abs(i-50)<=1&&dy<12||badge&&Math.abs(i-50)+Math.abs(j-24)<7?FORD.rim[6]:
          badge?FORD.red[2]:(i/14|0)%2?m[p]:c[p]);
      }
    }
    for(let x=19;x<120;x+=12)b.rect(x,16,2,7,m[2]);
    for(const d of [-1,1])for(let i=-1;i<=1;i++)b.rect(69+53*d+i,14,1,7,m[i?2:5]);
    for(let i=0;i<4;i++)b.rect(66+i*2,15,1,9,FORD.rim[5]);
    return outlined(b).canvas();
  });
}
function fordBoatPose(t){
  const u=clamp(t/3,0,1),v=clamp((t-FORD_HULL.smash)/1.53,0,1),bow=Math.sin(u*Math.PI);
  const x=rn(lerp(811,FORD_HULL.x,u)+v*3),y=rn(lerp(-32,FORD_HULL.y,u*u)+3*Math.sin(G.t*2)*bow+13*v);
  const a=v>0?-.19*Math.sin(Math.PI*v)+.074*v:-.04*Math.sin(G.t*1.3);
  const k=.48+u*.52;
  return {x,y,a,k,u,v};
}
function fordStay(x,y,u,v,sag,inner){
  const n=sag?9:1;
  let a=x,b=y;
  for(let i=1;i<=n;i++){
    const t=i/n,bow=4*t*(1-t)*sag;
    const px=rn(lerp(x,u,t)+bow),py=rn(lerp(y,v,t)+Math.abs(bow)*.52);
    northLine(a,b,px,py,inner?'#583b28':'#32211d');
    if(inner)northLine(a,b-1,px,py-1,'#866443');
    a=px;b=py;
  }
}
function fordShipDraw(b,X,Y,w){
  const t=b?.boat||5,z=fordBoatPose(t),x=X(z.x),y=Y(z.y),v=z.v;
  if(x<-142||x>w+156)return;
  const h=clamp((t-3.1)/1.1,0,1),k=1-smooth(v),wave=G.t;
  const fall=smooth(h);
  g.save();
  // Приходящую ладью видно только над обрывом. В киль бьёт зыбь.
  g.beginPath();g.rect(X(322),0,X(667)-X(322),Y(-3));g.clip();
  const crew=b?.active&&b.n===6?Math.max(0,5-b.count):0;
  const hull=fordKeel(crew),yard=fordYard();
  g.save();g.translate(x,y);g.scale(z.k,z.k*.91);g.rotate(z.a);
  // Один и тот же поворот для мачты и креплений. После удара
  // сперва лопаются натянутые кормовые ванты, носовые провисают.
  const roll=f=>-f*1.43+.036*Math.sin(wave*2)*(1-f);
  if(h<.56)for(const d of [-1,1])for(const inner of [false,true]){
    const cut=(d===1?.06:.21)+(inner?.04:0);
    if(h>=cut+.3)continue;
    const a=roll(h>cut?smooth(cut):fall),c=Math.cos(a),s=Math.sin(a);
    const u=inner?0:53*d,v=inner?-125:-118;
    const q=Math.max(0,(h-cut)/.3),loose=Math.sin(Math.PI*q);
    const ex=lerp(u*c-v*s,63*d,q)+d*loose*12;
    const ey=lerp(-23+v*c+u*s,-23,q*q);
    const sag=(d<0?Math.min(h,cut)*-53:0)*(1-q)-d*loose*14;
    fordStay(75*d,-35,ex,ey,sag,inner);
  }
  g.save();g.translate(0,-23);g.rotate(roll(fall));
  if(fall>.64)g.translate(0,rn(12*(fall-.64)));
  g.drawImage(yard,-69,-135);g.restore();
  g.globalAlpha=1-v*.29;
  g.drawImage(hull,-136,-124);
  g.globalAlpha*=k;
  if(k>0)for(let i=-2;i<=2;i++){
    const m=Math.sin(wave*4+i*.12),l=Math.cos(wave*4+i*.12);
    const x0=i*19+9,x1=x0+13+rn(m*17),v=rn(-6-l*5);
    northLine(x0,-15,x1,v,'#261917',3);
    northLine(x0,-15,x1,v,'#8e6843');
    northLine(x1,v,x1+rn(m*4)+3,v+2,'#7b5736',2);
  }
  g.restore();g.restore();
  if(v<1){
    const nose=X(z.x-rn(91*z.k)),top=Math.min(Y(-5),y-6);
    if(X(650)>nose){
      foam(nose,top,12+rn(6*z.k),26,14);
      for(let i=0;i<28;i++){
        const u=(G.t*.83+i*.037)%1,dx=rn(u*146*z.k);
        g.globalAlpha=(1-u)*.74;
        northPixel(nose+dx,top+rn(2*Math.sin(i*8+wave*3)),rn(z.k*(3+11*u)),1,i%3?'#98acaa':'#ced9bd');
      }
      g.globalAlpha=1;
    }
  }else if(y>0){
    // Пролом остаётся после боя. С паруса капает вода.
    for(let j=0;j<3;j++){
      const u=(wave*.82+j/3)%1;
      northPixel(X(483+j*59),Y(-17+u*19),1,2,'#aaa785');
    }
  }
}
function fordLand(b,dt){
  if(b.boat>6)return;
  const t=b.boat,z=fordBoatPose(t);b.boat+=dt;
  if(t<1.6&&b.boat>=1.6){snd('creak',640);snd('fordCall',674,.56);}
  if(t<3&&b.boat>=3){
    shake(6);snd('slam',526);snd('splash',489,1.3);buzz('hard');
    for(let x=447;x<602;x+=21)plashAt(x,2);
    for(let i=0;i<34;i++){
      const x=471+Math.random()*111;
      part(x,-13,rnd(-96,54),rnd(-156,-54),rnd(.35,.91),pick(HOLM.char),{g:430,s:2});
    }
    if(Math.abs(P.x-452)<27&&Math.abs(P.y-ground(P.x))<15)
      northDamage('rock',{dmg:9,x:469,low:true,push:92,stam:23});
  }
  if(t<4.2&&b.boat>=4.2){snd('crack',505);shake(3);plashAt(439,2.4);}
  if(t<2.87&&z.x<700&&Math.random()<dt*11)ripple(z.x-rn(76*z.k),1.3,7);
}
function fordGangway(b,i){return [477,583,514,559,465,602,534,568][(i+b.n)%8];}
