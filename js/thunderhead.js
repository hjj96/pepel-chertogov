'use strict';
/* Молнии Хлоррити связаны в ряд: отбитая размыкает остальные, медный след между знаками гаснет. */
// Если всаднику сбили руку до выпуска, жёлтые зубцы гаснут на месте.
// Отбитая молния размыкает только свой ряд, не трогая погоду и мачты.
function thunderOpen(f,chain,reflected){
  let count=0;
  for(const m of northR().marks)if(m.src===f&&m.chain===chain&&!m.done){
    m.done=true;m.t=m.delay;m.earth=true;count++;
  }
  if(count&&reflected){
    lordSpeak(f,'ground');
    snd('tapIron',f.x,.6);
  }
}
function thunderLink(m,x,y){
  if(m.earth){
    const k=clamp((m.t-m.delay)/.34,0,1);
    g.save();
    g.globalAlpha=1-k*k;
    for(const d of [-1,1]){
      const a=x+d*(m.r+2);
      northLine(a,y-2,a-d*(3+4*k),y-7+5*k,'#7c5629',2);
      northLine(a,y-3,a-d*(3+4*k),y-8+5*k,'#ffe7a4');
      for(let j=0;j<4;j++)northPixel(x+d*(6+j*4+10*k),y-3-(9+j*2)*Math.sin(Math.PI*k),2,1,'#ffecaf');
    }
    g.restore();return;
  }
  if(m.done||m.nextX==null||!northR().marks.some(q=>!q.done&&q.chain===m.chain&&q.x===m.nextX))return;
  const len=m.nextX-m.x-2*(m.r+2),mid=x+(m.nextX-m.x)/2;
  for(let i=-1;i<=1;i+=2){
    northLine(mid+i*2,y-2,mid+i*len/2,y-2,'#633c38',2);
    northLine(mid+i*2,y-2,mid+i*len/2,y-2,'#dfa562');
  }
  northPixel(mid-2,y-4,5,4,'#a86d42');northPixel(mid-1,y-4,3,2,'#ffeba2');
}
