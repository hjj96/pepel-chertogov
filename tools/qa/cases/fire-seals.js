// Под обоими волчьими навершиями проверяем в изоляции поворот
// медальонов. Сквозь торец не должно быть видно стены на заднем плане.
G.roam=true;await testPlace("twins",160);G.foes=[];
const s=northR();
let count=0;
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const [j,x] of MERIDIAN.posts.entries()){
  for(const n of [0,1])for(let i=-20;i<=20;i++){
    s.track=n+.5+i/200;
    g.clearRect(0,0,66,72);
    meridianFaces(s,u=>u-x+32,v=>v+98,66);
    const pixels=g.getImageData(6,23,53,19).data;
    for(let y=0;y<19;y++){
      let row=0,ended=false;
      for(let x=0;x<53;x++){
        if(pixels[4*(y*53+x)+3]){
          if(ended)throw Error('разрыв торца · '+[j,s.track,y]);
          row++;
        }else if(row)ended=true;
      }
      if(row<7)throw Error('нет толщины · '+[j,s.track,y]);
    }
    count++;
  }
}
g.restore();
check('обороты печатей · '+count,count===164);
