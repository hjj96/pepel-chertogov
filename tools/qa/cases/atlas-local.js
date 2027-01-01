/* Сначала смотрим издалека, не заходя ни в одну из земель. */
const story=JSON.stringify(snap());
localStorage.setItem(KEY,story);
roamStart('pass');
const before=JSON.stringify(snap()),ids=Object.keys(NORTH_PINS);
check('на вольном листе нет записанных побед',!northStats()&&!northTaleCount());
const c=$id('chart'),box=c.parentElement;
Object.defineProperty(box,'clientWidth',{value:Math.min(innerWidth-44,840)});
let count=0;
for(const id of ids) {
  showChart(id);drawChart(.05);__save(c,'atlas-local-'+id);
  const D=CHLAND[id],page=CHART,ff=northFires(id);
  check('вся земля · '+id,page.id===id&&chKnown(id)&&
    (D.rooms?D.rooms.every(chSeen):chPlace(id,(D.len||3160)-32,0).on));
  if(page.marks.some(m=>!(m.x>=0&&m.x<D.M.w&&m.y>=0&&m.y<D.M.h))) throw Error('За рамкой · '+id);
  if($id('lands').querySelector('select').options.length!==ids.length)throw Error('Недостаёт земель · '+id);
  c.getBoundingClientRect=()=>({left:11,top:21,width:parseFloat(c.style.width),height:parseFloat(c.style.height)});
  for(const f of ff) {
    const m=page.marks.find(m=>m.fire===f.i);
    if(!m||m.s!=='fire'||!chPlace(id,f.x,f.h||0)?.on)throw Error('Нет очага · '+f.name);
    const r=c.getBoundingClientRect();
    c.dispatchEvent(new MouseEvent('click',{clientX:r.left+m.x*r.width/D.M.w,clientY:r.top+(m.y-4)*r.height/D.M.h}));
    if(page.fire!==f.i||page.selected?.x!==f.x||!$id('where').textContent.includes('Перейти к огню'))throw Error('Промах · '+f.name);
    count++;
  }
  $id('lands').querySelector('.chart-fires button:last-child').click();
  if(page.fire!==ff[0].i)throw Error('Не вернулся к первому огню · '+id);
  drawChart(.05);
}
check('касанием доступны все огни · '+count,count===FIRES.length);
check('просмотр не переносит героя и не выдаёт открытий',JSON.stringify(snap())===before);
sagaClose();
check('сюжетная запись цела',localStorage.getItem(KEY)===story&&!G.roam);
check('в саге рельеф за туманом',!chKnown('pass')&&!chPlace('pass',4200,0).on&&
  !CHLAND.prison.rooms.some(chSeen)&&!atlasShown('undercroft'));
