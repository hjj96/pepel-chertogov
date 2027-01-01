// Ссылка ведёт сразу к указанному костру в выбранной земле.
const f=northFires('wild')[2];
check('до затемнения',G.roam&&G.trans?.fromMap&&G.lastFire===f.i);
await travelTo('wild');testStep(10);
check('третий огонь',Math.abs(P.x-f.x-SEAT)<4&&G.fires.every(Boolean)&&G.lastFire===f.i);
stillShot('roam-link-wild');
const story=JSON.stringify({...snap(),roam:false,embers:9378,taken:{jump:1}});
localStorage.setItem(KEY,story);
let total=0;
for(const i in FIRES){
  const u=new URL(roamAddress(+i)),q=u.searchParams;
  if(u.origin!==location.origin||u.pathname!==location.pathname||u.hash||q.has('test'))throw Error('лишние параметры');
  const id=q.get('free'),index=q.get('fire');
  if(id!==FIRES[i].land||roamHearth(id,index)?.i!==+i)throw Error('огонь '+i);
  total++;
}
check('адреса всех костров',total===73);
for(const id of ['','1','__proto__','forest2','WILD'])if(roamHearth(id,'1'))throw Error('неизвестная земля');
for(const k of ['','0','-1','1.2','2e0','01','5','+2',null,undefined])if(roamHearth('wild',k))throw Error('несуществующий огонь');
check('плохой номер не телепортирует',!roamHearth('wild','11'));
bagTab='map';openBag(true);showChart('mine2');
const next=northFires('mine2').at(-1);chPickFire(next.i);
const b=$('where').querySelector('.roam-link');
check('у огня есть ссылка',b&&!b.hidden);
b.click();await Promise.resolve();
const a=$('where').querySelector('.fire-address');
check('без буфера ссылка выделена',a?.value===roamAddress(next.i)&&a.selectionEnd===a.value.length&&a.selectionStart===0);
a.blur();let result='';
Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{result=url;}},configurable:true});
b.click();await Promise.resolve();
check('прямая ссылка',result===roamAddress(next.i)&&b.textContent.includes('скопирована'));
const go=$('where').querySelector('button.main');
go.click();await travelTo(next.land);testStep(11);
check('прошли на нужный ярус',G.lastFire===next.i&&Math.abs(P.x-next.x-SEAT)<4&&Math.abs(P.y+next.h)<3);
saveGame();
check('у саги отдельная запись',localStorage.getItem(KEY)===story&&readSave(null,ROAM_KEY).lastFire===next.i);
$('b-menu').click();
for(let i=0;i<330&&G.mode!=='title';i++){
  if(G.travel||G.trans?.wait){await new Promise(r=>setTimeout(r,3));i--;continue;}
  testStep();
}
check('можно вернуться к саге',G.mode==='title'&&!G.roam&&G.embers===9378);
roamStart('wild','53');
check('при опечатке выбираем огонь сами',G.mode==='saga'&&SAGA_SHEET.selected==='wild'&&!G.trans);
sagaClose();check('ничего не перезаписали',!G.roam&&localStorage.getItem(KEY)===story);
