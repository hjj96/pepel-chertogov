// Жаровни — отдельные точки действия, их нет среди костров отдыха.
await testPlace('bone',182,'move',-NAVE.A);
const s=northR();
for(const [x,h] of NAVE.braziers){
  const blocks=G.props.filter(p=>p.s==='ok'&&p.y>-h-38&&p.y-p.h<-h-2&&Math.abs(p.x-x)<18+p.w/2);
  check('подход к жаровне '+x,!blocks.length&&!G.foes.some(f=>Math.abs(f.y+h)<28&&Math.abs(f.x-x)<18+f.r));
}
G.foes=[];
for(const [x,h] of NAVE.braziers){
  s.lit=0;hereAt(x,h);
  use('зажечь факел');testStep(17);
  check('зажёгся от жаровни '+x,s.lit>0&&!s.wet);
  hereAt(x+(x<LEVEL_W-95?45:-45),h);G.prompt=null;
  stillShot('props-nave-'+h+'-'+x);
}
