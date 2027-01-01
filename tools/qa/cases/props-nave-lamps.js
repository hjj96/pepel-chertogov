// Проверяем настоящие контуры раскосов и щитов до установки факелов.
const shield=wallShield,timber=beam,obstacles=new Buf(NAVE.L,NAVE.H);
wallShield=function(b,x,y,r,...args){
  if(b.w===NAVE.L&&y>NAVE.U-NAVE.B)obstacles.ellipse(x,y,r+.5,r+.5,INK);
  shield(b,x,y,r,...args);
};
beam=function(b,x,y,z,t,...args){
  if(b.w===NAVE.L&&x!==z&&y!==t&&x>1280&&x<1664&&y<NAVE.U-NAVE.A)
    timber(obstacles,x,y,z,t,...args);
  timber(b,x,y,z,t,...args);
};
await testPlace('bone',182,'move',-NAVE.A);
wallShield=shield;beam=timber;
check('раскос и щит',obstacles.get(1380,NAVE.U-NAVE.A-115)&&obstacles.get(940,NAVE.U-NAVE.C-66));
for(const [x,h,cold] of W.flames){
  const flame=cold?fireCold:fireSm;
  for(let n=0;n<16;n++){
    const c=flame.at(x*.83+h*.17,cold?.76:.87),w=c.width,H=c.height;
    const a=c.getContext('2d').getImageData(0,0,w,H).data;
    for(let i=0;i<w*H;i++)if(a[4*i+3]&&obstacles.get(x-(w>>1)+i%w,NAVE.U-h+1-H+Math.floor(i/w)))
      throw Error('Огонь задел щит или раскос · '+[x,h]);
    stepFires(.09);
  }
}
