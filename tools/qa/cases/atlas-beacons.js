/* Список горящих костров сначала показывает место. До отдельного
   нажатия «Перейти» не меняются ни земля, ни привал, ни запись. */
const story=JSON.stringify(snap());
localStorage.setItem(KEY,story);
roamStart('road');
const q=SAGA_SHEET,before=JSON.stringify(snap());
const finder=()=>document.querySelector('.north-find select');
const list=finder();
let detail=$('north-detail');
check('все огни в поиске',list.options.length===FIRES.length+1);
for(const [i,f] of FIRES.entries()){
  list.value=i;list.onchange();
  const button=detail.querySelector('.north-fires .aimed');
  const pin=detail.querySelector('.north-number.aimed');
  if(q.selected!==f.land||button?.dataset.fire!==String(i)||pin?.textContent!==button.querySelector('b').textContent||
    button!==document.activeElement||q.pages[f.land].fire!==i||list.value!==''||G.trans)
    throw Error('Выбор костра · '+f.land+' · '+f.name);
}
check('поиск только показывает',G.mode==='saga'&&JSON.stringify(snap())===before);
sagaClose();
check('сюжетная запись цела',localStorage.getItem(KEY)===story);
await testPlace('road',FIRES[0].x);
G.walk.road=[20,490];
G.fires.fill(false);G.fires[0]=true;
openAtlas();
detail=$('north-detail');
check('только свой костёр',finder().options.length===2&&finder().options[1].value==='0');
check('имён за туманом нет',detail.querySelectorAll('.north-fires button').length===1&&!detail.textContent.includes(FIRES[1].name));
detail.querySelector('[data-fire="0"]').click();
check('в пути без перехода',!G.trans&&q.pages.road.fire===0&&detail.querySelector('.north-number.aimed')?.textContent==='1');
clickText('Карта местности');
check('выбор перешёл на местный лист',CHART.id==='road'&&CHART.fire===0);
const canvas=$id('chart'),box=canvas.parentElement;
Object.defineProperties(box,{clientWidth:{value:366},clientHeight:{value:138}});
chZoom(0);
const width=()=>parseFloat(canvas.style.width);
check('обзор целиком',width()<=366&&parseFloat(canvas.style.height)<=138&&CHART.minus.disabled);
CHART.plus.click();
check('приближение к выбранному костру',width()>366&&CHART.fire===0&&!CHART.minus.disabled);
G.roam=true;G.fires.fill(true);
let checked=0;
for(const id of SAGA_OLD){
  showChart(id);
  for(const fire of northFires(id)){
    const select=CHART.fireSelect;select.value=fire.i;select.onchange();
    const spot=chSpot(id,fire.x,fire.h||0),hero=chKnightSpot(CHART,spot);
    const mark=CHART.marks.find(m=>m.fire===fire.i),r=chStampBounds(mark);
    const x=hero.side?hero.x-2*hero.side:spot[0],y=hero.y;
    if(CHART.fire!==fire.i||select.title!==fire.name||G.trans||
      (!hero.side&&!hero.reverse&&y>r.t)||hero.reverse&&y<r.b||hero.side&&x+8>r.l&&x-8<r.r)
      throw Error('Шлем над пламенем · '+id+' · '+fire.name);
    checked++;
  }
}
check('шлем не заслоняет костры первых шести земель',checked===12);
