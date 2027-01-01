// Срезы кухонных деталей от земли до крепежа. FRAMES=1 node run.cjs props-pantry
const board=paper(3*78,140),brush=board.getContext('2d');
for(const [i,[side,h,seed]] of [[1,124,8],[-1,97,411],[-1,118,8]].entries()){
  const b=new Buf(78,140),x=39,y=133;
  larderKnife(b,x,y,side,h,seed);
  const c=b.canvas(),a=testParts(c,y),base=rn(h*.65);
  check('лезвие достаёт до пола',a.all.length===1&&a.all[0].y1===0);
  // Срезы по всем металлическим обоймам. За кромкой рукояти
  // с обеих сторон остаётся место под заклёпки.
  for(const z of [base+3,base+(h-base)*.44,h-6]){
    const v=y-rn(z),band=[];
    for(let j=0;j<b.w;j++)if(KITCH.bronze.includes(b.get(j,v)))band.push(j);
    const mid=x+side*(.16*z-1-2*(z-base)/(h-base));
    check('обойма на оси ножа '+i+' '+v,band.length>=13&&Math.abs((band.at(-1)+band[0])/2-mid)<1);
  }
  brush.drawImage(c,i*c.width,0);
}
__save(board,'props-burrow-knives');
for(const [x,n] of [[177,8],[340,4],[75,6],[187,6],[269,6],[342,6]]){
  const b=new Buf(281,192);larderRoots(b,140,11,n,x+61);
  const {all}=testParts(b.canvas(),11);
  check('ветви спускаются от свода '+x,all.length&&all.every(a=>a.y0<=0));
}
