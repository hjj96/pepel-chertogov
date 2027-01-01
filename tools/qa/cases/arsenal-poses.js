await testPlace("refuge",970);BAG.arms.push(...ELEMENT_STAVES,'staff');bagTab='arms';
const c=$id('doll');Object.defineProperties(c,{clientWidth:{value:150},clientHeight:{value:154}});
const sheet=document.createElement('canvas');sheet.width=900;sheet.height=770;
const ctx=sheet.getContext('2d');let row=0;
for(const id of ELEMENT_STAVES.concat('staff')){
 wield(id);dollShow(id,true,false);const D=DOLL;
 let left=100,right=0,top=100;let col=0;
 for(let i=0;i<108;i++){
  D.t=i/60-.25;
  drawDoll(1/60);if([6,19,23,46,68,99].includes(i))ctx.drawImage(c,col++*150,row*154);
  const buf=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  for(let j=3;j<buf.length;j+=4)if(buf[j]>8){
    // У каменной стены красный канал не превышает 48. Пол ниже 134.
    if(buf[j-3]<61)continue;
    const x=(j>>2)%c.width,y=Math.floor((j>>2)/c.width);if(y>=134)continue;
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(top,y);
  }
 }
 check(id+' замах и камень входят в кадр',left>1&&top>1&&right<c.width-2&&right-left>80);
 row++;
}
__save(sheet,'staff-poses');
