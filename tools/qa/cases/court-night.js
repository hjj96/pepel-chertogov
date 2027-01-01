const story=JSON.stringify(snap());
localStorage.setItem(KEY,story);
roamStart('refuge');
const detail=()=>$('north-detail');
function festival(match){
 const b=[...detail().querySelectorAll('button')].find(v=>v.textContent.includes(match));
 check('кнопка '+match,b&&!b.disabled);b.click();
}
festival('Собрать всех');
check('прогулка',G.roam&&courtGathered()&&!G.taken['house-helga']);
check('зов без изменения сюжета',localStorage.getItem(KEY)===story);
const arrive=async id=>{if(G.mode!=='saga')openAtlas();atlasSelect(id);detail().querySelector('button.kindled').click();await travelTo(id);G.banner=null;testStep(17);};
await arrive('refuge');
const s=northR();
check("все жители",s.homes.length===12&&s.homes.every(([k])=>refugeHere(k)));
for(const [k,x,name] of s.homes){
 const offset=['ranveig'].includes(k)?17:k==='dice'?25:27;
 const side=['raven','tumi','helga','leiv','dice','yorunn','gudrun','ranveig','ferrier'].includes(k)?-1:1;
 hereAt(x+side*offset);P.face=-side;
 s.waitTalk=0;s.legendT=0;s.greet=false;s.saying=null;
 G.banner=null;testStep(57);stillShot('market-'+k);
 const voices=courtVoices();
 const n=voices.find(n=>n.name===name);
 check(name+' · имя',!!n);
 check(name+' · настоящее обращение',s.saying?.talk>0&&s.saying.k===k&&voices.filter(a=>a.talk>0).length<=1);
 hereAt(x);use(name);check('встреча '+k,G.mode==='saga');sagaClose();testStep(3);
}
const known=()=>s.homes.filter(([k])=>G.taken['house-'+k]).length;
check("не меняются спасения",known()===0&&!G.taken.lastOar&&!G.taken.freed);
await arrive('delta');
check('паромщик и травница ждут на месте',!refugeHere("helga")&&!refugeHere("ferrier")&&refugeVisitors().some(([k])=>k==='ferrier'));
G.taken['house-helga']=1;
await arrive('refuge');openAtlas();atlasSelect('refuge');festival("Распустить");
check('остались только приглашённые',!courtGathered()&&refugeHere('una')&&refugeHere('helga')&&!refugeHere('ferrier')&&!refugeHere('tumi'));
sagaClose();testStep(18);stillShot('market-home');
check('запись прогулки отдельно',localStorage.getItem(KEY)===story&&readSave(null,ROAM_KEY).roam);
G.roam=false;G.taken.roamGather=1;
check('сюжетная игра не включает гостей',!courtGathered()&&!refugeHere('snorri'));
