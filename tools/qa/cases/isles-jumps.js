G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
await testPlace("isles",175);
const s=northR();
G.foes=[];
function through(end,slack){
  const dir=Math.sign(end-P.x),q=[];
  I.kl=dir<0;I.kr=dir>0;
  let peak=0;
  for(let i=0;i<3200&&dir*(end-P.x)>3;i++){
    const edge=PITS.find(p=>dir>0?P.x>p.x0-slack&&P.x<p.x0:P.x>p.x1&&P.x<p.x1+slack);
    if(edge&&P.state==='move'&&!P.air){
      q.push(edge.id);I.press('jump');I.release('jump');
    }
    testStep();
    if(i%36===0)drawFrame(.045);
    if(P.air)peak=Math.max(peak,-P.y);
    if(s.fell)throw Error('упал в '+q.at(-1)+' со стороны '+dir+' на '+P.x+' '+P.y+' '+P.st);
  }
  I.kl=I.kr=false;testStep(17);
  check('прыжки '+dir+' × '+q.length+' с '+slack+' клеток, высота '+rn(peak),Math.abs(P.x-end)<12&&!P.air&&P.state==='move'&&q.length===14);
}
through(2880,9);through(150,9);
through(2880,12);through(155,12);
