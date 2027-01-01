// В выпуск входят две самостоятельные страницы. Картины плана должны
// отработать даже после объединения файлов классических скриптов.
const cards=[...document.querySelectorAll('#mapin button[data-l]')];
if(cards.length!==17)throw Error('Количество мест на карте плана');
for(const b of cards){
  b.click();
  const key=b.dataset.l;
  if(document.querySelector('#card h3').textContent!==document.querySelector('#l-'+key+' summary b').textContent||
      b.getAttribute('aria-pressed')!=='true')throw Error('Карта плана '+key);
}
const pictures=[...document.querySelectorAll('canvas[data-show]')];
if(pictures.length!==10||Show.all.length!==pictures.length+1)throw Error('Живые сцены');
for(let i=0;i<5;i++){
  const dt=1/30;
  G.t+=dt;G.ft+=dt;
  for(const s of Show.all)s.frame(dt);
}
for(const c of [...pictures,document.querySelector('#mapin canvas')]){
  const id=c.dataset.show||'world';
  const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  if(!data.some((x,i)=>i%4===3&&x))throw Error('Пустой рисунок '+id);
  __save(c,'plan-'+id);
}
console.log('ok план',cards.length,'мест и',pictures.length,'живых сцен');
