// Рейсы с обеих сторон к верхней почте и обратно. Считаем
// пересечения настоящих пикселей корпуса и паруса с обеими
// поверхностями игрового плана, включая стойки, ёлки и стропы.
G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
G.roam=true;G.god=false;
await testPlace("isles",AERIE.west);
const s=northR(),c=W.north.skiff;
G.foes=[];
const alpha=b=>b.getContext('2d').getImageData(0,0,b.width,b.height).data;
const src=alpha(c.cv),near=alpha(W.front),back=alpha(W.back);
const samples=[];
for(let j=0;j<c.cv.height;j++)for(let i=0;i<c.cv.width;i++)
  if(src[(j*c.cv.width+i)*4+3]>64)samples.push([i-c.x,j-c.y]);
for(const [i,top] of [[0,false],[0,true],[1,false],[1,true]]){
  const u=top?AERIE.docks[i]:i?AERIE.east:AERIE.west;
  hereAt(u,top?AERIE.loft:null);G.cam.h=top?AERIE.loft:heightAt(u);testStep(45);
  use(top?i?'колоколу':'западный':'Стрижиной почте');
  const a=s.skiff,d=Math.sign(a.u-a.x);
  let largest=0,flight=0,drift=0,visible=0,lowest=0,corner=0,rider=0,tip=0,where='';
  for(let n=0;s.skiff&&n<400;n++){
    testStep();
    if(!s.skiff||!a.lift)continue;
    const k=a.age/a.dur,name='air-'+i+'-'+Number(top);
    if([.04,.119,.184,.236,.34,.49,.665,.763,.81,.875,.94,.974].some(t=>k>=t&&k-1/(60*a.dur)<t)){
      stillShot(name+'-'+rn(k*100));
    }
    const foot=V.gy+G.cam.h+P.y;
    rider=Math.max(rider,48-foot,foot+3-V.h);
    if(a.lift<.18)continue;
    if(k>.227&&k<.785){
      flight++;
      drift=Math.max(drift,Math.abs(P.x-a.boatX),Math.abs(P.y-a.boatY));
      const y=V.gy+G.cam.h+a.boatY,x=a.boatX-G.cam.x+V.w/2;
      if(111-y>tip){tip=111-y;where=rn(k*100);}
      lowest=Math.max(lowest,y+37-V.h);corner=Math.max(corner,76-x,x+76-V.w);
    }
    const angle=.028*Math.sin(a.age*3.65),co=Math.cos(angle),si=Math.sin(angle);
    const x=rn(a.boatX),y=rn(a.boatY);
    let count=0;
    for(const [px,py] of samples){
      const o=x+d*rn(px*co-py*si),z=y+rn(py*co+px*si);
      if(back[4*((z+WORLD_UP)*W.back.width+o)+3]>64||near[4*((z+FRONT_UP)*W.front.width+o)+3]>64)count++;
    }
    if(count>largest){largest=count;console.log(name,n,x,y,count);}
    visible++;
  }
  console.log(i,top,'пересечение',largest,'моменты',visible,flight,'край',rn(corner),rn(lowest),'мачта',rn(tip),where,'герой',rn(rider),'сдвиг',drift);
  check('корпус и парус не задевают причалы',samples.length>1000&&largest===0&&visible>265);
  check('герой в кадре',rider===0);
  if(V.h>=184&&V.w>=258)check('парус, нос и киль видны в полёте',tip===0&&lowest===0&&corner===0);
  check('прибытие',!s.skiff&&P.hp>0&&Math.abs(P.x-a.u)<1&&Math.abs(P.y-a.v)<1);
  check('опора под ногами',drift===0&&flight>154);
}
