// Концы плах под лавками Гуннаров, очагами и Астрид.
await testPlace("holm2",550);
const ctx=W.front.getContext('2d');
for(const [a,b] of [[406,665],[1263,1454]]){
  const y=FRONT_UP+rn(ground(a)),w=b-a;
  const p=new Uint32Array(ctx.getImageData(a,y,w,7).data.buffer);
  for(let i=0;i<w;i++){
    if(!p[i]||p[i]===HGLOOM||[1,2,3,4,5,6].every(j=>p[i]===p[i+w*j]))
      throw Error('пустая лага '+(a+i));
  }
  check('плахи '+a+'…'+(b-1),p.length===w*7);
}
for(const x of [560,631,1411]){
  hereAt(x-42);testStep(68);stillShot('fire-flooring-'+x);
}
