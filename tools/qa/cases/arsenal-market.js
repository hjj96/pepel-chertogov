// Сага с пустой сумкой. Не путать с четырьмя подарками свободной прогулки.
G.taken['house-gudrun']=G.taken['house-snorri']=G.taken['house-alvis']=1;
await testPlace('refuge',920);
const row=k=>[...curUi().querySelectorAll('.refuge-choice')].find(b=>b.textContent.includes(thing(k).name));
function buy(k){
  const before=G.embers,c=STAFF_PRICE[k],b=row(k);
  check(k+' цена',b&&!b.disabled&&b.textContent.includes(c+' уг.')&&b.textContent.includes('→ '+courtStrike(k))&&courtStrike(k)>0);
  b.click();b.click();
  check(k+' одна оплата',owns(k)&&G.embers===before-c&&BAG.arms.filter(id=>id===k).length===1);
  row(k).click();check(k+' взяли',BAG.arm===k&&G.embers===before-c&&arm().ranged);
}
G.embers=679;refugeShop('snorri');
check('ранний посох у Снорри',row('firestaff')?.disabled&&row('firestaff').textContent.includes('1 уг.')&&!row('stormstaff'));
G.embers=5500;refugeShop('snorri');buy('firestaff');
sagaClose();await testPlace('forest',854);
refugeShop('snorri');buy('icestaff');
sagaClose();await testPlace('refuge',920);
refugeShop('gudrun');clickText('Посохи');
check('четыре школы',curUi().querySelectorAll('.refuge-choice').length===4&&ELEMENT_STAVES.every(row));
buy('stormstaff');buy('windstaff');clickText('Руны');
check('выбран приобретённый посох',curUi().textContent.includes(artNow().name));
clickText('Отточить приём');check('отточили школу',northMaster());
const x=courtStrike();G.taken.ironOre=2;refugeShop('alvis');clickText('Закалить до');
check('закалка сдвинула урон',northForge()===1&&courtStrike()>x);
const saved=readSave();sagaClose();apply(null);apply(saved);
check('загрузка четырёх покупок',!G.roam&&northMaster()&&northForge()===1&&BAG.arm==='windstaff'&&ELEMENT_STAVES.every(owns));
check('следующий круг',ELEMENT_STAVES.every(id=>circleRecord().bag.arms.includes(id)));
