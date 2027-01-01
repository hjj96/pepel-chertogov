G.god=false;
const original=JSON.stringify({...snap(),embers:19,lv:{hp:2,st:1,str:0}});
localStorage.setItem(KEY,original);toTitle();check('заглавное меню',G.mode==='title'&&!!saved);
$('b-roam').click();
check('отдельный режим',G.mode==='saga'&&G.roam&&G.fires.every(Boolean));
const ids=Object.keys(NORTH_PINS);
check('открыты все земли',$('roam-index').options.length===ids.length&&Object.keys(LANDS).every(id=>id==='fall'||ids.includes(id)));
let sum=0;
function selectLand(id){
  const list=$('roam-index');list.value=id;list.onchange();const nodes=[...$('north-detail').querySelectorAll('button.kindled')];
  if(!nodes.length)throw Error('без костра '+id);
  if(!nodes.every(q=>!q.disabled))throw Error('погасший костёр '+id);
  return nodes;
}
for(const id of ids)sum+=selectLand(id).length;
check('зажжены все '+sum+' костров',sum===FIRES.length);
for(const id of ['throne','isles','barrows','undercroft','road']){
  selectLand(id)[0].click();await travelTo(id);
  check('переход сохранён',readSave(null,ROAM_KEY).lastFire===G.lastFire&&FIRES[G.lastFire].land===id);
  check('сюжетная запись цела',localStorage.getItem(KEY)===original);
  testStep(3);stillShot('roam-'+id);openAtlas();
}
sagaClose();pauseGame(true);$('b-menu').click();check("возврат",waitFor(()=>G.mode==='title'));
check('снова обычный герой',!G.roam&&G.embers===19&&G.lv.hp===2&&!G.fires.at(-1));
roamStart('storm');check('быстрая ссылка',SAGA_SHEET.selected==='storm');sagaClose();
check('отмена выбора',!G.roam&&G.mode==='title'&&localStorage.getItem(KEY)===original);
