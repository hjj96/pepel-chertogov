// Готовый слой без вращающихся крыльев, ведра и колокола.
// У опор должна быть ширина и у верхнего, и у нижнего стыка.
function span(at,base=1){
  const y=WORLD_UP+rn(ground(at))+base;
  const px=W.back.getContext('2d').getImageData(at-55,y-140,111,144).data;
  return (name,x,h,half=0)=>{
    for(let i=x-half;i<=x+half;i++){
      if(!px[4*((140-h)*111+i+55)+3])throw Error([name,at+i,y-h-WORLD_UP].join(' '));
    }
  };
}
await testPlace('harvest',1370);
const mill=span(1370),well=span(RYE_WELL,0);
for(const d of [-1,1]){
  for(let h=100;h<=116;h++)for(const u of [28,40])mill('перила',u*d,h,1);
  for(let j=0;j<=17;j++)mill('подкос галереи',d*rn(26+14*j/17),85+j,1);
  for(let h=8;h<=60;h++)well('стойка ворота',d*25,h,2);
  for(let i=0;i<42;i++)well('стропило',d*i,rn(76-26*i/42));
  for(let i=0;i<=25;i++)well('ворот',d*i,43);
}
const shrine=W.north.sites.find(q=>q.kind==='shrine');
for(let x=shrine.x-43;x<=shrine.x+43;x++)if(ryeHeight(x)>.3)throw Error('колосья у скамьи '+x);
check('мельница, колодец и подход к скамье',true);
await testPlace('barrows',830);
for(const x of YARD_BELLS){
  const bell=span(x);
  for(const d of [-1,1]){
    for(let h=3;h<=90;h++)bell('стойка звонницы',d*39,h,3);
    for(let h=0;h<=21;h++)bell('внутренний подкос',d*rn(39-26*h/21),h+62,1);
    for(let h=0;h<=36;h++)bell('наружная опора',d*rn(48-h/4),h,1);
    for(let h=0;h<=32;h++)bell('скат',d*h,126-rn(41*h/45));
  }
  check('звонница '+x,true);
}
